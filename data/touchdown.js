/* Drill Up – v7.32: letétel a felszínre (js/touchdown.js): a talaj megremeg, porgyűrű száll fel. SI-egységek, a remegés képpontban. */
(function(W){
'use strict';
W.TDNDATA=Object.freeze({
 M0:2e4,M1:2.5e5,       // a legkönnyebb és a legnehezebb gép tömege (kg): e közt nő az erősség K0-tól 1-ig
 K0:.45,
 PX:5,                  // a képrengés legnagyobb kitérése (képpont) teljes erősségnél
 HZ:11,DEC:4.2,LIFE:1.3,// a remegés frekvenciája (Hz), lecsengése (1/s), hossza (s)
 DUST:70,CHIP:14,       // porpamacsok és kőszilánkok száma teljes erősségnél
 LEN:14,                // a gép hossza az orrától (m): ezen a szakaszon csapódik ki a por
 VX:[1.5,6],VY:[.6,3.2],// a por kezdősebessége oldalra és felfelé (m/s)
 DUR:[1.4,3],R:[10,24], // a porpamacsok élettartama (s) és mérete (képpont)
 HAP:[35,40,60]         // rezgésminta (ms)
});
})(typeof window!=='undefined'?window:globalThis);
