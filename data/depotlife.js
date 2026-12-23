/* DrillUp – a depó élete: munkások, targonca, kutya útvonalai (tulajdonos: „lebegő emberek, épületen átsétálók, targonca nem tudni hol megy”).
   Méterben, a depó telkén (HDEP: x jobbra-le, y balra-le); a szakaszok tengelyirányúak (a figurák négy átlós irányba tudnak nézni).
   Szabály: a mozdulatlan épületek egyetlen sütött képen vannak, a mozgók e fölé rajzolódnak – ezért az út se épületen ne menjen át,
   se olyan helyen, amit egy előtte álló épület a képen eltakarna. A tests/v732life.js ezt minden útvonalra ellenőrzi.
   Logika: js/depotlife.js (LIFE). */
(function(W){
'use strict';
const F=Object.freeze;
W.LIFEDATA=F({
 WALK_MS:1.25,          // gyaloglás (m/s)
 // munkások: v = várakozás az út két végén (s), p = az út pontjai; oda-vissza járnak
 WALKERS:F([
  F({v:4,p:F([F([6,28.7]),F([15,28.7])])}),               // a Műhely elejét járja végig az üzemanyagtartályig
  F({v:5,p:F([F([21,31.4]),F([21,38.4]),F([22.7,38.4])])}), // az üzemanyagtartály és a hordók között
  F({v:3,p:F([F([35.2,26.6]),F([37.9,26.6])])}),            // a szalag végét és a halmot figyeli
  F({v:5,p:F([F([41.2,16.4]),F([36.2,16.4]),F([36.2,18.8])])}),// az irodától a fúrógép fejéig
  F({v:4,p:F([F([40.4,30]),F([41.6,30]),F([41.6,32.2])])}),// darukezelő a torony lábánál
  F({v:3,p:F([F([32.4,44.2]),F([39.6,44.2])])})           // öntő a formasor előtt
 ]),
 // targonca: az öntecsek útja – az öntöde halmától a raklapokhoz. Egy sor egy szakasz kezdete: x, y, orr iránya, rakott-e, várakozás indulás előtt (s)
 // irány: 0 = +x, 1 = +y, 2 = −x, 3 = −y; a tolatásnál az orr a menetiránnyal szemben áll
 FORK_MS:1.9,
 FORK:F([
  F([27.7,41.5,0,1,2.2]),   // a halomnál felveszi a rakományt, kitolat
  F([25.4,41.5,3,1,.5]),    // fordul
  F([25.4,41.5,2,1,0]),     // végig az udvar alján
  F([10,41.5,3,1,.3]),      // a raklapok felé fordul, odahajt
  F([10,36.4,3,0,2]),       // lerakta, üresen kitolat
  F([10,41.5,0,0,.4])       // vissza az öntödéhez (a kör az első pontnál zárul)
 ]),
 FORK_LOAD:F(['#5e5a56','#46423f','#77726d']),// öntecsek színe
 // kutya: a Műhely előtti udvaron szalad
 DOG:F([5,31.2,15,31.2]),DOG_SP:.07
});
})(typeof window!=='undefined'?window:globalThis);
