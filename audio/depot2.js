/* audio/depot2.js – a Depó ürítésének és rakodásának hangjai (D2SND): hidraulika, zúduló kő, tolózár, reteszek. Az esemény a js/depotlift.js-ből (one), a folyamatos rész a rajzból (run) jön.
   v8.14: a hangszerek az audio/depotinst.js-ben, a térbeli elhelyezés az audio/depotyard.js-ben (D2A) van. */
(function(W){
'use strict';
const D=W.DEPOT2;if(!D)return;
const RIG=-6,LFT=D.SCENE.CRADLE_X,HOP=D.SCENE.HOP_X;
const AT={L:LFT,H:HOP,R:RIG,S:D.SCENE.SILO_X};
// v8.67: elsőként a felvétel szól (data/depotrec.js EV), ezek a tartalék hangok. Esemény: [hang, x, y, paraméter, késés, hangerő] sorok
const E={gate:[['gate',D.SCENE.SILO_X,6.4,0,0,1]],door:[['door',RIG,-2,0,0,1]],lock:[['lock',LFT,-3,0,0,1],['clank',LFT,-3,.3,.05,.7]],top:[['relief',LFT,-5,0,0,1],['lock',LFT,-5,0,.05,.8]],
 free:[['clank',HOP,-6,1,0,1.5],['lock',RIG,-3,0,.05,1],['relief',RIG,-2,0,.18,1]],pour:[['charge',HOP,-4,0,0,1.6],['dump',HOP,-3.5,.1,.05,2]],ret:[['clank',HOP,-6,.8,0,1.1]],back:[['lock',HOP,-6,0,0,1]],home:[['lock',LFT,-1,0,0,.9]]};
W.D2SND={
 one(k){const A=W.D2A,q=E[k],r=W.DRECD&&DRECD.EV[k];if(!A||!q)return;A.view();if(r&&W.D2R&&D2R.has(r[0])){A.play('rec',AT[r[1]],r[2],r[0],0,r[4],r[3]);return}for(let i=0;i<q.length;i++){const e=q[i];A.play(e[0],e[1],e[2],e[3],e[4],e[5])}},
 // képkockánként: v a hidraulika ereje, back: a géptől függetlenül mozog (buktató, emelő), q: éppen zúdul a kő, w a nyomás 0..1
 run(dt,v,back,q,w){const A=W.D2A;if(!A)return;A.loop('hydr',v>.05?.35+.65*Math.min(1,v):0,back?HOP:LFT,-3,Math.min(1,Math.max(0,w)),0);A.loop('rock',q>.02?1:0,HOP,-3.4,Math.min(1,q));A.frame(dt)}
};
})(typeof window!=='undefined'?window:globalThis);
