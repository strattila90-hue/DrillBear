/* core/physics/rop.js – behatolási sebesség (ROP) a fúrási terheléssel (WOB). CLAUDE.md 3. Fúrási fizika.
   Tiszta, determinisztikus függvény: nincs DOM, hang vagy játékállapot; allokációmentes (a hívó objektumába ír).
   Bemenet SI-ben; a w és a szorzók mértékegység nélküliek.

     r      = UCS / fej-határ                                   keménységi arány
     w_opt  = clamp(HI − SLOPE·r, LO, HI)                       optimális relatív terhelés
     f_WOB  = (w/w_opt)^EXP           ha w ≤ w_opt               kevés terhelés -> lassabb
            = 1 + GAIN·(w − w_opt)    ha w > w_opt               túlterhelés -> kis nyereség
     v      = min(V_DRILL_MAX, v_telj / ((A0 + A1·min(r, R_MAX)) / HSP)) · f_WOB · k
     kopás  = 1 + WEAR·(max(0, w − w_opt)/(1 − w_opt))²
     WOB    = w · THRUST_FRAC · m · g   [N]

     v7.13: v = v_n / (1 + (v_n/V_lim)^N)^(1/N), v_n = v·f_WOB·k (a szorzók után), V_lim = f(UCS) – furadék-kihordás.
   Automata terhelésnél (w < 0 vagy nem szám) w = w_opt, így f_WOB = 1 és a sebesség pontosan a v5.91-es. */
(function(W){
'use strict';
const K=W.PHYSDATA,X=W.PHX;
/* o: kimeneti objektum (v, r, wOpt, w, ov, fWob, wearK, wobN, wobMaxN)
   vPow: teljesítménykorlátos sebesség (DRILL.motion -> v), m/s
   tierK: a fúrófej-szint sebességszorzója (HSP), ucsPa: a kőzet nyomószilárdsága, Pa; capPa: a (kopott) fej határa, Pa
   massKg: a gép teljes tömege, kg; w: relatív terhelés 0..1 (negatív = automata)
   k: a többi szorzó szorzata (motor, kopás + fordulat, geomechanika); 0 -> nem halad */
/* v7.13: a furadék-kihordási korlát (m/s) a kőzet nyomószilárdságából; log-lineáris a puha és a kemény határ között */
function vlim(ucsPa){const u=X.fin(ucsPa,0),lo=K.ROP_UCS_SOFT_PA,hi=K.ROP_UCS_HARD_PA;if(!(u>lo))return K.ROP_V_SOFT;if(u>=hi)return K.V_DRILL_MAX;
 const f=Math.log(u/lo)/Math.log(hi/lo);return K.ROP_V_SOFT+(K.V_DRILL_MAX-K.ROP_V_SOFT)*X.clamp(f,0,1)}
/* lágy telítődés: kis v-nél v (változatlan), nagynál a korláthoz simul; monoton, így a gyorsabb fej mindig gyorsabb marad */
function sat(v,L){if(!(v>0)||!(L>0))return 0;const q=Math.pow(v/L,K.ROP_SAT_N);return X.fin(v/Math.pow(1+q,1/K.ROP_SAT_N),0)}
function rate(o,vPow,tierK,ucsPa,capPa,massKg,w,k){
 const r=X.fin(X.div(ucsPa,capPa),K.ROP_R_MAX),
  wOpt=X.clamp(K.WOB_OPT_HI-K.WOB_OPT_SLOPE*r,K.WOB_OPT_LO,K.WOB_OPT_HI),
  ww=(typeof w==='number'&&w>=0)?X.clamp(w,0,1):wOpt,
  fWob=ww<=wOpt?Math.pow(ww/wOpt,K.WOB_EXP):1+K.WOB_OVER_GAIN*(ww-wOpt),
  ov=ww>wOpt?(ww-wOpt)/(1-wOpt):0,
  base=Math.min(K.V_DRILL_MAX,vPow/((K.ROP_A0+K.ROP_A1*Math.min(r,K.ROP_R_MAX))/tierK)); // tierK = 0 -> 0 (nem NaN)
 o.r=r;o.wOpt=wOpt;o.w=ww;o.ov=ov;o.fWob=fWob;o.wearK=1+K.WOB_OVER_WEAR*ov*ov; // ov: túlterhelés 0..1 (a stick-slip bemenete)
 o.wobMaxN=X.fin(K.WOB_THRUST_FRAC*massKg*K.G,0);o.wobN=ww*o.wobMaxN;
 o.vRaw=Math.max(0,X.fin(base*fWob*k,0));o.vLim=vlim(ucsPa); // v7.13: a szorzók után is van korlát (furadék-kihordás, lágy telítődés)
 o.v=sat(o.vRaw,o.vLim);
 return o}
W.ROP=Object.freeze({rate,vlim,sat});
})(typeof window!=='undefined'?window:globalThis);
