/* render/orefind.js – a felderített telér nyila és távolsága, amíg a képen kívül van, fúrás közben a kifúrt része (OREFR, v8.27). Csak olvas; képkockánként nincs új objektum.
   A kőzetben látszó darabokat az OREF.vis adja a js/orebind.js rajzához, a térkép jeleit a render/scimapart.js. */
(function(W){
'use strict';
const M=W.ORFD.HUD,C=W.OREFC;let ta=-1,tb=-1,t1='',t2='',nm='',no='',dn=false,pc=-2,au=0;
const lab=(x,t,a,b)=>{x.lineWidth=4;x.strokeText(t,a,b);x.fillText(t,a,b)};
W.OREFR={hud(V){const q=W.OREF&&S.depth>0&&(S.og||W.OREG&&OREG.act)?OREF.mark():null;if(!q)return;const go=W.OREG&&OREG.act?1:0,k=q.g>0?Math.floor(q.g*50)*2:-1;if(go!==au||k!==pc||no!==q.o+(W.I18N?I18N.lang:'')){pc=k;au=go;no=q.o+(W.I18N?I18N.lang:'');nm=(go?(W.I18N&&I18N.lang!=='hu'?I18N.tr('Auto drilling: '):'Odafúrás: '):'')+(W.I18N&&I18N.tr?I18N.tr(q.o):q.o)+(k<0?'':' '+k+'%')}
  // a telér legközelebbi pontja
  const a=q.e<0?q.x-q.s:q.x,px=Math.max(a,Math.min(a+q.s,S.x)),dx=px-S.x,dy=q.d-S.depth,X=V.SX(px),Y=V.SY(q.d),x=V.x,I=W.TUB?TUB.ins():0/* a képszéli csövek (v8.38) */,E=M.EDGE+I,h=V.h;const see=X>E&&X<V.w-E&&Y>E&&Y<h-E;if(see&&k<0&&!go)return;
  const sd=Math.abs(dx)>=q.w,r=sd?dx>0:true,p=.5+.5*Math.sin(V.ts/1000*2*Math.PI/M.PER),ax=r?V.w-E:E,ay=h*M.AT,z=10+2*p,A=Math.round(Math.abs(dx)/5)*5,B=Math.round(Math.abs(dy)/10)*10;
  if(A!==ta){ta=A;t1=DPT.fmt(A)}if(B!==tb||(dy>0)!==dn){tb=B;dn=dy>0;t2=DPT.fmt(B)}
  if(W.TUB&&TUB.on&&W.EDGL){EDGL.line(V,nm,see||!sd?0:r?1:-1,t1,see||!(Math.abs(dy)>q.w)?0:dn?1:-1,t2,W.ORFD.COL[q.o]||'#ffe45c','#0b1020');return}
  x.save();x.globalAlpha=1;x.lineJoin='round';x.textAlign=r?'right':'left';x.textBaseline='middle';x.font='600 13px "IBM Plex Sans",sans-serif';x.strokeStyle='#0b1020';x.fillStyle=W.ORFD.COL[q.o]||'#ffe45c';const tx=r?V.w-10-I:10+I;
  lab(x,nm,tx,ay-24);if(see){x.restore();return}x.fillStyle='#ffe45c';if(sd){const u=dx>0?1:-1;x.beginPath();x.moveTo(ax+u*z*1.5,ay);x.lineTo(ax-u*z*.6,ay-z);x.lineTo(ax-u*z*.6,ay+z);x.closePath();x.lineWidth=4;x.stroke();x.fill();x.fillStyle='#fff';lab(x,t1,tx,ay+24)}
  if(Math.abs(dy)>q.w){const t=tx+(r?-6:6),u=dn?5:-5,y=ay+42;x.fillStyle='#ffe45c';x.beginPath();x.moveTo(t,y+u);x.lineTo(t-6,y-u*.8);x.lineTo(t+6,y-u*.8);x.closePath();x.lineWidth=4;x.stroke();x.fill();x.fillStyle='#fff';lab(x,t2,tx+(r?-18:18),y)}
  x.restore()}};
if(W.on)on('hud',V=>{try{W.OREFR.hud(V)}catch(e){if(W.DBG)DBG.err='telér rajz: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
