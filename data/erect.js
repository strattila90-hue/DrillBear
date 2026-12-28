/* data/erect.js – v7.95: a hidraulikus felállító (core/physics/erect.js, js/hyd.js, render/erector.js). SI: m, kg, s, Pa, N, W.
   A gép rendszere: a = hosszanti hely (0 az orr, hátrafelé negatív), b = keresztirány (+ a lánctalp felé). */
(function(W){
'use strict';
const F=Object.freeze;
W.ERECTDATA=F({
 SC:1.3,             // a rajzolt gép nagyítása (data/theme.js VEH_SC): a világban ekkora egy gép-méter
 H0:1.538,AX:.473,   // a forgáspont (orr) magassága fekvő gépnél H0 + AX, gép-m (index.html: 20 képpont emelés, a nagyítás rögzített pontja VEH_AY)
 PIN:F([-5.5,-.5]),  // a munkahenger felső csapja a gép vázán [a, b]
 FOOT:F([-9,.45]),   // a henger talpa: ennyire a forgáspont mögött, ilyen magasan, gép-m
 FAR_DX:.75,         // a túloldali henger talpa és csapja ennyivel hátrébb áll (külön látszik), gép-m
 CLAMP_A:-2.1,       // a bölcső (befogógyűrű) helye a fúrófej mögött
 CG:F([-7,.1]),      // a gép súlypontja
 // teleszkópos henger: a cső hossza és a fokozatok száma; egy fokozat legfeljebb STAGE_K-szor a cső hossza (a többi átfedés)
 BARREL:3.75,STAGES:2,STAGE_K:.95,
 N_CYL:2,A0:.027,M0:3e4,A_EXP:.9, // hengerek száma; egy henger dugattyúfelülete (m²) M0 tömegnél, nagyobb gépnél (m/M0)^A_EXP-szeres
 P_MAX:35e6,         // a nyomásmérő végállása, Pa
 POWER:1.15e6,        // a szivattyú teljesítménye M0 tömegnél, W; a tömeggel PW_EXP hatvánnyal nő
 PW_EXP:.93,ETA:.8,   // … és a hatásfok
 T_MIN:1.9,T_MAX:3.4,// az emelés ideje e két érték közt marad, s
 DOWN_K:.85,         // lefektetés: ennyiszer az emelés ideje
 // a művelet szakaszai a teljes idő arányában: talpak le, bölcső zár, emelés, reteszelés, talpak fel
 PH:F({LEG:.12,CLAMP:.07,LOCK:.05,OUT:.1}),
 RAMP:.18,           // az emelés első és utolsó ekkora részében gyorsul, illetve lassul a dugattyú
 SLOPE_MAX:.6,       // a talpkeret legnagyobb dőlése a lejtőn, rad
 TAB_N:48            // az előre kiszámolt hossz–szög táblázat pontjai
});
})(typeof window!=='undefined'?window:globalThis);
