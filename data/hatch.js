/* Drill Up – szegecselt oldalajtó és a kiszálló legénység: csak rajzi adatok, befagyasztva.
   Gépi méter: a (hossztengely) az orrtól hátrafelé negatív, b lefelé pozitív. Az alakok hossza a testmagasság arányában. */
(function(W){
'use strict';
const F=o=>{for(const k in o)if(o[k]&&typeof o[k]==='object')F(o[k]);return Object.freeze(o)};
W.HATCHDATA=F({
 ON:true,                    // false: a v7.27 ablakai, a benti legénység és az orr-kijelző
 // ---- ajtó, burkolat ----
 X:-8.815,Y:-.425,RX:.59,RY:.8,// az ajtó közepe és féltengelyei (v8.71: a festett testen)
 N:2.5,                      // az ovális teltsége (2: ellipszis)
 RIM:.13,                    // a keret (perem) szélessége
 PLATE:[-9.22,-1.32,3.28,1.12],// a kabinablakok helyén lévő szegecselt lemez (x, y, szélesség, magasság)
 NOSE:[-4.32,-1.3,1.42,2.6], // az orr kijelzője helyén lévő lemez
 O2:[-7.45,-6.72,-.72,.27],  // az oxigénpalack helye az ajtó mellett: két vég, magasság, sugár
 WHEEL_R:.2,WHEEL_T:.35,     // a zárkerék sugara; a nyitás ekkora hányadában forog
 SWING:1.95,                 // a szárny teljes nyílása (rad)
 OPEN_S:1.1,SHUT_S:.35,      // nyitás / csukás ideje
 // ---- mikor szállnak ki ----
 IDLE_S:5,                   // ennyi állás után
 DEPTH_M:.3,TILT:.12,LIFT:1.45,// csak a felszínen, közel vízszintes, kiemelt gépnél
 // ---- mozgás ----
 GROUND:[2.02,2.12],         // a két ember talpa (a második kicsit közelebb áll a nézőhöz)
 H:[1.42,1.36],              // magasságuk (gépi m)
 GAP_S:1.5,                  // a második ennyivel később indul
 STEP_S:.45,CLIMB:1.75,WALK:1.35,// kilépés ideje; létra és séta sebessége (gépi m/s)
 RUN:9,CLIMB_IN:9,BACK_S:.85,FADE_S:.18,// indulásnál: futás, létra, a teljes visszaszállás korlátja, eltűnés
 // v7.30: ha a játékos indítana, amíg kint vannak, a gép megvárja őket: futva vissza, létrán fel, ajtó be, és csak utána indul
 CALL_RUN:3.2,CALL_CLIMB:2.2,// visszahíváskor: futás és létramászás sebessége (gépi m/s)
 CALL_MAX_S:8,              // a várakozás felső korlátja (s): utána a legénység bent van, a gép indul
 /* v8.36: a gép mély hajókürtje hívja vissza a legénységet: alaphangok (Hz), az elhangolás (Hz), hossz és le-, felfutás (s), szűrő (Hz: indulás, teljes), hangerő; két fúvás: [kezdet, hossz] */
 HORN:{F:[73.4,110,146.8],DET:.7,ON:.16,OFF:.45,LP:[260,1150],G:.6,BLOW:[[0,.55],[.8,1.7]]},
 LIVE_S:.5,                 // ha a legénységet ennyi ideje nem rajzolta a játék (másik lap), nincs várakozás
 POSE_K:11,TURN_S:.16,       // a testtartás simítása (1/s), megfordulás ideje
 LADDER:.34,RUNG:.3,         // létra szélessége, fokainak távolsága
 /* teendők: [mit, mp, hely]. walk: séta a helyre; look: háttal a gépet nézi; eye: oldalról nézi; scratch: vakarja a fejét;
    smoke: dohányzik; wave: a játékosnak integet; point: a gépre mutat. Az első séta után körbe-körbe, a LOOP-adik elemtől */
 LOOP:1,
 ACT:[
  [['walk',0,1.6],['eye',2.6],['scratch',3.4],['point',2.2],['walk',0,-2.9],['look',2.4],['wave',2.8],['smoke',9.6],['scratch',2.8],['walk',0,-6.4],['look',3],['wave',2.4],['walk',0,1.6]],
  [['walk',0,-10.7],['look',2.6],['wave',2.8],['smoke',12.8],['scratch',3.2],['walk',0,-7.9],['look',2.8],['point',2.2],['scratch',2.6],['wave',2.4],['walk',0,-10.7]]],
 // ---- füst ----
 PUFF:14,PUFF_S:2.4,SMOKE_T:3.2,
 // ---- színek ----
 C:{line:'#0b0d10',st0:'#c2c8cf',st1:'#8d949c',st2:'#454a51',hi:'#c9ced4',riv:'#d8b060',rivD:'#5a3e12',wheel:'#b8432c',wheelL:'#ef8a62',in0:'#4a3420',in1:'#0c0907',
  skin:'#d9a077',boot:'#1d1b1a',glove:'#3b332c',vest:'#f3ead0',suit:['#e0702a','#6a5a86'],suitD:['#a34a17','#453a5c'],hat:['#f2b51d','#eeeae0'],hatD:['#b57f0a','#a9a498']}
});
})(typeof window!=='undefined'?window:globalThis);
