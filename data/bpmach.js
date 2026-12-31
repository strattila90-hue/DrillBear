/* DrillBear™ – v8.11: a Műhely „Teljes gép” rajzának számai (render/bpmach.js, ui/screens/blueprint.css). Koordináták: gépi méter, mint a data/workshop.js-ben. */
(function(W){
'use strict';
const F=Object.freeze;
W.BPMDATA=F({
 PPM:60,             // a kép felbontása, képpont/m
 CHECK_S:.5,         // ennyi időnként nézi meg, változott-e a gép (szint, festés, megérkezett anyagkép)
 LINE:F([150,214,255]), // a tervrajz vonalszíne
 INK:F([.05,.2]),    // élerősség (0..1): ennél kezd látszani a vonal, ennél teljes
 FILL:.1,            // a gép belsejének halvány derengése a röntgensávban
 CORE:F([-7,1.6]),SOLID:3, // a géptest egy biztos pontja (a felvételen, m) és a legkisebb számító átlátszatlanság (0..255)
 INTRO_S:1.3,        // megnyitáskor ennyi idő alatt áll össze a rajzból a gép
 BANDS:3,RETRY_MS:1000, // a tervrajz ennyi sávban, külön képkockákban készül; sikertelen sütés után ennyi idővel próbálja újra (v8.52)
 SWEEP_S:7           // a röntgensáv egy köre
});
})(typeof window!=='undefined'?window:globalThis);
