/* data/gpuheal.js – v8.76: a videokártya által eldobott képek helyreállítása (js/gpuheal.js GHEAL, szabályok core/engine/gpuheal.js). Idők ezredmásodpercben. */
(function(W){'use strict';
W.GHD=Object.freeze({
 KEY:'du_gh',      // a visszatérés adatai (sessionStorage: csak a futó appé, bezáráskor elmúlik)
 MIN:3,            // ennyi vászon vész el egyszerre: a videokártya memóriája ürült ki (egyetlen vászon hibája nem az)
 BURST_MS:2000,    // … ennyi időn belül
 SETTLE_MS:300,    // ennyit vár az újratöltés előtt, hogy a videokártya magához térjen
 HOLD_MS:1000,     // ha az újratöltés most ártana (mérés, félbehagyott szöveg), ilyen sűrűn nézi újra
 CALM_MS:60000,    // ennyi hibátlan futás (vagy egy háttérbe tétel) után a számláló nulláról indul
 MAX:3,            // ennyi, egymást gyorsan követő helyreállítás után már kérdez
 LOW_AT:2,         // ennyi gyors ismétlődésnél a játék kisebb felbontással indul (kevesebb memória)
 BACK_MS:120000,   // ennél régebbi visszatérési adat már nem érvényes: a főmenü jön
 RETRY_MS:3000,RETRY_N:50,// a helyreállítás után letiltott WebGL újrapróbálása (a böngésző legfeljebb 2 percig tiltja)
 WAIT_MIN_MS:500,WAIT_MAX_MS:7000,SURF_M:1.5,// visszatéréskor eddig marad az indítóképernyő, míg a képek elkészülnek
 // szonda azokra a készülékekre, amelyek nem jelzik a vesztést: ekkora, egyszínű vászon (128×128 alatt a böngésző nem tenné a videokártyára)
 PX:256,COL:Object.freeze([184,112,56,255]),TOL:24,PLANT_MS:4000,
 LOOK_MS:Object.freeze([250,2500])// visszatérés után ekkor olvassa vissza
});
})(typeof window!=='undefined'?window:globalThis);
