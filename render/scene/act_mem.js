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
// ---- 2. a homokozó a napos kertben; aztán a képzelet: fénylő barlang és tutaj ----
const flower=(X,Y,z,c,t)=>{const x=G.x,s=Math.sin(t*1.2+X)*2;x.strokeStyle='#3f7a34';x.lineWidth=2.4;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+s*.4,Y-9*z,X+s,Y-18*z);x.stroke();for(let i=0;i<6;i++){const a=i/6*PI2;x.fillStyle=c;x.beginPath();x.arc(X+s+Math.cos(a)*3.6*z,Y-18*z+Math.sin(a)*3.6*z,2.6*z,0,PI2);x.fill()}x.fillStyle='#ffd24a';x.beginPath();x.arc(X+s,Y-18*z,2.4*z,0,PI2);x.fill()};
const poly=(c,o,...p)=>{const x=G.x;x.beginPath();for(let i=0;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fillStyle=c;x.fill();if(o){x.strokeStyle='#3a1f10';x.lineWidth=o;x.lineJoin='round';x.stroke()}};
A.pit=t=>{const x=G.x;E.cam('pit',t);const g=x.createLinearGradient(0,-380,0,70);g.addColorStop(0,'#5fa8d8');g.addColorStop(.6,'#a8d8ea');g.addColorStop(1,'#fdf0c4');x.fillStyle=g;x.fillRect(-700,-700,2300,900);G.glow(0,640,-210,120,120,1);G.glow(1,640,-210,340,300,.4);
 for(let k=0;k<5;k++){const X=((k*330+t*7)%1700)-420,Y=-250+90*h(k);x.fillStyle='rgba(255,255,255,.8)';x.beginPath();for(let i=0;i<5;i++){const X0=X+i*30-60,r=20+15*Math.sin((i+.6)/5*Math.PI);x.moveTo(X0+r,Y);x.arc(X0,Y-r*.3,r,0,PI2)}x.fill()}
 // lombos fák: sötétebb alap, rajta világosabb foltok
 for(let k=0;k<18;k++){const X=-560+k*112+36*h(k),r=64+30*h(k+4),Y=-62-44*h(k+9);x.fillStyle='#6b4526';x.fillRect(X-7,Y,14,130);for(let q=0;q<3;q++){x.fillStyle=[['#3d7038','#569446','#7cb858'],['#4a7c38','#68a048','#92c460']][k&1][q];x.beginPath();for(let j=0;j<8;j++){const a=j/8*PI2+k,R=r*(.58-q*.13),X1=X+Math.cos(a)*r*(.6-q*.12)-q*7,Y1=Y+Math.sin(a)*r*(.5-q*.1)-q*9;x.moveTo(X1+R,Y1);x.arc(X1,Y1,R,0,PI2)}x.fill()}for(let q=0;q<46;q++){const a=h(k*50+q)*PI2,R=r*1.02*Math.sqrt(h(k*50+q+7)),X1=X+Math.cos(a)*R,Y1=Y+Math.sin(a)*R*.86;x.fillStyle=q%3?'rgba(38,84,40,.42)':'rgba(206,236,140,.55)';x.beginPath();x.ellipse(X1,Y1,5,2.4,h(q)*3-1.5+.12*Math.sin(t*1.4+q),0,PI2);x.fill()}}
 // fehér léckerítés
 for(let k=0;k<62;k++){const X=-700+k*36;poly('#f4ead4',1.6,X,62,X,-22,X+11,-36,X+22,-22,X+22,62);x.fillStyle='rgba(150,120,90,.28)';x.fillRect(X+16,-20,6,82)}for(const y of[-8,30])poly('#e4d6ba',1.6,-720,y,1540,y,1540,y+9,-720,y+9);
 // gyep, fűcsomók, virágok
 const l=x.createLinearGradient(0,40,0,560);l.addColorStop(0,'#94c850');l.addColorStop(.5,'#6cab40');l.addColorStop(1,'#3f7a30');x.fillStyle=l;x.fillRect(-720,48,2300,900);for(let k=0;k<230;k++){const X=-520+1840*h(k),Y=50+500*h(k+3);if(Y>132&&Y<356&&X>70&&X<730)continue;x.strokeStyle=k%3?'#4f8f34':'#aada62';x.lineWidth=2;x.beginPath();x.moveTo(X-4,Y-7);x.lineTo(X,Y);x.lineTo(X+1,Y-10);x.moveTo(X,Y);x.lineTo(X+5,Y-6);x.stroke()}
 for(let k=0;k<30;k++){const X=-420+1640*h(k+50),Y=78+440*h(k+71);if(Y>110&&Y<395&&X>50&&X<760)continue;flower(X,Y,1.2,['#ffffff','#ff8a8a','#ffd86a','#b49cff'][k%4],t)}
 // homokozó: fakeret és homok, szemcsékkel, buckákkal
 poly('#9a6434',3,140,142,660,142,730,346,70,346);const s=x.createLinearGradient(0,150,0,334);s.addColorStop(0,'#f8e2a2');s.addColorStop(1,'#e6bd70');poly(s,2.4,158,158,642,158,702,332,98,332);x.save();x.beginPath();x.moveTo(158,158);x.lineTo(642,158);x.lineTo(702,332);x.lineTo(98,332);x.clip();
 x.fillStyle='rgba(110,64,24,.26)';x.fillRect(90,154,620,12);for(let k=0;k<12;k++){const X=130+560*h(k+2),Y=178+140*h(k+8);x.fillStyle=k&1?'rgba(255,244,200,.55)':'rgba(190,136,66,.3)';x.beginPath();x.ellipse(X,Y,34+36*h(k),6+6*h(k+1),0,0,PI2);x.fill()}for(let k=0;k<260;k++){x.fillStyle=k%3?'#c89a50':'#fff3c8';x.fillRect(100+600*h(k+11),160+172*h(k+13),2.4,2.4)}
 // a kiásott gödröcske a két gyerek között, mellette a kupac
 x.fillStyle='#c8944a';x.beginPath();x.ellipse(376,302,46,15,0,0,PI2);x.fill();x.fillStyle='#8a5c2c';x.beginPath();x.ellipse(376,304,37,10.5,0,0,PI2);x.fill();x.fillStyle='#6a421e';x.beginPath();x.ellipse(376,307,27,6,0,0,PI2);x.fill();x.restore();
 // homokvár két toronnyal és zászlóval
 const cs=(X,Y,w,H)=>{poly('#ecc678',2.2,X-w,Y,X-w*.86,Y-H,X+w*.86,Y-H,X+w,Y);poly('#d4a354',0,X+w*.3,Y-2,X+w*.3,Y-H+1,X+w*.8,Y-H+1,X+w*.92,Y-2);for(let i=0;i<3;i++)poly('#f6dc98',1.8,X-w*.96+i*w*.7,Y-H,X-w*.96+i*w*.7,Y-H-9,X-w*.96+i*w*.7+w*.5,Y-H-9,X-w*.96+i*w*.7+w*.5,Y-H)};
 x.save();x.translate(400-208*.78,226-240*.78);x.scale(.78,.78);cs(208,240,46,34);cs(174,244,17,58);cs(243,244,17,58);x.fillStyle='#7a4e24';x.beginPath();x.moveTo(198,240);x.lineTo(198,224);x.arc(208,224,10,Math.PI,0);x.lineTo(218,240);x.fill();x.strokeStyle='#5a3418';x.lineWidth=2.4;x.beginPath();x.moveTo(208,198);x.lineTo(208,160);x.stroke();const fw=Math.sin(t*4)*3;poly('#e8553c',1.6,208,161,234,168+fw,208,177);x.restore();
 // játékok: vödör, formák, labda
 x.save();x.translate(-52,38);poly('#e8483a',2.4,560,232,604,232,598,274,566,274);poly('#ff8a70',0,566,236,573,236,575,270,570,270);x.strokeStyle='#ffd24a';x.lineWidth=3.4;x.beginPath();x.arc(582,233,21,Math.PI,0);x.stroke();x.fillStyle='#eec87c';x.beginPath();x.ellipse(582,232,21,6,0,0,PI2);x.fill();x.restore();x.save();x.translate(-20,-92);
 for(let q=0;q<2;q++){x.fillStyle=q?'#4ab0d8':'#3a1f10';x.beginPath();x.arc(640,290,q?20:22.4,0,PI2);x.fill()}x.fillStyle='#ffe27a';x.beginPath();x.ellipse(640,290,7,20,.5,0,PI2);x.fill();x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.arc(633,281,4.4,0,PI2);x.fill();x.restore();
 for(const[X,Y,c]of[[262,316,'#ffb03a'],[168,262,'#6cc85a'],[640,300,'#ff8ab0']]){x.beginPath();for(let i=0;i<10;i++){const a=i/10*PI2-1.57,r=i&1?6:13;x.lineTo(X+Math.cos(a)*r,Y+Math.sin(a)*r*.62)}x.closePath();x.fillStyle=c;x.fill();x.strokeStyle='#3a1f10';x.lineWidth=1.8;x.stroke()}
 // Max ás: lenyom, megemel, kiszórja; Lina jegyzetel
 const c=(t%2.6)/2.6,mx=c<.34?'kx0':c<.42?'kx1':c<.72?'kx2':c<.8?'kx1':'kx0',dn=c<.34?2*Math.sin(c/.34*Math.PI):0,ln=h(Math.floor(t*5))>.5&&E.say!==2?'kl1':'kl0';for(const X of[328,452]){x.fillStyle='rgba(120,70,26,.34)';x.beginPath();x.ellipse(X,302,34,7,0,0,PI2);x.fill()}
 if(c>.72&&c<.95)for(let k=0;k<12;k++){const u=(c-.72)/.23,q=k*1.7;x.fillStyle=k&1?'#e0b466':'#fbe6ac';x.fillRect(352-u*(30+9*h(q))-6*k*u,262-34*Math.sin(u*2.6)*(.6+h(q+2))+44*u*u,4,4)}
 E.sp(mx,282,170+dn);E.face('kx','kx0',282,170+dn,1,0,t,3,1);E.sp(ln,398,170,1,1);E.face('kl','kl0',398,170,1,1,t,5,2);
 // a keret elülső deszkája, fa erezettel és csavarokkal
 poly('#b87a40',3,64,330,736,330,744,366,56,366);x.fillStyle='#dc9e5a';x.fillRect(66,332,668,6);x.strokeStyle='rgba(90,48,18,.5)';x.lineWidth=1.8;x.beginPath();for(let k=0;k<3;k++){x.moveTo(74,344+k*7);for(let i=1;i<14;i++)x.lineTo(74+i*50,344+k*7+2.4*F.n1(i*.7+k*5))}x.stroke();for(const X of[84,716]){x.fillStyle='#5a3418';x.beginPath();x.arc(X,349,4.4,0,PI2);x.fill()}
 // két pillangó
 for(let k=0;k<2;k++){const X=400+(k?170:-190)+60*Math.sin(t*.7+k*2),Y=90+k*30+26*Math.sin(t*1.3+k),w=Math.abs(Math.sin(t*9+k))*9+2;x.fillStyle=k?'#ff9a4a':'#fff6a0';x.beginPath();x.ellipse(X-w*.6,Y,w*.7,7,.4,0,PI2);x.ellipse(X+w*.6,Y,w*.7,7,-.4,0,PI2);x.fill();x.fillStyle='#3a1f10';x.fillRect(X-1,Y-5,2,11)}
 G.glow(1,560,-40,520,420,.14);E.tint('#ffe6c0',.4);E.cam('pit',t);G.dust(16,100,40,700,330,t+4,2,.4,9,'#fff4c8');G.fill('#fff6da',1-F.ss(t,0,.8))};
A.cave=t=>{const x=G.x;E.cam('cave',t);const g=x.createLinearGradient(0,-60,0,900);g.addColorStop(0,'#05070f');g.addColorStop(.42,'#10304a');g.addColorStop(.56,'#2c8a94');g.addColorStop(.58,'#0c2c40');g.addColorStop(1,'#04080f');x.fillStyle=g;x.fillRect(-900,-600,2700,2000);G.glow(3,400,430,560,240,.75);G.glow(5,400,440,300,90,.35);
 // boltozat: egymás mögötti sziklafüggönyök, cseppkövekkel
 for(let l=0;l<4;l++){const c=['#174054','#10293a','#0a1826','#050b14'][l],H=[300,230,170,90][l];x.fillStyle=c;x.beginPath();x.moveTo(-900,-700);for(let i=0;i<=270;i++){const X=-900+i*10,e=Math.abs(X-400)/(330+l*60),c=Math.floor(i/7),u=((i%7)-3)/3,s=h(c*3+l*77)*(h(c*5+l)>.45?1:.4);let Y=H*1.05-90+e*e*(200+l*50)+22*F.n1(i*.05+l*5)+9*F.n1(i*.31+l*9);if(s>.45)Y+=(50+170*(s-.45))*(1+l*.25)*Math.pow(1-Math.abs(u),2.2);x.lineTo(X,Y)}x.lineTo(1800,-700);x.fill()}
 // fénylő kristályok
 for(let k=0;k<34;k++){const s=h(k)>.5?1:-1,v=h(k+1),X=400+s*(130+500*v*v),Y=20+(110+Math.abs(X-400)*.9)*h(k+2),z=10+26*h(k+3),a=(h(k+5)-.5)*1.2+(s>0?-.5:.5),q=k%3;G.glow(q===2?5:3,X,Y,z*3.4,z*3.4,.4+.2*Math.sin(t*1.3+k));x.save();x.translate(X,Y);x.rotate(a);x.fillStyle=['#bfe9ff','#78c8e8','#a8ffd0'][q];x.beginPath();x.moveTo(0,-z*1.5);x.lineTo(z*.34,-z*.9);x.lineTo(z*.3,z*.7);x.lineTo(-z*.3,z*.7);x.lineTo(-z*.34,-z*.9);x.fill();x.fillStyle='rgba(20,60,96,.6)';x.fillRect(0,-z*.9,z*.3,z*1.6);x.restore()}
 // folyó: távlatban sűrűsödő hullámcsíkok
 for(let k=0;k<120;k++){const v=(h(k)+t*.05)%1,Y=470+v*v*470,L=(30+150*h(k+1))*(.3+v),X=400+(h(k+2)-.5)*2000*(.25+v);x.fillStyle=k%4?'#5fc4d4':'#d0fff4';G.al((.1+.3*v)*(k%4?1:.7));x.fillRect(X-L/2,Y,L,1.5+4*v)}x.globalAlpha=1;
 const bo=Math.sin(t*1.6)*5,ro=.03*Math.sin(t*1.3);G.glow(3,400,650,330,60,.5);x.save();x.translate(400,620+bo);x.rotate(ro);x.scale(1.35,1.35);E.sp('raft',-118,-44);const pf=Math.sin(t*1.5),pn=pf<-.4?'kp0':pf>.4?'kp2':'kp1';E.sp(t<1.6&&E.say!==1?'kpa':pn,-18,-134);E.face('kx','kx0',-18,-134,1,0,t,3,1);const am=t<2.6&&E.say!==2;E.sp(am?'kla':'kl0',-92,-134);if(!am)E.face('kl','kl0',-92,-134,1,0,t,5,2);x.restore();for(let k=0;k<22;k++){const u=(t*.7+h(k))%1;G.al(.7*(1-u));x.fillStyle='#d8fff8';x.fillRect(260+300*h(k+3)-u*30,662+20*h(k+5)-14*Math.sin(u*3.14),4,3)}x.globalAlpha=1;
 G.dust(40,-60,100,860,620,t+3,2.6,.8,5,'#a8f0ff');G.fill('#fff2c0',1-F.ss(t,0,.8))};
// ---- 3. a hangár: Max és Lina a kész gépnél, elöl a névtelen alak ----
A.hang=t=>{const x=G.x,wd=E.wide(),X=F.lerp(424,40,wd);E.cam('hang',t);x.fillStyle='#050404';x.fillRect(-900,-900,2600,2300);G.im('p5c',0,0);E.sp('lst',584,369,.64);E.face('lst','lst',584,369,.64,0,t,4,9);E.tint('#7a6450',.8);E.cam('hang',t);
 G.glow(1,640,330,190,220,.34);G.glow(1,610,437,24,24,.35+.15*Math.sin(t*5));for(let k=0;k<4;k++)G.spark(5,250+k*7,90,t+k*.3,80,320,.3,2.8,2,k*9+3);G.glow(0,262,90,60,60,.5+.4*F.n1(t*21));
 E.sp('fig',X,F.lerp(322,262,wd)+Math.sin(t*1.1)*1.5,F.lerp(.66,.8,wd));G.dust(24,300,60,720,480,t+3,1.8,.5,4);G.fill('#000',1-F.ss(t,0,.6))};
})(window);
