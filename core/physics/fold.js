/* core/physics/fold.js – hajtogatott tér: mennyi érződik kívülről a gép tömegéből (terv: docs/TERV_hajtogatott_ter.md).
   Tiszta, determinisztikus, allokációmentes; SI. A jelenség kitalált, a képlet a játék szabálya.
     outer(m) = m                       ha m ≤ M0
              = M0·(1 + ln(m/M0))       ha m > M0      a határon az értéke és a meredeksége is folytonos, végig nő
     room(m)  = m / ρ_kőzet             a rakomány helye, m³ */
(function(W){
'use strict';
const D=W.FOLDDATA,X=W.PHX;
const pos=v=>Math.max(0,X.fin(v,0));
function outer(m){m=pos(m);return m>D.M0_KG?D.M0_KG*(1+Math.log(m/D.M0_KG)):m}
function room(m){return X.div(pos(m),D.ROCK_RHO_KGM3)}
W.FOLD=Object.freeze({outer,room});
})(typeof window!=='undefined'?window:globalThis);
