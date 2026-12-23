/* DrillBear™ – a kisfilm 4. felvonása: földrengés a műhelyben és a városban, szeizmográf, a sötét Föld, az üres lap. */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,C=D.CAM,A=W.FSC,P=W.PIX,L=D.PAL,h=F.h,HH=P.HH;
// a falon végigfutó repedés: szaggatott, vékonyodó vonal ágakkal
const CX=k=>466-k*3.1+F.n1(k*1.37+3)*22,CY=k=>-70+k*17.5+F.n1(k*2.3+9)*6;
const crack=(p,dx,w)=>{const x=G.x,q=p*28;for(let k=0;k<28;k++){if(k>q)break;const f=Math.min(1,q-k),r=w*(1.25-k/28)*(.6+.8*h(k+3));x.beginPath();x.moveTo(CX(k)+dx,CY(k));x.lineTo(CX(k)+(CX(k+1)-CX(k))*f+dx,CY(k)+(CY(k+1)-CY(k))*f);x.lineWidth=r;x.stroke();if(k%5===2&&f>=1){const m=k%2?1:-1,l=Math.min(1,(q-k)/5)*(20+26*h(k));x.beginPath();x.moveTo(CX(k)+dx,CY(k));x.lineTo(CX(k)+dx+m*l*.6,CY(k)+l*.5);x.lineTo(CX(k)+dx+m*l,CY(k)+l*1.25);x.lineWidth=r*.45;x.stroke()}}};
const HL=[0,0,0];
A.scar=()=>{const x=G.x;x.strokeStyle='rgba(196,160,112,.35)';crack(1,2.2,5);x.strokeStyle='#120a07';crack(1,0,6)};
// a repedés mélyén izzó fény (zárófilm), p: 0–1
A.ember=p=>{const x=G.x;x.globalCompositeOperation='lighter';for(let k=0;k<3;k++){x.globalAlpha=[.16,.4,.9][k]*p;x.strokeStyle=['#ff5a14','#ff8a24','#ffd98a'][k];crack(1,0,[22,10,3.4][k])}G.nor()};
// ---- a régi könyv: kiesik a kezéből, átfordul, a gerincére érkezik, szétnyílik, és még peregnek a lapjai (render/film/book3d.js) ----
// a gerinc távolabbi vége a padlón; a becsapódás ideje; lapok: [késés, dőlés ideje, merre (1 balra), előlap, hátlap]
const K=W.BK3,E=W.LEAF,BX=380,BY=502,HIT=.62,LV=[[0,.42,1,'r','p1'],[.08,.5,1,'r','p2'],[.2,.62,1,'r','l'],[0,.44,0,'p4','l'],[.1,.56,0,'p3','l'],[.2,.76,0,'earth','earthB']];
A.fall=t=>{const q=F.seg(t,.08,HIT);if(q<1){K.shade(BX-8,BY+30,.2+.8*q*q,170*(1-q));if(K.begin(F.lerp(338,BX-7.7,q),318+(BY-322.5+90)*q*q-90*q,1)){K.closed(q);K.end()}return}
 const p=E.open(F.seg(t,HIT,HIT+.4)),fl=.06*Math.max(0,F.n1(t*7.3))*F.ss(t,1.5,1.8);K.shade(BX-8,BY+30,1,0);if(!K.begin(BX,BY,0,2))return;K.left(p,'l');
 for(let i=0;i<LV.length;i++){const l=LV[i],w=F.seg(t,HIT+.06+l[0],HIT+.06+l[0]+l[1]),e=w*w*(1.5-.5*w);if(i===3)K.right(p,'r');K.leaf(l[2]?.5+.5*e:Math.max(.5-.5*e,i===5?fl:0),p,l[3],l[4])}K.end();
 for(let k=0;k<9;k++)G.puff(1,BX-8+(k-4)*24,BY+44+9*h(k),15+12*h(k+4),F.seg(t,HIT+.02+.05*h(k+2),HIT+.6+.5*h(k)),.75)};
A.quake=t=>{const x=G.x,s=F.cl(9*F.hit(t,0,.5)+5+4.5*F.win(t,1,1.3,1.8,2.4),0,13),an=(.42*Math.sin(t*5.1+.5)+.12*Math.sin(t*8.7))*(G.calm?.4:1),pw=F.cl((t<.1?.15:1)*(.82+.3*F.n1(t*26))*(F.n1(t*7+3)>.55?.35:1),0,1.1);
 G.view(C.quake,t,s,0);G.im('ws',0,-372);G.im('wu',150,-372);
 // repedés a vakolaton
 const p=F.ss(t,.75,1.7);if(p>0){x.strokeStyle='rgba(196,160,112,.35)';crack(p,2.2,5);x.strokeStyle='#120a07';crack(p,0,6)}
 // téglatörmelék a gerendáról: a fal előtt, de az ember mögött hullik, hogy semmi ne kerüljön az arca elé
 x.fillStyle='#4a2a1e';for(let k=0;k<22;k++){const T=.5+.4*h(k+70),u=t-.05-h(k+71)*.6;if(u<0)continue;const c=Math.floor(u/T),p=u/T-c,z=k*3+c*7,X=165+480*h(z),r=3+7*h(z+1);x.fillRect(X,60+p*p*430,r*1.4,r)}
 const bj=F.n1(t*29)*3.4;G.rt('br',465,490,bj*.012,1,1,bj*.6,0);
 // sisak: legurul a hordóról
 {const q=F.seg(t,.35,1),r=F.seg(t,1,1.7),up=t<.35?0:1,hx=F.lerp(0,20,q)+r*16,hy=-60*Math.sin(Math.min(1,q*1.9)*3.1416)*(q<.53?1:0)+F.in3(F.seg(q,.3,1))*226-Math.abs(Math.sin(r*6.283))*22*(1-r);HL[0]=(q*5+r*1.283)*up+bj*.02*(1-up);HL[1]=hx+(up?0:bj);HL[2]=hy-(up?0:Math.abs(bj))}
 const mj=F.n1(t*33+9)*2.2;x.fillStyle='#000';G.al(.34);x.beginPath();x.ellipse(270,502,112,12,0,0,7);x.fill();x.globalAlpha=1;G.rt('m3',250,500,mj*.006,1,1,mj,-Math.abs(mj)*.7);
 G.rt('hl',502,284,HL[0],1,1,HL[1],HL[2]);
 A.fall(t);
 // kilengő lámpa és fénykúpja
 x.save();x.translate(398,-318);x.rotate(an);x.globalCompositeOperation='lighter';G.al(.3*pw);x.drawImage(G.gl[1],0,0,128,128,-260,100,520,980);G.al(.3*pw);x.drawImage(G.gl[0],0,0,128,128,-140,60,280,700);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.fillStyle='#17181a';x.fillRect(-1.6,0,3.2,130);x.drawImage(G.I.fa,D.AT.lamp[1],D.AT.lamp[2],88,52,-44,128,88,52);x.restore();
 const lx=398-Math.sin(an)*170,ly=-318+Math.cos(an)*172;G.glow(0,lx,ly,60,44,.9*pw);
 // hulló por a gerendáról
 for(let k=0;k<34;k++){const q=k*2.7,T=.55+.5*h(q),u=t-h(q+1)*.5;if(u<0)continue;const c=Math.floor(u/T),p=u/T-c,z=q+c*5.3,X=170+470*h(z);G.puff(k%3?0:1,X+F.n1(z+p*2)*12,70+p*p*(330+90*h(z+2)),12+26*h(z+3),p,k%3?.3:.7)}
 G.fill('#04060c',F.cl(.56-.4*pw+(t<.09?.4:0),0,.9));G.fill('#fff3cf',G.calm?0:.6*F.hit(t,0,.06))};
// ---- város éjjel: végigfut alatta a hasadék ----
let sx0=0,tl=0,gy=0,dy=0;const pt=(x,y)=>P.L(x+(gy-y)*tl,y+dy);
const house=(x,wd,ht,rf,v,k,on)=>{P.B();pt(x,gy+6*P.u);pt(x,gy-ht);pt(x+wd,gy-ht);pt(x+wd,gy+6*P.u);P.F(v+16,3,v);P.B();pt(x-1.5*P.u,gy-ht);if(rf>0){pt(x+wd*.5,gy-ht-rf);}else{pt(x+wd*.2,gy-ht+rf);pt(x+wd*.8,gy-ht+rf)}pt(x+wd+1.5*P.u,gy-ht);P.F(v-10,3);const n=Math.max(1,Math.round(wd/(7*P.u))),m=Math.max(1,Math.round(ht/(10*P.u)));
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=h(k*31+i*7+j*13),X=x+(i+.5)*wd/n,Y=gy-ht+(j+.55)*ht/m;if(q<.3)continue;P.B();pt(X-1.5*P.u,Y-2.2*P.u);pt(X+1.5*P.u,Y-2.2*P.u);pt(X+1.5*P.u,Y+2*P.u);pt(X-1.5*P.u,Y+2*P.u);P.F(on>q?205:v-14,on>q?1:3)}};
A.town=t=>{const u=P.u,w=P.w,H=P.h,cx=P.cx,s=G.calm?0:1,fr=F.lerp(-.08,1.12,F.ss(t,.15,1.35)),op=F.ss(t,.5,2.2);gy=H*(H>w?.5:.62);P.pal(0,L.ink,0);P.pal(1,L.fire,0);P.pal(3,L.night,0);
 P.gr(0,gy+10*u,8,104,3);for(let k=0;k<70;k++)P.pt(h(k)*w,h(k+90)*gy*.8,120+110*h(k+5)*(.7+.3*Math.sin(t*5+k)),3);P.dsc(cx+48*u,gy-118*u,11*u,11*u,232,3);P.dsc(cx+44*u,gy-120*u,10*u,10*u,42,3);P.rad(cx+50*u,gy-118*u,42*u,42*u,34);
 for(let x=0;x<w;x++){const y=gy-(26+Math.abs(F.n1(x/u*.021+8))*46+F.fb(x/u*.09)*4)*u;for(let j=Math.max(0,y|0);j<gy;j++){const i=j*w+x;P.T[i]=46;P.M[i]=3}}
 P.rad(cx,gy+10*u,w*.8,70*u,60*op);
 // föld keresztmetszete
 for(let j=Math.max(0,gy|0);j<H;j++){const q=(j-gy)/u,rw=Math.floor(q/17)*9,b0=62-q*.32,hq=((q*.5)|0)*31;for(let x=0,i=j*w;x<w;x++,i++){const a=x/u*.05+rw,n=a|0,f=a-n,z=(q+((HH[n&1023]*(1-f)+HH[(n+1)&1023]*f)*6-3)+17)%17;P.T[i]=Math.max(10,b0)+(z<1.2?-22:0)+(HH[(((x/u*.4)|0)*7+hq)&1023]-.5)*13;P.M[i]=0}}
 const jx=F.n1(t*31)*3.2*u*s,U=Math.min(1.15,w/u/180);dy=0;
 // házak: remegnek, a hasadék után megdőlnek, kialszik a fény
 for(let k=0;k<11;k++){const q=(k+.1)/11,x=q*w+(h(k)-.5)*5*u,pa=F.ss(fr,q-.02,q+.25),on=1-F.ss(t,.5+h(k+3),.9+h(k+3))*1.2;if(k===7)continue;tl=F.n1(t*13+k*5)*.05*s*(.4+pa)+pa*(h(k+20)-.5)*.34;dy=pa*(k>5?9:2)*u+F.n1(t*29+k)*1.2*u*s;house(x+jx*.4,(14+9*h(k+8))*u*U,(24+26*h(k+9))*u,(k%3?9+7*h(k):-6)*u,34,k,on)}
 // templomtorony: kidől
 {const x=w*.68,a=F.ss(t,1.05,2.35);tl=.04*F.n1(t*15)*s+F.in3(a)*1.15;dy=a*8*u;P.B();pt(x-9*u,gy+8*u);pt(x-8*u,gy-74*u*(1-a*.22));pt(x+8*u,gy-74*u*(1-a*.22));pt(x+9*u,gy+8*u);P.F(58,3,44);P.B();pt(x-10*u,gy-74*u*(1-a*.22));pt(x-3*u,gy-90*u*(1-a*.25));pt(x,gy-122*u*(1-a*.3));pt(x+3*u,gy-90*u*(1-a*.25));pt(x+10*u,gy-74*u*(1-a*.22));P.F(26,3);const Y=gy-60*u*(1-a*.2);P.dsc(x+(gy-Y)*tl,Y+dy,4.4*u,4.4*u,215,1);P.limb(x+(gy-Y)*tl,Y+dy,.6*u,x+(gy-Y)*tl+3*u,Y+dy-1*u,.5*u,20,3,0);for(let k=0;k<2;k++){P.B();pt(x-2*u,gy-(40-k*20)*u);pt(x+2*u,gy-(40-k*20)*u);pt(x+2*u,gy-(32-k*20)*u);pt(x-2*u,gy-(32-k*20)*u);P.F(a<.3?190:24,a<.3?1:3)}}
 // menekülők
 for(let k=0;k<5;k++)A.man(w*(.52-k*.085)-t*20*u,gy+3*u,.52*u,1,t*15+k*2,6,-1);
 // hasadék: az utcán végig, aztán a mélybe
 const gl=.8+.2*F.n1(t*19);for(let pass=0;pass<2;pass++){const out=pass?0:1.2*u;for(let k=0;k<72;k++){const q=k/72;if(q>fr)break;const x=q*w,x1=(k+1)/72*w,r=(.5+(.6+2.2*h(k))*op*(1-Math.abs(q-.5)))*u,r1=(.5+(.6+2.2*h(k+1))*op*(1-Math.abs(q-.5)))*u;P.limb(x,gy+(3+F.n1(k*.7)*3+(h(k+60)-.5)*5)*u,r+out,x1,gy+(3+F.n1((k+1)*.7)*3+(h(k+61)-.5)*5)*u,r1+out,pass?190*gl+50*h(k):8,pass?1:0,0)}
  for(let b=0;b<3;b++){const p=F.ss(t,.5+b*.14,1.7+b*.1),n=26,big=b===1?1.7:.75,X=k=>[.24,.55,.86][b]*w+(F.n1(k*.31+b*30)*20*(k/n)+(h(k*3+b*7)-.5)*11)*u,Y=k=>gy+4*u+(H-gy)*(k+(h(k+b)-.5)*.5)/n;for(let k=0;k<n;k++){if(k/n>p)break;const f=1-k/(n+2),r=f*(.5+big*(1+1.6*h(k*3+b))*op)*u,r1=(1-(k+1)/(n+2))*(.5+big*(1+1.6*h(k*3+3+b))*op)*u;P.limb(X(k),Y(k),r+out,X(k+1),Y(k+1),r1+out,pass?(228-k*4)*gl:6,pass?1:0,0);if(k%4===2){const m=(k+b)%8<4?1:-1,l=(9+15*h(k+b))*u*Math.min(1,(p-k/n)*8)*(big>1?1.5:1);P.limb(X(k),Y(k),r*.45+out,X(k)+m*l*.6,Y(k)+l*.34,.6*u+out*.7,pass?170*gl:6,pass?1:0,0);P.limb(X(k)+m*l*.6,Y(k)+l*.34,.6*u+out*.7,X(k)+m*l,Y(k)+l*1.05,.2*u+out*.5,pass?130*gl:6,pass?1:0,0)}}}}
 // alulról izzó házfalak
 for(let y=Math.max(0,(gy-50*u)|0);y<gy;y++){const k=(1-(gy-y)/(50*u))*op*gl;for(let x=0,i=y*w;x<w;x++,i++)if(P.M[i]===3&&P.T[i]<66){P.T[i]+=k*62;if(k*1.25>HH[(x*5+y*131)&1023])P.M[i]=1}}
 P.rad(cx,gy+34*u,w*.7,90*u,54*op*gl);
 for(let k=0;k<46;k++){const p=(t*(.5+.7*h(k))+h(k+4))%1,q=h(k*3);if(q>fr)continue;P.pt(q*w+F.n1(k+p*3)*9*u,gy-p*70*u,235*(1-p*.5),1)}
 G.pix(1.07+.08*F.ss(t,0,2.4),F.n1(t*30)*8*s,F.n1(t*26+3)*8*s-22*F.ss(t,.6,2.4));
 for(let k=0;k<12;k++){const p=F.seg(t,1.7+h(k)*.4,3);G.puff(1,G.w*(.52+.5*h(k+3)),G.h*.5+(h(k+6)-.6)*60,46+50*h(k+1),p,.8)}
 G.fill('#04050a',Math.max(1-F.ss(t,0,.12),0))};
// ---- szeizmográf ----
const amp=q=>q<.1?1.6:2+76*Math.pow(F.seg(q,.1,.95),1.5),tr=q=>amp(q)*(.62*Math.sin(q*61)+.42*Math.sin(q*97+1)+.3*Math.sin(q*147+2));
A.needle=t=>{const u=P.u,w=P.w,H=P.h,cy=P.cy,nx=w*.6,v=170*u,sc=Math.min(1,H/u/210);P.pal(0,L.ink,0);P.pal(1,L.fire,0);P.pal(3,L.steel,0);
 const R=Math.min(H*.46,120*u);for(let y=0;y<H;y++){const q=(y-cy)/R,o=q*q<1,g=o?Math.asin(q)*R/u:0,gl=((g%15)+15)%15<1,bs=o?222-128*Math.pow(Math.abs(q),2.6):0,od=q*q<1.17?120-70*Math.abs(Math.abs(q)-1.03)*8:34+20*F.n1(y*.3);for(let x=0,i=y*w;x<w;x++,i++){if(o){const X=x/u+t*v/u;P.T[i]=(((X%15)+15)%15<1||gl?.84:1)*bs+P.G[i]*.06;P.M[i]=0}else{P.T[i]=od+(((x/u+t*v/u)%9)<1.4&&q*q<1.17?-46:0);P.M[i]=3}}}
 let py=0;for(let x=Math.min(w-1,nx|0);x>=0;x--){const q=t-(nx-x)/v,y=cy+R*Math.sin(F.cl(tr(q)*sc*u/R,-1.3,1.3));if(x<nx-1){const a=Math.min(y,py),b=Math.max(y,py);for(let j=Math.max(0,a|0);j<=Math.min(H-1,b+1.4*u);j++){const i=j*w+x;P.T[i]=26;P.M[i]=0}}py=y}
 const ty=cy+R*Math.sin(F.cl(tr(t)*sc*u/R,-1.3,1.3));P.limb(nx+4*u,ty+5*u,3*u,w+30*u,cy+16*u,6*u,24,0,0);P.limb(nx,ty,1.1*u,nx+22*u,ty+(cy-ty)*.12,3*u,150,3,70);P.limb(nx+22*u,ty+(cy-ty)*.12,3*u,w+30*u,cy,5.4*u,140,3,80);P.dsc(nx+22*u,ty+(cy-ty)*.12,5*u,5*u,176,3);P.dsc(nx+22*u,ty+(cy-ty)*.12,2*u,2*u,60,3);P.dsc(nx,ty,1.6*u,1.6*u,10,0);
 const k=F.ss(t,.2,1.1)*(G.calm?0:1);G.pix(1.06+.16*F.ss(t,0,1.2),F.n1(t*32)*9*k,F.n1(t*28+5)*9*k);G.fill('#000',F.ss(t,1.08,1.2))};
// ---- a sötét Föld: a legmélyebb fúrásunk apró karcolás ----
A.earth=(t,d)=>{const u=P.u,w=P.w,H=P.h,cx=P.cx,e=F.ss(t,.35,1.75),K=70,R0=Math.min(76*u,H*.42),R=R0*Math.pow(K,1-e),top=F.lerp(H*.52,P.cy-R0,F.ss(t,.35,1.9)),cy=top+R,z=Math.pow(K,-e),T=P.T,M=P.M;P.pal(0,L.ink,0);P.pal(1,L.fire,0);P.pal(3,L.night,0);
 P.gr(0,H,6,F.lerp(96,10,F.ss(t,.3,1)),3);for(let k=0;k<110;k++){const q=.6+.4*e;P.pt(cx+(h(k)-.5)*w*1.6*q,P.cy+(h(k+50)-.5)*H*1.5*q,90+150*h(k+9)*(.75+.25*Math.sin(t*3+k)),3)}
 // hullámok: a fészekből indulnak, és egy pillanatra megmutatják, mi alszik odalent
 const qx=cx+R*.52,qy=cy-R*.78,x0=Math.max(0,Math.floor(cx-R-3*u)),x1=Math.min(w-1,Math.ceil(cx+R+3*u)),y0=Math.max(0,Math.floor(cy-R-3*u)),y1=Math.min(H-1,Math.ceil(cy+R+3*u));
 for(let y=y0;y<=y1;y++)for(let x=x0,i=y*w+x0;x<=x1;x++,i++){const dx=x-cx,dy=y-cy,r=Math.sqrt(dx*dx+dy*dy),q=r/R;if(r>R+2.4*u)continue;if(r>R){T[i]=Math.max(T[i],120*(1-(r-R)/(2.4*u)));M[i]=3;continue}const de=(R-r)/u;if(de<1.5){T[i]=dx<0||e<.8?170:112;M[i]=3;continue}
  let v=20-13*q+P.G[i]*.05;if(e<1&&de<60)v+=Math.max(0,34-de*.8)*(1-e)+((((x*2+y)&7)===0)?6*(1-e):0);
  if(e>.7){const f=Math.sqrt((x-qx)*(x-qx)+(y-qy)*(y-qy))/R;for(let k=0;k<3;k++){const c=(t-1.6-k*.6)*2.5,g=c-f;if(g<0||g>1.3)continue;if(g<.035)v+=170*Math.max(0,1.25-f*.5);else{const b=1-(g-.035)/1.265;let s=0;
     if(k===0)s=(Math.abs(q-.55)<.018?1:0)+(Math.abs(q-.19)<.02?1:0)+(q<.55?.2:0)+(q<.19?.3:0);
     else if(k===1){const a=Math.atan2(dy,dx)+.7,rr=.62+.07*Math.sin(a*3),th=.085*Math.sqrt(Math.max(0,1-Math.pow(a/2.9,2)));s=Math.abs(q-rr)<th?.9:(Math.abs(q-rr)<th+.045&&Math.sin(a*26)>.35?.8:0);if(a>2.5&&a<3.05&&Math.abs(q-rr)<.1)s=1}
     else{const ey=Math.abs(dy/R)<.3*Math.pow(Math.max(0,1-Math.pow(dx/R/.62,2)),.8);s=ey?(q<.26?(Math.abs(dx/R)<.035+.02*(1-q)&&q<.24?.1:1):.45):0}
     v+=s*[70,170,215][k]*b*Math.sqrt(b)}}}
  T[i]=v;M[i]=v>70&&e>.7?1:0}
 // fúrótorony és a karcolás
 if(z>.02){const s=62*u*z,b=top+1*u;P.limb(cx-.2*s,b,Math.max(.5,1.1*u*z),cx-.03*s,b-s,Math.max(.5,.9*u*z),10,3,0);P.limb(cx+.2*s,b,Math.max(.5,1.1*u*z),cx+.03*s,b-s,Math.max(.5,.9*u*z),10,3,0);for(let k=0;k<5;k++){const a=k/5,c=(k+1)/5;P.limb(cx-(.2-.17*a)*s,b-a*s,.6*u*z,cx+(.2-.17*c)*s,b-c*s,.6*u*z,10,3,0);P.limb(cx+(.2-.17*a)*s,b-a*s,.6*u*z,cx-(.2-.17*c)*s,b-c*s,.6*u*z,10,3,0)}P.dsc(cx,b-s,Math.max(1,2.2*u*z),Math.max(1,2.2*u*z),250,1);P.rad(cx,b-s*.5,34*u*z,44*u*z,60);P.bx(cx-.34*s,b-.12*s,cx-.2*s,b,12,3);P.bx(cx-.31*s,b-.08*s,cx-.27*s,b-.04*s,220,1)}
 P.limb(cx,top,Math.max(.6,1.2*u*Math.sqrt(z)),cx,top+Math.max(1.6*u,150*u*z),Math.max(.6,1*u*Math.sqrt(z)),240,1,0);P.dsc(cx,top,(1.4+.5*Math.sin(t*9))*u,(1.4+.5*Math.sin(t*9))*u,235,1);P.rad(cx,top,8*u,8*u,60);
 G.pix(1+.04*F.ss(t,1.8,3.6),0,0);G.fill('#000',Math.max(1-F.ss(t,0,.25),F.ss(t,3.4,3.6)))};
A.blank=t=>{const x=G.x,L1=.55+.45*F.ss(t,.1,1.3)*(1-.08*Math.max(0,F.n1(t*13)));G.view(C.blank,t,1.2*F.hit(t,0,.4),0);G.im('ws',0,-372);A.scar();G.sp('br',0,0);G.sp('hl',36,226);
 // a huzat átfordítja a képes lapot, utána még egyet: mögöttük már nincs semmi
 K.shade(BX-8,BY+30,1,0);if(K.begin(BX,BY)){const a=F.ss(t,.28,1.02),b=F.ss(t,.6,1.3);K.left(1,'l');K.right(1,'r');if(a>.5){K.leaf(a,1,'earth','earthB');if(b>0)K.leaf(b,1,'r','l')}else{if(b>0)K.leaf(b,1,'r','l');K.leaf(a,1,'earth','earthB')}K.end();
  // por hull a lapokra, és ott marad
  x.fillStyle='#7d6246';for(let k=0;k<130;k++){const q=k*3.3,T0=1.1+h(q)*1.25,p=F.seg(t,T0-.6,T0),r=.35+.6*h(q+3);if(p<=0)continue;const u=-70+146*h(q+1),v=3+80*h(q+2);x.globalAlpha=(p<1?.55:.42)*(.5+.5*h(q+4));x.fillRect(K.X(u,v)+(1-p)*F.n1(q+t)*5,K.Y(u,v,7)-(1-p)*62,r,r)}x.globalAlpha=1}
 // a kéz végigsimít az üres lapon
 const m=F.out3(F.seg(t,1.35,2.1));if(m>0){const X=F.lerp(520,404,m)+2.4*Math.sin(t*3),Y=F.lerp(596,526,m)+1.2*Math.sin(t*4);x.fillStyle='#000';G.al(.22*m);x.beginPath();x.ellipse(X+7,Y+4.5,11,3.4,.5,0,7);x.fill();x.globalAlpha=1;x.save();x.translate(X,Y);x.scale(.215,.2);G.sp('h2',-503,-288);x.restore()}
 for(let k=0;k<7;k++)G.puff(k%2,250+300*h(k),470+110*h(k+4),26+24*h(k+2),F.seg(t,-.3+h(k)*.4,1.2+h(k+1)*.8),.5);
 G.dust(30,250,360,560,600,t+4,1.2,.7,11);G.glow(1,404,530,150,90,.16*L1);G.fill('#05060a',(1-L1)*1.2);G.fill('#000',1-F.ss(t,0,.25))};
})(window);
