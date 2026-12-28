/* data/viewmode.js – v8.10: széles kijelző (laptop, asztali gép, fekvő táblagép). Hosszak CSS képpontban. */
(function(W){
'use strict';
W.VIEWMODE=Object.freeze({
 W_MIN:1000,H_MIN:520,AR_MIN:1.3,  // legalább ekkora, fekvő ablaknál jár a széles elrendezés
 REF_W:1300,REF_H:768,Z0:.8,Z1:2,  // ekkora ablaknál 1-szeres a menüoszlop és a műszerfal; a nagyítás határai
 RAIL:150,DOCK:410,                // a bal menüoszlop és a jobb műszerfal szélessége 1-szeres nagyításnál
 C_W:1000,C_H:640                  // a többi fül tartalma: ekkora helyen 1-szeres
});
})(typeof window!=='undefined'?window:globalThis);
