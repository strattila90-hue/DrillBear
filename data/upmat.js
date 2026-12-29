/* data/upmat.js – v8.18: a gép fejlesztéséhez alapanyag is kell (UPMAT). Terv: docs/TERV_fejlesztes.md. Szabály: core/game/upmat.js (UMTC).
   Tulajdonosi döntés: az anyag kötelező, pénzzel nem váltható ki, a játékmenet nem lehet hosszabb. A kazán (b) és a lánctalp tisztán pénzért van.
   MAT: a szint sorszáma szerint (0 = kezdő) [ásvány, alapmennyiség kg]; mind elérhető az eggyel gyengébb páncéllal (tests/v818.js).
   K: a modul szorzója. AHEAD: a polc a legfejlettebb alkatrész szintje + ennyi szintig gyűjt.
   FIX: a fúrófej javításának és a tartalék fejnek az alapára szintenként, Ft – a fejlesztés árától független. */
(function(W){
'use strict';
const F=Object.freeze;
W.UPMAT=F({
 MAT:F([null,null,F(['Vasérc',120]),F(['Vasérc',350]),F(['Rézérc',100]),F(['Wolfram',50]),F(['Kobalt',2000]),F(['Gyémánt',10]),F(['Davemaoit',9000]),F(['Ozmium',800])]),
 K:F({d:1.4,h:1,t:.6,c:1,f:.8,g:.8}),
 AHEAD:2,
 FIX:F([0,5e4,1.5e5,3e5,4e5,9e6,2e8,6e9,3e11,6e12])
});
})(typeof window!=='undefined'?window:globalThis);
