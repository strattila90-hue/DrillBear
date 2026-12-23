/* DrillUp – a főmenü DrillBear logójának adatai (rajz: tools/logo.js, működés: js/mmlogo.js, stílus: ui/screens/mainmenu.css).
   VIEW, CONE: a rajz saját egységeiben [x, y, szélesség, magasság]; PIN: a törzscsukló csapja, e körül fordul az elülső törzs. */
(function(W){'use strict';
W.LOGODATA=Object.freeze({
 VIEW:Object.freeze([-62,-128,1764,642]),CONE:Object.freeze([1356,92,330,320]),PIN:Object.freeze([677,372]),
 PX:1200,FRAMES:6,
 BEND_DEG:-6    // ennyit emel a fején a gép induláskor
})})(typeof window!=='undefined'?window:globalThis);
