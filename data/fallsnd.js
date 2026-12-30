/* data/fallsnd.js – a zuhanás hangjai (audio/fall.js, FSND). SI: s, Hz, m/s. Pittyogás helyett (tulajdonosi kérés): a gép morajlása és tompa, mély ütések. */
(function(W){
'use strict';
const F=Object.freeze;
W.FSNDD=F({
 V0:4,V1:75,          // ettől és eddig erősödik a morajlás (m/s)
 RUM:.75,LP:F([110,420]),HP:45, // a morajlás hangereje, a felső határ lassan és gyorsan, az alsó határ (Hz)
 RAT:.5,RF:F([320,640]),RQ:.8, // a vázon végigfutó zörgés: hangerő, sáv (Hz), jóság
 T_ST:.08,T_G:.18,T_FREE:2, // frissítés, követés; ennyi csend után felszabadul (s)
 // egy ütés: a hordó hangja honnan hova esik (Hz), lecsengés (s), a koppanás sávja (Hz); a hátralévő 3, 2, 1 mp ereje
 HIT:F({F:F([128,54]),T:.13,KF:720,KT:.035,G:F([.3,.24,.19])}),
 // „fék most”: két ütés egymás után és egy rekedt gőzsóhaj
 NOW:F({G:.34,GAP:.17,HISS:.07,HF:F([500,2100]),HT:.35})
});
})(typeof window!=='undefined'?window:globalThis);
