/* data/farside.js – a Föld közepe és a túloldal (js/farside.js). Távolság m, idő s. */
(function(W){
'use strict';
W.FARDATA=Object.freeze({
 K_UP:5,            // a felfelé út tempója a rendes fúráshoz képest: a kőzet magától lehullik a gép mögött
 EASE_M:600,        // a középpontból indulva és a felszínhez közeledve ennyi úton gyorsul / lassul a gép
 WEAR_K:.08,        // a fúrófej kopása a felfelé úton: a lehulló kőzet nem őrli újra a fogakat
 X0:45,             // itt indul a felfelé akna: a túloldali bázis mellett, a LIFT talapzatán kívül ér ki
 CORE_M:3.48e6,     // a mag sugara: ezen belül a súly a középpontig egyenletesen nullára csökken
 CLEAR_M:40,        // a felfelé akna körül ennyire nincs barlang
 SEED:0x5bd1e995,   // a túloldal világának magja az innensőéből
 KEYS:Object.freeze(['tn','tr','dp','dq','dpp','dpf','tw','dT','dh','lf','cav','pk','pkv','pkm','ho','ch','lk','e0','ot','og']) // oldalanként külön tárolt mentésmezők
});
})(typeof window!=='undefined'?window:globalThis);
