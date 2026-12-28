/* core/game/gantry.js – v7.95: a bakdaru mozgásának szabályai (GANC). Tiszta, Node alatt is fut; a léptetés nem foglal. SI. Számok: data/gantry.js. */
(function(W){
'use strict';
const D=W.GANTDATA,fin=Number.isFinite,cl=(v,a,b)=>v>a?(v<b?v:b):a;
const GANC={
 // a gép (orra x-nél) a daru útján van-e
 near(x){return fin(x)&&x>=D.X0-D.LEAD&&x<=D.X1+D.LEAD},
 // hol álljon a daru közepe; side: 1 jobbra, −1 balra néző gép
 goal(x,side){return GANC.near(x)?cl(x-(side<0?-1:1)*D.LEAD,D.X0,D.X1):D.PARK_X},
 /* egy tengely léptetése a cél felé: o[i] hely, o[i+1] sebesség; a gyorsulás és a sebesség korlátos, a célnál megáll (nem lendül túl) */
 axis(o,i,to,vm,am,dt){if(!(dt>0)||!fin(dt)||!fin(to))return o[i];let x=o[i],v=o[i+1];if(!fin(x))x=to;if(!fin(v))v=0;
  for(let n=Math.min(240,Math.ceil(dt*60)),h=dt/n;n>0;n--){const d=to-x,s=d<0?-1:1,w=s*Math.min(vm,Math.sqrt(2*am*Math.abs(d))),q=am*h*1.5;v+=cl(w-v,-q,q);const st=v*h;if(Math.abs(d)<=Math.abs(st)+1e-4&&v*s>=0){x=to;v=0;break}x+=st}
  o[i]=x;o[i+1]=v;return x},
 // a futómacska elérheti-e a w világhelyet, ha a daru c-nél áll
 reach(c,w){return fin(c)&&fin(w)&&Math.abs(w-c)<=D.TROL},
 // a horog magassága: a fül fölött, de legalább MIN_ROPE-pal a főtartó alatt
 hook(z){return Math.min(D.BEAM_Z-D.MIN_ROPE,fin(z)?z:D.BEAM_Z-D.HOOK_PARK)}
};
W.GANC=Object.freeze(GANC);
})(typeof window!=='undefined'?window:globalThis);
