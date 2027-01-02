/* core/gfx/phoneview.js – v8.77: telefon-e a gépnek mutatkozó böngésző, és mekkora keret kell neki (PHVC). Tiszta függvények, Node alatt is futnak. Számok: data/phoneview.js.
   o = {iw,ih a lap; sw,sh a kijelző; sc a böngésző nézetkicsinyítése; tp érintőpontok száma; co ujjal kezelt-e} */
(function(W){'use strict';
const D=W.PHVD,ok=v=>typeof v==='number'&&isFinite(v)&&v>0;
// a lap valódi szélessége a kijelzőn: a kijelző mérete, vagy ha a kicsinyítés érdemben kisebbet mutat (a böngésző a kijelzőt is letagadja), az; 0: nem tudható
const real=o=>{const a=ok(o.sw)?o.sw:0,b=ok(o.sc)&&o.sc<D.SC_MAX&&ok(o.iw)?o.iw*o.sc:0;return a&&!(b&&b<a*D.LIE)?a:b};
W.PHVC=Object.freeze({
 need(o){if(!o||!ok(o.iw)||!ok(o.tp)||!o.co||o.iw<D.IW_MIN)return false;const r=real(o);if(!r)return false;
  return(ok(o.sh)?Math.min(r,o.sh):r)<D.PHONE_W&&o.iw/r>=D.K_MIN},
 // k = a keret nagyítása, w×h = a keret belső mérete (ekkorának látja magát a játék)
 fit(o){o=o||{};const r=real(o),iw=ok(o.iw)?o.iw:0,k=r&&iw?Math.min(D.K_MAX,Math.max(1,iw/r)):1;return{k,w:iw/k,h:(ok(o.ih)?o.ih:0)/k}}
});
})(typeof window!=='undefined'?window:globalThis);
