/* DrillBear – a főmenü óriás fúrófejének rajza: olajos rúd, sárgaréz-acél gallér, forgó spirálélű kúp keményfém fogakkal, izzás a hegytől felfelé.
   A mozdulatlan részek (rúd, gallér, acélkúp, árnyékolás, fénykör) egyszer készülnek; képkockánként csak a spirálok, a fogak és a csavarok, vágás nélkül. Csak rajzol. Adatok: data/mmdrill.js (MMDDATA). */
(function(W){'use strict';
const D=W.MMDDATA;if(!D)return;
const T2=Math.PI*2,C=D.CONE,K=D.COL,hw=v=>C.W*(1-v);
const G=(x,a,b,c,d,L)=>{const g=x.createLinearGradient(a,b,c,d);for(let i=0;i<L.length;i+=2)g.addColorStop(L[i],L[i+1]);return g};
const STEEL=[0,'#14171a',.1,'#4c5359',.27,'#cfd6da',.38,'#8b9398',.62,'#535a60',.86,'#23272b',1,'#0b0d0f'],BRASS=[0,'#2f1a06',.12,'#8c5c1e',.3,'#ffe7ab',.42,'#d4a359',.7,'#8a5a1c',1,'#2a1605'];
const HEAT=[0,'rgba(120,10,0,0)',.35,'rgba(215,50,6,.6)',.75,'rgba(255,140,30,.85)',1,'rgba(255,236,170,1)'];
const X_=(q,v)=>-Math.cos(q<0?0:q>Math.PI?Math.PI:q)*hw(v>1?1:v);
let st=null,sk='',pk='';const LY_={b:null,o:null,g:null};
// v: 0 a kúp teteje … 1 a hegy; a: elfordulás
const DR={
 // állandó rész; s: px/egység, a rajz közepe a vízszintes 0
 still(s){const k=s.toFixed(3);if(st&&sk===k)return st;const c=st&&st.getContext?st:document.createElement('canvas'),w=(K.W+3)*2;c.width=Math.ceil(w*s);c.height=Math.ceil((D.SHAFT+K.H+3)*s);const x=c.getContext('2d');if(!x)return null;st=c;sk=k;x.setTransform(s,0,0,s,w/2*s,D.SHAFT*s);
  // rúd menettel és alátéttel
  const R=9;x.fillStyle=G(x,-R,0,R,0,STEEL);x.fillRect(-R,-D.SHAFT,R*2,D.SHAFT+2);x.strokeStyle='rgba(0,0,0,.55)';x.lineWidth=.7;x.beginPath();for(let y=-D.SHAFT;y<0;y+=2.4){x.moveTo(-R,y);x.lineTo(R,y+1.7)}x.stroke();x.strokeStyle='rgba(255,255,255,.2)';x.lineWidth=.35;x.beginPath();for(let y=-D.SHAFT;y<0;y+=2.4){x.moveTo(-R,y+.7);x.lineTo(R,y+2.4)}x.stroke();
  // a rúd lapos teteje: ide ül a bányász
  x.fillStyle='#0a0705';x.fillRect(-R-.9,-D.SHAFT,R*2+1.8,2.3);x.fillStyle=G(x,-R,0,R,0,BRASS);x.fillRect(-R-.5,-D.SHAFT+.3,R*2+1,1.7);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(-R-.5,-D.SHAFT+.3,R*2+1,.35);
  const ring=(y,h,r,L)=>{x.fillStyle='#0a0705';x.fillRect(-r-.35,y-.35,r*2+.7,h+.7);x.fillStyle=G(x,-r,0,r,0,L);x.fillRect(-r,y,r*2,h);x.fillStyle='rgba(255,255,255,.28)';x.fillRect(-r,y,r*2,.35);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(-r,y+h-.5,r*2,.5)};
  ring(-7,2.4,13,BRASS);ring(-4.6,2.2,18,STEEL);
  // gallér: réz perem, sötét tábla a feliratnak, sárga-fekete csík, tokmánygyűrű
  ring(-2.4,3.6,K.W-2,BRASS);x.fillStyle='#0a0705';x.fillRect(-K.W-.4,1,K.W*2+.8,K.H-4.6);x.fillStyle=G(x,-K.W,0,K.W,0,[0,'#1a0d04',.1,'#7a4a18',.28,'#ffd58a',.4,'#d9963c',.68,'#a5651f',.9,'#4a2a0c',1,'#160b03']);x.fillRect(-K.W,1.3,K.W*2,K.H-5.2);
  x.fillStyle=G(x,0,1.3,0,K.H-4,[0,'rgba(255,244,210,.4)',.12,'rgba(255,255,255,0)',.8,'rgba(0,0,0,0)',1,'rgba(40,16,0,.55)']);x.fillRect(-K.W,1.3,K.W*2,K.H-5.2);x.strokeStyle='rgba(60,30,6,.16)';x.lineWidth=.18;x.beginPath();for(let i=-K.W+1;i<K.W;i+=.9){x.moveTo(i,1.6);x.lineTo(i,K.H-4.2)}x.stroke();
  for(const a of[-1,1])for(const y of[3.7,K.H-6.6]){const q=a*(K.W-3.2);x.fillStyle='#3a2006';x.beginPath();x.arc(q,y+.2,1.35,0,T2);x.fill();x.fillStyle='#ffe9b4';x.beginPath();x.arc(q,y,1.05,0,T2);x.fill();x.fillStyle='#b67c2c';x.beginPath();x.arc(q+.2,y+.25,.8,0,T2);x.fill()}
  const y0=K.H-3.7;x.save();x.beginPath();x.rect(-K.W+1,y0,K.W*2-2,2.5);x.clip();x.fillStyle='#e8a91e';x.fillRect(-K.W,y0,K.W*2,2.5);x.fillStyle='#17130e';for(let i=-K.W-3;i<K.W+3;i+=5){x.beginPath();x.moveTo(i,y0+2.5);x.lineTo(i+2.5,y0);x.lineTo(i+5,y0);x.lineTo(i+2.5,y0+2.5);x.fill()}x.fillStyle=G(x,-K.W,0,K.W,0,[0,'rgba(0,0,0,.85)',.25,'rgba(0,0,0,0)',.6,'rgba(0,0,0,.12)',1,'rgba(0,0,0,.85)']);x.fillRect(-K.W,y0,K.W*2,2.5);x.restore();
  x.fillStyle='#0a0705';x.fillRect(-C.W-1.6,C.Y-1.4,C.W*2+3.2,3.8);x.fillStyle=G(x,-C.W-1,0,C.W+1,0,BRASS);x.fillRect(-C.W-1.2,C.Y-1,C.W*2+2.4,3);return c},
 path(x){x.beginPath();x.moveTo(-C.W,C.Y);x.lineTo(C.W,C.Y);x.lineTo(1.1,C.Y+C.H-1.6);x.quadraticCurveTo(0,C.Y+C.H+.8,-1.1,C.Y+C.H-1.6);x.closePath()},
 // előre elkészített rétegek (egyszer, méretenként): b – acélkúp, o – hengeres árnyékolás (a spirálok fölé), g – fénykör
 pre(s){const k=s.toFixed(3);if(pk===k)return LY_;if(typeof document==='undefined')return null;const w=Math.ceil((K.W+3)*2*s),h=Math.ceil((C.H+4)*s),mk=(n,a,b)=>{const c=LY_[n]||(LY_[n]=document.createElement('canvas'));c.width=a;c.height=b;const x=c.getContext('2d');if(!x)return null;x.setTransform(s,0,0,s,a/2,-C.Y*s);return x};
  let x=mk('b',w,h);if(!x)return null;DR.path(x);x.fillStyle=G(x,-C.W,0,C.W,0,STEEL);x.fill();x.fillStyle=G(x,0,C.Y,0,C.Y+C.H,[0,'rgba(0,0,0,.6)',.1,'rgba(0,0,0,.05)',.75,'rgba(0,0,0,.1)',1,'rgba(0,0,0,.45)']);x.fill();
  x=mk('o',w,h);DR.path(x);x.fillStyle=G(x,-C.W,C.Y,C.W*.9,C.Y,[0,'rgba(0,0,0,.72)',.22,'rgba(0,0,0,.1)',.34,'rgba(255,255,255,.2)',.46,'rgba(0,0,0,0)',.75,'rgba(0,0,0,.35)',1,'rgba(0,0,0,.8)']);x.fill();
  const c=LY_.g||(LY_.g=document.createElement('canvas'));c.width=c.height=128;x=c.getContext('2d');const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,220,140,1)');g.addColorStop(.35,'rgba(255,130,30,.6)');g.addColorStop(1,'rgba(255,90,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
  pk=k;return LY_},
 // spirálszalagok a kúp látható oldalán, egyetlen útvonalban (mind a FLUTES él): ph kezdőszög, wd szögszélesség, vv lejtés-magasság (d)
 band(x,ph,wd,vv,col){const N=D.SEG,dv=1.25/N,da=dv*D.TWIST*Math.PI;x.fillStyle=col;x.beginPath();for(let f=0;f<D.FLUTES;f++){const th=ph+f*T2/D.FLUTES;for(let i=0;i<N;i++){const v=i/N,m=(((th+v*D.TWIST*Math.PI)%T2)+T2)%T2;if(m>Math.PI+.12&&m<T2-.12-wd)continue;
   const v2=Math.min(1,v+dv),n=m>Math.PI+.12?m-T2:m,q=v+vv*(1-v)/C.H,q2=v2+vv*(1-v2)/C.H,p1=X_(n,v),p2=X_(n+wd,q),p3=X_(n+da+wd,q2),p4=X_(n+da,v2);if(Math.abs(p1-p2)+Math.abs(p3-p4)<.05)continue;x.moveTo(p1,C.Y+v*C.H);x.lineTo(p2,C.Y+q*C.H);x.lineTo(p3,C.Y+q2*C.H);x.lineTo(p4,C.Y+v2*C.H);x.closePath()}}x.fill()},
 // a keményfém fogak egyik rétege; k: 0 sötét alap, 1 test, 2 csillanás; a hegy közelében izzó fogak külön színt kapnak
 teeth(x,ph,heat,k){const N=D.TEETH;x.fillStyle=k===0?'#120b05':k===1?'#c87630':'rgba(255,240,205,.75)';x.beginPath();for(let i=0;i<D.FLUTES;i++)for(let j=0;j<N;j++){const v=(j+.6)/(N+.6),a=ph+i*T2/D.FLUTES+1.06+v*D.TWIST*Math.PI,m=((a%T2)+T2)%T2;if(m>Math.PI)continue;
   const c=Math.cos(m),o=1-Math.sin(m),X=-c*(hw(v)+.5),y=C.Y+v*C.H,z=1.9*(1-v*.5),l=c<0?1:-1,hot=k===1?Math.max(0,Math.min(1,(heat*1.25-(1-v))*2.2)):0;
   if(hot>.02){x.fill();x.fillStyle=`rgb(${200+55*hot|0},${118+110*hot|0},${48+100*hot|0})`;x.beginPath()}
   if(k===0){x.moveTo(X-z*.95,y-z*.7);x.lineTo(X+z*.95,y-z*.7);x.lineTo(X+l*o*z*1.3,y+z*1.55)}else if(k===1){x.moveTo(X-z*.68,y-z*.45);x.lineTo(X+z*.68,y-z*.45);x.lineTo(X+l*o*z,y+z*1.1)}else{x.moveTo(X-z*.55,y-z*.38);x.lineTo(X-z*.05,y-z*.38);x.lineTo(X+l*o*z*.7,y+z*.7)}
   x.closePath();if(hot>.02){x.fill();x.fillStyle='#c87630';x.beginPath()}}x.fill()},
 // teljes fej; ph: elfordulás (rad), heat: 0…1, t: idő
 draw(x,s,ph,heat,t){const w=x.canvas?x.canvas.width:0,h=x.canvas?x.canvas.height:0;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,w,h);const S=DR.still(s),L=DR.pre(s),ox=w/2,y0=Math.round((D.SHAFT+C.Y)*s);
  if(L)x.drawImage(L.b,Math.round(ox-L.b.width/2),y0);
  x.setTransform(s,0,0,s,ox,D.SHAFT*s);
  DR.band(x,ph,1.02,1.5,'#0b0d0f');DR.band(x,ph+.13,.78,1,'#23282c');DR.band(x,ph+.95,.3,0,'#8a5a24');DR.band(x,ph+.97,.2,0,'#f0c27a');DR.band(x,ph+1.19,.09,0,'#3a2208');
  if(L){x.setTransform(1,0,0,1,0,0);x.drawImage(L.o,Math.round(ox-L.o.width/2),y0);x.setTransform(s,0,0,s,ox,D.SHAFT*s)}
  // izzás a hegytől felfelé: a kúp alsó része, vágás nélkül
  if(heat>0){const k=Math.min(1,heat*1.1),y=C.Y+C.H*(1-k),b=C.Y+C.H,r=C.W*k;x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,.35+heat*.75);x.fillStyle=G(x,0,y,0,b,HEAT);x.beginPath();x.moveTo(-r,y);x.lineTo(r,y);x.lineTo(1.1,b-1.6);x.quadraticCurveTo(0,b+.8,-1.1,b-1.6);x.closePath();x.fill();x.globalAlpha=1;x.globalCompositeOperation='source-over'}
  DR.teeth(x,ph,heat,0);DR.teeth(x,ph,heat,1);DR.teeth(x,ph,heat,2);
  if(S){x.setTransform(1,0,0,1,0,0);x.drawImage(S,ox-S.width/2,0);x.setTransform(s,0,0,s,ox,D.SHAFT*s)}
  // a tokmánygyűrű körbefutó csavarjai (a gyűrű maga a mozdulatlan rétegen van)
  for(let k=0;k<2;k++){x.fillStyle=k?'#ffe6a8':'#2b1604';x.beginPath();for(let i=0;i<D.BOLTS;i++){const m=((ph+i*T2/D.BOLTS)%T2+T2)%T2;if(m>Math.PI)continue;const X=-Math.cos(m)*C.W,r=.85*(.35+.65*Math.sin(m));if(k){x.moveTo(X+r*.4,C.Y+.35);x.ellipse(X-r*.15,C.Y+.35,r*.55,.5,0,0,T2)}else{x.moveTo(X+r,C.Y+.55);x.ellipse(X,C.Y+.55,r,.9,0,0,T2)}}x.fill()}
  // fénykör a hegynél
  if(L){const gy=C.Y+C.H-2,gr=7+heat*26+Math.sin(t*5)*.6;x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,.35+heat*.55);x.drawImage(L.g,-gr,gy-gr,gr*2,gr*2);x.globalAlpha=1;x.globalCompositeOperation='source-over'}}
};
W.MMDR=DR;
})(typeof window!=='undefined'?window:globalThis);
