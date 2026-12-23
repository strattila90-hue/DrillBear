/* DrillUp – a főmenü DrillBear logójának és reteszes indítógombjának adatai (rajz: tools/logo.js, működés: js/mmlogo.js, stílus: ui/screens/mainmenu.css).
   VIEW, CONE: a rajz saját egységeiben [x, y, szélesség, magasság]; PIN: a törzscsukló csapja, e körül fordul az elülső törzs. Idők másodpercben. */
(function(W){'use strict';
W.LOGODATA=Object.freeze({
 VIEW:Object.freeze([-62,-128,1764,642]),CONE:Object.freeze([1356,92,330,320]),PIN:Object.freeze([677,372]),
 PX:1200,FRAMES:6,
 BEND_DEG:-6,   // ennyit emel a fején a gép, amikor a retesz kinyílt
 HOLD_S:1.2,    // ennyi ideig kell nyomva tartani
 BACK_S:.35,    // elengedve ennyi idő alatt ugrik vissza a teljesen kihúzott retesz
 RUN_S:1.3,     // a kattanás után ennyivel indul a játék
 RUN_CALM_S:.15,// ugyanez a telefon „kevesebb mozgás” beállításával
 TURNS:1.5,     // a fogaskerekek fordulata a teljes kihúzás alatt
 TICKS:9        // kattanások száma kihúzás közben
})})(typeof window!=='undefined'?window:globalThis);
