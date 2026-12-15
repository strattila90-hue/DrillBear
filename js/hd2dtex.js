/* DrillUp – „Dioráma” (HD-2D) föld alatti világ, v6.00 (2. szakasz). Csak Dioráma témában (js/theme.js) fut.
   • HTEX.tile(x, li): pixeles kőzetcsempe rétegenként a látványterv szerint – humusz gyökerekkel, sávos üledék kavicssorokkal,
     réteges mészkőpadok, pettyes gránit, oszlopos bazalt, kőtömbök a köpenyben, olvadt örvények a magban.
     Ugyanolyan alakú elemet ad, mint a texP() gyorsítótára ({c, dp, p}), így a meglévő kitöltés változatlanul használja.
   • HTEX.glow(x, li): az alsó köpenyben és a D″ rétegben a kőtömbök közti repedések izzanak (külön csempe, 'lighter' keveréssel, lüktetve).
   • HTEX.wall(x, A, B, lc): az akna / alagút 2,5D mélysége – hátsó fal a réteg színében, belső árnyék a falak mentén,
     világos perem és kiálló kőpárkányok a vágás szélén.
   A csempék egyszer készülnek (csak témaváltáskor újra); a képkockában nincs allokáció. Paraméterek: data/theme.js (THEMEDATA.HTEX). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2dtex');
const D=W.THEMEDATA,C=D.HTEX,TP=C.TP,TS=C.TS;/* csempe: TP képpont = TS CSS-képpont */
const fr=s=>{const v=Math.sin(s*12.9898+78.233)*43758.5453;return v-Math.floor(v)};
const WR=[-TP,0,TP];
const INNER_S=C.INNER.map(v=>'rgba(0,0,0,'+v[1]+')');
// pontsor (vonal) és két falból zárt sokszög – modul-szintű függvények, a képkockában nincs closure
function pline(x,P){x.beginPath();x.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)x.lineTo(P[i][0],P[i][1])}
function ppath(x,A,B){x.beginPath();x.moveTo(A[0][0],A[0][1]);for(let i=1;i<A.length;i++)x.lineTo(A[i][0],A[i][1]);for(let i=B.length-1;i>=0;i--)x.lineTo(B[i][0],B[i][1]);x.closePath()}
// ---- pixeles rajzolók (a csempe szélén átfordulva, varrat nélkül)
function rect(c,x,y,w,h){for(const ox of WR)for(const oy of WR){const a=x+ox,b=y+oy;if(a+w<0||a>TP||b+h<0||b>TP)continue;c.fillRect(Math.round(a),Math.round(b),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}}
function disc(c,cx,cy,rx,ry){for(let dy=-Math.ceil(ry);dy<=Math.ceil(ry);dy++){const q=1-(dy*dy)/(ry*ry);if(q<0)continue;const hw=Math.round(rx*Math.sqrt(q));rect(c,cx-hw,cy+dy,hw*2+1,1)}}
function grain(c,n,s,a){for(let i=0;i<n;i++){const k=s+i*1.37;c.fillStyle=i%3?`rgba(0,0,0,${(a*(.6+fr(k)*.8)).toFixed(3)})`:`rgba(255,235,205,${(a*.7*(.6+fr(k)*.8)).toFixed(3)})`;rect(c,fr(k+.1)*TP,fr(k+.2)*TP,1,1)}}
// kavics: sötét körvonal, tónus, bal felső fény, jobb alsó árnyék
function pebble(c,x,y,rx,ry,col){c.fillStyle='rgba(28,18,12,.85)';disc(c,x,y+.5,rx+1,ry+1);c.fillStyle=col;disc(c,x,y,rx,ry);
 c.fillStyle='rgba(0,0,0,.28)';disc(c,x+rx*.3,y+ry*.35,rx*.6,ry*.5);c.fillStyle='rgba(255,240,220,.38)';disc(c,x-rx*.35,y-ry*.4,Math.max(1,rx*.35),Math.max(.6,ry*.3))}
// szabálytalan kőtömbök: elmozdított rács négyszögei (a sarkok a csempén átfordulva egyeznek)
function corner(i,j,cw,rh,nx,ny,s){const a=((i%nx)+nx)%nx,b=((j%ny)+ny)%ny,k=s+a*31.7+b*17.3;return[i*cw+(fr(k)-.5)*cw*C.JIT,j*rh+(fr(k+.5)-.5)*rh*C.JIT]}
function blocks(c,cw,rh,s,tint,glow){const nx=Math.round(TP/cw),ny=Math.round(TP/rh);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const p=[corner(i,j,cw,rh,nx,ny,s),corner(i+1,j,cw,rh,nx,ny,s),corner(i+1,j+1,cw,rh,nx,ny,s),corner(i,j+1,cw,rh,nx,ny,s)],k=s+i*7.1+j*3.3;
  for(const ox of WR)for(const oy of WR){const q=p.map(v=>[v[0]+ox,v[1]+oy]);if(q.every(v=>v[0]<-2)||q.every(v=>v[0]>TP+2)||q.every(v=>v[1]<-2)||q.every(v=>v[1]>TP+2))continue;
   const path=()=>{c.beginPath();c.moveTo(q[0][0],q[0][1]);for(let n=1;n<4;n++)c.lineTo(q[n][0],q[n][1]);c.closePath()};
   if(glow){// csak a repedések: néhány él izzik
    for(let e=0;e<2;e++){if(fr(k+e*.7)>C.CRACK[glow-1])continue;const a=q[e?3:0],b=q[e?0:1],m=[(a[0]+b[0])/2+(fr(k+e)-.5)*4,(a[1]+b[1])/2+(fr(k+e+.3)-.5)*4];
     for(const[lw,st]of C.GLOW_STROKE){c.strokeStyle=st;c.lineWidth=lw;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(m[0],m[1]);c.lineTo(b[0],b[1]);c.stroke()}}continue}
   path();c.fillStyle=fr(k)>.5?`rgba(255,235,210,${(tint*fr(k+1)).toFixed(3)})`:`rgba(0,0,0,${(tint*1.4*fr(k+1)).toFixed(3)})`;c.fill();
   c.strokeStyle='rgba(0,0,0,.62)';c.lineWidth=2;c.stroke();
   c.strokeStyle='rgba(255,226,190,.2)';c.lineWidth=1;c.beginPath();c.moveTo(q[3][0]+1.5,q[3][1]-1.5);c.lineTo(q[0][0]+1.5,q[0][1]+1.5);c.lineTo(q[1][0]-1.5,q[1][1]+1.5);c.stroke();
   c.strokeStyle='rgba(0,0,0,.32)';c.beginPath();c.moveTo(q[1][0]-1.5,q[1][1]+2);c.lineTo(q[2][0]-1.5,q[2][1]-1.5);c.lineTo(q[3][0]+2,q[3][1]-1.5);c.stroke()}}}
// rétegenkénti minták
const GEN={
 0(c){grain(c,700,3,.2);c.strokeStyle='rgba(30,18,10,.55)';c.lineWidth=1;for(let r=0;r<7;r++){let x=fr(r+.1)*TP,y=fr(r+.2)*TP;c.beginPath();c.moveTo(x,y);for(let k=0;k<6;k++){x+=(fr(r*9+k)-.5)*12;y+=4+fr(r*7+k)*8;c.lineTo(x,y)}c.stroke()}
  for(let i=0;i<26;i++){const k=40+i*2.3;pebble(c,fr(k)*TP,fr(k+.4)*TP,1.4+fr(k+.6)*1.6,1+fr(k+.8)*1.2,C.PEB[i%C.PEB.length])}},
 1(c){// sávos üledék, kavicssorokkal (a felszíni látványterv rétegei)
  let y=0,b=0;while(y<TP){const h=10+Math.round(fr(b+.5)*16);c.fillStyle=b%2?'rgba(0,0,0,.16)':'rgba(255,220,170,.09)';for(let x=0;x<TP;x+=2){const o=Math.round(Math.sin((x/TP)*6.2832*2+b)*2);rect(c,x,y+o,2,h)}y+=h;b++}
  grain(c,600,7,.18);for(let r=0;r<6;r++){const yy=TP*(r+.3)/6;for(let i=0;i<22;i++){const k=r*50+i*1.9;if(fr(k+.9)<.3)continue;const big=fr(k+.5)>.82;pebble(c,(i+fr(k))*TP/22,yy+(fr(k+.3)-.5)*12,big?2.6+fr(k+.6)*1.6:1.2+fr(k+.6)*1.3,big?1.8+fr(k+.7):1+fr(k+.7)*.9,C.PEB[(i+r)%C.PEB.length])}}},
 2(c){// réteges mészkőpadok: vízszintes padok, téglaszerű függőleges hasadékok, peremfény
  let y=0,b=0;while(y<TP){const h=TP/8;c.fillStyle='rgba(0,0,0,.5)';rect(c,0,y,TP,1);c.fillStyle='rgba(255,240,215,.2)';rect(c,0,y+1,TP,1);
   const n=4+(b%3);for(let i=0;i<n;i++){const xx=((i+(b%2)*.5)/n)*TP+(fr(b*5+i)-.5)*6;c.fillStyle='rgba(0,0,0,.45)';rect(c,xx,y+1,1,h-1);c.fillStyle='rgba(255,240,215,.14)';rect(c,xx+1,y+2,1,h-3)}y+=h;b++}grain(c,600,11,.16)},
 3(c){// gránit: rózsaszín földpát, fehér kvarc, fekete csillám
  grain(c,500,13,.14);for(let i=0;i<420;i++){const k=i*1.13+5,t=i%3;c.fillStyle=t===0?'rgba(226,156,146,.55)':t===1?'rgba(240,234,224,.5)':'rgba(18,14,14,.6)';rect(c,fr(k)*TP,fr(k+.5)*TP,1+(fr(k+.7)>.7?1:0),1+(fr(k+.9)>.8?1:0))}
  blocks(c,54,54,3,.06,0)},
 4(c){blocks(c,24,36,4,.09,0);grain(c,400,17,.15)},/* oszlopos bazalt */
 5(c){blocks(c,36,27,5,.08,0);for(let i=0;i<160;i++){const k=i*2.1+9;c.fillStyle='rgba(168,196,96,.55)';rect(c,fr(k)*TP,fr(k+.5)*TP,1+(fr(k+.7)>.6?1:0),1)}},
 6(c){blocks(c,36,36,6,.08,0);for(let i=0;i<90;i++){const k=i*2.9+3;c.fillStyle='rgba(110,200,190,.6)';rect(c,fr(k)*TP,fr(k+.5)*TP,1,1)}},
 7(c){blocks(c,36,27,7,.1,0);grain(c,500,19,.14)},
 8(c){blocks(c,27,24,8,.1,0);grain(c,500,23,.14)},
 9(c){for(let r=0;r<14;r++){const y0=r*TP/14;c.fillStyle=r%2?'rgba(255,240,180,.22)':'rgba(70,20,0,.25)';for(let x=0;x<TP;x+=2)rect(c,x,y0+Math.round(Math.sin(x/TP*6.2832*(1+r%3)+r)*3),2,3)}},
 10(c){GEN[9](c);grain(c,500,29,.12)}
};
const HTEX={
 T:[],G:[],mx:null,
 flush(){HTEX.T.length=0;HTEX.G.length=0},
 mk(){const t=document.createElement('canvas');t.width=t.height=TP;return t},
 tile(x,li){let t=HTEX.T[li];if(t)return t;const f=GEN[li];if(!f||typeof document==='undefined')return null;try{const cv=HTEX.mk(),c=cv.getContext('2d');f(c);t=HTEX.T[li]={c:cv,dp:TP/TS,p:x.createPattern(cv,'repeat')};return t}catch(e){return null}},
 glow(x,li){const g=C.GLOW_LY.indexOf(li);if(g<0)return null;let t=HTEX.G[li];if(t)return t;try{const cv=HTEX.mk(),c=cv.getContext('2d');c.lineCap='round';const cw=li===7?36:27,rh=li===7?27:24;blocks(c,cw,rh,li,0,g+1);
  t=HTEX.G[li]={c:cv,dp:TP/TS,p:x.createPattern(cv,'repeat')};return t}catch(e){return null}},
 /* izzás a réteg csempéjével azonos igazítással: a rétegciklusban csak feljegyezzük (glowFill), és a sötétítés, a fények
    és a hő-tónus UTÁN rajzoljuk ki (glowFlush) – különben a rétegsávok és a sötétség elnyelnék. Előre lefoglalt helyek, nincs allokáció. */
 qn:0,qL:new Int8Array(8),qM:[null,null,null,null,null,null,null,null],qY:new Float32Array(8),qH:new Float32Array(8),qW:new Float32Array(8),
 glowFill(x,li,mtx,x0,y0,w,h){if(C.GLOW_LY.indexOf(li)<0||HTEX.qn>=8||!(h>0))return;const i=HTEX.qn++;HTEX.qL[i]=li;HTEX.qM[i]=mtx;HTEX.qY[i]=y0;HTEX.qH[i]=h;HTEX.qW[i]=w},
 qd:0,
 glowFlush(x,ts){const n=HTEX.qn;if(HTEX.qd>=n)return;const g=C.GLOW_A*HTEX.pulse(ts);for(let p=0;p<C.GLOW_PASS;p++)HTEX.paint(x,HTEX.qd,n,g,'lighter');HTEX.qd=n},
 /* a föld alatti sötétítő rétegből (index.html: d2) kivágjuk a repedéseket – a láva saját fénye; utána a sor kiürül */
 glowHole(d,ts){const n=HTEX.qn;HTEX.qn=0;HTEX.qd=0;if(!n)return;const op=d.globalCompositeOperation;HTEX.paint(d,0,n,C.HOLE_A*HTEX.pulse(ts),'destination-out');d.globalCompositeOperation=op;for(let i=0;i<n;i++)HTEX.qM[i]=null},
 pulse(ts){return 1-C.GLOW_PULSE+C.GLOW_PULSE*Math.sin((ts||0)/C.GLOW_MS)},
 paint(x,i0,i1,a,op){x.save();x.globalCompositeOperation=op;x.globalAlpha=a;x.imageSmoothingEnabled=false;
  for(let i=i0;i<i1;i++){const t=HTEX.glow(x,HTEX.qL[i]);if(!t||!t.p)continue;const m=HTEX.qM[i];try{if(m&&t.p.setTransform)t.p.setTransform(m)}catch(e){}x.fillStyle=t.p;x.fillRect(0,HTEX.qY[i],HTEX.qW[i],HTEX.qH[i])}
  x.restore()},
 /* az akna / alagút belseje: A és B a két fal pontsora ([x,y]); lc a réteg (kivilágosított) színe */
 wall(x,A,B,lc){if(!A||!B||A.length<2||B.length<2)return;
  x.save();ppath(x,A,B);x.clip();
  x.globalAlpha=C.BACK_A;x.fillStyle=lc;ppath(x,A,B);x.fill();x.globalAlpha=1;// hátsó fal a réteg színében
  x.lineJoin='round';for(let i=0;i<INNER_S.length;i++){x.strokeStyle=INNER_S[i];x.lineWidth=C.INNER[i][0];pline(x,A);x.stroke();pline(x,B);x.stroke()}// belső árnyék a perem alatt
  x.restore();
  x.lineWidth=1.6;x.strokeStyle=C.RIM;pline(x,A);x.stroke();x.strokeStyle=C.RIM2;pline(x,B);x.stroke();// világos perem
  // kiálló kőpárkányok a vágás szélén (felül világos, alul árnyék)
  for(let s=0;s<2;s++){const P=s?B:A;for(let i=1;i<P.length-1;i+=2){const k=P[i][0]*.013+P[i][1]*.017;if(fr(k)<C.LEDGE)continue;const lw=3+fr(k+.3)*5;
   x.fillStyle=C.LEDGE_C;x.fillRect(P[i][0]-lw/2,P[i][1]-1.5,lw,3);x.fillStyle=C.RIM;x.fillRect(P[i][0]-lw/2,P[i][1]-1.5,lw,1)}}}
};
W.HTEX=HTEX;
})(typeof window!=='undefined'?window:globalThis);
