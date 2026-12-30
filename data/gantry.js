/* data/gantry.js – v7.95: a bázis állandó, sínen járó bakdaruja (core/game/gantry.js, js/gantry.js, render/gantry.js). SI: m, m/s, s.
   Rögzített, valódi méretű szerkezet: a nagyítástól nem függ, a gép átfér alatta. */
(function(W){
'use strict';
const F=Object.freeze;
W.GANTDATA=F({
 X0:-40,X1:218,      // a daru közepe e két hely között járhat (a bázis hossza)
 PARK_X:-31,         // itt áll, ha a gép nincs a bázison
 LEG:11.7,           // a két láb fél távolsága
 BEAM_Z:19.6,BEAM_H:1.2,OVER:1.6, // a főtartó alja, magassága és túlnyúlása a lábon
 RAIL_Z:.22,         // a darusín teteje a talaj fölött (a bázis vágányával azonos)
 V:12,A:6,           // a daruhíd legnagyobb sebessége és gyorsulása
 TV:6.5,TA:9,        // a futómacska sebessége és gyorsulása
 HV:10,              // a horog emelési sebessége
 TROL:9.8,            // a futómacska ennyire mehet el a közepétől
 LUG:F([-13.2,0]),  // a gép farki emelőfüle [a, b], gép-m (data/erect.js rendszerében)
 HOOK_PARK:9.2,      // a horog ennyivel lóg a főtartó alatt, ha nincs terhe (a gép kéménye fölött)
 MIN_ROPE:1.2,       // a kötél legkisebb hossza
 LEAD:7.9,           // a daru közepe ennyivel a gép orra mögött áll (a fekvő gép közepe)
 DEAD:3,             // ennél kisebb eltérésnél nem indul el a gép után
 GRAB:.5            // a horog ennyire a fültől már megfogja
});
})(typeof window!=='undefined'?window:globalThis);
