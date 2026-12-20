/* DrillUp – v7.16: az effekt-őr (js/fxguard.js) állandói. */
(function(W){
'use strict';
W.FXGDATA=Object.freeze({
 HALF:.5,         // egy effekt mozgóátlaga legfeljebb a célidő ennyiszerese lehet (a teljes képfrissítési célhoz mérve)
 N_OVER:45,       // ennyi egymás utáni túllépő képkocka után lép (≈ 0,4–0,75 s)
 EMA_A:.08,       // az effekt-költség és a képkockaidő mozgóátlagának súlya
 SETTLE_MS:2500,  // a lépés után ennyi ideig figyeli, javult-e a képkockaidő
 IMPROVE:.9,      // javulás = a képkockaidő legfeljebb ennyiszerese a lépés előttinek; különben visszaállít
 WAIT_LOG_MS:30000,// a felgyűlt rajzmunka (világkép) naplózása legfeljebb ennyi ms-onként
 TILT_DS_K:2,     // visszavett makett-homály: ennyiszer kisebb homály-kép (THEMEDATA.TILT_DS szorzója)
 MAXL:Object.freeze([2,1]),// effektenként a legmagasabb szint: makett-homály 0 teljes, 1 visszavett, 2 ki; bloom 0 teljes, 1 ki
 // ---- v7.18: rajzmunka-őr – a világkép visszavehető rétegei, ha a felgyűlt rajzmunka (FXG.w) tartósan a határ (HALF × célidő) fölött van ----
 W_STEPS:Object.freeze(['tun','deb','wch','pix']),// sorrend: a járatfal-minta (v7.17), majd a közvetlen járatrajz törmeléke; v7.19 K0 D5: utánuk a diagnosztikai lépések (W_DIAG); egyszerre egy próba
 W_LOW:.35,       // hiszterézis: visszaállítani csak akkor, ha a felgyűlt rajzmunka a határ ennyiszerese alatt van…
 W_RESTORE_MS:20000,// …ennyi ideig folyamatosan
 W_HOLD_MS:60000, // egy megtartott lépés legalább ennyi ideig marad (nincs ki-be kapcsolgatás)
 W_BACK_MAX:8,    // visszaállítás után a következő lépéshez szükséges túllépő képkockák szorzója duplázódik (legfeljebb ennyi)
 /* v7.19 K0 D5: diagnosztikai lépések – a W_STEPS végén, a játékbeli lépések után; a próba (SETTLE_MS) végén MINDIG visszaáll, csak naplóz
    (javult-e a képkockaidő), és a munkamenetben egyszer fut: 'wch' = sütött darabok ki (élő rajz), 'pix' = Pixi-világ ki (Canvas2D) */
 W_DIAG:Object.freeze(['wch','pix'])
});
})(typeof window!=='undefined'?window:globalThis);
