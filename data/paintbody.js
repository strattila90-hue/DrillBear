/* data/paintbody.js – v8.71: a festett géptest (terv: docs/TERV_gep_muhely.md). CLAUDE.md 2.1 data/: csak adat.
   Hosszak m-ben a gép hajótest-rendszerében (x előre, y lefelé). A képek: assets/skin/b<szint>.webp (test), z<szint>.webp (páncél), assets/skin/parts.webp (mozgó részek);
   előállításuk: tools/paint/ (glb.mjs -> render.py -> levels.py, parts.py). Rajz: render/paintbody.js (PBD). */
(function(W){
'use strict';
const F=o=>{for(const k in o)if(o[k]&&typeof o[k]==='object')F(o[k]);return Object.freeze(o)};
W.PBDATA=F({
 ON:true,
 IMG:[-14.6,-2.95,13.1,5.2], // a testkép helye: bal felső sarok, szélesség, magasság (tools/paint/levels.py BOX)
 PX:96,                      // képpont / m mindhárom képen
 PARTS:'assets/skin/parts.webp',
 // ---- a tetőn kiálló részek (kémény, cső, hűtőborda): záráskor a tető alá süllyednek ----
 CUT:-2.03,                  // e fölött van a kiálló rész
 SINK:1,                     // ennyit süllyed
 ROOF:-1.94,                 // a tető éle: a kiemelkedő motor és árboc eddig látszik
 // ---- feliratok: balra néző (tükrözött) gépen visszafordítva [x, y, szélesség, magasság] ----
 TEXT:[[-12.42,.33,2.18,.25],[-7.5,-.81,.34,.34],[-6.93,-.04,.52,.22]],
 // ---- gáztartály: a mérőablak és a szelep ----
 GLASS:[-11.93,-.617,.98,.287],
 // ---- daráló és csiga ----
 WIN:[-3.82,-.555,1.43,1.09,.14],// az ablak (x, y, szélesség, magasság, saroksugár)
 GEAR:[[-3.45,-.01],[-2.76,-.01]],  // a két fogaskerék közepe
 AUG:[-13.5,-6.22,.474],        // a csiga látható szakasza és a menetemelkedése
 // ---- motor és árboc: emelkedés ----
 ENG_H:2.4,MAST_H:2.7,
 ENG:[0,0,1,1,2,3,4],           // a motor képe korszakonként (ERA('d'))
 STACK:[-13.24,0,-2.66],          // a hátsó kémény szája: innen gőzöl
 // ---- lámpák: a felső fényszóró lencséje, a tető éle alatta, a süllyedés útja; a hátsó, a felső és az alsó lámpa helye ----
 LENS:[-1.86,-2.38],LROOF:-1.79,LSINK:1.05,REAR:[-13.53,-.58],TOP:[-9.15,-1.7],LOW:[-6.24,1.24],
 // ---- az oldalajtó zárkereke (x, y, sugár) ----
 WHEEL:[-8.82,-.43,.21],
 // ---- díszcsík (js/paint.js): a tető alatti csövön ----
 STRIPE:[-12.6,-6.22,-1.49,.1],
 // ---- a mozgó részek lapja: [lap x, y, szélesség, magasság (képpont), a gépen x, y (m)] – a tools/paint/parts.py írja ki ----
 SPR:{anemo:[1022,378,37,18,-7.662,-4.290],aug:[0,378,716,50,-13.558,.565],chim:[530,243,75,132,-12.152,-4.258],e0:[130,0,263,133,-12.642,-3.342],e1:[395,0,263,133,-12.642,-3.342],e2:[660,0,263,133,-12.642,-3.342],e3:[0,243,263,133,-12.642,-3.342],e4:[265,243,263,133,-12.642,-3.342],eye:[718,378,48,48,-9.246,-3.248],gear:[681,243,70,70,-3.819,-.373],lug:[918,243,87,58,-9.454,-4.300],mast:[0,0,128,241,-8.579,-4.519],pod:[607,243,72,97,-2.475,-2.706],rod1:[895,378,125,28,-11.902,-2.446],rod2:[768,378,125,38,-11.902,-3.196],slv:[753,243,163,63,-12.100,-4.352]}
});
})(typeof window!=='undefined'?window:globalThis);
