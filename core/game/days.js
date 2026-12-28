/* core/game/days.js – az eltelt projektidő tiszta számítása (DAYC). Node alatt is fut; UI, DOM és S nélkül. */
(function(W){
'use strict';
const D=W.DAYDATA;
W.DAYC=Object.freeze({
 // az eltelt idő (s) két óraállás (ms) között: visszaállított óra 0, egy kihagyás legfeljebb AWAY_S
 adv(last,now){const s=(now-last)/1000;return last>0&&now>0&&s>0?Math.min(D.AWAY_S,s):0}
});
})(typeof window!=='undefined'?window:globalThis);
