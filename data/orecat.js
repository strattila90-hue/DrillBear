/* data/orecat.js – a nyersanyag-kereső számai (ORCD). Terv: docs/TERV_nyersanyag.md. Szabály: core/game/orecat.js (ORCC). SI.
   Az ércek és a mennyiségek a data/upmat.js-ből (UPMAT) jönnek, másolatuk itt nincs. */
(function(W){
'use strict';
const F=Object.freeze;
W.ORCD=F({
 V_MIN:.1,          // ennél lassabbnak vett fúrás nincs az útidő becslésében (m/s)
 N:16,              // egy úton összesen ennyi mintavételi pont; rétegenként legalább egy
 WEAR_MAX:97,       // az út végén legfeljebb ennyire kopott lehet a fej (%)
 FUEL_K:1.15,       // az üzemanyag tartaléka az úthoz
 LOW_K:.1,          // a mélyben legalább az üzemi töltet ekkora részével (vagy az úthoz elegendővel) indul
 LAY_K:1.05,        // a rétegben ennyivel hosszabb fúrás, hogy a végén biztosan elég legyen
 LAY_MIN:1,         // de legalább ennyi (m)
 PAD_M:3,           // ennyivel a réteg határán belül (m)
 FIT:1.45,          // a gép és a telér ennyiszeres kerettel fér a térképre
 LOW_PX:300,LOW_UP:.12, // ennél alacsonyabb térképen (képpont) a magasság ekkora része marad alul a gomboknak
 TICK_S:1,          // nyitott keresőnél ennyi időnként frissülnek a feliratok (s)
 LOW_H:700, // ennél alacsonyabb (px) kijelzőn a célsáv a felszínen is fölül áll
 BAR_S:.5,BAR_PLAN_S:2, // a célsáv frissítése, illetve az útvonal újraszámolása (s)
 TIP_PX:10, // a rávezetés buborékának köze az elemhez, a kép széléhez (képpont)
 GUIDE:F({ws:4,cat:8,go:16,home:32,bay:64}) // a rávezetés látott lépései az S.sth bitjein (1 és 2: js/steer.js); bay: a műhelyállás (js/shopbay.js)
});
})(typeof window!=='undefined'?window:globalThis);
