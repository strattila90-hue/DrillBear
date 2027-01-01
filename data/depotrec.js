/* data/depotrec.js – v8.67 (tulajdonosi döntés: az ürítés hangja ne kóddal készüljön): a Depó valódi felvételekből vágott hangjai.
   Előállítás: python3 tools/depot2/sound.py; a felvételek forrása és licence (CC0): tools/depot2/hang/FORRAS.md. Lejátszás: audio/depotrec.js (D2R). */
(function(W){
'use strict';
const F=o=>{for(const k in o)if(o[k]&&typeof o[k]==='object')F(o[k]);return Object.freeze(o)};
W.DRECD=F({
 DIR:'assets/snd/dep_',EXT:'.mp3',
 // név: hossz (s), amíg a hang helyet foglal
 ONE:{door:1.6,lock:1,top:1.2,free:1.4,pour:3.1,home:1.2},
 // körbejátszott hangok: [kezdet, vég] a fájlban (s), a ráhagyás nélkül
 LOOP:{hydr:[.12,3.32],rock:[.12,4.12],belt:[.12,4.12]},
 // a kép eseménye: [felvétel, hely, magasság, lejátszási sebesség, hangerő]; hely: L emelő, H garat, R gép, S siló
 EV:{door:['door','R',-2,1,.42],lock:['lock','L',-3,1,.5],top:['top','L',-5,1,.5],free:['free','H',-6,1,.6],pour:['pour','H',-4,1,.95],ret:['top','H',-6,.86,.4],back:['lock','H',-6,.88,.45],home:['home','L',-1,1,.5],gate:['door','S',6.4,1.18,.34]},
 DUMP:['pour',1.12,1.1],// a vagonba zúduló első adag: felvétel, sebesség, hangerő (a dump hangerejéhez képest)
 // folyamatos hang: [felvétel, sebesség, hangerő (a DYDATA.SOUND.G-hez képest), a szűrő felső határa üresen / telve (Hz)]
 MAP:{hydr:['hydr',1,3.4,1400,3200],rock:['rock',1,.8,3200,7000],grain:['rock',1.1,.62,7500,2400],belt:['belt',1,2.1,2600,2600]},
 FADE:.05,SMOOTH:.12// be- és kiúszás, simítás (s)
});
})(typeof window!=='undefined'?window:globalThis);
