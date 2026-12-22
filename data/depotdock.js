/* DrillUp v7.31 – a depó új elemeinek adatai (Straszi): a gép kirakodáskor rátolat az ürítő színre, és a garatba üríti a rakományt;
   ürítő szín -> adagolószalag -> a meglévő garat és törő -> főszalag -> daru -> vonat. Mellette látványként vas-öntöde:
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
 SHED:F([.4,31,4.2,8,4.6]),          // ürítő szín: x, y, mélység (x), szélesség (y), magasság; a +x oldala nyitott (ide tolat a gép)
 BUNKER:F([1.1,32.4,2.8,5.2,1.6]),   // a szín alatti garat: x, y, dx, dy, peremmagasság
 FEED:F([2.2,29.1,16.6,.9,1.5,23.4,3.1]),// adagolószalag: x0, y (a szín és a műhely között), x1 (itt fordul), szélesség, magasság; a második ág x1-nél y=…-ig emelkedik z-ig
 FEED_N:18,         // ércrögök a szalagon
 POUR_N:14,         // ércrögök az ürítéskor (a gép hátulja és a garat között)
 // ---- vas-öntöde (js/hd2dfoundry.js) ----
 FDRY:F([31,34,8,7,5.2]),            // csarnok (a telek üres, alsó részén, a placc és a vágány között): x, y, dx, dy, falmagasság
 STACK:F([32.3,35.2,1.2,11]),      // kémény: x, y, oldal, magasság
 FURN:F([41.3,35.4,1.25,4.2]),       // kemence (álló henger): x, y, sugár, magasság; a csapolócsőr a +x oldalon, az üst alatta vár
 MOLD0:F([42.2,36.9]),MOLD_D:F([1.5,.9,.5]),MOLD_STEP:1.05,// első forma (x, y), forma mérete (dx, dy, dz), osztás y-ban
 GANTRY:F([40.8,45.2,34.6,43.4,5]),// futódaru: két sín x-e, y-tartomány, magasság
 LADLE:F([.55,.75,2.6]),             // üst: sugár, magasság, függési magasság (alja)
 FOCUS_UNL:F([9,33]),// kirakodáskor a kamera ide közelít (a gép és az ürítő szín)
 CYCLE_S:16,        // egy öntési ciklus
 PH:F([.40,.52,.60,.88]),// a ciklus határai: hevítés -> csapolás -> az üst a formák fölé -> öntés -> vissza
 MOLDS:6,POUR_PER:2,// formák száma, ciklusonként ennyit önt
 COOL_S:48,         // ennyi alatt hűl ki egy öntecs (izzó sárga -> vörös -> szürke vas)
 SPARKS:18,         // szikrák a csapolásnál és az öntésnél
 HOT:F(['#fff2b0','#ffc040','#ff7a20','#c43c14','#7a2c18','#5e5a56']),// izzás: fehérsárga … vörös … kihűlt vas
 BRICK:F(['#8e4028','#62281a','#b45a38']),ROOF:F(['#4a4e56','#33363c','#5e636c']),SOOT:'rgba(20,16,14,.35)',
 FIRE:'#ff8a2a',MOLTEN:'#ffb43a',SPARK:'#ffd070',CHAIN:'#2a2c30'
});
})(typeof window!=='undefined'?window:globalThis);
