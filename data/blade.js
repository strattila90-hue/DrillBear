/* Drill Up – v7.26: multifunkciós lemezkar (docs/TERV_v726_lemezkar.md, Straszi jóváhagyása 2026-12-21). Csak adat, befagyasztva.
   SI: m, s, Pa (a kőzethatár és a nyomás MPa-ban, mint a HD/HR és a PDLDATA). A gép mindkét hosszanti élén (talp- és tetőoldal) egy-egy,
   a test teljes hosszában futó lapos lemez; a külső élén végtelenített vedersor-lánc. Forduláskor a belső lemez mar, a külső tol;
   zuhanáskor mindkettő a fék szerve (a fékfizika a js/tunnels.js NET-ben marad). */
(function(W){
'use strict';
const F=o=>{for(const k in o)if(o[k]&&typeof o[k]==='object')F(o[k]);return Object.freeze(o)};
W.LKDATA=F({
 L_M:14.5,          // a merev test hossza: a farok ennyire van az orrtól (húr) – data/paddle.js L_M
 HALF_W_M:2.15,     // a test fél szélessége; behúzva a lemez külső lapja itt van (a furaton belül)
 HEAD_M:.7,         // a fúrófej kúpjának csúcsa az orrpont előtt
 HW_M:2.2,          // a furat fél szélessége (js/tunnels.js NET.hw)
 PLATE_T_M:.35,     // a lemez vastagsága (behúzva a test körvonalán belül fekszik)
 CUT_TOL_M:.15,     // a lemez pontjai legfeljebb ennyire lehetnek a szabad tér mögött: a lánc fogai (a kimart cella átlója .1·√2 alatt)
 EXT_IN_MAX_M:.6,   // a belső (maró) lemez legnagyobb kinyúlása – a szükséges 0,22–0,27 m kétszerese
 EXT_OUT_MAX_M:1,   // a külső (toló, fékező) lemez legnagyobb kinyúlása – az U-forduló 0,78 m-es rését fedi
 EXT_OUT_MIN_M:.02, // ennél kisebb résnél a külső lemez nem mozdul, csak a nyomása épül fel
 CLR_M:.05,         // a test és a lemezek körül legalább ennyi szabad tér (Straszi: 5 cm)
 STEP_M:.25,        // egy fordulási lépés: legfeljebb ennyi orr-előrehaladás …
 STEP_DEG:2,        // … vagy ennyi elfordulás, a kettő közül a kisebb
 STEP_MIN_M:.01,    // a lépés alsó határa (a felezés itt megáll)
 BODY_N:11,         // a test egy hosszanti élén ennyi szakasz (12 pont élenként, + a fúrófej csúcsa = 25 próbapont)
 INTR_N:60,         // a benyomulás mérése (diagnosztika): ennyi szakasz a belső élen
 PLATE_N:8,         // a lemez egy lapján ennyi szakasz (9 pont laponként, + a két vég közepe = 20 próbapont)
 EXT_ITER:8,        // a kinyúlás illesztése: ennyi felezés
 CELL_M:.1,         // a kimart cellák mérete (rács, csak teljesen végigmart cella számít kimartnak)
 BOX_MAX:300,       // egy kimart rekord legnagyobb oldala cellában (30 m)
 BOX_PAD_M:1,       // a rekord dobozának ráhagyása a kimarható terület körül
 CUT_MAX:24,        // ennyi kimart rekord lehet egyszerre (a legrégebbi esik ki, a gép közelében lévő soha)
 KEEP_M:20,         // a gép ennyire lévő rekordját a betelés nem törli
 CUT_K_M:.27,       // marási teljesítmény: A = CUT_K · v · k (m²/s); puha kőzetben az R9-es forduló ~1,6× az egyenes fúrás idejének
 MIN_K:.15,         // keményebb kőzetben a marás legfeljebb erre lassul, de nem áll meg (PDLDATA.MIN_K)
 P_IN_MIN:.2,       // a belső lemez nyomása puha kőzetben a névleges ennyiszerese
 APPR_M:2,          // menet közben az ív előtt ennyivel kezd lassítani és nyitni
 V_APPR:.6,         // a közelítés sebességtényezője
 TAIL_M:1,          // a karok a farok kiérése után még ennyit kint maradnak
 OPEN_S:.6,         // nyitás (állóhelyben a gép ennyit vár)
 PRESS_S:.4,        // a nyomás felfutása
 RELIEF_S:.3,       // nyomásleengedés
 SPIN_S:1.2,        // a lánc lepörgése
 CLOSE_S:.6,        // behúzás
 RAMP_S:1.5,        // a sebesség fokozatos visszaállása
 N_CYL:5,           // hidraulikus henger oldalanként (a futómű vázcsomópontjaihoz)
 PISTON_D_M:.12,    // a henger dugattyúátmérője
 /* szintek: [név HU, név EN, kőzethatár MPa, névleges nyomás MPa, ár] – a régi S.pdl szint ugyanezt jelenti; a 0. szint ingyenes */
 LV:[
  ['Alap hidraulikus lemezkar','Basic hydraulic plate arm',60,12,0],
  ['Edzett acél lemezkar','Hardened steel plate arm',120,16,1.5e5],
  ['Volfrám-karbid lemezkar','Tungsten carbide plate arm',300,20,5e5],
  ['PDC gyémántlapkás lemezkar','PDC diamond-insert plate arm',500,25,1e7],
  ['Gyémántimpregnált lemezkar','Diamond-impregnated plate arm',900,30,2.5e8],
  ['Ősi idegen acél lemezkar','Ancient alien steel plate arm',2000,40,8e9]]
});
})(typeof window!=='undefined'?window:globalThis);
