/* data/neon.js – v8.73: a Műhely neonkijelölése (terv: docs/TERV_gep_muhely.md). CLAUDE.md 2.1 data/: csak adat.
   A daru alatt lógó gépen a kiválasztott alkatrész derengő körvonala. Hosszak m-ben a gép hajótest-rendszerében (x előre, y lefelé).
   Kép és a SPR sor: tools/paint/neon.js, neon.py; rajz: render/neon.js (NEON). */
(function(W){
'use strict';
const F=o=>{for(const k in o)if(o[k]&&typeof o[k]==='object')F(o[k]);return Object.freeze(o)};
W.NEOND=F({
 SRC:'assets/skin/neon.webp',PX:64,      // a lap képpontja méterenként
 COL:{d:'#ff9a3c',h:'#6fb4ff',f:'#ff5f6d',t:'#ffd23c',c:'#5fd68a',g:'#c78bff',l:'#3fdcb0'}, // a hét alkatrész színe a képen és a lapon
 PULSE:[.8,.2,3.2],                      // derengés: alap, kilengés, egy lélegzet ideje (s); „kevesebb mozgás” mellett áll
 DIM:.34,                                // kijelöléskor a jelenet többi része ennyivel sötétebb
 IN_S:.35,                               // kiválasztáskor ennyi idő alatt gyullad ki
 UP_S:.9,UP_A:1.6,                       // fejlesztéskor ennyi ideig, ennyiszeres fénnyel izzik fel
 PAD:.42,                                // a fénynek hagyott szél a képek körül (m): a koppintás ezt levonja
 TAP:.5,                                 // ennyivel a rész mellé koppintva is kiválasztja (m)
 // a részek képe a lapon (d0 … d4: a motor öt képe, data/paintbody.js ENG): [lap x, y, szélesség, magasság (képpont), a gépen x, y (m)]
 SPR:{c:[0,1086,271,188,-10.137,-2.123],d0:[215,0,225,197,-13.044,-4.654],d1:[442,0,225,197,-13.044,-4.654],d2:[0,887,225,197,-13.044,-4.654],d3:[227,887,225,197,-13.044,-4.654],d4:[454,887,225,197,-13.044,-4.654],f:[0,0,213,334,-2.221,-2.623],g:[691,668,129,119,-14.585,-0.112],h:[0,336,875,330,-14.877,-2.592],l:[0,668,689,217,-11.929,0.773],t:[669,0,119,127,-14.117,-1.435]}
});
})(typeof window!=='undefined'?window:globalThis);
