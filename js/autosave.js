/* Drill Up v6.13 – késleltetett (debounced) automatikus mentés.
   A régi fix 5 mp-es mentés mozgás közben is futott (JSON + localStorage a fő szálon -> apró akadás).
   Most: a mentés akkor fut, ha a gép legalább IDLE_MS óta áll és az előző mentés óta eltelt MIN_MS;
   folyamatos mozgás közben legfeljebb MAX_MS-enként (hogy összeomláskor se vesszen el sok haladás).
   Háttérbe kerüléskor / lap bezárásakor azonnal ment (visibilitychange, pagehide).
   A mentés üresjáratban fut (requestIdleCallback, ha van), hogy ne essen képkocka közepére. */
(function(W){
'use strict';
const C=Object.freeze({TICK_MS:500,IDLE_MS:2000,MIN_MS:5000,MAX_MS:30000,IDLE_TO_MS:1000});
const ASV={C,lastSave:0,lastMove:0,px:NaN,py:NaN,pend:false,fn:null,n:0,
 /* tiszta döntés (Node alatt is tesztelhető): kell-e most menteni? */
 due(now,lastSave,lastMove){const since=now-lastSave;if(!(since>=C.MIN_MS))return false;if(now-lastMove>=C.IDLE_MS)return true;return since>=C.MAX_MS},
 /* mozgás érzékelése: a gép helyzete (m) változott-e a legutóbbi minta óta */
 sense(x,y,now){const m=x!==ASV.px||y!==ASV.py;if(m){ASV.px=x;ASV.py=y;ASV.lastMove=now}return m},
 run(){ASV.pend=false;if(!ASV.fn)return;try{ASV.fn()}catch(e){}ASV.lastSave=Date.now();ASV.n++},
 now(){/* azonnali mentés (háttér, bezárás) */ASV.run()},
 tick(){const now=Date.now();try{if(typeof S!=='undefined'&&S)ASV.sense(+S.x||0,+S.depth||0,now)}catch(e){}
  if(ASV.pend||!ASV.due(now,ASV.lastSave,ASV.lastMove))return;ASV.pend=true;
  if(typeof W.requestIdleCallback==='function')W.requestIdleCallback(ASV.run,{timeout:C.IDLE_TO_MS});else setTimeout(ASV.run,0)},
 start(fn){ASV.fn=fn;ASV.lastSave=Date.now();ASV.lastMove=ASV.lastSave;
  if(typeof setInterval==='function')setInterval(ASV.tick,C.TICK_MS);
  if(W.addEventListener)W.addEventListener('pagehide',ASV.now)}
};
W.ASV=ASV;
})(typeof window!=='undefined'?window:globalThis);
