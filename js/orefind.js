/* DrillBear – a hiányzó érc keresése (OREF, v8.27). Számok: data/orefind.js (ORFD), szabály: core/game/orefind.js (OREFC), a szkenner: js/scimap.js (SMAP),
   rajz: render/orefind.js (OREFR) és render/scimapart.js, felület: ui/screens/orefind.js (OREFU). Terv: docs/TERV_muhely3.md 4.
   A telér csak annyi ércet ad, amennyi a kijelölt fejlesztéshez hiányzik; nem kötelező, egyenesen fúrva is összejön.
   Mentés: S.ot = {n sorszám, o érc, k alkatrész, l szint, x, d, e irány, s hossz, w fél vastagság, m tömeg, g kifúrt rész}, oldalanként (FARDATA.KEYS). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('orefind');
const D=W.ORFD,C=W.OREFC,KS=W.UPMAT.K,TOP=W.UPMAT.MAT.length-1,AP=new Float64Array(2);
let ok=null,S0=null;
const hs=(i,j,k)=>{let h=Math.imul(i|0,0x27d4eb2d)^Math.imul(j|0,0x165667b1)^Math.imul(k+11|0,0xc2b2ae3d);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;h=Math.imul(h,0x297a2d39);h^=h>>>15;return(h>>>0)/4294967296};
// f() értéke úgy, mintha a gép d mélyen lenne
const at=(d,f)=>{const o=S.depth;S.depth=d;try{return f()}finally{S.depth=o}};
const OREF={res:null,
 st(){const q=S.ot;if(q&&q===ok&&S0===S)return q;S0=S;return ok=S.ot=C.fix(q,KS,TOP)||{n:0}},
 off(){return UMT.free()||!!(W.FAR&&FAR.asc())},
 // az élő telér, vagy null
 mark(){if(!S.ot||OREF.off())return null;const q=OREF.st();return q.o&&q.g<1?q:null},
 // ennyi hiányzik még a szinthez a polcon és a gép raktárában lévőn túl (kg)
 need(k,l){if(l>TOP||!(l>0))return 0;const m=UMTC.mat(l);return m?Math.max(0,UMTC.short(UMT.st(),k,l)-(S.cg[m]||0)):0},
 // a hiányzó ércek, ásványonként egy sor: a legkevesebb hiányú alkatrésszel (k: ezt az alkatrészt részesíti előnyben)
 wants(k0){const a=[];if(OREF.off())return a;for(const k in KS){const l=(S.u[k]|0)+1,m=OREF.need(k,l);if(!(m>1e-6))continue;const o=UMTC.mat(l),r=a.find(q=>q.o===o);if(!r)a.push({o,k,l,m});else if(k===k0||r.k!==k0&&m<r.m){r.k=k;r.l=l;r.m=m}}return a},
 // meddig bírja a páncél a d0–d1 sávban (m); NaN, ha a tetején sem
 safe(d0,d1){const h=H[S.u.h],f=d=>at(d,()=>{const c=calc();return c.Tm<=h[1]*D.HEAT_K&&c.P<=h[2]*D.HEAT_K});if(!f(d0))return NaN;if(f(d1))return d1;for(let i=0;i<24;i++){const m=(d0+d1)/2;if(f(m))d0=m;else d1=m}return d0},
 /* keresés a k alkatrész l. szintjéhez. r: 'dep' telér, 'lay' csak a réteg (gyorsan összejön), 'hard' kemény a fejnek, 'heat' gyenge a páncél, 'ok' nem hiányzik */
 find(k,l){const o=UMTC.mat(l),m=OREF.need(k,l),L=UMTC.lay(LY,o),R=OREF.res={r:'ok',o,k,l,m,n:'',d0:0,d1:0,t:0,q:0,s:0};if(!(m>1e-6)||!L||OREF.off())return R;
  R.n=L[0];R.d0=L[1];R.d1=L[2];if(HR[LY.indexOf(L)]>BIT.cap()){R.r='hard';return R}const s=OREF.safe(L[1]+1,L[2]-1);if(!(s>L[1]+1)){R.r='heat';return R}
  const v=at(L[1]+(s-L[1])*.1,()=>PACE.here(calc())),q=L[5].find(x=>x[0]===o)[1];R.t=C.time(m,q,v);R.r='lay';R.q=q*(L[5].find(x=>x[0]===o)[2]<100?.05:1);/* az olcsó kőzetanyagból a step() is ennyit ad (index.html bk) */R.s=s;if(!C.worth(m,q,v))return R;
  const c=OREF.mark();if(c&&c.o===o&&!C.far(c,S.x,S.depth)){R.r='dep';c.k=k;c.l=l;c.m=c.m*c.g+m;c.g=1-m/c.m;return R}
  // honnan indul a kitérő: a gép helyéről, ha a rétegben van, különben a járatok rétegbe eső pontjától, végül az akna alól
  if(S.depth>=L[1]&&S.depth<=s){AP[0]=S.x;AP[1]=S.depth}else if(!C.anchor(S.tn,L[1],s,S.depth>L[2]?L[2]:Math.max(S.depth,S.max||0),AP)){AP[0]=S.x;AP[1]=L[1]}
  const n=OREF.st().n+1,sd=W.VEINB?VEINB.seed():0,p=C.plan(AP[0],AP[1],v,L[1],s,C.rnd(sd,n*2),C.rnd(sd,n*2+1));if(!p)return R;
  S.ot=ok=Object.assign({n,o,k,l},p,{m,g:0});S0=S;R.r='dep';OREF.dirty();try{save()}catch(e){}return R},
 // a sütött kőzetdarabok újrarajzolása (új telér)
 dirty(){try{ORB.mver++;WCH.tunFlush()}catch(e){}},
 // a step()-ből: a friss kőzetben megtett szakasz hozama
 drill(x0,d0,x1,d1){const q=OREF.mark();if(!q)return 0;const l=C.len(q,x0,d0,x1,d1);if(!(l>0))return 0;const w=OREF.need(q.k,q.l),kg=PHX.fin(Math.min(C.yield(q,l),w,ORB.room()),0);
  if(kg>0){if(q.g===0){try{ding()}catch(e){}try{if(W.FEEL)FEEL.hap(35)}catch(e){}}DEP.add(q.o,kg);q.g=Math.min(1,q.g+PHX.div(kg,q.m))}
  if(w-kg<=1e-6||q.g>1-1e-9){q.g=1;try{ding()}catch(e){}try{if(W.FEEL)FEEL.hap([20,40,60])}catch(e){}msg('{i:pick} Megvan az érc a fejlesztéshez: '+q.o+', '+fk(q.m))}return kg},
 // a kőzetben látszó darabok az ORB tömbjeibe (js/orebind.js vis); a kifúrt telér maradéka a következő keresésig a falban marad
 vis(x0,x1,d0,d1){const q=typeof S!=='undefined'&&S&&S.ot?OREF.st():null;if(!q||!q.o)return;const o=ORB.byName.get(q.o),m=D.CELL_M,a=q.e<0?q.x-q.s:q.x,NP=ORESDATA.POCKET.PIECE_MAX;if(o===undefined)return;
  const i0=Math.floor(Math.max(x0-m,a)/m),i1=Math.floor(Math.min(x1+m,a+q.s)/m),j0=Math.floor(Math.max(d0-m,q.d-q.w)/m),j1=Math.floor(Math.min(d1+m,q.d+q.w)/m);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1&&ORB.n<NP;i++){const r=C.piece(q,i,j,hs(i,j,q.n));if(!r)continue;const u=hs(i,j,q.n+101),L=(D.PIECE_M[0]+(D.PIECE_M[1]-D.PIECE_M[0])*u)*(.55+.45*r);
   ORB.put((i+.2+.6*hs(i,j,3))*m,(j+.2+.6*hs(i,j,5))*m,(hs(i,j,7)-.5)*1.1,L,L*D.ASP,o,u>.5?1:-1,Math.floor(hs(i,j,9)*4)&3,0,1);if(u>D.GLOW[0]&&ORB.gn<ORB.GX.length){const g=ORB.gn++,z=ORB.n-1;ORB.GX[g]=ORB.VX[z];ORB.GD[g]=ORB.VD[z];ORB.GS[g]=D.GLOW[1]}}}
};
W.OREF=OREF;
})(typeof window!=='undefined'?window:globalThis);
