/* render/oreline.js – vörösen izzó vonal a fúrófejtől a kiválasztott ércig (ORLN). Az utat a js/oredrive.js tervezi (OREG.pts), itt csak a rajz van.
   A világ rajzában, a sötétítés után, a kijelzők előtt fut (index.html); képkockánként három vonalhúzás, foglalás nélkül. Számok: data/oreline.js. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('oreline');
const D=W.ORLD,C=W.ORLC,B=new Float64Array(4*128),Q=new Float64Array(2),NO=[];
let g0=null,out=0,hot=0,ts0=0;
const O=W.ORLN={
 // van-e mutatható út: kiválasztott érc, kész terv, a gép a földben, nem hazafelé
 on(){if(typeof S==='undefined'||!S||!S.og||!(S.depth>D.MIN_D)||S.st==='H')return false;const G=W.OREG;if(!G||!G.pts||!(G.act||G.see)||OREF.off()||SMAP.open_)return false;
  return!(NET.falling||W.WIN&&WIN.on()||W.LIFT&&LIFT.on()||W.TST&&TST.on||W.DMG&&DMG.gone&&DMG.gone())},
 /* a gép és az érc közti út (m): 0 az ércben, -1 ha nincs terv */
 left(){const G=W.OREG,q=G&&G.pts&&(G.act||G.see)?G.cur():null;if(!q||!C.near(G.pts,S.x,S.depth,Q)||Q[1]>D.LOST_M)return -1;if(q.lay)return C.to(G.pts,Q[0],-Infinity,Infinity,q.d0,q.d1);const a=q.e<0?q.x-q.s:q.x;return C.to(G.pts,Q[0],a,a+q.s,q.d-q.w,q.d+q.w)},
 // a gép elérte az ércet: a vonal egyszer felizzik
 flash(){hot=1},
 draw(x,V){const ts=V.ts/1000,dt=Math.max(0,Math.min(.1,ts-ts0));ts0=ts;if(!O.on()||!(V.K>0)||!V.SX)return 0;if(S.og!==g0){g0=S.og;out=0}
  const P=OREG.pts,K=V.K,calm=!!(W.NAT&&NAT.reduced&&NAT.reduced());if(!C.near(P,V.rx,V.ry,Q)||Q[1]>D.LOST_M)return 0;
  out=calm?1:Math.min(1,out+dt/D.OUT_S);hot=Math.max(0,hot-dt/D.HOT_S);
  const p=D.PAD_PX/K,cx=V.SX(0),cy=V.SY(0),s0=Q[0]+D.TIP_M,view=(V.w+V.h)/K,s1=out<1?s0+Math.max(D.OUT_M,view)*out*(2-out):Infinity,n=C.cut(P,s0,s1,-cx/K-p,(V.w-cx)/K+p,-cy/K-p,(V.h-cy)/K+p,B);if(!n)return 0;
  const act=OREG.act===1,k=(calm?1:1+D.PULSE*Math.sin(ts*6.2832/D.PER_S))*(1+(D.HOT_K-1)*hot);x.save();x.lineJoin=x.lineCap='round';x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,(act?D.AUTO:D.HAND)+hot);
  x.beginPath();for(let i=0;i<n;i++){const j=i*4;if(!i||Math.abs(B[j]-B[j-2])+Math.abs(B[j+1]-B[j-1])>1e-6)x.moveTo(cx+B[j]*K,cy+B[j+1]*K);x.lineTo(cx+B[j+2]*K,cy+B[j+3]*K)}
  for(let i=0;i<D.PEN.length;i++){const e=D.PEN[i];x.lineWidth=e[0]*k;x.strokeStyle=e[1];if(i===2&&act&&!calm&&x.setLineDash){x.setLineDash(D.DASH);x.lineDashOffset=-(ts*D.V_PX)%(D.DASH[0]+D.DASH[1])}x.stroke()}
  if(x.setLineDash)x.setLineDash(NO);x.restore();return n}
};
})(typeof window!=='undefined'?window:globalThis);
