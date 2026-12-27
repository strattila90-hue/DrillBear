/* DrillBear – a találkozás hangjai (GMOS, v7.86): szívdobbanás, moraj, omlás. A gép hangjainak hangszereivel szól (js/mechfx.js MX), a hangerő is azé. */
(function(W){
'use strict';
const ok=()=>W.MX&&W.MX.tone;
W.GMOS={
 beat(k){if(!ok())return;k=Math.max(.15,Math.min(1,k));MX.tone('sine',58,34,.34,.4*k,160);MX.tone('sine',50,30,.42,.28*k,140,.27)},
 open(){if(!ok())return;MX.tone('sine',44,62,2.2,.34,200);MX.noise(240,90,1.8,.12,.8)},
 // a szkenner: a sugár csippanása, meghallotta, szonda, felvett darab
 ping(h){if(!ok())return;MX.tone('sine',h?620:880,h?610:870,.09,.05)},
 hear(){if(!ok())return;MX.tone('sawtooth',90,45,.7,.3,420);MX.noise(110,70,.8,.14,.8)},
 shot(){if(!ok())return;MX.tone('sine',1500,500,.25,.12)},
 call(){if(!ok())return;for(let i=0;i<4;i++)MX.tone('sine',1180,1100,.16,.09,null,i*.5)},
 piece(n,m){if(!ok())return;const f=520*Math.pow(2,n/m);MX.tone('triangle',f,f*1.5,.35,.17);if(n>=m){MX.tone('sine',523,523,.6,.16,null,.2);MX.tone('sine',784,784,1,.13,null,.38)}},
 fall(){if(!ok())return;MX.tone('sine',62,26,1.8,.45,180);MX.noise(170,45,2.4,.5,.7);MX.noise(1500,240,.4,.3,.8);for(let i=0;i<7;i++)MX.thud(.2,110+Math.random()*60,.1+i*.16+Math.random()*.08)},
 pass(){if(!ok())return;MX.tone('sine',49,73.4,2.8,.26,300);MX.tone('triangle',146.8,146.8,2.6,.07,900,.5);MX.tone('triangle',220,220,2.4,.06,900,.9)}
};
})(typeof window!=='undefined'?window:globalThis);
