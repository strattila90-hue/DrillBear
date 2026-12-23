/* A felderítő térkép rajza (js/scimap.js és a minitérkép, js/cam.js hívja). Két réteg: base() – kőzetrétegek a játék csempéivel, üregek, mezők,
   járatok, felszín (vászonra sütve, ritkán); live() – radar-pásztázás, szondahullámok, lüktető gép (gyakran, olcsón). Csak rajzol, a játékállapotot
   az o paraméter adja. Az üreg- és mezőjelek egyszer készülnek (ART.spr). Méretek CSS-képpontban, színek: data/scimap.js (MAPDATA). */
(function(W){
'use strict';
const D=W.MAPDATA;if(!D)return;
const C=D.C,T2=6.2832,cl=(v,a,b)=>v<a?a:v>b?b:v,mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const stops=(g,L,fb)=>{if(!g||!g.addColorStop)return fb;for(let i=0;i<L.length;i+=2)g.addColorStop(L[i],L[i+1]);return g};
const lin=(x,x0,y0,x1,y1,L)=>stops(x.createLinearGradient(x0,y0,x1,y1),L,L[1]),rad=(x,a,b,r0,r1,L)=>stops(x.createRadialGradient(a,b,r0,a,b,r1),L,L[1]);
const SP={},TX=[];let msk=null,fog=null;
// szabálytalan üregkörvonal egységkörben (determinisztikus)
const blob=(x,r,k)=>{x.beginPath();for(let i=0;i<=22;i++){const a=i/22*T2,q=r*(1+.1*Math.sin(a*3+k)+.07*Math.sin(a*5+k*2.3)),X=Math.cos(a)*q,Y=Math.sin(a)*q*.74;i?x.lineTo(X,Y):x.moveTo(X,Y)}x.closePath()};
// a jelek belseje; a rajzterület sugara 30
const IN={
 art(x){x.fillStyle='#6b4a26';x.fillRect(-13,3,26,10);x.fillStyle='#e8b86a';for(const a of[-11,-3,5])x.fillRect(a,-9,5,13);x.fillStyle='#ffe2a0';x.beginPath();x.moveTo(-15,-9);x.lineTo(0,-17);x.lineTo(14,-9);x.fill()},
 fun(x){for(const[a,b,r]of[[-10,8,8],[7,5,10],[-1,11,5]]){x.fillStyle='#c9f7e2';x.fillRect(a-1.5,b-4,3,11);x.fillStyle='#38d79a';x.beginPath();x.arc(a,b-3,r,Math.PI,0);x.fill();x.fillStyle='#d9ffef';x.beginPath();x.arc(a-r*.35,b-3-r*.45,r*.18,0,T2);x.arc(a+r*.3,b-3-r*.55,r*.14,0,T2);x.fill()}},
 lake(x){x.fillStyle=lin(x,0,-2,0,20,[0,'#7fd0ff',1,'#0e4fa8']);x.beginPath();x.moveTo(-30,0);for(let i=-30;i<=30;i+=3)x.lineTo(i,Math.sin(i*.5)*1.6);x.lineTo(30,30);x.lineTo(-30,30);x.fill();x.strokeStyle='#dff4ff';x.lineWidth=2;x.beginPath();for(let i=-26;i<=26;i+=2)x.lineTo(i,Math.sin(i*.5)*1.6);x.moveTo(-12,8);x.lineTo(2,8);x.moveTo(4,13);x.lineTo(13,13);x.stroke()},
 cry(x){for(const[a,h,w,t]of[[-11,17,6,-.35],[0,25,8,0],[11,18,6,.35]]){x.save();x.translate(a*.7,14);x.rotate(t);x.fillStyle='#8f5cf0';x.beginPath();x.moveTo(-w,0);x.lineTo(-w*.8,-h*.7);x.lineTo(0,-h);x.lineTo(w*.8,-h*.7);x.lineTo(w,0);x.fill();x.fillStyle='#e6d2ff';x.beginPath();x.moveTo(-w*.55,0);x.lineTo(-w*.45,-h*.66);x.lineTo(0,-h);x.lineTo(-w*.05,0);x.fill();x.restore()}},
 ali(x){x.fillStyle='#9fb4c4';x.beginPath();x.ellipse(0,5,18,5.5,0,0,T2);x.fill();x.fillStyle='#8ef0ff';x.beginPath();x.arc(0,2,8.5,Math.PI,0);x.fill();x.fillStyle='#fff6b0';for(const a of[-11,0,11]){x.beginPath();x.arc(a,6,1.8,0,T2);x.fill()}},
 hell(x){for(const[w,h,c]of[[13,24,'#ff5a1e'],[8,16,'#ffb02e'],[4,9,'#fff3b0']]){x.fillStyle=c;x.beginPath();x.moveTo(0,13-h);x.quadraticCurveTo(w*1.3,4,w*.6,13);x.lineTo(-w*.6,13);x.quadraticCurveTo(-w*1.3,2,0,13-h);x.fill()}}
};
const ART={
 // egy üreg jele: sötét üreg, színes belső fény, tárgy, világos szirtperem; ok: már felfedezve
 spr(t,ok){const k=t+(ok?1:0);if(SP[k])return SP[k];const c=mk(160,160),x=c.getContext('2d');if(!x)return null;const col=D.CAVE[t]||'#fff';x.translate(80,80);x.scale(2,2);
  x.fillStyle=rad(x,0,0,8,39,[0,col,.5,col+'66',1,col+'00']);x.globalAlpha=ok?.95:.55;x.beginPath();x.arc(0,0,39,0,T2);x.fill();x.globalAlpha=1;
  blob(x,29,t.charCodeAt(0));x.fillStyle='#07090c';x.fill();x.save();blob(x,26,t.charCodeAt(0));x.clip();x.fillStyle=rad(x,0,12,2,34,[0,col,.45,col+'77',1,'#0a0d12']);x.fillRect(-32,-32,64,64);if(IN[t])IN[t](x);x.restore();
  blob(x,27.5,t.charCodeAt(0));x.lineWidth=ok?3:2.2;x.strokeStyle=ok?'#fff6dc':col;x.stroke();return SP[k]={c,q:160/120}},
 // réteg-minta: a játék kőzetcsempéje kicsinyítve
 tex(x,li){const n=TX[li];if(n!==undefined&&n!==null)return n;try{const t=typeof texP==='function'?texP(x,li):null;if(!t||!t.c)return null;const c=mk(D.TEX_PX*2,D.TEX_PX*2),q=c.getContext('2d');q.drawImage(t.c,0,0,c.width,c.height);return TX[li]=x.createPattern(c,'repeat')}catch(e){return null}},
 // a feltáratlan mélység háttere: sötétkék mérnöki rács, szintvonalakkal
 fogT(x){if(fog)return fog;try{const c=mk(256,256),q=c.getContext('2d');q.fillStyle=C.FOG;q.fillRect(0,0,256,256);q.lineWidth=2;for(let k=0;k<9;k++){q.strokeStyle=k%3?C.FOG2:C.FOG3;q.beginPath();for(let i=-8;i<=264;i+=8){const a=i/256*T2,y=k*28.44+14+7*Math.sin(a+k*1.7)+4*Math.sin(a*2+k);i<0?q.moveTo(i,y):q.lineTo(i,y)}q.stroke()}return fog=x.createPattern(c,'repeat')}catch(e){return null}},
 pat(x,p,ox,oy,w,h,s){if(!p){return false}x.save();x.translate(ox,oy);x.scale(s,s);x.fillStyle=p;x.fillRect(-ox/s,-oy/s,w/s,h/s);x.restore();return true},
 tun(x,o,X,Y,x0,x1,d0,d1,pad){const tn=o.tn;x.beginPath();for(let i=Math.max(0,tn.length-D.TN_MAX);i<tn.length;i++){const t=tn[i];if(Math.max(t[0],t[2])<x0-pad||Math.min(t[0],t[2])>x1+pad||Math.max(t[1],t[3])<d0-pad||Math.min(t[1],t[3])>d1+pad)continue;x.moveTo(X(t[0]),Y(t[1]));x.lineTo(X(t[2])+.01,Y(t[3]))}},
 // o: {tn, sens, rs, mx, md, ly, O (jelek), fog:bool}
 base(x,w,h,cx,cd,span,big,o){const s=w/span,X=m=>w/2+(m-cx)*s,Y=m=>h/2+(m-cd)*s,x0=cx-span/2,x1=cx+span/2,hs=h/s/2,d0=cd-hs,d1=cd+hs,wrap=v=>((v%512)+512)%512-512,ox=wrap(X(0)),oy=wrap(Y(0));
  x.fillStyle=C.FOG;x.fillRect(0,0,w,h);if(o.fog)ART.pat(x,ART.fogT(x),ox,oy,w,h,.5);
  if(!msk&&W.document&&document.createElement)msk=mk(4,4);const dp=o.dp||1,q=msk&&msk.getContext&&msk.getContext('2d');
  if(q){const mw=Math.ceil(w*dp),mh=Math.ceil(h*dp);if(msk.width!==mw||msk.height!==mh){msk.width=mw;msk.height=mh}q.setTransform(dp,0,0,dp,0,0);q.globalCompositeOperation='source-over';q.globalAlpha=1;q.clearRect(0,0,w,h);
   if(o.fog){const R=D.R_MACH*s,f=Math.min(R*.3,14);q.strokeStyle='#000';q.lineCap=q.lineJoin='round';for(let i=0;i<4;i++){q.globalAlpha=[.22,.35,.55,1][i];q.lineWidth=Math.max(1,2*(R-f*i/3));ART.tun(q,o,X,Y,x0,x1,d0,d1,D.R_MACH);q.stroke()}q.globalAlpha=1;
    const cir=(a,b,r)=>{q.fillStyle=rad(q,a,b,Math.max(0,r-Math.min(r*.3,14)),r,[0,'#000',1,'rgba(0,0,0,0)']);q.beginPath();q.arc(a,b,r,0,T2);q.fill()};if(o.md>0)cir(X(o.mx),Y(o.md),R);for(const e of o.sens)cir(X(e[0]),Y(e[1]),o.rs*s)}
   else{q.fillStyle='#000';q.fillRect(0,0,w,h)}
   q.globalCompositeOperation='source-atop';const LY=o.ly,wv=(y,k)=>{for(let i=w+12;i>=-12;i-=12)q.lineTo(i,y+2.6*Math.sin((i-ox)*.031+k*2)+1.4*Math.sin((i-ox)*.083+k))};
   for(let i=0;i<LY.length;i++){const a=i?LY[i][1]:-1e4,b=i===LY.length-1?1e9:LY[i][2];if(b<d0-8/s||a>d1+8/s)continue;const y0=i?Y(a):-20;q.save();q.beginPath();q.moveTo(-12,h+20);if(i)q.lineTo(-12,y0);else q.lineTo(-12,-20);if(i){const L=[];for(let j=-12;j<=w+12;j+=12)q.lineTo(j,y0+2.6*Math.sin((j-ox)*.031+i*2)+1.4*Math.sin((j-ox)*.083+i))}else q.lineTo(w+12,-20);q.lineTo(w+12,h+20);q.closePath();q.clip();
    q.fillStyle=LY[i][4];q.fillRect(0,0,w,h);q.globalAlpha=.9;ART.pat(q,ART.tex(q,i),ox,oy,w,h,.5);q.globalAlpha=.26;q.fillStyle=LY[i][4];q.fillRect(0,0,w,h);q.globalAlpha=1;
    if(i&&y0>-30){q.fillStyle=lin(q,0,y0,0,y0+26,[0,'rgba(0,0,0,.55)',1,'rgba(0,0,0,0)']);q.fillRect(0,y0-5,w,32)}q.restore();
    if(i&&y0>-6&&y0<h+6){q.strokeStyle=C.EDGE;q.lineWidth=big?1.6:1.1;q.beginPath();q.moveTo(w+12,y0+2.6*Math.sin((w+12-ox)*.031+i*2)+1.4*Math.sin((w+12-ox)*.083+i));wv(y0,i);q.stroke()}}
   q.globalCompositeOperation='source-over';x.drawImage(msk,0,0,w,h)}
  // szondák köre: finom gyűrűk
  for(const e of o.sens){const a=X(e[0]),b=Y(e[1]);x.strokeStyle=C.SONDE;for(let k=1;k<=4;k++){x.globalAlpha=k===4?.8:.2;x.lineWidth=k===4?(big?1.8:1.2):1;x.beginPath();x.arc(a,b,Math.max(0,o.rs*s*k/4),0,T2);x.stroke()}x.globalAlpha=1}
  // felszín
  const ys=Y(0);if(ys>-3){const yb=Math.min(h,ys);x.fillStyle=lin(x,0,Math.min(0,ys-90),0,Math.max(1,ys),[0,'#16294a',.55,'#4b6f9c',1,'#f3b877']);x.fillRect(0,0,w,Math.max(0,yb));if(ys<h+30){
    const ridge=(hh,f,c,k)=>{x.fillStyle=c;x.beginPath();x.moveTo(-10,ys+1);for(let i=-10;i<=w+10;i+=7){const u=(i-ox*f)*.05+k;x.lineTo(i,ys-hh*(.55+.3*Math.abs(Math.sin(u))+.25*Math.abs(Math.sin(u*2.3+1))))}x.lineTo(w+10,ys+1);x.fill()};ridge(big?34:20,.3,'#3d5878',0);ridge(big?17:10,.6,'#1f4633',2);
    x.fillStyle=lin(x,0,ys-2,0,ys+4,[0,'#8fd65e',1,'#2f6a2a']);x.fillRect(0,ys-2,w,big?5:3.5);const b=X(0),u=big?1.5:1;x.fillStyle='#1a120a';x.fillRect(b-10*u,ys-10*u,20*u,9*u);x.fillStyle=C.TUN;x.fillRect(b-9*u,ys-9*u,18*u,7.5*u);x.fillStyle='#8a3b1c';x.beginPath();x.moveTo(b-11*u,ys-9*u);x.lineTo(b-5*u,ys-14*u);x.lineTo(b+11*u,ys-9*u);x.fill();x.fillStyle='#fff3c0';x.fillRect(b-6*u,ys-7*u,3*u,3*u);x.fillRect(b+3*u,ys-7*u,3*u,3*u);x.fillStyle='#6b7480';x.fillRect(b+5*u,ys-17*u,2.4*u,8*u)}}
  // olaj- és gázmezők, üregek
  const mn=D.OBJ_PX[big?1:0]*cl(Math.pow(D.SPAN_BIG/span,.45),.55,1.25);for(const e of o.O)if(e.k==='h')ART.field(x,X(e.x),Y(e.d),Math.max(mn*1.7,e.a*s),Math.max(mn*.8,e.b*s),e.t==='gas',e.ok,big);
  for(const e of o.O)if(e.k==='c'){const S1=ART.spr(e.t,e.ok);if(!S1)continue;const r=Math.max(mn,e.a*s)*S1.q*1.35;x.drawImage(S1.c,X(e.x)-r,Y(e.d)-r,r*2,r*2)}
  // járatok: árnyék, fal, izzó fény, mag
  const tw=Math.max(big?2.6:2,4.4*s);x.lineCap=x.lineJoin='round';for(const[k,c]of[[5.5,'rgba(255,150,40,.16)'],[3.2,'rgba(12,6,2,.85)'],[2.1,'#8a4a12'],[1.25,C.TUN],[.45,'#fff4cf']]){x.strokeStyle=c;x.lineWidth=k>3?tw+k*(big?1.6:1.1):tw*k;ART.tun(x,o,X,Y,x0,x1,d0,d1,10);x.stroke()}
  for(let i=0;i<o.sens.length;i++){const a=X(o.sens[i][0]),b=Y(o.sens[i][1]),r=big?9:5;x.fillStyle=rad(x,a,b,0,r*2.4,[0,C.SONDE,1,'rgba(62,224,138,0)']);x.beginPath();x.arc(a,b,r*2.4,0,T2);x.fill();x.fillStyle='#0c1f16';x.beginPath();x.arc(a,b,r,0,T2);x.fill();x.lineWidth=big?2.4:1.6;x.strokeStyle='#b9ffd9';x.stroke();x.fillStyle=C.SONDE;if(big){x.font='bold 11px "IBM Plex Sans",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(String(i+1),a,b+.5)}else{x.beginPath();x.arc(a,b,2,0,T2);x.fill()}}
  // sötétedő sarkok
  x.fillStyle=rad(x,w/2,h/2,Math.min(w,h)*.42,Math.hypot(w,h)*.56,[0,'rgba(0,0,0,0)',1,'rgba(0,0,0,.5)']);x.fillRect(0,0,w,h)},
 field(x,a,b,rx,ry,gas,ok,big){const c1=gas?C.GAS2:C.OIL2,L=()=>{x.beginPath();x.moveTo(a-rx,b+ry*.5);x.bezierCurveTo(a-rx*.6,b-ry*1.25,a+rx*.6,b-ry*1.25,a+rx,b+ry*.5);x.bezierCurveTo(a+rx*.5,b+ry*.95,a-rx*.5,b+ry*.95,a-rx,b+ry*.5)};
  x.save();x.lineWidth=big?9:6;x.strokeStyle=c1;x.globalAlpha=.22;L();x.stroke();x.globalAlpha=ok?1:.72;x.fillStyle=gas?lin(x,0,b-ry,0,b+ry,[0,'#bdf6ff',.4,'#2f9db4',1,C.GAS]):lin(x,0,b-ry,0,b+ry,[0,'#7a5620',.35,'#1c1209',1,'#070403']);x.fill();x.globalAlpha=1;if(!ok&&x.setLineDash)x.setLineDash([5,3]);x.lineWidth=big?2:1.4;x.strokeStyle=c1;x.stroke();if(x.setLineDash)x.setLineDash([]);
  x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=1.2;x.beginPath();x.moveTo(a-rx*.5,b-ry*.42);x.quadraticCurveTo(a-rx*.1,b-ry*.78,a+rx*.35,b-ry*.52);x.stroke();
  const r=big?9:6;x.fillStyle='rgba(8,8,10,.82)';x.beginPath();x.arc(a,b,r,0,T2);x.fill();x.strokeStyle=c1;x.lineWidth=1.4;x.stroke();x.fillStyle=c1;if(!ok){x.font='bold '+(big?14:11)+'px "IBM Plex Sans",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('?',a,b+.5)}else{x.beginPath();x.moveTo(a,b-r*.7);x.quadraticCurveTo(a+r*.95,b+r*.35,a,b+r*.62);x.quadraticCurveTo(a-r*.95,b+r*.35,a,b-r*.7);x.fill()}x.restore()},
 // mozgó réteg; ph: idő (s)
 live(x,w,h,cx,cd,span,big,o,ph){const s=w/span,mx=w/2+(o.mx-cx)*s,my=h/2+(Math.max(0,o.md)-cd)*s,R=D.R_MACH*s;
  for(const e of o.sens){const a=w/2+(e[0]-cx)*s,b=h/2+(e[1]-cd)*s,f=(ph*.28)%1;x.strokeStyle=C.SONDE;x.globalAlpha=(1-f)*.75;x.lineWidth=big?2:1.4;x.beginPath();x.arc(a,b,Math.max(0,o.rs*s*f),0,T2);x.stroke()}x.globalAlpha=1;
  // pásztázó radarsugár a gép körül
  if(o.fog&&o.md>0&&x.createConicGradient){const a=(ph*1.5)%T2,g=x.createConicGradient(a,mx,my);if(g&&g.addColorStop){g.addColorStop(0,'rgba(255,214,130,0)');g.addColorStop(.72,'rgba(255,214,130,0)');g.addColorStop(1,'rgba(255,214,130,.42)');x.fillStyle=g;x.beginPath();x.arc(mx,my,R,0,T2);x.fill()}x.strokeStyle='rgba(255,214,130,.6)';x.lineWidth=1;x.beginPath();x.arc(mx,my,R,0,T2);x.stroke()}
  const r=big?11:7.5,p=.5+.5*Math.sin(ph*4);x.fillStyle=rad(x,mx,my,0,r*2.6,[0,'rgba(255,190,90,.85)',1,'rgba(255,190,90,0)']);x.globalAlpha=.45+.5*p;x.beginPath();x.arc(mx,my,r*2.6,0,T2);x.fill();x.globalAlpha=1;
  // a gép: rézhenger acél fúrófejjel, a haladás irányába
  x.save();x.translate(mx,my);x.rotate(o.a);x.fillStyle='#120a04';x.fillRect(-r*1.35,-r*.72,r*1.9,r*1.44);x.fillStyle=lin(x,0,-r*.6,0,r*.6,[0,'#ffd9a0',.4,'#d67b32',1,'#6e3310']);x.fillRect(-r*1.22,-r*.58,r*1.66,r*1.16);x.fillStyle='#3a1c0a';x.fillRect(-r*.72,-r*.58,r*.16,r*1.16);x.fillRect(-r*.1,-r*.58,r*.16,r*1.16);
  x.fillStyle=lin(x,0,-r*.8,0,r*.8,[0,'#ffffff',.5,'#aeb8c2',1,'#4c555e']);x.strokeStyle='#120a04';x.lineWidth=1.3;x.beginPath();x.moveTo(r*.45,-r*.85);x.lineTo(r*1.7,0);x.lineTo(r*.45,r*.85);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(r*.8,-r*.6);x.lineTo(r*.98,r*.5);x.moveTo(r*1.2,-r*.33);x.lineTo(r*1.32,r*.25);x.stroke();x.restore()},
 // mélységvonalzó és rétegnevek (nagy térkép)
 ruler(x,w,h,cd,span,o){const s=w/span,Y=m=>h/2+(m-cd)*s,d0=cd-h/s/2,d1=cd+h/s/2,st=o.st;x.fillStyle='rgba(16,11,7,.82)';x.fillRect(0,0,50,h);x.fillStyle=lin(x,48,0,52,0,[0,'#6e4415',.5,'#f0c274',1,'#6e4415']);x.fillRect(48,0,3,h);x.strokeStyle=C.TUN;x.lineWidth=1;x.beginPath();for(let m=Math.max(0,Math.ceil(d0/st*5)*st/5);m<=d1;m+=st/5){const L=Math.abs(m/st-Math.round(m/st))<.01?10:4;x.moveTo(48,Y(m));x.lineTo(48-L,Y(m))}x.stroke();
  x.fillStyle=C.TXT;x.font='600 11px "JetBrains Mono",monospace';x.textAlign='right';x.textBaseline='middle';for(let m=Math.max(0,Math.ceil(d0/st)*st);m<=d1;m+=st)x.fillText(o.lb(m),36,Y(m));
  x.lineJoin='round';x.textAlign='left';x.font='600 12px "IBM Plex Sans",sans-serif';for(let i=0;i<o.ly.length;i++){const y=Math.max(Y(o.ly[i][1]),0)+15,z=Y(o.ly[i][2]);if(y>h-4||z<y+6||z-Math.max(0,Y(o.ly[i][1]))<22)continue;const n=o.nm(o.ly[i][0]);x.lineWidth=3.5;x.strokeStyle='rgba(8,6,4,.8)';if(x.strokeText)x.strokeText(n,59,y);x.fillStyle='#ffe3ad';x.fillText(n,59,y)}x.textBaseline='alphabetic'},
 // üvegfény a kijelzőn
 glass(x,w,h){x.fillStyle=lin(x,0,0,w*.7,h,[0,'rgba(255,255,255,.16)',.32,'rgba(255,255,255,.03)',.33,'rgba(255,255,255,0)',1,'rgba(255,255,255,0)']);x.fillRect(0,0,w,h)}
};
W.MART=ART;
})(typeof window!=='undefined'?window:globalThis);
