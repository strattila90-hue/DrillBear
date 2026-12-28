/* data/lvcol.js – v7.25.1: szintszínek (fúrófej, páncél, lánctalp). CLAUDE.md 2.1 data/: csak adat, befagyasztva.
   Egy tábla a játéknak (Pixi: mul = szorzó a festett képen, add + a = hozzáadott fény) és a Műhely-rajznak (fill = sík kitöltés).
   v8.10 (tulajdonosi döntés): egymásra épülő sor (tools/ladder.py): rozsda, foltok, kazánacél, acél, titán, kerámia, gyémánt, pajzsvezeték, erős pajzsfény, idegen acél; a legfelső szinten különleges anyaghatás (fx).
   fx: 0 nincs, 1 lassú színjátszás (irizáló), 2 vándorló izzó erek (olvadt / kovácsolt fém). */
(function(W){
'use strict';
const F=o=>{for(const k in o)if(o[k]&&typeof o[k]==='object')F(o[k]);return Object.freeze(o)};
W.LVCOL=F({
 // fúrófej (S.u.f) és páncél / géptest (S.u.h), 0..9 – az anyag-sor a js/lvskin.js neveivel egyezik
 MAT:[
  {n:['rozsdatemető','scrapyard rust'],      fill:'#8a4a2a',mul:0xa86440,add:0x000000,a:0,  fx:0},
  {n:['foltozott','patched'],                fill:'#8a7664',mul:0xb4a088,add:0x000000,a:0,  fx:0},
  {n:['szegecselt kazánacél','riveted boiler steel'],fill:'#5c5048',mul:0xa89a90,add:0x000000,a:0,fx:0},
  {n:['acél','steel'],                       fill:'#9aa3ad',mul:0xf0f4f8,add:0x101418,a:.08,fx:0},
  {n:['titán','titanium'],                   fill:'#6c9ad2',mul:0xb0d0ff,add:0x0c2a4c,a:.18,fx:0},
  {n:['volfrámkarbid','tungsten carbide'],   fill:'#4a4e58',mul:0x8890a4,add:0x000000,a:0,  fx:0},
  {n:['gyémánt','diamond'],                  fill:'#b4ccda',mul:0xc4d4de,add:0x7898a8,a:.2,fx:0},
  {n:['nanogyémánt','nanodiamond'],          fill:'#2c6a78',mul:0x7a8c9c,add:0x0c3a46,a:.14,fx:0},
  {n:['szuperkemény anyag','superhard material'],fill:'#22b8d0',mul:0x74909e,add:0x1890a8,a:.2,fx:2},
  {n:['olvadt idegen acél','molten alien steel'],fill:'#ff7a1a',mul:0xffb07a,add:0xff4a08,a:.26,fx:2}],
 // lánctalp-anyag (js/tracks.js TRK.MAT, S.trk.m 0..4)
 TRK:[
  {n:['kopott, rozsdás acél','worn rusty steel'],fill:'#8a5236',mul:0xa86c4c,add:0x000000,a:0,  fx:0},
  {n:['mangánacél','manganese steel'],          fill:'#8fa0b4',mul:0xc8d6ea,add:0x080c14,a:.08,fx:0},
  {n:['gumibetétes kompozit','rubber composite'],fill:'#3c4650',mul:0x707c88,add:0x00180c,a:.1, fx:0},
  {n:['titán-kerámia','titanium ceramic'],      fill:'#d4e2f0',mul:0xf8fcff,add:0x4a6a8a,a:.3, fx:0},
  {n:['Tűzhegy-kovácsolt','Fire Mountain forged'],fill:'#ff5a1a',mul:0x8a5a48,add:0xff3a00,a:.3, fx:2}],
 // különleges hatás: a hozzáadott fény lüktetése (Hz, ±arány) és a színjátszás periódusa (s)
 // v7.25.1: a festett test és a fej hornyainak átfestése a szint színére ('color' keverés erőssége, 0…1)
 RECOL_A:.72,
 FX_HZ:.35,FX_A:.45,IRI_S:9,
 // a Műhely-rajzon a sík kitöltés és a modulszín keverése (0 = tiszta szintszín)
 WS_MOD_K:0,
 // a szomszédos szintek legkisebb színtávolsága (RGB, 0..441) – „érezhető, ne árnyalatnyi” (teszt)
 MIN_DE:40
});
})(typeof window!=='undefined'?window:globalThis);
