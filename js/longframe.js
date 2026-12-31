/* DrillBear – a böngésző hosszúképkocka-jelentésének bekötése (LFR). A szabály és a szöveg: core/engine/longframe.js, a kiírás: js/dlog.js.
   Képkockánként nem fut semmi: a böngésző csak 50 ms fölötti képkockánál szól. Régebbi böngészőben a napló a régi marad. */
(function(W){'use strict';
const K='long-animation-frame',C=W.LFRC,P=W.PerformanceObserver;let o=null;
try{if(C&&P&&P.supportedEntryTypes&&P.supportedEntryTypes.includes(K)){o=new P(l=>{try{for(const e of l.getEntries())C.add(e)}catch(_){}});o.observe({type:K,buffered:true});C.on=true}}catch(e){o=null}
W.LFR={get on(){return!!o}};
})(typeof window!=='undefined'?window:globalThis);
