/* core/game/dayquake.js – a napi rengés tiszta szabályai (DQKC, v8.00). Node alatt is fut; SI. */
(function(W){
'use strict';
const X=W.PHX,D=W.DAYQ,num=v=>typeof v==='number'&&isFinite(v);
const C={
 // mentés: k a nap, x, d a lelet helye, f az oldal, g: megvan; sn: utoljára láttuk (ms)
 fix(q){const o=q&&typeof q==='object'&&!Array.isArray(q)?q:{},r={k:typeof o.k==='string'?o.k.slice(0,12):'',g:o.g?1:0,sn:num(o.sn)&&o.sn>=0?o.sn:0};if(num(o.x)&&num(o.d)&&o.d>0){r.x=o.x;r.d=o.d;r.f=o.f?1:0}return r},
 // determinisztikus véletlen 0–1 a naptól és egy sorszámtól
 rnd(s,n){let h=2166136261^n;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return(h>>>0)/4294967296},
 lead(v){return X.clamp(X.fin(v,0)*D.LEAD_S,D.LEAD[0],D.LEAD[1])},
 // oldalirányú eltolás, m
 side(a,b,lane){const n=D.LANES[Math.min(D.LANES.length-1,Math.floor(a*D.LANES.length))]*lane;return b<.5?-n:n},
 // elérte-e a gép a leletet a d0 és d1 közti úton, az x helyen
 hit(x,d0,d1,px,pd){return Math.abs(x-px)<=D.R_M&&Math.min(d0,d1)-D.R_M<=pd&&Math.max(d0,d1)+D.R_M>=pd},
 // elhagyta-e: s a haladás iránya (+1 le, −1 fel)
 miss(d,pd,s){return (d-pd)*s>D.MISS_M||Math.abs(d-pd)>D.FAR_M},
 away(now,sn){return sn>0&&now-sn>=D.AWAY_S*1e3}
};
W.DQKC=C;if(typeof module!=='undefined')module.exports=C;
})(typeof window!=='undefined'?window:globalThis);
