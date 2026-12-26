/* data/teszt.js – a „Teszt és hibajelentés” ablak korlátai. Terv: docs/TERV_teszt.md */
(function(W){
'use strict';
W.TESZTDATA=Object.freeze({
 MSG_MAX:800,     // a tesztelő üzenete legfeljebb ennyi karakter
 LOG_LINES:40,    // a diagnosztikai napló végéből ennyi sor kerül a jelentésbe
 ERR_LINES:10,    // a legutóbbi hibák közül ennyi
 // a levél szövegének hossza URL-kódolva: a Windows kb. 2000 karakternél hosszabb mailto-hivatkozást nem nyit meg
 MAIL_ENC:Object.freeze({win:1800,desk:8000,phone:24000}),
 DIAG_KEYS:Object.freeze(['play','depot','reopen','gpu','flush','quick']) // a Diagnosztika mérései, fontosság szerint
});
})(typeof window!=='undefined'?window:globalThis);
