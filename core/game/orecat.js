/* core/game/orecat.js – a nyersanyag-kereső tiszta szabályai (ORCC): a hét érc állapota, az út ideje, kopása és üzemanyaga, a réteg kifúrása,
   és a fő gomb: mi a következő lépés. Node alatt is fut, DOM nélkül. SI. Számok: data/orecat.js (ORCD). Terv: docs/TERV_nyersanyag.md.
     idő t = Σ s_i / v_i    kopás w = Σ s_i · k_i    üzemanyag m = Σ s_i · q_i      (i: mintavételi szakasz, a rétegek határán vágva)
     réteg: l = m_hiány / q · LAY_K                                               (q: a réteg hozama, kg/m) */
(function(W){
'use strict';
const X=W.PHX,D=W.ORCD,M=W.UPMAT.MAT,KS=Object.keys(W.UPMAT.K),TOP=M.length-1,num=v=>typeof v==='number'&&isFinite(v),lvl=v=>Number.isInteger(v)&&v>=0?Math.min(v,TOP):0,has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const ORES=Object.freeze(M.filter(Boolean).map(a=>a[0]).filter((n,i,a)=>a.indexOf(n)===i));
const C={ORES,
 // az érc legkisebb szintje, amelyhez kell; -1, ha egyikhez sem
 first(o){return M.findIndex(a=>!!a&&a[0]===o)},
 /* az érc állapota. u: a mostani szintek, need(k, l): ennyi hiányzik még (kg)
    'miss' a következő szinthez hiányzik, 'have' a következő szinthez megvan, 'later' csak későbbi szinthez kell, 'done' már semmihez */
 state(o,u,need){let r='done';for(const k of KS){const n=lvl(u[k])+1;for(let l=n;l<=TOP;l++){if(!M[l]||M[l][0]!==o)continue;if(l>n){if(r==='done')r='later';continue}if(need(k,l)>0)return'miss';r='have'}}return r},
 /* az érchez tartozó alkatrészek: [{k, l, m hiány}] a következő szintekhez, a hiányzók elöl; ha ott már nem kell, az első későbbi szint */
 uses(o,u,need){const a=[];let f=null;for(const k of KS){const n=lvl(u[k])+1;for(let l=n;l<=TOP;l++){if(!M[l]||M[l][0]!==o)continue;if(l===n)a.push({k,l,m:need(k,l)});else if(!f||l-n<f.g)f={k,l,m:0,g:l-n};break}}
  return a.length?a.sort((p,q)=>(q.m>0)-(p.m>0)||p.m-q.m):f?[{k:f.k,l:f.l,m:0}]:[]},
 // megnyitáskor ez van kiválasztva: a legkorábbi szintű hiányzó érc; '' ha nem hiányzik semmi
 pick(u,need){for(const o of ORES)if(C.state(o,u,need)==='miss')return o;return''},
 // a mentett cél javítása: {k alkatrész, l szint, o érc} vagy null
 fix(q){return q&&typeof q==='object'&&!Array.isArray(q)&&typeof q.k==='string'&&has(W.UPMAT.K,q.k)&&Number.isInteger(q.l)&&q.l>0&&q.l<=TOP&&M[q.l]&&M[q.l][0]===q.o?{k:q.k,l:q.l,o:q.o}:null},
 /* az út mérlege. A: a friss szakaszok [d kezdet, d vég, hossz, …] (m); B: a réteghatárok növekvő sora (m); w0: a fej mostani kopása (%)
    at(d, w, o): a d mélységben, w kopásnál o.v tempó (m/s), o.w kopás (%/m), o.q üzemanyag (kg/m), o.h kőzetszilárdság, o.c kifúrt anyag (kg/m)
    eredmény: {s hossz, t idő, w kopás a végén, m üzemanyag, h a legkeményebb kőzet, c a raktárba kerülő anyag (kg)}; hibás bemenetre null */
 trip(A,B,w0,at){if(!Array.isArray(A)||A.length%3||!A.every(num)||!num(w0))return null;let L=0;for(let i=2;i<A.length;i+=3){if(A[i]<0)return null;L+=A[i]}
  const r={s:L,t:0,w:w0,m:0,h:0,c:0},o={v:0,w:0,q:0,h:0,c:0};if(!(L>0))return r;
  const run=(d,s)=>{o.v=o.w=o.q=o.h=o.c=0;at(d,r.w,o);const v=Math.max(D.V_MIN,X.fin(o.v,0));r.t+=s/v;r.w=Math.min(100,r.w+s*Math.max(0,X.fin(o.w,0)));r.m+=s*Math.max(0,X.fin(o.q,0));r.h=Math.max(r.h,X.fin(o.h,0));r.c+=s*Math.max(0,X.fin(o.c,0))};
  for(let i=0;i<A.length;i+=3){const a=A[i],b=A[i+1],s=A[i+2];if(!(s>0))continue;const e=b>=a?1:-1,lo=Math.min(a,b),hi=Math.max(a,b),P=[lo];for(const z of B)if(z>lo&&z<hi)P.push(z);P.push(hi);
   if(!(hi>lo)){const n=Math.max(1,Math.ceil(D.N*s/L));for(let j=0;j<n;j++)run(a,s/n);continue}
   for(let q=0;q<P.length-1;q++){const j=e>0?q:P.length-2-q,g=P[j],z=(P[j+1]-g)*s/(hi-lo),n=Math.max(1,Math.ceil(D.N*z/L));for(let c=0;c<n;c++){const f=(c+.5)/n;run(g+(P[j+1]-g)*(e>0?f:1-f),z/n)}}}
  return r},
 /* a hiányzó m tömeg kifúrása a d0–d1 rétegből (d1: ameddig a páncél is bírja), q kg/m hozammal; d: ahol a gép vagy a járat alja áll
    {t:'D', a kezdő mélység, b vége, s} egyenesen lefelé; ha lefelé már nem fér el, {t:'S', d mélység, s} oldalra; null, ha nem megy */
 lay(m,q,d,d0,d1){if(!(m>0)||!(q>0)||!num(d)||!num(d0)||!num(d1))return null;const s=Math.max(D.LAY_MIN,X.div(m,q)*D.LAY_K),lo=d0+D.PAD_M,hi=d1-D.PAD_M;if(!isFinite(s)||!(hi>lo))return null;
  const a=Math.max(d,d0);if(a+s<=hi)return{t:'D',a,b:a+s,s};return{t:'S',d:X.clamp(d,lo,hi),s}},
 /* mi állja útját az indulásnak: '' semmi. r: a trip eredménye; c: {base, h a fej határa most, h0 új fejjel, w0 kopás, fuel, low ennyi alatt a tank kiürültnek számít, full teli tank, room szabad hely (kg)}
    A bázison az egész úthoz kell elég fej és üzemanyag (ha teli tankkal, új fejjel sem elég, akkor is indul, több fordulóban); a mélyben addig megy, amíg bírja, hogy a megszakított út folytatható legyen. */
 block(r,c){if(!r)return'none';if(r.h>c.h0)return'hard';if(r.h>c.h||c.w0>=D.WEAR_MAX||c.base&&r.w>D.WEAR_MAX&&c.w0>0)return'bit';if(!(c.room>0))return'room';return(c.base?r.m*D.FUEL_K>c.fuel&&!c.full:!(c.fuel>c.low))?'fuel':''},
 /* hány fordulóban ér oda (az akna közben megmarad): c: {tank teli tank (kg), hold a raktár (kg), fuel, room}; 1, ha egyből */
 legs(r,c){if(!r)return 1;const n=(m,now,full)=>m>now&&full>0?1+Math.ceil((m-now)/full):1,k=Math.max(n(r.m*D.FUEL_K,c.fuel,c.tank),n(X.fin(r.c,0),Math.max(0,c.room),c.hold),r.w>D.WEAR_MAX?2:1);return isFinite(k)?k:1},
 /* a fő gomb. c: {st érc állapota, own szkenner, act megy az automata, base a bázison, r az akadály, shelf a polcon elég, cargo van belőle a gépben, cash van pénz a fejlesztésre}
    'buy' szkenner, 'fuel' tankolás, 'fix' fej javítása, 'mend' páncél javítása, 'unload' kirakodás, 'bit' / 'armor' jobb fej / páncél, 'home' HAZA, 'go' odafúrás, 'halt' átveszem, 'up' fejlesztés,
    'cash' pénz hiányzik, '' nincs teendő */
 next(c){if(c.st==='later'||c.st==='done')return'';if(c.act)return'halt';
  if(c.st==='have')return !c.base?'home':!c.shelf?'unload':c.cash?'up':'cash';
  if(!c.own)return c.base?'buy':'home';
  switch(c.r){case'':return'go';case'hard':return'bit';case'heat':return'armor';case'fuel':return c.base?'fuel':'home';case'bit':return c.base?'fix':'home';case'hull':return c.base?'mend':'home';case'room':return c.base?'unload':'home'}return''},
 // a rávezetés lépése, amelyet itt még nem látott: a hely neve ('ws' Műhely, 'cat' katalógus, 'go' indulás, 'home' megvan az érc) vagy ''
 guide(seen,where,n){const b=D.GUIDE[where];if(!b||(seen|0)&b)return'';if(where==='go'&&n!=='go'||where==='home'&&n!=='home')return'';return where}
};
W.ORCC=C;if(typeof module!=='undefined')module.exports=C;
})(typeof window!=='undefined'?window:globalThis);
