/* DrillBear™ – a kisfilm 6. felvonása: hajnal, fülke, indítás, zuhanás a kőzeteken át (6–8. kép). */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,C=D.CAM,A=W.FSC,h=F.h,Y=W.FPH,M=D.PPM;
const cv=(w,hh,f)=>{const c=document.createElement('canvas');c.width=w;c.height=hh;f(c.getContext('2d'));return c};
const grad=(S)=>cv(4,256,q=>{const g=q.createLinearGradient(0,0,0,256);for(let i=0;i<S.length;i+=2)g.addColorStop(S[i],S[i+1]);q.fillStyle=g;q.fillRect(0,0,4,256)});
let SK=null;const sky=()=>SK||(SK=[grad([0,'#05070d',.4,'#0a0e18',.7,'#171a24',.88,'#2e2520',1,'#4c3220']),grad([0,'#090d17',.4,'#141b28',.7,'#2b2b30',.88,'#5a3c26',1,'#8a5828'])]);
// az ember mérete az udvaron: 1,75 m a gép léptékében (a képen 142 képpont magas)
const MS=1.75*M.yard/142,GX=250,LX=352,RUNG=.3*M.yard,FOOT=12,GRIP=RUNG/MS,REACH=1.27;// FOOT: az alsó fok a talaj fölött; GRIP: a fokköz az ember képpontjaiban; REACH: a felfelé nyújtott kar hossza
// a háttal álló ember a saját képpontjaiban, a talpa az origó. Kar: a vállból a (hx, hy) kézig, a könyök kifelé hajlik (AU, AF: felkar, alkar hossza)
let BS=['k6b','k6u','k6f'],BM=0;const AU=22,AF=25,hang=d=>-86+Math.sqrt(2116-d*d),arm=(m,hx,hy,q)=>{const U=AU*q,V=AF*q,x0=m<0?-15:18,y0=-86,dx=hx-x0,dy=hy-y0,d=F.cl(Math.sqrt(dx*dx+dy*dy),4,U+V-.1),w=Math.atan2(dy,dx),g=w-m*(dy<0?-1:1)*Math.acos(F.cl((U*U+d*d-V*V)/(2*U*d),-1,1)),ex=x0+U*Math.cos(g),ey=y0+U*Math.sin(g);G.rt(BS[1],0,0,g-1.571,1,q,x0,y0);G.rt(BS[2],0,0,Math.atan2(y0+d*Math.sin(w)-ey,x0+d*Math.cos(w)-ex)-1.571,1,q,ex,ey)};
// a: dőlés, s: szélesség (megfordulásnál keskeny), b: a törzs emelkedése (a támaszkodó talp a földön marad), l, r: a két láb emelése (0–1), up: a karok a törzs mögött a létrát fogják
const back=(X,V,a,s,b,l,r,up,lx,ly,rx,ry)=>{const x=G.x,A=D.AT[BS[0]]||D.FIN.AT[BS[0]],I=G.I[A[0]],q=A[3]/51/* a kép felbontása az 51 képpont széles alaphoz mérve */;if(!I)return;x.save();x.translate(X,V);x.rotate(a);x.scale((BM||MS)*s,BM||MS);x.translate(0,-b);if(up){arm(-1,lx,ly,REACH);arm(1,rx,ry,REACH)}for(let k=0;k<2;k++){const i=k?23:3,w=k?25:20;x.drawImage(I,A[1]+i*q,A[2]+94*q,w*q,48*q,i-23,-45,w,(48+b)*(1-.3*(k?r:l)))}x.drawImage(I,A[1],A[2],51*q,99*q,-23,-139,51,99);if(!up){arm(-1,lx,ly,1);arm(1,rx,ry,1)}x.restore()};
// ugyanez más képekkel és méretben (a zárófilm kezelői)
const B0=BS;G.back=(S,m,X,V,a,s,b,l,r,up,lx,ly,rx,ry)=>{BS=S;BM=m;back(X,V,a,s,b,l,r,up,lx,ly,rx,ry);BS=B0;BM=0};
A.dawn=t=>{const x=G.x,S=sky(),d=F.ss(t,.6,4.2),sy=F.lerp(300,262,F.ss(t,1,4.4));G.view(C.dawn,t,.5*F.hit(t,.6,.12),0);
 x.drawImage(S[0],-40,-520,860,800);x.globalAlpha=d*.85;x.drawImage(S[1],-40,-520,860,800);x.globalAlpha=1;
 for(let k=0;k<40;k++){x.fillStyle='#fff';G.al((1-d*1.6)*(.3+.6*h(k)));x.fillRect(h(k+3)*782,-380+h(k+5)*430,2,2)}x.globalAlpha=1;
 G.glow(2,470,sy,460,150,.34+.3*d);G.glow(1,470,sy,300,70,.2+.3*d);
 for(let k=0;k<9;k++)G.glow(k%2?1:2,((h(k)*1000+t*7)%1000)-100,-60+h(k+7)*250,120+90*h(k+2),9+7*h(k+4),.42);
 G.im('yd',0,-44);
 // hajnali színezés: hideg árnyék, amit a nap felold
 x.save();G.scr();x.globalCompositeOperation='multiply';x.fillStyle='#46506a';G.al(.9-.12*d);x.fillRect(0,0,G.w,G.h);x.fillStyle='#d8a878';G.al(.5);x.fillRect(0,0,G.w,G.h);x.restore();
 // a gép lámpái
 const on=F.ss(t,1.3,1.45)*(.92+.08*F.hit(t%1.2,0,.3));for(let k=0;k<12;k++){const p=((t*.012+k/12+.07*h(k))%1),X=p*1000-110;G.al(.16+.1*h(k+3));x.drawImage(G.pf[0],X-150,360+70*h(k+5),300,64)}x.globalAlpha=1;G.glow(1,730,267,190,60,.5*on);G.glow(1,730,369,190,60,.4*on);G.glow(0,651,267,44,44,.6*on);G.glow(0,528,318,60,60,.35*on);G.glow(1,651,267,30,30,.9*on);G.glow(1,651,369,26,26,.7*on);G.glow(0,528,318,26,26,.8*on);
 // kéményfüst
 for(let j=0;j<2;j++)for(let k=0;k<9;k++){const p=((t*.34+k/9+j*.05)%1),q=j?344:306,s=k*3+j*41;G.puff(0,q+p*p*90+F.n1(s+t*.5)*10*p,(j?203:177)-p*170,9+17*p+4*h(s),p,.85*F.ss(t,.4,1.2))}
 // az ember: fejére húzza a sisakot, majd felmászik a létrán
 if(t<1.1){const k=F.hit(t,.6,.1),tw=1-.5*F.ss(t,1.03,1.1);x.fillStyle='#0a0d18';G.al(.3);x.beginPath();x.ellipse(GX+2,481,34*MS,6*MS,0,0,7);x.fill();x.globalAlpha=1;G.rt('k6',214,480,0,MS*(1+.03*k)*tw,MS*(1-.045*k),GX-214,0);A.star(GX+17*MS,480-128*MS,13*MS,F.win(t,.6,.66,.7,.95))}
 else{// megfordul, odakocog (2,7 m-t 1 mp alatt), majd fokonként mászik: 0,3 m-es fokok, kb. 3 fok másodpercenként
  const u=F.seg(t,1.1,2.1),st=F.seg(t,2.1,4.9)*8,f=st-Math.floor(st),n=Math.floor(st),od=n%2,X=F.lerp(GX,LX,F.lerp(u,F.sm(u),.5)),V=480-FOOT*F.ss(t,2,2.15)-(n+F.sm(f))*RUNG,r=od?1-F.sm(f):F.sm(f),sw=Math.sin(u*12.566);
  if(u<1){x.fillStyle='#0a0d18';G.al(.3);x.beginPath();x.ellipse(X,480,34*MS,6*MS,0,0,7);x.fill();x.globalAlpha=1;back(X,V+1,.035+.02*sw,.5+.5*F.ss(t,1.1,1.18),3*Math.abs(sw),Math.max(0,sw)*.5,Math.max(0,-sw)*.5,0,-20+9*sw,hang(-5+9*sw),23+9*sw,hang(5+9*sw));for(let k=0;k<4;k++)G.puff(1,F.lerp(GX,LX,(k+.5)/4),480,7,F.seg(u,(k+.5)/4,(k+.5)/4+.5),.4)}
  else back(X,V,(od?1:-1)*.035*Math.sin(f*3.14),1,0,1-r,r,1,-22,-GRIP*(5+1-r),25,-GRIP*(5+r));
  // a sisaklámpa fénye a létrán és a gép oldalán
  G.glow(0,X,V-150*MS,34,26,.5);G.glow(1,X,V-176*MS,70,58,.42)}
 G.fill('#000',Math.max(1-F.ss(t,0,.3),F.ss(t,4.6,4.8)))};
// ---- fülke ----
const LP=[[561,76,1,0,17],[575,119,1,.3,17],[265,276,3,.6,20],[311,266,1,.9,20],[356,256,2,1.2,20]];
const needle=(x,y,a,l,w,c)=>{const q=G.x;q.save();q.translate(x,y);q.rotate(a);q.fillStyle='rgba(0,0,0,.3)';q.beginPath();q.moveTo(-l*.28,3);q.lineTo(l+1,4.5);q.lineTo(-l*.28,7);q.fill();q.fillStyle='#17130f';q.beginPath();q.moveTo(-l*.3,-w);q.lineTo(l,-.8);q.lineTo(l,.8);q.lineTo(-l*.3,w);q.fill();q.fillStyle=c;q.beginPath();q.moveTo(l*.2,-w*.55);q.lineTo(l*.96,-.4);q.lineTo(l*.96,.5);q.lineTo(l*.2,w*.4);q.fill();q.restore();q.fillStyle='#17130f';q.beginPath();q.arc(x,y,w*1.9,0,7);q.fill();q.fillStyle='#8d7a55';q.beginPath();q.arc(x-.6,y-.8,w*1.05,0,7);q.fill()};
A.cabin=t=>{const x=G.x,P=3,on=F.ss(t,P,P+.12),run=F.ss(t,P+.15,4.6),hb=F.hit(t,2.4,.12)*.6+F.hit(t,2.55,.12)*.4+F.hit(t,1.8,.12)*.5+F.hit(t,1.95,.12)*.3,sh=on*(1.2+3.4*run);G.view(C.cabin,t,sh+hb*.8,0);G.im('pn',0,0);
 // mutatók: ébredés; indításkor túllendülnek, aztán beállnak az üzemi jelre (a piros mező előtt, a kis műszer a zöldben)
 const w=F.ss(t,.7,1.7),j=F.n1(t*26)*.05*(on?1:.35),sw=t>P+.12?Y.step(t-P-.12,6,.2):0,s3=t>P+.12?Y.step(t-P-.12,7,.3):0;needle(125,188.5,F.lerp(-3.7,-3.05,w)+sw*1.35+j+hb*.3*(1-on),31,2.7,'#a8231a');needle(279,159,F.lerp(-3.75,-3.3,w)+sw*1.4+j*1.3+hb*.36*(1-on),48,3.4,'#a8231a');needle(437,160,F.lerp(-2.62,-2.5,w)+s3*.47+j*.7+hb*.2*(1-on),52,2.6,'#a8231a');
 G.fill('#03050a',.8*(1-.38*F.ss(t,.5,1.6))*(1-.86*on));
 for(const q of LP){const k=(t>q[3]+.12?1:0)*(q[2]===2?(on?1:.55+.45*Math.sin(t*10.47)):1)*(.88+.12*F.n1(t*15+q[0]));if(k<=0){x.fillStyle='#07080b';x.globalAlpha=.62;x.beginPath();x.arc(q[0],q[1],q[4]*.72,0,7);x.fill();x.globalAlpha=1;continue}G.glow(q[2]===3?5:q[2],q[0],q[1],q[4]*3.4,q[4]*3.4,.5*k);G.glow(4,q[0],q[1],q[4]*.8,q[4]*.8,.75*k)}
 G.glow(1,125,188,70,70,.2*w+.14*on);G.glow(1,279,159,90,90,.2*w+.14*on);G.glow(1,429,132,70,70,.2*w+.14*on);
 // a gomb köré húzódó fény, a kéz és a lenyomás
 const wait=F.win(t,1.9,2.6,P-.05,P+.05);G.glow(1,502,325,86,86,wait*(.36+.2*Math.sin(t*10.47)));
 const pr=F.win(t,P-.06,P,P+.16,P+.4),in_=F.ss(t,1.9,2.62),out=F.in3(F.seg(t,P+.35,P+.95)),hx=(1-in_)*230+out*260+F.n1(t*2.2)*2.5-pr*4+(t<P?6:0)*(1-pr),hy=(1-in_)*210+out*220+F.n1(t*2.5+7)*2.5+pr*5-(t<P?9:0)*(1-pr);
 x.fillStyle='#000';G.al(.45*pr);x.beginPath();x.ellipse(502,325,33,34,0,0,7);x.fill();x.globalAlpha=1;G.al(.3*in_);x.beginPath();x.ellipse(505+hx+34,312+hy+46,54,22,.7,0,7);x.fill();x.globalAlpha=1;if(in_>0&&out<1)G.sp('h8',hx,hy);
 // beindul: felvillanás, gőz a panel réseiből
 G.glow(0,502,325,420,340,.8*F.hit(t,P,.13));if(on)for(let k=0;k<12;k++){const p=((t-P)*(.8+.4*h(k))+h(k+3))%1;G.puff(0,60+680*h(k+5)+p*20,470-p*190,16+24*h(k+1),p,.34*run+.1)}
 G.fill('#ff2a10',G.calm?.03*run:.05*run*(.5+.5*Math.sin(t*20.9))*F.hit(t,P,1.2));G.fill('#fff',G.calm?0:.28*F.hit(t,P,.07));G.fill('#000',Math.max(1-F.ss(t,0,.1),0))};
// ---- indulás lefelé ----
// ---- forgó fúrófej: a menet képe egyszer elkészül 12 állásban; lefelé fúr, ezért a menet a forgással a hegytől fölfelé vándorol ----
const BW=64,BH=46,BN=12,BX=334,BY=388;let BT=null;
const bit=()=>BT||(BT=cv(BW*BN,BH,q=>{const I=q.createImageData(BW*BN,BH),o=new Uint32Array(I.data.buffer),C=[[18,15,13],[62,58,54],[108,102,95],[196,188,174]];for(let n=0;n<BN;n++)for(let y=0;y<BH;y++)for(let x=0;x<BW;x++){const v=y/BH,X=x-BW/2+.5,R=28*(1-v)+.6,s=X/R,a=Math.asin(F.cl(s,-1,1))/6.283,p=v*3.4-a+n/BN+9,f=p-Math.floor(p),fl=f<.3,W2=R*(fl?1.13:.96)+(fl?.8:0);if(Math.abs(X)>W2)continue;const e=Math.abs(X)>W2-1.1||(f>=.3&&f<.4),k=e?0:fl?(f<.2?3:2):1,sh=(e?1:.62+.5*Math.sqrt(Math.max(0,1-Math.pow(s+.25,2)/1.6))),ht=e?0:Math.pow(v,1.6)*.75,c=C[k];o[y*BW*BN+n*BW+x]=(255<<24|Math.min(255,c[2]*sh*(1-ht)+30*ht)<<16|Math.min(255,c[1]*sh*(1-ht)+120*ht)<<8|Math.min(255,c[0]*sh*(1-ht)+250*ht))>>>0}q.putImageData(I,0,0)}));
// a gép orral lefelé, az eredeti helyén, forgó fejjel; 1,5 fordulat/mp
const rig=(dx,dy,t)=>{const x=G.x,b=bit(),n=Math.floor((t*(G.calm?.4:1.5)%1)*BN)%BN,o=x.imageSmoothingEnabled;G.sp('d7',dx,dy);x.imageSmoothingEnabled=false;x.drawImage(b,n*BW,0,BW,BH,BX+dx,BY+dy,BW*2,BH*2);x.imageSmoothingEnabled=o};
const depth=t=>54+34*F.ss(t,.1,1.1)+(t>1?(t-1)*(t-1)*95+(t-1)*70:0);
A.launch=t=>{const x=G.x,S=sky(),ty=depth(t),dx=F.n1(t*41)*1.6*(G.calm?0:1),mv=F.ss(t,.9,1.3);G.view(C.launch,t,3.2+2.6*mv,0);
 x.drawImage(S[1],-40,-900,860,960);G.glow(1,470,-60,420,260,.6);G.im('gr',0,0);
 // járat: a gép mögött nyílik
 x.save();x.beginPath();x.moveTo(296,40);x.lineTo(496,40);x.lineTo(496,ty-122);x.lineTo(462,ty-108);x.lineTo(398,ty+3);x.lineTo(334,ty-108);x.lineTo(296,ty-122);x.closePath();x.clip();G.im('gd',300,0);x.restore();
 // fény a frissen vágott kőzeten
 G.glow(2,398,ty-8,170,130,.75);G.glow(1,398,ty+2,90,70,.8);
 // a gép (a test a felszín fölött is látszik)
 const Y0=ty-480;rig(dx,Y0,t);const fl=.75+.25*F.n1(t*33);G.glow(1,398+dx,ty-20,74,90,.6*fl);G.glow(0,398,ty,34,30,.9*fl);
 G.glow(1,350+dx,Y0+383,26,26,.8);G.glow(1,446+dx,Y0+383,26,26,.8);G.glow(0,398+dx,Y0+264,24,24,.6);
 G.spark(46,398,ty-4,t+1,300,.5*Y.G*M.rig,-2.85,-.3,2.3,3);G.spark(24,398,ty-40,t+2,210,.5*Y.G*M.rig,-3.5,.36,1.7,77);
 // fölvágott föld: rögök repülnek ki a járatból
 const top=Math.min(ty-60,58),ej=1-.75*F.ss(t,1.6,2.6);for(let k=0;k<70;k++){const T=.7+.7*h(k),u=t+T-h(k+5)*T,cc=Math.floor(u/T),p=u-cc*T,z=k*2.3+cc*5.1;if(h(z+9)>ej)continue;const vx=(h(z)-.5)*330,vy=-(150+330*h(z+1)),X=398+(h(z+2)-.5)*110+vx*p,Yy=top+vy*p+Y.fall(p)*M.rig,s=3+9*h(z+3)*h(z+4);x.fillStyle=h(z+6)>.5?'#3a2517':'#6b4527';x.fillRect(X,Yy,s*1.2,s);x.fillStyle='#8a5c36';x.fillRect(X,Yy,s*1.2,s*.3)}
 for(let k=0;k<16;k++){const p=(t*(.7+.4*h(k))+h(k+8))%1;G.puff(k%2,398+(h(k+1)-.5)*(140+240*p),top-p*110*(.4+h(k+2)),24+34*h(k+3),p,.6*ej+.12)}
 // gőz a járatban a gép mögött
 for(let k=0;k<10;k++){const p=(t*1.1+k/10)%1,Yy=Y0-46-p*170;if(Yy>40)G.puff(0,398+(h(k)-.5)*110,Yy,18+18*h(k+2),p,.42*mv)}
 G.fill('#fff',G.calm?0:.2*F.hit(t,0,.08));G.fill('#000',F.ss(t,3.45,3.6)*.8)};
// ---- zuhanás a kőzeteken át ----
const Q=512;let FO=null;
// őscsontváz egyszer legyártva
const fossil=()=>FO||(FO=cv(300,170,q=>{const B='#e9dcb8',K='#4a3b28',ln=(a,b,c,d,w,col)=>{q.strokeStyle=col;q.lineWidth=w;q.beginPath();q.moveTo(a,b);q.lineTo(c,d);q.stroke()};q.lineCap='round';for(let p=0;p<2;p++){const c=p?B:K,o=p?0:4,sp=k=>[70+k*9.6,64+Math.sin(k*.21+.5)*26+(k>15?(k-15)*(k-15)*.42:0)];
  for(let k=1;k<13;k++){const[a,b]=sp(k),l=44*Math.sin(Math.min(1,k/12)*2.7+.3);q.strokeStyle=c;q.lineWidth=3.4+o;q.beginPath();q.moveTo(a,b);q.quadraticCurveTo(a+15,b+l*.6,a-1,b+l);q.stroke()}
  for(let k=0;k<22;k++){const[a,b]=sp(k),[e,f]=sp(k+1);ln(a,b,e,f,Math.max(2,7-k*.24)+o,c);ln(a,b,a-2,b-9+k*.3,2.6+o*.8,c)}
  ln(166,92,150,126,5+o,c);ln(150,126,172,146,4+o,c);ln(172,146,184,144,3+o,c);ln(92,86,80,116,4+o,c);ln(80,116,92,132,3+o,c);
  q.fillStyle=c;q.strokeStyle=c;q.lineWidth=o||.1;q.beginPath();q.moveTo(74,56);q.lineTo(58,38);q.lineTo(34,42);q.lineTo(4,62);q.lineTo(8,70);q.lineTo(40,72);q.lineTo(66,76);q.closePath();q.fill();q.stroke();q.beginPath();q.moveTo(70,78);q.lineTo(38,84);q.lineTo(10,80);q.lineTo(14,88);q.lineTo(44,96);q.lineTo(72,88);q.closePath();q.fill();q.stroke();if(p){for(let k=0;k<8;k++){q.beginPath();q.moveTo(12+k*6,70);q.lineTo(17+k*6,70);q.lineTo(14.5+k*6,79);q.fill();q.beginPath();q.moveTo(15+k*6,84);q.lineTo(20+k*6,84);q.lineTo(17.5+k*6,76);q.fill()}q.fillStyle=K;q.beginPath();q.arc(52,54,6.5,0,7);q.fill();q.beginPath();q.arc(20,60,2.6,0,7);q.fill()}}}));
const crys=(x,y,r,n,sd,c0,c1)=>{const q=G.x;for(let k=0;k<n;k++){const a=-1.57+(k/(n-1)-.5)*2.3+(h(sd+k)-.5)*.2,l=r*(.55+.6*h(sd+k+3)),w=r*(.09+.07*h(sd+k+5)),c=Math.cos(a),s=Math.sin(a);q.fillStyle=c0;q.beginPath();q.moveTo(x-s*w,y+c*w);q.lineTo(x+c*l*.82-s*w,y+s*l*.82+c*w);q.lineTo(x+c*l,y+s*l);q.lineTo(x+c*l*.82+s*w,y+s*l*.82-c*w);q.lineTo(x+s*w,y-c*w);q.fill();q.fillStyle=c1;q.beginPath();q.moveTo(x,y);q.lineTo(x+c*l*.8,y+s*l*.8);q.lineTo(x+c*l,y+s*l);q.lineTo(x+c*l*.82+s*w,y+s*l*.82-c*w);q.lineTo(x+s*w,y-c*w);q.fill()}G.glow(3,x,y-r*.5,r*1.9,r*1.7,.5)};
// kőzetrétegek a járat körül (a zárófilm emelkedése is ezt rajzolja): sc: megtett út képpontban, fo: ősmaradványokkal
const strata=G.strata=(ty,z,sc,fo,rv)=>{/* rv: fordított sorrend – fölfelé fúráskor a legmélyebb réteg jön elöl */const x=G.x,w=G.w,H=G.h,cx=w/2,lh=560*z;
 // rétegek: hullámos határral egymás alatt
 const n=D.ROCK.length,i0=Math.floor((sc-ty)/lh),i1=Math.floor((sc+H-ty)/lh);for(let i=i0;i<=i1;i++){const a=Math.max(0,Math.min(n-1,rv?n-1-i:i)),im=G.I[D.ROCK[a]],y0=i*lh-sc+ty,y1=y0+lh;x.save();x.beginPath();x.moveTo(-30,H+60);for(let X=-30;X<=w+30;X+=9*z)x.lineTo(X,y0+F.fb(X/z*.017+i*9)*26*z+(((X/9/z)|0)%2)*4*z);x.lineTo(w+30,H+60);x.closePath();x.clip();if(im){const s=300*z;x.imageSmoothingEnabled=true;for(let Y=y0-30*z;Y<Math.min(H+30,y1+60*z);Y+=s){if(Y+s<-30)continue;for(let X=cx-s*Math.ceil(cx/s+.5)-((i*97)%200)*z;X<w+30;X+=s)x.drawImage(im,X,Y,s+.6,s+.6)}}else{x.fillStyle=D.ROCKC[a];x.fillRect(-30,y0-40,w+60,H+140)}x.restore();
  x.strokeStyle='#120c08';x.lineWidth=5*z;x.beginPath();for(let X=-30;X<=w+30;X+=9*z){const Y=y0+F.fb(X/z*.017+i*9)*26*z+(((X/9/z)|0)%2)*4*z;X===-30?x.moveTo(X,Y):x.lineTo(X,Y)}x.stroke();
  // leletek: csontváz csak az üledékes kőzetben, ametisztüreg csak a felszínközeli bazaltban (mélyebben a nyomás minden üreget bezár)
  if(fo&&i===0){const f=fossil(),q=1.05*z;x.save();x.translate(cx+16*z,y0+.4*lh);x.scale(q,q);x.translate(-20,0);x.imageSmoothingEnabled=false;x.drawImage(f,0,0);x.restore();x.imageSmoothingEnabled=true}
  if(a===2)for(let q=0;q<4;q++){const X=cx+(q%2?1:-1)*(110+60*h(i+q))*z,V=y0+(.2+.23*q)*lh;x.fillStyle='#070a10';x.beginPath();x.ellipse(X,V,64*z,40*z,.2*(q-1),0,7);x.fill();crys(X,V+30*z,62*z,7,i*9+q*13,'#5b3fb0','#b79cff')}}};
G.rig=rig;
A.dive=(t,d)=>{const x=G.x,w=G.w,H=G.h,k=G.dp,m=Math.min(w,H),z=m/390,cx=w/2,ty=H*(H>w?.6:.72)+F.n1(t*3)*4,v=F.ss(t,0,1.2),sc=(t*520+t*t*210)*z,sh=G.calm?0:(2.4+3*F.ss(t,2,4.2))*z,ox=F.n1(t*31)*sh,oy=F.n1(t*37+9)*sh,out=F.ss(t,4.15,4.5);
 x.setTransform(k,0,0,k,ox*k,oy*k);
 strata(ty,z,sc,1);
 // a mélyben, a gép alatt: Gro'Mor feje a kőzet mögött, kinyíló szemekkel
 const gm=F.win(t,2.2,2.9,3.9,4.2);if(gm>0){const q=Math.min(w*.92,H*.8)/570;const e=F.ss(t,2.8,3.1)*gm;G.gromorHead(cx+F.n1(t*2)*5*z,ty+((H>w?165:120)-60*F.ss(t,2.2,4))*z,q,0,0,e,0,t,.14*gm);x.globalAlpha=1}
 // járat a gép mögött
 const hw=70*z,wl=(Y,s)=>cx+s*(hw+F.fb((Y+sc)/z*.05+s*20)*9*z);x.fillStyle='#0d0907';x.beginPath();x.moveTo(wl(-20,-1),-20);for(let Y=-20;Y<ty-96*z;Y+=7*z)x.lineTo(wl(Y,-1),Y);x.lineTo(cx,ty+3*z);for(let Y=ty-96*z;Y>-20;Y-=7*z)x.lineTo(wl(Y,1),Y);x.closePath();x.fill();x.strokeStyle='#ff7a2a';x.lineWidth=2.4*z;G.al(.55);x.beginPath();x.moveTo(wl(ty-150*z,-1),ty-150*z);x.lineTo(wl(ty-96*z,-1),ty-96*z);x.lineTo(cx,ty+3*z);x.lineTo(wl(ty-96*z,1),ty-96*z);x.lineTo(wl(ty-150*z,1),ty-150*z);x.stroke();x.globalAlpha=1;
 for(let q=0;q<12;q++){const p=(t*1.6+q/12)%1,Y=ty-455*z-p*330*z;G.puff(0,cx+(h(q)-.5)*80*z,Y,(18+20*h(q+2))*z,p,.4)}
 // mélységgel erősödő izzás és sebességcsíkok
 G.al(1);x.globalCompositeOperation='lighter';G.al(.2+.5*F.ss(t,1.5,4.4));x.drawImage(G.gl[2],-w*.35,H*.45,w*1.7,H*1.1);x.fillStyle='#ffd9a0';for(let q=0;q<26;q++){const Y=((h(q)*H*1.6-(t*(1500+1400*h(q+3))+t*t*500)*z)%(H*1.6)+H*1.6)%(H*1.6)-H*.3,X=h(q+5)*w;if(Math.abs(X-cx)<hw)continue;G.al(.16*v);x.fillRect(X,Y,1.6*z,(70+120*h(q+7))*z)}G.nor();
 // a gép
 const s=.86*z;x.save();x.translate(cx+F.n1(t*43)*1.4*z,ty);x.scale(s,s);x.translate(-398,-480);rig(0,0,t);G.glow(1,398,462,96,112,.75);G.glow(0,398,480,44,40,1);G.glow(1,350,383,30,30,.8);G.glow(1,446,383,30,30,.8);G.glow(0,398,264,26,26,.6);G.spark(60,398,476,t+3,420,.5*Y.G*M.rig,-2.9,-.24,2.6,31);G.spark(36,398,436,t+5,300,.5*Y.G*M.rig,-3.6,.46,2,91);x.restore();
 // kőtörmelék csapódik fel
 for(let q=0;q<34;q++){const T=.4+.4*h(q),u=t+h(q+2),cc=Math.floor(u/T),p=u-cc*T,e=q*3+cc*7,X=cx+(h(e)-.5)*90*z+(h(e+1)-.5)*760*z*p,Y=ty-20*z-(260+520*h(e+2))*z*p+W.FPH.fall(p)*M.rig*.86*z,r=(3+9*h(e+3))*z;x.fillStyle=h(e+4)>.5?'#1d1410':'#5c4433';x.fillRect(X,Y,r*1.3,r)}
 // áttörés: a kőzet megszűnik alatta
 if(out>0){x.fillStyle='#040305';const Y=F.lerp(H+40*z,ty-60*z,out);x.beginPath();x.moveTo(-30,H+60);for(let X=-30;X<=w+30;X+=12*z)x.lineTo(X,Y+F.fb(X/z*.03+4)*44*z);x.lineTo(w+30,H+60);x.fill();for(let q=0;q<30;q++){const p=(t-4.2-h(q)*.2);if(p<0)continue;x.fillStyle='#2a1a12';const r=(8+26*h(q+3))*z;x.fillRect(cx+(h(q+1)-.5)*w*1.1,Y-20*z+p*p*1500*z*(.6+h(q+2)),r,r*.8)}}
 G.scr();G.fill('#fff1cf',G.calm?0:.24*F.hit(t,0,.08));G.fill('#040305',F.ss(t,4.45,4.78))};
G.fr.push(()=>{SK=FO=BT=null});
})(window);
