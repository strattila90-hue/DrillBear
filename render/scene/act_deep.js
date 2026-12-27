/* DrillBear™ – átvezetők 4–8 (v7.85): magmazseb, a jel, a találkozás, az ajándék, súlytalanság a középpontban. */
(function(W){
'use strict';
const G=W.FSTG,F=W.FTL,D=W.SCENES,E=W.EPS,A=E.A,h=F.h,PI2=Math.PI*2;
const rock=(n,x0,y0,x1,y1)=>{const i=G.I[n],x=G.x;if(!i){x.fillStyle='#5a3022';x.fillRect(x0,y0,x1-x0,y1-y0);return}const s=Math.min(420,i.width);for(let Y=y0;Y<y1;Y+=s)for(let X=x0;X<x1;X+=s)x.drawImage(i,X,Y,s+1,s+1)};
// ---- 4. a gép a csuklójánál meghajolva kerüli ki a magmazsebet ----
const part=(a,y0,y1,X,Y)=>{const s=W.FILM.AT.d7,i=G.I[s[0]],x=G.x;if(!i)return;x.save();x.translate(X,Y);x.rotate(a);x.drawImage(i,s[1],s[2]+y0,s[3],y1-y0,-75,y0-D.JOINT,s[3],y1-y0);x.restore()};
const PK=(k,t)=>{const x=G.x;x.beginPath();for(let i=0;i<=120;i++){const a=i/120*PI2,q=Math.cos(a),w=Math.sin(a),r=(1+.17*F.n1(q*1.9+7+w*1.3)+.09*F.n1(w*4.1+q*3+20)+.035*F.n1(i*.9)*Math.sin(i/120*Math.PI)+.012*Math.sin(t*3+a*4))*k;x.lineTo(640+Math.cos(a)*190*r,560+Math.sin(a)*250*r)}x.closePath()};
A.bend=t=>{const x=G.x,b=F.ss(t,1.2,3)*.62,sh=G.calm?0:3*F.win(t,.8,1.4,4,5);E.cam('bend',t,sh);rock('layer_07_bridgmanit',-700,-840,1700,1680);x.fillStyle='rgba(30,8,4,.62)';x.fillRect(-900,-900,2800,2700);
 // a járat a gép mögött
 x.lineCap='round';x.lineJoin='round';const jx=330,jy=400,ux=Math.sin(.22),uy=-Math.cos(.22);for(let q=0;q<2;q++){x.strokeStyle=q?'#0d0606':'#3c1a10';x.lineWidth=q?166:184;x.beginPath();x.moveTo(jx+ux*1300,jy+uy*1300);x.lineTo(jx,jy);x.lineTo(jx-Math.sin(b-.12)*150,jy+Math.cos(b-.12)*150);x.stroke()}
 // magmazseb
 G.glow(2,640,560,430,480,.8);G.glow(1,640,560,330,390,.8);x.fillStyle='#2a0c06';PK(1.1,t);x.fill();x.save();PK(1,t);x.clip();const g=x.createRadialGradient(640,560,20,640,560,270);g.addColorStop(0,'#fff0b0');g.addColorStop(.35,'#ffb63a');g.addColorStop(.75,'#ee5a14');g.addColorStop(1,'#8c1c0a');x.fillStyle=g;x.fillRect(380,240,520,640);
 // lassan forgó, izzó áramlás és a felszínén úszó, sötétebb kéregtáblák
 for(let k=0;k<20;k++){const a=h(k)*PI2+t*(.1+.12*h(k+2))*(k&1?1:-1),r=40+200*h(k+3),R=50+70*h(k+6);G.glow(k%4===0?0:k%3?1:2,640+Math.cos(a)*r*.74,560+Math.sin(a)*r,R*1.3,R*.7,.34+.14*Math.sin(t*1.3+k))}
 for(let k=0;k<15;k++){const a=k/15*PI2+.9*h(k)+t*.05,r=165+70*h(k+9),X=640+Math.cos(a)*r*.76,Y=560+Math.sin(a)*r,z=8+24*h(k+4)*h(k+4);for(let q=0;q<2;q++){x.fillStyle=q?'#7a2410':'#ffc860';x.beginPath();for(let i=0;i<9;i++){const b=i/9*PI2+a,R=(z+(q?0:3))*(.7+.5*h(k*11+i));x.lineTo(X+Math.cos(b)*R*1.25+(q?2:0),Y+Math.sin(b)*R*.8+(q?2:0))}x.closePath();G.al(q?.82:.5);x.fill()}x.globalAlpha=1}
 for(let k=0;k<7;k++){const u=(t*.45+h(k))%1,X=560+190*h(k+2),Y=470+230*h(k+5);G.al(.8*(1-u));x.strokeStyle='#ffe9a0';x.lineWidth=4*(1-u)+1;x.beginPath();x.ellipse(X,Y,6+26*u,4+16*u,0,0,PI2);x.stroke();x.globalAlpha=1}
 x.restore();
 // izzó repedések a kőzetben
 for(let k=0;k<11;k++){const a=k*.571+.2;if(Math.cos(a)<-.35&&Math.sin(a)<.75)continue;let X=640+Math.cos(a)*212,Y=560+Math.sin(a)*276,b=a;G.glow(1,X,Y,60,60,.35);const n=9+Math.floor(8*h(k));for(let i=0;i<n;i++){const X0=X,Y0=Y;b=a+(h(k*31+i)-.5)*2;X+=Math.cos(b)*17;Y+=Math.sin(b)*17;const u=1-i/n;for(let q=0;q<2;q++){x.strokeStyle=q?(u>.6?'#ffc868':'#f08030'):'#3a0e06';x.lineWidth=(q?4.4:9)*u+.6;x.beginPath();x.moveTo(X0,Y0);x.lineTo(X,Y);x.stroke()}if(h(k*7+i)>.78){x.lineWidth=2.2*u+.4;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(b+1.1)*15,Y+Math.sin(b+1.1)*15);x.lineTo(X+Math.cos(b+.7)*30,Y+Math.sin(b+.7)*30);x.stroke()}}}
 part(.22,0,D.JOINT,jx,jy);part(b-.12+.0,D.JOINT,529,jx,jy);
 const hx=jx-Math.sin(b-.12)*216,hy=jy+Math.cos(b-.12)*216;G.glow(1,jx,jy,54,54,.55);G.spark(18,hx,hy,t,200,280,2,3,2,5);G.glow(0,hx,hy,70,70,.8);G.glow(1,470,470,150,240,.35);
 for(let k=0;k<12;k++)G.puff(2,jx+ux*(120+k*30)+30*(h(k)-.5),jy+uy*(120+k*30),40+30*h(k+2),((t*.4+h(k))%1),.4);G.dust(40,120,100,760,820,t+3,3,.8,8,'#ffb45a');G.fill('#ff2a10',.08);G.fill('#000',1-F.ss(t,0,.4))};
// ---- 5. a jel: szonárkép, rajta pikkelyes fal, végül a szem ----
A.scope=t=>{const x=G.x;E.cam('scope',t);x.fillStyle='#171413';x.fillRect(-1500,-1500,3800,3800);for(let i=0;i<9;i++)for(let j=0;j<9;j++){x.fillStyle='#26211f';x.fillRect(-1200+i*360+6,-1200+j*360+6,348,348);x.fillStyle='#3a322e';x.fillRect(-1200+i*360+6,-1200+j*360+6,348,7);x.fillStyle='#9a7434';for(let q=0;q<4;q++){x.beginPath();x.arc(-1200+i*360+(q&1?330:30),-1200+j*360+(q&2?330:30),7,0,PI2);x.fill()}}
 for(const[r,c]of RG){x.fillStyle=c;x.beginPath();x.arc(400,400,r,0,PI2);x.fill()}x.strokeStyle='#f2b070';x.lineWidth=7;x.beginPath();x.arc(400,400,410,3.4,5.2);x.stroke();for(let k=0;k<20;k++){const a=k/20*PI2;x.fillStyle='#2a170c';x.beginPath();x.arc(400+Math.cos(a)*400,400+Math.sin(a)*400,11,0,PI2);x.fill();x.fillStyle='#dcb256';x.beginPath();x.arc(399+Math.cos(a)*400,399+Math.sin(a)*400,7.5,0,PI2);x.fill()}
 x.save();x.beginPath();x.arc(400,400,362,0,PI2);x.clip();const g=x.createRadialGradient(400,400,20,400,400,362);g.addColorStop(0,'#0c2a20');g.addColorStop(1,'#04100d');x.fillStyle=g;x.fillRect(30,30,740,740);
 // a fal: egymást fedő pikkelyek egy hatalmas ív mentén, lassan csúsznak
 const sw=(t*1.1)%PI2;for(let r=0;r<9;r++)for(let i=-12;i<13;i++){const a=(i+(r&1)*.5+(t*.12)%1)*.082,R=1180-r*48,X=400+Math.sin(a)*R+90,Y=1420-Math.cos(a)*R;if(X<0||X>800||Y>800)continue;const an=Math.atan2(Y-400,X-400),d=((sw-an)%PI2+PI2)%PI2,l=(.34+.66*Math.exp(-d*.7))*(.75+.25*h(r*31+i));x.strokeStyle=`rgba(110,255,170,${.75*l})`;x.fillStyle=`rgba(28,120,84,${.42*l})`;x.lineWidth=2.6;x.beginPath();x.moveTo(X-50,Y);x.quadraticCurveTo(X-34,Y-44,X,Y-60);x.quadraticCurveTo(X+34,Y-44,X+50,Y);x.fill();x.stroke()}
 x.strokeStyle='rgba(120,255,180,.26)';x.lineWidth=2;for(let r=90;r<370;r+=90){x.beginPath();x.arc(400,400,r,0,PI2);x.stroke()}x.beginPath();x.moveTo(38,400);x.lineTo(762,400);x.moveTo(400,38);x.lineTo(400,762);x.stroke();
 for(let k=0;k<26;k++){x.fillStyle=`rgba(130,255,180,${.17*(1-k/26)})`;x.beginPath();x.moveTo(400,400);x.arc(400,400,364,sw-(k+1)*.035,sw-k*.035);x.fill()}
 // a szem
 const o=F.ss(t,9,10.6);if(o>0){const X=430,Y=500,a=132,b=60*o;G.glow(2,X,Y,300,190,.75*o);x.beginPath();x.moveTo(X-a,Y+8);x.quadraticCurveTo(X-20,Y-b*2,X+a,Y-10);x.quadraticCurveTo(X+20,Y+b*1.7,X-a,Y+8);x.save();x.clip();const q=x.createRadialGradient(X,Y,6,X,Y,130);q.addColorStop(0,'#fff0a8');q.addColorStop(.4,'#ffb52e');q.addColorStop(1,'#8c3008');x.fillStyle=q;x.fillRect(X-150,Y-150,300,300);x.strokeStyle='rgba(120,40,6,.5)';x.lineWidth=3;for(let k=0;k<30;k++){const an=k/30*PI2;x.beginPath();x.moveTo(X+Math.cos(an)*26,Y+Math.sin(an)*32);x.lineTo(X+Math.cos(an)*110,Y+Math.sin(an)*110);x.stroke()}x.fillStyle='#0c0505';x.beginPath();x.moveTo(X,Y-86);x.quadraticCurveTo(X+21,Y,X,Y+86);x.quadraticCurveTo(X-21,Y,X,Y-86);x.fill();x.restore();x.strokeStyle='#1c0a06';x.lineWidth=8;x.lineJoin='round';x.beginPath();x.moveTo(X-a,Y+8);x.quadraticCurveTo(X-20,Y-b*2,X+a,Y-10);x.quadraticCurveTo(X+20,Y+b*1.7,X-a,Y+8);x.stroke()}
 for(let y=40;y<770;y+=6){x.fillStyle='rgba(0,0,0,.2)';x.fillRect(30,y,740,2)}x.restore();
 G.glow(5,400,400,470,470,.2*(1-.6*o));G.add();G.al(.09);x.fillStyle='#e8fff4';x.beginPath();x.ellipse(290,210,170,80,-.6,0,PI2);x.fill();G.nor();G.fill('#000',1-F.ss(t,0,.5))};
const RG=[[442,'#0a0706'],[434,'#7a3a1e'],[424,'#b8683a'],[404,'#96502a'],[380,'#5a2c18'],[368,'#0a0706']];
// ---- 6. a találkozás: Gro'Mor teljes valójában, nyugodt tekintettel ----
// a festmény két, gépen kívül álló alakja helyére a mellette lévő szikla és láva kerül (itt mindenki a fülkében ül)
const OUT=[[579,1020,22,49,557,1016],[643,1153,16,49,628,1153],[643,1153,14,38,615,1153]];
A.meet=t=>{const x=G.x,br=Math.sin(t*.8);E.cam('meet',t);const i=G.I.gb;G.im('gb',0,0);if(i)for(const c of OUT)x.drawImage(i,c[0],c[1],c[2],c[3],c[4],c[5],c[2],c[3]);if(i)for(let y=694;y<890;y+=7)x.drawImage(i,0,y,782,7,Math.sin(y*.11+t*3.1)+Math.sin(y*.047-t*1.7),y,782,7);G.glow(1,400,420,460,460,.3);
 x.save();x.beginPath();x.rect(-200,-600,1200,600+W.GROMOR.LAKE);x.clip();G.gromor(5*br,4*Math.sin(t*1.3),0,.012*br,.16+.05*Math.sin(t*.9),1,.75,t);x.restore();G.glow(1,470,W.GROMOR.LAKE,340,60,.6);for(let k=0;k<16;k++){const p=(t*.06+k/16+h(k)*.07)%1;x.globalAlpha=F.cl(.3*Math.sin(p*Math.PI),0,1);x.drawImage(G.pf[k%3?2:1],-160+1100*p-100,W.GROMOR.LAKE-70+60*h(k+4),200,96)}x.globalAlpha=1;
 G.glow(0,512,990,70,56,.75);G.glow(1,560,900,190,130,.34);G.dust(50,140,200,700,1000,t+3,3,.7,17,'#ffae4a');G.fill('#000',1-F.ss(t,0,.6))};
// a csipesz: a két pofa a csap körül nyílik (o: nyílásszög), a szár és a csap felül van
const claw=(X,Y,z,o)=>{const a=D.AT.claw,i=G.I[a[0]],x=G.x,s=x.imageSmoothingEnabled;if(!i)return;x.imageSmoothingEnabled=true;for(let k=0;k<2;k++){x.save();x.translate(X+120*z,Y+64*z);x.rotate(k?o:-o);x.scale(z,z);x.drawImage(i,a[1]+116,a[2]+(k?64:0),a[3]-116,k?a[4]-64:64,-4,k?0:-64,a[3]-116,k?a[4]-64:64);x.restore()}
 x.save();x.beginPath();x.rect(X,Y,96*z,a[4]*z);x.arc(X+120*z,Y+64*z,26*z,0,PI2);x.clip();x.drawImage(i,a[1],a[2],a[3],a[4],X,Y,a[3]*z,a[4]*z);x.restore();x.imageSmoothingEnabled=s};
// ---- 7. az ajándék: a gyűjtőkar befogja a kristályt, a háttérben elvonuló pikkelyek ----
A.gift=t=>{const x=G.x,s=t*7,e=F.out3(F.seg(t,.6,3)),X=F.lerp(-330,0,e);E.cam('gift',t);const g=x.createLinearGradient(0,-100,0,900);g.addColorStop(0,'#0c0506');g.addColorStop(.55,'#3c1208');g.addColorStop(1,'#8a2c0c');x.fillStyle=g;x.fillRect(-900,-700,2700,2300);G.glow(2,560,760,760,340,.7);
 // Gro'Mor teste a homályban (a tulajdonos festményéből), felénk domborodva
 const a=W.FILM.AT.gn,i=G.I[a[0]];if(i){x.save();x.translate(560-s,390);x.rotate(.5);x.scale(1.9,1.9);G.al(.85);x.drawImage(i,a[1],a[2],a[3],a[4],-228,-375,a[3],a[4]);x.restore();x.globalAlpha=1}x.fillStyle='rgba(10,3,3,.5)';x.fillRect(-900,-700,2700,2300);G.glow(1,560,400,260,260,.4);
 // lebegő szilánkok
 for(let k=0;k<11;k++){const z=.16+.3*h(k),Y=90+620*h(k+3)+10*Math.sin(t+k),Q=330+470*h(k+5)+8*Math.cos(t*.8+k);if(Q<690&&Y>250&&Y<550)continue;G.glow(k&1?1:3,Q,Y,90*z,90*z,.6);E.sp('cry',Q-60*z,Y-75*z,z,0,h(k)*6+t*.2)}
 G.glow(3,548,402,190,190,.42);G.glow(1,548,402,120,130,.35);E.sp('cry',548-57,402-71+4*Math.sin(t*1.2)*(1-e),.95,0,.16);
 claw(X+232,296,1.6,.34*(1-F.ss(t,2.7,3.3)));x.save();x.translate(X,0);x.fillStyle='#0c0909';x.fillRect(-900,352,1140,96);for(let q=0;q<3;q++){x.fillStyle=['#7a3a1e','#b8683a','#f2b070'][q];x.fillRect(-900,[362,370,376][q],1136,[76,34,6][q])}for(let k=0;k<9;k++){x.fillStyle='#2a170c';x.fillRect(180-k*120,346,22,108);x.fillStyle='#a4783a';x.fillRect(183-k*120,350,16,100);x.fillStyle='#ffe08e';x.fillRect(183-k*120,354,16,7)}x.restore();
 G.glow(1,470,400,150,110,.3);G.dust(40,60,40,840,800,t+2,3,.8,6,'#ffc070');G.fill('#000',1-F.ss(t,0,.5))};
// ---- 8. a középpont: arany fény, minden lebeg ----
const gold=t=>{const x=G.x;x.fillStyle='#ffce6a';x.fillRect(370,180,260,250);const i=G.I.gc;if(i)x.drawImage(i,160,140,580,560,350,150,300,300);G.glow(0,500,300,150,150,.95);G.glow(1,500,300,190,190,.6);for(let k=0;k<14;k++){const a=h(k)*PI2+t*.1,r=30+84*h(k+3);x.fillStyle='#8a4a14';x.beginPath();x.ellipse(500+Math.cos(a)*r,300+Math.sin(a)*r,3+5*h(k+6),2+4*h(k+7),a,0,PI2);x.fill()}};
const O8={win:gold,tone:'#c08a4c',ta:.62,key:[0,.85],red:0,m:'max',l:'l1',g:.5,fl:1,scr:(a,b,w,H,t)=>E.depth(a,b,w,H,t,'6371 km','#ffd98a')};
A.zero=t=>{E.cabin(t,O8);E.cam('cab',t);const x=G.x;E.sp('wr',446,322+8*Math.sin(t*.9),1,0,-.9+t*.16);E.sp('bkc',445,504+7*Math.sin(t*.7+2),.8,0,.25*Math.sin(t*.5)-.2);for(let k=0;k<16;k++){const X=330+340*h(k)+9*Math.sin(t*.6+k),Y=240+380*h(k+2)+9*Math.cos(t*.5+k*2);x.fillStyle=k%3?'#dcb256':'#b9b6aa';x.fillRect(X,Y,4+3*h(k+4),4+3*h(k+5))}G.dust(60,250,150,750,650,t+5,2.6,.8,12,'#ffe6ac');G.fill('#ffe2a8',1-F.ss(t,0,.8))};
})(window);
