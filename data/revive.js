/* data/revive.js – v8.67: visszatérés a háttérből (js/revive.js REV). Idők ezredmásodpercben. */
(function(W){'use strict';
W.REVD=Object.freeze({
 FRAMES:8,      // ennyi képkocka biztosan kirajzolódik visszatérés után (nyugalmi és takarékos módban is)
 LATE_MS:350,   // ha eddig a böngésző nem kért képkockát, a játék maga rajzol
 STEP_MS:120,   // … ilyen sűrűn próbálkozva
 GIVE_MS:6000,  // … legfeljebb eddig
 LOG_MS:1500,   // az eredmény ennyi idő múlva kerül a naplóba
 LONG_MS:60000  // ennél hosszabb távollét után a vászon új lapot kap (a telefon közben eldobhatta a régit)
});
})(typeof window!=='undefined'?window:globalThis);
