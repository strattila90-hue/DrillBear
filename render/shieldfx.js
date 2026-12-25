/* render/shieldfx.js – a gép festett oldalképe és testének alakja az összeroppanás rajzához (render/crushfx.js). v7.65: a hőkamera megszűnt. */
(function(W){
'use strict';
// a géptest fél magassága az x helyen
const rad=x=>x<-13.72?0:x<-13.1?1.2+(x+13.72)*.97:x<-5.55?1.8:x<-4.7?1.45:x<-1.7?1.8:x<.72?1.8*(.72-x)/2.42:0;
const PX=[-13.1,-1.7,.72,-1.7,-13.1,-13.72,-13.72,-13.1],PY=[-1.8,-1.8,0,1.8,1.8,1.2,-1.2,-1.8];
function hull(x){x.beginPath();for(let i=0;i<PX.length;i++)i?x.lineTo(PX[i],PY[i]):x.moveTo(PX[i],PY[i]);x.closePath()}
let shot=null,sk='';
// a játék festett oldalképe a gépről, a pajzson belüli rész; a szint vagy a festés változásakor készül újra
function snap(){const J=W.JTN,R=W.DRIG,V=W.GFX&&GFX.view;if(!J||!J.iso||!J.isoOk||!J.isoOk()||!V)return;const p=W.PNT&&PNT.st?PNT.st():null,k=(R&&R.k?R.k():0)+'|'+(p?p.c+p.s:'');if(shot&&sk===k)return;
 const t=document.createElement('canvas');t.width=V.width;t.height=V.height;if(!J.iso(t,40,[t.width/2,t.height/2],W.mach||mach,W.OUTL||OUTL))return;
 const S=J.S,T=W.TBM,li=T&&Number.isFinite(T.LIFT)?T.LIFT:W.JTDATA.LIFT/* a sült képen a test ennyivel van megemelve */,B=[-14,-2,1,2],w=Math.round((B[2]-B[0])*S.s),h=Math.round((B[3]-B[1])*S.s);if(!(w>8&&h>8))return;const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');/* csak a test: a futómű a járatban be van húzva */x.save();x.scale(S.s,S.s);x.translate(-B[0],-B[1]);x.scale(1.012,1.04);hull(x);x.restore();x.clip();x.drawImage(J.cv,B[0]*S.s+S.ox,(B[1]-li)*S.s+S.oy,w,h,0,0,w,h);shot={c,B,S};sk=k}
W.SHFX={rad,pic:()=>shot?shot.c:null,open(){try{snap()}catch(e){if(W.DBG)DBG.err='shieldfx: '+(e.message||e)}}};
})(typeof window!=='undefined'?window:globalThis);
