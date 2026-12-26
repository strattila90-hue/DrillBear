/* DrillBear™ – Saknussemm barlangja (v7.81): egyetlen, rögzített üreg Verne regénye nyomán (1864). Hosszak méterben. */
(function(W){
'use strict';
W.SAKDATA=Object.freeze({
 ID:'sak',
 D_M:142e3,            // a barlang közepe
 CLUE_M:140e3,         // innen lefelé jár a nyom (a Lidenbrock-tenger kártyájának mélysége)
 X_M:Object.freeze([120,260]), // vízszintes távolság a bázis tengelyétől; az oldal és az érték a mentés magjából
 RX:30,RY:13,
 REWARD:150e6,         // rögzített jutalom (a mélységgel nem szorzódik)
 STEP_M:10,            // a nyomban szereplő távolság kerekítése
 // rajz: a sütött kép mérete a barlang közepéhez képest, képpont/m, a homok szintje, kőlap, tőr és alagút helye
 ART:Object.freeze({W:52,H:26,PPM:22,SAND:8,SLAB:Object.freeze([-7.5,14,12]),DAG:Object.freeze([4.2,5.4,.32]),DAGK:1.45,TUN:Object.freeze([14.5,3.8,5.6])}),
 GLINT_S:5             // ennyi mp-enként csillan a penge
});
if(typeof module!=='undefined')module.exports=W.SAKDATA;
})(typeof window!=='undefined'?window:globalThis);
