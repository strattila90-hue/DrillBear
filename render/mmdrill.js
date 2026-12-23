/* DrillBear – a főmenü óriás fúrófejének rajza: olajos rúd, sárgaréz-acél gallér, forgó spirálélű kúp keményfém fogakkal, izzás a hegytől felfelé.
   A mozdulatlan részek (rúd, gallér) egyszer készülnek; a kúp képkockánként. Csak rajzol. Adatok: data/mmdrill.js (MMDDATA). */
(function(W){'use strict';
const D=W.MMDDATA;if(!D)return;
const T2=Math.PI*2,C=D.CONE,K=D.COL,hw=v=>C.W*(1-v);
const G=(x,a,b,c,d,L)=>{const g=x.createLinearGradient(a,b,c,d);for(let i=0;i<L.length;i+=2)g.addColorStop(L[i],L[i+1]);return g};
const STEEL=[0,'#14171a',.1,'#4c5359',.27,'#cfd6da',.38,'#8b9398',.62,'#535a60',.86,'#23272b',1,'#0b0d0f'],BRASS=[0,'#2f1a06',.12,'#8c5c1e',.3,'#ffe7ab',.42,'#d4a359',.7,'#8a5a1c',1,'#2a1605'];
let st=null,sk='';
// v: 0 a kúp teteje … 1 a hegy; a: elfordulás
const DR={
 // állandó rész; s: px/egység, a rajz közepe a vízszintes 0
 still(s){const k=s.toFixed(3);if(st&&sk===k)return st;const c=st&&st.getContext?st:document.createElement('canvas'),w=(K.W+3)*2;c.width=Math.ceil(w*s);c.height=Math.ceil((D.SHAFT+K.H+2)*s);const x=c.getContext('2d');if(!x)return null;st=c;sk=k;x.setTransform(s,0,0,s,w/2*s,D.SHAFT*s);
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
  const y0=K.H-3.7;x.save();x.beginPath();x.rect(-K.W+1,y0,K.W*2-2,2.5);x.clip();x.fillStyle='#e8a91e';x.fillRect(-K.W,y0,K.W*2,2.5);x.fillStyle='#17130e';for(let i=-K.W-3;i<K.W+3;i+=5){x.beginPath();x.moveTo(i,y0+2.5);x.lineTo(i+2.5,y0);x.lineTo(i+5,y0);x.lineTo(i+2.5,y0+2.5);x.fill()}x.fillStyle=G(x,-K.W,0,K.W,0,[0,'rgba(0,0,0,.85)',.25,'rgba(0,0,0,0)',.6,'rgba(0,0,0,.12)',1,'rgba(0,0,0,.85)']);x.fillRect(-K.W,y0,K.W*2,2.5);x.restore();return c},
 path(x){x.beginPath();x.moveTo(-C.W,C.Y);x.lineTo(C.W,C.Y);x.lineTo(1.1,C.Y+C.H-1.6);x.quadraticCurveTo(0,C.Y+C.H+.8,-1.1,C.Y+C.H-1.6);x.closePath()},
 // egy spirálszalag a kúp látható oldalán: th kezdőszög, wd szögszélesség, vv lejtés-magasság
 band(x,th,wd,vv,col){const N=64;x.fillStyle=col;x.beginPath();let on=false;for(let i=0;i<N;i++){const v=i/N,a=th+v*D.TWIST*Math.PI,m=((a%T2)+T2)%T2;if(m>Math.PI+.12&&m<T2-.12-wd){continue}
   const v2=(i+1.25)/N,b=a+(v2-v)*D.TWIST*Math.PI,X=(q,vq)=>-Math.cos(Math.max(0,Math.min(Math.PI,q)))*hw(Math.min(1,vq)),n=m>Math.PI+.12?m-T2:m,d=b-a,y=C.Y+v*C.H,y2=C.Y+v2*C.H,p1=X(n,v),p2=X(n+wd,v),p3=X(n+d+wd,v2),p4=X(n+d,v2);if(Math.abs(p1-p2)+Math.abs(p3-p4)<.05)continue;x.moveTo(p1,y);x.lineTo(p2,y+vv*(1-v));x.lineTo(p3,y2+vv*(1-v2));x.lineTo(p4,y2);x.closePath()}x.fill()},
 // teljes fej; ph: elfordulás (rad), heat: 0…1, t: idő
 draw(x,s,ph,heat,t){const w=x.canvas?x.canvas.width:0,h=x.canvas?x.canvas.height:0;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);const S=DR.still(s),ox=w/2;
  x.setTransform(s,0,0,s,ox,D.SHAFT*s);x.globalAlpha=1;x.globalCompositeOperation='source-over';
  // tokmánygyűrű a kúp tetején, körbefutó csavarokkal
  x.save();DR.path(x);x.fillStyle=G(x,-C.W,0,C.W,0,STEEL);x.fill();x.clip();x.fillStyle=G(x,0,C.Y,0,C.Y+C.H,[0,'rgba(0,0,0,.6)',.1,'rgba(0,0,0,.05)',.75,'rgba(0,0,0,.1)',1,'rgba(0,0,0,.45)']);x.fillRect(-C.W,C.Y,C.W*2,C.H);
  const st1=T2/D.FLUTES;for(let i=0;i<D.FLUTES;i++){const a=ph+i*st1;DR.band(x,a,1.02,1.5,'#0b0d0f');DR.band(x,a+.13,.78,1,'#23282c');DR.band(x,a+.95,.3,0,'#8a5a24');DR.band(x,a+.97,.2,0,'#f0c27a');DR.band(x,a+1.19,.09,0,'#3a2208')}
  // hengeres árnyékolás a spirálokra is
  x.fillStyle=G(x,-C.W,C.Y,C.W*.9,C.Y,[0,'rgba(0,0,0,.72)',.22,'rgba(0,0,0,.1)',.34,'rgba(255,255,255,.2)',.46,'rgba(0,0,0,0)',.75,'rgba(0,0,0,.35)',1,'rgba(0,0,0,.8)']);x.fillRect(-C.W,C.Y,C.W*2,C.H);
  // izzás a hegytől felfelé
  if(heat>0){const y=C.Y+C.H*(1-Math.min(1,heat)*1.1),b=C.Y+C.H;x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,.35+heat*.75);x.fillStyle=G(x,0,y,0,b,[0,'rgba(120,10,0,0)',.35,'rgba(215,50,6,.6)',.75,'rgba(255,140,30,.85)',1,'rgba(255,236,170,1)']);x.fillRect(-C.W,y,C.W*2,b-y);x.globalAlpha=1;x.globalCompositeOperation='source-over'}
  x.restore();
  // keményfém fogak a spirálélen (a szélen kiállnak)
  const N=D.TEETH;for(let i=0;i<D.FLUTES;i++)for(let j=0;j<N;j++){const v=(j+.6)/(N+.6),a=ph+i*st1+1.06+v*D.TWIST*Math.PI,m=((a%T2)+T2)%T2;if(m>Math.PI)continue;const f=Math.sin(m),X=-Math.cos(m)*(hw(v)+.5),y=C.Y+v*C.H,z=(1.9*(1-v*.5)),l=Math.cos(m)<0?1:-1,o=1-f,hot=Math.max(0,Math.min(1,(heat*1.25-(1-v))*2.2));
   x.fillStyle='#120b05';x.beginPath();x.moveTo(X-z*.95,y-z*.7);x.lineTo(X+z*.95,y-z*.7);x.lineTo(X+l*o*z*1.3,y+z*1.55);x.fill();x.fillStyle=hot>.02?`rgb(${200+55*hot|0},${118+110*hot|0},${48+100*hot|0})`:'#c87630';x.beginPath();x.moveTo(X-z*.68,y-z*.45);x.lineTo(X+z*.68,y-z*.45);x.lineTo(X+l*o*z,y+z*1.1);x.fill();x.fillStyle='rgba(255,240,205,.75)';x.beginPath();x.moveTo(X-z*.55,y-z*.38);x.lineTo(X-z*.05,y-z*.38);x.lineTo(X+l*o*z*.7,y+z*.7);x.fill()}
  // tokmány alja és a körbefutó csavarok
  x.fillStyle='#0a0705';x.fillRect(-C.W-1.6,C.Y-1.4,C.W*2+3.2,3.8);x.fillStyle=G(x,-C.W-1,0,C.W+1,0,BRASS);x.fillRect(-C.W-1.2,C.Y-1,C.W*2+2.4,3);for(let i=0;i<14;i++){const m=((ph+i*T2/14)%T2+T2)%T2;if(m>Math.PI)continue;const X=-Math.cos(m)*C.W,r=.85*(.35+.65*Math.sin(m));x.fillStyle='#2b1604';x.beginPath();x.ellipse(X,C.Y+.55,r,.9,0,0,T2);x.fill();x.fillStyle='#ffe6a8';x.beginPath();x.ellipse(X-r*.15,C.Y+.35,r*.55,.5,0,0,T2);x.fill()}
  // fénykör a hegynél
  const gy=C.Y+C.H-2,gr=7+heat*26+Math.sin(t*5)*.6,g=x.createRadialGradient(0,gy,0,0,gy,gr);g.addColorStop(0,'rgba(255,220,140,'+(.35+heat*.55).toFixed(3)+')');g.addColorStop(.35,'rgba(255,130,30,'+(.2+heat*.35).toFixed(3)+')');g.addColorStop(1,'rgba(255,90,0,0)');x.globalCompositeOperation='lighter';x.fillStyle=g;x.fillRect(-gr,gy-gr,gr*2,gr*2);x.globalCompositeOperation='source-over';
  if(S){x.setTransform(1,0,0,1,0,0);x.drawImage(S,ox-S.width/2,0)}}
};
W.MMDR=DR;
})(typeof window!=='undefined'?window:globalThis);
