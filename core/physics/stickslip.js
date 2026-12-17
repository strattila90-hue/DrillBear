/* core/physics/stickslip.js – kőzetelakadás (stick-slip) és szárfáradás. CLAUDE.md 3. Fúrási fizika.
   Túl nagy fúrási terhelés kemény kőzetben: a fej megakad, majd elszabadul – a nyomaték ingadozik, a fordulat és a haladás esik,
   a fej gyorsabban kopik, a fúrószár kifárad. Alacsony fordulaton rosszabb.
   Tiszta, determinisztikus, allokációmentes függvény (a hívó objektumába ír); nincs DOM, hang vagy játékállapot.

     h      = clamp((r − R0)/(R1 − R0), 0, 1)                 keménység (r = UCS / fej-határ)
     k_rpm  = clamp(√(ω_ref / ω), KRPM_MIN, KRPM_MAX)          ω rad/s
     A      = clamp(ov·(BASE + HARD·h)·k_rpm, 0, 1)            ov = túlterhelés 0..1 (ROP.rate: (w − w_opt)/(1 − w_opt))
     vK     = 1 − V_LOSS·A          wearK = 1 + WEAR·A
     T      = μ·WOB·D/3  [N·m]      peak = T·(1 + SWING·A)     rpmDrop = RPM_DROP·A
     fatPerM = A² / (FAT_LIFE_FRAC · élettartam)  [1/m], ha A > A_MIN, különben 0

   Automata WOB mellett ov = 0 -> A = 0: minden szorzó 1, nincs fáradás (a játékmenet változatlan). */
(function(W){
'use strict';
const K=W.PHYSDATA,X=W.PHX;
/* o: kimeneti objektum (a, h, kRpm, vK, wearK, torqueNm, peakNm, rpmDrop, fatPerM)
   ov: túlterhelés 0..1; r: keménységi arány; omega: fordulat, rad/s; wobN: fúrási terhelés, N; lifeM: a fej élettartama, m */
function evalSlip(o,ov,r,omega,wobN,lifeM){
 const h=X.clamp(X.fin((r-K.SLIP_R0)/(K.SLIP_R1-K.SLIP_R0),0),0,1),
  kRpm=X.clamp(X.fin(Math.sqrt(X.div(K.SLIP_OMEGA_REF,omega)),K.SLIP_KRPM_MAX),K.SLIP_KRPM_MIN,K.SLIP_KRPM_MAX),
  a=X.clamp(X.clamp(X.fin(ov,0),0,1)*(K.SLIP_BASE+K.SLIP_HARD*h)*kRpm,0,1),
  t=Math.max(0,X.fin(K.SLIP_MU*wobN*K.BIT_DIAM_M/3,0));
 o.a=a;o.h=h;o.kRpm=kRpm;o.vK=1-K.SLIP_V_LOSS*a;o.wearK=1+K.SLIP_WEAR*a;
 o.torqueNm=t;o.peakNm=t*(1+K.SLIP_TORQUE_SWING*a);o.rpmDrop=K.SLIP_RPM_DROP*a;
 o.fatPerM=a>K.SLIP_A_MIN?X.fin(X.div(a*a,K.SLIP_FAT_LIFE_FRAC*X.fin(lifeM,0)),0):0;
 return o}
W.SLIP=Object.freeze({eval:evalSlip});
})(typeof window!=='undefined'?window:globalThis);
