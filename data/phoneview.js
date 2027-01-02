/* data/phoneview.js – v8.77: telefonos nézet, ha a böngésző gépnek mondja magát („Asztali webhely”; js/phoneview.js PHV, szabályok core/gfx/phoneview.js). Hosszak CSS képpontban. */
(function(W){'use strict';
W.PHVD=Object.freeze({
 PHONE_W:600, // ennél keskenyebb rövid oldalú kijelző telefon (az Android is itt húzza meg a táblagép határát)
 IW_MIN:720,  // ekkora laptól már nem jár a telefonos elrendezés (data/tubes.js W_MAX)
 K_MIN:1.05,  // ennyiszer szélesebb a lap a kijelzőnél: a böngésző gépes módban van
 SC_MAX:.95,  // ez alatti nézetkicsinyítés már a gépes módé
 LIE:.8,      // a kicsinyítésből számolt szélesség ennél kisebb hányada a kijelzőének: a kijelző mérete nem igaz
 K_MAX:6,     // a keret nagyításának felső határa
 TOL:.05      // ekkora eltérésnél nem jutott be a nagyítás a keretbe (régi böngésző)
});
})(typeof window!=='undefined'?window:globalThis);
