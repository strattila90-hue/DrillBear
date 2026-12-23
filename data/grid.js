/* Drill Up – v7.12: a képzeletbeli rácsháló és a rácsos irányítás állandói (SI: m, s, rad).
   A rácsháló a világ teljes területén él (alapból láthatatlan): a csomópontok CELL_M többszörösein vannak (x: vízszintes, d: mélység),
   az akna tengelye (x = 0) és a felszín (d = 0) rácsvonal. A 4,4 m széles járat ~1 cella; az ásványzsebek 18 m-es cellája pontosan 4 rácscella,
   a zsebek közepe csomópontra igazodik (core/terrain/pockets.js), így a szakaszos fúrással pontosan rájuk lehet célozni.
   Ívsugarak (a gép orrpontjának pályája, a cella többszörösei, hogy az ív vége is csomópont legyen):
   • R_TIGHT: állóhelyből oldalra (vagy le / fel) indulás szűk íve,
   • R_HALF: menet közbeni 90°-os („fél-U”) kanyar,
   • R_U: a 180°-os visszaforduló („teljes U”) két negyedívének sugara (oldalirányban 2·R_U).
   Felszíni helybenfordulás (skid-steer): PIVOT_S alatt simított (lassuló–gyorsuló) elfordulás, a két lánctalp ellentétesen fut. */
(function(W){
'use strict';
W.GRIDDATA=Object.freeze({
 CELL_M:4.5,            // a rács cellamérete, m (≈ a 4,4 m-es járat; 18 m-es zsebcella = 4 cella)
 R_TIGHT_M:9,           // v7.27 (döntés A): állóhelyből is R9 (2 cella) – a csuklós gép 4,5 m-es íven ~107°-ot csuklana
 R_HALF_M:9,            // fél-U, 90° menet közben, m = 2 cella
 R_U_M:9,               // teljes U, 180° (két negyedív), m = 2 cella
 TAP_MAX_CELLS:14,      // koppintásos célzás legnagyobb távolsága a géptől (cella)
 LANE_PAD_M:.8,         // v7.40: párhuzamos járatra koppintásnál ennyivel a járat falán kívül is a járat számít (m)
 TAP_MOVE_PX:9,         // ennél nagyobb ujjmozgás már húzás, nem koppintás (CSS px)
 TAP_MS:600,            // ennél hosszabb érintés nem koppintás (ms)
 EPS_M:.02,             // pozíció-tűrés a csomópontokon, m
 ARR_N:12,              // az előnézeti ív pontjai negyedívenként
 PATH_MAX:72,           // az előnézeti útvonal legtöbb pontja (előre lefoglalt puffer)
 CEN_M:6.5,             // a gép közepe az orrtól (m) – e körül fordul helyben, js/gridnav.js
 PIVOT_S:1.35,          // a felszíni helybenfordulás ideje, s
 TRK_V:3.2,             // a lánctalpszemek látszó sebessége fordulás közben, m/s
 DUST_HZ:34,            // porfelverődés üteme fordulás közben, 1/s
 PREV_A:.55,            // az előnézeti vonalsugár és ívek átlátszósága
 ARROW_A:.5,            // az irányjelző nyíl átlátszósága
 GRIDV_CELLS:7,         // a látható rácsháló sugara a gép körül (cella), ha be van kapcsolva
 COL:'255,226,150'      // a halvány jelölések színe (rgb)
});
})(typeof window!=='undefined'?window:globalThis);
