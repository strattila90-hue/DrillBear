/* DrillBear – üzemanyagjelző és hatótáv (v7.77): küszöbök. Képlet: core/physics/range.js, bekötés: js/range.js, kinézet: ui/screens/fuel.css. */
(function(W){'use strict';
W.RANGEDATA=Object.freeze({
 LOW:.15,       // a tartály ekkora részénél vált pirosra a jelző, és szól a sáv
 CRIT:.05,      // másodszor ennél szól
 NOTE_S:8,      // eddig látszik a figyelmeztető sáv, valós mp
 AUTO_H:100,    // üzemi töltet, motoróra: eddig tölt az automata tankolás és a gyorsszerviz, és ehhez mérnek a jelzők (v8.19)
 EMPTY_KG:1e-6, // ez alatt üres a tartály, kg
 MAX_M:12742000, // a kiírható legnagyobb hatótáv, m: a Föld átmérője; ezen túl ∞
 LD0:.55,LDR:.45,LDC:.1,RMAX:1.3,LDS:.9,SPDK:.35,RPM0:.8,RPMK:.12,F0:.4,F1:.6}); // a motor terhelése fúráskor (js/power.js ENG.work állandósult értéke)
})(typeof window!=='undefined'?window:globalThis);
