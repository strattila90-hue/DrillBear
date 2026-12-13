/* core/physics/guard.js – numerikus védelem a fizikai maghoz (CLAUDE.md 3. Numerikus stabilitás).
   Tiszta függvények, DOM/hang nélkül, allokációmentesek. */
(function(W){
'use strict';
const EPS=1e-6;
W.PHX=Object.freeze({
 EPS,
 // véges szám, különben a tartalék érték (NaN/±Infinity nem juthat ki a fizikai motorból)
 fin:(v,fb)=>(typeof v==='number'&&isFinite(v))?v:fb,
 clamp:(v,a,b)=>v<a?a:v>b?b:v,
 // osztás nem negatív mennyiséggel (teljesítmény, sebesség, tömeg, energia): a nevező legalább EPS
 div:(a,b)=>a/(b>EPS?b:EPS)
});
})(typeof window!=='undefined'?window:globalThis);
