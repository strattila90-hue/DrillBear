/* Drill Up v6.13 – részecske-objektumkészlet (object pool), hogy a fő ciklus ne termeljen szemetet.
   • PP.get(a) egy újrahasznosított, alaphelyzetbe állított részecskét tesz az `a` tömb végére és visszaadja.
   • PP.s / PP.du: a leggyakoribb alakok (füst, korom, szikra / porfelhő) egy hívással, objektum-literál nélkül.
   • PP.step(a,dt,cap): helyben öregít és tömörít (filter/slice helyett), a kihullottakat visszateszi a készletbe;
     a felső korlát felett a legrégebbieket dobja el (mint a régi .slice(-cap)).
   A mezők: t (fajta), x,y,vx,vy (m, m/s), l (hátralévő élet, s), L0, r0, col, z, rot, vr, ax, c, sd. */
(function(W){
'use strict';
const FREE=[],MAX_FREE=1024;
function reset(p){p.t='';p.x=0;p.y=0;p.vx=0;p.vy=0;p.l=0;p.L0=0;p.r0=0;p.col='';p.z=0;p.rot=0;p.vr=0;p.ax=false;p.c=0;p.sd=0;return p}
const PP={
 FREE,
 get(a){const p=FREE.length?FREE.pop():{t:'',x:0,y:0,vx:0,vy:0,l:0,L0:0,r0:0,col:'',z:0,rot:0,vr:0,ax:false,c:0,sd:0};reset(p);a.push(p);return p},
 /* egyszerű részecske: 's' füst, 'k' korom, 'sp' szikra */
 s(a,t,x,y,vx,vy,l){const p=PP.get(a);p.t=t;p.x=x;p.y=y;p.vx=vx;p.vy=vy;p.l=l;return p},
 /* porfelhő: L0 = a kezdeti élettartam */
 du(a,x,y,vx,vy,l,r0,col){const p=PP.get(a);p.t='du';p.x=x;p.y=y;p.vx=vx;p.vy=vy;p.l=l;p.L0=l;p.r0=r0;p.col=col;return p},
 ch(a,x,y,vx,vy,l,z,rot,vr,ax,c,col,sd){const p=PP.get(a);p.t='ch';p.x=x;p.y=y;p.vx=vx;p.vy=vy;p.l=l;p.z=z;p.rot=rot;p.vr=vr;p.ax=ax;p.c=c;p.col=col;p.sd=sd;return p},
 rel(p){if(FREE.length<MAX_FREE&&p&&typeof p==='object')FREE.push(p)},
 step(a,dt,cap){let w=0;const n=a.length;for(let i=0;i<n;i++){const p=a[i];if((p.l-=dt)>0)a[w++]=p;else PP.rel(p)}
  a.length=w;cap=cap|0;if(cap>=0&&w>cap){const d=w-cap;for(let i=0;i<d;i++)PP.rel(a[i]);a.copyWithin(0,d);a.length=cap}return a}
};
W.PP=PP;
})(typeof window!=='undefined'?window:globalThis);
