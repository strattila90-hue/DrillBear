/* Drill Up – a Tudományos központ (oldalnézet) és az épületek névtáblái: méretek és színek (render/scicenter.js, render/bldsign.js).
   Minden hossz méterben; x az épület bal szélétől (GTDATA.LAB.X), z a talajtól fölfelé. */
(function(W){
'use strict';
const F=Object.freeze;
W.SCCDATA=F({
 TOP:16,PAD_C:'#7b7f84',PAD_HI:'#a4a9ae',
 // főépület: téglafal, kőlábazat, acéloszlopok, párkány
 HALL:F({X:.4,W:12,Z0:.4,Z1:7,BRICK_M:2.2,BRICK_C:'#d9b7a0',PLINTH:.9,PLINTH_C:'#6a6d72',CORN:.5,CORN_C:'#4d535b',CORN_HI:'#d6a24a',POST:F([.4,4.05,11.95]),POST_W:.45,POST_C:'#59606a'}),
 DOOR:F({X:1.1,W:2.6,Z:.4,H:3,C:'#3f6f78',HI:'#7fb7bd',GLASS:'#a9dbe6',AWN:F([.7,3.4,3.75,.9]),AWN_C:'#c98a3c'}),
 ARCH:F({X:F([5.35,8,10.65]),Z:1.55,K:1.12}),
 SCOPE:F({X:8,Z:2.5,R:.42,C:'#57f0a4'}),
 // obszervatórium: hengeres torony, erkély, rézkupola, távcső
 TOWER:F({X:12.9,W:5.4,Z1:8,C:'#b9c3cb',BAND_C:'#c0823a',BANDS:F([1.3,6.9]),RIM:F([.35,.3]),RIM_C:'#4d535b',RAIL:.75,PORT:F([15.6,4.3,1.35]),PORT_C:'#c98a3c',GLASS:'#7fd0e6'}),
 DOME:F({X:15.6,Z:8.3,R:2.75,N:14,C0:F([58,102,98]),C1:F([146,205,188]),SLIT:F([-.62,.12]),SLIT_C:'#131a22',RIB_C:'#d6a24a',SCOPE:F([2.05,3.2,.8,-.15,.75]),SCOPE_C:'#d9b066'}),
 PIPE:F({X:F([12.5,18.55]),W:.2,C:'#c17a3e',HI:'#f0b57c'}),
 // 2. szint: üvegtetős laboremelet és napelemek
 LAB2:F({X:1.1,W:7.2,Z:7.5,H:2.3,ROOF:1.1,C:'#4d5a63',GLASS:'#9fdcea',N:6,SOLAR:F([8.8,3,.95]),SOLAR_C:'#1f4377',SOLAR_HI:'#5f95d8'}),
 // 3. szint: rácsos árboc, rádiótávcső, jelzőfény
 MAST:F({X:10.9,Z:7.5,H:6.6,W0:1.1,W1:.35,C:'#d8dde2',DISH:F([9.8,13.1,1.9]),DISH_C:'#eef2f5',DISH_SH:'#aab4bd',BEACON:'#ff5a3a'}),
 // 0. szint: rendezett telek (alap, téglarakás, állvány, láda)
 PLOT:F({TRENCH:F([.4,12]),WALL:F([.4,12,.9]),SCAF:F([12.9,5.2,4.4]),BRICKS:F([8.6,1.7,1]),CRATE:10.9,BARREL:12.2,POST:F([1.2,7.6,2.4])}),
 LIT:'#ffd98a'
});
// névtáblák a gép fölött, oszlopokon: középpont x (m, a világban), alsó él z, szélesség, a névmező magassága, az oszlopok alja (z), az oszlopok távolsága a középtől (0: egy oszlop)
W.SIGNDATA=F({
 P:F({ws:F([-38.65,10.3,8.4,2.7,7,2.6]),fu:F([-21.6,10.3,8.6,2.7,0,0]),tr:F([20.1,10.3,8.8,2.7,0,3.2]),lab:F([29.4,10.3,8.8,2.7,7,2.6]),lift:F([0,16.3,8.8,2.7,15.7,3.2])}),
 LAMP_H:.75,GO_H:2.1,F1:1.55,F2:1.24,F_GO:1.3, // a szintlámpák sora és a zöld ársáv (m); betűméret egy és két sorban, illetve az ársávban (m)
 /* v8.20: a táblák helye a képen (core/gfx/signlay.js), képernyő-képpontban: EDGE az oldalsó köz, TOP a kép teteje alatti sáv, GAP két tábla köze;
    KEEP: az épület ekkora része látszódjon, HYST: ennyivel kevesebbnél tűnik csak el; FADE_S: az elhalványulás ideje (s); BOT_M: a lejjebb csúszó tábla alja legalább ilyen magasan marad a talaj fölött (m, a gép kéménye fölött);
    GX: a gép közepe az orrától (m) – ütközésnél az ehhez közelebbi tábla marad */
 LAY:F({EDGE:6,TOP:30,GAP:4,KEEP:.5,HYST:.08,FADE_S:.25,BOT_M:9.2,GX:7}),
 TAP:48,                         // a tábla koppintható magassága legalább (px)
 // a műhely és a tartály szintjeinek látványa: napelemek a tetőn [x, z, szélesség, magasság, dőlés, köz], álló tartályok [x, szélesség, magasság]
 WS_SOLAR:F([-39.2,7.4,1.5,1.2,.35,1.75]),FU_TANK:F([F([-23.65,1.05,4.2]),F([-22.5,1.05,3.2])]),
 SS:4,PXM:10,                    // a tábla képe SS-szeres felbontású; PXM: a világ képpont/m-e
 PLATE:F(['#3a3f46','#1c2025']),RIM:'#c9973f',RIM_OK:'#59e07a',TXT:'#f7ecd2',LAMP:'#ffc14d',LAMP_OFF:'#33383f',GO:F(['#3fc665','#1f8a3f']),GO_HI:'#c9ffd6',POST:'#3a3f46',POST_HI:'#7b858e',
 GEN_K:.15,GLOW_S:1.6            // trafó: generátorfogyasztás szintenként; a zöld szegély lüktetési ideje (s)
});
// nagy fejlesztés gomb a játéktér alján (js/bldgo.js): az épületek közepe (x, m), a gép közepe az orrától (m), hatótáv (m), frissítés (s)
W.BGODATA=F({X:F({ws:-35,fu:-19.5,tr:18.5,lab:33,lift:0,rig:56}),MID:9,REACH:9,DEPTH:1.2,PER_S:.2});
})(typeof window!=='undefined'?window:globalThis);
