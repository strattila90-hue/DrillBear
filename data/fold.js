/* data/fold.js – hajtogatott tér: a raktér és a tartály idegen lemeze (kitalált; terv: docs/TERV_hajtogatott_ter.md). Csak adat, SI.
   Számítás: core/physics/fold.js (FOLD). */
(function(W){
'use strict';
W.FOLDDATA=Object.freeze({
 M0_KG:150e3,        // eddig a gép teljes tömege érződik kívülről; fölötte egyre kisebb része
 ROCK_RHO_KGM3:2700, // a rakomány átlagos sűrűsége (kőzet), a belső hely kiírásához
 HOLD_M3:30          // a raktér valódi, kívülről is meglévő helye (becslés a gép méretéből)
});
})(typeof window!=='undefined'?window:globalThis);
