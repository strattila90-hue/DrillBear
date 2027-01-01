/* Drill Up – az épületek névtáblái (adatok: SIGNDATA, data/scicenter.js). A tábla oszlopon áll, a gép kéménye fölött, ezért a gép nem takarja el.
   v8.20: a táblák a jelenet legfelső rétegére kerülnek (a daru, a felállító és a LIFT elé, 'world.sign' esemény), a kép szélén beljebb csúsznak, és nem fedik egymást (core/gfx/signlay.js).
   Tartalma: név, három szintlámpa; zöld sáv nyíllal és az árral CSAK akkor, ha most van teendő (a bázison vagy, és van rá pénz).
   A tábla képe egyszer készül (név, szint, teendő, nyelv szerint), képkockánként épületenként egy drawImage. */
(function(W){
'use strict';
const D=W.SIGNDATA;if(!D)return;
const FONT='"Zilla Slab","IBM Plex Sans",Georgia,serif',TR=s=>{try{return W.I18N&&I18N.lang!=='hu'&&I18N.tr?I18N.tr(s):s}catch(e){return s}};
const mk=()=>({c:null,k:-1,h:0,lg:'',pc:0}),O={ws:mk(),fu:mk(),tr:mk(),lab:mk(),lift:mk()},SL=W.SLAY,R=[];
const SIGN={O,n:0,R,
 // az oszlopok alja: a még fel nem épült központnál a talaj
 leg(id,l){return id==='lab'&&l<1?0:D.P[id][4]},
 // a név sorai: egy sor, ha elég nagy betűvel kifér; különben a szóköznél vagy kötőjelnél kettőbe törve. f: betűméret (m)
 split(x,name,tw){const w=t=>{const q=x.measureText(t);return Math.max(1e-6,q&&q.width||1)/100},font='bold 100px '+FONT;x.font=font;let f=Math.min(D.F1,tw/w(name)),L=[name];const re=/[ \-]/g;let m;while((m=re.exec(name))){const a=name.slice(0,m.index+(m[0]==='-'?1:0)),b=name.slice(m.index+1);if(!a||!b)continue;const g=Math.min(D.F2,tw/w(a),tw/w(b));if(g>f){f=g;L=[a,b]}}SIGN.f=f;return L},f:0,
 // egy tábla képe: név, szintlámpák, teendőnél zöld ársáv felfelé mutató nyíllal; pr: az ár szövege
 paint(o,p,name,l,go,pr){const S=D.SS*D.PXM,H=p[3]+D.LAMP_H+(go?D.GO_H:0),w=p[2]*S,h=H*S,d=W.document;if(!o.c){o.c=d&&d.createElement?d.createElement('canvas'):null;if(!o.c)return false}const c=o.c;c.width=Math.ceil(w);c.height=Math.ceil(h);const x=c.getContext&&c.getContext('2d');if(!x)return false;
  const e=.12*S,r=.34*S,box=(a,b,ww,hh,rr)=>{x.beginPath();if(x.roundRect)x.roundRect(a,b,ww,hh,rr);else x.rect(a,b,ww,hh)};
  let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,D.PLATE[0]);g.addColorStop(1,D.PLATE[1]);x.fillStyle=g;box(e,e,w-2*e,h-2*e,r);x.fill();
  const nh=(p[3]+D.LAMP_H)*S;if(go){g=x.createLinearGradient(0,nh,0,h);g.addColorStop(0,D.GO[0]);g.addColorStop(1,D.GO[1]);x.save();box(e,e,w-2*e,h-2*e,r);x.clip();x.fillStyle=g;x.fillRect(0,nh,w,h-nh);x.fillStyle=D.GO_HI;x.fillRect(0,nh,w,.07*S);x.restore()}
  box(e,e,w-2*e,h-2*e,r);x.strokeStyle=go?D.RIM_OK:D.RIM;x.lineWidth=(go?.2:.14)*S;x.stroke();
  x.fillStyle='#e9cf98';for(const a of[.42,p[2]-.42]){x.beginPath();x.arc(a*S,.42*S,.1*S,0,7);x.fill()}
  x.textAlign='center';x.textBaseline='middle';const L=SIGN.split(x,name,p[2]-1),f=SIGN.f*S,cx=w/2,cy=(p[3]*.5+.16)*S;x.font='bold '+f+'px '+FONT;x.fillStyle=D.TXT;L.forEach((t,i)=>x.fillText(t,cx,cy+(i-(L.length-1)/2)*f*1.02));
  for(let i=0;i<3;i++){const a=cx+(i-1)*1.15*S,b=(p[3]+D.LAMP_H*.34)*S,on=i<l;x.fillStyle=on?D.LAMP:D.LAMP_OFF;box(a-.46*S,b-.16*S,.92*S,.32*S,.14*S);x.fill();if(on){x.fillStyle='#fff3cf';x.fillRect(a-.28*S,b-.08*S,.56*S,.08*S)}else{x.strokeStyle='#59606a';x.lineWidth=.05*S;x.stroke()}}
  if(go){const gy=nh+(h-e-nh)/2,aw=1.25*S,mt=x.font=`bold ${D.F_GO*S}px "IBM Plex Sans","Zilla Slab",sans-serif`;let q=pr?x.measureText(pr):null,pw=q&&q.width||0,fs=D.F_GO*S;const mx=w-1.2*S-aw;if(pw>mx){fs*=mx/pw;pw=mx;x.font=mt.replace(/[\d.]+px/,fs+'px')}const x0=cx-(aw+(pr?.35*S+pw:0))/2,a=x0+aw/2;x.fillStyle='#fff';x.beginPath();x.moveTo(a,gy-.68*S);x.lineTo(a+.66*S,gy+.06*S);x.lineTo(a+.26*S,gy+.06*S);x.lineTo(a+.26*S,gy+.64*S);x.lineTo(a-.26*S,gy+.64*S);x.lineTo(a-.26*S,gy+.06*S);x.lineTo(a-.66*S,gy+.06*S);x.closePath();x.fill();
   if(pr){x.textAlign='left';x.fillText(pr,x0+aw+.35*S,gy+.04*S)}}
  o.h=H;SIGN.n++;return true},
 // az oszlopok: a gép mögött (world.back); maga a tábla a gép és a gőz előtt (world.front)
 posts(x,V,id,l){const p=D.P[id],K=V.K||D.PXM,cx=V.SX(p[0]),z=SIGN.leg(id,l),n=p[5]>0?2:1;if(cx<-p[2]*K||cx>V.w+p[2]*K)return;for(let i=0;i<n;i++){const a=cx+(n>1?(i?1:-1)*p[5]*K:0),pw=(n>1?.3:.5)*K,ph=(p[1]-z)*K+2;x.fillStyle=D.POST;x.fillRect(a-pw/2,V.Ys-p[1]*K-1,pw,ph);x.fillStyle=D.POST_HI;x.fillRect(a-pw/2+pw*.18,V.Ys-p[1]*K-1,pw*.22,ph);if(z<=0){x.fillStyle=D.POST;x.fillRect(a-pw*1.1,V.Ys-.35*K,pw*2.2,.35*K)}}},
 // v8.60: a tábla az épületével együtt áll hátrébb; a LIFT a gép síkjában marad
 X(V,id){const m=D.P[id][0];return W.YBK&&YBK.on&&id!=='lift'?YBK.X(V,m):V.SX(m)},
 /* az összes tábla helye ebben a képkockában; ids: a táblák, go(id): van-e rajta zöld ársáv. A kikapcsolt elrendezésnél (nincs SLAY) a tábla a saját épülete fölött áll */
 lay(V,ids,n,go){if(!SL)return;const L=D.LAY,K=V.K||D.PXM,z=1/Math.max(1e-6,V.z||1);let k=0;
  for(let i=0;i<n;i++){const id=ids[i],p=D.P[id],o=O[id];if(!p)continue;const q=o.q||(o.q={a:null,t:0,x:0,y:0,w:0,h:0,cx:0}),h=(p[3]+D.LAMP_H+(go(id)?D.GO_H:0))*K,top=(W.YBK&&YBK.on&&id!=='lift'?YBK.Y(V,p[1]):V.Ys-p[1]*K)-h;
   SL.place(q,SIGN.X(V,id),top,p[2]*K,h,V.w,L,z,W.TUB?TUB.ins():0);if(q.y>top)q.y=Math.max(top,Math.min(q.y,V.Ys-L.BOT_M*K-h));R[k++]=q}
  SL.clash(R,k,V.SX((V.mx||0)-L.GX),L,z);for(let i=0;i<k;i++)SL.ease(R[i],V.dt,L)},
 // egy tábla a világban; go: van-e teendő; c: az ára (Ft)
 draw(x,V,id,name,l,go,c){const o=O[id],p=D.P[id],K=V.K||D.PXM,cx=V.SX(p[0]),w=p[2]*K,q=o.q,X=q?q.x:cx-w/2;if(q?!(q.a>.01):X>V.w+20||X+w<-20)return null;
  const k=l*2+(go?1:0),pc=go?+c||0:0,lg=W.I18N?I18N.lang:'hu',ft_=W.document&&W.document.fonts&&W.document.fonts.status==='loaded'?1:0;if(o.k!==k||o.lg!==lg||o.ft!==ft_||o.pc!==pc){if(!SIGN.paint(o,p,TR(name),l,go,pc&&typeof ft==='function'?ft(pc):''))return null;o.k=k;o.lg=lg;o.ft=ft_;o.pc=pc}
  const h=(o.h||p[3])*K,Y=q?q.y:V.Ys-p[1]*K-h,al=q?q.a:1,ga=x.globalAlpha;if(al<1)x.globalAlpha=al;
  x.drawImage(o.c,X,Y,w,h);if(al<1)x.globalAlpha=ga;if(go&&al>=1&&!(W.NAT&&NAT.reduced&&NAT.reduced())){x.globalAlpha=.35+.35*Math.sin((V.ts||0)/1000*6.2832/D.GLOW_S);x.strokeStyle=D.RIM_OK;x.lineWidth=3;x.strokeRect(X+1,Y+1,w-2,h-2);x.globalAlpha=1}
  SIGN.x=X;SIGN.y=Y;SIGN.w=w;SIGN.h=h;return SIGN}
};
W.SIGN=SIGN;
})(typeof window!=='undefined'?window:globalThis);
