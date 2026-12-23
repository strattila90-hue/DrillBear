/* DrillBear™ – a kisfilm 7. felvonása: valami kinyitja a szemét odalent; az üres lapon megszületik az első vonal. */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,C=D.CAM,A=W.FSC,P=W.PIX,L=D.PAL,h=F.h;
const EYE=[0x040305,0x1a0a08,0x471307,0x8e2a08,0xd45a0e,0xffa125,0xffdf74,0xfffbe2],ROC=[0x040305,0x0d0b10,0x1b1720,0x2e2831,0x4a4148,0x76685f,0xb09a7c,0xf2dfb4];
// a szivárványhártya rajzolata méretenként egyszer számolódik ki
let IR=null,iw=0,ih=0;const iris=(R,cx,cy,u)=>{const w=P.w,H=P.h;if(IR&&iw===w&&ih===H)return IR;iw=w;ih=H;IR=new Float32Array(w*H);for(let y=0,i=0;y<H;y++)for(let x=0;x<w;x++,i++){const ex=(x-cx)/u,ey=(y-cy)/u,e=Math.sqrt(ex*ex+ey*ey)*u/R;if(e<1){const an=Math.atan2(ey,ex),fb=F.n1(an*15+3)*.6+F.n1(an*37+e*3)*.4;IR[i]=66*fb-90*Math.pow(e,5)+F.n1(e*13+fb*2)*16}else{const s=F.n1(ex*.09+Math.sin(ey*.2)*2+7);IR[i]=54-52*(e-1)+(Math.abs(s)<.09?34:0)}}return IR};
A.eye=(t,d)=>{const u=P.u,w=P.w,H=P.h,cx=P.cx,cy=P.cy+H*.07,op=F.out3(F.seg(t,1.8,2.7))*(1-.92*F.win(t,3.42,3.5,3.52,3.66)),a=Math.min(w*.72,150*u),B=Math.min(62*u,H*.27),R=Math.min(56*u,H*.25),hb=F.hit((t-2.4+6)%.6,0,.1),pw=F.lerp(17,4.2,F.ss(t,2.6,3.2))+1.6*hb,lx=cx+Math.sin(t*1.1)*16*u*(1-F.ss(t,1.5,2)),dr=F.ss(t,0,1.2),mx=cx,my=F.lerp(-26,H*.14,dr),T=P.T,M=P.M,HH=P.HH,I=iris(R,cx,cy,u);
 P.pal(0,ROC,0);P.pal(1,EYE,0);P.all(4,0);
 const lit=F.ss(t,.5,1.1),k1=1/(74*u*74*u),k2=1/(80*u*80*u),dim=lit*(1-.55*op);// pikkelyes bőr, a lámpa fényköre pásztázza
 for(let x=0;x<w;x++){const X=(x-cx)/a,q0=1-X*X,c=q0>0?Math.pow(q0,.8):0,up=(-c*op*.98-(1-op)*.03)*B+cy,lo=(c*op*.86+(1-op)*.03)*B+cy,ex=(x-cx)/u,dx=(x-lx)*(x-lx)*k1,ax=Math.abs(ex);
  for(let y=0,i=x;y<H;y++,i+=w){if(q0>0&&y>up&&y<lo){const ey=(y-cy)/u,e=Math.sqrt(ex*ex+ey*ey)*u/R;let v=I[i];if(e<1){const ew=ey*u/(R*.93),iw2=1-ew*ew,sl=iw2>.02?ax/(pw*Math.sqrt(iw2)):ax/(pw*.14);if(sl<1&&iw2>0)v=2;else{v=150+v+70*Math.max(0,1-(sl-1)*.7)*(1-e*.4);v*=.55+.45*op}}
   const g=(y-up)/u;if(g<11)v*=.28+.065*g;const g2=(lo-y)/u;if(g2<5)v*=.5+.1*g2;T[i]=v;M[i]=1;continue}
  // bőr: pikkelysorok a szemhéj íve mentén, szemhéjredők
  const dy=y-cy+10*u,l0=1-dx-dy*dy*k2,li=l0>0?l0*dim:0,rr=(y<cy?up-y:y-lo)/u,rz=rr/6.5,row=Math.floor(rz),k=ex/(9+row*.35)+(row&1)*.5,kf=Math.floor(k),fx=k-kf,fy=rz-row,ar=(1-(fx*2-1)*(fx*2-1))*.92;let v=fy<ar?26+22*(1-fy)+(HH[(kf*7+row*13)&1023]-.5)*14:8;if(rr<4)v+=16-rr*3;v=v*(.25*lit+.12*op)+li*(46+v*1.75)+op*(rr<26?1-rr/26:0)*34*(fy<ar?1:.3);T[i]=v;M[i]=op>.4&&rr<16*op?1:0}}
 // fénycsillanás és a gép tükörképe a szemben
 if(op>.2){P.dsc(cx-19*u,cy-19*u*op,5.4*u,6.4*u*op,250,1);P.dsc(cx-10*u,cy-10*u*op,1.9*u,2*u*op,225,1);if(pw>8){P.bx(cx-1.6*u,cy-30*u*op,cx+1.6*u,cy-22*u*op,70,1);P.B();P.L(cx-1.8*u,cy-22*u*op);P.L(cx+1.8*u,cy-22*u*op);P.L(cx,cy-16*u*op);P.F(150,1);P.rad(cx,cy-15*u*op,7*u,7*u,70)}}
 // szemfény a sötétben
 P.rad(cx,cy,w*.9,H*.4,40*op);
 // barlangmennyezet és a parányi gép
 for(let x=0;x<w;x++){const y=(16+F.fb(x/u*.05+2)*9+Math.max(0,F.n1(x/u*.21))*15)*u*(1-.3*F.ss(t,1.8,3));for(let j=0;j<y;j++){const i=j*w+x;T[i]=j>y-1.5*u?64:18;M[i]=0}}
 const s=1*u;P.bx(mx-6*s,my-34*s,mx+6*s,my-8*s,96,0);P.bx(mx-6*s,my-34*s,mx-4*s,my-8*s,140,0);P.bx(mx-3*s,my-26*s,mx+3*s,my-20*s,210,1);P.bx(mx-7*s,my-10*s,mx+7*s,my-7*s,60,0);P.B();P.L(mx-6*s,my-7*s);P.L(mx+6*s,my-7*s);P.L(mx,my+7*s);P.F(150,0,90,-40);
 // lámpasugár
 const bl=(1-.5*op)*lit;for(let y=Math.max(0,my|0);y<H;y++){const k=(y-my)/(cy-my),hw=(3+34*k)*u,c=mx+(lx-mx)*k;if(k>1.7)break;for(let x=Math.max(0,(c-hw)|0);x<Math.min(w,c+hw);x++){const q=1-Math.pow((x-c)/hw,2);T[y*w+x]+=34*q*bl*Math.max(0,1-k*.55)}}P.rad(mx,my-2*s,15*u,15*u,150*lit);
 for(let k=0;k<40;k++){const y=(h(k)*H+t*(16+30*h(k+3))*u)%H,x=h(k+7)*w;P.pt(x,y,60+110*h(k+1)*lit,0)}
 const z=1+.10*F.ss(t,2.4,4.4)+.012*hb,sh=(F.win(t,1.2,1.7,2.6,3.2)*3.4+F.hit(t,1.8,.3)*5)*(G.calm?0:1);G.pix(1.03*z,F.n1(t*31)*sh,F.n1(t*27+3)*sh);G.fill('#000',Math.max(1-F.ss(t,0,.35),t>4.35?1:0))};
// ---- az üres lap és az első vonal: x,y pontok vonásonként ----
const ST=[[.25,.62,204,151,290,148,380,152,470,149,586,152],[.62,.82,364,150,364,106,371,95,388,92,405,95,412,106,412,150],[.82,.92,388,107,395,111,395,119,388,123,381,119,381,111,388,107],[.92,1.1,364,152,388,198,412,152],[1.1,1.16,370,163,406,158],[1.16,1.22,376,175,400,171],[1.22,1.34,382,92,382,72,377,66,384,60],
 [1.34,1.6,204,238,270,232,352,237],[1.6,1.8,424,236,500,231,586,238],[1.86,1.94,388,208,388,222],[1.96,2.04,388,232,388,246],[2.06,2.14,388,256,388,270],[2.16,2.24,388,280,388,294],[2.26,2.34,388,304,388,318],[2.36,2.44,388,328,388,342]];
A._eyeFree=()=>{IR=null};
A.line=t=>{const x=G.x;G.view(C.line,t,0,0);G.im('bk',0,0);G.im('blank',184,26);let px=204,py=151;
 x.lineCap='round';x.lineJoin='round';for(const s of ST){const p=F.seg(t,s[0],s[1]);if(p<=0)continue;const n=(s.length-2)/2-1,q=p*n;x.strokeStyle='#2c2119';x.lineWidth=3;x.globalAlpha=.86;x.beginPath();x.moveTo(s[2],s[3]);for(let i=0;i<n;i++){if(q<=i)break;const f=Math.min(1,q-i),a=s[2+i*2],b=s[3+i*2],m=5;for(let j=1;j<=m;j++){const e=f*j/m;px=a+(s[4+i*2]-a)*e;py=b+(s[5+i*2]-b)*e;x.lineTo(px+F.n1(px*.13+py*.11)*1.3,py+F.n1(px*.1+7+py*.12)*1.3)}}x.stroke()}x.globalAlpha=1;
 const o=F.ss(t,2.45,2.9),X=px+o*190,Y=py+o*170+Math.sin(t*20)*(t<2.45?.8:0);x.fillStyle='#000';G.al(.2);x.beginPath();x.ellipse(X+52,Y+50,60,20,.75,0,7);x.fill();x.globalAlpha=1;x.save();x.translate(X,Y);x.rotate(.78);x.fillStyle='#2a1a10';x.fillRect(0,-1.6,9,3.2);x.fillStyle='#e8c48a';x.fillRect(7,-3,8,6);x.fillStyle='#e0a52c';x.fillRect(15,-4,96,8);x.fillStyle='#a8761a';x.fillRect(15,1.5,96,2.5);x.restore();G.sp('h2',X+22-503,Y+18-288);
 G.glow(1,390,220,330,240,.12);G.fill('#0a0705',.18);G.fill('#000',Math.max(1-F.ss(t,0,.35),F.ss(t,2.5,2.95)))};
})(window);
