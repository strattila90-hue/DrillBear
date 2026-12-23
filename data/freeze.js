/* Drill Up v7.16 F3 (K1, K4): a fejlesztések befagyasztása.
   SURF: a felszíni épületek (műhely, üzemanyag, trafó, labor) – v7.33: a játékos kérésére ÚJRA FEJLESZTHETŐ (SURF:false).
   DEPOT: a depó fül épületei (raktártelep, szalag, vagonok, mozdony) – v7.19: a játékos kérésére ÚJRA FEJLESZTHETŐ (DEPOT:false),
     mert az első szintű raktártelep (5 t) mellett a gép rakománya nem fért el, és a fúrás megállt; a felszín és a torony marad befagyasztva.
   RIG: az SG-3 fúróállomás fix (legalább az első torony áll), toronyfejlesztés nincs; a szakaszos fúrás csőcserével marad.
   Fejleszthető marad: a fúrószár (a csőtípus: alumínium, acél, titán) és a gép saját alkatrészei a Műhelyben.
   Visszatérítés nincs, a mentés nem változik (a szintek olvasva maradnak). */
(function(W){
'use strict';
W.FREEZE={SURF:false,DEPOT:false,RIG:true,
 TXT:Object.freeze({LOCK:'A fejlesztés lezárva – az elért szint megmarad.',TAG:'befagyasztva',RIG:'Fix fúróállomás – a torony nem fejleszthető, csak a fúrószár (csőtípus).'})};
})(typeof window!=='undefined'?window:globalThis);
