/* core/game/orefind.js – a felderített telér tiszta szabályai (OREFC, v8.26). Node alatt is fut; SI. Számok: data/orefind.js (ORFD).
     kitérő s = v·t;  hossz l = v·T_LEN;  hozam q = m / (l·USE)  kg/m
   A telér vízszintes sáv: az (x, d) ponttól e (±1) irányban l hosszú, fél vastagsága w. */
(function(W){
'use strict';
const X=W.PHX,D=W.ORFD,num=v=>typeof v==='number'&&isFinite(v),mix=(a,u)=>a[0]+(a[1]-a[0])*u;
const C={
 // mentés: n sorszám, o érc, k alkatrész, l szint, x, d, e irány, s hossz, w fél vastagság, m tömeg (kg), g a kifúrt rész (0…1)
 fix(q,K,TOP){if(!q||typeof q!=='object'||Array.isArray(q))return null;const n=Number.isInteger(q.n)&&q.n>=0?q.n:0;if(!q.o)return{n};
  if(typeof q.o!=='string'||!(q.k in K)||!Number.isInteger(q.l)||q.l<1||q.l>TOP||!num(q.x)||!(num(q.d)&&q.d>0)||!(num(q.s)&&q.s>0)||!(num(q.w)&&q.w>0)||!(num(q.m)&&q.m>0))return{n};
  return{n,o:q.o,k:q.k,l:q.l,x:q.x,d:q.d,e:q.e<0?-1:1,s:q.s,w:q.w,m:q.m,g:X.clamp(num(q.g)?q.g:0,0,1)}},
 // determinisztikus véletlen 0–1 a világ magjából és a sorszámból
 rnd(s,n){let h=Math.imul((s|0)^0x5bd1e995,0x2c1b3c6d)^Math.imul(n+1|0,0x297a2d39);h^=h>>>15;h=Math.imul(h,0x85ebca6b);h^=h>>>13;return(h>>>0)/4294967296},
 v(v){return X.clamp(X.fin(v,D.V[0]),D.V[0],D.V[1])},
 // ennyi ideig tartana egyenes fúrással (s); q: a réteg hozama, kg/m
 time(m,q,v){return q>0?X.fin(X.div(m,q*C.v(v)),0):Infinity},
 worth(m,q,v){return m>0&&C.time(m,q,v)>D.T_MIN},
 // a telér az (x, d) pontból indulva; d0–d1: ameddig a réteg és a páncél engedi; a, b: véletlen; null, ha nem fér el
 plan(x,d,v,d0,d1,a,b){v=C.v(v);const w=X.clamp(v*D.HALF_T,D.HALF[0],D.HALF[1]),lo=d0+w+D.PAD,hi=d1-w-D.PAD;if(!(num(x)&&num(d)&&hi>=lo))return null;
  const s=v*mix(D.T_WAY,X.clamp(X.fin(a,.5),0,1)),y=X.clamp(d+s*D.DOWN,lo,hi),e=b<.5?-1:1;return{x:x+e*Math.max(D.SIDE_MIN,s-Math.abs(y-d)),d:y,e,s:v*D.T_LEN,w}},
 // a telérben futó rész hossza (m) az (x0,d0)–(x1,d1) szakaszon (Liang–Barsky)
 len(q,x0,d0,x1,d1){const dx=x1-x0,dd=d1-d0,L=Math.sqrt(dx*dx+dd*dd);if(!(L>0)||!isFinite(L))return 0;const a=q.e<0?q.x-q.s:q.x,b=a+q.s;let t0=0,t1=1;
  for(let i=0;i<2;i++){const p=i?dd:dx,o=i?d0:x0,lo=i?q.d-q.w:a,hi=i?q.d+q.w:b;if(Math.abs(p)<1e-9){if(o<lo||o>hi)return 0}else{const u=(lo-o)/p,v=(hi-o)/p;t0=Math.max(t0,Math.min(u,v));t1=Math.min(t1,Math.max(u,v))}}
  return t1>t0?(t1-t0)*L:0},
 // l méternyi fúrás hozama (kg), a hátralévő mennyiségig
 yield(q,l){return l>0?Math.min(X.div(q.m,q.s*D.USE)*l,C.left(q)):0},
 left(q){return Math.max(0,q.m*(1-q.g))},
 // a telér közepe
 cx(q){return q.x+q.e*q.s/2},
 far(q,x,d){return Math.hypot(C.cx(q)-x,q.d-d)>D.FAR_K*q.s},
 // a járatoknak a d0–d1 sávba eső, d-hez legközelebbi pontja a P-be (x, d); hamis, ha nincs ilyen
 anchor(tn,d0,d1,d,P){let b=Infinity;if(Array.isArray(tn))for(const t of tn){const lo=Math.max(d0,Math.min(t[1],t[3])),hi=Math.min(d1,Math.max(t[1],t[3]));if(!(hi>=lo))continue;const y=X.clamp(d,lo,hi),h=t[3]-t[1],u=Math.abs(h)>1e-9?(y-t[1])/h:1,q=Math.abs(y-d);if(q<b){b=q;P[0]=t[0]+(t[2]-t[0])*u;P[1]=y}}return b<Infinity},
 // a kőzetben látszó darab a (i, j) rácspontban: 0, ha nincs, különben a mérete (0–1]
 piece(q,i,j,r){const m=D.CELL_M,u=X.clamp(((i+.5)*m-(q.e<0?q.x-q.s:q.x))/q.s,0,1),t=Math.abs((j+.5)*m-q.d)/(q.w*(.45+.55*Math.sin(Math.PI*u)));return t<1&&r<D.FILL*(1-t*t*.75)?1-.45*t:0}
};
W.OREFC=C;if(typeof module!=='undefined')module.exports=C;
})(typeof window!=='undefined'?window:globalThis);
