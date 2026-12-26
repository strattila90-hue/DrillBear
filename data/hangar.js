/* A „Mi történt?” ablak szerelőcsarnoka (render/hangar.js): a kép mérete és pontjai a kép saját képpontjaiban. */
(function(W){
'use strict';
W.HNGDATA={SRC:'assets/scene/hangar.webp',W:1440,H:810,
 FOCUS:[720,430],       // a kivágás közepe: a két hegesztett gép
 WELD:[559,334, 821,454, 663,524, 542,594],// hegesztési pontok: x, y
 DPR:1.5,WIDE:900,      // legnagyobb képpontsűrűség; ennél szélesebb ablakban a csarnok a teljes hátteret kitölti
 OVER:1.12,MIN:.34,     // keskeny ablakban a csarnok magassága: a jelentés tetejéig (×OVER), de legalább az ablak ekkora része
 FADE:.22,DARK:'#0b0603'};// elsötétülés a csarnok alján
if(typeof module!=='undefined')module.exports=W.HNGDATA;
})(typeof window!=='undefined'?window:globalThis);
