/* data/pace.js – v7.53: a fúrás tempója. Normál játékban nincs időgyorsítás: a gyorsaságot a fúrófej adja.
   Tulajdonosi döntés: a kezdő fej kb. 1 m/s, a legjobb különleges fej kb. 65 m/s puha kőzetben, a képernyőn mérve. */
(function(W){
'use strict';
W.PACEDATA=Object.freeze({
 V0_MPS:1,        // a legelső fej tempója puha kőzetben, m/s (valós idő)
 V1_MPS:65,       // a legjobb fej tempója puha kőzetben, m/s (valós idő)
 POW_EXP:.15,     // a meghajtás hatása: (teljesítmény / a fejhez illő szint teljesítménye)^EXP
 POW_LO:.4,       // gyenge meghajtással legalább ennyi marad a tempóból
 POW_HI:1.2,      // erősebb meghajtással legfeljebb ennyi
 T_SCALE:60,      // a gép belső órája (kopás, generátor, hőkár) valós másodpercenként ennyi játékmásodpercet lép – állandó
 T_TRAVEL:3,      // kész járatban és a felszínen haladva ennyi
 /* v7.97: a mély rétegek rövidebb útja (docs/TERV_v797_tempo.md): a tempó M0 és M1 között 1-ről K-ra nő (a mélység logaritmusa szerint) */
 DEEP_M0:4000,DEEP_M1:35000,DEEP_K:3,
 VIS_MAX_MPS:40,  // a látható fúrás felső határa, m/s (tulajdonosi döntés); lágyan simul hozzá, a gyorsabb fej gyorsabb marad
 VIS_N:4,         // a simulás élessége
 ORE_M0:35000,    // az itt vagy mélyebben kezdődő rétegek ásványából méterenként ORE_K-szor kevesebb jön, kilónként ORE_K-szor drágábban
 ORE_K:3,         // (egy méter bevétele változatlan, a raktár tovább elég)
 SBX:Object.freeze([1,10,60]) // Sandbox: választható gyorsítás a normál tempóhoz képest
});
})(typeof window!=='undefined'?window:globalThis);
