/* DrillBear™ – a kisfilm 5. felvonása: az álom, a mosoly, a tervrajz, az építés és a kész gép (3–5. kép). */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,C=D.CAM,A=W.FSC,h=F.h,Y=W.FPH,M=D.PPM;
const room=(t,crack)=>{G.im('ws',0,-372);G.sp('lamp',0,0);if(crack)A.scar()};
const shade=(x,y,rx,ry,a)=>{const q=G.x;q.fillStyle='#000';G.al(a);q.beginPath();q.ellipse(x,y,rx,ry,0,0,7);q.fill();q.globalAlpha=1};
// csillanás: négyágú csillag
const star=(x,y,r,a)=>{if(a<=0)return;const q=G.x;q.globalCompositeOperation='lighter';G.al(a);q.fillStyle='#fff6d8';q.beginPath();q.moveTo(x,y-r);q.lineTo(x+r*.09,y-r*.09);q.lineTo(x+r,y);q.lineTo(x+r*.09,y+r*.09);q.lineTo(x,y+r);q.lineTo(x-r*.09,y+r*.09);q.lineTo(x-r,y);q.lineTo(x-r*.09,y-r*.09);q.fill();G.nor();G.glow(0,x,y,r*.7,r*.7,a*.8)};
A.star=star;
A.dream=t=>{const x=G.x,g=F.ss(t,1.1,2.6),k=F.back(F.seg(t,1.25,2.5)),bob=Math.sin(t*1.6)*4;G.view(C.dream,t,0,0);room(t,1);const px=(G.V[1]-398)*.035;
 shade(270+px,502,112,12,.34);G.sp('br',px*.6,0);const sy=1+.004*Math.sin(t*2),ey=A.lids('m3',t,.55);G.rt('m3',250,500,0,1,sy,px,0);if(ey)G.rt(ey,250,500,0,1,sy,px,0);
 G.fill('#04060c',.26*g);
 // az üres lapról felszálló fényszemek földgömbbé állnak össze
 x.globalCompositeOperation='lighter';for(let i=0;i<90;i++){const q=i*2.17,p=F.seg(t,.25+h(q)*1.1,1.5+h(q)*1.3);if(p<=0||p>=1)continue;const e=F.sm(p),a=h(q+1)*6.28+p*5,r=(1-e)*(40+80*h(q+2))+96*e*(.5+.5*h(q+3)),X=F.lerp(404,482.5,e)+Math.cos(a)*r*(.4+.6*e),Y=F.lerp(520,140,e)+Math.sin(a)*r*(.25+.75*e),s=1.6+2.6*h(q+4);G.al(Math.sin(p*3.14)*.95);x.fillStyle=i%3?'#ffd98a':'#bfe6ff';x.fillRect(X,Y,s,s)}G.nor();
 if(k>0){G.glow(0,482.5,140+bob,190,190,.55*g);G.glow(1,482.5,140+bob,300,260,.3*g);x.globalAlpha=F.cl(F.seg(t,1.25,1.7),0,1);G.rt('ea',482.5,140,(1-F.cl(k,0,1))*-2.2+.03*Math.sin(t*.8),Math.max(.01,k),0,0,bob);x.globalAlpha=1;
  const p=.6+.4*Math.sin(t*5.24);G.glow(1,486,138+bob,60,64,.6*g*p);G.glow(0,486,138+bob,28,30,.75*g*p);star(452,82+bob,30,F.win(t,2.7,2.85,2.9,3.4))}
 // a látomás fénye az arcon
 G.glow(1,306+px,214,74,84,.34*g);G.glow(0,300+px,330,90,120,.14*g);G.dust(40,170,-40,600,440,t+9,2,.6,7);G.fill('#000',1-F.ss(t,0,.3))};
A.smile=t=>{const x=G.x;G.view(C.smile,t,0,0);room(t,1);const px=(G.V[1]-398)*.035;shade(288+px,498,118,12,.34);G.sp('br',px*.6,0);G.sp('hl',px*.6,0);G.sp('m4',px,0);const ey=A.lids('m4',t,.24);if(ey)G.sp(ey,px,0);
 const s=F.win(t,.55,.68,.72,1.1);star(307+px,164,13,s);G.glow(1,330+px,300,150,110,.36);G.glow(0,300+px,180,90,90,.12+.2*s);G.dust(34,170,-40,600,440,t+3,2,.6,9)};
// ---- tervrajz: a vonalak a fúró hegyétől rajzolódnak ki ----
const BX=112,BY=94,BW=560,BH=316;let ln=null;
const lines=()=>{if(G.ln)return G.ln;const c=document.createElement('canvas');c.width=BW;c.height=BH;const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(G.I.bp,0,0);const s=q.getImageData(0,0,BW,BH),v=new Uint8Array(BW*BH),sx=new Float32Array(66),sy=new Float32Array(66),sn=new Float32Array(66);for(let i=0;i<v.length;i++){const k=v[i]=s.data[i*4];if(k){const j=k>>2;sx[j]+=i%BW;sy[j]+=(i/BW)|0;sn[j]++}}for(let j=0;j<66;j++){if(sn[j]){sx[j]/=sn[j];sy[j]/=sn[j]}else if(j){sx[j]=sx[j-1];sy[j]=sy[j-1]}else{sx[0]=540;sy[0]=156}}
 q.clearRect(0,0,BW,BH);const id=q.createImageData(BW,BH);ln={c,q,id,o:new Uint32Array(id.data.buffer),v,sx,sy,p:-1};return G.ln=ln};
const EXT=[8,165,8,350, 537,172,537,350, 448,98,448,-30, 537,156,537,-30, 92,27,-30,27, 78,302,-30,302],WHL=[107.5,249,298,441.5];
// a ceruzát fogó kéz, egyszer összerakva: a hüvelykujj a mutatóujj alá hajlik, köztük a ceruza; PT: a ceruza hegye a képen
const PT=[27,5],OX=50,OY=6;let GR=null;G.fr.push(()=>{GR=null});
const grip=()=>{if(GR)return GR;const a=D.AT.h2,I=G.I[a[0]],mk=()=>{const c=document.createElement('canvas');c.width=a[3]+OX;c.height=a[4]+OY;return c},th=q=>{q.beginPath();q.moveTo(0,138);q.lineTo(62,138);q.lineTo(80,176);q.lineTo(103,186);q.lineTo(103,202);q.lineTo(72,226);q.lineTo(0,226);q.closePath()},c=mk(),q=c.getContext('2d'),T=mk(),z=T.getContext('2d');
 q.save();q.translate(OX,OY);q.drawImage(I,a[1],a[2],a[3],a[4],0,0,a[3],a[4]);q.globalCompositeOperation='destination-out';th(q);q.fill();q.restore();z.translate(OX,OY);th(z);z.clip();z.drawImage(I,a[1],a[2],a[3],a[4],0,0,a[3],a[4]);
 // a ceruza a kéz mögött fut a hüvelykujj tövéig
 q.save();q.globalCompositeOperation='destination-over';q.translate(PT[0],PT[1]);q.rotate(.86);q.fillStyle='#e0a52c';q.fillRect(26,-8,128,9);q.fillStyle='#a8761a';q.fillRect(26,1,128,7);q.fillStyle='#e8c48a';q.beginPath();q.moveTo(8,-2.4);q.lineTo(27,-8);q.lineTo(27,8);q.lineTo(8,2.4);q.fill();q.fillStyle='#2a1a10';q.beginPath();q.moveTo(0,0);q.lineTo(10,-3);q.lineTo(10,3);q.fill();q.globalCompositeOperation='destination-over';q.fillStyle='#1b120c';q.fillRect(24,-10,132,20);q.beginPath();q.moveTo(-3,0);q.lineTo(26,-10);q.lineTo(26,10);q.fill();q.restore();
 // a behajlított hüvelykujj töve: a nyíló rés helyén bőr, árnyékos széllel és körvonallal
 const web=(k,p)=>{q.fillStyle=k;q.beginPath();for(let i=0;i<p.length;i+=2)q.lineTo(p[i],p[i+1]);q.fill()};web('#e8aa7a',[112,212,154,205,154,213,134,229,121,233,114,224]);web('#cd8562',[110,211,119.5,211,122,220,133,229,129,236,120,233,114,225]);q.strokeStyle='#3c0d03';q.lineWidth=2;q.beginPath();q.moveTo(109.6,212.5);q.quadraticCurveTo(113.6,226.5,120.5,234);q.stroke();
 q.save();q.translate(OX+98,OY+200);q.rotate(.5);q.translate(-OX-98,-OY-200);q.drawImage(T,0,0);q.restore();return GR=c};
const dim=(x0,y0,x1,y1,p)=>{if(p<=0)return;const x=G.x,X=F.lerp(x0,x1,p),Y=F.lerp(y0,y1,p);x.beginPath();x.moveTo(x0,y0);x.lineTo(X,Y);const a=Math.atan2(y1-y0,x1-x0);x.moveTo(x0+9*Math.cos(a+.4),y0+9*Math.sin(a+.4));x.lineTo(x0,y0);x.lineTo(x0+9*Math.cos(a-.4),y0+9*Math.sin(a-.4));if(p>=1){x.moveTo(x1-9*Math.cos(a+.4),y1-9*Math.sin(a+.4));x.lineTo(x1,y1);x.lineTo(x1-9*Math.cos(a-.4),y1-9*Math.sin(a-.4))}x.stroke()};
A.plan=t=>{const x=G.x,B=lines(),p=F.ss(t,.05,1.75),lv=(p*256)|0;if(lv!==B.p){B.p=lv;const v=B.v,o=B.o;for(let i=0;i<v.length;i++){const k=v[i];if(!k||k>lv){o[i]=0;continue}const d=lv-k;o[i]=d<10&&p<1?0xffffffff:((d<40&&p<1?255:226)<<24|0xffe9cf)>>>0}B.q.putImageData(B.id,0,0)}
 G.view(C.plan,t,0,-.03+.03*F.ss(t,0,2));x.fillStyle='#143a63';x.fillRect(-900,-1400,2600,3300);
 x.fillStyle='#8fc0e8';for(let k=-45;k<85;k++){x.globalAlpha=k%5?.09:.2;x.fillRect(k*20,-1400,1.1,3300)}for(let k=-70;k<95;k++){x.globalAlpha=k%5?.09:.2;x.fillRect(-900,k*20,2600,1.1)}
 // hajtásélek
 x.globalAlpha=.16;x.fillStyle='#fff';x.fillRect(389,-1400,2,3300);x.fillRect(-900,254,2600,2);x.fillStyle='#000';x.fillRect(391,-1400,3,3300);x.fillRect(-900,256,2600,3);x.globalAlpha=1;
 x.drawImage(B.c,BX,BY);
 const i=F.cl(p*65,0,64),j=i|0,f=i-j,a=p>=1?0:1,fx=BX+B.sx[j]+(B.sx[j+1]-B.sx[j])*f+Math.sin(t*23)*5,fy=BY+B.sy[j]+(B.sy[j+1]-B.sy[j])*f+Math.sin(t*31)*16;
 // méretvonalak, segédkörök
 // (a rajzról mérve: kerékközepek, csúcs, legszélső pontok) segédvonalak a géptől a méretvonalig
 x.strokeStyle='#cfe9ff';x.lineWidth=.8;const w0=F.ss(t,1.2,1.5);if(w0>0){x.globalAlpha=.5*w0;x.beginPath();for(let i=0;i<EXT.length;i+=4){x.moveTo(BX+EXT[i],BY+EXT[i+1]);x.lineTo(BX+EXT[i+2],BY+EXT[i+3])}x.stroke()}x.lineWidth=1.7;x.globalAlpha=.8;dim(BX+8,BY+342,BX+537,BY+342,F.ss(t,1.35,1.8));dim(BX+448,BY-22,BX+537,BY-22,F.ss(t,1.5,1.9));dim(BX-22,BY+302,BX-22,BY+27,F.ss(t,1.45,1.9));const q=F.ss(t,1.5,2);if(q>0){for(let i=0;i<4;i++){const X=BX+WHL[i],V=BY+280;x.beginPath();x.arc(X,V,22,-1.57,-1.57+6.283*q);x.stroke();x.beginPath();x.moveTo(X-28*q,V);x.lineTo(X+28*q,V);x.moveTo(X,V-28*q);x.lineTo(X,V+28*q);x.stroke()}x.beginPath();x.moveTo(BX+430,BY+164);x.lineTo(BX+430+130*q,BY+164);x.stroke()}x.globalAlpha=1;
 G.glow(0,fx,fy,34,34,.9*a*(1-F.seg(t,1.7,1.8)));
 // a rajzoló kéz ceruzával
 const m=F.ss(t,1.6,2.05),X=fx+m*330,V=fy+m*420;x.drawImage(grip(),X-PT[0],V-PT[1]);
 G.glow(1,330,60,620,560,.12);G.fill('#dff2ff',F.in3(F.seg(t,2.26,2.4))*.9);G.fill('#000',1-F.ss(t,0,.12))};
// ---- építés ütemre ----
const chain=(x,y0,y1,s)=>{const q=G.x;for(let y=y1,k=0;y>y0;y-=s*1.5,k++){q.fillStyle='#0d0d0f';if(k&1){q.fillRect(x-s*.22,y-s*1.7,s*.44,s*1.8);q.fillStyle='#565a5e';q.fillRect(x-s*.1,y-s*1.6,s*.18,s*1.6)}else{q.strokeStyle='#0d0d0f';q.lineWidth=s*.5;q.strokeRect(x-s*.42,y-s*1.5,s*.84,s*1.4);q.strokeStyle='#6d7276';q.lineWidth=s*.22;q.strokeRect(x-s*.42,y-s*1.5,s*.84,s*1.4)}}};
const dark=a=>G.fill('#05070c',a);
const thud=(t,t0)=>G.calm?0:9*F.hit(t,t0,.14);
const bang=(x,y,t,n,w,sd)=>{for(let k=0;k<n;k++){const q=k*1.9+sd;G.puff(k%2,x+(h(q)-.5)*w+(h(q+1)-.5)*180*t,y-22*h(q+2)*t*3,22+34*h(q+3),F.seg(t,0,.7+.5*h(q+4)),.75)}};
// a fúrófej (kúp) súlypontja: a talpától a hossz negyede; fölötte fog a lánc
const CG=584+(D.AT.mc[5]+D.AT.mc[3]-584)/4;
A.build=t=>{const x=G.x,k=Math.min(3,(t/1.2)|0),u=t-k*1.2,fl=.9+.1*F.n1(t*17);
 if(k===0){const e=F.out3(F.seg(u,0,.6)),X=F.lerp(-560,0,e);G.view(C.b1,u,thud(u,.56)+(u<.6?1.4:0),0);room(t,0);shade(X+290,494,320,15,.5);G.sp('mt',X,0);if(u<.6)for(let i=0;i<9;i++)G.puff(1,X+560-i*38,488,20+10*h(i),F.cl((u*2+i*.11)%1,0,1),.6);bang(X+300,488,u-.56,14,420,2);G.glow(0,398,60,330,420,.12*fl);dark(.14)}
 else if(k===1){const e=F.seg(u,0,.6),Y=(1-e)*(1-e)*-96,b=u>.6?Math.sin((u-.6)*46)*1.2*Math.exp(-(u-.6)*9):0;G.view(C.b2,u,thud(u,.6)*.4,0);room(t,0);shade(290,494,320,15,.5);G.sp('mt',0,0);chain(96,-420,113+Y,11);chain(500,-420,107+Y,11);G.sp('mb',0,Y+b);bang(290,372,u-.6,7,460,5);G.glow(0,398,60,330,420,.12*fl);dark(.14)}
 else if(k===2){// hegesztés: ívfény villan a varraton
  const s=u<.6?0:1,wx=(s?332:210)+(u-s*.6)*70,wy=s?196:262,on=(u%.6)>.06&&(u%.6)<.52?1:0,ar=on*(G.calm?.55:.55+.45*Math.abs(F.n1(t*47)));G.view(C.b3,u,.6*on*(G.calm?0:1),0);room(t,0);G.sp('mt',0,0);G.sp('mb',0,0);dark(.8-.34*ar);G.glow(3,wx,wy,250,230,.55*ar);G.glow(4,wx,wy,46,46,1*ar);G.glow(1,wx,wy,120,110,.4*ar);if(on)G.spark(40,wx,wy,u%.6,210,.5*Y.G*M.build,-2.9,-.2,1.7,s*50+7);for(let i=0;i<5;i++)G.puff(0,wx+F.n1(i+t)*14,wy-26-i*15,14+7*i,((t*1.4+i*.2)%1),.35*on)}
 else{const e=F.out3(F.seg(u,0,.58)),X=F.lerp(150,0,e),sw=(1-e)*(1-e)*.07,on=F.ss(u,.86,.9)*(1-.7*F.win(u,.91,.92,.94,.95));G.view(C.b4,u,thud(u,.6)*1.4,0);room(t,0);shade(290,494,320,15,.5);chain(CG+X,-420,145,11);G.rt('mc',CG,145,sw,1,1,X,0);G.sp('mt',0,0);G.sp('mb',0,0);bang(590,240,u-.6,10,120,9);if(u>.6)G.spark(44,590,238,u-.6,330,.5*Y.G*M.build,-3.1,3.1,2.4,21);dark(.26-.2*on);
  G.glow(1,568,150,54,54,.95*on);G.glow(1,568,331,54,54,.95*on);G.glow(0,568,150,20,20,on);G.glow(0,568,331,20,20,on);G.glow(1,352,240,60,60,.8*on);G.glow(1,470,240,260,200,.3*on)}
 if(u<.05&&k>0)G.fill('#fff',G.calm?0:.12);G.fill('#000',k===3?F.ss(u,1.1,1.2):0)};
A.reveal=t=>{const x=G.x,on=F.ss(t,0,.35),w=F.ss(t,2.5,3);G.view(C.reveal,t,1.1*F.hit(t,0,.3),0);G.im('p5c',0,0);
 // integetés
 G.rt('k5a',646,357,w*(.1+.3*Math.sin((t-2.5)*7.5)),MK,MK,9.8,39.6);
 const p=.9+.1*Math.sin(t*8);for(const q of LM)G.glow(q[3],q[0],q[1],q[2],q[2],q[4]*on*p);
 star(745,237,14+30*F.win(t,3.2,3.5,3.55,4.2),F.win(t,3.2,3.45,3.6,4.3));star(645,128,30,.35+.35*Math.sin(t*3.1));
 // fénypászta fut végig a fúrón
 const s=F.seg(t,1.3,2.8);if(s>0&&s<1){x.save();x.beginPath();x.rect(452,96,300,266);x.clip();x.globalCompositeOperation='lighter';G.al(.34*Math.sin(s*3.14));x.translate(440+s*330,230);x.rotate(.3);x.drawImage(G.gl[0],0,0,128,128,-26,-210,52,420);x.restore()}
 for(let k=0;k<7;k++){const q=(t*.5+k/7)%1;G.puff(0,60+k*58+q*12,356-q*56,11+8*h(k),q,.3)}
 G.dust(44,120,-10,760,440,t+5,2,.7,17);G.fill('#000',1-F.ss(t,0,.16))};
// lámpák: két sarokfény, a csukló jelzője, a fogaskerekek ablaka; MK: az ember a gép léptékében (1,75 m)
const LM=[[565,145,50,1,.85],[565,326,44,1,.7],[349,235,44,0,.8],[467,232,34,1,.3],[515,232,34,1,.3]],MK=.684;
})(window);
