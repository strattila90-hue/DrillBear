/* Drill Up – v7.24 C: oldalmaró lapát (tulajdonos 2026-12-20-i döntése, docs/TERV_v724.md C). Csak adat, befagyasztva; SI: m, s, Pa (a kőzethatár MPa-ban, mint a HD/HR).
   A kanyarban a gép húrhelyzetben halad (az orr és a farok is a pályán): a belső oldali kar marófeje kimarja azt a kőzetet, amelybe a test közepe
   belenyomulna, a külső oldali kar hidraulikája a falnak támaszkodva tolja a gépet. A kimart sáv rövid, tengely-irányú járatszakaszokként kerül az S.tn-be. */
(function(W){
'use strict';
const F=o=>{for(const k in o)if(o[k]&&typeof o[k]==='object')F(o[k]);return Object.freeze(o)};
W.PDLDATA=F({
 L_M:14.5,          // a gép merev testének hossza: a farok ennyire van az orrtól (a húr hossza)
 HALF_W_M:2.15,     // a test fél szélessége (data/gfxmach.js BODY_Y0)
 HEAD_M:.7,         // a fúrófej kúpjának csúcsa az orrpont előtt (a kúp töve a test szélességén belül)
 HW_M:2.2,          // a járat fél szélessége (js/tunnels.js NET.hw)
 EXT_M:16,          // a pálya meghosszabbítása az ív előtt és után (a farok a nekifutáson, az orr a kifutáson)
 STEP_M:.5,         // a kimarandó sáv mintavétele: az orr ennyit lép
 EDGE_N:12,         // a test egy hosszanti élén ennyi mintapont
 TOL_M:.05,         // ennyi eltérés fér bele (a teszt is ezzel mér)
 MAX_SEG:4,         // a kimart sáv legfeljebb ennyi szakasz negyedívenként
 OFF_M:1.2,         // ha az orr ennél messzebb kerül a pályától, a húrhelyzet véget ér (más irány, HAZA, visszafordulás)
 MIN_D_M:2.5,       // a felszín közelében (merülő ív) nincs lapát (js/arc.js MINDEPTH)
 OPEN_S:.6,         // nyitás: ennyivel az ív előtt kezd nyílni
 CLOSE_S:.3,        // zárás, miután a farok kiért az ívből
 PRESS_S:.4,        // a túloldali nyomás felfutása
 PISTON_D_M:.12,    // a toló henger átmérője
 MIN_K:.15,         // keményebb kőzetben a kanyar legfeljebb erre lassul, de nem áll meg
 TURN_K:.6,         // v7.25.2 (tulajdonos): kanyarban, amíg a lapát dolgozik (marás, tolás), a gép mindig lassabb – puha kőzetben is; a kőzet-tényező erre szorzódik (alsó határ MIN_K)
 GRIND_S:.28,       // a marás sivításának ismétlése (s)
 SPARK_HZ:38,       // szikra/s a marófejnél teljes erővel
 /* szintek: [név HU, név EN, kőzethatár MPa, névleges nyomás MPa, ár] – a 0. szint mindenkinek ingyenes, régi mentésben is ez */
 LV:[
  ['Alap hidraulikus lapát','Basic hydraulic paddle',60,12,0],
  ['Edzett acél marólapát','Hardened steel grinder paddle',120,16,1.5e5],
  ['Volfrám-karbid marólapát','Tungsten carbide grinder paddle',300,20,5e5],
  ['PDC gyémántlapkás marólapát','PDC diamond-insert grinder paddle',500,25,1e7],
  ['Gyémántimpregnált marólapát','Diamond-impregnated grinder paddle',900,30,2.5e8],
  ['Ősi idegen acél marólapát','Ancient alien steel grinder paddle',2000,40,8e9]]
});
})(typeof window!=='undefined'?window:globalThis);
