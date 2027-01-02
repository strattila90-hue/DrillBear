/* render/shopbay.js – v8.67: a műhelyállás rajza (WBAYR): a kijelölt szakasz szegélye és korlátoszlopai a talajon (egyszer sül), a himba és a két lánc (v8.72),
   valamint a Műhely lapján az élő jelenet kivágása: a játék vászna a helyére tolva, nem átméretezve. Számok: data/shopbay.js. */
(function(W){
'use strict';
const D=W.WBAYD,K0=D.MARK,F=new Float64Array(5),A=new Float64Array(4);/* a láncok utolsó dőlése (rad) és nyúlása: kioldáskor innen lendülnek vissza */let mk=null,key='',ta=0,tb=0,tz=1;/* a vászon eltolása és nagyítása a kivágásban */
const q=s=>W.document&&W.document.querySelector?W.document.querySelector(s):null;
// a szegély és a két korlátoszlop egy képben: egyszer áll össze
function bake(){if(mk)return mk;const I=W.BAYI,d=W.document;if(!I||!I.ok()||!d.createElement)return null;const P=K0.PX,c=d.createElement('canvas');c.width=Math.ceil((D.W+1)*P);c.height=Math.ceil(2*P);const x=c.getContext&&c.getContext('2d');if(!x)return null;
 const g=1.7*P;for(let i=0;i<D.W/K0.L;i++)I.put(x,'mark',(.5+K0.L*(i+.5))*P,g,P);I.put(x,'post',.5*P,g,P);I.put(x,'post',(D.W+.5)*P,g,P);return mk=c}
const WBAYR={
 // a talajon, a gép előtt: egyetlen másolás
 mark(V){const B=W.WBAY;if(!B||!B.need())return;const K=V.K,X=V.cx+(D.X-D.W/2-.5-V.rx)*K,w=(D.W+1)*K;if(!(K>0)||X>V.w||X+w<0||!(V.Ys>-K)||V.Ys>V.h+3*K)return;const c=bake();if(c)V.x.drawImage(c,X,V.Ys-(1.7-.3+K0.UP)*K,w,2*K)},
 // a himba karikájának helye a képen, ha a gép a horgon van; különben NaN
 ring(V){const B=W.WBAY;if(!B||!B.at||!W.GANT||!GANT.hold||!V.lw)return NaN;return V.lw((D.LUG[0]+D.LUG[1])/2,-D.RING)[1]},
 // fogja-e vagy épp engedi el a gépet: ilyenkor a horog, a himba és a láncok a gép előtt vannak, különben mögötte (render/gantry.js)
 work(){const B=W.WBAY;return !!B&&(B.at||B.gr>0)},
 /* himba és a két lánc a horgon; X, h: a horog helye a képen. A lánc a szeméből lóg, a fogás közben a gép fülére lendül, teherrel a két csap közt feszül */
 sling(V,X,h){const I=W.BAYI,B=W.WBAY;if(!I||!I.ok()||!(V.K>0))return;const x=V.x,m=V.K*D.GM,g=B?B.gr*B.gr*(3-2*B.gr):0,Y=h+D.EYE_Y*m;
  for(let i=0;i<2;i++){const s=i?1:-1,ex=X+s*D.EYE_X*m;
   if(g>0&&B.at&&V.lw){const p=V.lw(D.LUG[i],D.LUG_Y),q=V.lw(D.LUG[1-i],D.LUG_Y),l=(p[0]-q[0])*s>0?p:q,a=l[0]-ex,b=l[1]-Y;A[i]=Math.atan2(-a,Math.max(1,b));A[i+2]=Math.hypot(a,b)/(D.CHAIN*m)}
   const k=1+(A[i+2]>0?A[i+2]-1:0)*g;x.save();x.translate(ex,Y);x.rotate(A[i]*g);I.put(x,'chain',0,D.CHAIN*m*k,m*k);x.restore()}
  I.put(x,'bar',X,h+D.RING0*m,m)},
 // a Műhely lapján lévő jelenet HTML-je
 html(){const B=W.WBAY;return `<div class="wbV" aria-hidden="true"><canvas id="cv" style="width:${B.sw}px;height:${B.sh}px"></canvas></div>`},
 /* a vászon eltolása és nagyítása: a gép a kivágás közepén; mindig kitölti a keretet */
 place(V){F[0]=V.cx*V.zo;F[1]=V.Ys*V.zo;F[2]=V.K*V.zo;F[3]=V.rx;F[4]=V.zo;WBAYR.fit()},
 fit(){const B=W.WBAY;if(!B||!B.live()||typeof tab==='undefined'||tab!==1)return;const c=q('.wbV #cv');if(!c||!(F[2]>0))return;const e=c.parentNode,w=e.clientWidth,h=e.clientHeight,K=F[2];if(!(w>0&&h>0))return;
  /* a gép szélessége adja a léptéket; alacsony kivágásnál a magassága. Minél több látszik a világból, annál följebb ér a kép (a horogig) */
  const z=Math.max(Math.min(D.ZOOM,w/(D.VIEW_W*K),h/(D.VIEW_H*K)),w/B.sw,h/B.sh),H=h/(z*K),X=F[0]+(B.mid()-F[3])*K,Y=F[1]-(D.VIEW_Z+(H-D.VIEW_H)*D.VIEW_K)*K,a=Math.max(w-B.sw*z,Math.min(0,w/2-X*z)),b=Math.max(h-B.sh*z,Math.min(0,h-Y*z)),k=a.toFixed(1)+'|'+b.toFixed(1)+'|'+z.toFixed(4);ta=a;tb=b;tz=z;
  if(k!==key||c.style.transform===''){key=k;c.style.transform='translate('+a.toFixed(1)+'px,'+b.toFixed(1)+'px) scale('+z.toFixed(4)+')'}},
 // a képernyő (X, Y) pontja a világ vásznának képpontjában; o: [x, y]. null: nincs jelenet
 toCanvas(X,Y,o){const c=q('.wbV');if(!c||!(tz>0))return null;const r=c.getBoundingClientRect(),s=F[4]||1;o[0]=(X-r.left-ta)/tz/s;o[1]=(Y-r.top-tb)/tz/s;return o},
 // a vászon [x, y] pontja a kivágás százalékában
 toView(o){const c=q('.wbV');if(!c||!(c.clientWidth>0&&c.clientHeight>0))return null;const s=F[4]||1;o[0]=(o[0]*s*tz+ta)/c.clientWidth*100;o[1]=(o[1]*s*tz+tb)/c.clientHeight*100;return o}
};
W.WBAYR=WBAYR;
if(W.on)on('world.front',V=>{try{WBAYR.mark(V);if(typeof tab!=='undefined'&&tab===1)WBAYR.place(V)}catch(e){if(W.DBG)DBG.err='shopbayr: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
