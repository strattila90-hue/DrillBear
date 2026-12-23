/* DrillUp v7.31 – a depó új elemeinek adatai (tulajdonos): a gép kirakodáskor tolatva a Műhelyhez (a fő épülethez) áll, és a garatba üríti a rakományt;
   a Műhely ürítőkapuja és garatja -> a meglévő garat és törő -> főszalag -> daru -> vonat. Mellette látványként vas-öntöde:
   kemence (a vasércet felhevíti), csapolás az üstbe, az üst a formák fölé megy, önt, az öntecsek lassan kihűlnek.
   Hosszak méterben a depó telkén (HDEP: x jobbra-le, y balra-le, z fel), idők másodpercben. Csak látvány, nincs hatása a játékmenetre. */
(function(W){
'use strict';
const F=Object.freeze;
W.DOCKDATA=F({
 // ---- a gép mozgása (js/depotdock.js: DOCK) ----
 REST_DX:4.2,       // a gép pihenőhelye ennyivel a dokkhely (HDEP.MACH) előtt (+x); kirakodáskor ennyit tolat
 MOVE_S:3.2,        // a tolatás és a visszaállás ideje (sima gyorsulás és lassulás)
 DOOR_S:.8,         // a hátsó ürítőajtó nyitása / zárása
 DUMP_MIN_S:2.2,    // legalább ennyi ideig ürít (rövid kirakodásnál is látszódjon)
 DT_MAX:.1,         // egy lépés leghosszabb ideje (háttérből visszatérve se ugorjon)
 // ---- elrendezés (m) ----
 WGATE:F([1,5,4.4]),  // a Műhely ürítőkapuja a jobb falon (x = WS[0]+WS[2]): y-tól, y-ig (a műhely sarkától, mint a HDEP.GATE), magasság
 PIT:F([2.2,.5,1.4]), // a kapu mögötti garat: mélység (−x a faltól), perem a kapufélfáktól (y), a gödör látható mélysége
 CANOPY:1.6,          // a kapu fölötti előtető kinyúlása (+x)
 GATE_S:1.2,          // a redőnykapu felhúzása / leengedése
 POUR_N:14,         // ércrögök az ürítéskor (a gép hátulja és a garat között)
 // ---- vas-öntöde (js/hd2dfoundry.js) ----
 FDRY:F([31,34,8,7,5.2]),            // csarnok (a telek üres, alsó részén, a placc és a vágány között): x, y, dx, dy, falmagasság
 STACK:F([32.3,35.2,1.2,11]),      // kémény: x, y, oldal, magasság
 MOLD0:F([32.2,42]),MOLD_D:F([.9,1.4,.5]),MOLD_STEP:1.2,// v7.31 csapolás: a formasor a csarnok előtt, x mentén: első forma (x, y), mérete (dx, dy, dz), osztás x-ben
 GANTRY:F([41.45,43.85,31.6,40.6,5]),// futódaru a formasor fölött, x mentén: két sín y-ja, x-tartomány, magasság
 PARK_X:40,         // a futódaru üstjének helye két öntés között (az olvasztó csatornája felől veszi át a fémet)
 LADLE:F([.55,.75,2.6]),             // üst: sugár, magasság, függési magasság (alja)
 FOCUS_UNL:F([22,17]),// kirakodáskor a kamera ide közelít (a gép és a Műhely ürítőkapuja)
 CYCLE_S:24,        // egy öntési ciklus = a csapolás ciklusa (TAPDATA.PH_S összege; a teszt ellenőrzi)
 PH:F([.5625,.62,.70,.92]),// a ciklus határai: csapolás (nyitás, folyás, zárás) -> az üst megtelik -> a formák fölé -> öntés -> vissza
 MOLDS:6,POUR_PER:2,// formák száma, ciklusonként ennyit önt
 COOL_S:48,         // ennyi alatt hűl ki egy öntecs (izzó sárga -> vörös -> szürke vas)
 SPARKS:18,         // szikrák a csapolásnál és az öntésnél
 HOT:F(['#fff2b0','#ffc040','#ff7a20','#c43c14','#7a2c18','#5e5a56']),// izzás: fehérsárga … vörös … kihűlt vas
 BRICK:F(['#8e4028','#62281a','#b45a38']),ROOF:F(['#4a4e56','#33363c','#5e636c']),SOOT:'rgba(20,16,14,.35)',
 FIRE:'#ff8a2a',MOLTEN:'#ffb43a',SPARK:'#ffd070',CHAIN:'#2a2c30'
});
})(typeof window!=='undefined'?window:globalThis);
