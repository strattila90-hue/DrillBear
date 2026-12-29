/* data/fold.js – hajtogatott tér: a raktér és a tartály idegen lemeze (kitalált; terv: docs/TERV_hajtogatott_ter.md). Csak adat, SI.
   Számítás: core/physics/fold.js (FOLD). */
(function(W){
'use strict';
W.FOLDDATA=Object.freeze({
 M0_KG:150e3,        // eddig a gép teljes tömege érződik kívülről; fölötte egyre kisebb része
 ROCK_RHO_KGM3:2700, // a rakomány átlagos sűrűsége tömören (kőzet), a belső hely kiírásához
 LOOSE_K:1.3,        // a tört kőzet ennyivel több helyet foglal, mint a tömör
 HOLD_M3:13.7,       // a raktér valódi tartálya: 3,2 × 2,2 × 1,95 m (docs/TERV_3d_belso.md)
 LV0:5               // a raktér vagy a tartály ettől a szinttől (6.) mutatja a leírást a Tudás fülön
});
})(typeof window!=='undefined'?window:globalThis);
