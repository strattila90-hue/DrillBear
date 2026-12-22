/* Drill Up – v7.30: a gép járás és fúrás közbeni ringása (képpont, Hz). A korábbi 7–8 Hz-es motorremegés helyett lassú, alig látható mozgás.
   A rántások (kemény kőzet, elakadás – js/drillfx.js) külön maradnak; „kevesebb mozgás” beállításnál semmi sem ráz. */
(function(W){
'use strict';
W.SWAYDATA=Object.freeze({
 PX:.5,        // a ringás legnagyobb kitérése (képpont, a két tengely együtt)
 HZ_X:1.8,     // vízszintes ringás frekvenciája
 HZ_Y:1.6,     // függőleges ringás frekvenciája
 PH:1.1        // a két tengely fáziseltolása (rad)
});
})(typeof window!=='undefined'?window:globalThis);
