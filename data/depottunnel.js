/* DrillUp – a fúrt járat a depó mellett: itt jött fel a gép (tulajdonos). A telken kívül, a konténerudvar és az iroda közötti rés mögött nyílik;
   a lánctalpnyom a kerítés kapuján és a résen át a gép placcáig vezet. Méterben, HDEP-koordinátákban. Rajz: js/depottunnel.js (HBORE). */
(function(W){
'use strict';
const F=Object.freeze;
W.BOREDATA=F({
 X:30.5,Y:-6,        // a járat tengelye (x) és a szájának síkja (y)
 R:2.05,ZC:1.6,      // a furat sugara és közepének magassága
 HILL:F([11,5.6,5.1]),// a domb: hossza hátrafelé (−y), félszélessége, magassága
 STEP:.12,           // a domb szeleteinek osztása
 RIM:.42,BOLTS:18,   // a szájgyűrű vastagsága, csavarjai
 DEEP:9,DROP:.42,    // a járat látható gyűrűi és lejtése (m/m)
 GATE:F([28,33]),    // a kerítés nyílása (x-től, x-ig)
 PATH_Y:14.4,        // a lánctalpnyom eddig tart (a placcon)
 PATH_W:1.95,        // a letaposott föld félszélessége
 TRK:F([1.12,.62,.42]),// a lánctalpnyom: a tengelytől, szélessége, a bordák osztása
 EARTH:F(['#5d4630','#6f5539','#4a3725','#836646']),// föld: homlokfal, világos, sötét, rög
 GRASS:F([[58,80,30],[86,110,46]]),// a domb füve: hátul, elöl (r, g, b)
 ROCK:F(['#6b675f','#8a857b','#4c4943']),STEEL:F(['#8b5a34','#c48a55','#4a2e1a','#e0b483']),// gyűrű: réz, él, árnyék, csavar
 LAMP:'#ffd27a'
});
})(typeof window!=='undefined'?window:globalThis);
