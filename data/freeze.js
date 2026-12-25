/* Drill Up v7.16 F3 (K1, K4): a fejlesztések befagyasztása.
   SURF: a felszíni épületek (műhely, üzemanyag, trafó, labor) – v7.34: a játékos kérésére ÚJRA FEJLESZTHETŐ (SURF:false).
   DEPOT: a depó fül épületei (raktártelep, szalag, vagonok, mozdony) – v7.19: a játékos kérésére ÚJRA FEJLESZTHETŐ (DEPOT:false),
     mert az első szintű raktártelep (5 t) mellett a gép rakománya nem fért el, és a fúrás megállt; a felszín és a torony marad befagyasztva.
   Az SG-3 tornya nem fejleszthető (js/rig.js, v7.66).
   Visszatérítés nincs, a mentés nem változik (a szintek olvasva maradnak). */
(function(W){
'use strict';
W.FREEZE={SURF:false,DEPOT:false,
 TXT:Object.freeze({LOCK:'A fejlesztés lezárva – az elért szint megmarad.',TAG:'befagyasztva'})};
})(typeof window!=='undefined'?window:globalThis);
