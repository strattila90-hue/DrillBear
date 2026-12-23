/* DrillUp – a depó környezete (tulajdonos: „több fa és bokor oda, ahol fű van … ne legyen csupasz, lehet egy autóparkoló is”): az ültetés szabályai és a parkoló.
   Méterben, a telek koordinátáiban (HDEP; a telek 0..56 × 0..46). Semmi nem mozog. Logika és rajz: js/depotgarden.js (GARDEN). */
(function(W){
'use strict';
const F=Object.freeze;
W.GARDENDATA=F({
 AREA:F([-39,-39,94,84]),      // beültetett terület: x0, y0, x1, y1 (a telken túli fű: GDDATA.BG_PAD)
 CELL:6.2,                     // az ültetési rács osztása; egy cellába legfeljebb egy növény kerül
 GROVE:F([.13,.11]),           // a ligetek (sűrűbb foltok) hullámhossza x-ben és y-ban (rad/m)
 TREE_P:.62,BUSH_P:.3,         // egy cella ekkora eséllyel fa, illetve bokor (a ligetekben több fa, a réteken több bokor)
 TREE_H:F([5.2,7.6]),BUSH_H:F([1.1,1.9]),// magasság (m): legkisebb, legnagyobb
 // tiltott sávok: x0, y0, x1, y1, fának / bokornak (m a sáv körül). A fa a mögötte lévő helyeket a magasságáig takarja,
 // ezért a sáv elé (a nagyobb x+y felé) nagyobb távolság kell – ezt a FRONT adja hozzá.
 KEEP:F([
  F([-.5,-.5,56,46]),          // a telek
  F([46,-70,54.4,110]),         // a két vágány
  F([10,44.3,100,45.9]),        // a bekötőút
  F([19,45.9,41,58.6]),           // a parkoló és a bejárója
  F([25,-17,36,0])              // a fúrt járat dombja (BOREDATA)
 ]),
 PAD_T:2.2,PAD_B:1.3,FRONT_T:5,FRONT_B:.6,
 // kézzel ültetett bokrok a telken belüli füves széleken: x, y, magasság
 HAND:F([F([27,1.1,1.1]),F([34.6,1.5,1.2]),F([1,29.6,1.3]),F([.9,32.4,1.6]),F([1,40,1.4]),F([4.4,43.6,1.3]),F([7,43.4,1.5]),F([2.4,44.6,1.2])]),
 // ---- autóparkoló az út túloldalán: aszfalt, felfestett helyek, álló autók ----
 LOT:F([20,48.2,19,9.4]),     // x0, y0, szélesség (x), mélység (y)
 DRIVE:F([21,45.9,3.6]),     // bejáró az úttól a parkolóig: x0, y0, szélesség
 STALL:F([3,52.4,4.9]),        // egy hely szélessége (x), a helyek felső vége (y), hossza (y)
 LANE_W:.14,EDGE_W:.35,
 LOT_C:F(['#55524d','#4a4743','#605d57']),CURB:'#a8a294',LINE:'#d8d2c0',
 CARS:F([F([0,0]),F([1,1]),F([3,2]),F([4,3])]),// hányadik helyen áll, melyik szín
 CAR_L:4,CAR_W:1.8,
 CAR_C:F([F(['#a8352a','#7a231b','#cf5444']),F(['#2f5f8a','#214666','#4a80ae']),F(['#c8a24a','#94742c','#e6c878']),F(['#4a6b45','#344d31','#668a60'])]),// bal oldal, jobb oldal, tető
 GLASS:F(['#9cc0cc','#6d929e']),TYRE:'#1c1b1a',
 PPM:20,                       // a Pixi-rétegben a parkoló egyszer sütött képének léptéke (képpont / m)
 CROWN:F([0,42,192,126]),      // a bokor képe: az iso_props lombos fájának koronája
 TINT:F([0xffffff,0xe2f0d2,0xd2e2c0,0xf2f0cc])// a növények árnyalatai
});
})(typeof window!=='undefined'?window:globalThis);
