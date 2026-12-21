/* DrillUp – „Dioráma” (HD-2D) föld alatti világ, v6.00 (2. szakasz). Csak Dioráma témában (js/theme.js) fut.
   • HTEX.tile(x, li): pixeles kőzetcsempe rétegenként a látványterv szerint – humusz gyökerekkel, sávos üledék kavicssorokkal,
     réteges mészkőpadok, pettyes gránit, oszlopos bazalt, kőtömbök a köpenyben, olvadt örvények a magban.
     Ugyanolyan alakú elemet ad, mint a texP() gyorsítótára ({c, dp, p}), így a meglévő kitöltés változatlanul használja.
   • HTEX.glow(x, li): az alsó köpenyben és a D″ rétegben a szabálytalan repedéshálózat egy része izzik (külön csempe, 'lighter' keveréssel, lüktetve).
   • HTEX.wall(x, A, B, lc): az akna / alagút 2,5D mélysége – hátsó fal a réteg színében, belső árnyék a falak mentén,
     világos perem és kiálló kőpárkányok a vágás szélén.
   A csempék egyszer készülnek (csak témaváltáskor újra); a képkockában nincs allokáció. Paraméterek: data/theme.js (THEMEDATA.HTEX). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2dtex');
const D=W.THEMEDATA,C=D.HTEX,TP=C.TP,TS=C.TS;/* v6.11: Q-szoros felbontású csempe (élesebb, finomabb kőzet a 2×-es pufferben); a minta-koordináták változatlanok */
const Q=Math.max(1,C.Q|0||1),IQ=1/Q,TQ=TP*Q;const rq=v=>Math.round(v*Q)*IQ;/* csempe: TP képpont = TS CSS-képpont */
const fr=s=>{const v=Math.sin(s*12.9898+78.233)*43758.5453;return v-Math.floor(v)};
const WR=[-TP,0,TP];
const INNER_S=C.INNER.map(v=>'rgba(0,0,0,'+v[1]+')');
// pontsor (vonal) és két falból zárt sokszög – modul-szintű függvények, a képkockában nincs closure
/* v7.05: n = a használt pontok száma (a hívó újrahasznosított, hosszabb tömböt adhat át – zero-GC); alapból az egész tömb */
function pline(x,P,n){const m=n>0?n:P.length;x.beginPath();x.moveTo(P[0][0],P[0][1]);for(let i=1;i<m;i++)x.lineTo(P[i][0],P[i][1])}
function ppath(x,A,B,n){const ma=n>0?n:A.length,mb=n>0?n:B.length;x.beginPath();x.moveTo(A[0][0],A[0][1]);for(let i=1;i<ma;i++)x.lineTo(A[i][0],A[i][1]);for(let i=mb-1;i>=0;i--)x.lineTo(B[i][0],B[i][1]);x.closePath()}
// ---- pixeles rajzolók (a csempe szélén átfordulva, varrat nélkül)
function rect(c,x,y,w,h){for(const ox of WR)for(const oy of WR){const a=x+ox,b=y+oy;if(a+w<0||a>TP||b+h<0||b>TP)continue;c.fillRect(rq(a),rq(b),Math.max(IQ,rq(w)),Math.max(IQ,rq(h)))}}
function disc(c,cx,cy,rx,ry){const n=Math.ceil(ry*Q);for(let j=-n;j<=n;j++){const dy=j*IQ,q=1-(dy*dy)/(ry*ry);if(q<0)continue;const hw=rq(rx*Math.sqrt(q));rect(c,cx-hw,cy+dy,hw*2+IQ,IQ)}}
function grain(c,n,s,a){n*=Q;for(let i=0;i<n;i++){const k=s+i*1.37;c.fillStyle=i%3?`rgba(0,0,0,${(a*(.6+fr(k)*.8)).toFixed(3)})`:`rgba(255,235,205,${(a*.7*(.6+fr(k)*.8)).toFixed(3)})`;rect(c,fr(k+.1)*TP,fr(k+.2)*TP,IQ,IQ)}}
// kavics: sötét körvonal, tónus, bal felső fény, jobb alsó árnyék
function pebble(c,x,y,rx,ry,col){/* v6.03: a kis kavicsnak nincs körvonala (keretes téglalapnak hatott), a nagynak halvány és szabálytalan */const big=rx>=2.4;if(big){c.fillStyle='rgba(28,18,12,.45)';disc(c,x+.5,y+.8,rx+.6,ry+.6)}c.fillStyle=col;disc(c,x,y,rx,ry);if(!big){c.fillStyle='rgba(0,0,0,.25)';rect(c,x+rx*.2,y+ry*.4,Math.max(1,rx),1);return}disc(c,x+(fr(x+y)-.5)*rx,y-(fr(x*2+y)*.5)*ry,rx*.6,ry*.7);
 c.fillStyle='rgba(0,0,0,.28)';disc(c,x+rx*.3,y+ry*.35,rx*.6,ry*.5);c.fillStyle='rgba(255,240,220,.38)';disc(c,x-rx*.35,y-ry*.4,Math.max(1,rx*.35),Math.max(.6,ry*.3))}
// v6.03: szabálytalan repedéshálózat (a természetben nincs rács): bolyongó, elágazó töröttvonalak, a csempe szélén átfordulva.
// A hálózat rétegenként egyszer készül; a kőzet-csempe sötét repedéseként és az izzó csempe fényes repedéseként ugyanaz rajzolódik.
const NET=[];
function crackNet(seed,n,steps,st,wob,br,ang){const out=[];
 const walk=(x,y,a,k,depth)=>{const P=[[x,y]];for(let q=0;q<k;q++){a+=(fr(seed+q*1.31+x*.07)-.5)*wob;x+=Math.cos(a)*st*(.6+fr(seed+q*.7+y*.03)*.8);y+=Math.sin(a)*st*(.6+fr(seed+q*.9)*.8);P.push([x,y]);
   if(depth<2&&fr(seed+q*2.17+depth)<br)walk(x,y,a+(fr(seed+q)>.5?1:-1)*(.6+fr(seed+q*3.1)*.7),Math.max(2,(k-q)>>1),depth+1)}out.push(P)};
 for(let i=0;i<n;i++){const s0=seed+i*9.73;walk(fr(s0)*TP,fr(s0+.31)*TP,ang==null?fr(s0+.57)*6.2832:ang+(fr(s0+.57)-.5)*.9,steps,0)}return out}
function strokeNet(c,net,lw,col,frac,s){c.strokeStyle=col;c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';
 for(let i=0;i<net.length;i++){if(frac<1&&fr(s+i*.37)>frac)continue;const P=net[i];for(const ox of WR)for(const oy of WR){c.beginPath();c.moveTo(P[0][0]+ox,P[0][1]+oy);for(let k=1;k<P.length;k++)c.lineTo(P[k][0]+ox,P[k][1]+oy);c.stroke()}}}
function netOf(li){if(NET[li])return NET[li];const R=C.NET[li];NET[li]=R?crackNet(li*101+7,R[0],R[1],R[2],R[3],R[4],R[5]):[];return NET[li]}
// repedés: sötét mélyedés, alatta világos perem (a fény felülről jön)
function cracksDark(c,li){const n=netOf(li);strokeNet(c,n,2,'rgba(0,0,0,.5)',1,0);strokeNet(c,n,1,'rgba(0,0,0,.35)',1,0);c.save();c.translate(.8,1);strokeNet(c,n,1,'rgba(255,235,205,.12)',1,0);c.restore()}
// szemcsék: n darab 1–sz képpontos folt a megadott színekkel
function grains(c,n,s,cols,sz){for(let i=0;i<n;i++){const k=s+i*1.13;c.fillStyle=cols[i%cols.length];rect(c,fr(k)*TP,fr(k+.5)*TP,1+(fr(k+.7)*sz|0),1+(fr(k+.9)*sz*.8|0))}}
// hullámos réteghatár (vízszintes padok helyett): y(x) két szinusz összege, a csempén átfordulva
function bed(c,y0,amp,ph,col){c.fillStyle=col;for(let x=0;x<TP;x+=IQ){const y=y0+Math.sin(x/TP*6.2832+ph)*amp+Math.sin(x/TP*6.2832*3+ph*1.7)*amp*.35;rect(c,x,y,IQ,1)}}
// rétegenkénti minták
const GEN={
 0(c){grain(c,700,3,.2);c.strokeStyle='rgba(30,18,10,.55)';c.lineWidth=1;for(let r=0;r<7;r++){let x=fr(r+.1)*TP,y=fr(r+.2)*TP;c.beginPath();c.moveTo(x,y);for(let k=0;k<6;k++){x+=(fr(r*9+k)-.5)*12;y+=4+fr(r*7+k)*8;c.lineTo(x,y)}c.stroke()}
  for(let i=0;i<26;i++){const k=40+i*2.3;pebble(c,fr(k)*TP,fr(k+.4)*TP,1.4+fr(k+.6)*1.6,1+fr(k+.8)*1.2,C.PEB[i%C.PEB.length])}},
 1(c){// sávos üledék, kavicssorokkal (a felszíni látványterv rétegei)
  let y=0,b=0;while(y<TP){const h=10+Math.round(fr(b+.5)*16);c.fillStyle=b%2?'rgba(0,0,0,.16)':'rgba(255,220,170,.09)';for(let x=0;x<TP;x+=2){const o=Math.round(Math.sin((x/TP)*6.2832*2+b)*2);rect(c,x,y+o,2,h)}y+=h;b++}
  grain(c,600,7,.18);for(let r=0;r<6;r++){const yy=TP*(r+.3)/6;for(let i=0;i<22;i++){const k=r*50+i*1.9;if(fr(k+.9)<.3)continue;const big=fr(k+.5)>.82;pebble(c,(i+fr(k))*TP/22,yy+(fr(k+.3)-.5)*12,big?2.6+fr(k+.6)*1.6:1.2+fr(k+.6)*1.3,big?1.8+fr(k+.7):1+fr(k+.7)*.9,C.PEB[(i+r)%C.PEB.length])}}},
 2(c){// üledékes kőzet: hullámos, eltérő vastagságú rétegződés, sztilolit-varratok, rendszertelen (nem téglaszerű) hasadékok, héjtöredékek
  let y=0,b=0;while(y<TP){const h=6+Math.round(fr(b*3.7+.5)*18);if(b%2){c.fillStyle='rgba(0,0,0,.07)';for(let x=0;x<TP;x+=3)rect(c,x,y+Math.sin(x/TP*6.2832+b)*2,3,h)}
   bed(c,y,1.6+fr(b)*2.2,b*1.9,'rgba(0,0,0,.42)');bed(c,y+1,1.6+fr(b)*2.2,b*1.9,'rgba(255,240,215,.12)');y+=h;b++}
  for(let i=0;i<3;i++){const y0=fr(i*5.1+2)*TP;c.fillStyle='rgba(0,0,0,.3)';for(let x=0;x<TP;x++)rect(c,x,y0+((x*7+i*13)%5<2?1:0)+Math.sin(x/TP*6.2832*2+i)*2,1,1)}
  cracksDark(c,2);grain(c,650,11,.16);grains(c,40,61,['rgba(255,246,226,.35)','rgba(230,220,196,.3)'],2)},
 3(c){// gránit, gneisz: szemcsés kristályos szövet (rózsaszín földpát, fehér kvarc, fekete csillám), nagyobb földpát-kristályok, kvarcerek, néhány repedés
  grain(c,500,13,.14);grains(c,460,5,['rgba(226,156,146,.55)','rgba(240,234,224,.5)','rgba(18,14,14,.6)'],2);
  for(let i=0;i<34;i++){const k=i*3.3+17;c.fillStyle=i%2?'rgba(236,170,150,.42)':'rgba(250,244,236,.32)';disc(c,fr(k)*TP,fr(k+.4)*TP,1.5+fr(k+.6)*2,1+fr(k+.8)*1.5)}
  const v=crackNet(37,2,40,5,.35,0,.4);strokeNet(c,v,2,'rgba(246,240,226,.28)',1,0);cracksDark(c,3)},
 4(c){// bazalt: finomszemcsés, sötét; gázhólyagok (sötét lyuk, alul világos perem), hűlési repedések (inkább függőlegesek)
  grain(c,700,17,.15);grains(c,200,23,['rgba(0,0,0,.35)','rgba(200,210,220,.12)'],1);
  for(let i=0;i<40;i++){const k=i*2.7+11,x=fr(k)*TP,y=fr(k+.5)*TP,r=1+fr(k+.3)*1.8;c.fillStyle='rgba(0,0,0,.55)';disc(c,x,y,r,r*.8);c.fillStyle='rgba(220,226,236,.16)';rect(c,x-r*.5,y+r*.6,Math.max(1,r),1)}
  cracksDark(c,4)},
 5(c){// felső köpeny (peridotit): szemcsés olivin és piroxén, néhány repedés
  grain(c,400,19,.12);grains(c,520,9,['rgba(168,196,96,.5)','rgba(120,150,70,.45)','rgba(30,26,20,.45)','rgba(210,220,150,.3)'],2);cracksDark(c,5)},
 6(c){// átmeneti zóna: sűrű, szemcsés; kékeszöld ásványszemcsék
  grain(c,400,21,.12);grains(c,460,13,['rgba(110,200,190,.5)','rgba(60,140,140,.45)','rgba(20,24,28,.45)'],2);cracksDark(c,6)},
 7(c){// alsó köpeny: tömör, lassan áramló (palás) szövet és elágazó repedéshálózat – a repedések az izzó csempén világítanak
  for(let r=0;r<10;r++)bed(c,fr(r*4.3)*TP,3+fr(r)*3,r*2.3,r%2?'rgba(255,200,150,.08)':'rgba(0,0,0,.18)');grain(c,500,19,.14);cracksDark(c,7)},
 8(c){// D″: sötét, izzó; sűrűbb repedéshálózat
  for(let r=0;r<8;r++)bed(c,fr(r*6.1)*TP,4+fr(r)*3,r*1.7,r%2?'rgba(255,170,120,.08)':'rgba(0,0,0,.2)');grain(c,500,23,.14);cracksDark(c,8)},
 9(c){for(let r=0;r<14;r++){const y0=r*TP/14;c.fillStyle=r%2?'rgba(255,240,180,.22)':'rgba(70,20,0,.25)';for(let x=0;x<TP;x+=2)rect(c,x,y0+Math.round(Math.sin(x/TP*6.2832*(1+r%3)+r)*3),2,3)}},
 10(c){GEN[9](c);grain(c,500,29,.12)}
};
/* v6.11: finom részletek a csempe teljes felbontásán – lágy, foltos tónus-változás (a kőzet nem egyszínű) és egy-képpontos szemcse.
   Rétegenként egyszer fut (a csempe készítésekor), a képkockát nem terheli. */
function micro(c,li){const M=C.MICRO;if(!M||li>=M.MAXL)return;c.save();c.setTransform(1,0,0,1,0,0);
 for(let i=0;i<M.BLOB;i++){const k=li*31.7+i*1.91,r=TQ*(M.BR[0]+fr(k+.3)*(M.BR[1]-M.BR[0])),x0=fr(k)*TQ,y0=fr(k+.5)*TQ;c.fillStyle=i%2?'rgba(0,0,0,'+M.BA+')':'rgba(255,236,206,'+M.BA*.8+')';
  for(const ox of WR)for(const oy of WR){const X=x0+ox*Q,Y=y0+oy*Q;if(X+r<0||X-r>TQ||Y+r<0||Y-r>TQ)continue;c.beginPath();c.ellipse(X,Y,r,r*(.5+fr(k+.7)*.4),fr(k+.9)*3.1416,0,6.2832);c.fill()}}
 for(let i=0;i<M.DOT;i++){const k=li*17.3+i*.731,v=fr(k+.2);c.fillStyle=v<.5?'rgba(0,0,0,'+M.DA+')':v<.8?'rgba(255,240,214,'+M.DA*.8+')':'rgba(255,255,255,'+M.DA*1.4+')';c.fillRect(Math.floor(fr(k)*TQ),Math.floor(fr(k+.5)*TQ),1,1)}
 c.restore()}
const HTEX={
 T:[],G:[],mx:null,
 flush(){HTEX.T.length=0;HTEX.G.length=0},
 mk(){const t=document.createElement('canvas');t.width=t.height=TQ;return t},
 tile(x,li){let t=HTEX.T[li];if(t)return t;const f=GEN[li];if(!f||typeof document==='undefined')return null;try{const cv=HTEX.mk(),c=cv.getContext('2d');c.scale(Q,Q);f(c);micro(c,li);t=HTEX.T[li]={c:cv,dp:TQ/TS,p:x.createPattern(cv,'repeat')};return t}catch(e){return null}},
 glow(x,li){const g=C.GLOW_LY.indexOf(li);if(g<0)return null;let t=HTEX.G[li];if(t)return t;try{const cv=HTEX.mk(),c=cv.getContext('2d');c.scale(Q,Q);const n=netOf(li);for(const[lw,st]of C.GLOW_STROKE)strokeNet(c,n,lw,st,C.CRACK[g],li*3.1);
  t=HTEX.G[li]={c:cv,dp:TQ/TS,p:x.createPattern(cv,'repeat')};return t}catch(e){return null}},
 /* izzás a réteg csempéjével azonos igazítással: a rétegciklusban csak feljegyezzük (glowFill), és a sötétítés, a fények
    és a hő-tónus UTÁN rajzoljuk ki (glowFlush) – különben a rétegsávok és a sötétség elnyelnék. Előre lefoglalt helyek, nincs allokáció. */
 qn:0,qL:new Int8Array(8),qM:[null,null,null,null,null,null,null,null],qY:new Float32Array(8),qH:new Float32Array(8),qW:new Float32Array(8),
 glowFill(x,li,mtx,x0,y0,w,h){if(W.GPUB&&GPUB.off('glow'))return;/* v7.23.2 (e) 1a: izzó repedések ki */if(C.GLOW_LY.indexOf(li)<0||HTEX.qn>=8||!(h>0))return;const i=HTEX.qn++;HTEX.qL[i]=li;HTEX.qM[i]=mtx;HTEX.qY[i]=y0;HTEX.qH[i]=h;HTEX.qW[i]=w},
 qd:0,
 glowFlush(x,ts){const n=HTEX.qn;if(HTEX.qd>=n)return;const g=C.GLOW_A*HTEX.pulse(ts);for(let p=0;p<C.GLOW_PASS;p++)HTEX.paint(x,HTEX.qd,n,g,'lighter');HTEX.qd=n},
 /* a föld alatti sötétítő rétegből (index.html: d2) kivágjuk a repedéseket – a láva saját fénye; utána a sor kiürül */
 glowHole(d,ts){const n=HTEX.qn;HTEX.qn=0;HTEX.qd=0;if(!n)return;const op=d.globalCompositeOperation;HTEX.paint(d,0,n,C.HOLE_A*HTEX.pulse(ts),'destination-out');d.globalCompositeOperation=op;for(let i=0;i<n;i++)HTEX.qM[i]=null},
 pulse(ts){return 1-C.GLOW_PULSE+C.GLOW_PULSE*Math.sin((ts||0)/C.GLOW_MS)},
 paint(x,i0,i1,a,op){x.save();x.globalCompositeOperation=op;x.globalAlpha=a;x.imageSmoothingEnabled=false;
  for(let i=i0;i<i1;i++){const t=HTEX.glow(x,HTEX.qL[i]);if(!t||!t.p)continue;const m=HTEX.qM[i];try{if(m&&t.p.setTransform)t.p.setTransform(m)}catch(e){}x.fillStyle=t.p;x.fillRect(0,HTEX.qY[i],HTEX.qW[i],HTEX.qH[i])}
  x.restore()},
 /* az akna / alagút belseje: A és B a két fal pontsora ([x,y]); lc a réteg (kivilágosított) színe */
 /* v7.18: a járatok világ-origója képpontban (a tunLoop állítja be, rajz előtt) – a párkányok sorsolásához */
 ox:0,oy:0,o(ox,oy){HTEX.ox=Number.isFinite(ox)?ox:0;HTEX.oy=Number.isFinite(oy)?oy:0},
 wall(x,A,B,lc,n){if(!A||!B||A.length<2||B.length<2)return;if(n>0&&(n<2||n>A.length||n>B.length))return;const m=n>0?n:0;
  x.save();ppath(x,A,B,m);x.clip();
  x.globalAlpha=C.BACK_A;x.fillStyle=lc;ppath(x,A,B,m);x.fill();x.globalAlpha=1;// hátsó fal a réteg színében
  x.lineJoin='round';for(let i=0;i<INNER_S.length;i++){x.strokeStyle=INNER_S[i];x.lineWidth=C.INNER[i][0];pline(x,A,m);x.stroke();pline(x,B,m);x.stroke()}// belső árnyék a perem alatt
  x.restore();
  x.lineWidth=1.6;x.strokeStyle=C.RIM;pline(x,A,m);x.stroke();x.strokeStyle=C.RIM2;pline(x,B,m);x.stroke();// világos perem
  // kiálló kőpárkányok a vágás szélén (felül világos, alul árnyék)
  /* v7.18: a párkány helye a világhoz rögzítve (HTEX.o: a tunLoop origója; a fal pontjai az 5 px-es járatrácson ülnek): eddig a képernyő-koordinátából
     és a helyi pontindex páratlanságából sorsolódott – mozgáskor újrasorsolódott, és a sütött darab (saját origó) más párkányt kapott, mint az élő rajz */
  for(let s=0;s<2;s++){const P=s?B:A,pn=m>0?m:P.length,vt=Math.abs(P[pn-1][1]-P[0][1])>=Math.abs(P[pn-1][0]-P[0][0]);for(let i=1;i<pn-1;i++){const wx=P[i][0]-HTEX.ox,wy=P[i][1]-HTEX.oy;if(!(Math.round((vt?wy:wx)/5)&1))continue;const k=wx*.013+wy*.017;if(fr(k)<C.LEDGE)continue;const lw=3+fr(k+.3)*5;
   x.fillStyle=C.LEDGE_C;x.fillRect(P[i][0]-lw/2,P[i][1]-1.5,lw,3);x.fillStyle=C.RIM;x.fillRect(P[i][0]-lw/2,P[i][1]-1.5,lw,1)}}}
};
W.HTEX=HTEX;
})(typeof window!=='undefined'?window:globalThis);
