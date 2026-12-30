/* data/orefind.js – v8.27: a hiányzó érc keresése a térképen (ORFD). Terv: docs/TERV_muhely3.md 4. Szabály: core/game/orefind.js (OREFC), működés: js/orefind.js (OREF),
   rajz: render/orefind.js (OREFR), felület: ui/screens/orefind.js (OREFU). SI.
   Telér csak hiányzó ércből van, és csak ott, ahol az egyenes fúrás T_MIN-nél tovább tartana; a benne lévő érc pontosan a hiány. */
(function(W){
'use strict';
const F=Object.freeze;
W.ORFD=F({
 T_MIN:30,          // ennél rövidebb egyenes fúrásért nincs külön telér, a térkép csak a réteget mutatja (s)
 T_WAY:F([30,60]),  // a kitérő hossza valódi fúrási időben (s)
 T_LEN:15,          // a telér ennyi idő alatt fúrható végig (s)
 USE:.85,           // a hosszának ennyi része már kiadja a teljes mennyiséget (a ráfordulás íve miatt)
 V:F([.5,60]),      // a tempó korlátai a számításhoz (m/s)
 DOWN:.45,          // a kitérő ennyi része lefelé megy, a többi oldalra
 SIDE_MIN:60,       // oldalra legalább ennyi, hogy a gép rá tudjon fordulni (m)
 HALF_T:1,HALF:F([6,40]), // a telér fél vastagsága: ennyi idő útja, korlátok közt (m)
 PAD:3,             // ennyivel a réteg határán belül (m)
 HEAT_K:.97,        // a páncél határának ennyi részéig megy (hő, nyomás)
 FAR_K:8,           // ennyi telérhossznál messzebbről új keresés új telért ad
 CELL_M:4,GLOW:F([.72,1.6]),FILL:.9,PIECE_M:F([3.4,5.8]),ASP:.5, // a kőzetben látszó érc: rácsköz (m), betöltöttség a telér tengelyén, egy darab hossza (m), magasság / hossz; GLOW: ennél nagyobb véletlennél fényudvar is, ekkora mérettel (m)
 // az érc színe a térképen
 COL:F({'Vasérc':'#ff8a5c','Rézérc':'#ffb45e','Wolfram':'#cfe0ff','Kobalt':'#6ea8ff','Gyémánt':'#d8fbff','Davemaoit':'#ffd27a','Ozmium':'#9fc6ff'}),
 HUD:F({EDGE:28,AT:.44,PER:1.6}), // a képen kívüli telér nyila: távolság a kép szélétől (px), magasság (a kép arányában), lüktetés (s)
 UI_S:.5            // a játéktér gombjának frissítése (s)
});
})(typeof window!=='undefined'?window:globalThis);
