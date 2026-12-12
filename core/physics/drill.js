/* core/physics/drill.js – a fúrógép alap-mozgásfizikája: fúrási sebesség, üzemanyag-fogyás, emelés és haladás.
   Tiszta, determinisztikus függvény: nincs DOM, canvas, hang vagy játékállapot-olvasás; a bemenetet a hívó adja.
   Bemenet és belső számítás SI-ben (W, J/kg, J/m³, Pa, kg); a kimenet m/s, kg/s, kg/m.
   Allokációmentes: az eredményt a hívó által adott (újrahasznosított) objektumba írja (CLAUDE.md 2.4). */
(function(W){
'use strict';
const K=W.PHYSDATA,X=W.PHX;
/* o: kimeneti objektum
   pW: a hajtás pillanatnyi mechanikai teljesítménye (szorzókkal), W
   pW0: névleges teljesítmény (szorzók nélkül) – az üzemanyag-fogyás erre vonatkozik, W
   eff: hatásfok (0..1); fuelJkg: fűtőérték, J/kg; rockJm3: a réteg fajlagos fúróenergiája, J/m³
   pPa: kőzetnyomás, Pa; massKg: a gép teljes tömege, kg */
function motion(o,pW,pW0,eff,fuelJkg,rockJm3,pPa,massKg){
 const chem=eff*fuelJkg,                         // hasznos energia üzemanyag-kilogrammonként, J/kg
  wN=massKg*K.G,                                 // a gép súlya, N
  e=rockJm3*(1+pPa/K.PRESS_HARDEN_PA);           // nyomás alatt keményedő kőzet, J/m³
 o.v=X.clamp(X.div(pW,e*K.FACE_AREA_M2),0,K.V_DRILL_MAX);          // fúrási sebesség, m/s
 o.fr=X.div(pW0,chem);                                              // üzemanyag-fogyás, kg/s
 o.fm=X.div(wN,K.CLIMB_EFF*chem);                                   // emelés üzemanyaga, kg/m
 o.vu=X.clamp(X.div(pW*K.CLIMB_EFF,wN),0,K.V_TRAVEL_MAX);           // emelési sebesség, m/s
 o.fh=o.fm*K.ROLL_RES;                                              // vízszintes haladás üzemanyaga, kg/m
 o.vh=X.clamp(X.div(pW*K.CLIMB_EFF,wN*K.ROLL_RES),0,K.V_TRAVEL_MAX);// vízszintes sebesség, m/s
 return o}
W.DRILL=Object.freeze({motion});
})(typeof window!=='undefined'?window:globalThis);
