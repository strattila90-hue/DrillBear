/* DrillUp – a depó életének tiszta logikája (nincs DOM, Node alatt is fut; képkockánként nem foglal): hol jár egy munkás és a targonca a t. másodpercben.
   LIFE.walk(i,t): x, y hely, dx, dy nézési irány (−1, 0, 1), mv lép-e (0 = az út végén áll). Mindkét depórajz (js/hd2ddepot.js, js/gfxdepot.js) ezt használja.
   LIFE.fork(t):   fx, fy hely, fh orr iránya (0 +x, 1 +y, 2 −x, 3 −y), fl rakott-e. Adat: LIFEDATA (data/depotlife.js). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('depotlife');
const D=W.LIFEDATA;if(!D)return;
const fin=(v,d)=>Number.isFinite(v)?v:d,N=D.WALKERS.length,NF=D.FORK.length;
const len=(a,b)=>Math.abs(b[0]-a[0])+Math.abs(b[1]-a[1]);
// az utak hossza és a targonca köridője (betöltéskor egyszer)
const LEN=new Float32Array(N);for(let i=0;i<N;i++){const p=D.WALKERS[i].p;for(let j=1;j<p.length;j++)LEN[i]+=len(p[j-1],p[j])}
let FT=0;for(let i=0;i<NF;i++)FT+=D.FORK[i][4]+len(D.FORK[i],D.FORK[(i+1)%NF])/Math.max(D.FORK_MS,1e-6);
const LIFE={N,x:0,y:0,dx:1,dy:0,mv:0,fx:0,fy:0,fh:0,fl:0,FT,
 walk(i,t){const w=D.WALKERS[i],p=w.p,L=LEN[i],v=Math.max(D.WALK_MS,1e-6),T=Math.max(L/v+w.v,1e-6),ph=Math.max(0,fin(+t,0))+i*5.3,q=ph%(2*T),back=q>=T,u=(back?q-T:q)*v;
  LIFE.mv=u<L?1:0;let s=Math.min(L,u);if(back)s=L-s;let j=1,l=len(p[0],p[1]);while(j<p.length-1&&(s>l||(s===l&&!back))){s-=l;j++;l=len(p[j-1],p[j])}
  const a=p[j-1],b=p[j],k=l>0?Math.min(1,s/l):0,g=back?-1:1;LIFE.x=a[0]+(b[0]-a[0])*k;LIFE.y=a[1]+(b[1]-a[1])*k;LIFE.dx=Math.sign(b[0]-a[0])*g;LIFE.dy=Math.sign(b[1]-a[1])*g},
 fork(t){let q=Math.max(0,fin(+t,0))%Math.max(FT,1e-6),i=0;for(;i<NF;i++){const a=D.FORK[i],b=D.FORK[(i+1)%NF],m=len(a,b)/Math.max(D.FORK_MS,1e-6);
   if(q<a[4]+m||i===NF-1){const u=m>0?Math.min(1,Math.max(0,(q-a[4])/m)):0,e=u*u*(3-2*u);LIFE.fx=a[0]+(b[0]-a[0])*e;LIFE.fy=a[1]+(b[1]-a[1])*e;LIFE.fh=a[2];LIFE.fl=a[3];return}q-=a[4]+m}}
};
W.LIFE=LIFE;
})(typeof window!=='undefined'?window:globalThis);
