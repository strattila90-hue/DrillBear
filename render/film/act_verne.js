/* DrillBear™ – a kisfilm 2. felvonása: a könyv metszetei megelevenednek – Verne: kráter, óriásgombák, föld alatti tenger. */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,A=W.FSC,P=W.PIX,L=D.PAL;
const HH=new Float32Array(256);for(let i=0;i<256;i++)HH[i]=F.h(i*1.7+3);
const hh=i=>HH[i&255];
// ---- vándor sziluettje: (x,y) a talpa, s=1 → 18 képpont magas; k: 0 kötélen, 1 megy, 2 ül, 3 áll felemelt karral ----
let X0=0,Y0=0,S0=1,V0=0,Q0=1;
const lb=(a,b,r,c,d,q)=>P.limb(X0+a*S0*Q0,Y0-b*S0,r*S0,X0+c*S0*Q0,Y0-d*S0,q*S0,V0,0,0);
const man=(x,y,s,k,ph,v,dir)=>{X0=x;Y0=y;S0=s;V0=v;Q0=dir||1;const c=Math.sin(ph),hip=k===2?3:8,hd=hip+8.6;
 if(k===0){lb(0,hip,1.7,1.6,hip+5.5,2.1);lb(0,hip,1.4,3.6,hip-1+c*.6,1.2);lb(3.6,hip-1+c*.6,1.1,4.6,hip-5.5+c,1);lb(0,hip,1.4,2.6,hip-3-c*.6,1.2);lb(2.6,hip-3-c*.6,1.1,4.6,hip-7-c,1);lb(1.6,hip+5,1,3.2,hip+9,.8);lb(1.8,hip+5,1,3.4,hip+5.4,.8);X0-=Q0*S0*.2}
 else if(k===1){lb(0,hip,1.5,2.6*c,hip-4,1.2);lb(2.6*c,hip-4,1.2,2.6*c-1.2+c,0,1);lb(0,hip,1.5,-2.6*c,hip-4,1.2);lb(-2.6*c,hip-4,1.2,-2.6*c-1.2-c,0,1);lb(0,hip,1.8,.5,hip+6,2.1);lb(.4,hip+5.5,1,3.2,hip+3.6,.9);lb(3.2,hip+3.6,.8,5,hip+4.8,.7)}
 else if(k===2){lb(0,hip,1.8,-.4,hip+6,2);lb(0,hip-.4,1.5,4,hip+.8,1.2);lb(4,hip+.8,1.2,5,0,1);lb(-.2,hip+5,1,3,hip+3,.8)}
 else{lb(-1.6,0,1,-.6,hip,1.5);lb(1.8,0,1,.6,hip,1.5);lb(0,hip,1.8,0,hip+6,2.1);lb(.4,hip+5.5,1,3.6,hip+9+c*.6,.8);lb(-.4,hip+5.5,1,-2.6,hip+2,.8)}
 lb(-2.2,hip+3,1.6,-2,hip+5.6,1.7);lb(.4,hd,1.7,.5,hd+.4,1.8);lb(-1.9,hd+1.5,.5,3,hd+1.3,.5);lb(-.6,hd+2.2,1.3,1.1,hd+2.2,1.2)};
// lámpás: fénykör + izzó pont
const halo=(x,y,r,a)=>{P.rad(x,y,r*2.1,r*2.1,a*.45);P.rad(x,y,r,r,a)};
const lamp=(x,y)=>{const u=P.u;P.dsc(x,y,1.7*u,2.1*u,255,1);P.dsc(x,y-2.6*u,1.3*u,.7*u,20,0);P.dsc(x,y+2.4*u,1.5*u,.6*u,20,0)};
A.man=man;A.lamp0=lamp;A.halo=halo;
// ---- a kráter fala: bazaltoszlopok, L: réteg hátulról előre ----
const PR=[.22,.45,.8,1.5],GP=[.27,.35,.44,.57],TN=[126,86,50,18];
const wall=(l,s)=>{const u=P.u,w=P.w,h=P.h,cx=P.cx,g=GP[l]*Math.min(w,h*.95),cw=(5+l*2.4)*u,T=P.T,M=P.M,am=(11+l*6)*u;
 for(let y=0;y<h;y++){const Y=(y+s*PR[l])/u,a=g+am*F.fb(Y*(.021-.003*l)+l*37),b=g+am*F.fb(Y*(.021-.003*l)+l*53+9),xa=cx-a,xb=cx+b;
  for(let x=0,i=y*w;x<w;x++,i++){let q;if(x<xa)q=xa-x;else if(x>xb)q=x-xb;else continue;const k=(q/cw)|0,sd=x<xa?0:97,r=Y/(20+9*hh(k*3+l+sd))+hh(k+sd)*9,j=Math.floor(r),f=q-k*cw;
   let v=TN[l]+(hh(k*7+j*13+l*5+sd)-.5)*(26-l*2)-q*.22/u;if(f<1)v-=22-l*2;if(r-j<.07)v-=20;if(q<1.6*u)v+=34-l*4;T[i]=v;M[i]=0}}};
// fekvő képen kisebb egység, hogy a jelenet magasságban is beférjen
const fit=n=>{const k=P.u;P.u=k*Math.min(1,P.h/k/n);return k};A.fit=fit;
A.crater=t=>{const U0=fit(235),u=P.u,w=P.w,h=P.h,cx=P.cx,cy=P.cy,s=(40*t+34*t*t)*u,up=1-F.ss(t,0,2.3);P.pal(0,L.ink,1);P.pal(1,L.fire,0);
 P.gr(0,h*.5,110+110*up,104,0);P.gr(h*.5,h,104,196,0);P.rad(cx,-h*.06-s*.2,w*.8,h*.5,140*up);P.rad(cx,h*1.05,w*.9,h*.6,90+46*t);
 for(let k=0;k<5;k++){const y=((k*97+s*.16)%(h+60))-30;P.rad(cx+F.n1(k*7)*30*u,h-y,46*u,9*u,26)}
 wall(0,s);wall(1,s);
 // három vándor kötélen
 const dy=-26*u+t*16*u;for(let k=0;k<3;k++){const x=cx+(k-1)*21*u+Math.sin(t*1.7+k*2)*3.2*u,y=cy+(k===0?-34:k===1?6:46)*u+dy,z=1.75*u;if(k===2)halo(x+8.4*u,y-3*u,30*u,120+16*F.n1(t*9));P.limb(cx+(k-1)*15*u,-4,.55*u,x+4.3*z,y-17*z,.55*u,22,0,0);P.limb(x+4.3*z,y-17*z,.5*u,x+3.6*z,h+4,.5*u,22,0,0);man(x,y,z,0,t*4+k*2,6,1);if(k===2)lamp(x+8.4*u,y-3*u)}
 wall(2,s);const lx=cx+21*u+Math.sin(t*1.7+4)*3.2*u+6.5*u,ly=cy+44*u+dy;P.rad(lx,ly,62*u,62*u,64);wall(3,s);
 for(let k=0;k<14;k++){const g=W.FPH.G*D.PPM.crater*u,T0=Math.sqrt(2*(h+20)/g),p=(t+hh(k)*T0*1.7)%(T0*1.7),y=.5*g*p*p-10,x=cx+(hh(k+40)-.5)*70*u;P.limb(x,y,.8*u,x,y+3*u,.8*u,20,0,0)}
 P.u=U0;G.pix(1.02,0,0);G.fill('#ffb040',(1-F.ss(t,0,.45))*.95)};
// ---- óriásgomba: x, talaj y, magasság, kalapsugár, tónus, rl: peremfény ----
const shroom=(x,g,H,R,v,rl,sd)=>{const u=P.u,ln=(hh(sd)-.5)*R*.5,ty=g-H,ch=R*(.62+.2*hh(sd+1)),sr=R*.17;
 for(let k=0;k<6;k++){const a=k/6,b=(k+1)/6;P.limb(x+ln*a*a,g-H*a,sr*(1.35-.5*a),x+ln*b*b,g-H*b,sr*(1.35-.5*b),v,0,-rl*.5)}
 const X=x+ln;// a kalap alja: lemezek
 P.dsc(X,ty,R*.97,R*.2,v+rl*.9,0);for(let k=-7;k<=7;k++){const q=k/7;P.limb(X+q*R*.16,ty-R*.02,.5*u,X+q*R*.93,ty+R*.17*Math.sqrt(1-q*q*.95),.4*u,v+rl*.15,0,0)}
 // gyűrű a száron, kalap
 P.dsc(x+ln*.5,g-H*.72,sr*1.7,sr*.42,v+rl*.5,0);
 const y0=ty+R*.02;for(let y=Math.max(0,Math.floor(y0-ch));y<=y0;y++){const q=(y0-y)/ch,c=Math.sqrt(Math.max(0,1-q*q)),r=R*Math.pow(c,.8);P.row(y,X-r,X+r,v+rl*.25*q,0);P.row(y,X-r,X-r+1.6*u+r*.06,v+rl,0);P.row(y,X+r-1.6*u,X+r,v+rl*.75,0);if(q>.86)P.row(y,X-r,X+r,v+rl*.8,0)}
 for(let k=0;k<7;k++){const q=hh(sd+k*3)*1.6-.8,z=.12+.62*hh(sd+k*5+2);if(q*q+z*z<.72)P.dsc(X+q*R,y0-z*ch,R*(.05+.07*hh(sd+k))*(1.1-Math.abs(q)*.5),R*(.035+.04*hh(sd+k)),v+rl*.7,0)}};
A.shroom=t=>{const u=P.u,w=P.w,h=P.h,cx=P.cx,e=F.out3(F.seg(t,-.2,2.4)),py=(1-e)*120*u,K=Math.min(1.25,h/w*.62+.2),g=h*.8;P.pal(0,L.ink,1);P.pal(1,L.fire,0);
 P.gr(0,h,58,150,0);P.rad(cx,h*.56+py*.3,w*.72,h*.5,120);P.rad(cx+20*u,h*.52+py*.3,50*u,60*u,46);
 for(let k=0;k<9;k++)shroom(((k+.5)/9+(hh(k)-.5)*.08)*w,g-10*u+py*.35,(60+70*hh(k+3))*u*K,(15+13*hh(k+5))*u*K,146,40,k*11);
 P.rad(cx,h*.62+py*.4,w*.6,h*.3,30);
 for(let k=0;k<5;k++)shroom(((k+.5)/5+(hh(k+20)-.5)*.1)*w,g+6*u+py*.7,(104+64*hh(k+23))*u*K,(28+15*hh(k+25))*u*K,92,58,k*17+100);
 // talaj és a három vándor
 const gy=g+4*u+py*.9;for(let x=0;x<w;x++){const y=gy+F.fb(x/u*.03+4)*7*u;for(let j=Math.max(0,y|0);j<h;j++){const i=j*w+x;P.T[i]=70-(j-y)/u*1.1+(hh(x*3+j*7)-.5)*18+(j-y<1.6*u?46:0);P.M[i]=0}}
 for(let k=0;k<3;k++){const x=cx-26*u+k*19*u+t*7*u,y=gy+F.fb(x/u*.03+4)*7*u+1.5*u;if(k===2)halo(x+6.8*u,y-14*u,26*u,130+14*F.n1(t*9));man(x,y,1.2*u,1,t*7+k*1.4,8,1);if(k===2)lamp(x+6.8*u,y-14*u)}
 // előtér
 const fy=h*1.04+py*1.7;shroom(w*.5-Math.min(w*.5,100*u*K+w*.18),fy,h*.66,70*u*K,22,26,61);shroom(w*.5+Math.min(w*.5,104*u*K+w*.2),fy+10*u,h*.5,62*u*K,16,24,83);
 // spórák
 for(let k=0;k<46;k++){const z=hh(k+7),x=(hh(k*3)*w+Math.sin(t*.9+k)*7*u+w)%w,y=(hh(k*5+1)*h-t*(5+13*z)*u+h*3)%h;P.pt(x,y,250,0);if(z>.55)P.rad(x,y,3.2*u,3.2*u,80)}
 G.pix(1+.03*t,0,0);G.fill('#120a08',Math.max(1-F.ss(t,0,.2),F.ss(t,2.25,2.4)*.6))};
// ---- föld alatti tenger ----
const wy=(x,l,t)=>{const a=1+l*.75;return Math.sin(x*(.052-.007*l)+t*(1.5+l*.22)+l*2.1)*3.2*a+Math.sin(x*(.021-.002*l)-t*(1.1+.1*l)+l)*4.6*a+Math.sin(x*.11+t*2.6+l*5)*.9*a};
const sea=(l,y0,v,t,st)=>{const u=P.u,w=P.w,h=P.h,T=P.T,M=P.M;for(let x=0;x<w;x++){const X=x/u-P.cx/u,y=y0+wy(X,l,t)*u*st,s=wy(X+2,l,t)-wy(X-2,l,t);let j=Math.max(0,Math.ceil(y));for(;j<h;j++){const i=j*w+x,q=(j-y)/u;T[i]=q<1.3?v+120-Math.min(60,s*9):v+Math.max(0,34-q*3.2)*(s<0?1.5:.6)-q*.35+(((x+j*3)&7)===0?9:0);M[i]=2}}};
// tengeri sárkány feje oldalról (x: előre, y: lefelé, a 0 pont az állkapocs csuklója): koponya, alsó állkapocs, szarv, fülúszó, fogak
const SKU=[-10,3,-13,-5,-9,-12,-2,-16,6,-16.5,11,-13.5,17,-9.5,26,-8.2,32,-10,37,-8.5,40.5,-4.5,39,-.5,33,.6,24,-.4,13,1,4,3],JLO=[-10,2,2,3,12,2,24,3.4,33,2.2,37.5,3.4,37,6.5,30,9,18,10,7,11.5,-3,11,-11,7],MOU=[0,3,13,1,33,.6,37,3.4,24,3.4,12,2,2,3],
 HRN=[-1,-15,-7,-21,-19,-26,-13,-17,-8,-11],HR2=[7,-16,5,-21,-3,-27,1,-19,1,-15],FRL=[-5,-10,-19,-17,-15,-9,-26,-8,-16,-2,-24,5,-12,4,-14,12,-5,8],CRS=[-9,-12,-2,-16,6,-16.5,11,-13.5,17,-9.5,26,-8.2,32,-10,37,-8.5,36,-7,32,-8,26,-6.4,16,-7.6,9,-11.6,4,-14,-2,-13.6,-8,-10];
let jx=0,jy=0,js=1,jc=1,jd=0,jm=1;const jset=(x,y,s,a,m)=>{jx=x;jy=y;js=s;jc=Math.cos(a);jd=Math.sin(a);jm=m},jX=(p,q)=>jx+(jc*p-jd*jm*q)*js,jY=(p,q)=>jy+(jd*p+jc*jm*q)*js,jp=(A,v,m,v1,hx)=>{P.B();for(let i=0;i<A.length;i+=2)P.L(jX(A[i],A[i+1]),jY(A[i],A[i+1]));P.F(v,m,v1,hx)},tri=(a,b,c,d,e,f,v)=>{P.B();P.L(jX(a,b),jY(a,b));P.L(jX(c,d),jY(c,d));P.L(jX(e,f),jY(e,f));P.F(v,0)};
// a: irány, op: a száj nyitása, m: 1 jobbra, −1 balra néz
const jaw=(x,y,s,a,op,v,m)=>{jset(x,y,s,a,m);jp(FRL,v+22,0,v+4,14);jp(HRN,v+34,0,v+6);
 jset(x,y,s,a+m*op*.55,m);jp(MOU,120,1,70);
 jset(x,y,s,a+m*op,m);jp(JLO,v+16,0,v);for(let k=0;k<7;k++){const q=10+k*3.9;tri(q,3.4,q+2.6,3.2,q+1.6,k===6?-3.4:-.6-(k&1)*1.2,232)}
 jset(x,y,s,a,m);jp(SKU,v+8,0,v);jp(CRS,v+62,0,v+34);jp(HR2,v+48,0,v+10);for(let k=0;k<8;k++){const q=9+k*3.7;tri(q,-.4,q+3,-.4,q+1.7,k===6?7.2:3.2+(k&1)*1.4,246)}
 P.limb(jX(4,-11.5),jY(4,-11.5),1.5*s,jX(13,-8.6),jY(13,-8.6),1*s,v+70,0,0);P.rad(jX(8,-8),jY(8,-8),9*s,7*s,90);P.dsc(jX(8.4,-8),jY(8.4,-8),2.5*s,1.9*s,255,1);P.ln(jX(8.8,-10),jY(8.8,-10),jX(8.4,-6),jY(8.4,-6),.5*s,10,0);P.dsc(jX(36.5,-5.4),jY(36.5,-5.4),1.1*s,.9*s,4,0)};
A.sea=(t,d)=>{const U0=fit(255),u=P.u,w=P.w,h=P.h,cx=P.cx,st=1+1.25*F.ss(t,1.6,3.4),hz=h*(h>w?.56:.5),fl=Math.max(F.hit(t,1.2,.09)*.5,F.hit(t,2.4,.12),F.hit(t,2.62,.1)*.8,F.hit(t,3.6,.14),F.hit(t,3.78,.1)*.7);P.pal(0,L.ink,1);P.pal(1,L.fire,0);P.pal(2,L.sea,1);
 P.gr(0,hz,46,150,0);P.rad(cx,hz-6*u,w*.7,h*.32,110);P.rad(cx-18*u,hz-26*u,40*u,20*u,56);
 // fénylő felhők, sziklaboltozat függő kövekkel
 for(let k=0;k<7;k++)P.rad(cx+F.n1(k*9+t*.1)*w*.5,hz*(.42+.36*hh(k+60)),(36+34*hh(k))*u,(5+5*hh(k+4))*u,40);
 if(fl>0)P.rad(cx,hz*.6,w,h*.6,150*fl);
 for(let q=0;q<3;q++)for(let x=0;x<w;x++){const X=x/u+q*71,y=hz*(.3-.09*q)+F.fb(X*.022+q*31)*16*u+Math.max(0,F.n1(X*(.16+.03*q)+q*9))*(20+q*9)*u*(.4+.6*hh((X*.16|0)+q*50));for(let j=0;j<y;j++){const i=j*w+x;P.T[i]=[94,56,20][q]+(j>y-1.6*u?26:0)+(((x*2+j)&7)===0?8:0)+fl*30;P.M[i]=0}}
 // villám
 if(fl>.25){let x=cx+(t<3?-44:38)*u,y=hz*.2;for(let k=0;k<8;k++){const X=x+(hh(k+((t*2)|0)*9)-.5)*20*u,Y=y+hz*.1;P.limb(x,y,.9*u,X,Y,.7*u,255,0,0);x=X;y=Y}}
 sea(0,hz,96,t*1.1,st*.7);
 // hosszú nyakú tengeri sárkány a hullámok mögül
 const r1=F.out3(F.seg(t,1.7,3)),bx=cx-Math.min(52*u,w*.3),nk=104*u*r1;if(r1>0){let px=bx-10*u,py=hz+26*u,pr=11*u;for(let k=1;k<=13;k++){const q=k/13,X=bx-10*u+Math.sin(q*3.4+t*.9)*17*u*q-q*8*u+Math.max(0,q-.7)*62*u,Y=hz+26*u-nk*Math.sin(Math.min(1,q*1.12)*1.57)*(1-.1*Math.max(0,q-.75)*4),R=(11-7*q)*u;P.limb(px,py,pr,X,Y,R,16,0,26);if(k>2){P.B();P.L(px-pr*.7,py-pr*.2);P.L(X-R*.6,Y-R*.6);P.L(X-R-5.5*u*(1-q*.4),Y-R*.2-3*u);P.F(34,0)}px=X;py=Y;pr=R}jaw(px+2*u,py+1*u,.82*u,.3+.1*Math.sin(t*3),.34+.3*Math.max(0,Math.sin(t*4)),16,1)}
 sea(1,hz+13*u,74,t*1.15,st*.85);
 // tutaj a három vándorral
 const X=(cx+Math.sin(t*.7)*5*u),q0=(X-P.cx)/u,ry=hz+27*u+wy(q0,2,t*1.2)*u*st*.9-3*u,sl=(wy(q0+9,2,t*1.2)-wy(q0-9,2,t*1.2))*st*.9/18,co=Math.cos(Math.atan(sl)),si=Math.sin(Math.atan(sl)),R=1.3,z=1.3*u;
 const rx=(a,b)=>X+(a*co+b*si)*u*R,yy=(a,b)=>ry+(a*si-b*co)*u*R;halo(rx(21.6,22),yy(21.6,22),24*u,90);
 P.limb(rx(-3,2),yy(-3,2),1.1*u,rx(-3,44),yy(-3,44),.8*u,12,0,0);P.B();const bl=5+2*Math.sin(t*2.3);P.L(rx(-2,41),yy(-2,41));P.L(rx(14+bl,34),yy(14+bl,34));P.L(rx(17+bl,20),yy(17+bl,20));P.L(rx(-2,10),yy(-2,10));P.F(150,0,84,-24);
 P.limb(rx(-21,0),yy(-21,0),2.3*u,rx(21,0),yy(21,0),2.3*u,20,0,18);man(rx(-15,2),yy(-15,2),z,2,0,8,1);man(rx(-8,2),yy(-8,2),z,3,t*3,8,-1);man(rx(17,2),yy(17,2),z,3,t*3+1,8,1);lamp(rx(21.6,22),yy(21.6,22));
 sea(2,hz+27*u,52,t*1.2,st);
 // a másik tengeri sárkány a másik oldalon
 const r2=F.out3(F.seg(t,2.9,3.7)),ix=cx+Math.min(66*u,w*.4),iy=hz+72*u-58*u*r2;if(r2>0){P.limb(ix+16*u,iy+44*u,22*u,ix+2*u,iy+4*u,11*u,14,0,30);for(let k=0;k<4;k++){const b=k/4;P.B();P.L(ix+(15+13*b)*u,iy+(4+40*b)*u);P.L(ix+(17+13*b)*u,iy+(15+40*b)*u);P.L(ix+(26+15*b)*u,iy+(3+38*b)*u);P.F(38,0)}jaw(ix+2*u,iy,1.12*u,3.36+.07*Math.sin(t*5),.62*F.ss(t,3.2,3.7)+.12,14,-1);for(let k=0;k<26;k++){const p=(t-3+hh(k)*.3);if(p<=0)continue;const vx=(hh(k+3)-.5)*90*u,vy=-(50+90*hh(k+5))*u;P.pt(ix+vx*p,hz+42*u+vy*p+120*u*p*p,240,2);P.pt(ix+vx*p+1,hz+42*u+vy*p+120*u*p*p,240,2)}}
 sea(3,hz+48*u,32,t*1.3,st*1.15);sea(4,hz+82*u,14,t*1.45,st*1.4);
 P.u=U0;const dn=F.in3(F.seg(t,4,4.8));G.pix(1.03+.012*t+dn*.5,0,-dn*G.h*.34);G.fill('#eaf6ff',fl*(G.calm?.06:.22));G.fill('#070b0d',Math.max(1-F.ss(t,0,.25),F.ss(t,4.25,4.75)))};
})(window);
