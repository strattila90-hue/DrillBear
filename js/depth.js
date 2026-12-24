/* DrillBear – a mélység egységes kiírása (v7.47): az egész játékban ugyanígy, ugyanabban a mértékegységben. 10 km alatt méter, afölött kilométer.
   DPT.fmt(m): rögzített adat (rekord, rétegek, leletek) fölösleges tizedesek nélkül; DPT.live(m): a futó kijelző a felső sávban, állandó számú tizedessel, hogy ne ugráljon.
   A bemenet méter; hibás érték (NaN, végtelen): 0. Az ezres- és tizedesjel a nyelvé (js/i18n.js). */
(function(W){
'use strict';
const KM=1e4,NB='\u00a0',sep=()=>W.I18N?I18N.th:NB,dot=()=>W.I18N?I18N.dc:',';
const cut=(v,d)=>{const p=Math.pow(10,d);return Math.floor(v*p+1e-6)/p};
const num=(v,d,trim)=>{let[a,b]=cut(v,d).toFixed(d).split('.');a=a.replace(/\B(?=(\d{3})+$)/g,sep());if(b&&trim)b=b.replace(/0+$/,'');return a+(b?dot()+b:'')};
const go=(m,trim)=>{m=+m;if(!Number.isFinite(m))m=0;const s=m<0?'-':'',a=Math.abs(m);return s+(a<KM?num(a,a<10?1:0,trim)+' m':num(a/1e3,a<1e5?2:a<1e6?1:0,trim)+' km')};
W.DPT={fmt:m=>go(m,true),live:m=>go(m,false)};
})(typeof window!=='undefined'?window:globalThis);
