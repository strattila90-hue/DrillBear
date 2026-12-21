/* core/physics/bitspin.js – a fúrófej forgása és a vágóélek kerületi sebessége (v6.15 F). CLAUDE.md 2.1, 2.3, 3.
   Tiszta, determinisztikus, allokációmentes; nincs DOM, hang vagy játékállapot (a hívó adja a fordulatszámot és a kőzetet).
   Fizika (SI):  ω_cél = 2π·RPM/60  (rad/s),   ω' = (ω_cél − ω)/τ   (a fej + hajtómű tehetetlensége),   θ' = ω,
                 v_c = ω·R  (a vágóélek kerületi sebessége, m/s).
   Szikra:   I_s = clamp( v_c/v_ref · h_s  +  v_c/v_ref · 0,6·clamp(heat − heat0, 0, 1),  0, KMAX ),  h_s = clamp((hard − hard0)/(1 − hard0), 0, 1)
   Forgács:  I_c = clamp( v_c/v_ref · (soft + (1 − soft)·hard), 0, KMAX )
   Megjelenítés (vis): a kép képkockánként csak mintavételezi a forgást. Ha egy képkocka alatt az élek egy élperiódus felénél
   többet fordulnak (Nyquist), a szem állónak vagy visszafelé forgónak látja (kocsikerék-hatás). Ezért a kirajzolt fázis
   képkockánként legfeljebb dmax élperiódust lép – mindig a valódi forgásirányba –, a többletet a blur (0…1) jelzi
   (elmosódó sáv + nyomvonal a hívónál). Alatta a kirajzolt fázis pontosan a valódi ω-val halad.
   Fix lépés (FIXED_DT_S) akkumulátorral; minden kimenet véges és korlátozott. */
(function(W){
'use strict';
const K=W.PHYSDATA,X=W.PHX,TAU=2*Math.PI;
const SPIN={
 om:0,th:0,acc:0,      // ω (rad/s), θ (rad, 0…2π), akkumulátor (s)
 ph:0,blur:0,adv:0,d:0,// a kirajzolt fázis (rad), elmosódás 0…1, a fázis lépése az utolsó képkockában (rad), valódi élperiódus/képkocka
 omega(rpm){const r=X.clamp(X.fin(+rpm,0),0,K.BIT_RPM_MAX);return TAU*r/60},
 rpm(){return SPIN.om*60/TAU},
 vc(){return X.fin(SPIN.om*K.BIT_R_M,0)},
 reset(){SPIN.om=0;SPIN.th=0;SPIN.acc=0;SPIN.ph=0;SPIN.blur=0;SPIN.adv=0;SPIN.d=0},
 // egy fix lépés: rpm – a hajtás célfordulata (1/min)
 step(dt,rpm){if(!(dt>0)||!Number.isFinite(dt))return;const t=SPIN.omega(rpm),/* v7.25.1: kifutás (a hajtás elenged) lassabb, mint a felpörgés */tau=Math.max(t<SPIN.om&&K.BIT_SPIN_TAU_DOWN_S>0?K.BIT_SPIN_TAU_DOWN_S:K.BIT_SPIN_TAU_S,1e-3);
  SPIN.om=X.clamp(X.fin(SPIN.om+(t-SPIN.om)*dt/(tau+dt),0),0,SPIN.omega(K.BIT_RPM_MAX));
  const th=SPIN.th+SPIN.om*dt;SPIN.th=X.fin(th-TAU*Math.floor(th/TAU),0)},
 // valós idő -> fix lépések; visszaadja a lefutott lépések számát
 update(realDt,rpm){SPIN.acc+=X.clamp(X.fin(realDt,0),0,K.CATCHUP_S);const F=K.FIXED_DT_S;let n=0;
  while(SPIN.acc>=F&&n<K.MAX_TICKS){SPIN.step(F,rpm);SPIN.acc-=F;n++}if(SPIN.acc>=F)SPIN.acc=0;return n},
 // képkockánként (rdt = a képkocka valós ideje, s): a kirajzolt fázis és az elmosódás
 // ne = élek száma, dmax = legfeljebb ennyi élperiódus/képkocka, b0…b1 = az elmosódás kezdete…teljes értéke (élperiódus/képkocka)
 vis(rdt,ne,dmax,b0,b1){const P=TAU/Math.max(1,ne|0),dt=X.clamp(X.fin(rdt,0),0,.25),d=SPIN.om*dt/P,dm=X.clamp(X.fin(dmax,.2),0,.45),a=d<dm?d:dm;
  SPIN.d=d;SPIN.adv=a*P;const ph=SPIN.ph+SPIN.adv;SPIN.ph=X.fin(ph-TAU*Math.floor(ph/TAU),0);
  SPIN.blur=X.clamp(X.fin((d-b0)/Math.max(b1-b0,1e-6),0),0,1);return SPIN.ph},
 // a kipattanó szikrák intenzitása (0…KMAX; 1 = 60 1/min teljesen kemény kőzetben)
 spark(hard,heat){const v=SPIN.vc()/Math.max(K.SPARK_VC_REF_MPS,1e-6),h=X.clamp((X.fin(hard,0)-K.SPARK_HARD0)/Math.max(1-K.SPARK_HARD0,1e-6),0,1),
  ht=X.clamp(X.fin(heat,0)-K.SPARK_HEAT0,0,1);return X.clamp(X.fin(v*h+v*.6*ht,0),0,K.SPARK_KMAX)},
 // a leváló kőzetforgács intenzitása (0…KMAX)
 chips(hard){const v=SPIN.vc()/Math.max(K.SPARK_VC_REF_MPS,1e-6),h=X.clamp(X.fin(hard,0),0,1);return X.clamp(X.fin(v*(K.CHIP_SOFT+(1-K.CHIP_SOFT)*h),0),0,K.CHIP_KMAX)}
};
W.SPIN=SPIN;
})(typeof window!=='undefined'?window:globalThis);
