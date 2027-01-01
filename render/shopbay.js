/* render/shopbay.js – v8.67: a műhelyállás rajza (WBAYR): a kijelölt szakasz szegélye és korlátoszlopai a talajon (egyszer sül), a himba és a két heveder,
   valamint a Műhely lapján az élő jelenet kivágása: a játék vászna a helyére tolva, nem átméretezve. Számok: data/shopbay.js. */
(function(W){
'use strict';
const D=W.WBAYD,K0=D.MARK,F=new Float64Array(5);let mk=null,key='',al=0;
const q=s=>W.document&&W.document.querySelector?W.document.querySelector(s):null;
// a szegély és a két korlátoszlop egy képben: egyszer áll össze
function bake(){if(mk)return mk;const I=W.BAYI,d=W.document;if(!I||!I.ok()||!d.createElement)return null;const P=K0.PX,c=d.createElement('canvas');c.width=Math.ceil((D.W+1)*P);c.height=Math.ceil(2*P);const x=c.getContext&&c.getContext('2d');if(!x)return null;
 const g=1.7*P;for(let i=0;i<D.W/K0.L;i++)I.put(x,'mark',(.5+K0.L*(i+.5))*P,g,P);I.put(x,'post',.5*P,g,P);I.put(x,'post',(D.W+.5)*P,g,P);return mk=c}
const WBAYR={
 // a talajon, a gép előtt: egyetlen másolás
 mark(V){const B=W.WBAY;if(!B||!B.need())return;const K=V.K,X=V.cx+(D.X-D.W/2-.5-V.rx)*K,w=(D.W+1)*K;if(!(K>0)||X>V.w||X+w<0||!(V.Ys>-K)||V.Ys>V.h+3*K)return;const c=bake();if(c)V.x.drawImage(c,X,V.Ys-(1.7-.3+K0.UP)*K,w,2*K)},
 // a himba karikájának helye a képen, ha a gép a horgon van; különben NaN
 ring(V){const B=W.WBAY;if(!B||!B.at||!W.GANT||!GANT.hold||!V.lw)return NaN;return V.lw((D.BELT[0]+D.BELT[1])/2,-D.RING)[1]},
 // himba és hevederek: csak amíg a gép a darun van
 sling(V){const B=W.WBAY,G=W.GANT,I=W.BAYI;if(!B||!B.at||!G||!G.ok||!V.lw||!I||!I.ok()){al=0;return}const x=V.x,m=V.K*D.GM,X=V.cx+(G.c[0]+G.t[0]-V.rx)*V.K,r=WBAYR.ring(V),on=Number.isFinite(r),y=(on?r:V.Ys-G.z*V.K)+D.RING*m;
  al=on?Math.min(1,al+(V.dt>0?V.dt:0)/D.STRAP_S):0;if(al>0){const a=x.globalAlpha;x.globalAlpha=a*al;for(let i=0;i<2;i++){const p=V.lw(D.BELT[i],0);I.put(x,'strap',p[0],p[1],m)}x.globalAlpha=a}I.put(x,'bar',X,y,m)},
 // a Műhely lapján lévő jelenet HTML-je
 html(){const B=W.WBAY;return `<div class="wbV" aria-hidden="true"><canvas id="cv" style="width:${B.sw}px;height:${B.sh}px"></canvas></div>`},
 /* a vászon eltolása és nagyítása: a gép és a daru horga a kivágás közepén; mindig kitölti a keretet */
 place(V){F[0]=V.cx*V.zo;F[1]=V.Ys*V.zo;F[2]=V.K*V.zo;F[3]=V.rx;WBAYR.fit()},
 fit(){const B=W.WBAY;if(!B||!B.live()||typeof tab==='undefined'||tab!==1)return;const c=q('.wbV #cv');if(!c||!(F[2]>0))return;const e=c.parentNode,w=e.clientWidth,h=e.clientHeight,K=F[2];if(!(w>0&&h>0))return;
  const z=Math.max(Math.min(D.ZOOM,w/(D.VIEW_W*K),h/(D.VIEW_H*K)),w/B.sw,h/B.sh),X=F[0]+(B.mid()-F[3])*K,Y=F[1]-D.VIEW_Z*K,a=Math.max(w-B.sw*z,Math.min(0,w/2-X*z)),b=Math.max(h-B.sh*z,Math.min(0,h/2-Y*z)),k=a.toFixed(1)+'|'+b.toFixed(1)+'|'+z.toFixed(4);
  if(k!==key||c.style.transform===''){key=k;c.style.transform='translate('+a.toFixed(1)+'px,'+b.toFixed(1)+'px) scale('+z.toFixed(4)+')'}}
};
W.WBAYR=WBAYR;
if(W.on)on('world.front',V=>{try{WBAYR.mark(V);WBAYR.sling(V);if(typeof tab!=='undefined'&&tab===1)WBAYR.place(V)}catch(e){if(W.DBG)DBG.err='shopbayr: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
