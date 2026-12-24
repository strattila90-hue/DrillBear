/* DrillUp – v7.50: a járatok beomlásának szabályai (tiszta számítás, DOM és rajz nélkül). Szakasz: [x0, d0, x1, d1, …] méterben, az idők másodpercben.
   Hibás bemenet (NaN, végtelen, negatív kor, 0 élettartam): nem omlik, nem repedezik. */
(function(W){
'use strict';
const fin=Number.isFinite;
const CLPS={
 // a pont távolsága a szakasztól (m); hibás bemenetre 0 (= védett)
 dist(g,x,d){if(!g||!fin(x)||!fin(d))return 0;const x0=+g[0],d0=+g[1],ex=g[2]-x0,ed=g[3]-d0,l=ex*ex+ed*ed;let t=l>1e-9?((x-x0)*ex+(d-d0)*ed)/l:0;t=t<0?0:t>1?1:t;const r=Math.hypot(x-x0-ex*t,d-d0-ed*t);return fin(r)?r:0},
 due(age,life){return life>0&&fin(age)&&fin(life)&&age>=life},
 // repedezési lépcső: 0 (ép) … n (omlás előtt)
 level(age,life,warn,n){if(!(life>0)||!(age>0)||!fin(age)||!fin(life)||!(n>0))return 0;const w=Math.min(warn>0?warn:0,life),t=age-(life-w);if(!(w>0))return 0;return t<=0?0:Math.min(n,1+Math.floor(t/w*n))}
};
W.CLPS=CLPS;if(typeof module!=='undefined'&&module.exports)module.exports=CLPS;
})(typeof window!=='undefined'?window:globalThis);
