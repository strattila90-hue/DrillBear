/* audio/signs.js – a korai jelek hangjai (SGNS, v7.98): dobbanás, kaparás, csend, áramlat. A gép hangjainak hangszereivel (js/mechfx.js MX) szól, a játék közös kimenetén (AC.out). */
(function(W){
'use strict';
const ok=()=>W.MX&&W.MX.tone&&MX.ok();
W.SGNS={
 beat(k){if(ok()&&W.GMOS)GMOS.beat(k)},
 // kaparás emléke: mély, súrlódó moraj
 claw(){if(!ok())return;MX.noise(420,160,2.6,.16,2.2);MX.tone('sawtooth',74,52,2.4,.07,240,.1);for(let i=0;i<4;i++)MX.noise(1500-i*180,700,.22,.07,1.6,.25+i*.34)},
 // csend: a hang előre beütemezve tér vissza, így akkor sem marad néma, ha közben megáll a kép
 hush(s){if(typeof AC==='undefined'||!AC||!AC.out||!(s>0))return;try{const g=AC.out.gain,t=AC.currentTime;g.setTargetAtTime(0,t,.12);g.setTargetAtTime(1,t+s,.02)}catch(e){}},
 wind(up){if(!ok())return;MX.noise(up?240:420,up?460:210,1.25,.2,.9);MX.tone('sine',up?70:88,up?92:66,1.2,.06,260)}
};
})(typeof window!=='undefined'?window:globalThis);
