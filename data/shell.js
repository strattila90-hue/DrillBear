/* data/shell.js – a pajzs elemei (core/physics/shell.js, js/shield.js). SI; hőmérséklet °C.
   Elemek sorrendje mindenhol: 0 hátsó test, 1 középső test, 2 csukló, 3 első pajzs, 4 fúrófej. */
(function(W){
'use strict';
const F=Object.freeze;
W.SHELLDATA=F({
 N:5,
 // elemek a gép saját tengelyén, m (0 a fej illesztése, a hátulja negatív; data/jturn.js REAR, BEL, FRONT, CONE)
 X0:F([-13.72,-9.6,-5.55,-4.7,-1.7]),X1:F([-9.6,-5.55,-4.7,-1.7,.72]),R_M:1.8,
 // hőtermelés: a fejen a kőzettörés (a hajtás fúrásra fordított teljesítménye), hátul a motor vesztesége; elemenkénti részesedés
 BIT_K:F([0,.02,.05,.2,.73]),ENG_K:F([.6,.28,.09,.03,0]),
 ENG_WALL:.05,               // a motor hőveszteségéből ennyi jut a falra (a többi a kipufogóval, hűtővel távozik)
 AREA_M2:F([48,46,10,34,16]),// külső felület
 H_WM2K:F([400,400,400,900,1200]), // hőátadás a járat levegőjének, ill. a fejnél az öblítő iszapnak
 TAU_S:F([45,40,18,22,7]),   // melegedési időállandó
 MARGIN:.95,                 // a gép saját hője a hőtűrésig hátralévő rés legfeljebb ennyi részét tölti ki (szabályozott hűtés)
 T_MAX_C:1e4,T_MIN_C:-50,
 WARN_Q:.7,CRIT_Q:.9          // színhatárok: terhelés / tűrés
});
})(typeof window!=='undefined'?window:globalThis);
