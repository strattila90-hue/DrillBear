/* data/contract.js – a megbízás határideje és kötbére (CTR). Projektnap = a telefon órájának 24 órája. Idő s, pénz Ft. */
(function(W){
'use strict';
W.CTRDATA=Object.freeze({
 DAY_S:86400,
 AWAY_S:172800,   // egy kihagyásból legfeljebb ennyi számít (48 óra)
 DEADLINE_D:749,  // a Föld középpontjáig: tools/playbot.js mérése 288 óra tiszta játék; napi 2 × 15 perccel 576 nap, 1,3-szoros tartalékkal 749
 K0:.2,KD:.05,KMAX:.6, // a kötbér a napi bevétel hányadában: első nap, naponta ennyivel nő, legfeljebb
 AVG_D:7,         // a napi bevétel ennyi projektnap átlaga
 SOON_D:3         // ennyi naptól jelzi a sor a közeli határidőt
});
})(typeof window!=='undefined'?window:globalThis);
