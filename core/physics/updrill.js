/* core/physics/updrill.js – felfelé fúrás és felszínre tolás (v5.98). CLAUDE.md 3. Fúrási fizika.
   Tiszta, determinisztikus, allokációmentes függvények (a hívó objektumába írnak); nincs DOM, hang vagy játékállapot.
   Bemenet SI-ben (J/m, kg, s), a kimenet m/s-hoz szorzó, N, Pa, m, rad.

   climb – felfelé fúrás:
     E_k   = e·A                      a kőzet kifúrásának energiája méterenként, J/m (e: fajlagos fúróenergia, A: homlokfelület)
     E_g   = m·g / CLIMB_EFF          a gép emelésének energiája méterenként, J/m
     k     = E_k / (E_k + E_g)        sebességszorzó a lefelé fúráshoz képest (azonos teljesítménynél)
     F_max = μ·p·A_talp·n             a talpak tartóereje, N
     hold  = clamp(1 − m·g / F_max, 0, 1)   tartalék; 0 -> a gép megcsúszik, nem halad (k = 0)
     fmUp  = m·g / (CLIMB_EFF·chem)   többlet-üzemanyag méterenként, kg/m (chem = hatásfok·fűtőérték)

   arms – a felszínre toló oldalkarok:
     p  = m·g / (n·π·(D/2)²)          olajnyomás, Pa;  ok = p ≤ p_max

   surf – a felszínre tolás menete t időpontban (s): fázis 0 áttörés, 1 kitolás, 2 ledöntés, 3 karok behajlása, 4 kész;
     lift: kitolt hossz (m, simított), tilt: dőlés a függőlegestől (rad, 0 -> π/2), arm: a karok kinyitottsága 0..1, crack: repedés 0..1 */
(function(W){
'use strict';
const K=W.PHYSDATA,X=W.PHX;
const ease=q=>q*q*(3-2*q);
function climb(o,rockJm,massKg,chemJkg){
 const m=Math.max(0,X.fin(massKg,0)),eK=Math.max(0,X.fin(rockJm,0)),wN=m*K.G,eG=wN/K.CLIMB_EFF,
  fMax=K.GRIP_MU*K.GRIP_P_PA*K.GRIP_A_M2*K.GRIP_PADS,hold=X.clamp(1-X.div(wN,fMax),0,1);
 o.eRock=eK;o.eLift=eG;o.gripN=fMax;o.weightN=wN;o.hold=hold;o.slip=hold<=0;o.warn=hold<K.UP_WARN_HOLD;
 o.k=hold<=0?0:X.clamp(eK+eG>0?eK/(eK+eG):1,0,1);
 o.fmUp=X.fin(X.div(wN,K.CLIMB_EFF*Math.max(0,X.fin(chemJkg,0))),0);
 return o}
function arms(o,massKg){
 const m=Math.max(0,X.fin(massKg,0)),a=K.ARM_N*Math.PI*K.ARM_BORE_M*K.ARM_BORE_M/4,p=X.div(m*K.G,a);
 o.areaM2=a;o.pPa=X.fin(p,0);o.ok=o.pPa<=K.ARM_P_MAX_PA;o.load=X.clamp(o.pPa/K.ARM_P_MAX_PA,0,1e3);return o}
const T1=K.SURF_CRACK_S,T2=T1+K.SURF_PUSH_S,T3=T2+K.SURF_TILT_S,T4=T3+K.SURF_FOLD_S;
function surf(o,t){
 const s=Math.max(0,X.fin(t,0));
 o.total=T4;o.phase=s<T1?0:s<T2?1:s<T3?2:s<T4?3:4;
 o.crack=X.clamp(s/T1,0,1);
 o.arm=s<T1?ease(X.clamp(s/T1,0,1)):s<T3?1:1-ease(X.clamp((s-T3)/K.SURF_FOLD_S,0,1));
 o.lift=K.SURF_LIFT_M*ease(X.clamp((s-T1)/K.SURF_PUSH_S,0,1));
 o.tilt=Math.PI/2*ease(X.clamp((s-T2)/K.SURF_TILT_S,0,1));
 o.done=s>=T4;return o}
W.UPD=Object.freeze({climb,arms,surf,TOTAL_S:T4});
})(typeof window!=='undefined'?window:globalThis);
