/* DrillBear™ – a régi könyv csukott fedele (v7.42): kopott bőr, aranyozás, rézsarkok, a medalionban kristályok a láva fölött – ugyanaz a kötet, mint a kisfilmben.
   Nyitáskor egyszer rajzolódik ki háttérvászonra; az átfordulását a render/pageturn.js végzi. */
(function(W){
'use strict';
const h=W.FTL.h,n1=W.FTL.n1,TAU=Math.PI*2,GOLD=[0,'#f6dd9b',.45,'#c9933e',1,'#8a5a1e'];
const rr=(q,x,y,w,H,r)=>{q.beginPath();q.moveTo(x+r,y);q.arcTo(x+w,y,x+w,y+H,r);q.arcTo(x+w,y+H,x,y+H,r);q.arcTo(x,y+H,x,y,r);q.arcTo(x,y,x+w,y,r);q.closePath()};
const lin=(q,x0,y0,x1,y1,s)=>{const g=q.createLinearGradient(x0,y0,x1,y1);for(let i=0;i<s.length;i+=2)g.addColorStop(s[i],s[i+1]);return g};
const rad=(q,x,y,r,s)=>{const g=q.createRadialGradient(x,y,0,x,y,r);for(let i=0;i<s.length;i+=2)g.addColorStop(s[i],s[i+1]);return g};
const poly=(q,P,c)=>{q.beginPath();for(let i=0;i<P.length;i+=2)i?q.lineTo(P[i],P[i+1]):q.moveTo(P[i],P[i+1]);q.closePath();q.fillStyle=c;q.fill()};
// hatszögű kristály: a talpa (x,y), s: félszélesség, l: hossz, t: dőlés; három lap és a csúcs lapjai
const prism=(q,x,y,s,l,t,a,b,c)=>{q.save();q.translate(x,y);q.rotate(t);const e=s*1.5;poly(q,[-s,0,-s,-l,-s*.38,-l+e*.3,-s*.38,0],b);poly(q,[-s*.38,0,-s*.38,-l+e*.3,s*.45,-l+e*.36,s*.45,0],a);poly(q,[s*.45,0,s*.45,-l+e*.36,s,-l-e*.1,s,0],c);poly(q,[-s,-l,s*.1,-l-e*1.25,-s*.38,-l+e*.3],a);poly(q,[-s*.38,-l+e*.3,s*.1,-l-e*1.25,s*.45,-l+e*.36],'#d8fff2');poly(q,[s*.45,-l+e*.36,s*.1,-l-e*1.25,s,-l-e*.1],b);
 q.globalAlpha=.55;q.fillStyle='#f2fffb';q.fillRect(-s*.3,-l+e*.4,s*.12,l*.72);q.restore()};
// aranyozás: süllyesztett vonal (sötét perem, arany, fény)
const gilt=(q,path,lw,g)=>{q.lineJoin='miter';q.strokeStyle='rgba(20,8,2,.75)';q.lineWidth=lw*2.1;path();q.stroke();q.strokeStyle=g;q.lineWidth=lw;path();q.stroke()};
const COVER={
 front(q,w,H){const k=w/360,gd=lin(q,0,0,w,H,GOLD);q.save();q.fillStyle=lin(q,0,0,w*.9,H,[0,'#7d4728',.4,'#5b3019',1,'#371b0c']);rr(q,0,0,w,H,8*k);q.fill();q.save();q.clip();
  // a bőr foltjai, szemcséje, karcai
  for(let i=0;i<16;i++){const x=h(i)*w,y=h(i+20)*H,r=(60+130*h(i+40))*k;q.fillStyle=rad(q,x,y,r,i%2?[0,'rgba(20,8,2,.24)',1,'rgba(20,8,2,0)']:[0,'rgba(214,140,84,.16)',1,'rgba(214,140,84,0)']);q.fillRect(x-r,y-r,r*2,r*2)}
  for(let i=0;i<1700;i++){const x=h(i*1.7+3)*w,y=h(i*2.3+9)*H,r=(.6+1.7*h(i+5))*k;q.fillStyle=i%3?'rgba(18,7,2,.2)':'rgba(255,190,130,.09)';q.fillRect(x,y,r*1.5,r)}
  q.lineCap='round';for(let i=0;i<15;i++){const x=h(i+70)*w,y=h(i+90)*H,a=n1(i*3.7)*1.2,l=(14+46*h(i+50))*k;q.strokeStyle=i%2?'rgba(232,168,116,.17)':'rgba(16,6,2,.3)';q.lineWidth=(.7+h(i))*k;q.beginPath();q.moveTo(x,y);q.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);q.stroke()}
  // kopott szélek
  for(let i=0;i<4;i++){q.strokeStyle='rgba(206,140,92,.13)';q.lineWidth=[26,15,8,3][i]*k;rr(q,0,0,w,H,8*k);q.stroke()}
  // a gerinc hajtása
  q.fillStyle=lin(q,0,0,w*.12,0,[0,'rgba(14,5,1,.7)',.34,'rgba(255,190,130,.14)',.62,'rgba(14,5,1,.66)',.76,'rgba(255,200,140,.2)',1,'rgba(0,0,0,0)']);q.fillRect(0,0,w*.12,H);q.restore();
  // kettős aranykeret, homorú sarkokkal
  const x0=w*.13,y0=26*k,x1=w-26*k,y1=H-26*k,frame=(d,r)=>()=>{q.beginPath();q.moveTo(x0+d+r,y0+d);q.lineTo(x1-d-r,y0+d);q.arc(x1-d,y0+d,r,Math.PI,Math.PI/2,true);q.lineTo(x1-d,y1-d-r);q.arc(x1-d,y1-d,r,-Math.PI/2,Math.PI,true);q.lineTo(x0+d+r,y1-d);q.arc(x0+d,y1-d,r,0,-Math.PI/2,true);q.lineTo(x0+d,y0+d+r);q.arc(x0+d,y0+d,r,Math.PI/2,0,true);q.closePath()};gilt(q,frame(0,30*k),2.6*k,gd);gilt(q,frame(8*k,30*k),1*k,gd);
  // medalion
  const cx=(x0+x1)/2,cy=H*.45,a=(x1-x0)*.36,b=Math.min(a*1.32,H*.3);q.save();q.beginPath();q.ellipse(cx,cy,a,b,0,0,TAU);q.fillStyle=rad(q,cx,cy+b*.5,b*1.7,[0,'#5a1f10',.45,'#2a1210',1,'#0b0608']);q.fill();q.clip();
  for(let i=0;i<9;i++){const u=i/8*2-1,l=b*(.2+.32*h(i+3))*(1-.5*u*u);poly(q,[cx+a*u-14*k,cy-b*1.02,cx+a*u+14*k,cy-b*1.02,cx+a*u+4*k*n1(i*5),cy-b*Math.sqrt(1-Math.min(.96,u*u))+l*.62],i%2?'#1c1012':'#2a181a')}
  q.fillStyle=rad(q,cx,cy+b*.86,a*1.25,[0,'rgba(255,214,110,.95)',.3,'rgba(255,140,40,.75)',.7,'rgba(200,50,14,.3)',1,'rgba(120,20,6,0)']);q.fillRect(cx-a,cy-b,a*2,b*2);
  prism(q,cx-a*.4,cy+b*.62,a*.12,b*.62,-.3,'#48a79a','#2f8079','#1b4f50');prism(q,cx+a*.46,cy+b*.62,a*.11,b*.56,.34,'#3f9c92','#2b7772','#174648');prism(q,cx+a*.2,cy+b*.66,a*.13,b*.86,.13,'#5cc0b0','#3a938a','#205a5a');prism(q,cx-a*.12,cy+b*.68,a*.17,b*1.06,-.05,'#74d8c6','#45a89c','#256a68');prism(q,cx+a*.02,cy+b*.74,a*.09,b*.42,.06,'#8fe9d8','#58bcae','#2f7d79');
  // a láva felszíne izzó repedésekkel
  q.beginPath();q.moveTo(cx-a,cy+b);for(let i=0;i<=22;i++){const u=i/22;q.lineTo(cx-a+2*a*u,cy+b*(.62+.05*Math.sin(u*9)+.045*n1(u*13+2)))}q.lineTo(cx+a,cy+b);q.closePath();q.fillStyle=lin(q,0,cy+b*.55,0,cy+b,[0,'#ffd66b',.22,'#f6861f',.6,'#c4340f',1,'#6d1206']);q.fill();
  for(let i=0;i<12;i++){const u=h(i+11)*1.7-.85,v=.72+.24*h(i+31),r=(5+9*h(i+7))*k;q.fillStyle='rgba(70,14,6,.75)';q.beginPath();q.ellipse(cx+a*u,cy+b*v,r*1.7,r*.5,0,0,TAU);q.fill();q.fillStyle='rgba(255,226,120,.8)';q.fillRect(cx+a*u-r*1.2,cy+b*v+r*.5,r*2.2,1.1*k)}
  for(let i=0;i<26;i++){const u=h(i+61)*1.6-.8,v=h(i+81)*1.35-.75,r=(.7+1.3*h(i+2))*k;q.globalAlpha=.35+.6*h(i);q.fillStyle=v>.1?'#ffc85a':'#bff7e8';q.beginPath();q.arc(cx+a*u,cy+b*v,r,0,TAU);q.fill()}q.globalAlpha=1;q.fillStyle=rad(q,cx-a*.4,cy-b*.6,b,[0,'rgba(255,255,255,.12)',1,'rgba(255,255,255,0)']);q.fillRect(cx-a,cy-b,2*a,2*b);q.restore();
  gilt(q,()=>{q.beginPath();q.ellipse(cx,cy,a+4*k,b+4*k,0,0,TAU)},7*k,gd);for(let i=0;i<44;i++){const t=i/44*TAU,x=cx+Math.cos(t)*(a+13*k),y=cy+Math.sin(t)*(b+13*k);q.fillStyle='rgba(20,8,2,.7)';q.beginPath();q.arc(x+.8*k,y+1*k,2.6*k,0,TAU);q.fill();q.fillStyle=gd;q.beginPath();q.arc(x,y,2.1*k,0,TAU);q.fill()}
  // alul aranyozott fúrófej, felül csillag
  const fy=Math.min(cy+b+(y1-cy-b)*.3,y1-92*k),bit=(o,c)=>{q.fillStyle=c;q.save();q.translate(cx+o,fy+o);q.fillRect(-13*k,0,26*k,8*k);for(let i=0;i<5;i++){const s=(21-i*4)*k,y=(11+i*11)*k;q.beginPath();q.moveTo(-s,y);q.lineTo(s,y+4*k);q.lineTo(s-3*k,y+10*k);q.lineTo(-s+3*k,y+6*k);q.closePath();q.fill()}q.restore()};if(y1-cy-b>110*k){bit(1.4*k,'rgba(18,7,2,.8)');bit(0,gd)}
  const sy=(y0+cy-b)/2+3*k,star=(o,c)=>{q.fillStyle=c;for(let i=0;i<8;i++){const t=i*TAU/16*2,r=(i&1?13:26)*k;q.beginPath();q.moveTo(cx+o+Math.cos(t)*r,sy+o+Math.sin(t)*r);q.lineTo(cx+o+Math.cos(t+.39)*5.5*k,sy+o+Math.sin(t+.39)*5.5*k);q.lineTo(cx+o+Math.cos(t-.39)*5.5*k,sy+o+Math.sin(t-.39)*5.5*k);q.closePath();q.fill()}};if(cy-b-y0>70*k){star(1.4*k,'rgba(18,7,2,.8)');star(0,gd)}
  // rézsarkok szegecsekkel
  for(const[X,Y,i,j]of[[w,0,-1,1],[w,H,-1,-1]]){const s=62*k,p=o=>{q.beginPath();q.moveTo(X+i*o,Y+j*o);q.lineTo(X+i*(s+o),Y+j*o);q.quadraticCurveTo(X+i*(s*.52+o),Y+j*(s*.2+o),X+i*(s*.46+o),Y+j*(s*.46+o));q.quadraticCurveTo(X+i*(s*.2+o),Y+j*(s*.52+o),X+i*o,Y+j*(s+o));q.closePath()};q.save();rr(q,0,0,w,H,8*k);q.clip();q.fillStyle='rgba(12,4,1,.55)';p(3*k);q.fill();q.fillStyle=lin(q,X,Y,X+i*s,Y+j*s,[0,'#f7dc92',.4,'#cf9a45',1,'#7a4f1b']);p(0);q.fill();q.strokeStyle='rgba(60,32,8,.8)';q.lineWidth=1.2*k;q.stroke();
   for(const[u,v]of[[.2,.2],[.62,.12],[.12,.62]]){q.fillStyle='#5a3812';q.beginPath();q.arc(X+i*s*u,Y+j*s*v,4.2*k,0,TAU);q.fill();q.fillStyle='#ffe9b4';q.beginPath();q.arc(X+i*s*u-1*k,Y+j*s*v-1.1*k,2*k,0,TAU);q.fill()}q.restore()}
  q.fillStyle=rad(q,w*.45,H*.36,Math.hypot(w,H)*.75,[0,'rgba(255,200,130,.1)',.5,'rgba(0,0,0,0)',1,'rgba(6,2,0,.5)']);rr(q,0,0,w,H,8*k);q.fill();q.restore()},
 // a fedél belseje: fésült márványpapír, a szélén bőrszegély
 inside(q,w,H){const k=w/360,m=13*k,CO=['#6f3a26','#a8703f','#2f4a45','#c79a5e','#51241a','#8a5a34'];q.save();q.beginPath();q.rect(m,m,w-m,H-2*m);q.clip();q.fillStyle='#51241a';q.fillRect(0,0,w,H);q.lineJoin='round';
  // egymásra húzott, csúcsos hullámsorok
  const p=34*k,d=11*k;for(let r=0,y=-4*d;y<H+5*d;y+=d*.62,r++){q.strokeStyle=CO[(r*5+(h(r)*2|0))%6];q.lineWidth=d*(.5+.5*h(r+9));q.globalAlpha=.9;q.beginPath();for(let x=-p;x<=w+p;x+=p/6){const u=((x/p+.5*(((r/9)|0)&1))%1+1)%1,c=Math.abs(u*2-1),Y=y-2.6*d*Math.pow(c,2.2)+n1(x*.013/k+r*.21)*5*k;x===-p?q.moveTo(x,Y):q.lineTo(x,Y)}q.stroke()}
  q.globalAlpha=1;q.fillStyle='rgba(44,22,10,.34)';q.fillRect(0,0,w,H);for(let i=0;i<9;i++){const x=h(i+3)*w,y=h(i+23)*H,r=(60+120*h(i+43))*k;q.fillStyle=rad(q,x,y,r,i%2?[0,'rgba(255,220,160,.1)',1,'rgba(255,220,160,0)']:[0,'rgba(20,8,2,.22)',1,'rgba(20,8,2,0)']);q.fillRect(x-r,y-r,r*2,r*2)}
  q.strokeStyle='rgba(255,214,150,.22)';q.lineWidth=1.2*k;q.strokeRect(m,m,w,H-2*m);q.restore();q.fillStyle=lin(q,w,0,w*.8,0,[0,'rgba(10,4,1,.62)',1,'rgba(10,4,1,0)']);q.fillRect(w*.8,0,w*.2,H)}
};
W.COVER=COVER;
})(typeof window!=='undefined'?window:globalThis);
