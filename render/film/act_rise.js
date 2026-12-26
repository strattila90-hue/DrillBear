/* DrillBear™ – a kisfilm: Gro'Mor a mag köré tekeredve (coil), felemelkedik a lávatóból (rise), majd kitárul a torka (maw) (v7.81). */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,C=D.CAM,A=W.FSC,P=W.PIX,L=D.PAL,R=W.GROMOR,h=F.h,PI2=Math.PI*2;
// a barlang képe; a láva és fölötte a forró levegő soronként hullámzik
const cave=(t,k)=>{const x=G.x,i=G.I.gb;G.im('gb',0,0);if(i)for(let y=694;y<890;y+=7)x.drawImage(i,0,y,782,7,Math.sin(y*.11+t*3.1)*k+Math.sin(y*.047-t*1.7)*k,y,782,7);
 G.glow(1,390,800,420,120,.12+.05*Math.sin(t*2.3));G.glow(1,512,990,26,26,.5+.2*F.n1(t*17));for(let j=0;j<6;j++){const p=(t*.42+j/6)%1;G.puff(2,264+26*Math.sin(j*2+t)*p-46*p,966-120*p,15+20*p,p,.55)}};
A.rise=(t,d)=>{const x=G.x,up=F.out3(F.seg(t,1.2,3.5)),dy=690*(1-up),q=F.win(t,.45,1.2,3.1,3.8),roar=F.ss(t,5.28,5.6),bre=Math.sin(t*2.1),y0=R.LAKE;
 G.view(C.rise,t,1.6*q+7*F.hit(t,5.4,.6),0);cave(t,1+1.6*q);
 // buborékok ott, ahol fel fog törni
 for(let k=0;k<9;k++){const p=F.seg(t,.35+k*.09,.95+k*.09);if(p>0&&p<1){x.fillStyle=k&1?'#ffb03c':'#e8641c';G.al(1-p);x.beginPath();x.ellipse(330+k*28+20*h(k),y0+18*h(k+3)-4,(5+16*p)*(.6+h(k+5)),(2+6*p),0,0,PI2);x.fill()}}x.globalAlpha=1;
 if(up>0){x.save();x.beginPath();x.moveTo(0,0);x.lineTo(782,0);x.lineTo(782,y0);for(let X=782;X>=0;X-=18)x.lineTo(X,y0+2.5*Math.sin(X*.09+t*6)+2*Math.sin(X*.041-t*4));x.closePath();x.clip();
  G.gromor(0,dy+4*bre,(7*Math.sin(t*1.3)+16*F.win(t,3.9,4.4,4.7,5.2)*Math.sin((t-3.9)*4.2))*up,.02*Math.sin(t*1.7)-.05*roar,roar+.05*Math.sin(t*37)*roar,F.ss(t,3.5,3.8),.75*roar,t);
  // róla csorgó láva
  const wet=1-F.ss(t,3.2,6);for(let k=0;k<46;k++){const p=(t*(.9+.6*h(k))+h(k+4))%1,X=300+330*h(k+11),Y=dy+170+430*h(k+2)+260*p*p;G.al(wet*(1-p));x.fillStyle=k%3?'#f07a1c':'#ffc64a';x.fillRect(X,Y,3,5+16*p)}x.globalAlpha=1;x.restore();
  // fröccsenés a tó színén
  const sp=(1-F.ss(t,3.3,4.2))*F.ss(t,1.15,1.35);if(sp>.02){for(let k=0;k<6;k++)G.spark(16,330+k*48,y0+4,t+k*.13,(260+240*h(k+2))*sp,330,-2.2,-.9,3.4,21+k*7);G.glow(1,440,y0,230,52,.8*sp)}G.glow(1,440,y0+4,190,18,.55);
  for(let k=0;k<8;k++)G.puff(k%3?1:0,300+280*h(k),y0-10-70*h(k+4),46+40*h(k+2),F.seg(t,1+h(k)*1.5,2.5+h(k)*2),.4)}
 G.dust(46,140,300,700,1000,t+3,3,.9,17,'#ffae4a');G.fill('#000',1-F.ss(t,0,.35))};
// a belső mag körül: alszik, aztán a szívverésére kinyitja a szemét; a parányi szikra a gép
A.coil=(t,d)=>{const x=G.x,hb=F.hit((t+6)%1.2,0,.22)+.7*F.hit((t+5.75)%1.2,0,.2),e=F.ss(t,3.0,3.35),q=F.ss(t,.3,4.4);G.view(C.coil,t,3*F.hit(t,3.05,.5),0);G.im('gc',0,0);
 G.glow(1,450,440,400,400,.1+.13*hb);G.glow(1,120,480,120,150,.16*hb);G.glow(1,830,470,110,150,.16*hb);G.glow(1,240,600,130,60,.2*hb);
 for(let k=0;k<5;k++)G.glow(1,140+660*h(k+3)+30*Math.sin(t*.5+k),120+680*h(k+8),150,46,.07);
 G.gromorHead(408,580-6*e-3*hb,.58,.03*Math.sin(t*1.1)-.04*e,.05*hb+.22*F.ss(t,3.5,4.4),e,.2+.35*hb*e,t);
 // a gép: apró izzó pont, utána fénycsík; hozzá képest látszik, mekkora a lény
 const X=F.lerp(700,470,q),Y=F.lerp(20,330,q);x.strokeStyle='#ffd9a0';x.lineWidth=1.2;for(let k=0;k<8;k++){G.al(.5*(1-k/8));x.beginPath();x.moveTo(X+k*7,Y-k*9.4);x.lineTo(X+k*7+7,Y-k*9.4-9.4);x.stroke()}x.globalAlpha=1;G.glow(0,X,Y,15,15,.9);x.fillStyle='#fff6da';x.fillRect(X-1.3,Y-1.3,2.6,2.6);
 G.dust(50,40,60,860,860,t+6,2.2,.8,23,'#ffb45a');G.fill('#000',Math.max(1-F.ss(t,0,.4),F.ss(t,4.6,4.8)))};
// a gép sötét alakja a torok fénye előtt: a játék gépének képéből egyszer készül
let DK=null;const dark=()=>{if(DK||typeof document==='undefined')return DK;const a=D.AT.d7,i=G.I[a[0]],c=document.createElement('canvas');c.width=a[3];c.height=a[4];const q=c.getContext('2d');if(!i||!q)return null;q.drawImage(i,a[1],a[2],a[3],a[4],0,0,a[3],a[4]);q.globalCompositeOperation='source-atop';q.fillStyle='rgba(10,5,4,.72)';q.fillRect(0,0,a[3],a[4]);const g=q.createLinearGradient(0,0,0,a[4]*.7);g.addColorStop(0,'rgba(255,120,30,.3)');g.addColorStop(1,'rgba(255,120,30,0)');q.fillStyle=g;q.fillRect(0,0,a[3],a[4]);return DK=c};
G.fr.push(()=>{if(DK)DK.width=DK.height=0;DK=null});
// örvénylő magma a torok mélyén; f: 0–1 az áradat elönti a képet
const vortex=(t,f)=>{const w=P.w,H=P.h,u=P.u,T=P.T,cx=P.cx,cy=P.cy;P.pal(1,L.fire,0);P.all(0,1);for(let y=0,i=0;y<H;y++)for(let x=0;x<w;x++,i++){const X=(x-cx)/u,Y=(y-cy)/u*1.15,r=Math.sqrt(X*X+Y*Y)+.5,a=Math.atan2(Y,X),l=Math.log(r+9);T[i]=Math.min(255-70*f,228-r*(1-f)*.95+34*Math.sin(3*a+7*l-t*9)+22*Math.sin(7*a-5*l-t*6+Math.sin(2*a+t*3)*2)+16*Math.sin(13*a+11*l-t*13)+f*70)}};
A.maw=(t,d)=>{const x=G.x,inh=F.win(t,.2,1,1.25,1.6),op=F.ss(t,1.35,1.95),sh=2.2*op+6*F.hit(t,1.5,.5),v=F.ss(t,2.5,3.15),f=F.ss(t,3.2,3.95),out=F.ss(t,4.12,4.45);
 G.view(C.maw,t,sh*(1-.7*v),0);cave(t,2);const jaw=.9*(1-F.ss(t,0,.45))+op*(1.03+.03*Math.sin(t*41));
 G.gromor(0,-6*inh,4*Math.sin(t*1.5)*(1-op),.03*Math.sin(t*1.4)*(1-op)+.05*inh,jaw,1,.25+.35*inh+.4*op,t);
 // a belégzés magához szívja a szikrákat, aztán kitör a forróság
 const X=R.HX+R.THROAT[0]*R.K,Y=R.HY+R.HINGE[1]*R.K+24;x.fillStyle='#ffc45a';if(inh>0)for(let k=0;k<44;k++){const p=1-((t*.9+h(k))%1),a=h(k+9)*PI2,r=30+300*p;G.al(inh*(1-p)*1.3);x.fillRect(X+Math.cos(a)*r,Y+Math.sin(a)*r*.8,2.4,2.4)}x.globalAlpha=1;
 if(op>0&&v<.6)G.spark(70,X,Y+20,t,420*op,120,0,PI2,3*(1-1.6*v),33);
 G.fill('#ff7a1c',.16*op*(1-v));if(v>0){vortex(t,f);G.al(v);G.pix(1.02+.5*f,0,0);x.globalAlpha=1}
 // előtérben a gép, orral lefelé, ellenfényben
 const m=dark();if(m){const s=Math.min(G.h*.44/529,G.w*.4/150),j=G.calm?0:(1.5+4*op),W0=150*s,H0=529*s;x.save();G.scr();x.imageSmoothingEnabled=true;G.al(1-F.ss(f,.45,1));x.drawImage(m,G.w/2-80*s+F.n1(t*29)*j*.6,G.h*1.02-H0+F.n1(t*33+9)*j*.6-G.h*.03*op,W0,H0);x.restore();x.globalAlpha=1}
 G.fill('#ff9c3c',.6*F.ss(t,3.7,4.05)*(1-out));G.fill('#000',Math.max(out,1-F.ss(t,0,.12)))};
})(window);
