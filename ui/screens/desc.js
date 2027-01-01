/* DrillBear™ – a Tudás fül leírásai (v7.90): ásványok, leletek, a láva kincsei, más érdekes anyagok. Adat: data/desc.js.
   Csak azt mutatja, amit a játékos már elért vagy megtalált; a többi „???”. A láva kincseinek jegyzéke a mentésben S.lvk (bitek a DESCD.L sorrendjében). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('desc');
const D=W.DESCD,LK=Object.keys(D.L),OIL_M=400,ALIEN=9;/* 400 m: innen vannak olaj- és gáztelepek; 9: a legjobb páncél és fúrófej szintje */
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),line=(o,k)=>own(o,k)?'<br>'+o[k]:'';
const bits=()=>{const v=S.lvk;return Number.isInteger(v)&&v>0?v:0};
const cave=re=>{const f=W.CAV?CAV.found():{};for(const k in f)if(re.test(k))return true;return false};
// mikor ismert egy különleges anyag
const SEEN={'Kőolaj':()=>S.max>=OIL_M,'Földgáz':()=>S.max>=OIL_M,'Az üregek világító kristálya':()=>cave(/^cry/),
 'Ősi idegen acél':()=>S.u.h>=ALIEN||S.u.f>=ALIEN||cave(/^ali/),'Hajtogatott tér':()=>Math.max(S.u.c,S.u.t)>=FOLDDATA.LV0,"Gro'Mor kristálya":()=>!!(S.gr&&S.gr.k),"Gro'Mor kristálylapja":()=>!!(S.gr&&S.gr.r)};
const seen=k=>{try{return own(SEEN,k)&&!!SEEN[k]()}catch(e){return false}};
const card=(k,t,on,c)=>on?`<div class="card" style="border-left:6px solid ${c}"><b>${k}</b><br><span class="mu">${t}</span></div>`:'<div class="card" style="opacity:.4"><b>???</b></div>';
W.DSC={seen,
 m:k=>line(D.M,k),f:k=>line(D.F,k),
 // a láva egy kincse előkerült
 lava(k){const i=LK.indexOf(k);if(i<0)return false;S.lvk=bits()|1<<i;return true},
 has:k=>{const i=LK.indexOf(k);return i>=0&&!!(bits()&1<<i)},
 html(){const n=LK.filter(DSC.has).length,X=Object.keys(D.X);
  return`<h3>A láva kincsei (${n}/${LK.length})</h3>${n?LK.map(k=>card(k,D.L[k],DSC.has(k),'#ff7a1a')).join(''):'<div class="mu">A láva ritka képződményei: fúrj át egy lávatavon vagy magmavezetéken.</div>'}<h3>Más érdekes anyagok</h3>${X.map(k=>card(k,D.X[k],seen(k),'#7fd8c8')).join('')}`}};
})(typeof window!=='undefined'?window:globalThis);
