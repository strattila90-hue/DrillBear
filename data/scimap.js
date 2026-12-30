/* Drill Up – a felderítő térkép (js/scimap.js) és a Tudományos központ boltjának (js/scishop.js) adatai. Hossz: méter, idő: másodperc, ár: Ft. */
(function(W){
'use strict';
const F=Object.freeze;
W.MAPDATA=F({
 COST:4e5,R_MACH:300,R_SONDE:F([1000,1000,1500,2000]), // felderített sugár: gép és járat; szonda a labor 0–3. szintjén
 F_MAX:600,SCAN_S:1,DRAW_S:.5,DRAG_MS:110,               // legfeljebb ennyi megjegyzett üreg; keresés, rajz (csak változáskor), húzás közbeni újrarajzolás üteme
 SPAN0:900,SPAN_BIG:2400,SPAN:F([200,16000]),ZOOM:1.6,   // a kép szélessége (m): kicsiben, nagyban, határok; gomb-lépés
 TAP_PX:26,TN_MAX:1500,
 C:F({BG:'#0b0f1a',BG0:'rgba(11,15,26,0)',BG2:'#1a2030',GRAIN:'#2c3548',PANEL:'rgba(11,15,26,.86)',TXT:'#dfe8f4',TUN:'#ff5fc4',LUMEN:'#1d4486',PATH:'rgba(255,255,255,.75)',PIN:'#ffe21f',DISC:'#10141f',GND:'#9fe8c0',SONDE:'#ffffff',OIL:'#ffbe50',GAS:'#96f5ff',ME:'#ffffff',GLOW:'rgba(255,214,150,.42)',GLOW0:'rgba(255,170,60,0)'}),
 /* v8.27: a szkenner képe (a tulajdonos videója szerint). A pontok színe a géptől távolodva (a képátló TINT_R részéig); a kőzetpontok ereje; a járat fél szélessége (px: kicsi, nagy);
    háttérszemcsék; szaggatások; sugárnyalábok: szám (nagy, kicsi), sugár nyalábonként, nyílás (rad), váltás (s), fajták: [szög tól, ig, hossz tól, ig (a gép jelének sugarában), szín]; a sárga körök ideje; élőkép üteme (s) */
 TINT:F([F([0,'#ff4fc0']),F([.2,'#ff6fcb']),F([.36,'#e9e6ee']),F([.55,'#a9e8c0']),F([.8,'#3fe07c'])]),TINT_R:.62,CLOUD_A:.62,TUN_PX:F([4,7.5]),GRAIN_N:900,
 DASH_PATH:F([4,4]),DASH_BAND:F([7,5]),DASH_PIN:F([5,5]),RING_PER:2.4,LIVE_S:.066,
 BEAM:F({N:7,N0:5,RAYS:5,FAN:.13,PER:1.5,KIND:F([F([.3,.6,8,11,'#4cf08a']),F([1.2,1.9,3.2,4.4,'#ff5fc4']),F([.7,1.1,5,7,'#e6e3ea']),F([1.3,1.8,3,4,'#ff5fc4'])])}),
 CELL_PX:F([1.3,1.7]),NOISE_PX:62,LINES:5,SHARP:5,DUST:.03,STRETCH:F([1.6,3.2,1,2.2]),   // pontrács (px: kicsi, nagy), a rajzolat mérete, vonalak sűrűsége, élessége, szórt pontok, rétegenkénti lapultság
 EDGE_A:F([.3,.5,1]),EDGE_R:F([1,.92,.82]),RING_MAX:900,CULL:1.7,SITE_N:700,DASH:F([2.4,2.6]),
 CAVE:F({art:'#ffb27a',fun:'#8cffd7',lake:'#5ab4ff',cry:'#e196ff',ali:'#d5e0e8',nuk:'#ffc04a',sak:'#ffd98a',hell:'#ff5a2a'}),
 OBJ_PX:F([6,8.5])                                        // egy jel fél mérete (px): kicsiben, nagyban
});
W.SHOPDATA=F({OPEN_MS:45000});
})(typeof window!=='undefined'?window:globalThis);
