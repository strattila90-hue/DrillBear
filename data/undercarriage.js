/* data/undercarriage.js – v8.02: a behúzható futómű, a futóműakna, a tolólapok és a fényszórók méretei (terv: docs/TERV_futomu.md).
   Gép-méter a hajótest rendszerében: x az orr felé pozitív, y lefelé. Számítás: core/physics/undercarriage.js (UCG), rajz: render/undercarriage.js (UCR). */
(function(W){
'use strict';
const F=o=>{for(const k in o)if(o[k]&&typeof o[k]==='object')F(o[k]);return Object.freeze(o)};
W.UCDATA=F({
 // két lánctalp: xr hajtókerék, xf vezetőkerék, w a futógörgők helye, r a sugaruk, wy az agyuk a tengely alatt, leg az oszlopok, bay az akna két széle
 U:[{xr:-10.9,xf:-7.15,w:[-9.9,-9.025,-8.15],r:.34,wy:.2,leg:[-10.1,-7.95],bay:[-11.52,-6.54]},
    {xr:-4.12,xf:-2.3,w:[-3.42,-2.9],r:.22,wy:.32,leg:[-3.78,-2.62],bay:[-4.74,-1.76]}],
 CY:1.55,           // a tengely magassága kiengedve, emelés nélkül (a talajon álló gép)
 CY_IN:1.13,        // … behúzva: a talp alja (OUT_R) egy síkban a hassal
 OUT_R:.6,          // a lánc külső íve a tengelytől
 BELLY:1.73,BAY_Y:1.2,// a has és az akna teteje (fölötte a csiga vályúja fut)
 BORE_R:2.2,        // a furat sugara
 LIFT:1.6,          // a teljes emelés (js/tbm.js TBM.LIFT)
 RISE_D:.6,         // a süllyedés (dep) eddig húzza be a talpat, utána zár az ajtó
 DOOR_L:.12,        // ennél nagyobb emelésnél az ajtó mindig nyitva
 DOOR_T:.35,        // v8.67: a felállás után a hátsó akna ajtaja ennyi idő alatt zár (s)
 SHOE_T:[.4,.12],   // v8.72: … és a hátsó ajtó után ennyi idő alatt feszülnek ki, illetve húzódnak be (s)
 SHOE_D:[.92,1],    // a tolólapok csak zárt ajtónál feszülhetnek ki
 // felfüggesztés: kar csapja a görgő mögött, a rugóstag két csapja
 ARM:[-.4,-.12],SPR_T:[.13,-.27],SPR_B:[.02,-.07],SPR_L:[.18,.75],
 BEAM:[-.33,-.15],  // az oldalkeret két széle a tengelytől
 LEG_TOP:-.2,LEG_W:[.36,.26,.17],LEG_FOOT:-.24,// oszlop: felső bekötés, köpeny és a két fokozat szélessége, talpa a tengelytől
 STAGE_MIN:.35,     // egy fokozatból legalább ennyi marad a köpenyben
 SCI:1.05,          // az ollós kar egy tagja (a köpeny aljától a talpig, kiengedve sem nyúlik ki teljesen)
 // tolólapok a has és a tető középvonalán (a két hátsó): közép, félhossz, vastagság, behúzott közép, rudak helye
 PAD:{X:-7.4,HL:1.4,H:.28,Y0:1.66,EXT:.36,ROD:[-8.2,-6.5]},
 // fényszórók: felső (a vállból kiemelkedik), alsó (az első futóműkereten), résfény a fúrófej mögött
 LAMP:{TOP:[-1.94,-2.26],SINK:.95,L0:1.05,LOW:[-1.72,-.78],SLIT:[-1.7,1.8],R:.23,ROOF:-1.8},
 /* v8.41: térbeli futómű. A mélység (m, a lánc külső élétől befelé) a képen ferdén látszik: méterenként KX előre, KY fölfelé.
    W a láncszem szélessége, LEG a közelebbi és a túlsó oszlopsor mélysége, FAR a belső (túlsó) lánctalp felénk eső éle, TOP a láncszem teteje a lánc középvonalától,
    BR a kereszttartó közepe a tengelytől és magassága, BRW a szélessége, GIR az oszlopokat összekötő hossztartó közepe és magassága, N a lánc előre sütött állásai, PP a felbontásuk (képpont/m), DIM a belső pár fénye (szorzó szín), PAD a futófelület színe lánckép nélkül */
 D3:{KX:.12,KY:.25,W:1.1,LEG:[1.25,2.35],FAR:2.6,TOP:.13,BR:[-.74,.2],BRW:.36,GIR:[-.68,.15],N:6,PP:80,DIM:0x8f949c,PAD:[66,72,84]},
 PPM:112,           // a kész alkatrészképek felbontása, képpont/m
 OPEN_A:.012        // ennél kisebb rés nem látszik
});
})(typeof window!=='undefined'?window:globalThis);
