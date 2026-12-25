/* data/hoist.js – a HAZA gomb átmenete (js/winch.js): a csörlő röviden megemeli a gépet, a kép elsötétül, és a gép már a felszínen van. Távolság m, idő s. */
(function(W){
'use strict';
W.HOISTDATA=Object.freeze({
 SHORT_M:18,      // eddig a mélységig sötétítés nélkül, végig látszik a felhúzás
 T_SHORT:1.3,     // a rövid felhúzás ideje
 T_UP:1.15,       // a látható emelés és az elsötétedés ideje
 TRAVEL_M:10,     // ennyit emelkedik a gép, mire a kép teljesen sötét
 DARK:Object.freeze([.35,.95]), // az elsötétedés eleje és vége a T_UP hányadában
 T_IN:.6,         // a kivilágosodás ideje a felszínen
 T_LAY:1.4        // a lefektetés ideje a felszínen (a felállító rendes menete 2,6 s)
});
})(typeof window!=='undefined'?window:globalThis);
