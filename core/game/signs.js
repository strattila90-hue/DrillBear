/* core/game/signs.js – Gro'Mor korai jeleinek tiszta szabályai (SGNC, v7.98). Node alatt is fut; SI. Az esedékesség és a látott jelek bitjei: SCNC (core/game/scenes.js). */
(function(W){
'use strict';
const num=v=>typeof v==='number'&&isFinite(v),sat=v=>v<0?0:v>1?1:v;
const C={
 // a mentett mező javítása: {m: látott jelek, c, z: a barázdák és a kristályok helye [x, mélység, hossz]}; old: a régi mentésben látottnak számító bitek
 fix(q,n,old){const o=q&&typeof q==='object'&&!Array.isArray(q)?q:null,r={m:o&&Number.isInteger(o.m)&&o.m>=0?o.m&((1<<n)-1):old|0};
  if(o)for(const k of['c','z']){const a=o[k];if(Array.isArray(a)&&a.length===3&&a.every(num)&&a[1]>=0&&a[2]>0)r[k]=[a[0],a[1],a[2]]}return r},
 // a nyom hossza: s másodpercnyi út v sebességgel, korlátok közt
 len(v,s,L){const q=num(v)&&v>0?v*s:0;return Math.min(L[1],Math.max(L[0],q))},
 // a dobbanások pillanatnyi ereje a t időpontban (0–1): gyors felfutás nélküli, lecsengő
 beat(B,t,T){let k=0;for(let i=0;i<B.length;i++){const u=(t-B[i][0])/T;if(u>=0&&u<1){const q=B[i][1]*(1-u)*(1-u);if(q>k)k=q}}return k},
 // hány esemény kezdődött el eddig (LIST-beli [idő, …] sorok)
 past(B,t){let n=0;for(let i=0;i<B.length;i++)if(t>=B[i][0])n++;return n},
 // az áramlat sebessége oda-vissza, a jel elején és végén elhal, m/s
 wind(t,len,D){if(!num(t)||t<=0||t>=len)return 0;return D.V*Math.sin(2*Math.PI*t/D.PER)*Math.min(1,t/D.FADE,(len-t)/D.FADE)},
 // a barázda középvonalának kitérése és szélességének aránya s méterrel a kezdete után, L a teljes hossz
 sway(s,D){return D.AMP*(Math.sin(2*Math.PI*s/D.WAVE)+.35*Math.sin(2*Math.PI*s/(D.WAVE*.37)+1))},
 taper(s,L,D){return s<=0||s>=L?0:sat(Math.min(s,L-s)/D.TAPER)}
};
W.SGNC=C;if(typeof module!=='undefined')module.exports=C;
})(typeof window!=='undefined'?window:globalThis);
