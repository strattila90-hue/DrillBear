/* core/physics/grindmech.js – v7.25.1: a darálás kinematikája. CLAUDE.md 2.1, 3. Tiszta, determinisztikus, allokációmentes
   (az állapot a hívó előre lefoglalt Float32Array-e); nincs DOM, hang vagy játékállapot. SI: m, s, rad.
   Egy hajtáslánc: a fej szögsebessége (ω, rad/s) áttétellel hajtja a daráló hengereket és a csigát.
     φ_c <- φ_c + ω·RATIO_CR·dt            (daráló, a két henger ellentétesen)
     φ_a <- φ_a + ω·RATIO_AUG·dt           (csiga)
     s   <- s + Δφ_a / 2π · PITCH          (a törmelék a csigával halad: a menetek között ül, nem szabad részecske)
   Keletkezés: Ṅ = clamp(max(RATE_MIN, ROP·A·RATE_K), 0, RATE_MAX) fúrás közben, ha ω > OMEGA_MIN (különben 0).
   A pálya végén (farok-garat) a darab kihullik: x = x_e + VX·t, y = y_e + G·t²/2, FALL_T után szabad.
   Állapot (Float32Array, HDR + N·4): [φ_a, φ_c, keletkezés-akkumulátor, következő hely, φ_c kirajzolt, elmosódás] +
   darabonként [s (−1 = szabad), kihullási idő, mag 0…1, méret m]. */
(function(W){
'use strict';
const K=W.GRMDATA,X=W.PHX,TAU=2*Math.PI,HDR=6,N=K.N_CHIP,P=K.PATH,NS=P.length-1;
// a pálya szakaszhosszai és teljes hossza (egyszer, betöltéskor)
const SL=new Float64Array(NS);let LEN=0;for(let i=0;i<NS;i++){SL[i]=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);LEN+=SL[i]}
// az állapot Float32Array: a hossz is Float32-re kerekítve, különben a pálya végére ért darab (p = LEN) visszakerekítve LEN alatt marad, és sosem hullik ki
LEN=Math.fround(LEN);
const md=a=>{const r=a-TAU*Math.floor(a/TAU);return Number.isFinite(r)?r:0};
const hs=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const GRMP={HDR,N,LEN,
 mk(){const s=new Float32Array(HDR+N*4);for(let i=0;i<N;i++)s[HDR+i*4]=-1;return s},
 // keletkezési ütem (darab/s); rop m/s, area m², drill: fúr-e
 rate(rop,area,drill){if(!drill)return 0;return X.clamp(Math.max(K.RATE_MIN,X.fin(rop,0)*X.fin(area,0)*K.RATE_K),0,K.RATE_MAX)},
 // egy lépés: dt s, om = a fej ω (rad/s), rate darab/s; visszaadja az élő darabok számát
 step(s,dt,om,rate){const d=X.clamp(X.fin(dt,0),0,.25),w=X.clamp(X.fin(om,0),0,1e3);if(!(d>0))return GRMP.count(s);
  const dA=w*K.RATIO_AUG*d;s[0]=md(s[0]+dA);s[1]=md(s[1]+w*K.RATIO_CR*d);const ds=dA/TAU*K.PITCH_M;let n=0;
  for(let i=0;i<N;i++){const o=HDR+i*4;let p=s[o];if(p<0)continue;
   if(p<LEN){p+=ds;if(p>=LEN){p=LEN;s[o+1]=0}s[o]=p}else{s[o+1]+=d;if(s[o+1]>K.FALL_T){s[o]=-1;continue}}n++}
  if(w>K.OMEGA_MIN&&rate>0){s[2]+=X.clamp(X.fin(rate,0),0,K.RATE_MAX)*d;
   while(s[2]>=1){s[2]-=1;let f=-1;for(let k=0;k<N;k++){const j=((s[3]|0)+k)%N;if(s[HDR+j*4]<0){f=j;break}}if(f<0){s[2]=0;break}
    const o=HDR+f*4,c=(s[3]|0)+1;s[o]=0;s[o+1]=0;s[o+2]=hs(c*.731+f);s[o+3]=K.CHIP_S[0]+(K.CHIP_S[1]-K.CHIP_S[0])*hs(c*1.37+f*3.1);s[3]=c%1e6;n++}}
  else s[2]=0;return n},
 count(s){let n=0;for(let i=0;i<N;i++)if(s[HDR+i*4]>=0)n++;return n},
 // a pálya pontja: p (m) -> out[0], out[1]
 at(p,out){let q=X.clamp(X.fin(p,0),0,LEN);for(let i=0;i<NS;i++){const l=SL[i];if(q<=l||i===NS-1){const t=l>1e-9?X.clamp(q/l,0,1):0;out[0]=P[i][0]+(P[i+1][0]-P[i][0])*t;out[1]=P[i][1]+(P[i+1][1]-P[i][1])*t;return out}q-=l}return out},
 // kihullás a garatból: t s -> out
 fall(t,out){const e=P[NS],u=X.clamp(X.fin(t,0),0,K.FALL_T);out[0]=e[0]+K.FALL_VX*u;out[1]=e[1]+.5*K.FALL_G*u*u;return out},
 // a daráló kirajzolt fázisa: képkockánként legfeljebb dmax fogperiódus (nincs kocsikerék-hatás), a többlet elmosódás (0…1)
 vis(s,rdt,om,dmax){const Pd=TAU/Math.max(1,K.CR_N),dt=X.clamp(X.fin(rdt,0),0,.25),dd=X.clamp(X.fin(om,0),0,1e3)*K.RATIO_CR*dt/Pd,dm=X.clamp(X.fin(dmax,.4),0,.45),a=dd<dm?dd:dm;
  s[4]=md(s[4]+a*Pd);s[5]=X.clamp((dd-dm)/Math.max(dm,1e-6),0,1);return s[4]}
};
W.GRMP=Object.freeze(GRMP);
})(typeof window!=='undefined'?window:globalThis);
