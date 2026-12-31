/* DrillBear – takarékos képfrissítés, ha a játékos magára hagyja a telefont (v8.46). Szabály: core/gfx/saver.js, bekötés: js/mobfit.js (MOB.due).
   Sorok: [ennyi másodperce nem nyúlt hozzá, legfeljebb ennyi kép másodpercenként]. IDLE: áll a gép; WORK: fúr vagy halad. Meleg telefonnál az idő HOT_K-szorosa számít. */
(function(W){'use strict';const F=Object.freeze;
W.SAVERD=F({IDLE:F([F([40,20]),F([120,6])]),WORK:F([F([45,30]),F([240,15])]),HOT_K:3});
})(typeof window!=='undefined'?window:globalThis);
