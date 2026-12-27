/* DrillBear – Gro'Mor közeledése fúrás közben (GMOR, v7.86): a határ előtt a kőzet repedései a szívveréssel felizzanak. A találkozás képe: render/scanner.js. */
(function(W){
'use strict';
let glow=null;
const R={
 bake(){if(glow)return;glow=document.createElement('canvas');glow.width=glow.height=128;const q=glow.getContext('2d'),g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,150,50,1)');g.addColorStop(.35,'rgba(255,96,24,.42)');g.addColorStop(1,'rgba(200,50,8,0)');q.fillStyle=g;q.fillRect(0,0,128,128)},
 back(V){const G=W.GMO,n=G?G.near:0;if(!(n>0)||typeof document==='undefined')return;R.bake();const x=V.x,w=V.w,h=V.h,b=W.NAT&&NAT.reduced&&NAT.reduced()?.35:G.beatK*G.beatK;
  x.save();x.globalCompositeOperation='lighter';x.globalAlpha=.34*n*b;x.drawImage(glow,-w*.35,-h*.2,w*1.7,h*1.4);x.restore()}
};
W.GMOR=R;
if(W.on)on('world.back',V=>{try{R.back(V)}catch(e){if(W.DBG)DBG.err='gromor rajz: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
