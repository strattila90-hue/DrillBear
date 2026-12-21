/* Drill Up – v7.24 F: a Műhely élő szerkezeti rajzának adatai (js/bpdraw.js, js/blueprint.js). Straszi 2026-12-21-i kérése, docs/TERV_v724.md F.
   A rajz a játékbeli gép festett képeiből készül (data/gfxmach.js, js/vart.js), élkiemeléssel; itt csak a színek, a zónák és a méretek vannak.
   Koordináták: gépi méter (a test −14,5 … +0,7 m, a fúrófej alapja 0), mint a játékban (index.html drawF lw(a, b)). */
(function(W){
'use strict';
const F=Object.freeze;
W.WSDATA=F({
 // a rajz kerete (m) és a forrásvászon felbontása (képpont/m) – az SVG-réteg viewBox-a 360 egység széles (a csapok és a találati kör ehhez méretezve)
 X0:-15.0,X1:1.2,Y0:-4.75,Y1:4.65,PPM:40,VB_W:360,
 // a festett képek (a játékkal közös fájlok, offline gyorsítótárban)
 IMG:F({body:'assets/gfx/mach_body.png',trim:'assets/gfx/mach_trim.png',cone:'assets/gfx/head_cone.png',road:'assets/gfx/wheel_road.png',sprk:'assets/gfx/wheel_sprocket.png',boiler:'assets/veh/boiler.svg'}),
 BODY:F([-14.6,-2.15,18.25,4.5]),     // mach_body/mach_trim: bal felső sarok, szélesség, magasság (m) – data/gfxmach.js BODY_X0/Y0, 1168×288 px / 64 px/m
 HEAD:F([-1.75,-2,2.45,4]),           // head_cone – data/gfxmach.js HEAD_X0, HEAD_Y0, HEAD_W, HEAD_H
 BOILER:F([-12.45,-4.6,3.2,3.15]),    // assets/veh/boiler.svg – js/vart.js ART.boiler
 MAST:F([-7.95,-1.95,-4.05,.34]),     // árboc: x, alsó y, felső y, a fej-doboz fél szélessége (m)
 LEGS:F([-10.38,-6.81,-3.34]),        // a futómű lábai (x, m) – a játékbeli képről
 LEG_W:.34,
 TRK_UNITS:F([F([-10.9,-7.15]),F([-5.75,-1.9])]),// js/tracks.js UNITS
 TRK_R:.45,TRK_CY:1.55,TRK_DROP:.9, // a lánc íve, tengelye (data/gfxmach.js), és a rajzon kieresztett futómű süllyesztése (m)
 ROAD_N:3,ROAD_IN:1,ROAD_Y:.2,ROAD_R:.34,SPRK_R:.54,IDLER_R:.45,// data/theme.js SUSPV, data/gfxmach.js
 GEN:F([-14.85,2.2,1.7,1.1]),       // a felszíni áramfejlesztő jelképe a gép mellett: x, y, szélesség, magasság (m)
 // színcsaládok (Straszi): kazán és generátor réz, kabin borostyán, géptest és páncél acélkék, fúrófej narancssárga, lánctalp zöldes;
 // a tank a réz, a raktér az acélkék családba tartozik – családon belül árnyalat, hogy a kártyák megkülönböztethetők maradjanak
 COL:F({d:'#e8893a',t:'#d9a35a',g:'#c8693a',h:'#5aa6ff',c:'#86c3ee',f:'#ff7a1a',l:'#3fdc8c',cab:'#ffb84a'}),
 // zónák elsőbbségi sorrendben: [kulcs, x0, y0, x1, y1] (m); ami egyikbe sem esik, az a géptest (h)
 ZONES:F([F(['f',-1.62,-2.3,1.3,2.3]),F(['g',-15.1,2.1,-12.7,4.65]),F(['l',-11.6,1.9,-1.2,4.65]),
  F(['cab',-9.22,-1.5,-6.0,.55]),F(['t',-13.15,.55,-9.36,1.75]),F(['c',-9.3,.55,-5.92,1.75]),F(['d',-15.1,-4.9,-9.33,2.2])]),
 DIM:.3,                 // a nem kiválasztott csoportok fényereje
 CAB_K:.6,               // a kabin (nem fejleszthető) állandó fényereje
 FILL:.09,               // a testfelület halvány kitöltése (a festett kép átlátszatlan részén), kiválasztva ennek kétszerese
 E_REF:90,               // élerősség-skála (Sobel, 0..255-ös fényességen): ennél erősebb él = teljes fény
 E_GAM:.75,              // élgörbe (kisebb = több finom vonal látszik)
 CORE:.35,               // a kiválasztott csoport erős élei ennyire fehérednek (izzó mag)
 WEAR_DARK:'#3a2416',    // a kopás felé sötétedő szín (kiégett, sötét fém)
 WEAR_K:.7,              // 100%-os kopásnál ennyire sötétedik
 WEAR_MARK:50,           // ettől a kopástól (%) hiányzó vágóél / ritkuló láncszem jelölés
 DMG_COL:'#ff4a3a',      // sérülésjel színe
 DMG_STEP:20,            // minden megkezdett 20% sérülés egy jel (legfeljebb DMG_MAX)
 DMG_MAX:5,
 // sérülésjelek helye a géptesten (m) – a sorrend a megjelenés sorrendje
 DMG_AT:F([F([-3.4,-1.1]),F([-11.6,-.6]),F([-7.3,.25]),F([-2.4,.9]),F([-12.9,.2])]),
 // csapok (1–7): [kulcs, csap x, csap y, horgony x, horgony y] (m) – a vezetővonal egy töréssel (függőlegesen, majd ferdén) fut a horgonyig
 PINS:F([F(['d',-14.3,-3.2,-11.6,-3.0]),F(['h',-4.8,-3.95,-4.0,-1.3]),F(['f',.6,-3.1,-.2,-.9]),F(['t',-12.2,3.95,-11.4,1.15]),
  F(['c',-6.45,3.95,-6.5,1.15]),F(['g',-14.3,3.95,-13.9,3.3]),F(['l',-8.9,3.95,-8.9,2.9])]),
 PIN_R:12,PIN_FONT:13,   // a csap sugara és száma (viewBox-egység; 360 egység ≈ a rajz szélessége)
 FLASH_MS:700            // fejlesztés után egyszeri felvillanás (Nyugodt képben nincs)
});
})(typeof window!=='undefined'?window:globalThis);
