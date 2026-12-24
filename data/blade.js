/* Drill Up – v7.26: multifunkciós lemezkar (docs/TERV_v726_lemezkar.md, tulajdonos jóváhagyása 2026-12-21). Csak adat, befagyasztva.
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
 EXT_OUT_MAX_M:1.1, // a külső (toló, fékező) lemez legnagyobb kinyúlása – a mért legnagyobb rés 1,00 m (U-forduló) + tartalék
 EXT_OUT_MIN_M:.02, // ennél kisebb résnél a külső lemez nem mozdul, csak a nyomása épül fel
 CLR_M:.05,         // a test és a lemezek körül legalább ennyi szabad tér (tulajdonos: 5 cm)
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
 CUT_K_M:.8,        // marási teljesítmény: A = CUT_K · v · k (m²/s); v7.39: .27 -> .8, a gép kevesebbet áll a kanyarban (tulajdonos kérése)
 TURN_V:1.27,       // v7.39: sebesség-szorzó az ívben (4/π): a pálya lépcsős (2·R út a π/2·R hosszú íven), így a gép az ív mentén is a fúrási sebességgel halad
 SW_M:1,            // v7.40: S-kanyarban a dörzspajzs ennyivel a második ív kezdete után vált oldalt …
 SW_S:.15,          // … és ha ennyi ideig nem tud haladni (a test a másik oldalon akad el), újra a másik oldalon mar
 SW_N:4,            // haladás nélkül legfeljebb ennyi oldalváltás; utána a test lecsiszolja a maradékot (S_TRIM_M)
 S_TRIM_M:.2,       // … és ha így sem fér el (a csukló mögötti sarok, ahová a pajzs nem ér): a test a körvonalán túl ennyit csiszol le
 S_STALL_S:10,      // S-kanyarban ennyi haladás és új kimart cella nélküli idő után a forduló megszakad (az oldalváltás a STUCK_S őrt újraindítja)
 S_CUT_M:8,         // S-kanyarban az első ív kimart sávja legfeljebb eddig tart az ív után (hosszú közbülső egyenesnél a rekord 30 m-es korlátja miatt)
 S_STEP_M:.05,      // S-kanyarban marás közben egy szimulációs lépés legfeljebb ennyi (a kész járatban a gyors haladás maratlan csipkéket hagyna)
 MIN_K:.15,         // keményebb kőzetben a marás legfeljebb erre lassul, de nem áll meg (PDLDATA.MIN_K)
 P_IN_MIN:.2,       // a belső lemez nyomása puha kőzetben a névleges ennyiszerese
 APPR_M:2,          // menet közben az ív előtt ennyivel kezd lassítani és nyitni
 V_APPR:1,          // a közelítés sebességtényezője
 TAIL_M:1,          // a karok a farok kiérése után még ennyit kint maradnak
 OPEN_S:.35,        // nyitás (állóhelyben a gép ennyit vár)
 PRESS_S:.4,        // a nyomás felfutása
 RELIEF_S:.3,       // nyomásleengedés
 SPIN_S:.6,         // a lánc lepörgése
 CLOSE_S:.4,        // behúzás
 RAMP_S:.6,         // a sebesség fokozatos visszaállása
 N_CYL:5,           // hidraulikus henger oldalanként (a futómű vázcsomópontjaihoz)
 PISTON_D_M:.12,    // a henger dugattyúátmérője
 // ---- bekötés (js/blade.js, 3. lépés) ----
 EXT_M:16,          // a pálya meghosszabbítása az ív előtt és után (a farok a nekifutáson, az orr a kifutáson) – data/paddle.js EXT_M
 OFF_M:1.2,         // ha az orr ennél messzebb kerül a tervezett pályától, a forduló megszakad (más irány, HAZA, sérült mentés)
 MIN_D_M:2.5,       // a felszín közelében (merülő ív) nincs lemezkar (js/arc.js MINDEPTH)
 R_STILL_M:4.5,     // ekkora vagy kisebb sugarú, nekifutás nélküli ív: állóhelyből indul (rácsos szűk ív, F2)
 STUCK_S:3,         // ha a gép vár, de a belső lemez ennyi ideig sem nem nyúlik tovább, sem új cellát nem mar, a forduló megszakad (a gép nem reked be)
 ORE_REACH_M:.3,    // F4: ásványzseb csak a lánc ennyire lévő útjából gyűlik be (friss, ténylegesen kimart kőzetben)
 PATH_MAX:200,      // a forduló pályájának legnagyobb pontszáma (2 × 16 lépcső + nekifutás + kifutás)
 SPAN_MAX:1600,     // a kimart cellák rajza: rekordonként legfeljebb ennyi sor-futam (előre lefoglalva)
 REDRAW_S:.1,       // a kimart rajz legfeljebb ilyen sűrűn épül újra (forduló közben 10 Hz, utána soha)
 CYL_A_M:[-13.4,-10.6,-7.0,-4.2,-1.4], // az 5 henger helye a test mentén (az orrtól, m); a tetőoldalon a felépítmény alatt nem látszik
 FC_HYS:.05,        // v7.26.1: a gép arca (tükrözése) a húr ennyi vízszintes összetevőjénél vált
 FACE_V_COS:.34,    // v7.26.2: ennél kisebb |cos(irány)| (függőlegestől ~20°-on belül) a gép nem vált tükrözést
 POSE_CATCH_RAD_S:3, // v7.26.2: a húr-tájolás indulásakor a rajzolt szög maradék eltérése ennyi rad/s-mal fogy el (nincs rántás)
 VIEW_CUT_M:.6,      // v7.53: a rajzolt gép sima pályája a szakaszok végétől legfeljebb ennyire vágja le a sarkot (core/physics/viewpath.js)
 VIEW_EXT_M:34,       // … ennyi egyenes a kanyar előtt és után (a teljes rajzolt gép + a gyors gép nézeti késése)
 VIEW_BACK_M:26,      // … ennyi előzmény marad új kanyarnál
 VIEW_DEV_M:.5,       // … ekkora letérésnél (terv nélkül) új egyenes épül a tényleges irányba
 VIEW_RATE:18,        // … a rajzolt orr követése (1/s), a nézetével azonos
 VIEW_PTS:560,        // … legnagyobb pontszám (terv + előzmény)
 ARC_SMP_M:.5,       // v7.26.2: a kanyar-ív szabadságvizsgálatának mintavétele
 ARC_SKIP_M:4,       // v7.26.2: a gép jelenlegi helyétől ennyi méteren belül nem számít az üreg (a saját, frissen fúrt vége: HW + oldalminta + ráhagyás)
 ARC_SIDE_M:1.5,     // v7.26.2: a test két oldalán is vizsgál, a középvonaltól ennyire
 ARC_DEFER_M:40,     // v7.26.2: legfeljebb ennyi méteren át halasztja a fordulót, utána a régi fordulás
 ARC_RECHK_M:.5,     // v7.26.2: halasztás közben ennyi méterenként tervez újra
 BAR_W_M:1.0,        // v7.26.1: a penge rajzolt szélessége (a külső éltől befelé; behúzva a test élét takarja) – csak rajz
 CYL_IN_M:1.1,      // a hengerek tövének helye a test élétől befelé (m)
 END_N:6,           // a penge lekerekített végének pontjai
 RIVET_M:1.3,       // szegecsek távolsága
 TOOTH_M:.4,        // a lánc fogainak távolsága
 TOOTH_H_M:.2,      // a fogak magassága (a fogmélység, CUT_TOL_M körül)
 BUCKET_M:.8,       // a vedersor-lánc kanalainak távolsága (~30 m-es hurok, ~37 kanál)
 CHAIN_V:1.4,       // a lánc látható sebessége teljes fordulatszámon (m/s)
 GRIND_S:.28,       // a marás sivításának ismétlése (s)
 SPARK_HZ:38,       // szikra/s a láncnál teljes erővel
 ROOF_PAD_M:.1,     // F5: a tetőoldali lemez ennyivel a felépítmény (kazán, kémények, árboc) befoglalóján kívül szakad meg
 ROOF_CUT:[-12.45,-9.25,-8.29,-7.61], // tartalék, ha a data/workshop.js (WSDATA.BOILER, MAST) hiányzik: [a0, a1, a2, a3]
 /* szintek (v7.27: a megvett lemezkar-szint a dörzspajzsé, döntés C): [név HU, név EN, kőzethatár MPa, névleges nyomás MPa, ár] – a régi S.pdl szint ugyanezt jelenti; a 0. szint ingyenes */
 LV:[
  ['Alap hidraulikus dörzspajzs','Basic hydraulic friction shield',60,12,0],
  ['Edzett acél dörzspajzs','Hardened steel friction shield',120,16,1.5e5],
  ['Volfrám-karbid dörzspajzs','Tungsten carbide friction shield',300,20,5e5],
  ['PDC gyémántlapkás dörzspajzs','PDC diamond-insert friction shield',500,25,1e7],
  ['Gyémántimpregnált dörzspajzs','Diamond-impregnated friction shield',900,30,2.5e8],
  ['Ősi idegen acél dörzspajzs','Ancient alien steel friction shield',2000,40,8e9]]
});
})(typeof window!=='undefined'?window:globalThis);
