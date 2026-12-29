/* data/doom.js – a gép pusztulásának jelenete (js/doom.js). Idő s, távolság m; gépi rendszer: x a hossztengely (az orr +, a far −), y lefelé. */
(function(W){
'use strict';
const F=Object.freeze;
W.DOOMDATA=F({
 // --- menetrend: a robbanás előtt a jelenet kezdetétől, utána a villanástól számítva ---
 PRE_S:4,             // égés, gyűrődés, menekülés (= WRECK.NK_PRE_S)
 TAKE_S:.9,           // ettől a jelenet rajzolja a gépet (gyűrődve), nem a játék
 SOUND_S:1.35,        // a villanás után ennyivel ér ide a hang
 FALL_S:2,            // az omlás kezdete
 HUD_S:10.4,END_S:14, // felirat és a jelenet vége (a kezdettől)
 OPEN_S:1.2,          // az újrakezdés után ennyivel nyílik a „Mi történt?” ablak
 CAM_Z:.72,CAM_UP:.17, // a kamera távolítása és felfelé nézése a képmagasság arányában
 // --- villanás ---
 RISE_S:.05,HOLD_S:.35,FADE_S:.7, // felfutás, teljes fehér, lecsengés a hang után
 SIL_A:.93,LOW_K:.22, // a fehér ereje a sziluett alatt; „kevesebb mozgás” mellett a szorzó
 // --- a géptest ---
 X0:-14,X1:1,HALF:2,  // a festett kép kerete
 TAIL:-13.72,         // a gép fara
 N:48,                // szeletek
 PPM:34,              // a sütött roncs képpont/m
 KEEP:8,              // ennyi megmaradó roncs képe marad a tárban (a sírkövek listája is legfeljebb 8, js/damage.js)
 CR_MIN:.42,CR_LEN:.22, // a legjobban behorpadt szelet magassága; a hossz rövidülése
 // --- kövek ---
 ROCKS:34,RK:F([.7,2.1]),RK_IMG:6,DROP:F([4,10]),G:9.81,
 // --- megmaradó roncs ürege ---
 POCK_L:9.5,POCK_W:4.4,POCK_C:6.2, // félhossz, félszélesség, a közepe az orrtól
 // --- mentődrón ---
 POD:F({CREW0:.5,CREW1:1.7,GO:1.95,GAP:1.7,ACC:13,VMAX:42,L:2.7,H:1.5,DOOR:-8.42}),
 CRUSH_K:1.55,        // összeroppanásnál a menekülés ennyivel gyorsabb
 // --- részecskék ---
 NP:190
});
})(typeof window!=='undefined'?window:globalThis);
