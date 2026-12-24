/* DrillUp – v7.15: a világhoz rögzített, előre sütött darabok (js/wchunk.js) állandói. v7.18: kapacitás a látható darabszámhoz, C-készlet. */
(function(W){
'use strict';
W.WCHDATA=Object.freeze({
 SZ:512,          // egy darab oldala (világpuffer-képpont)
 MAX_A:14,        // A-készlet (rétegzettség, kőtömbök): legalább ennyi darab fér el (1 darab = SZ² × 4 bájt ≈ 1 MB); v7.18: a látható darabszámhoz nő, lásd MEM_CH
 MAX_B:14,        // B-készlet (párkány, zsebek, beágyazott részletek, járatok)
 MAX_C:14,        // v7.18: C-készlet (csak a járatok, a felszín közelében, ahol az A/B nem fut)
 MEM_CH:64,       // v7.18: az egyszerre használt készletek darabjainak összesített felső korlátja (≈ 64 MB). Natív felbontáson (DPR 3,25,
                  // 1281×2408-as puffer) egy készletnek 24 látható darab kell; a régi fix 14-es korlát mellett a látható darabok egymást
                  // ürítették ki (mérve: álló gépnél ~100 sütés/s) – ez volt a v7.17-es telefonos összeomlás oka. Ha a látható rész így sem
                  // fér el, a készlet abban a képkockában nem süt (közvetlen rajz), nem pörög.
 POOL_MAX:4,      // v7.18: ennyi szabad darab-vászon marad tartalékban; a többi felszabadul (0×0)
 STABLE:6,        // ennyi azonos léptékű képkocka után kezd sütni (nagyítás-animáció alatt a közvetlen rajz fut)
 BUILD_MS:4,      // képkockánkénti közös sütési keret (ms, a készletekre), ha látható darab hiányzik (legalább egy mindig elkészül); előre sütés csak sütés nélküli képkockában, egy darab
 FAST_PX:3,       // zuhanás / emelkedés: képkockánként ennyi világpuffer-képponttól az előre sütés a mozgás irányába nyúlik (oldalra és visszafelé nem)
 AHEAD_PX:768,    // ... ekkora sávban
 WARM_PX:3000,    // emelkedéskor a felszíni határ (SURF_PX) előtt ennyi CSS-képponttal kezdődik a C-készlet sütése, képkockánként egy darab – a felszínre érés nem akad
 MARGIN:256,      // az előre sütött sáv szélessége (világpuffer-képpont)
 SURF_PX:-240,    // A/B csak ha a felszín ennyivel a kép teteje fölött van (CSS-képpont) – a felszíni rajz sorrendje változatlan; fölötte a C-készlet (csak járatok)
 TUN_PAD:80,      // egy járatszakasz változásakor ekkora ráhagyással (CSS-képpont) sül újra a környező darab (fal, homlokfal, törmelék)
 MOVE_PX:1,       // v7.48: a járatvég / a vágási pont ennél kisebb elmozdulása (világpuffer-képpont) még nem süt újra – a gép takarja, a következő lépés pótolja
 RE_MS:200,       // v7.49: fúrás közben a megváltozott látható darab legfeljebb ennyi időnként sül újra (addig az előző képe marad, nem hiányzik) ...
 RE_PX:110,       // ... vagy ha a járat ennél többet változott rajta (világpuffer-képpont). v7.50: 24-ről – gyors fúrásnál szinte minden képkocka sütött; a frissen fúrt járatvéget a gép teste takarja
 RE_N:1,          // képkockánként legfeljebb ennyi megváltozott darab sül újra (v7.50: 2-ről)
 ORE_M:8,         // kitermelt ásványnál a gép ekkora környezetében sülnek újra a darabok (nem az egész készlet), m
 TILT_KEEP:2,     // v7.49: a homály kis képe ennyi további képkockában újra felhasználva, a kamera elmozdulásával eltolva (a kőzet a világhoz rögzített) ...
 TILT_SHIFT:.05,  // ... ha az elmozdulás a képmagasság ekkora hányadánál kisebb
 TILT_STILL:30,   // álló kameránál, változatlan daraboknál ennyi képkockáig
 LASTN:4,         // a legutóbbi ennyi járatszakaszt képkockánként összeveti (a fúrás a végét nyújtja)
 SHIFT_N:8,       // v7.18: a járatlista elejéről (3000-es korlát, S.tn.shift) képkockánként legfeljebb ennyi lekerült szakaszt követ célzottan; több esetén a járatkészletek kiürülnek
 SCAN_MS:2000,    // ennyi időnként a teljes járatlista ellenőrzőösszege és az öregedés (TNL.fade) lépcsője
 FADE_Q:32        // az öregedő járat átlátszóságának lépcsői (újrasütés csak lépcsőváltáskor)
});
})(typeof window!=='undefined'?window:globalThis);
