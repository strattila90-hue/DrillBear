/* data/depot2.js – Depó 2.0: méretek, idők, hidraulika, udvar, vonat, öntöde. SI: m, kg, s, N, Pa, W, rad, °C.
   Használja: core/game/depotlift.js (DLFC), core/game/depotyard.js (DYRD), core/physics/melt.js (MELT). Terv: docs/TERV_depo2.md */
(function(W){
'use strict';
const F=Object.freeze;
W.DEPOT2=F({
 // ---- ürítés: a tartály kigördül, felemelkedik, kibillen, visszatér ----
 LIFT:F({
  TARE:400,            // az üres tartály tömege, kg
  H:2.1,               // emelési magasság, m
  T_ROLL:1.5,          // kigördülés ideje teljes szelepnyitásnál, s
  T_MIN:1,T_MAX:2.5,   // az emelés ideje e két érték közt marad, s
  T_TILT:1.75,         // billentés vízszintestől a végállásig, s
  T_VALVE:.2,          // a szelep nyílása / zárása: a hidraulika ennyi idő alatt indul és áll meg, s
  BACK:1.35,           // visszafelé (üresen) ennyiszer gyorsabb
  PHI:35*Math.PI/180,  // a kőzet rézsűszöge: ez alatt nem folyik
  TH:.95,              // a billentés végállása, rad
  // két emelőhenger + egy billentőhenger; a felület és a teljesítmény a rakománnyal nő (nagyobb géphez erősebb emelő)
  N_CYL:2,A0:8.2e-4,M0:3000,A_EXP:.97,AT0:1.5e-3,
  P_MAX:35e6,          // a nyomásmérő végállása, Pa
  POWER:5.5e4,PW_EXP:.97,ETA:.8,
  // a tartály: szélesség, magasság; a billentőhenger talpa és csapja a tartály csapjától (x hátra negatív, z fel), vízszintes helyzetben
  W:2.75,HT:1.75,FOOT:F([-2.675,-.45]),PIN:F([-1.98,0]),
  DT:.05,N_MAX:400     // hosszú kimaradásnál a lépés felosztása
 }),
 // ---- közös tér: Y = −(z + y·tan α); y a sín tengelyétől (+ hátra, − felénk), z a sín tetejétől ----
 VIEW:F({PITCH:Math.PI/12,RAIL_Y:11,GROUND_Z:-.2}),
 // ---- vonat ----
 TRAIN:F({
  GAUGE:1.2,           // nyomtáv (a sínszálak ±GAUGE/2-nél)
  WAGON_L:3.75,PITCH:4.3,CARS:5,
  V:5,A:1.6,           // tolatás a siló alatt: sebesség, gyorsulás
  T_FILL:.95,T_GATE:.25,// egy kocsi töltése; a kiömlő nyitása, zárása, s
  OUT:50,IN:52,        // induláskor / érkezéskor ennyi méter látszik
  T_LEG:7.5,           // a kigördülés, illetve begördülés ideje, s (rövid körnél a kör fele)
  H_MAX:3.2,CLEAR:3.6, // a legmagasabb mozdony; a siló kiömlőjének alja a sín fölött
  // a nyolc mozdony (data/theme.js HDEP.LOCOT sorrendje): L hossz, W kerekek [hely, sugár, küllős], C hajtókar sugara, P dugattyú helye
  LOCO:F([
   F({L:5.8,W:F([F([2.15,.46,1]),F([3.3,.46,1])]),C:.17,P:4.8}),
   F({L:7.4,W:F([F([2.2,.5,1]),F([3.35,.5,1]),F([4.5,.5,1]),F([6.9,.3,0])]),C:.19,P:6.4}),
   F({L:8.3,W:F([F([.75,.36,0]),F([2.35,.56,1]),F([3.6,.56,1]),F([4.85,.56,1]),F([6.55,.32,0]),F([7.75,.32,0])]),C:.21,P:7.3}),
   F({L:6.2,W:F([F([1.3,.44,0]),F([3.1,.44,0]),F([4.9,.44,0])]),C:0,P:0}),
   F({L:7.9,W:F([F([1,.42,0]),F([2.1,.42,0]),F([5.8,.42,0]),F([6.9,.42,0])]),C:0,P:0}),
   F({L:7.6,W:F([F([1,.45,0]),F([2.2,.45,0]),F([5.4,.45,0]),F([6.6,.45,0])]),C:0,P:0}),
   F({L:9.2,W:F([F([1.2,.4,0]),F([2.3,.4,0]),F([6.2,.4,0]),F([7.3,.4,0])]),C:0,P:0}),
   F({L:8.2,W:F([F([1,.4,0]),F([2.1,.4,0]),F([6,.4,0]),F([7.1,.4,0])]),C:0,P:0})])
 }),
 // ---- targoncák: zárt kör két sávon; két jármű fél körrel eltolva ----
 TRUCK:F({Y_FAR:-4.9,Y_NEAR:-8.2,X_L:-1.6,X_R:13.6,BACK:2.6,T_WAIT:2.6,T_BACK:2.8,T_TURN:3.6,T_RUN:5.8,FORK_LO:.12,FORK_SET:.38,FORK_HI:.5}),
 // ---- olvadt acél ----
 MELT:F({
  N:28,                // a felszín pontjai
  K:900,DAMP:1.1,BACK:6,// hullám: csatolás (1/s²), csillapítás (1/s), visszatérítés (1/s²)
  DT:.011,DT_MAX:.034, // belső lépés; ennél hosszabb képkockát nem követ
  H_MAX:.16,           // a hullám legnagyobb kitérése, m
  A:.95,H:1.7,         // az üst belső félszélessége és magassága, m
  T_POUR:1550,T_AMB:30,TAU:9 // öntési hőmérséklet, környezet (°C), a hűlés időállandója (s)
 })
});
})(typeof window!=='undefined'?window:globalThis);
