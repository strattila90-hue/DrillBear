/* render/gantry.js – v7.95: a bázis bakdarujának rajza (GANTR), az épületek kinézetével: sötétszürke acéllemez, szegecsek, sárga szegély, kivilágított fülke.
   A szerkezet egyszer sül vászonra (nappali és éjjeli kép); a gép mögött rajzolódik, a futómacska, a kötél és a horog a gép előtt.
   Hosszak m-ben, valódi méretben. Képkockánként nincs foglalás. */
(function(W){
'use strict';
const D=W.GANTDATA,PX=26,TAU=Math.PI*2,L=D.LEG,Z=D.BEAM_Z,BH=D.BEAM_H,OV=D.OVER,WX=L+OV+.4,TOP=Z+BH+2.4;
const C={LO:'#23282e',MD:'#3b434c',ST:'#535d68',HI:'#7d8995',EDGE:'#a4afba',Y:'#e2a92a',YH:'#ffd466',BLK:'#15181b',SIGN:'#d9822b',INK:'#2a1608'};
const B=[null,null];
const R=(x,a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
const bolt=(x,a,b,r)=>{x.fillStyle=C.LO;x.beginPath();x.arc(a,b,r,0,TAU);x.fill();x.fillStyle=C.HI;x.beginPath();x.arc(a-r*.25,b-r*.25,r*.55,0,TAU);x.fill()};
const haz=(x,a,b,w,h)=>{x.save();x.beginPath();x.rect(a,b,w,h);x.clip();R(x,a,b,w,h,C.Y);x.fillStyle=C.BLK;for(let p=a-h;p<a+w+h;p+=.8){x.beginPath();x.moveTo(p,b+h);x.lineTo(p+.4,b+h);x.lineTo(p+.4+h,b);x.lineTo(p+h,b);x.fill()}x.restore()};
const wheel=(x,a,b,r)=>{x.fillStyle=C.BLK;x.beginPath();x.arc(a,b,r,0,TAU);x.fill();x.fillStyle=C.ST;x.beginPath();x.arc(a,b,r*.72,0,TAU);x.fill();x.fillStyle=C.LO;x.beginPath();x.arc(a,b,r*.3,0,TAU);x.fill()};
// egy láb: lefelé szélesedő rácsos oszlop lemez talpgerendán, két futókerékkel
function leg(x,s){const c=s*L,z0=1.5,h=Z-z0,n=9;
 const xl=z=>c-(.95-.35*(z-z0)/h),xr=z=>c+(.95-.35*(z-z0)/h);
 x.lineCap='round';
 for(const [w,q] of[[.3,C.BLK],[.17,C.ST]]){x.strokeStyle=q;x.lineWidth=w;x.beginPath();for(let i=0;i<n;i++){const a=z0+h*i/n,b=z0+h*(i+1)/n;x.moveTo(xl(a),-a);x.lineTo(xr(b),-b);x.moveTo(xr(a),-a);x.lineTo(xl(b),-b);x.moveTo(xl(b),-b);x.lineTo(xr(b),-b)}x.stroke()}
 for(const f of[xl,xr]){for(const [w,q,d] of[[.52,C.BLK,0],[.4,C.MD,0],[.12,C.HI,-.11]]){x.strokeStyle=q;x.lineWidth=w;x.beginPath();x.moveTo(f(z0)+d,-z0);x.lineTo(f(Z)+d,-Z);x.stroke()}for(let i=0;i<=n;i++){const z=z0+h*i/n;bolt(x,f(z),-z,.09)}}
 x.lineCap='butt';
 // talpgerenda, kerekek
 for(const a of[-1.25,1.25])wheel(x,c+a,-D.RAIL_Z-.42,.42);
 R(x,c-2.1,-1.75,4.2,.95,C.BLK);R(x,c-2.02,-1.68,4.04,.8,C.MD);R(x,c-2.02,-1.68,4.04,.1,C.HI);R(x,c-2.02,-.98,4.04,.1,C.LO);haz(x,c-2.02,-1.4,.9,.36);haz(x,c+1.12,-1.4,.9,.36);
 for(let a=-.8;a<=.8;a+=.4)bolt(x,c+a,-1.24,.08);
 // hágcsó a külső oldalon
 x.strokeStyle=C.Y;x.lineWidth=.07;x.beginPath();const q=c+s*1.5;x.moveTo(q,-1.7);x.lineTo(q,-Z);x.moveTo(q+.42*s,-1.7);x.lineTo(q+.42*s,-Z);for(let z=2;z<Z;z+=.45){x.moveTo(q,-z);x.lineTo(q+.42*s,-z)}x.stroke()}
function bake(lit){const i=lit?1:0;if(B[i])return B[i];if(typeof document==='undefined'||!document.createElement)return null;const c=document.createElement('canvas');c.width=Math.ceil(2*WX*PX);c.height=Math.ceil(TOP*PX);const x=c.getContext('2d');if(!x)return null;
 x.setTransform(PX,0,0,PX,WX*PX,TOP*PX);leg(x,-1);leg(x,1);
 // sarokmerevítők
 for(const s of[-1,1]){for(const [w,q] of[[.5,C.BLK],[.34,C.ST]]){x.strokeStyle=q;x.lineWidth=w;x.beginPath();x.moveTo(s*(L-.5),-Z+3.2);x.lineTo(s*(L-3.4),-Z+.1);x.stroke()}}
 // főtartó: lemezes szekrény bordákkal, szegecsekkel
 const a=-L-OV,w=2*(L+OV),t=-Z-BH;R(x,a-.08,t-.08,w+.16,BH+.16,C.BLK);const g=x.createLinearGradient?x.createLinearGradient(0,t,0,-Z):null;if(g&&g.addColorStop){g.addColorStop(0,'#69747f');g.addColorStop(.5,'#4d5761');g.addColorStop(1,'#343b43')}R(x,a,t,w,BH,g||C.ST);
 R(x,a,t,w,.14,C.EDGE);R(x,a,-Z-.2,w,.2,C.LO);R(x,a,-Z-.24,w,.05,C.HI);
 for(let p=a+1.6;p<a+w-.5;p+=1.6){R(x,p,t+.14,.1,BH-.38,C.LO);R(x,p+.1,t+.14,.05,BH-.38,C.HI)}for(let p=a+.3;p<a+w;p+=.53){bolt(x,p,t+.29,.06);bolt(x,p,-Z-.38,.06)}
 haz(x,a,t+.14,1.5,BH-.38);haz(x,a+w-1.5,t+.14,1.5,BH-.38);
 // tábla, mint az épületeken
 R(x,-4.1,t+.2,8.2,1.06,C.BLK);R(x,-4,t+.28,8,.9,C.SIGN);R(x,-4,t+.28,8,.1,'#ffb765');x.save();x.translate(0,t+.98);x.scale(.1,.1);x.fillStyle=C.INK;x.font='bold 7px "Zilla Slab",Georgia,serif';x.textAlign='center';x.fillText('DRILLBEAR™',0,0);x.restore();
 // korlát, csörlőház a tetején
 x.strokeStyle=C.Y;x.lineWidth=.08;x.beginPath();x.moveTo(a+.1,t-1);x.lineTo(a+w-.1,t-1);x.moveTo(a+.1,t-.55);x.lineTo(a+w-.1,t-.55);for(let p=a+.1;p<=a+w;p+=1.62){x.moveTo(p,t);x.lineTo(p,t-1)}x.stroke();
 for(const s of[-1,1]){R(x,s*(L-1.2)-1.3,t-1.75,2.6,1.75,C.BLK);R(x,s*(L-1.2)-1.2,t-1.65,2.4,1.6,C.MD);R(x,s*(L-1.2)-1.2,t-1.65,2.4,.14,C.HI);for(let k=0;k<4;k++)R(x,s*(L-1.2)-.8,t-1.3+k*.26,1.6,.12,C.LO)}
 // vezetőfülke a bal láb belső oldalán
 const fx=-L+1.3,fy=-Z+.05;R(x,fx-.08,fy,2.9,2.7,C.BLK);R(x,fx,fy,2.74,2.6,C.MD);R(x,fx,fy,2.74,.12,C.HI);R(x,fx+.2,fy+.45,2.34,1.25,C.BLK);R(x,fx+.28,fy+.53,2.18,1.1,lit?'#ffd58a':'#7fa6bb');if(!lit){x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.moveTo(fx+.28,fy+1.63);x.lineTo(fx+1.1,fy+.53);x.lineTo(fx+1.55,fy+.53);x.lineTo(fx+.73,fy+1.63);x.fill()}
 R(x,fx+1.3,fy+.45,.1,1.25,C.BLK);R(x,fx,fy+2,2.74,.24,C.Y);
 return B[i]=c}
const GW=150;/* a futómacska és a horog képének oldala (képpont; 2,4 m) */
const GANTR={bake,
 X(V,m){return V.SX?V.SX(m):V.cx+(m-V.rx)*V.K},
 back(V){const G=W.GANT;if(!G||!G.ok||!G.here())return;const x=V.x,K=V.K,Y=V.Ys;if(!(K>0)||!(Y>-20*K&&Y<V.h+TOP*K))return;
  // darusín a pálya hosszában, ahol nincs vágány
  const YG=W.YGATE&&W.FRB&&FRB.on&&YGATE.rdy()?YGATE:null;/* v8.43: két sín és két keret a térben (render/yardgate.js) */const r0=Math.max(-20,GANTR.X(V,D.X0-L-3)),r1=Math.min(V.w+20,GANTR.X(V,W.GNDDATA.RAIL_X[0]));if(!YG&&r1>r0){x.fillStyle=C.LO;x.fillRect(r0,Y-D.RAIL_Z*K,r1-r0,D.RAIL_Z*K);x.fillStyle=C.EDGE;x.fillRect(r0,Y-D.RAIL_Z*K,r1-r0,Math.max(1,.07*K))}
  const X=GANTR.X(V,G.c[0]);if(X<-WX*K||X>V.w+WX*K)return;if(YG&&YG.crane(V,G.c[0],1)){GANTR.cab(V,X,Y,K);return}const n=W.FRB?FRB.crane(V):null;/* v8.28: a rácsos, kékes acél daru képe; amíg nincs kész, a régi rajz */if(n)FRB.pieces(x,n,X,Y,K);else{const c=bake(V.day<.55&&V.lit!==false);if(c)x.drawImage(c,X-WX*K,Y-TOP*K,2*WX*K,TOP*K)}
  const on=W.BLK?BLK(V.ts,700):Math.floor(V.ts/700)%2;x.fillStyle=on?'#ff3b2f':'#6a1410';for(let s=-1;s<=1;s+=2){x.beginPath();x.arc(X+s*(L-1.2)*K,Y-(Z+BH+(n?.2:1.8))*K,.22*K,0,TAU);x.fill()}
  GANTR.cab(V,X,Y,K)},
 cab(V,X,Y,K){if(V.day<.55&&V.lit!==false&&V.GL)V.GL.push({x:X+(-L+2.7)*K,y:Y-(Z-1.1)*K,r:3*K,c:'255,190,110',i:.35})},
 front(V){GANTR.hook(V);const G=W.GANT;if(G&&G.ok&&G.here()&&V.K>0&&V.Ys>-20*V.K&&V.Ys<V.h+TOP*V.K&&W.YGATE&&W.FRB&&FRB.on)YGATE.crane(V,G.c[0],-1)},
 hook(V){const G=W.GANT;if(!G||!G.ok||!G.here())return;const x=V.x,K=V.K,Y=V.Ys;if(!(K>0)||!(Y>-20*K&&Y<V.h+TOP*K))return;
  // a farki emelőfül helye a megrajzolt gépen
  if(V.lw&&G.work()){const p=V.lw(D.LUG[0],D.LUG[1]);G.lug[0]=V.rx+(p[0]-V.cx)/K;G.lug[1]=(Y-p[1])/K+.9;G.lug[2]=1;
   if(G.hold){const w=.42*K;x.strokeStyle='#14161a';x.lineWidth=Math.max(1.5,.2*K);x.beginPath();x.moveTo(p[0],p[1]-.75*K);x.lineTo(p[0]-w*1.6,p[1]);x.moveTo(p[0],p[1]-.75*K);x.lineTo(p[0]+w*1.6,p[1]);x.stroke();
    x.fillStyle=C.Y;x.beginPath();x.arc(p[0]-w*1.6,p[1],.24*K,0,TAU);x.arc(p[0]+w*1.6,p[1],.24*K,0,TAU);x.fill();x.fillStyle=C.BLK;x.beginPath();x.arc(p[0]-w*1.6,p[1],.1*K,0,TAU);x.arc(p[0]+w*1.6,p[1],.1*K,0,TAU);x.fill()}}
  const X=GANTR.X(V,G.c[0]+G.t[0]);if(X<-3*K||X>V.w+3*K)return;const b=Y-Z*K,h=Y-G.z*K;
  // v8.28: a futómacska és a csigaház képe egyszer sül, képkockánként két másolás és a kötelek
  const g=GANTR.gear();if(g)x.drawImage(g,0,0,GW,GW,X-1.2*K,b-.5*K,2.4*K,2.4*K);
  x.strokeStyle='#15181c';x.lineWidth=Math.max(1,.09*K);x.beginPath();for(let i=0;i<4;i++){const o=(i-1.5)*.24*K;x.moveTo(X+o,b+.6*K);x.lineTo(X+o,h-.7*K)}x.stroke();
  if(g)x.drawImage(g,GW,0,GW,GW,X-1.2*K,h-1.2*K,2.4*K,2.4*K)},
 gc:null,
 gear(){if(GANTR.gc)return GANTR.gc;const d=W.document;if(!d||!d.createElement)return null;const c=d.createElement('canvas');c.width=GW*2;c.height=GW;const x=c.getContext&&c.getContext('2d');if(!x)return null;const K=GW/2.4;let X=GW/2;const b=.5*K,h=1.2*K;
  x.fillStyle=C.BLK;x.fillRect(X-1.1*K,b-.1*K,2.2*K,.75*K);x.fillStyle=C.ST;x.fillRect(X-1.02*K,b-.02*K,2.04*K,.58*K);x.fillStyle=C.Y;x.fillRect(X-1.02*K,b+.42*K,2.04*K,.14*K);
  x.fillStyle=C.LO;for(let s=-1;s<=1;s+=2){x.beginPath();x.arc(X+s*.7*K,b-.05*K,.22*K,0,TAU);x.fill()}
  X+=GW;
  x.fillStyle=C.BLK;x.fillRect(X-.58*K,h-.95*K,1.16*K,.78*K);x.fillStyle=C.Y;x.fillRect(X-.5*K,h-.87*K,K,.62*K);x.fillStyle=C.BLK;for(let i=0;i<3;i++)x.fillRect(X+(-.42+i*.34)*K,h-.87*K,.14*K,.62*K);
  x.strokeStyle='#c3c9cf';x.lineWidth=Math.max(1.5,.15*K);x.beginPath();x.moveTo(X,h-.2*K);x.lineTo(X,h-.02*K);x.arc(X,h+.2*K,.22*K,-Math.PI/2,Math.PI*.9);x.stroke();return GANTR.gc=c}
};
W.GANTR=GANTR;
if(W.on){on('world.back',V=>{try{GANTR.back(V)}catch(e){if(W.DBG)DBG.err='gantryr: '+(e.message||e)}});on('world.front',V=>{try{GANTR.front(V)}catch(e){if(W.DBG)DBG.err='gantryr2: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
