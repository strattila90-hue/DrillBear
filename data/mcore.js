/* MedveCore – a DrillBear saját motorjának neve, verziója és a mögötte álló, meglévő részek (core/engine/mcore.js, terv: docs/TERV_medvecore.md).
   A VERSION a motoré, a játék verziójától (VER) független: új felület = középső szám, a meglévő hívás megváltozása = első szám. */
(function(W){'use strict';const F=Object.freeze;
W.MCOREDATA=F({NAME:'MedveCore',VERSION:'1.0.0',PARTS:F({quality:'Gov',gfx:'GFX',save:'Save'})});
})(typeof window!=='undefined'?window:globalThis);
