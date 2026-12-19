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
 MAXL:Object.freeze([2,1]) // effektenként a legmagasabb szint: makett-homály 0 teljes, 1 visszavett, 2 ki; bloom 0 teljes, 1 ki
});
})(typeof window!=='undefined'?window:globalThis);
