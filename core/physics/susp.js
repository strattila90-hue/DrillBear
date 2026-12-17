/* core/physics/susp.js – független futómű és a test bólintása (v6.15 A). CLAUDE.md 2.1, 2.3, 3.
   Tiszta, determinisztikus, allokációmentes: előre lefoglalt Float32Array-ek, nincs DOM, hang vagy játékállapot.
   Görgőnként (i):  z – a görgő elmozdulása a futómű-kerethez képest (fel +), v – sebessége; g – a talaj magassága a görgő alatt (fel +).
     kontaktus:  N = max(0, k_t·(g − z + δ0) − c_t·v),   δ0 = (F0 + m·g0)/k_t   (nyugalomban N = F0 + m·g0)
     mozgás:     m·z'' = N − F0 − m·g0 − k·z − c·v,        z ∈ [−DN, UP] (ütközők)
   A test bólintása a hátsó lánctalp-támasz körül (orr-fel +):
     θ'' = −ω0²·θ − 2ζ·ω0·θ' + a·h_cg / r_g²,   a = G·(d(v̄)/dt)~,  v̄ = a sebesség τ időállandójú simítása, ~ = második simítás,
       G = PITCH_AGAIN (a játék lassított haladási léptéke -> valódi léptékű gyorsulás), |a| ≤ AMAX
     kimenet: θ_ki = L·tanh(θ/L)  (progresszív ütköző; L = UP_RAD, illetve orr-le atan(CLEAR/ARM) – a fej nem ér a talajba)
   Fix lépés (FIXED_DT_S) akkumulátorral; egy lépésen belül SUSP_SUB allépés (merev kontaktus). Minden kimenet véges és korlátozott. */
(function(W){
'use strict';
const K=W.PHYSDATA,X=W.PHX,NMAX=16;
const SUSP={
 n:0,X:new Float32Array(NMAX),H:new Float32Array(NMAX),Z:new Float32Array(NMAX),V:new Float32Array(NMAX),
 th:0,om:0,vf:0,af:0,a:0,acc:0,hitV:0,// hitV: a legnagyobb ütközési sebesség az ütközőkön az utolsó kiolvasás óta (m/s) – a koccanás hangjához

 // görgők helye (a gép rendszerében, m) – egyszer, a futómű geometriájából
 wheels(xs){const n=Math.min(NMAX,xs&&xs.length|0);SUSP.n=n;for(let i=0;i<n;i++)SUSP.X[i]=X.fin(+xs[i],0);SUSP.reset();return n},
 reset(){SUSP.Z.fill(0);SUSP.V.fill(0);SUSP.H.fill(0);SUSP.th=0;SUSP.om=0;SUSP.vf=0;SUSP.af=0;SUSP.a=0;SUSP.acc=0;SUSP.hitV=0},
 dnLim(){return Math.atan(K.PITCH_CLEAR_M/Math.max(K.PITCH_ARM_M,1e-6))},
 // a bólintás kimenete (rad, orr-fel +): sima, korlátozott
 pitch(){const t=SUSP.th;if(!Number.isFinite(t))return 0;const L=t>=0?K.PITCH_UP_RAD:SUSP.dnLim();return L*Math.tanh(t/L)},
 // a rugó összenyomottsága 0 (teljesen kirugózva) … 1 (ütközőn)
 comp(i){const z=SUSP.Z[i]||0;return X.clamp((z+K.SUSP_DN_M)/(K.SUSP_UP_M+K.SUSP_DN_M),0,1)},
 // egy fix lépés: v – a gép sebessége előre (m/s), on – a futómű a talajon (felszín, vízszintes gép)
 step(dt,v,on){if(!(dt>0))return;const m=K.SUSP_WHEEL_KG,g0=9.81,F0=K.SUSP_LOAD_N+m*g0,k=K.SUSP_K_NPM,c=K.SUSP_C_NSPM,kt=K.SUSP_KT_NPM,ct=K.SUSP_CT_NSPM,d0=F0/kt,UP=K.SUSP_UP_M,DN=K.SUSP_DN_M;
  // gyorsulás a simított sebességből
  const vin=on?X.clamp(X.fin(v,0),-50,50):0,v0=SUSP.vf,tau=Math.max(K.PITCH_VTAU_S,1e-3);SUSP.vf=v0+(vin-v0)*dt/(tau+dt);
  const ar=(SUSP.vf-v0)/dt,ta=Math.max(K.PITCH_ATAU_S,1e-3);SUSP.af=X.clamp(X.fin(SUSP.af+(ar-SUSP.af)*dt/(ta+dt),0),-50,50);
  const a=on?X.clamp(SUSP.af*K.PITCH_AGAIN,-K.PITCH_AMAX,K.PITCH_AMAX):0;SUSP.a=a;
  // bólintás (félig implicit Euler)
  const w0=2*Math.PI*K.PITCH_HZ,acc=-w0*w0*SUSP.th-2*K.PITCH_ZETA*w0*SUSP.om+a*K.PITCH_HCG_M/(K.PITCH_RG_M*K.PITCH_RG_M);
  SUSP.om=X.clamp(X.fin(SUSP.om+acc*dt,0),-5,5);SUSP.th=X.clamp(X.fin(SUSP.th+SUSP.om*dt,0),-.5,.5);
  // görgők: allépésekben
  const ns=Math.max(1,K.SUSP_SUB|0),h=dt/ns;
  for(let i=0;i<SUSP.n;i++){const gi=on?X.clamp(X.fin(SUSP.H[i],0),-1,1):0;let z=SUSP.Z[i],vz=SUSP.V[i];
   for(let s=0;s<ns;s++){const pen=gi-z+d0;let N=pen>0?kt*pen-ct*vz:0;if(N<0)N=0;
    vz+=(N-F0-k*z-c*vz)/m*h;z+=vz*h;
    if(z>UP){z=UP;if(vz>0){if(vz>SUSP.hitV)SUSP.hitV=Math.min(vz,20);vz=0}}else if(z<-DN){z=-DN;if(vz<0){if(-vz>SUSP.hitV)SUSP.hitV=Math.min(-vz,20);vz=0}}}
   SUSP.Z[i]=X.fin(z,0);SUSP.V[i]=X.clamp(X.fin(vz,0),-20,20)}},
 // valós idő -> fix lépések (akkumulátor); visszaadja a lefutott lépések számát
 update(realDt,v,on){SUSP.acc+=X.clamp(X.fin(realDt,0),0,K.CATCHUP_S);const F=K.FIXED_DT_S;let n=0;
  while(SUSP.acc>=F&&n<K.MAX_TICKS){SUSP.step(F,v,on);SUSP.acc-=F;n++}if(SUSP.acc>=F)SUSP.acc=0;return n}
};
W.SUSP=SUSP;
})(typeof window!=='undefined'?window:globalThis);
