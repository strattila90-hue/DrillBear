/* DrillUp Core Quest – a Tudás fül felfedezési naplójának adatai (v6.15 C).
   Fajták (kind): a bejegyzés színe, ikonja és a fejléc gyűrűje. A szűrő-kategóriák (scientific / mythic / relic) változatlanok,
   a fajta csak a megjelenést és a statisztikát finomítja. A színek sötét háttéren erős kontrasztúak (WCAG AA fölött a #1d1611-en). */
(function(W){
'use strict';
const K=(c,ic,n)=>Object.freeze({c,ic,n});
W.KNOW=Object.freeze({
 ORDER:Object.freeze(['zone','sci','myth','cave','relic']),
 KINDS:Object.freeze({
  zone:K('#2ee59d','{i:globe}','Mérföldkő'),
  sci:K('#22d3ee','{i:micro}','Tudományos'),
  myth:K('#ffb627','{i:book}','Legenda & irodalom'),
  cave:K('#6f9bff','{i:bat}','Barlang'),
  relic:K('#ff6b2c','{i:film}','Relikvia')}),
 SCROLL_PX:10,     // ennél nagyobb ujjmozgás (px) után a koppintás görgetésnek számít: nem nyit bejegyzést
 SCROLL_MS:120,    // ha az érintés előtt ennyin (ms) belül görgetés volt (lendület megállítása), nem nyílik bejegyzés
 RING_R:15,        // a haladásgyűrű sugara (SVG egység, 40×40-es dobozban)
 RING_W:5,         // a gyűrű vastagsága
 EARTH_R:46,       // a Föld-metszet sugara (100×100-as dobozban)
 DOT_R:2.8,        // a felfedezés-pötty sugara
 FAN:Object.freeze([-165,-15]),// a pöttyök szögtartománya (fok, felül), hogy ne takarják egymást
 LADDER_W:200      // a kártya réteg-metszetének szélessége (SVG egység)
});
})(typeof window!=='undefined'?window:globalThis);
