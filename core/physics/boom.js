/* core/physics/boom.js – a robbanás látványának tiszta képletei (számok: data/boom.js). SI, determinisztikus, hibás bemenetre is véges. */
(function(W){
'use strict';
const D=W.BOOMD,X=W.PHX,P0=W.DOOMDATA.PRE_S,ST=6;
const h01=(i,j)=>{const v=Math.sin(i*91.7+j*47.3+3.1)*43758.5453;return v-Math.floor(v)};
const ss=u=>{u=X.clamp(X.fin(u,0),0,1);return u*u*(3-2*u)};
const cl=X.clamp,fin=X.fin,TAU=Math.PI*2;
const C={ST,
 // a szétrepülő darabok kezdete; P: x, y (m, az üreg közepétől), vx, vy (m/s), szög, szögsebesség
 toss(P,n,sd){sd=fin(sd,0);for(let i=0;i<n;i++){const o=i*ST,a=i/n*TAU+h01(i,sd+1),v=D.PART_V[0]+(D.PART_V[1]-D.PART_V[0])*h01(i,sd+2);
  P[o]=Math.cos(a)*1.2;P[o+1]=(h01(i,sd+3)-.5)*D.PIT_R;P[o+2]=Math.cos(a)*v;P[o+3]=Math.sin(a)*v-4;P[o+4]=a;P[o+5]=(h01(i,sd+4)-.5)*D.SPIN}return P},
 /* KÉPKOCKA */
 // a tűzgolyó sugara a végsőhöz képest, 0..1
 ball(t){t=fin(t,0);if(!(t>0))return 0;return t>=D.BALL_S?1:Math.pow(t/D.BALL_S,D.BALL_EXP)},
 // a tűzgolyó képkockája (tört szám: két kocka közti átmenet)
 frame(t){t=Math.max(0,fin(t,0));const f=t<D.T1?D.F0+(D.F1-D.F0)*t/D.T1:t<D.T2?D.F1+(D.F2-D.F1)*(t-D.T1)/(D.T2-D.T1):D.F2+(t-D.T2)*D.FPS;return cl(f,0,D.SHEET.BALL-1)},
 // a szúróláng hossza, m; d: a rés egyenértékű átmérője, m; p: túlnyomás, Pa
 jet(d,p){d=fin(d,0);p=fin(p,0);if(!(d>0)||!(p>0))return 0;return cl(D.JET_K*d*Math.sqrt(p/D.P0),0,D.JET_MAX)},
 // a gépből kitörő láng hossza a jelenet t. mp-ében: a rés a robbanásig tágul
 vent(j,t){t=fin(t,0)-j.T;if(!(t>0))return 0;const u=cl(t/Math.max(1e-3,P0-j.T),0,1);return C.jet(j.D0+(j.D1-j.D0)*u*u,j.P)*ss(t/D.JET_RISE_S)},
 // a robbanás utáni láng aránya: kicsap, tart, elhal; j: SHAFT vagy VEIN, t a saját kezdetétől
 gust(j,t){t=fin(t,0);if(!(t>0))return 0;return ss(t/D.JET_RISE_S/1.6)*(1-ss((t-j.HOLD)/j.FADE))},
 // a darabok mozgása dt mp alatt az R sugarú, lapított üregben
 fly(P,n,dt,R){dt=cl(fin(dt,0),0,.05);R=fin(R,0);if(!(dt>0)||!(R>.1))return P;const q=1/D.PIT_FLAT;
  for(let i=0;i<n;i++){const o=i*ST;P[o+3]+=D.G*dt;P[o]+=P[o+2]*dt;P[o+1]+=P[o+3]*dt;P[o+4]+=P[o+5]*dt;const x=P[o],y=P[o+1]*q,r=Math.sqrt(x*x+y*y);if(r<=R)continue;
   const k=R/r;P[o]*=k;P[o+1]*=k;let nx=P[o],ny=P[o+1]*q*q;const l=1/Math.max(1e-6,Math.sqrt(nx*nx+ny*ny));nx*=l;ny*=l;const vn=P[o+2]*nx+P[o+3]*ny;
   if(vn>0){P[o+2]=(P[o+2]-(1+D.REST)*vn*nx)*D.FRIC;P[o+3]=(P[o+3]-(1+D.REST)*vn*ny)*D.FRIC;P[o+5]*=.5}}return P}
 /* VÉGE */
};
W.BOOMC=Object.freeze(C);
})(typeof window!=='undefined'?window:globalThis);
