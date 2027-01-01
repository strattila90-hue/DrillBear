/* data/drive.js – v7.95: a haladás fokozatai (js/joy.js, js/arc.js, js/gridnav.js; képletek: core/game/drive.js). SI: m, rad. */
(function(W){
'use strict';
const F=Object.freeze;
W.DRIVEDATA=F({
 // felszíni sebességfokozatok: a rendes sebesség szorzója. A 0. = nincs fokozat (hazaút, régi vezérlés): rendes sebesség
 GEAR:F([1,.15,1,1.7]),
 // v8.10: álló helyzetből mindig lassan indul (gombbal, billentyűvel, térképről is): a szorzó V0-ról a fokozatig nő, k' = A0 + A1·k (1/s); lassításnál DEC (1/s)
 // UP_S: ennél hosszabb lépésnél (felzárkózás) nincs gyorsulási szakasz
 START:F({V0:.02,A0:.05,A1:.6,DEC:1.6,UP_S:.5}),
 // v8.69: ÁLL gomb – a szorzó egyenletesen nullára csökken (1/s): a 3. fokozatból 0,9 s, a 2.-ból 0,5 s
 BRAKE:F({DEC:1.9}),
 DRAG_K:.3,          // a méterenkénti fogyasztás növekedése a rendesnél gyorsabb menetben: 1 + DRAG_K·(k² − 1)
 // föld alatti kanyar: a fokozat sugara, m (enyhe, közepes, szűk). A legszűkebb a csuklós gép határa (data/grid.js R_TIGHT_M)
 TURN_R:F([36,18,9]),
 LEG_M:1.1,          // a lépcsősen fúrt ív egy lépcsőjének hossza legfeljebb ennyi, m
 LEG_MIN:16,         // egy negyedívben legalább ennyi lépcső van (a 9 m-es ív eddigi felbontása)
 TIGHT_MAX:1.2,      // ennél nagyobb elfordulás után (rad) a kanyart már nem érdemes szűkíteni
 // előre tervezett sávváltás: a sávok távolsága és száma két oldalt; ennyi közeli sávhoz látszik az ív is
 LANE_M:9,LANES:4,LANE_CURVES:2,
 LANE_AIM_M:4.5,     // a koppintás ennyire lehet a sáv vonalától, m
 PREV_AHEAD_M:63,    // a felkínált sávok rajza eddig tart a gép előtt, m
 CUT_SPAN_M:18       // nagy ívnél ennyi haladásonként új kimart rekord nyílik (egy rekord legfeljebb 30 m-es)
});
})(typeof window!=='undefined'?window:globalThis);
