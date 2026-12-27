/* DrillBear™ – átvezetők 1–3 (v7.85): indulás a fülkéből, a kerti gödör emléke, a hangár emléke. */
(function(W){
'use strict';
const G=W.FSTG,F=W.FTL,E=W.EPS,A=E.A,h=F.h,PI2=Math.PI*2;
// ---- 1. indulás: hajnal az ablakban, aztán bezárul a páncél ----
const dawn=t=>{const x=G.x,g=x.createLinearGradient(0,184,0,416);g.addColorStop(0,'#22304a');g.addColorStop(.45,'#9a5a48');g.addColorStop(.66,'#f0a04c');g.addColorStop(.7,'#ffe0a0');x.fillStyle=g;x.fillRect(380,180,240,240);G.glow(0,512,344-t*1.4,70,70,1);G.glow(1,512,344-t*1.4,150,120,.8);
 for(let k=0;k<3;k++){x.fillStyle=['#5a3a38','#37262a','#160f12'][k];x.beginPath();x.moveTo(380,430);for(let i=0;i<=24;i++)x.lineTo(380+i*10,(352+k*16)-14*F.n1(i*.55+k*9)-7*F.n1(i*1.7+k*4)-(k<2?20*Math.exp(-Math.pow((i-6-k*9)/4,2)):0));x.lineTo(620,430);x.fill()}
 const c=F.ss(t,7,8.6)*118;if(c>0){x.fillStyle='#2a2523';x.fillRect(380,182,240,c);x.fillRect(380,418-c,240,c);x.fillStyle='#c27a42';x.fillRect(380,182+c-5,240,5);x.fillRect(380,418-c,240,5)}};
const O1={win:dawn,tone:'#8d6a54',ta:.72,key:[1,.9],red:0,m:'max',l:'l0',g:.3,scr:(a,b,w,H,t)=>E.depth(a,b,w,H,t,'0 m','#ffb648')};
A.go=t=>{const c=F.ss(t,7,8.6);O1.key[1]=.95*(1-c);O1.ta=.7+.2*c;O1.g=.2+.5*F.ss(t,8.6,10);O1.sh=2.4*F.ss(t,8.8,10);E.cabin(t,O1);G.fill('#000',1-F.ss(t,0,.6))};
// ---- 2. a kerti gödör; aztán a képzelet: fénylő barlang és tutaj ----
const PIT=[232,40, 246,96, 238,160, 252,226, 246,284, 268,304, 540,306, 560,280, 552,214, 566,150, 556,92, 572,40];
const pit=()=>{const x=G.x;x.beginPath();x.moveTo(PIT[0]-2,30);for(let i=0;i<PIT.length;i+=2)x.lineTo(PIT[i],PIT[i+1]);x.lineTo(574,30);x.closePath()};
A.pit=t=>{const x=G.x;E.cam('pit',t);const g=x.createLinearGradient(0,-420,0,60);g.addColorStop(0,'#6d86a0');g.addColorStop(.5,'#e0b070');g.addColorStop(1,'#ffdf9c');x.fillStyle=g;x.fillRect(-700,-700,2300,800);G.glow(0,640,-150,130,130,.9);G.glow(1,640,-150,420,340,.55);
 // fák és kerítés a háttérben
 for(let k=0;k<26;k++){const X=-520+k*78+30*h(k),r=52+34*h(k+4),Y=-34-46*h(k+9);x.fillStyle=k&1?'#4c5230':'#5e6034';x.beginPath();for(let j=0;j<7;j++){const a=j/7*PI2+k;x.moveTo(X+Math.cos(a)*r*.6,Y+Math.sin(a)*r*.5);x.arc(X+Math.cos(a)*r*.6,Y+Math.sin(a)*r*.5,r*(.42+.16*h(k*7+j)),0,PI2)}x.arc(X,Y,r*.7,0,PI2);x.fill()}
 x.fillStyle='#7a5a3a';for(let k=0;k<54;k++)x.fillRect(-620+k*38,-44,26,84);x.fillStyle='#5a4028';x.fillRect(-640,-28,2100,8);x.fillRect(-640,14,2100,8);
 for(let k=-1;k<2;k++)G.im('gr',k*782,-6);
 // a gödör hátfala: a talaj képe, sötétebben
 x.save();pit();x.clip();const i=G.I.gr;if(i){x.drawImage(i,120,60,360,300,220,10,360,310)}x.fillStyle='rgba(38,20,10,.5)';x.fillRect(200,-40,400,380);const s=x.createLinearGradient(0,20,0,310);s.addColorStop(0,'rgba(255,196,110,.28)');s.addColorStop(.6,'rgba(60,30,12,.1)');s.addColorStop(1,'rgba(20,8,4,.55)');x.fillStyle=s;x.fillRect(200,-40,400,380);
 G.add();G.al(.2);x.fillStyle='#ffce84';x.beginPath();x.moveTo(574,30);x.lineTo(450,30);x.lineTo(286,306);x.lineTo(470,306);x.fill();G.nor();x.restore();
 x.strokeStyle='#24130a';x.lineWidth=5;x.lineJoin='round';x.beginPath();x.moveTo(PIT[0],PIT[1]);for(let k=2;k<PIT.length;k+=2)x.lineTo(PIT[k],PIT[k+1]);x.stroke();
 // a fenék: sáros halmok
 for(let k=0;k<16;k++){x.fillStyle=k&1?'#4a2f1c':'#5c3b22';x.beginPath();x.ellipse(262+k*18,304,16+8*h(k),6+5*h(k+3),0,0,PI2);x.fill()}
 // létra, háromláb csigával és vödörrel, tutaj a peremen
 x.lineCap='round';for(let q=0;q<2;q++){x.strokeStyle=q?'#a87a48':'#2a170c';x.lineWidth=q?5:9;x.beginPath();x.moveTo(520,300);x.lineTo(538,-24);x.moveTo(550,300);x.lineTo(564,-24);for(let k=0;k<11;k++){x.moveTo(521+k*1.7,280-k*28);x.lineTo(549+k*1.4,280-k*28)}x.stroke()}
 for(let q=0;q<2;q++){x.strokeStyle=q?'#8a6238':'#2a170c';x.lineWidth=q?7:11;x.beginPath();x.moveTo(204,34);x.lineTo(386,-196);x.lineTo(604,34);x.moveTo(296,-82);x.lineTo(494,-82);x.stroke()}
 const by=120+40*Math.sin(t*.5);x.strokeStyle='#d6bd86';x.lineWidth=3;x.beginPath();x.moveTo(386,-186);x.lineTo(386,by);x.stroke();x.fillStyle='#24130a';x.beginPath();x.moveTo(362,by+16);x.lineTo(410,by+16);x.lineTo(403,by+58);x.lineTo(369,by+58);x.fill();x.fillStyle='#7e868a';x.beginPath();x.moveTo(365,by+19);x.lineTo(407,by+19);x.lineTo(401,by+55);x.lineTo(371,by+55);x.fill();x.fillStyle='#b4bab8';x.fillRect(372,by+22,6,30);x.fillStyle='#5c3b22';x.beginPath();x.ellipse(386,by+17,21,7,0,0,PI2);x.fill();x.strokeStyle='#4a4e50';x.lineWidth=3;x.beginPath();x.arc(386,by+18,21,Math.PI,0);x.stroke();
 E.sp('raft',2,-44,1,0,-.1);// Max ás: lenyom, megemel, kiszórja; Lina jegyzetel
 const c=(t%2.6)/2.6,mx=c<.34?'kx0':c<.42?'kx1':c<.72?'kx2':c<.8?'kx1':'kx0',dn=c<.34?2*Math.sin(c/.34*Math.PI):0,ln=h(Math.floor(t*5))>.5&&E.say!==2?'kl1':'kl0';if(c>.72&&c<.95)for(let k=0;k<8;k++){const u=(c-.72)/.23,q=k*1.7;x.fillStyle=k&1?'#6a4326':'#8a5a34';x.fillRect(352-u*(26+9*h(q))-6*k*u,262-34*Math.sin(u*2.6)*(.6+h(q+2))+38*u*u,4,4)}
 E.sp(mx,282,172+dn);E.face('kx','kx0',282,172+dn,1,0,t,3,1);E.sp(ln,398,172,1,1);E.face('kl','kl0',398,172,1,1,t,5,2);
 G.dust(30,250,40,560,300,t+4,2.4,.6,9,'#ffe2a0');E.tint('#e8b27c',.45);G.fill('#000',1-F.ss(t,0,.6))};
A.cave=t=>{const x=G.x;E.cam('cave',t);const g=x.createLinearGradient(0,-60,0,900);g.addColorStop(0,'#05070f');g.addColorStop(.42,'#10304a');g.addColorStop(.56,'#2c8a94');g.addColorStop(.58,'#0c2c40');g.addColorStop(1,'#04080f');x.fillStyle=g;x.fillRect(-900,-600,2700,2000);G.glow(3,400,430,560,240,.75);G.glow(5,400,440,300,90,.35);
 // boltozat: egymás mögötti sziklafüggönyök, cseppkövekkel
 for(let l=0;l<4;l++){const c=['#174054','#10293a','#0a1826','#050b14'][l],H=[300,230,170,90][l];x.fillStyle=c;x.beginPath();x.moveTo(-900,-700);for(let i=0;i<=270;i++){const X=-900+i*10,e=Math.abs(X-400)/(330+l*60),c=Math.floor(i/7),u=((i%7)-3)/3,s=h(c*3+l*77)*(h(c*5+l)>.45?1:.4);let Y=H*1.05-90+e*e*(200+l*50)+22*F.n1(i*.05+l*5)+9*F.n1(i*.31+l*9);if(s>.45)Y+=(50+170*(s-.45))*(1+l*.25)*Math.pow(1-Math.abs(u),2.2);x.lineTo(X,Y)}x.lineTo(1800,-700);x.fill()}
 // fénylő kristályok
 for(let k=0;k<34;k++){const s=h(k)>.5?1:-1,v=h(k+1),X=400+s*(130+500*v*v),Y=20+(110+Math.abs(X-400)*.9)*h(k+2),z=10+26*h(k+3),a=(h(k+5)-.5)*1.2+(s>0?-.5:.5),q=k%3;G.glow(q===2?5:3,X,Y,z*3.4,z*3.4,.4+.2*Math.sin(t*1.3+k));x.save();x.translate(X,Y);x.rotate(a);x.fillStyle=['#bfe9ff','#78c8e8','#a8ffd0'][q];x.beginPath();x.moveTo(0,-z*1.5);x.lineTo(z*.34,-z*.9);x.lineTo(z*.3,z*.7);x.lineTo(-z*.3,z*.7);x.lineTo(-z*.34,-z*.9);x.fill();x.fillStyle='rgba(20,60,96,.6)';x.fillRect(0,-z*.9,z*.3,z*1.6);x.restore()}
 // folyó: távlatban sűrűsödő hullámcsíkok
 for(let k=0;k<120;k++){const v=(h(k)+t*.05)%1,Y=470+v*v*470,L=(30+150*h(k+1))*(.3+v),X=400+(h(k+2)-.5)*2000*(.25+v);x.fillStyle=k%4?'#5fc4d4':'#d0fff4';G.al((.1+.3*v)*(k%4?1:.7));x.fillRect(X-L/2,Y,L,1.5+4*v)}x.globalAlpha=1;
 const bo=Math.sin(t*1.6)*5,ro=.03*Math.sin(t*1.3);G.glow(3,400,650,330,60,.5);x.save();x.translate(400,620+bo);x.rotate(ro);x.scale(1.35,1.35);E.sp('raft',-118,-44);const pf=Math.sin(t*1.5),pn=pf<-.4?'kp0':pf>.4?'kp2':'kp1';E.sp(pn,-18,-134);E.face('kx','kx0',-18,-134,1,0,t,3,1);const am=t<2.6&&E.say!==2;E.sp(am?'kla':'kl0',-92,-134);if(!am)E.face('kl','kl0',-92,-134,1,0,t,5,2);x.restore();for(let k=0;k<22;k++){const u=(t*.7+h(k))%1;G.al(.7*(1-u));x.fillStyle='#d8fff8';x.fillRect(260+300*h(k+3)-u*30,662+20*h(k+5)-14*Math.sin(u*3.14),4,3)}x.globalAlpha=1;
 G.dust(40,-60,100,860,620,t+3,2.6,.8,5,'#a8f0ff');G.fill('#fff2c0',1-F.ss(t,0,.8))};
// ---- 3. a hangár: Max és Lina a kész gépnél, elöl a névtelen alak ----
A.hang=t=>{const x=G.x,wd=E.wide(),X=F.lerp(424,40,wd);E.cam('hang',t);x.fillStyle='#050404';x.fillRect(-900,-900,2600,2300);G.im('p5c',0,0);E.sp('lst',584,369,.64);E.face('lst','lst',584,369,.64,0,t,4,9);E.tint('#7a6450',.8);E.cam('hang',t);
 G.glow(1,640,330,190,220,.34);G.glow(1,610,437,24,24,.35+.15*Math.sin(t*5));for(let k=0;k<4;k++)G.spark(5,250+k*7,90,t+k*.3,80,320,.3,2.8,2,k*9+3);G.glow(0,262,90,60,60,.5+.4*F.n1(t*21));
 E.sp('fig',X,F.lerp(322,262,wd)+Math.sin(t*1.1)*1.5,F.lerp(.66,.8,wd));G.dust(24,300,60,720,480,t+3,1.8,.5,4);G.fill('#000',1-F.ss(t,0,.6))};
})(window);
