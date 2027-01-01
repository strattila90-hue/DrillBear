/* data/erect.js – v7.95: a hidraulikus felállás; v8.67 (tulajdonosi döntés): a gép önmagát állítja fel, külső keret és daru nélkül: a hátsó lánctalp a talajon marad, a két láncsor közti fészekből két teleszkópos henger tolja fel róla a testet, a végén a henger visszahúzza a lánctalpat az aknájába (core/physics/erect.js, js/hyd.js, render/erector.js). SI: m, kg, s, Pa, N, W.
   A gép rendszere: a = hosszanti hely (0 az orr, hátrafelé negatív), b = keresztirány (+ a lánctalp felé). */
(function(W){
'use strict';
const F=Object.freeze;
W.ERECTDATA=F({
 SC:1.3,             // a rajzolt gép nagyítása (data/theme.js VEH_SC): a világban ekkora egy gép-méter
 H0:1.538,AX:.473,   // a forgáspont (orr) magassága fekvő gépnél H0 + AX, gép-m (index.html: 20 képpont emelés, a nagyítás rögzített pontja VEH_AY)
 PIN:F([-10.9,1.35]),// a munkahenger felső csapja a hátsó futóműakna hátsó végében [a, b] (tulajdonosi döntés: a henger a futómű fészkéből jön, a gép oldalán semmi nincs)
 FOOT:F([-7.6,.42]),// a henger talpa a talajon maradó hátsó lánctalp kereszttartóján, a két láncsor közt: ennyire a forgáspont mögött, ilyen magasan, gép-m
 NEAR:4,ROLL_A:.62,  // v8.72: emelés közben a lánctalp a gép alá gurul: a talp álló gépnél ennyire van a forgáspont mögött (gép-m); a gurulás ekkora szögnél indul (rad)
 FT_MIN:4.7,         // lejtőn a lánctalp közepe legalább ennyivel a forgáspont mögött áll: a gép alá nem csúszhat
 FAR:F([.1,-.2]),    // a hátrébb álló, második henger eltolása a képen (data/undercarriage.js D3: a mélység ferdén látszik), gép-m
 GAP:.35,             // ennél közelebb a géptesthez a lánctalp és a henger rajza a test vonalához vágva készül, gép-m (a henger fél vastagsága)
 MOUTH:1.2,          // az akna teteje a testen: a henger fölötte nem látszik (data/undercarriage.js BAY_Y)
 // a hátsó lánctalp: közepe a testen, a tengelye behúzva és kiengedve (data/undercarriage.js), a talpa a tengely alatt
 BOG:F({A:-9.025,IN:1.13,CY:1.55,R:.6}),
 /* v8.72 (tulajdonosi döntés): a behúzást végig a két henger vezeti. A talp helye a felső csaphoz képest: S0 távolság, A0 szög (rad, a test hosszától kifelé), ahol a lánctalp a hengerekkel párhuzamosan reteszel; A1: eddig nyílik a henger,
    amíg a lánctalp fölér; innen bicskaként csukódik az aknába. T: a szakaszok vége (0..1): retesz, fölér, bent van; a maradékban az ajtó zár. TILT: a dőlés az első szakasz ekkora részénél indul. Emelkedőn a retesz helye a talaj emelkedésének UPH-szorosával feljebb, de S_MIN-nél nem közelebb. UP_S, DN_S: a behúzás és a kiengedés ideje (s) */
 STOW:F({S0:9,S_MIN:5,UPH:1.25,A0:.3,A1:.52,T:F([.3,.66,.88]),TILT:.15,UP_S:2.2,DN_S:1.7}),
 LAMP:F({X:-6.24,Y:1.24,GREEN_S:1.2,BLINK_MS:330}), // az akna jelzőlámpája a testen (data/paintbody.js LOW): mozgás közben borostyán, a helyén zöld, ennyi ideig
 CG:F([-7,.1]),      // a gép súlypontja
 // teleszkópos henger: a cső hossza és a fokozatok száma; egy fokozat legfeljebb STAGE_K-szor a cső hossza (a többi átfedés)
 BARREL:2.85,STAGES:4,STAGE_K:.95,
 // a renderelt henger (tools/bay/render.py) a saját méretében: cső, legkisebb hossz, a két rúd, a felső szem nyaka; K: kicsinyítés; W: a fokozatok vastagsága a képhez képest, a legvastagabbtól; LUG: a csapágylemez mérete
 IMG:F({B:3.75,LMIN:3.95,ROD1:3.6,EYE2:3.6,NECK:.42,K:.76,W:F([1,.86,.74]),W2:.82,LUG:.4}),
 N_CYL:2,A0:.027,M0:3e4,A_EXP:.9, // hengerek száma; egy henger dugattyúfelülete (m²) M0 tömegnél, nagyobb gépnél (m/M0)^A_EXP-szeres
 P_MAX:35e6,         // a nyomásmérő végállása, Pa
 POWER:1.15e6,        // a szivattyú teljesítménye M0 tömegnél, W; a tömeggel PW_EXP hatvánnyal nő
 PW_EXP:.93,ETA:.8,   // … és a hatásfok
 T_MIN:1.9,T_MAX:3.4,// az emelés ideje e két érték közt marad, s
 DOWN_K:.85,         // lefektetés: ennyiszer az emelés ideje
 // a művelet szakaszai a teljes idő arányában: a váz oldása, retesz, emelés, reteszelés, a hátsó lánctalp behúzása (lefekvéskor fordítva)
 PH:F({LEG:.04,CLAMP:.05,LOCK:.04,OUT:.27}),
 RAMP:.18,           // az emelés első és utolsó ekkora részében gyorsul, illetve lassul a dugattyú
 SLOPE_MAX:.6,       // a talpkeret legnagyobb dőlése a lejtőn, rad
 TAB_N:48            // az előre kiszámolt hossz–szög táblázat pontjai
});
})(typeof window!=='undefined'?window:globalThis);
