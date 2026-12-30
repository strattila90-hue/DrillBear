/* data/volheat.js – v8.34: a vulkán hője a felszín közelében. A gép tömege lassan melegszik át, ezért a sekély, forró talajban a páncél
   kopása korlátozott; lefelé a korlát négyzetesen enged, SOFT_M alatt nincs. A kopás %/játékmásodperc (a képlete: core/physics/volheat.js). */
(function(W){
'use strict';
W.VHTDATA=Object.freeze({
 BASE:.02,PER:.2,   // a páncél kopása a határ fölött: BASE + PER · túllépés
 CAP:.05,           // a legnagyobb kopás a felszínen, vulkáni hőben (valós időben kb. 3%/mp)
 SOFT_M:60,         // eddig a mélységig véd (m)
 WARN_M:5,          // a felszínen ennyivel mélyebbre nézve figyelmeztet (m)
 WARN_TOP:3         // ennél sekélyebben él a felszíni figyelmeztetés (m)
});
})(typeof window!=='undefined'?window:globalThis);
