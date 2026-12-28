/* core/physics/melt.js – Depó 2.0: az olvadt acél (STEELC). A felszín csillapított egydimenziós hullámegyenlet, az öntősugár szabadesés
   a kontinuitással (vékonyodik, ahogy gyorsul), az üst dőlése a betöltött mennyiségből adódik. Tiszta számítás, SI; nem foglal: a tömböket a hívó adja. */
(function(W){
'use strict';
const D=W.DEPOT2.MELT,P=W.PHYSDATA,G=P&&P.G>0?P.G:9.81,fin=Number.isFinite,cl=(v,a,b)=>v>a?(v<b?v:b):a,HF=Math.PI/2;
const STEELC={
 // a felszín egy képkockája. h kitérés, v sebesség (Float32Array); ax az üst gyorsulása (m/s²); hit a becsapódás helye 0..1 (<0: nincs); q erőssége.
 // A térfogat megmarad: az átlagos kitérés mindig nulla.
 wave(h,v,dt,ax,hit,q){if(!(dt>0)||!fin(dt))return;dt=Math.min(dt,D.DT_MAX);ax=fin(ax)?cl(ax,-40,40):0;q=fin(q)?cl(q,0,60):0;
  const N=h.length,n=Math.ceil(dt/D.DT),d=dt/n,c=hit>=0&&hit<=1?hit*(N-1):-1;if(N<2)return;
  for(let s=0;s<n;s++){for(let i=0;i<N;i++){const l=h[i?i-1:0],r=h[i<N-1?i+1:i];v[i]+=((l+r-2*h[i])*D.K-h[i]*D.BACK-ax*(i/(N-1)-.5)*1.6)*d;if(c>=0){const e=i-c;v[i]-=Math.exp(-e*e/3)*q*d}v[i]*=1-D.DAMP*d}
   let m=0;for(let i=0;i<N;i++){const x=h[i]+v[i]*d;h[i]=fin(x)?cl(x,-D.H_MAX,D.H_MAX):0;if(!fin(v[i]))v[i]=0;m+=h[i]}m/=N;for(let i=0;i<N;i++)h[i]-=m}},
 // esés ideje y magasságon, vz lefelé mutató kezdősebességgel
 fall(y,vz){y=y>0&&fin(y)?y:0;vz=fin(vz)?vz:0;return(-vz+Math.sqrt(vz*vz+2*G*y))/G},
 // a sugár szélessége y esés után: b0·√(v0/v) (kör keresztmetszet, állandó térfogatáram)
 width(b0,v0,y){if(!(b0>0)||!fin(b0))return 0;v0=Math.max(.05,fin(v0)?Math.abs(v0):0);y=y>0&&fin(y)?y:0;return b0*Math.sqrt(v0/Math.sqrt(v0*v0+2*G*y))},
 // mennyi marad az a szögben döntött üstben (0..1): fölötte a peremen kifolyik
 hold(a){a=fin(a)?cl(a,0,HF):0;if(a<=0)return 1;if(a>=HF)return 0;const t=Math.tan(a);return t*2*D.A<=D.H?1-D.A*t/D.H:D.H/(4*D.A*t)},
 // a szög, amelynél az f töltöttségű üst éppen önteni kezd (a hold fordítottja)
 tilt(f){f=fin(f)?cl(f,0,1):0;if(f<=0)return HF;return f>=.5?Math.atan((1-f)*D.H/D.A):Math.atan(D.H/(4*D.A*f))},
 // hűlés (Newton): hőmérséklet t idővel az öntés után; izzás 0..1
 temp(t){t=t>0?t:0;return D.T_AMB+(D.T_POUR-D.T_AMB)*Math.exp(-t/D.TAU)},
 glow(t){return cl((STEELC.temp(t)-500)/(D.T_POUR-500),0,1)}   // 500 °C alatt nem világít
};
W.STEELC=Object.freeze(STEELC);
})(typeof window!=='undefined'?window:globalThis);
