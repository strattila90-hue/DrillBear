/* DensityCore – a DrillBear saját motorjának neve, verziója és a mögötte álló, meglévő részek (core/engine/mcore.js, terv: docs/TERV_medvecore.md).
   A VERSION a motoré, a játék verziójától (VER) független: új felület = középső szám, a meglévő hívás megváltozása = első szám. */
(function(W){'use strict';const F=Object.freeze;
W.MCOREDATA=F({NAME:'DensityCore',VERSION:'1.0.0',PARTS:F({quality:'Gov',gfx:'GFX',save:'Save'}),
 // hosszú képkockák (core/engine/longframe.js): MS = ennél hosszabbat jelent a böngésző; N = ennyi marad meg; SCR_MS = ennél rövidebb hívás neve nem kerül a naplóba; CH = a név hossza
 LONG:F({MS:50,N:256,SCR_MS:8,CH:90})});
})(typeof window!=='undefined'?window:globalThis);
