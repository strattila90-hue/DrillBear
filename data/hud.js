/* v7.28 – kezelőfelület-jelzések adatai: tele raktérnél villogó HAZA és Depó gomb (js/desk.js) */
(function(W){
'use strict';
W.HUDDATA=Object.freeze({
 FULL_K:.98,          // a raktér ennyi telítettségtől (töltet / kapacitás) számít telinek
 NAV_DEPOT_I:3,       // a Depó gomb sorszáma az alsó gombsorban (0: Fúrás … 5: Menü)
 AWAY_DEPTH_M:1.5     // e mélység alatt a gép a föld alatt van (a HAZA gomb is villog) – a js/desk.js want() határa
});
})(typeof window!=='undefined'?window:globalThis);
