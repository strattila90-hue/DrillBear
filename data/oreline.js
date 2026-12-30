/* data/oreline.js – az érchez vezető izzó vonal számai (ORLD). Képlet: core/gfx/oreline.js (ORLC), rajz: render/oreline.js (ORLN). Terv: docs/TERV_utvonal.md. */
(function(W){
'use strict';
const F=Object.freeze;
W.ORLD=F({
 TIP_M:2.2,         // a vonal a rajzolt géphely előtt ennyivel kezdődik: a fúrófej csúcsánál (m)
 LOST_M:14,         // ennél messzebb a géptől a terv elavult: az újraszámolásig nem látszik (m)
 MIN_D:.5,          // ennél sekélyebben nincs vonal (m)
 PAD_PX:24,         // a képen kívül ennyivel vágja el (képpont)
 // három réteg: [szélesség (képpont), szín]; az utolsó az izzó szál
 PEN:F([F([15,'rgba(190,24,0,.30)']),F([6,'rgba(255,52,8,.62)']),F([2.2,'rgba(255,206,150,.95)'])]),
 AUTO:1,HAND:.6,    // erősség odafúrás közben, illetve kézi vezetésnél
 DASH:F([46,16]),V_PX:90, // az izzó szál futó fénye odafúrás közben: minta (képpont), sebesség (képpont/s)
 PULSE:.12,PER_S:1.8,     // a szélesség lassú lélegzése: mérték, periódus (s)
 OUT_S:.9,OUT_M:12,       // új célnál a vonal ennyi idő alatt fut ki (s), legalább ennyi méterről
 HOT_S:1.1,HOT_K:1.5,     // az érc elérésekor ennyi ideig izzik fel (s), ennyivel vastagabban
 MAP:F([F([6,'rgba(255,52,8,.35)']),F([2,'#ff5a2a'])])    // ugyanez a térképen
});
if(typeof module!=='undefined'&&module.exports)module.exports=W.ORLD;
})(typeof window!=='undefined'?window:globalThis);
