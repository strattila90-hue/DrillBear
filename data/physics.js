/* data/physics.js – a fizikai modell állandói és mélységprofiljai, SI egységekben (CLAUDE.md 2.1 data/, 3.).
   Nincs logika, csak paraméterek. A régi, megjelenítési egységű nézetek (PT GPa-ban, HR MPa-ban) ebből származnak,
   pontosan ugyanazokkal az értékekkel, mint korábban (a modulok és a mentések ezekre épülnek). */
(function(W){
'use strict';
const U=W.UNIT;
W.PHYSDATA=Object.freeze({
 G:9.81,                    // nehézségi gyorsulás, m/s²
 EARTH_R_M:6371e3,          // a Föld sugara = a fúrás célmélysége, m
 FACE_AREA_M2:Math.PI*.36,  // a fúrófej homlokfelülete (r = 0,6 m), m²
 PRESS_HARDEN_PA:100e9,     // ekkora nyomáson duplázódik a kőzet fajlagos fúróenergiája, Pa
 CLIMB_EFF:.5,              // a hajtás teljesítményének ennyi része fordítódik emelésre/haladásra
 ROLL_RES:.1,               // vízszintes haladás gördülési ellenállás-tényezője (a súly arányában)
 V_DRILL_MAX:3,             // legnagyobb fúrási sebesség, m/s
 V_TRAVEL_MAX:5,            // legnagyobb haladási sebesség (kész járatban / felszínen), m/s
 DESCEND_FUEL_K:.2,         // lefelé haladás (kész járatban) üzemanyaga az emelésének arányában
 // időlépés (CLAUDE.md 2.3): valós idejű ciklus fix lépéssel, hosszú szünet/offline idő nagy lépésekben
 FIXED_DT_S:1/60,           // a valós idejű fizika lépésköze, s
 CATCHUP_S:.25,             // ennél hosszabb kimaradás (háttér, alvás, offline) felzárkóztató integrálás, s
 MAX_TICKS:8,               // ennyi fix lépésnél többet egy képkocka nem futtat (spirál-védelem)
 // mélységprofilok: [mélység m, érték]
 PRESSURE_PA:[[0,0],[35e3,1e9],[410e3,13.4e9],[660e3,23.8e9],[2890e3,135.8e9],[5150e3,328.9e9],[6371e3,364e9]],
 TEMP_C:[[0,15],[35e3,900],[410e3,1500],[660e3,1700],[2890e3,3700],[5150e3,5000],[6371e3,5400]],
 // kőzet egyirányú nyomószilárdsága rétegenként (a data/catalog.js LY sorrendjében), Pa
 ROCK_UCS_PA:[1e6,5e6,80e6,250e6,350e6,600e6,900e6,1500e6,2200e6,1000e6,4000e6]
});
const P=W.PHYSDATA;
// régi nézetek (megjelenítési egység) – a meglévő modulok ezeket olvassák; az osztás itt pontos (egész / 10^n)
W.PT_GPA=P.PRESSURE_PA.map(r=>[r[0],r[1]/U.GPA]);
W.HR_MPA=P.ROCK_UCS_PA.map(p=>p/U.MPA);
})(typeof window!=='undefined'?window:globalThis);
