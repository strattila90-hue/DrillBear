/* data/tubes.js – v8.38: a telefonos műszerek a játékkép szélén (TUBD): két összeépített csőműszer (Nyomás–Hő, Raktár–Fej) és a fekvő gázpalack.
   Méretek CSS képpontban. Szabályok: core/gfx/tubes.js, rajz és működés: render/tubes.js, kinézet: ui/screens/tubes.css. */
(function(W){
'use strict';
const F=Object.freeze;
W.TUBD=F({
 W_MAX:720,H_MIN:520,            // ennél keskenyebb, legalább ilyen magas, álló ablakban él; másutt a pult régi órái maradnak
 PAIR:F([F(['pres','temp']),F(['cargo','bit'])]),
 LAB:F({pres:F(['NYOM.','PRES.']),temp:F(['HŐ','TEMP']),cargo:F(['RAKT.','CARGO']),bit:F(['FEJ','BIT']),gas:F(['GÁZ','GAS']),vent:F(['LEENGED','VENT']),press:F(['TÖMÖRÍT','PACK'])}),
 RIM:3,SPINE:3,TICKS:20,SS_MAX:3, // keret, a középső rézléc, osztások száma, legnagyobb képpontsűrűség
 INSET:64,                       // a jelek (nyilak, „?”) ennyivel beljebb állnak meg, hogy ne kerüljenek a csövek alá
 PRESS_S:.9,FRESH_KG:.001,      // a tömörítés gombja ennyi ideig világít; ennél kevesebb friss anyagnál halvány
 EASE:7,EPS:.0008,               // a szint ennyi 1/mp sebességgel követi az értéket; ennél kisebb eltérésnél a helyére ugrik
 // folyadékszínek: [bal szél, fény, jobb szél]; a veszély színe közös
 COL:F({pres:F(['#2d6c9c','#9ad8ff','#2a6592']),temp:F(['#a8361a','#ffa468','#9c3016']),cargo:F(['#a3620f','#ffd07a','#965a0e']),bit:F(['#3c7d3a','#b2f0a4','#357034'])}),
 BAD:F(['#a01408','#ff6a4c','#8c1006']),
 GAS:F([F(['#4d9a4b','#c4f8ba','#3b7d3a']),F(['#a8741c','#ffe39a','#8a5c12']),F(['#a01408','#ff7a5a','#8c1006'])]),
 BOT:F({W:190,H:32,X:33,Y:9,L:98,D:14,SPIN:9}) // a palack mérete; az ablak helye, hossza, magassága; a szelepkerék forgása (rad/s)
});
if(typeof module!=='undefined'&&module.exports)module.exports=W.TUBD;
})(typeof window!=='undefined'?window:globalThis);
