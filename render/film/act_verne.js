/* DrillBear™ – a kisfilm 2. felvonása: a könyv metszetei megelevenednek – Verne: kráter, óriásgombák, föld alatti tenger. */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,A=W.FSC,P=W.PIX,L=D.PAL;
const HH=new Float32Array(256);for(let i=0;i<256;i++)HH[i]=F.h(i*1.7+3);
const hh=i=>HH[i&255];
// ---- utazó: (x,y) a talpa, s=1 → 19 képpont magas; k: 0 kötélen, 1 megy, 2 ül, 3 áll, lámpát tart. Kalap, arcél, szakáll, kabát, hátizsák, csizma, kézfej ----
let X0=0,Y0=0,S0=1,V0=0,Q0=1;
const lb=(a,b,r,c,d,q,v,sh)=>P.limb(X0+a*S0*Q0,Y0-b*S0,r*S0,X0+c*S0*Q0,Y0-d*S0,q*S0,V0+(v||0),0,(sh||0)*Q0),ds=(a,b,r,q,v)=>P.dsc(X0+a*S0*Q0,Y0-b*S0,r*S0,q*S0,V0+(v||0),0),L0=(a,b)=>P.L(X0+a*S0*Q0,Y0-b*S0);
const HIP=8.2,SKIN=78,RIM=26;
// láb: csípő, térd, boka; a csizma orra előre
const leg=(hx,hy,kx,ky,fx,fy,v)=>{lb(hx,hy,1.15,kx,ky,.85,v,10);lb(kx,ky,.82,fx,fy+.9,.6,v,10);lb(fx-.2,fy+.65,.72,fx+1.35,fy+.5,.52,v-3,0)};
const arm=(sx,sy,ex,ey,wx,wy,v)=>{lb(sx,sy,.85,ex,ey,.66,v,10);lb(ex,ey,.62,wx,wy,.46,v,10);ds(wx,wy,.62,.62,SKIN)};
// törzs, hátizsák, nyak, fej, kalap; ox, oy: eltolás, ln: előredőlés
const bust=(ox,oy,ln)=>{const T=(a,b)=>L0(ox+a+ln*b*.12,oy+b);P.B();T(-1.3,5.4);T(-4,5.1);T(-4.5,3.6);T(-4.3,.7);T(-1.4,.5);P.F(V0+10,0,V0);lb(ox-3+ln*.8,oy+6.2,.95,ox-2.7+ln*.8,oy+6.2,.95,18);
 P.B();T(-1.5,6.3);T(.2,6.9);T(1.6,6.1);T(1.9,3.4);T(1.45,.8);T(2.2,-1.7);T(-1.9,-1.7);T(-1.4,.8);T(-1.9,3.6);P.F(V0+RIM*.5,0,V0,6);lb(ox+1.5+ln*.7,oy+5.6,.3,ox+1.5,oy+1,.3,RIM);
 const hx=ox+.35+ln*.95,hy=oy+8.5,H=(a,b)=>L0(hx+a,hy+b);lb(hx-.3,hy-1.9,.72,hx,hy-.8,.7,SKIN-22);
 P.B();H(-1.35,1);H(1.15,1);H(1.3,.35);H(2.05,-.2);H(1.35,-.45);H(1.4,-.85);H(1.15,-1.15);H(1.05,-1.75);H(.1,-1.9);H(-.9,-1.1);P.F(V0+SKIN,0,V0+SKIN-16);
 P.B();H(1.3,-.8);H(1.35,-1.7);H(.6,-2.45);H(-.6,-1.7);H(-1.35,-.2);H(-1.4,.9);H(-.7,.9);H(-.5,-.4);H(.3,-.95);P.F(V0+6,0);
 lb(hx-2.6,hy+.85,.34,hx+2.75,hy+.8,.34,RIM);P.B();H(-1.55,1.05);H(-1.35,2.7);H(-.5,3.2);H(.2,2.85);H(.95,3.15);H(1.45,2.6);H(1.6,1.05);P.F(V0+14,0,V0+2);lb(hx-1.45,hy+1.4,.22,hx+1.5,hy+1.4,.22,RIM+14)};
const man=(x,y,s,k,ph,v,dir)=>{X0=x;Y0=y;S0=s;V0=v;Q0=dir||1;const c=Math.sin(ph),e=Math.cos(ph);
 if(k===0){// a kötelet két kézzel és a két csizmája közt fogja (a kötél: 4,1 egységgel a talpa előtt)
  leg(-.4,7.4,2.9,6.6-c*.5,3.5,2.6-c*.6,-2);arm(.4,13.2,2.9,12.3-c*.5,4.1,15.1-c*.7,-2);bust(-.4,7.4,.5);leg(.1,7.2,3.4,8.1+c*.5,3.9,4+c*.6,2);arm(.6,12.9,2.4,13.6+c*.5,4.1,17.6+c*.7,4)}
 else if(k===1){const w=(q,z,b)=>leg(0,HIP,1.9*q+.7,4.5+.35*Math.abs(q),3*q-.5+Math.max(0,-z)*-.5,Math.max(0,z)*1.1,b);arm(.1,13.7,-1.2*c-.7,10.9,-1.6*c+.7,8.9,-2);w(-c,-e,-2);bust(0,HIP,.6);w(c,e,2);arm(.5,13.7,1.6,10.9,4.4,11.7+.2*c,4)}
 else if(k===2){bust(-.2,3,.8);leg(.2,2.6,3.6,4.8,4.4,0,2);arm(.6,8.4,1.9,5.9,3.7,5.3,4)}
 else{leg(-.5,HIP,-1.1,4.2,-1.7,0,-2);leg(.5,HIP,1,4.2,1.2,0,2);arm(-.6,13.7,-1.7,11,-.9,8.8,-2);bust(0,HIP,.1);arm(.6,13.8,2.6,14.4,3.9,17.2+c*.3,4)}};
// lámpás: fénykör + izzó pont
const halo=(x,y,r,a)=>{P.rad(x,y,r*2.1,r*2.1,a*.45);P.rad(x,y,r,r,a)};
const lamp=(x,y)=>{const u=P.u;P.dsc(x,y,1.7*u,2.1*u,255,1);P.dsc(x,y-2.6*u,1.3*u,.7*u,20,0);P.dsc(x,y+2.4*u,1.5*u,.6*u,20,0)};
// két távoli, ferde fénypont: valaki figyel (d: a szemek távolsága)
A.eyes=(x,y,d,a)=>{if(a<=0)return;for(let m=-1;m<=1;m+=2){P.rad(x+m*d,y,d*.95,d*.75,120*a);P.B();P.L(x+m*d*.55,y+d*.13);P.L(x+m*d*1.38,y-d*.24);P.L(x+m*d*1.2,y+d*.14);P.L(x+m*d*.8,y+d*.26);P.F(90+165*a,1)}};
A.man=man;A.lamp0=lamp;A.halo=halo;
// ---- a kráter fala: bazaltoszlopok, L: réteg hátulról előre ----
const PR=[.22,.45,.8,1.5],GP=[.27,.35,.44,.57],TN=[126,86,50,18];
const wall=(l,s)=>{const u=P.u,w=P.w,h=P.h,cx=P.cx,g=GP[l]*Math.min(w,h*.95),cw=(5+l*2.4)*u,T=P.T,M=P.M,am=(11+l*6)*u;
 for(let y=0;y<h;y++){const Y=(y+s*PR[l])/u,a=g+am*F.fb(Y*(.021-.003*l)+l*37),b=g+am*F.fb(Y*(.021-.003*l)+l*53+9),xa=cx-a,xb=cx+b;
  for(let x=0,i=y*w;x<w;x++,i++){let q;if(x<xa)q=xa-x;else if(x>xb)q=x-xb;else continue;const k=(q/cw)|0,sd=x<xa?0:97,r=Y/(20+9*hh(k*3+l+sd))+hh(k+sd)*9,j=Math.floor(r),f=q-k*cw;
   let v=TN[l]+(hh(k*7+j*13+l*5+sd)-.5)*(26-l*2)-q*.22/u;if(f<1)v-=22-l*2;if(r-j<.07)v-=20;if(q<1.6*u)v+=34-l*4;T[i]=v;M[i]=0}}};
// fekvő képen kisebb egység, hogy a jelenet magasságban is beférjen
const fit=n=>{const k=P.u;P.u=k*Math.min(1,P.h/k/n);return k};A.fit=fit;
A.crater=t=>{/* a kötél a mélybe visz */const U0=fit(235),u=P.u,w=P.w,h=P.h,cx=P.cx,cy=P.cy,s=(40*t+34*t*t)*u,up=1-F.ss(t,0,2.3);P.pal(0,L.ink,1);P.pal(1,L.fire,0);
 P.gr(0,h*.5,110+110*up,104,0);P.gr(h*.5,h,104,196,0);P.rad(cx,-h*.06-s*.2,w*.8,h*.5,140*up);P.rad(cx,h*1.05,w*.9,h*.6,90+46*t);
 for(let k=0;k<5;k++){const y=((k*97+s*.16)%(h+60))-30;P.rad(cx+F.n1(k*7)*30*u,h-y,46*u,9*u,26)}
 wall(0,s);wall(1,s);
 // három vándor kötélen
 const dy=-26*u+t*16*u;for(let k=0;k<3;k++){const x=cx+(k-1)*27*u+Math.sin(t*1.7+k*2)*3.2*u,y=cy+(k===0?-40:k===1?10:60)*u+dy,z=2.6*u;if(k===2)halo(x-5*u,y-13*u,30*u,120+16*F.n1(t*9));P.limb(cx+(k-1)*20*u,-4,.6*u,x+4.1*z,y-17*z,.6*u,22,0,0);P.limb(x+4.1*z,y-17*z,.6*u,x+3.8*z,h+4,.6*u,22,0,0);man(x,y,z,0,t*4+k*2,6,1);if(k===2){P.limb(x-3.4*u,y-20*u,.4*u,x-5*u,y-15*u,.4*u,20,0,0);lamp(x-5*u,y-12*u)}}
 wall(2,s);const lx=cx+22*u+Math.sin(t*1.7+4)*3.2*u,ly=cy+48*u+dy;P.rad(lx,ly,62*u,62*u,64);wall(3,s);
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
 for(let k=0;k<3;k++){const x=cx-40*u+k*31*u+t*7*u,y=gy+F.fb(x/u*.03+4)*7*u+1.5*u;if(k===2)halo(x+10*u,y-19*u,30*u,130+14*F.n1(t*9));man(x,y,2.1*u,1,t*7+k*1.4,8,1);if(k===2)lamp(x+10*u,y-19*u)}
 // előtér
 const fy=h*1.04+py*1.7;shroom(w*.5-Math.min(w*.5,100*u*K+w*.18),fy,h*.66,70*u*K,22,26,61);shroom(w*.5+Math.min(w*.5,104*u*K+w*.2),fy+10*u,h*.5,62*u*K,16,24,83);
 // a két fénypont az előtér sötétjében kigyúl, aztán eltűnik
 A.eyes(w*.5+Math.min(w*.4,120*u),h*.7,5*u,F.win(t,.8,1.05,1.7,1.9));
 // spórák
 for(let k=0;k<46;k++){const z=hh(k+7),x=(hh(k*3)*w+Math.sin(t*.9+k)*7*u+w)%w,y=(hh(k*5+1)*h-t*(5+13*z)*u+h*3)%h;P.pt(x,y,250,0);if(z>.55)P.rad(x,y,3.2*u,3.2*u,80)}
 G.pix(1+.03*t,0,0);G.fill('#120a08',Math.max(1-F.ss(t,0,.2),F.ss(t,2.25,2.4)*.6))};
// ---- föld alatti tenger ----
const wy=(x,l,t)=>{const a=1+l*.75;return Math.sin(x*(.052-.007*l)+t*(1.5+l*.22)+l*2.1)*3.2*a+Math.sin(x*(.021-.002*l)-t*(1.1+.1*l)+l)*4.6*a+Math.sin(x*.11+t*2.6+l*5)*.9*a};
const sea=(l,y0,v,t,st)=>{const u=P.u,w=P.w,h=P.h,T=P.T,M=P.M;for(let x=0;x<w;x++){const X=x/u-P.cx/u,y=y0+wy(X,l,t)*u*st,s=wy(X+2,l,t)-wy(X-2,l,t);let j=Math.max(0,Math.ceil(y));for(;j<h;j++){const i=j*w+x,q=(j-y)/u;T[i]=q<1.3?v+120-Math.min(60,s*9):v+Math.max(0,34-q*3.2)*(s<0?1.5:.6)-q*.35+(((x+j*3)&7)===0?9:0);M[i]=2}}};
const jaw=(x,y,s,a,op,v)=>{// krokodilszerű állkapocs, a: irány, op: nyitás
 const c=Math.cos(a),d=Math.sin(a),e=Math.cos(a+op),f=Math.sin(a+op);P.limb(x,y,7*s,x+c*18*s,y+d*18*s,5*s,v,0,16);P.limb(x+c*18*s,y+d*18*s,5*s,x+c*44*s,y+d*44*s,2*s,v,0,16);P.limb(x,y+3*s,6*s,x+e*20*s,y+3*s+f*20*s,3.6*s,v,0,-12);P.limb(x+e*20*s,y+3*s+f*20*s,3.6*s,x+e*40*s,y+3*s+f*40*s,1.5*s,v,0,-12);
 for(let k=2;k<9;k++){const r=k*4.8*s,q=(5.2-k*.42)*s;P.B();P.L(x+c*r-d*q*.7,y+d*r+c*q*.7);P.L(x+c*(r+3*s)-d*q*.7,y+d*(r+3*s)+c*q*.7);P.L(x+c*(r+1.5*s)-d*(q+4*s),y+d*(r+1.5*s)+c*(q+4*s));P.F(236,0);
  P.B();P.L(x+e*r+f*q*.3,y+3*s+f*r-e*q*.3);P.L(x+e*(r+3*s)+f*q*.3,y+3*s+f*(r+3*s)-e*q*.3);P.L(x+e*(r+1.5*s)+f*(q+3*s),y+3*s+f*(r+1.5*s)-e*(q+3*s));P.F(226,0)}
 P.dsc(x+c*8*s+d*3*s,y+d*8*s-c*3*s,2*s,2*s,255,1)};
A.sea=(t,d)=>{const U0=fit(255),u=P.u,w=P.w,h=P.h,cx=P.cx,st=1+1.25*F.ss(t,1.6,3.4),hz=h*(h>w?.56:.5),fl=Math.max(F.hit(t,1.2,.09)*.5,F.hit(t,2.4,.12),F.hit(t,2.62,.1)*.8,F.hit(t,3.6,.14),F.hit(t,3.78,.1)*.7);P.pal(0,L.ink,1);P.pal(1,L.fire,0);P.pal(2,L.sea,1);
 P.gr(0,hz,46,150,0);P.rad(cx,hz-6*u,w*.7,h*.32,110);P.rad(cx-18*u,hz-26*u,40*u,20*u,56);
 // fénylő felhők, sziklaboltozat függő kövekkel
 for(let k=0;k<7;k++)P.rad(cx+F.n1(k*9+t*.1)*w*.5,hz*(.42+.36*hh(k+60)),(36+34*hh(k))*u,(5+5*hh(k+4))*u,40);
 if(fl>0)P.rad(cx,hz*.6,w,h*.6,150*fl);
 for(let q=0;q<3;q++)for(let x=0;x<w;x++){const X=x/u+q*71,y=hz*(.3-.09*q)+F.fb(X*.022+q*31)*16*u+Math.max(0,F.n1(X*(.16+.03*q)+q*9))*(20+q*9)*u*(.4+.6*hh((X*.16|0)+q*50));for(let j=0;j<y;j++){const i=j*w+x;P.T[i]=[94,56,20][q]+(j>y-1.6*u?26:0)+(((x*2+j)&7)===0?8:0)+fl*30;P.M[i]=0}}
 // villám
 if(fl>.25){let x=cx+(t<3?-44:38)*u,y=hz*.2;for(let k=0;k<8;k++){const X=x+(hh(k+((t*2)|0)*9)-.5)*20*u,Y=y+hz*.1;P.limb(x,y,.9*u,X,Y,.7*u,255,0,0);x=X;y=Y}}
 sea(0,hz,96,t*1.1,st*.7);
 // plesioszaurusz a hullámok mögül
 const r1=F.out3(F.seg(t,1.7,3)),bx=cx-Math.min(52*u,w*.3),nk=104*u*r1;if(r1>0){let px=bx-10*u,py=hz+26*u,pr=11*u;for(let k=1;k<=13;k++){const q=k/13,X=bx-10*u+Math.sin(q*3.4+t*.9)*17*u*q-q*8*u+Math.max(0,q-.7)*62*u,Y=hz+26*u-nk*Math.sin(Math.min(1,q*1.12)*1.57)*(1-.1*Math.max(0,q-.75)*4),R=(11-7*q)*u;P.limb(px,py,pr,X,Y,R,16,0,26);if(k%2)P.dsc(X-3*u,Y,1.4*u,1.4*u,40,0);px=X;py=Y;pr=R}jaw(px-2*u,py,.62*u,.42+.12*Math.sin(t*3),.5+.3*Math.max(0,Math.sin(t*4)),16)}
 sea(1,hz+13*u,74,t*1.15,st*.85);
 // tutaj a három vándorral
 const X=(cx+Math.sin(t*.7)*5*u),q0=(X-P.cx)/u,ry=hz+27*u+wy(q0,2,t*1.2)*u*st*.9-3*u,sl=(wy(q0+9,2,t*1.2)-wy(q0-9,2,t*1.2))*st*.9/18,co=Math.cos(Math.atan(sl)),si=Math.sin(Math.atan(sl)),R=1.7,z=1.7*u;
 const rx=(a,b)=>X+(a*co+b*si)*u*R,yy=(a,b)=>ry+(a*si-b*co)*u*R;halo(rx(20.9,17),yy(20.9,17),26*u,90);
 P.limb(rx(-3,2),yy(-3,2),1.1*u,rx(-3,44),yy(-3,44),.8*u,12,0,0);P.B();const bl=5+2*Math.sin(t*2.3);P.L(rx(-2,41),yy(-2,41));P.L(rx(14+bl,34),yy(14+bl,34));P.L(rx(17+bl,20),yy(17+bl,20));P.L(rx(-2,10),yy(-2,10));P.F(150,0,84,-24);
 P.limb(rx(-21,0),yy(-21,0),2.3*u,rx(21,0),yy(21,0),2.3*u,20,0,18);man(rx(-15,2),yy(-15,2),z,2,0,8,1);man(rx(-8,2),yy(-8,2),z,3,t*3,8,-1);man(rx(17,2),yy(17,2),z,3,t*3+1,8,1);lamp(rx(20.9,16.6),yy(20.9,16.6));
 sea(2,hz+27*u,52,t*1.2,st);
 // ichtioszaurusz a másik oldalon
 const r2=F.out3(F.seg(t,2.9,3.7)),ix=cx+Math.min(66*u,w*.4),iy=hz+72*u-58*u*r2;if(r2>0){P.limb(ix+16*u,iy+44*u,22*u,ix+2*u,iy+4*u,11*u,14,0,30);jaw(ix,iy,1.02*u,-2.55+.1*Math.sin(t*5),-.62*F.ss(t,3.2,3.7)-.1,14);for(let k=0;k<26;k++){const p=(t-3+hh(k)*.3);if(p<=0)continue;const vx=(hh(k+3)-.5)*90*u,vy=-(50+90*hh(k+5))*u;P.pt(ix+vx*p,hz+42*u+vy*p+120*u*p*p,240,2);P.pt(ix+vx*p+1,hz+42*u+vy*p+120*u*p*p,240,2)}}
 sea(3,hz+48*u,32,t*1.3,st*1.15);sea(4,hz+82*u,14,t*1.45,st*1.4);
 // a mélyből két hatalmas szem néz fel a tutajra
 const ew=F.win(t,1.3,2,3.5,4.1);if(ew>0)A.eyes(cx+4*u,Math.min(hz+(128-8*ew)*u,h-30*u),21*u,.7*ew);
 P.u=U0;const dn=F.in3(F.seg(t,4,4.8));G.pix(1.03+.012*t+dn*.5,0,-dn*G.h*.34);G.fill('#eaf6ff',fl*(G.calm?.06:.22));G.fill('#070b0d',Math.max(1-F.ss(t,0,.25),F.ss(t,4.25,4.75)))};
})(window);
