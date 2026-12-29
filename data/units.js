/* data/units.js – mértékegység-váltószámok (CLAUDE.md 3.: belül kizárólag SI).
   A katalógus-táblázatok (data/catalog.js) a játékos számára megszokott egységekben tárolnak (MW, MJ/kg, MPa, GPa, t);
   a fizikai mag (core/physics/) a határon ezekkel váltja SI-re: W, J/kg, J/m³, Pa, kg. */
(function(W){
'use strict';
W.UNIT=Object.freeze({
 KW:1e3,      // kW -> W
 MW:1e6,      // MW -> W
 MJ:1e6,      // MJ -> J (MJ/kg -> J/kg, MJ/m³ -> J/m³)
 MPA:1e6,     // MPa -> Pa
 GPA:1e9,     // GPa -> Pa
 BAR:1e5,     // bar -> Pa
 TONNE:1e3,   // t -> kg
 HOUR:3600,   // h -> s
 RPM:2*Math.PI/60 // fordulat/perc -> rad/s
});
})(typeof window!=='undefined'?window:globalThis);
