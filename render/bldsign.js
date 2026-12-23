/* Drill Up – az épületek névtáblái (adatok: SIGNDATA, data/scicenter.js). A tábla az épület része: a gép és a kamera előtte halad el, semmit nem takar.
   Tartalma: név, három szintlámpa; zöld szegély és nyíl CSAK akkor, ha most van teendő (a bázison vagy, és van rá pénz).
   A tábla képe egyszer készül (név, szint, teendő, nyelv szerint), képkockánként épületenként egy drawImage. */
(function(W){
'use strict';
const D=W.SIGNDATA;if(!D)return;
const mk=()=>({c:null,k:-1,w:0,h:0,lg:''}),O={ws:mk(),fu:mk(),tr:mk(),lab:mk()};
const SIGN={O,n:0,
 pos(id,l){return id==='lab'&&l<1?D.LAB0:D.P[id]},
 // egy tábla képe: a név a helyhez méretezve, alatta a szintlámpák
 paint(o,p,name,l,go){const S=D.SS*D.PXM,w=p[2]*S,h=p[3]*S,d=W.document;if(!o.c){o.c=d&&d.createElement?d.createElement('canvas'):null;if(!o.c)return false}const c=o.c;c.width=Math.ceil(w);c.height=Math.ceil(h);const x=c.getContext&&c.getContext('2d');if(!x)return false;
  const e=.1*S,r=.22*S,box=(a,b,ww,hh,rr)=>{x.beginPath();if(x.roundRect)x.roundRect(a,b,ww,hh,rr);else x.rect(a,b,ww,hh)};
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,D.PLATE[0]);g.addColorStop(1,D.PLATE[1]);x.fillStyle=g;box(e,e,w-2*e,h-2*e,r);x.fill();x.strokeStyle=go?D.RIM_OK:D.RIM;x.lineWidth=(go?.14:.09)*S;x.stroke();
  x.fillStyle='#e9cf98';for(const a of[.32,p[2]-.32])for(const b of[.32,p[3]-.32]){x.beginPath();x.arc(a*S,b*S,.07*S,0,7);x.fill()}
  // teendő: zöld gomb nyíllal a jobb szélen
  const gw=go?h*.72:0,m=.5*S;if(go){const cx=w-m*.7-gw/2,cy=h/2;x.fillStyle=D.GO;box(cx-gw/2,cy-gw/2,gw,gw,gw*.22);x.fill();x.strokeStyle=D.GO_HI;x.lineWidth=.06*S;x.stroke();x.fillStyle='#fff';x.beginPath();x.moveTo(cx,cy-gw*.32);x.lineTo(cx+gw*.3,cy+gw*.02);x.lineTo(cx+gw*.12,cy+gw*.02);x.lineTo(cx+gw*.12,cy+gw*.3);x.lineTo(cx-gw*.12,cy+gw*.3);x.lineTo(cx-gw*.12,cy+gw*.02);x.lineTo(cx-gw*.3,cy+gw*.02);x.closePath();x.fill()}
  const tw=w-2*m-(go?gw+.1*S:0),tx=m+tw/2;x.textAlign='center';x.textBaseline='middle';let f=.84*S;x.font='bold '+f+'px "Zilla Slab","IBM Plex Sans",Georgia,serif';const q=x.measureText(name),mw=q&&q.width||1;if(mw>tw){f*=tw/mw;x.font='bold '+f+'px "Zilla Slab","IBM Plex Sans",Georgia,serif'}
  x.fillStyle=D.TXT;x.fillText(name,tx,h*.42);
  for(let i=0;i<3;i++){const cx=tx+(i-1)*.62*S,cy=h*.8,on=i<l;x.fillStyle=on?D.LAMP:D.LAMP_OFF;box(cx-.24*S,cy-.09*S,.48*S,.18*S,.08*S);x.fill();if(on){x.fillStyle='#fff3cf';x.fillRect(cx-.14*S,cy-.045*S,.28*S,.05*S)}else{x.strokeStyle='#59606a';x.lineWidth=.03*S;x.stroke()}}
  o.w=p[2];o.h=p[3];SIGN.n++;return true},
 // egy tábla a világban; go: van-e teendő
 draw(x,V,id,name,l,go){const o=O[id],p=SIGN.pos(id,l),K=V.K||D.PXM,cx=V.SX(p[0]),w=p[2]*K,h=p[3]*K,X=cx-w/2,Y=V.Ys-(p[1]+p[3])*K;if(X>V.w+20||X+w<-20)return null;
  const k=l*2+(go?1:0),lg=W.I18N?I18N.lang:'hu',ft=W.document&&W.document.fonts&&W.document.fonts.status==='loaded'?1:0;if(o.k!==k||o.lg!==lg||o.ft!==ft){if(!SIGN.paint(o,p,name,l,go))return null;o.k=k;o.lg=lg;o.ft=ft}
  if(p[4]>=0){x.fillStyle=D.POST;const ph=(p[1]-p[4])*K+2;x.fillRect(X+w*.18,V.Ys-p[1]*K-1,.22*K,ph);x.fillRect(X+w*.82-.22*K,V.Ys-p[1]*K-1,.22*K,ph)}
  x.drawImage(o.c,X,Y,w,h);if(go&&!(W.NAT&&NAT.reduced&&NAT.reduced())){x.globalAlpha=.35+.35*Math.sin((V.ts||0)/1000*6.2832/D.GLOW_S);x.strokeStyle=D.RIM_OK;x.lineWidth=2;x.strokeRect(X,Y,w,h);x.globalAlpha=1}
  SIGN.x=X;SIGN.y=Y;SIGN.w=w;SIGN.h=h;return SIGN}
};
W.SIGN=SIGN;
})(typeof window!=='undefined'?window:globalThis);
