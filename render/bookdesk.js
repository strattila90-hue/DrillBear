/* DrillBear™ – a nyitott könyv az asztalon (v7.42): deszkák, lámpafény, bőrkötés, lapok, a metszet kerete.
   Álló képen a jobb lap látszik (fent a metszet, alatta a Föld szelete), a bal oldal kilóg a képből; fekvőn mindkét lap. Nyitáskor egyszer rajzolódik ki, háttérvászonra. */
(function(W){
'use strict';
const h=W.FTL.h,n1=W.FTL.n1,P=W.PAGE,INK=W.BOOKD.INK;
const rr=(q,x,y,w,H,r)=>{q.beginPath();q.moveTo(x+r,y);q.arcTo(x+w,y,x+w,y+H,r);q.arcTo(x+w,y+H,x,y+H,r);q.arcTo(x,y+H,x,y,r);q.arcTo(x,y,x+w,y,r);q.closePath()};
const lin=(q,x0,y0,x1,y1,...s)=>{const g=q.createLinearGradient(x0,y0,x1,y1);for(let i=0;i<s.length;i+=2)g.addColorStop(s[i],s[i+1]);return g};
const DESK={
 // elrendezés: w×H a vászon, top: a gombok alja (álló kép), side: a gombok helye oldalt (fekvő kép). e: metszet, m: a szelet doboza [x,y,w,h]
 lay(w,H,top,side){const land=w/H>1.05;let x,y,pw,ph,e,m;
  if(land){const ah=H-22,tw=Math.max(80,Math.min(w-2*side,ah*1.94));pw=tw/2;ph=Math.min(ah,pw*1.34);x=(w-tw)/2;y=(H-ph)/2-1;const g=pw*.07,ew=pw-2.4*g,eh=Math.min(ew*.82,ph-2*g);e=[x+g,y+(ph-eh)/2,ew,eh];m=[x+pw+pw*.07,y+ph*.035,pw*.88,ph*.93]}
  else{const ah=Math.max(80,H-top-16);pw=Math.min(w-24,ah*.66);ph=Math.min(ah,pw*2.15);x=(w-pw)/2;y=top+(ah-ph)/2;const g=pw*.06,ew=pw-2*g-pw*.02,eh=Math.min(ew*.64,ph*.36);e=[x+g+pw*.02,y+g,ew,eh];const my=y+g+eh+pw*.075;m=[x+pw*.05,my,pw*.92,y+ph-my-pw*.04]}
  return Object.assign(DESK.dim(land?x+pw:x,y,pw,ph),{land,e,m,g:P.geo(m[0],m[1],m[2],m[3])})},
 // egy nyitott könyv méretei: sx a gerinc, y a lapok teteje, pw×ph egy lap, c a fedél túlnyúlása, k a rajz nagyítása
 dim(sx,y,pw,ph){return{sx,y,pw,ph,c:Math.max(3,Math.min(9,pw*.026)),k:pw/360}},
 // asztal: deszkák, erezet, lámpafény
 wood(q,w,H){q.fillStyle=lin(q,0,0,w*.4,H,0,'#4a2d18',.5,'#2f1a0d',1,'#1a0d06');q.fillRect(0,0,w,H);const n=Math.max(3,Math.round(H/118)),b=H/n;q.lineCap='round';
  for(let i=0;i<n;i++){const y=i*b;q.fillStyle=`rgba(${i%2?'255,190,120':'0,0,0'},${.03+.05*h(i*7)})`;q.fillRect(0,y,w,b);
   for(let k=0;k<11;k++){const Y=y+b*(k+.5+.4*(h(k*3+i*17)-.5))/11;q.strokeStyle=k%3?'rgba(20,9,3,.34)':'rgba(255,190,120,.07)';q.lineWidth=.6+1.1*h(k+i*5);q.beginPath();q.moveTo(-4,Y);for(let x=0;x<=w+12;x+=12)q.lineTo(x,Y+n1(x*.006+k*2+i*31)*5+n1(x*.03+k)*1.2);q.stroke()}
   q.fillStyle='rgba(8,3,1,.75)';q.fillRect(0,y-1,w,2);q.fillStyle='rgba(255,200,130,.09)';q.fillRect(0,y+1,w,1)}
  const g=q.createRadialGradient(w*.5,H*.3,0,w*.5,H*.3,Math.max(w,H)*.72);g.addColorStop(0,'rgba(255,186,98,.42)');g.addColorStop(.5,'rgba(255,150,70,.12)');g.addColorStop(1,'rgba(255,140,60,0)');q.globalCompositeOperation='lighter';q.fillStyle=g;q.fillRect(0,0,w,H);q.globalCompositeOperation='source-over';
  const v=q.createRadialGradient(w/2,H*.45,Math.min(w,H)*.3,w/2,H*.45,Math.hypot(w,H)*.58);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.72)');q.fillStyle=v;q.fillRect(0,0,w,H)},
 // a kötés: két bőrtábla rézsarkokkal, árnyékkal, alul a könyvjelző szalag
 board(q,L){const{sx,y,pw,ph,c,k}=L,X0=sx-pw-c,X1=sx+pw+c,w=X1-X0,H=ph+2*c;
  q.save();q.shadowColor='rgba(0,0,0,.8)';q.shadowBlur=26*k+6;q.shadowOffsetY=9*k;q.fillStyle='#2a1409';rr(q,X0,y-c,w,H,7*k);q.fill();q.restore();
  q.fillStyle='#8d2b1c';const rx=sx+pw*.7;q.beginPath();q.moveTo(rx,y+ph);q.lineTo(rx+11*k,y+ph);q.lineTo(rx+11*k,y+ph+c+9*k);q.lineTo(rx+5.5*k,y+ph+c+4*k);q.lineTo(rx,y+ph+c+9*k);q.closePath();q.fill();
  q.fillStyle=lin(q,X0,y,X1,y+ph,0,'#6d3a1c',.5,'#4a2410',1,'#321608');rr(q,X0,y-c,w,H,7*k);q.fill();q.strokeStyle='rgba(255,200,130,.25)';q.lineWidth=1;q.stroke();
  for(const[X,Y,a,b]of[[X0,y-c,1,1],[X1,y-c,-1,1],[X0,y+ph+c,1,-1],[X1,y+ph+c,-1,-1]]){const s=27*k;q.fillStyle=lin(q,X,Y,X+a*s,Y+b*s,0,'#f2cf7c',.5,'#b8843a',1,'#6d4617');q.beginPath();q.moveTo(X,Y);q.lineTo(X+a*s,Y);q.quadraticCurveTo(X+a*s*.42,Y+b*s*.42,X,Y+b*s);q.closePath();q.fill()}},
 // a lapköteg széle, a két lap papírja és az ívük a kötésnél
 pages(q,L){const{sx,y,pw,ph,k}=L;for(let i=4;i>0;i--){q.fillStyle=i%2?'#c9b17c':'#e6d6aa';q.fillRect(sx-pw-i*k*.7,y+i*.5*k,2*pw+i*k*1.4,ph+i*k*.35)}P.paper(q,sx-pw,y,pw,ph,17);P.paper(q,sx,y,pw,ph,3);
  const b=pw*.17;for(const s of[-1,1]){q.fillStyle=lin(q,sx,0,sx+s*b,0,0,'rgba(52,26,8,.62)',.16,'rgba(70,38,12,.3)',.42,'rgba(70,38,12,.05)',.62,'rgba(255,250,232,.2)',1,'rgba(255,250,232,0)');q.fillRect(Math.min(sx,sx+s*b),y,b,ph)}q.fillStyle='rgba(30,14,4,.7)';q.fillRect(sx-.7,y,1.4,ph)},
 book(q,L){DESK.board(q,L);DESK.pages(q,L)},
 // a metszet kettős tintakerete, sarokdísszel; álló képen alatta tintacikornya
 frame(q,L){const[X,Y,w,H]=L.e,k=L.pw/360;q.save();q.fillStyle='rgba(92,58,24,.2)';q.fillRect(X,Y,w,H);q.strokeStyle=INK;q.lineJoin='miter';q.globalAlpha=.9;q.lineWidth=2.2*k;q.strokeRect(X-7*k,Y-7*k,w+14*k,H+14*k);q.lineWidth=.9*k;q.strokeRect(X-3*k,Y-3*k,w+6*k,H+6*k);
  for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){const cx=X-7*k+a*(w+14*k),cy=Y-7*k+b*(H+14*k),s=5.4*k;q.fillStyle=W.BOOKD.PAPER[0];q.globalAlpha=1;q.beginPath();q.moveTo(cx-s,cy);q.lineTo(cx,cy-s);q.lineTo(cx+s,cy);q.lineTo(cx,cy+s);q.closePath();q.fill();q.globalAlpha=.9;q.lineWidth=1.2*k;q.stroke();q.fillStyle=INK;q.beginPath();q.arc(cx,cy,1.5*k,0,7);q.fill()}
  if(!L.land){const cx=X+w/2,cy=Y+H+(L.m[1]-Y-H)*.52+2*k;q.lineCap='round';for(const s of[-1,1]){q.lineWidth=1.3*k;q.beginPath();q.moveTo(cx+s*9*k,cy);q.bezierCurveTo(cx+s*26*k,cy-9*k,cx+s*40*k,cy+7*k,cx+s*58*k,cy);q.bezierCurveTo(cx+s*66*k,cy-4*k,cx+s*62*k,cy-9*k,cx+s*57*k,cy-6*k);q.stroke();q.lineWidth=.8*k;q.beginPath();q.moveTo(cx+s*70*k,cy);q.lineTo(cx+s*112*k,cy);q.stroke()}q.fillStyle=INK;q.beginPath();q.moveTo(cx-5*k,cy);q.lineTo(cx,cy-5*k);q.lineTo(cx+5*k,cy);q.lineTo(cx,cy+5*k);q.closePath();q.fill()}q.restore()},
 draw(q,w,H,L){DESK.wood(q,w,H);DESK.book(q,L);DESK.frame(q,L)},
 // mutató kéz (a régi könyvek lapszéli jele), ujja hegye az (x,y) pontban
 hand(q,x,y,a,k){q.save();q.translate(x,y);q.rotate(a);q.scale(k,k);q.lineJoin=q.lineCap='round';q.lineWidth=1.3;q.strokeStyle=INK;q.fillStyle='#f6ecd0';q.beginPath();q.moveTo(-2,-2.6);q.quadraticCurveTo(1.6,-.4,-2,1.8);q.lineTo(-11,2.4);q.quadraticCurveTo(-7,3.4,-9.4,5.4);q.quadraticCurveTo(-7.6,7,-10.4,8.4);q.quadraticCurveTo(-9.4,10.6,-13,11);q.lineTo(-21,10);q.lineTo(-21,-5.4);q.quadraticCurveTo(-17,-6.8,-13.6,-3);q.closePath();q.fill();q.stroke();q.beginPath();q.moveTo(-11,2.4);q.lineTo(-14.4,2.4);q.moveTo(-9.4,5.4);q.lineTo(-13.4,5.6);q.moveTo(-10.4,8.4);q.lineTo(-13.6,8.4);q.stroke();q.fillStyle=INK;q.beginPath();q.rect(-28,-7,6,18.4);q.fill();q.restore()},
 // ceruza, hegye az (x,y) pontban
 pencil(q,x,y,k){q.save();q.translate(x,y);q.rotate(-.72);q.scale(k,k);q.fillStyle='rgba(40,20,6,.28)';q.fillRect(9,7,96,8);q.fillStyle='#241409';q.beginPath();q.moveTo(0,0);q.lineTo(8,-2);q.lineTo(8,2);q.closePath();q.fill();q.fillStyle='#ecca92';q.beginPath();q.moveTo(6,-1.6);q.lineTo(18,-5);q.lineTo(18,5);q.lineTo(6,1.6);q.closePath();q.fill();q.fillStyle=lin(q,0,-5,0,5,0,'#f4c94e',.45,'#d89a22',1,'#93610f');q.fillRect(18,-5,78,10);q.fillStyle='#c9ccd2';q.fillRect(96,-5,8,10);q.fillStyle='#b9504a';q.fillRect(104,-5,10,10);q.restore()}
};
W.DESK2=DESK;if(typeof module!=='undefined')module.exports=DESK;
})(typeof window!=='undefined'?window:globalThis);
