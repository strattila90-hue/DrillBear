/* data/depot2.js – Depó 2.0: méretek, idők, hidraulika, udvar, vonat, öntöde. SI: m, kg, s, N, Pa, W, rad, °C.
   Használja: core/game/depotlift.js (DLFC), core/game/depotyard.js (DYRD), core/physics/melt.js (STEELC). Terv: docs/TERV_depo2.md */
(function(W){
'use strict';
const F=Object.freeze;
const N=['wa','wau','wb','wbu','ws','wd','crod','load','siloR','silo','hop','belt','post','liftb','spout','roll','stuff','fork','forks','ft','town','wall','ground','track','wheel','rod','barrel','cradle','cont','pulley','ladle','trol','bay','barl','cab','trafo','rock2','chim','mach'];
for(let i=0;i<8;i++)N.push('l'+i,'l'+i+'u');
W.DEPOT2=F({
 ON:true,              // false: a régi, izometrikus Depó (js/hd2ddepot.js); egy böngészőben kikapcsolható: du_dp2 = 0
 // ---- képek (tools/depot2/webp.py) ----
 IMG:F({DIR:'assets/depot2/',N:F(N),GFX:F({clouds:'assets/gfx/sky_clouds.png',ridge:'assets/gfx/sky_ridge.png',tree:'assets/gfx/tree_pine.png'}),TRY:3,TRY_MS:1500,FREE_MS:60000}),// ennyi idővel a fül elhagyása után a sütött rétegek felszabadulnak
 // ---- a jelenet helyei (m): a rakodó járófelülete y = 0, lefelé nő ----
 SCENE:F({
  SILO_X:16.4,HOP_X:6.8,HOP_Y:-3.4,     // a siló tengelye; a garat tengelye és pereme
  CRADLE_X:2.2,                         // az emelőbölcső közepe
  BELT_A:F([6.8,-.8]),BELT_B:F([16.2,-6.5]),BELT_V:2.6, // a szalag két vége, sebessége (m/s)
  GRAIN:F([-3.05,4.55,1.72]),           // a siló ablaka: teteje, alja, szélessége
  BIN_IN:-4.1,BIN_Y:-3.42,DECK_Y:-3.35, // a tartály hátulja a gépben, alja a gépben és a bölcsőn
  CHUNKS:160,ARR:F([-20,3.4]),          // zúduló kövek száma; a gép ennyi méterről ennyi mp alatt tolat be
  OPS:F([4.35,1.16,5.15,1.24]),OPS_T:3.6,OPS_X:-5.4,// a két kezelő útja az ajtótól (x), a helye (y) és a séta ideje
  MOLD:F([2.9,4.35,5.8,7.25]),LADLE_Y:5,TAP_X:-.25,T_TAP:8,T_CARRY:2.5,T_CAST:10.5 // öntöde: formák, az üst pereme, a csapolás helye; a csapolás utáni szakaszok (s); a teljes kör: data/depotyard.js FURN
 }),
 // ---- kamera (v8.09): a kép kitölti a helyét; a nagyítás akkora, hogy legalább W x H méter (v8.20: telefonon 21,5 helyett 27 m, hogy a garat rögtön látszódjon) látsszon, de szélességben legfeljebb W_MAX ----
 // X: a bal szél ürítéskor, BOT: a kép alja, RIGHT: a legjobb szél (mozdony); keskeny kijelzőn a kamera vagontöltéskor a LOAD helyre (a kép közepe), emeléskor a TILT-ig (a kép jobb széle: a garat is látszik) úszik
 // LOW: ha a H nem fér ki (fekvő telefon), a hiány ekkora része alul marad le; EASE: követés, HOLD_S: ujjal elhúzva ennyi mp-ig marad ott, DRAG_PX: ennyi képpont után számít húzásnak
 // REF: ekkora szélességnél / magasságnál 1-szeres a műszer (képpont), GK: a műszer legkisebb és legnagyobb nagyítása, TOP: az állapotsáv helye felül (képpont)
 // FREE: a kerekek alja (m): a kezelőgombok ez alá esnek, különben eltakarnák a vonat kerekeit (v8.10)
 CAM:F({W:27,H:30.8,W_MAX:75,X:-15.2,BOT:16.2,LOW:.36,RIGHT:29,LOAD:13.6,TILT:10.4,EASE:1.6,HOLD_S:6,DRAG_PX:8,DPR:2,FREE:11.6,REF:F([412,560]),GK:F([.75,1.5]),TOP:44,FADE:4,
  /* v8.20: a folyamatot követő kamera: [a kép közepe x, y; a látható szélesség] m; T: a mozgás ideje (s), F0: a szalagon ennyi úttól indul a kő után, SEE: ennyi mp-ig nézi a silót, utána (hosszú ürítésnél) az ALL kép: tartály, szalag és siló együtt, STAY: a munka végén ennyi mp-ig marad, mielőtt visszaáll, Z: a legnagyobb közelítés, Z_ALL: ugyanez, ha az egész telep látszik (laptop) */
  SHOT:F({LIFT:F([.6,-3.6,19]),TILT:F([4.7,-4.4,17]),SILO:F([14.3,-1.6,18.5]),ALL:F([8.6,.5,27]),LOAD:F([13.6,4.6,20]),T:.62,F0:.12,SEE:6,STAY:2,Z:1.5,Z_ALL:1.16})}),
 // ---- a gép oldalképe: a játék modelljéből sül (render/depot2/rig.js), a gép saját rendszerében (a előre, b lefelé, m) ----
 RIG:F({
  K:60,BOX:F([-14.7,-5.6,1.05,2.17]),   // a sütés léptéke (képpont/m) és kivágása: a0, b0, a1, b1 (alul a lánctalp alja)
  REAR:-13.56,SPLIT:.38,                // a gép fara (a jelenetben x = 0); e fölött a rugózó test, alatta a futómű
  BAY:F([-9.38,-2.95,2.84,1.75]),       // a tároló rekesze: elülső széle (a), teteje (b), szélesség, magasság
  O2:F([-7.09,-2.31,.27,.4]),           // a tükrözés miatt újraírt felirat helye, mérete
  SMOKE:F([-10.6,-9.2,-4.58,-9.73,-9.28,-4.39]), // a felvételről levett füst: a0, a1, alsó b (kétszer)
  SHADE:F([.3,1]),                      // itt halványul el a festett talajárnyék és az izzó udvar alja (b)
  PUFF:F([-10.9,-4.6,-9.9,-4.55,-9.5,-4.4]),EYE:F([-5.12,-1.58]), // kémények (a, b); a csukló lámpája
  TINT:.5,CHECK_MS:500,RETRY_MS:1000
 }),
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
 /* ---- a tartály felső csuklójú hátsó ajtaja (core/physics/flap.js), v8.20 ----
    H: magassága (m), C: csillapítás (1/s), E: visszapattanás, OPEN: a retesz ennyi dőlésnél old, LATCH: ennél kisebb dőlésnél fog vissza (rad),
    P0: a nekifeszülő kő, PQ: a kiömlő kő nyomása (rad/s²), PA: a nyílás, amelynél a nyomás e-ed részére csökken, HIT: ennél gyorsabb ütközés szól (rad/s), D: vastagság (m) */
 FLAP:F({H:1.6,C:1.1,E:.3,OPEN:20*Math.PI/180,LATCH:.06,P0:95,PQ:9,PA:.4,A_MAX:2.4,W_MAX:14,HIT:.35,DT:.004,DT_MAX:.3,D:.17,CSUK:F([-.03,.1])}),
 // a csúszda a bölcsőn: talpa a tartály csapjától (x), hossza (m), dőlése leengedve és munkahelyzetben (rad), ekkora emelésnél kezd kinyílni; S: a kő útja a tartályban (m), VMIN: a legkisebb rajzolt sebesség (m/s)
 CHUTE:F({X:.16,Z:.16,L:1.35,A0:1.4,A1:.46,LF:.55,S:2.4,VMIN:1.2}),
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
 // ---- targoncák: zárt kör két sávon; két jármű fél körrel eltolva. Jobbról (koksztölcsér) balra (szénledobó) viszik a kosarat, üresen térnek vissza ----
 TRUCK:F({Y_FAR:-4.9,Y_NEAR:-8.2,X_L:2,X_R:13.6,BACK:2.6,T_WAIT:2.6,T_BACK:2.8,T_TURN:3.6,T_RUN:5.8,FORK_LO:.12,FORK_SET:.38,FORK_HI:.5}),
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
