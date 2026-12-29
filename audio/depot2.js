/* audio/depot2.js – a Depó ürítésének és rakodásának hangjai (D2SND): hidraulika, zúduló kő, tolózár, reteszek. Az esemény a js/depotlift.js-ből (one), a folyamatos rész a rajzból (run) jön.
   v8.14: a hangszerek az audio/depotinst.js-ben, a térbeli elhelyezés az audio/depotyard.js-ben (D2A) van. */
(function(W){
'use strict';
const D=W.DEPOT2;if(!D)return;
const RIG=-6,HOP=D.SCENE.HOP_X,X={gate:D.SCENE.SILO_X,door:RIG,roll:RIG,home:RIG,lock:RIG+2,flapo:4,flapc:4},Y={gate:6.4,door:-2,roll:-1,home:-1,lock:-3,flapo:-5.5,flapc:-5},N={gate:'gate',door:'door',roll:'lock',home:'lock',lock:'relief',flapo:'clank',flapc:'clank'};let b0=false;
W.D2SND={
 one(k){const A=W.D2A;if(!A||!N[k])return;A.view();/* v8.20: a tartály ajtaja: kicsapódva mély döndülés és kattanás, becsapódva két gyors ütés */if(k==='flapo'||k==='flapc'){const c=k==='flapc',v=c?Math.min(1,.35+(W.DLF&&DLF.D?DLF.D.hit:0)*.25):1;A.play('clank',X[k],Y[k],c?1:.7,0,2*v);A.play('lock',X[k],Y[k],0,.03,.8*v);return}A.play(N[k],X[k],Y[k],0,0,k==='home'?1.1:1);if(k==='lock')A.play('lock',X[k],Y[k],0,.04,.7)},
 // képkockánként: v a szelep nyitása, back: süllyed, q a kifolyás aránya, w a nyomás 0..1
 run(dt,v,back,q,w){const A=W.D2A;if(!A)return;A.loop('hydr',v>.05?.35+.65*Math.min(1,v):0,RIG,-1.5,Math.min(1,Math.max(0,w)),back?1:0);A.loop('rock',q>.02?.35+.65*Math.min(1,q):0,HOP,-2.6,Math.min(1,q));if(back&&!b0)A.play('relief',RIG,-2);b0=!!back;A.frame(dt)}
};
})(typeof window!=='undefined'?window:globalThis);
