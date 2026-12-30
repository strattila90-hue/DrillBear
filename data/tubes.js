/* data/tubes.js – v8.38: a telefonos műszerek a játékkép szélén (TUBD): két összeépített csőműszer (Nyomás–Hő, Raktár–Fej).
   Méretek CSS képpontban. Szabályok: core/gfx/tubes.js, rajz és működés: render/tubes.js, kinézet: ui/screens/tubes.css. */
(function(W){
'use strict';
const F=Object.freeze;
W.TUBD=F({
 W_MAX:720,H_MIN:520,            // ennél keskenyebb, legalább ilyen magas, álló ablakban él; másutt a pult régi órái maradnak
 PAIR:F([F(['pres','temp']),F(['cargo','bit'])]),
 LAB:F({pres:F(['NYOM.','PRES.']),temp:F(['HŐ','TEMP']),cargo:F(['RAKT.','CARGO']),bit:F(['FEJ','BIT']),vent:F(['LEENGED','VENT']),press:F(['TÖMÖRÍT','PACK'])}),
 RIM:3,SPINE:3,TICKS:20,SS_MAX:3, // keret, a középső rézléc, osztások száma, legnagyobb képpontsűrűség
 INSET:64,                       // a jelek (nyilak, „?”) ennyivel beljebb állnak meg, hogy ne kerüljenek a csövek alá
 // v8.41: a képen kívüli célok sora (render/edgeline.js): sorköz, a HAZA gomb fölött ennyivel, gomb nélkül a kép aljától, szélső ráhagyás, a nyíl helye, két rész közti hézag (px); ennyi ideig számít élőnek (ms)
 LINE:F({H:21,UP:12,BOT:40,SIDE:6,ARROW:16,GAP:12,KEEP:300,FONT:'600 13px "IBM Plex Sans",sans-serif'}),
 PRESS_S:.9,FRESH_KG:.001,      // a tömörítés gombja ennyi ideig világít; ennél kevesebb friss anyagnál halvány
 EASE:7,EPS:.0008,               // a szint ennyi 1/mp sebességgel követi az értéket; ennél kisebb eltérésnél a helyére ugrik
 // folyadékszínek: [bal szél, fény, jobb szél]; a veszély színe közös
 COL:F({pres:F(['#2d6c9c','#9ad8ff','#2a6592']),temp:F(['#a8361a','#ffa468','#9c3016']),cargo:F(['#a3620f','#ffd07a','#965a0e']),bit:F(['#3c7d3a','#b2f0a4','#357034'])}),
 BAD:F(['#a01408','#ff6a4c','#8c1006']),
});
if(typeof module!=='undefined'&&module.exports)module.exports=W.TUBD;
})(typeof window!=='undefined'?window:globalThis);
