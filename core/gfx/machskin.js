/* DrillUp – v8.03: a gép anyagképeinek tiszta számításai (Node alatt is fut): van-e kép, szintfény, izzó udvar. Számok: data/machskin.js */
(function(W){
'use strict';
const TAU=2*Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,num=(v,d)=>Number.isFinite(v)?v:d;
W.MSKC={
 lv(l){return cl(num(+l,0)|0,0,9)},
 has(D,l){return!!D.HAS[W.MSKC.lv(l)]},
 // a képre kerülő hozzáadott fény ereje t (s) időpontban; „kevesebb mozgás” (still): lüktetés nélkül
 glow(D,l,t,still){const i=W.MSKC.lv(l),a=D.GLOW[i];return a>0?cl(a+(still?0:D.PULSE[i]*Math.sin(TAU*D.PULSE_HZ*num(t,0))),0,1):0},
 // az udvar ereje d (m) mélységben
 aura(D,l,d,t,still){const q=D.AURA[W.MSKC.lv(l)];if(!q)return 0;const u=cl((num(d,0)-D.HOT_M[0])/Math.max(1,D.HOT_M[1]-D.HOT_M[0]),0,1),k=1-(1-D.HOT_K)*u*u*(3-2*u);
  return cl(q[1]*k*(still?1:1+.18*Math.sin(TAU*D.PULSE_HZ*num(t,0))),0,1)}
};
})(typeof window!=='undefined'?window:globalThis);
