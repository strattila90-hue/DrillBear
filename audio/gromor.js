/* DrillBear – a találkozás hangjai (GMOS, v7.86): szívdobbanás, moraj, omlás. A gép hangjainak hangszereivel szól (js/mechfx.js MX), a hangerő is azé. */
(function(W){
'use strict';
const ok=()=>W.MX&&W.MX.tone;
W.GMOS={
 beat(k){if(!ok())return;k=Math.max(.15,Math.min(1,k));MX.tone('sine',58,34,.34,.4*k,160);MX.tone('sine',50,30,.42,.28*k,140,.27)},
 open(){if(!ok())return;MX.tone('sine',44,62,2.2,.34,200);MX.noise(240,90,1.8,.12,.8)},
 slide(){if(!ok())return;MX.noise(110,170,3.4,.3,.7);MX.tone('sine',36,30,3.2,.26,120)},
 fall(){if(!ok())return;MX.tone('sine',62,26,1.8,.45,180);MX.noise(170,45,2.4,.5,.7);MX.noise(1500,240,.4,.3,.8);for(let i=0;i<7;i++)MX.thud(.2,110+Math.random()*60,.1+i*.16+Math.random()*.08)},
 pass(){if(!ok())return;MX.tone('sine',49,73.4,2.8,.26,300);MX.tone('triangle',146.8,146.8,2.6,.07,900,.5);MX.tone('triangle',220,220,2.4,.06,900,.9)}
};
})(typeof window!=='undefined'?window:globalThis);
