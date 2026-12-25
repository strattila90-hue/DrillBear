/* data/demo.js – a próbaverzió (DEMO) adatai. Terv: docs/TERV_demo.md. SI: m.
   LIVE: amíg hamis, a weben a teljes játék fut; igazra csak a tulajdonos jóváhagyásával, a bolt megnyitásakor állítsd. */
(function(W){
'use strict';
W.DEMODATA=Object.freeze({
 LIVE:false,
 LIMIT_M:4000,      // eddig szabad fúrni: a gránit teteje (tulajdonosi döntés; tools/playbot.js mérése: kb. 1 óra)
 TURN_M:60,         // a megkezdett ívforduló ennyivel mehet a határ alá (az ív kb. 9 m, régi járat miatt halasztva legfeljebb 40 m-rel több)
 URL:'https://strattila.itch.io/drillbear', // a teljes játék boltja (itch.io); üresen a gomb nem látszik
 KEY:'du_full',     // böngésző-szintű jelző: '1' = régi játékos, teljes játék; '0' = próba
 HOLD_S:.4          // a kártya a megállás után ennyivel jelenik meg
});
})(typeof window!=='undefined'?window:globalThis);
