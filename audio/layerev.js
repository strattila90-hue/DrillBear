/* audio/layerev.js – a réteghelyzetek hangjai (LEVS, v7.99) a gép hangszereivel (js/mechfx.js MX), a játék közös kimenetén. */
(function(W){
'use strict';
const ok=()=>W.MX&&W.MX.tone&&MX.ok();
W.LEVS={
 start(k){if(!ok())return;if(k==='steam')MX.noise(900,2600,1.1,.16,1.2);else if(k==='reso'){MX.tone('sine',610,640,1.6,.07,0);MX.tone('sine',917,950,1.6,.04,0,.1)}else MX.noise(240,460,1.3,.2,.9)},
 // folyamatos hang rövid szakaszokból; visszaadja, hány mp múlva jön a következő. p: a veszély mértéke 0–1, c: az áramlat
 run(k,p,c){if(ok()){if(k==='steam'){if(p>.12)MX.noise(700+1500*p,900+2100*p,.6,.04+.15*p,1.4)}
   else if(k==='reso'){if(p>.08){MX.tone('sine',600,600+8*p,.8,.02+.09*p,0);MX.tone('sine',606+10*p,606,.8,.02+.07*p,0)}}
   else MX.noise(c<0?420:260,c<0?230:440,1.1,.05+.14*Math.min(1,Math.abs(c)),.9)}
  return k==='drift'?1:k==='reso'?.7:.5},
 steer(){if(ok())MX.noise(520,190,.28,.12,1.3)},
 ok(){if(!ok())return;MX.tone('sine',523,523,.16,.05,0);MX.tone('sine',784,784,.3,.05,0,.14)},
 fail(k){if(!ok())return;if(k==='steam'){MX.noise(2600,300,1.4,.34,.8);MX.tone('sine',90,34,.9,.3,220)}else{for(let i=0;i<5;i++)MX.tone('triangle',1900-i*230,900-i*90,.3,.06,0,i*.05);MX.noise(1800,240,.6,.26,1.1,.28);MX.tone('sine',110,42,.5,.24,240,.3)}}
};
})(typeof window!=='undefined'?window:globalThis);
