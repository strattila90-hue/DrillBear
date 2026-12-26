/* render/saknussemm.js – Saknussemm barlangjának képe (v7.81): gránitlap az „A. S.” véséssel, csorba rozsdás tőr a homokban, alagút szája.
   Egyszer sül egy vászonra; képkockánként egyetlen kép és egy halvány csillanás. Használja: js/caves.js, js/cutscene.js. */
(function(W){
'use strict';
const D=W.SAKDATA,A=D.ART,PI2=Math.PI*2;
const h=n=>{const s=Math.sin(n*12.9898+4.1)*43758.5453;return s-Math.floor(s)};
let pic=null,bad=false;
const poly=(x,P)=>{x.beginPath();for(let i=0;i<P.length;i+=2)i?x.lineTo(P[i],P[i+1]):x.moveTo(P[i],P[i+1]);x.closePath()};
// vésett vonal: sötét árok, alul-jobbra megvilágított él
const carve=(x,P,w)=>{const run=(dx,dy,c,k)=>{x.strokeStyle=c;x.lineWidth=w*k;x.beginPath();for(let i=0;i<P.length;i+=2)i?x.lineTo(P[i]+dx,P[i+1]+dy):x.moveTo(P[i]+dx,P[i+1]+dy);x.stroke()};
 run(.13,.13,'rgba(236,214,180,.55)',1);run(0,0,'#15100d',1);run(-.05,-.06,'#050403',.5)};
// szikla: szabálytalan tömb világos felső és sötét alsó lapokkal
function boulder(x,px,py,r,sd,c){const n=9,P=[];for(let i=0;i<n;i++){const a=i/n*PI2+h(sd)*2,q=r*(.78+.34*h(sd+i*1.3));P.push(px+Math.cos(a)*q*1.15,py+Math.sin(a)*q*.85)}
 x.fillStyle=c;poly(x,P);x.fill();x.save();x.clip();const ox=px-r*.12,oy=py-r*.15;for(let i=0;i<n;i++){const j=(i+1)%n,my=(P[i*2+1]+P[j*2+1])/2-py;x.fillStyle=my<0?`rgba(255,214,160,${.2*-my/r+.03*h(sd+i)})`:`rgba(0,0,0,${.5*my/r+.1*h(sd+i)})`;poly(x,[ox,oy,P[i*2],P[i*2+1],P[j*2],P[j*2+1]]);x.fill()}x.restore();x.strokeStyle='rgba(12,8,6,.6)';x.lineWidth=.1;poly(x,P);x.stroke()}
const COL=['#5b4a3e','#4a3b32','#665447','#52423a'];
function tunnel(x){const[tx,rx,ry]=A.TUN,by=A.SAND+.4;
 for(let i=0;i<26;i++){const a=Math.PI*(1+i/25),o=1.3+2.6*h(i+31);boulder(x,tx+Math.cos(a)*(rx+o),by+Math.sin(a)*(ry+o*.8),1.3+1.3*h(i+5),i*7.1+2,COL[i%4])}
 const P=[];for(let i=0;i<=16;i++){const a=Math.PI*(1+i/16),k=.86+.26*h(i*2.7+8);P.push(tx+Math.cos(a)*rx*k,by+Math.sin(a)*ry*k)}
 x.fillStyle='#241a15';poly(x,P);x.fill();x.save();x.clip();const g=x.createRadialGradient(tx+.5,by-ry*.35,.2,tx+.5,by-ry*.4,ry*.95);g.addColorStop(0,'#000');g.addColorStop(.72,'#050303');g.addColorStop(1,'rgba(5,3,3,0)');x.fillStyle=g;x.fillRect(tx-rx*2,by-ry*2,rx*4,ry*2);x.restore()}
// a gránitlap a sziklafal része: széles, letört szélű, körülötte sziklatömbök
function slab(x){const[sx,w,hh]=A.SLAB,b=A.SAND+.8,t=b-hh,l=sx-w/2,r=sx+w/2;
 for(let i=0;i<22;i++){const u=i/21;boulder(x,l-2.2+u*(w+4.4),t+1.6-2.2*Math.sin(u*Math.PI)+h(i+60)*1.4,1.7+1.2*h(i+61),i*5.3+90,COL[(i+1)%4])}
 for(let i=0;i<12;i++){const s=i&1?1:-1;boulder(x,sx+s*(w/2+1.2+h(i+70)*1.6),t+3+(i>>1)*2,1.7+h(i+71),i*3.9+140,COL[i%4])}
 const P=[l-.2,b,l+.5,b-2.6,l-.3,b-5,l+.7,b-7.4,l+.2,t+2.4,l+1.9,t+1.5,l+2.6,t+.4,sx-2.2,t+.7,sx+.6,t-.1,sx+3,t+.5,r-1.7,t+.2,r-.9,t+1.9,r+.3,t+2.8,r-.4,b-6.2,r+.4,b-3.8,r-.3,b-1.9,r+.3,b];
 const g=x.createLinearGradient(l,t,r,b);g.addColorStop(0,'#b39c88');g.addColorStop(.5,'#8b7667');g.addColorStop(1,'#4d4037');x.fillStyle=g;poly(x,P);x.fill();x.save();x.clip();
 // nagy, halvány lapok, majd gránitszemcsék
 for(let i=0;i<9;i++){const px=l+h(i+200)*w,py=t+h(i+210)*hh,s=2+3*h(i+220);x.fillStyle=i%2?'rgba(255,226,190,.07)':'rgba(20,12,8,.13)';poly(x,[px-s,py-s*.4,px+s*.3,py-s*.7,px+s,py+s*.2,px-s*.2,py+s*.6]);x.fill()}
 for(let i=0;i<1500;i++){const q=h(i*1.7);x.fillStyle=q<.35?'rgba(34,24,20,.42)':q<.7?'rgba(228,206,184,.3)':'rgba(160,98,80,.34)';const s=.05+.13*h(i+.5);x.fillRect(l-1+h(i*3.1)*(w+2),t-1+h(i*5.3)*(hh+2),s*1.2,s*.8)}
 x.lineCap='round';x.lineJoin='round';carve(x,[l+.4,t+3.4,l+1.6,t+4.3,l+1.3,t+5.6,l+2.2,t+6.5],.1);carve(x,[sx+2.6,t+.4,sx+2.2,t+1.4,sx+2.8,t+2.1],.1);
 // A. S. – kézzel, tőrrel vésve: minden húzás kétszer, kissé elcsúszva
 const y=t+3.3,H=5.4,c=sx-.1,two=(Q,k)=>{carve(x,Q,k);carve(x,Q.map((v,i)=>v+(h(i+Q[0])-.5)*.22),k*.55)};
 two([c-5.2,y+H+.1,c-4.3,y+3.1,c-3.2,y+.1],.42);two([c-3.45,y-.25,c-2.4,y+2.6,c-1.5,y+H],.46);two([c-4.75,y+H*.63,c-1.9,y+H*.57],.34);
 two([c-.65,y+H-.35,c-.45,y+H-.1],.5);
 two([c+4.1,y+1.05,c+3.3,y+.2,c+2.1,y+.2,c+1.3,y+1.2,c+1.7,y+2.3,c+3.1,y+3,c+4,y+4,c+3.5,y+5.1,c+2.2,y+H,c+.95,y+4.6],.44);
 two([c+5,y+H-.3,c+5.2,y+H-.05],.5);
 const f=x.createLinearGradient(0,t,0,b);f.addColorStop(0,'rgba(255,222,170,.14)');f.addColorStop(.5,'rgba(0,0,0,0)');f.addColorStop(1,'rgba(0,0,0,.45)');x.fillStyle=f;x.fillRect(l-1,t-1,w+2,hh+2);x.restore();
 x.strokeStyle='rgba(16,10,8,.75)';x.lineWidth=.16;poly(x,P);x.stroke()}
function sand(x){const w=A.W/2,b=A.H/2,g=x.createLinearGradient(0,A.SAND-.5,0,b);g.addColorStop(0,'#b3946a');g.addColorStop(.3,'#836744');g.addColorStop(1,'#35261a');x.fillStyle=g;x.beginPath();x.moveTo(-w,b);for(let i=0;i<=52;i++){const q=-w+i;x.lineTo(q,A.SAND+.28*Math.sin(q*.55)+.16*Math.sin(q*1.7))}x.lineTo(w,b);x.closePath();x.fill();
 for(let i=0;i<420;i++){x.fillStyle=i%2?'rgba(240,214,164,.35)':'rgba(50,34,20,.35)';x.fillRect(-w+h(i*2.3)*A.W,A.SAND+.45+h(i*4.1)*4,.12,.08)}
 x.strokeStyle='rgba(60,42,26,.45)';x.lineWidth=.1;for(let i=0;i<9;i++){const px=-20+i*4.7,py=A.SAND+.9+h(i)*1.8;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+1.5,py-.35,px+3.1,py+.05);x.stroke()}}
// a tőr a markolat felől a hegyig (lefelé), a hegye a homokban
function dagger(x){const[dx,L,a]=A.DAG;x.save();x.translate(dx,A.SAND+.75);x.rotate(a);x.scale(A.DAGK,A.DAGK);x.translate(0,-L);const bl=1.75,w=.36;
 let g=x.createLinearGradient(-w,0,w,0);g.addColorStop(0,'#5b5a58');g.addColorStop(.42,'#c9c4ba');g.addColorStop(.5,'#ece6d8');g.addColorStop(.54,'#7c7872');g.addColorStop(1,'#3f3b38');x.fillStyle=g;
 poly(x,[-w,bl,-w*.94,2.6,-w*.62,2.72,-w*.88,2.9,-w*.78,3.7,-w*.5,3.82,-w*.66,4,0,L,w*.62,4.05,w*.36,3.9,w*.7,3.72,w*.84,3,w*.55,2.86,w*.92,2.68,w,bl]);x.fill();
 x.save();x.globalCompositeOperation='source-atop';x.clip();for(let i=0;i<70;i++){x.fillStyle=['rgba(140,62,22,.6)','rgba(92,40,18,.6)','rgba(186,96,40,.45)'][i%3];x.beginPath();x.ellipse((h(i)-.5)*2*w,bl+h(i*2.9)*(L-bl),.05+.13*h(i+7),.04+.1*h(i+9),h(i)*3,0,PI2);x.fill()}x.restore();
 g=x.createLinearGradient(0,bl-.3,0,bl+.1);g.addColorStop(0,'#c08a4a');g.addColorStop(1,'#5b3818');x.fillStyle=g;poly(x,[-1.15,bl-.38,-.95,bl-.2,.95,bl-.2,1.15,bl-.38,1.25,bl-.02,.4,bl+.1,-.4,bl+.1,-1.25,bl-.02]);x.fill();
 x.fillStyle='#3a2216';x.fillRect(-.2,.42,.4,bl-.62);x.strokeStyle='#a9793f';x.lineWidth=.07;for(let i=0;i<7;i++){x.beginPath();x.moveTo(-.2,.58+i*.16);x.lineTo(.2,.49+i*.16);x.stroke()}
 g=x.createRadialGradient(-.1,.1,.02,0,.2,.36);g.addColorStop(0,'#eec582');g.addColorStop(1,'#6d4319');x.fillStyle=g;x.beginPath();x.arc(0,.2,.32,0,PI2);x.fill();x.restore()}
const R={A,
 // a sütött kép; null, ha nincs vászon
 img(){if(pic||bad)return pic;try{const c=document.createElement('canvas');c.width=A.W*A.PPM;c.height=A.H*A.PPM;const x=c.getContext('2d');if(!x){bad=true;return null}
  x.translate(c.width/2,c.height/2);x.scale(A.PPM,A.PPM);tunnel(x);slab(x);sand(x);dagger(x);
  // homokkupac a penge tövénél
  const px=A.DAG[0];x.fillStyle='#8f7049';x.beginPath();x.ellipse(px,A.SAND+.95,1,.36,0,0,PI2);x.fill();pic=c}catch(e){bad=true}return pic},
 // cx, cy: a barlang közepe (képpont), K: képpont/m
 draw(x,cx,cy,K,T){const c=R.img();if(!c)return false;x.drawImage(c,cx-A.W/2*K,cy-A.H/2*K,A.W*K,A.H*K);
  const u=(T%D.GLINT_S)/.7;if(u<1&&u>=0){const[dx,L,a]=A.DAG,r=(.25+.5*Math.sin(u*Math.PI))*K,q=(L-2.2-u*.6)*A.DAGK,gx=cx+(dx+Math.sin(a)*q)*K,gy=cy+(A.SAND+.75-Math.cos(a)*q)*K;x.globalAlpha=Math.sin(u*Math.PI)*.8;x.strokeStyle='#fff3d4';x.lineWidth=Math.max(1,K*.08);x.beginPath();x.moveTo(gx-r,gy);x.lineTo(gx+r,gy);x.moveTo(gx,gy-r);x.lineTo(gx,gy+r);x.stroke();x.globalAlpha=1}
  return true}};
W.SAKR=R;
})(typeof window!=='undefined'?window:globalThis);
