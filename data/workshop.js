/* Drill Up – v7.24 F: a Műhely élő szerkezeti rajzának adatai (js/bpdraw.js, js/blueprint.js). tulajdonos 2026-12-21-i kérése, docs/TERV_v724.md F.
   A rajz a játékbeli gép festett képeiből készül (data/gfxmach.js, js/vart.js), élkiemeléssel; itt csak a színek, a zónák és a méretek vannak.
   Koordináták: gépi méter (a test −14,5 … +0,7 m, a fúrófej alapja 0), mint a játékban (index.html drawF lw(a, b)). */
(function(W){
'use strict';
const F=Object.freeze;
W.WSDATA=F({
 // a rajz kerete (m) és a forrásvászon felbontása (képpont/m) – az SVG-réteg viewBox-a 360 egység széles (a csapok és a találati kör ehhez méretezve)
 X0:-15.0,X1:1.2,Y0:-4.75,Y1:5.1,PPM:40,VB_W:360,
 /* v7.27: csuklós gép – a hátsó rész a csukló (data/joint.js LF_M) körül enyhén elfordítva, hogy a rajzon látsszon a két rész;
    harmonika, csapszeg, kormányhengerek és az elülső rész oldalán a dörzspajzs */
 ART_RAD:-.07,ART_Y:.1,ART_BELLOW:F([.34,-1.95,3.9,7]),ART_PIN_R:.32,ART_CYL:F([F([-.55,-1.9,2.6]),F([1.25,-1.9,2.6])]),ART_SH:F([.55,1.5,.07,.22]),
 // a festett képek (a játékkal közös fájlok, offline gyorsítótárban)
 IMG:F({body:'assets/gfx/mach_body.png',trim:'assets/gfx/mach_trim.png',cone:'assets/gfx/head_cone.png',boiler:'assets/veh/boiler.svg'}),
 BODY:F([-14.6,-2.15,18.25,4.5]),     // mach_body/mach_trim: bal felső sarok, szélesség, magasság (m) – data/gfxmach.js BODY_X0/Y0, 1168×288 px / 64 px/m
 HEAD:F([-1.75,-2,2.45,4]),           // head_cone – data/gfxmach.js HEAD_X0, HEAD_Y0, HEAD_W, HEAD_H
 BOILER:F([-12.45,-4.6,3.2,3.15]),    // assets/veh/boiler.svg – js/vart.js ART.boiler
 MAST:F([-7.95,-1.95,-4.05,.34]),     // árboc: x, alsó y, felső y, a fej-doboz fél szélessége (m)
 // a kabin három ablaka (m, a festett test képéről mérve: 350–550 px, 50–125 px) – síkban, sötét üveggel, hogy a rajzon is kivehető legyen
 WIN:F([F([-9.13,-1.37,1.0,1.17]),F([-8.04,-1.37,1.0,1.17]),F([-6.95,-1.37,.95,1.17])]),
 // v7.25: a futómű a játék geometriájával (a felszíni, kiereszkedett állapot: js/tbm.js LIFT, legs; data/gfxmach.js LEG_X, FRAME_*;
 // js/tracks.js UNITS; data/theme.js SUSPV) – a játék adatai az elsődlegesek, ezek csak tartalékok, ha egy modul hiányzik
 LIFT:1.6,
 TRK_UNITS:F([F([-10.9,-7.15]),F([-5.75,-1.9])]),
 TRK_R:.45,TRK_CY:1.55,ROAD_N:3,ROAD_IN:1,ROAD_Y:.2,ROAD_R:.34,SPRK_R:.54,IDLER_R:.45,
 // színcsaládok (tulajdonos): kazán, generátor és tank réz; kabin borostyán; géptest, páncél és raktér acélkék; fúrófej narancssárga; lánctalp és futómű zöldes
 COL:F({d:'#d9783a',t:'#c98a4a',g:'#b8643a',h:'#4f8fd6',c:'#7fb4e6',f:'#ff7a1a',l:'#3fc47c',cab:'#f0a83a'}),
 // zónák elsőbbségi sorrendben: [kulcs, x0, y0, x1, y1] (m); ami egyikbe sem esik, az a géptest (h).
 // A generátor a gépen belül, a leghátsó alsó rekeszben; a tank mellette; a raktér az elülső blokk belseje; a kazán (meghajtás) a tetőn a tetősínnel – a hátsó test acélkék (tulajdonos hibrid terve).
 ZONES:F([F(['f',-1.62,-2.3,1.3,2.3]),F(['l',-11.6,1.78,-1.2,5.1]),F(['g',-14.5,.6,-12.6,1.62]),F(['t',-12.6,.6,-9.5,1.62]),
  F(['cab',-9.22,-1.5,-6.0,.55]),F(['c',-4.4,-1.3,-2.2,1.6]),F(['d',-15.0,-4.9,-9.33,-1.72]),F(['d',-14.6,-2.3,-5.0,-1.72])]),
 // sík kitöltés: a festett kép (elmosott) világossága 3 fokozatban (a test saját eloszlásának 35. és 75. percentilisénél) – a panelek elválnak, a részletek eltűnnek
 SHADE:F([.66,.84,1]),SH_Q:F([.35,.75]),
 BLUR:3,                 // a világosság elmosása vonalkeresés előtt (dobozszűrő-menetek, 1 képpont sugár) – az apró részletek nem adnak vonalat
 INK:F([.1,.26]),       // vonal: az élerősség (0..1) ennél kezd látszani, ennél teljes
 INK_K:.34,              // a vonal színe: a zóna színének ennyiszerese (sötét tus, nem fehér izzás)
 DIM:.72,                // a nem kiválasztott csoportok fényereje
 CAB_K:.6,               // a kabin (nem fejleszthető) állandó fényereje
 WEAR_DARK:'#3a2416',    // a kopás felé sötétedő szín (kiégett, sötét fém)
 WEAR_K:.45,             // 100%-os kopásnál ennyire sötétedik
 WEAR_MARK:50,           // ettől a kopástól (%) hiányzó vágóél / ritkuló láncszem jelölés
 DMG_COL:'#ff4a3a',      // sérülésjel színe
 DMG_STEP:20,            // minden megkezdett 20% sérülés egy jel (legfeljebb DMG_MAX)
 DMG_MAX:5,
 // sérülésjelek helye a géptesten (m) – a sorrend a megjelenés sorrendje
 DMG_AT:F([F([-5.2,-1.0]),F([-11.6,-.6]),F([-7.3,.9]),F([-3.0,1.2]),F([-13.4,-.3])]),
 // töltöttség-sávok a zónák alján: [kulcs, x0, x1, y] (m)
 BARS:F([F(['g',-14.1,-12.45,1.42]),F(['t',-11.95,-9.6,1.42]),F(['c',-4.2,-2.4,1.25])]),
 // csapok (1–7, mindegyik egyszer): [kulcs, csap x, csap y, horgony x, horgony y] (m) – a vezetővonal egy töréssel (függőlegesen, majd ferdén) fut a horgonyig
 PINS:F([F(['d',-14.3,-3.6,-11.4,-3.0]),F(['h',-5.6,-3.95,-5.3,-1.55]),F(['f',.6,-3.1,-.2,-.9]),F(['t',-12.4,4.55,-10.9,1.15]),
  F(['c',-2.6,-3.95,-3.3,-.6]),F(['g',-14.4,3.3,-13.4,1.15]),F(['l',-8.4,4.55,-8.6,3.55])]),
 PIN_R:12,PIN_FONT:13,   // a csap sugara és száma (viewBox-egység; 360 egység ≈ a rajz szélessége)
 FLASH_MS:700            // fejlesztés után egyszeri felvillanás („kevesebb mozgás” beállításnál nincs)
});
})(typeof window!=='undefined'?window:globalThis);
