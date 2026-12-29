/* core/physics/fold.js – hajtogatott tér: mennyi érződik kívülről a gép tömegéből (terv: docs/TERV_hajtogatott_ter.md).
   Tiszta, determinisztikus, allokációmentes; SI. A jelenség kitalált, a képlet a játék szabálya.
     outer(m) = m                       ha m ≤ M0
              = M0·(1 + ln(m/M0))       ha m > M0      a határon az értéke és a meredeksége is folytonos, végig nő
     room(m)  = m·k_laza / ρ_kőzet      a tört kőzet helye, m³
     inner(m) = max(V_tartály, room(m)) a raktér belső helye m kg-os kapacitásnál, m³ */
(function(W){
'use strict';
const D=W.FOLDDATA,X=W.PHX;
const pos=v=>Math.max(0,X.fin(v,0));
function outer(m){m=pos(m);return m>D.M0_KG?D.M0_KG*(1+Math.log(m/D.M0_KG)):m}
function room(m){return pos(m)/D.ROCK_RHO_KGM3*D.LOOSE_K}
function inner(m){return Math.max(D.HOLD_M3,room(m))}
W.FOLD=Object.freeze({outer,room,inner});
})(typeof window!=='undefined'?window:globalThis);
