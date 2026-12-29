/* js/depot2life.js – a Depó élete (DLV), v8.14: a lemezsor, a karbantartók, a targoncák, a jelző és a galambok közös órája.
   Csak nyitott Depó fülnél jár (a D2S.frame lépteti, legfeljebb 0,05 mp-es lépéssel), kimaradt időt nem pótol. Mentésbe nem kerül, készlethez és pénzhez nem nyúl.
   Szabályok: core/game/depotline.js (DLIN), depotcrew.js (DCRW); számok: data/depotyard.js. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('depot2life');
const D=W.DYDATA,N=W.DLIN,C=W.DCRW,F=W.DLF;if(!D||!N||!C||!F)return;
const G=D.SIGNAL,cl=(v,a,b)=>v>a?(v<b?v:b):a;let init=false,go=false;
const DLV={L:N.make(),C:C.make(),
 pull:0/* a jelzőőr karja 0..1 */,arm:0/* a jelző karja 0 vízszintes, piros .. 1 emelt, zöld */,bird:1e3/* a felszállás óta eltelt idő */,ev:0/* jelző: 1 húz, 2 vált; 4 a galambok felszállnak */,
 // szabad-e az út: a szerelvény tele van, vagy éppen indul
 free(){return F.full||W.DEP.trainAway()&&Number.isFinite(F.off())&&F.off()>0},
 // itt van-e a gép a rakodónál
 here(){return typeof base==='function'&&base()&&F.seen},
 step(dt){const L=DLV.L,c=DLV.C;dt=cl(+dt||0,0,.05);DLV.ev=0;if(!init){init=true;N.seed(L,D.PLATES)}
  if(DLV.here()){if(!c.on){C.job(c,S.hp);if(F.arr>=1)C.seed(c,L)/* a gép már bent áll: a munka közepén nyílik a kép */}}else if(c.on)C.leave(c,L);
  c.pause=F.L.ph>0||F.arr<1;N.step(L,dt);C.step(c,L,dt);
  // jelző: előbb az őr húz, utána mozdul a kar
  const f=DLV.free(),p=DLV.pull,a=DLV.arm;if(f!==go){go=f;DLV.ev|=1}DLV.pull=cl(p+(f?dt:-dt)/G.T_PULL,0,1);if(f?DLV.pull>=1:DLV.pull<=0)DLV.arm=cl(a+(f?dt:-dt)/G.T_ARM,0,1);if(a<.5!==DLV.arm<.5)DLV.ev|=2;
  if(DLV.bird<1e3)DLV.bird+=dt},
 // füttyszó: a galambok felszállnak
 whistle(){if(DLV.bird>D.BIRDS.T_BACK){DLV.bird=0;DLV.ev|=4}},
 reset(){init=false;go=false;DLV.C=C.make();DLV.L=N.make();DLV.pull=DLV.arm=0;DLV.bird=1e3}
};
W.DLV=DLV;
})(typeof window!=='undefined'?window:globalThis);
