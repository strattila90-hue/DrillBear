/* Drill Up – v7.27: csuklós gép hibrid dörzspajzzsal (docs/TERV_v727_csuklo.md, tulajdonos jóváhagyása 2026-12-22). Csak adat, befagyasztva.
   SI: m, s, rad. A kőzetszilárdság és a pajzs határa MPa-ban (mint a HD/HR, a PDLDATA és az LKDATA). A test két merev része egy függőleges
   tengelyű csuklón; elöl a fúrófej és a fülke, hátul a kazán. Kanyarban mindkét rész húrként áll az íven; a belső oldali dörzspajzs a fej
   mögött lehordja azt a sávot, amelyen a két rész belógása végigmegy, a külső oldali támasztópajzs a falnak támaszkodik (zuhanáskor fék). */
(function(W){
'use strict';
const F=o=>{for(const k in o)if(o[k]&&typeof o[k]==='object')F(o[k]);return Object.freeze(o)};
W.ARTDATA=F({
 LF_M:7.0,              // az elülső rész: az orrtól a csuklóig (húr)
 LR_M:7.5,              // a hátsó rész: a csuklótól a farokig (húr); a teljes hossz 14,5 m, mint a merev gépé
 HALF_W_M:2.15,         // a test fél szélessége (LKDATA.HALF_W_M)
 HW_M:2.2,              // a furat fél szélessége (NET.hw)
 HEAD_M:.7,             // a fúrófej kúpjának csúcsa az orrpont előtt
 CLR_M:.05,             // a test körül legalább ennyi szabad tér
 BODY_N:6,              // egy rész egy hosszanti élén ennyi szakasz (7 pont; két rész, két él + a fej csúcsa = 29 próbapont)
 JOINT_MAX_RAD:.96,     // a csuklószög felső határa (55°): sima R9-íven legfeljebb 47,4°, a rács lépcsős pályáján ~52° is előfordul
 JOINT_RATE_RAD_S:.9,   // zuhanáskor / megszakításkor a csukló ennyi rad/s-mal egyenesedik (túllendülés nélkül)
 R_MIN_M:9,             // a csuklós gép legkisebb kanyarsugara (döntés A: a 4,5 m-es szűk ív helyett R9, rövid nekifutással)
 SH_L_M:5.8,            // a dörzspajzs hossza (a menetirányban): az elülső rész belső oldalát szinte végig fedi (a csukló előtti él is kilóg, amint a rész elfordul)
 SH_POS_M:3.6,          // a pajzs közepe ennyire van az orr mögött (0,7 … 6,5 m)
 SH_OUT_M:1.1,          // a pajzs legnagyobb kitolása a behúzott helyzetből (a lap így legfeljebb .6 m-rel a test élén túl)
 SH_T_M:.32,            // a pajzs vastagsága
 SH_IN_M:.5,            // behúzva a pajzs külső lapja ennyivel a test éle mögött van (a furaton belül)
 SH_RATE_M_S:.6,        // a pajzs kitolásának / behúzásának sebessége
SH_MARGIN_M:.25,       // az ívben a pajzs a hátsó rész belógásához szükséges kitolásnál ennyivel többet hord le (tartalék)
 SUP_OUT_M:.25,         // a külső támasztópajzs kitolása kanyarban (a falig; nem dörzsöl)
 GRIND_K_M:.27,         // dörzsölési teljesítmény: A = GRIND_K · v · k (m²/s, a lemezkar CUT_K_M-ével azonos kalibráció)
 MIN_K:.15,             // keményebb kőzetben a dörzsölés legfeljebb erre lassul, de nem áll meg
 V_MIN_M_S:.05,         // a kanyar sebessége legalább ennyi (nem reked meg örökre)
 DEPTH_N:7,             // a lehordandó kőzet vastagságát a pajzs mentén ennyi ponton méri
 DEPTH_STEP_M:.05,      // … ennyi lépésekkel a pajzs lapjától a test síkja felé
 SH_NOWEAR:1,           // tulajdonos 2026-12-22: a dörzspajzs nem kopik, és nincs Műhely-csere (a B döntés visszavonva)
 T3_BEND_RAD:.45,       // a 3D-s fordulási animáció (js/turn3d.js) legnagyobb csuklószöge: a hátsó rész a fordulás közepén ennyivel késik (rad, ~26°)
 T3_BELLOW_M:.45        // a harmonika fél hossza a 3D-s modellen (m)
});
})(typeof window!=='undefined'?window:globalThis);
