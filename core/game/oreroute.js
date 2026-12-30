/* core/game/oreroute.js – az odafúrás útvonala a telérhez (ORRC, v8.29). Node alatt is fut; SI. Számok: data/oredrive.js (ORGD), ívek: core/game/drive.js (DRVC).
   Egyenes – ív – egyenes: függőlegesen a telér mélységéig R híján, negyedív, majd végig a telér sávjában. A telér: vízszintes sáv (core/game/orefind.js).
   Szakasz: {t:'S' egyenes | 'A' negyedív | 'L' sávváltás, h irány, to új irány, s hossz, R sugár, p oldaltávolság, x, d a szakasz vége, fin: a telér vége}. */
(function(W){
'use strict';
const D=W.ORGD,DV=W.DRVC,VX={L:-1,R:1,U:0,D:0},VY={L:0,R:0,U:-1,D:1},num=v=>typeof v==='number'&&isFinite(v);
const C={VX,VY,
 lo(q){return q.e<0?q.x-q.s:q.x},hi(q){return q.e<0?q.x:q.x+q.s},
 end(q,g){return g>0?C.hi(q):C.lo(q)},
 // merre fusson végig a teléren: kívülről a távolabbi végéig, belülről előbb a közelebbi végéhez
 side(q,x){const a=C.lo(q),b=C.hi(q);return x<=a?1:x>=b?-1:x-a<b-x?-1:1},
 inside(q,x){return x>C.lo(q)&&x<C.hi(q)},
 tol(q){return q.w*D.TOL_K},
 /* a terv az (x, d) helyről, h irányból, g oldalra (±1); both: a másik végéig is; null, ha nincs út */
 route(q,x,d,h,g,both,R){if(!q||!num(x)||!num(d)||!(h in VX)||!(R>0))return null;const M=[],e=g>0?'R':'L',xe=C.end(q,g),tol=C.tol(q);
  const add=m=>{m.x=x;m.d=d;M.push(m)};
  while(M.length<D.STEPS){
   if(VY[h]){const u=(q.d-d)*VY[h]-R;if(u>D.EPS){d+=VY[h]*u;add({t:'S',h,s:u})}x+=g*R;d+=VY[h]*R;add({t:'A',h,to:e,R});h=e;continue}
   const p=q.d-d,a=Math.abs(p),v=p>0?'D':'U';
   if(a<=tol){const s=(xe-x)*g;if(s>D.EPS){x=xe;add({t:'S',h:e,s,fin:1})}else if(M.length)M[M.length-1].fin=1;else add({t:'S',h:e,s:0,fin:1});if(both){const o=C.end(q,-g),z=Math.abs(o-x);x=o;add({t:'S',h:g>0?'L':'R',s:z,fin:1,bk:1})}return M}
   if(a<2*R){x+=g*DV.sLen(a,R);d=q.d;add({t:'L',h:e,to:v,R,p:a});h=e;continue}
   x+=VX[h]*R;d+=VY[v]*R;add({t:'A',h,to:v,R});h=v}
  return null},
 // a terv hossza (m)
 len(M){let s=0;for(const m of M)s+=m.t==='A'?m.R*Math.PI/2:m.t==='L'?2*m.R*DV.sTh(m.p,m.R):m.s;return s},
 // a terv pontjai a térképhez: [x, d, x, d …]
 points(M,x,d){const P=[x,d],N=D.ARC_N;for(const m of M){
   if(m.t==='A'){const a=m.x-x,b=m.d-d,v=!!VY[m.h];for(let i=1;i<=N;i++){const u=i/N*Math.PI/2,s=Math.sin(u),c=1-Math.cos(u);P.push(x+a*(v?c:s),d+b*(v?s:c))}}
   else if(m.t==='L'){const a=m.x-x,b=m.d-d;for(let i=1;i<=N;i++){const u=i/N;P.push(x+a*u,d+b*u*u*(3-2*u))}}else P.push(m.x,m.d);
   x=m.x;d=m.d}return P},
 // az (x0,d0)–(x1,d1) szakasz átmegy-e a c üregen (ellipszis, pad ráhagyással)
 hits(c,x0,d0,x1,d1,pad){const a=c.rx+pad,b=c.ry+pad,ux=(x0-c.x)/a,uy=(d0-c.d)/b,vx=(x1-x0)/a,vy=(d1-d0)/b,q=vx*vx+vy*vy,t=q>0?Math.max(0,Math.min(1,-(ux*vx+uy*vy)/q)):0,px=ux+vx*t,py=uy+vy*t;return px*px+py*py<1}
};
W.ORRC=C;if(typeof module!=='undefined')module.exports=C;
})(typeof window!=='undefined'?window:globalThis);
