/* Drill Up – a felderítő térkép (js/scimap.js) és a Tudományos központ boltjának (js/scishop.js) adatai. Hossz: méter, idő: másodperc, ár: Ft. */
(function(W){
'use strict';
const F=Object.freeze;
W.MAPDATA=F({
 COST:1.5e6,R_MACH:300,R_SONDE:F([1000,1000,1500,2000]), // felderített sugár: gép és járat; szonda a labor 0–3. szintjén
 F_MAX:600,SCAN_S:1,DRAW_S:.5,DRAG_MS:110,               // legfeljebb ennyi megjegyzett üreg; keresés, rajz (csak változáskor), húzás közbeni újrarajzolás üteme
 SPAN0:900,SPAN_BIG:2400,SPAN:F([200,16000]),ZOOM:1.6,   // a kép szélessége (m): kicsiben, nagyban, határok; gomb-lépés
 TAP_PX:26,TN_MAX:1500,
 C:F({BG:'#04060d',BG0:'rgba(4,6,13,0)',PANEL:'rgba(4,6,13,.86)',TXT:'#bfe9ff',TUN:'#ffdc8c',TUN2:'#ffc070',GND:'#9fe8c0',SONDE:'#ffffff',OIL:'#ffbe50',GAS:'#96f5ff',ME:'#ffffff',GLOW:'rgba(255,226,170,.7)',GLOW0:'rgba(255,170,60,0)'}),
 RAMP:F([F([70,225,255]),F([190,110,255]),F([255,110,60])]),RAMP_N:48,   // a pontfelhő színe a képen fentről lefelé
 CELL_PX:F([1.3,1.7]),NOISE_PX:62,LINES:5,SHARP:5,DUST:.03,STRETCH:F([1.6,3.2,1,2.2]),   // pontrács (px: kicsi, nagy), a rajzolat mérete, vonalak sűrűsége, élessége, szórt pontok, rétegenkénti lapultság
 EDGE_A:F([.3,.5,1]),EDGE_R:F([1,.92,.82]),RING_MAX:900,CULL:1.7,SITE_N:700,DASH:F([2.4,2.6]),
 CAVE:F({art:'#ffb27a',fun:'#8cffd7',lake:'#5ab4ff',cry:'#e196ff',ali:'#d5e0e8',nuk:'#ffc04a',sak:'#ffd98a',hell:'#ff5a2a'}),
 OBJ_PX:F([6,8.5])                                        // egy jel fél mérete (px): kicsiben, nagyban
});
W.SHOPDATA=F({OPEN_MS:45000});
})(typeof window!=='undefined'?window:globalThis);
