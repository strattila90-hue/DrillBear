/* data/jturn.js – a helybenfordulás térbeli gépének (js/jturn.js) adatai. Csak adat, befagyasztva.
   A gép rendszere méterben: a előre (a fej felé), b lefelé, z a néző felé. h: a hajótest rendszere (b = h − TBM.L).
   A méretek a festett testről (assets/gfx/mach_body.png, head_cone.png) és a C2D rátétekről (js/tbm.js) vannak mérve. */
(function(W){
'use strict';
const F=o=>{for(const k in o)if(o[k]&&typeof o[k]==='object')F(o[k]);return Object.freeze(o)};
W.JTDATA=F({
 ON:true,
 S_MIN:.012,          // |sin(yaw)| e fölött a térbeli gép látszik (alatta a megszokott festett oldalkép)
 EYE:34,              // a szem távolsága, m
 EYE_S:.3,            // |sin(yaw)| eddig úszik be a távlat (0-nál a kép azonos az oldalképpel)
 GROUND:2,         // a talaj síkja (b, m): a távlat ehhez rögzít, így a lánctalp nem emelkedik el
 LIFT_MIN:.75,        // a futómű a teljes emelés ekkora hányadától látszik külön
 LIFT:1.6,            // a teljesen kinyitott gép emelése, m
 SRC:[-14.8,-6.3,1.1,2.55],// a festett oldalkép kivágása: a0, b0, a1, b1 (v8.71: a magasabb árboc és kémény is elfér)
 CAP_Q:1.15,          // a felvétel felbontása a képernyőhöz képest
 ROLL:.05,ROLL_W:3.1, // a test dőlése kifelé: legnagyobb szög (rad) és a hozzá tartozó fordulási sebesség (rad/s)
 ROLL_K:9,            // a dőlés követése, 1/s
 SEG:28,              // a testek körosztása
 /* hossztengelyű testek: [állomások a, h felső, h alsó, félszélesség], lekerekítés (kitevő), rész (w: 0 elülső tag, 1 hátsó tag) */
 REAR:[[-13.72,-1.2,1.28,1.2],[-13.12,-1.79,1.81,1.6],[-12.2,-1.79,1.81,1.72],[-9.4,-1.79,1.81,1.72],[-7.4,-1.79,1.81,1.72],[-5.55,-1.79,1.81,1.66]],REAR_N:4.2,
 /* v8.55: a páncél mindig álló részei (data/machskin.js JKT): a gallér, a fartok, a nyak és az orr tokja (a, b, sugár), a tető széle (fok) */
 BEL:[[-5.75,-1.98,1.98,1.94],[-5.35,-1.98,1.98,1.94],[-5.05,-1.98,1.98,1.94],[-4.7,-1.98,1.98,1.94],[-4.35,-1.98,1.98,1.94]],BEL_N:2.1,
 STERN:[[-14.45,-2.06,2.06,2.02],[-13.5,-2.06,2.06,2.02]],ARCH:[[-6.68,-5.75,2.06],[-4.35,-3.6,2.06]],ARCH_A:43,
 /* sötét bélés a harmonika alatt */LINER:[[-5.6,-1.46,1.5,1.4],[-5.15,-1.42,1.46,1.36],[-4.65,-1.46,1.5,1.4]],BOLTS:16,// a fejgyűrű csavarjai
 FRONT:[[-4.7,-1.79,1.76,1.66],[-3.6,-1.79,1.76,1.74],[-2.4,-1.79,1.76,1.74],[-1.78,-1.79,1.76,1.72]],FRONT_N:2.5,
 FLANGE:[[-1.8,-1.99,1.99,1.97],[-1.61,-1.99,1.99,1.97]],FLANGE_N:2.1,
 /* motor, kazán: fekvő test a tetőn (v8.71: a tető tárgyai a festett gépéi) */BOIL:[[-12.5,-2.75,-2,.3],[-12.25,-2.92,-1.95,.5],[-10.9,-2.92,-1.95,.5],[-10.65,-2.75,-2,.4]],BOIL_N:2.4,
 /* fúrófej: [a, sugár] */CONE:[[-1.22,2.02],[-1.02,2.08],[-.83,2.04],[-.64,1.93],[-.45,1.79],[-.26,1.61],[-.06,1.4],[.13,1.15],[.32,.87],[.51,.52],[.62,.27],[.7,.01]],GEAR:[[-1.56,-1.85,1.85,1.85],[-1.28,-1.85,1.85,1.85]],
 /* álló hengerek (kémények, árboc): a közép, sugár, h felső, h alsó */
 POST:[[-11.76,.28,-4.22,-2.85],[-10.45,.14,-3.28,-1.85],[-10.13,.13,-3.06,-1.85],[-9,.13,-2.4,-1.85],[-7.91,.1,-3.64,-1.85],[-13.25,.4,-2.7,-1.8]],
 /* dobozok: a0, a1, h0, h1, z félszélesség, w */
 BOX:[[-12.8,-9.95,-2.12,-1.98,.5,1],[-8.63,-7.2,-2.12,-1.98,.35,1],[-8.42,-7.4,-4.5,-3.6,.2,1],[-4.95,-2.3,-1.98,-1.7,.75,0],[-4.6,-2.32,-2.3,-1.84,.95,0]],
 /* a test alja alatti rátétek */LOW:[],
 /* futómű (b): a keret és a kar oldallapja; az oszlopok (közép, sugár, felső, alsó b, w; helyük: data/undercarriage.js leg) és a két lánctalpegység */
 TRUSS:[[-11.4,-6.7,.1,.98,1.05,1],[-4.6,-1.95,.1,.98,1.05,0]],
 LEG:[[-10.1,.13,.1,.96,1],[-7.95,.13,.1,.96,1],[-3.78,.13,.1,.96,0],[-2.62,.13,.1,.96,0]],LEG_Z:1.06,
 TRK:[[-11.55,-6.5,1],[-4.77,-1.7,0]],TRK_B:[1,2.18],TRK_Z:[1,1.9],
 LINK_Z:.015,         // a mozgó láncszalag a talp oldallapja előtt, m
 TREAD_IN:.13,        // a futófelület a lánckép külső széléhez képest beljebb, m
 /* fény: iránya a néző rendszerében (jobbra, le, a néző felé), környezeti és irányított rész, határok */
 LIGHT:[-.42,-.6,.68],AMB:.5,DIF:.62,L_MIN:.5,L_MAX:1.32,SPEC:.5,SPEC_P:18,
 ISO:[.25,-.85,.62],  // a fény iránya az álló, izometrikus képen (a, b, z a gép rendszerében; js/depotrig.js)
 /* az izometrikus kép álló részei, hátulról előre: a közép, félszélesség, h felső, h alsó, szélesítés, ferdeség, nyílás sugara, a nyílás helye lejjebb */
 ISO_POST:[[-13.25,.44,-2.74,-1.95,1.2,0,0,0],[-11.76,.33,-4.28,-2.85,1.15,0,.24,.1],[-10.45,.2,-3.34,-2.12,1.2,0,.1,.05],[-10.13,.17,-3.1,-2.12,1.2,0,.1,.05],[-9,.18,-2.45,-2.02,1.2,0,0,0],[-7.91,.57,-4.56,-2.04,1,.5,0,0]],
 ISO_IN:.12,
 ISO_CAP:[-10.65,-2.45,.42,.42],ISO_CAPC:['#4a2817','#a9683f','#8a5030','#a9683f','#6d3d24'],// a kazán homloklapja: a, h, sugár (h, z); gyűrűk színei
 CONE_S:.34,          // |sin(yaw)| eddig úszik át az oldalkép fejfestése a körbefutó horonyfestésre
 FLUTES:1,            // a palástkép ismétlése körben (a teljes kerület, 6 penge)
 SH:[-6.3,7.4,2.3,.5,.42]// talajárnyék: közép (a), félhossz, félszélesség, magasság, erősség
});
})(typeof window!=='undefined'?window:globalThis);
