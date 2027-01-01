/* data/gantry.js – v7.95: a műhely bakdaruja (core/game/gantry.js, js/gantry.js, render/gantry.js). SI: m, m/s, s.
   v8.67 (tulajdonosi döntés): a daru a műhely épülete előtt áll, a gépet nem követi; csak a műhelyállásban emel (data/shopbay.js).
   Rögzített, valódi méretű szerkezet: a nagyítástól nem függ, a gép átfér alatta. */
(function(W){
'use strict';
const F=Object.freeze;
W.GANTDATA=F({
 PARK_X:-38.4,       // a daru közepe: a műhely épületének közepe (data/yardgate.js FRONT)
 LEG:11.7,           // a két láb fél távolsága
 BEAM_Z:19.4,BEAM_H:1.7,OVER:1, // a főtartó alja, magassága és túlnyúlása a lábon
 RAIL_Z:.22,         // a darusín teteje a talaj fölött (a bázis vágányával azonos)
 TV:6.5,TA:9,        // a futómacska sebessége és gyorsulása
 HV:10,              // a horog emelési sebessége teher nélkül
 TROL:9.8,           // a futómacska ennyire mehet el a közepétől
 HOOK_PARK:2.4,      // a horog ennyivel lóg a főtartó alatt, ha nincs terhe: a himba és a két lánc a gép fölött függ
 MIN_ROPE:1.2,       // a kötél legkisebb hossza
 GRAB:.2             // a horog ennyire a fogási ponttól már megfogja
});
})(typeof window!=='undefined'?window:globalThis);
