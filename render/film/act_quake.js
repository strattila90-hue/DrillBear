/* DrillBear™ – a kisfilm 4. felvonása: földrengés a műhelyben és a városban, szeizmográf, a sötét Föld, az üres lap. */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,C=D.CAM,A=W.FSC,P=W.PIX,L=D.PAL,h=F.h,HH=P.HH,Y=W.FPH,M=D.PPM;
// a falon végigfutó repedés: szaggatott, vékonyodó vonal ágakkal
const CX=k=>466-k*3.1+F.n1(k*1.37+3)*22,CY=k=>-70+k*17.5+F.n1(k*2.3+9)*6;
// egyszer elkészülő alakzat: a főág finom törésekkel és az elvékonyodó, tovább ágazó oldalágak; [pontok x,y, darab, kezdete a főágon 0–1, vastagság]
let CK=null;const cracks=()=>{if(CK)return CK;CK=[];const m=[];for(let i=0;i<=112;i++){const k=i/4,e=i%4?1:0;m.push(CX(k)+(h(i+700)-.5)*7*e,CY(k)+(h(i+820)-.5)*4*e)}CK.push({p:Float32Array.from(m),n:113,s:0,w:1});
 const br=(X,Y0,a,L,w,s,lv,sd)=>{const q=[X,Y0];let l=0,j=0;while(l<L){a+=(h(sd+j*3)-.5)*1.1;const d=4+6*h(sd+j*3+1);X+=Math.cos(a)*d;Y0+=Math.sin(a)*d;l+=d;q.push(X,Y0);if(lv<2&&j>1&&h(sd+j*3+2)>.72)br(X,Y0,a+(h(sd+j)>.5?.8:-.8),L*.45,w*.55,s+.05,lv+1,sd+j*17+5);j++}CK.push({p:Float32Array.from(q),n:q.length/2,s,w})};
 for(let i=5;i<108;i+=6+Math.floor(5*h(i+900))){const sd=h(i+910)>.5?1:-1;br(m[i*2],m[i*2+1],1.57-sd*(.75+.5*h(i+920)),16+44*h(i+930)*h(i+931),.5*(1.2-i/112),i/112,0,1000+i*37)}return CK};
G.fr.push(()=>{CK=null});
// p: meddig futott le; dx: eltolás; w: vastagság (a strokeStyle színével tölt)
const crack=(p,dx,w)=>{const x=G.x,L=cracks();x.fillStyle=x.strokeStyle;for(let c=0;c<L.length;c++){const q=L[c],e=c?F.seg(p,q.s,q.s+.16):p;if(e<=0)continue;const n=Math.max(2,Math.ceil(e*q.n)),v=q.p;x.beginPath();for(let z=0;z<2;z++)for(let u=0;u<n;u++){const i=z?n-1-u:u,r=w*q.w*(c?1-i/q.n:1.2-i/q.n)*.5*(.55+.9*h(i*3+c*7+(z?50:0)))*Math.min(1,(n-1-i)/3+(e>=1&&!c?.5:0)),X=v[i*2]+dx+(z?r:-r),Y1=v[i*2+1];z||u?x.lineTo(X,Y1):x.moveTo(X,Y1)}x.closePath();x.fill()}};
// a lámpa ingahossza (m); a sisak esési magassága és a gerenda–padló távolság (m)
const LAMP=154/M.room,HH0=226/M.room,DROP=440/M.room,HT=Y.fallT(HH0),HT2=HT*1.7;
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
// szabályos dobbanások az első lökés után: 1,2 mp-enként kettő
A.beat=t=>{const q=((t%1.2)+1.2)%1.2;return t<.9?0:F.hit(q,0,.2)+.7*F.hit(q,.27,.18)};
A.quake=t=>{const x=G.x,s=F.cl(9*F.hit(t,0,.5)+5+4.5*F.win(t,1,1.3,1.8,2.4)+7*A.beat(t),0,13),an=(Y.pend(t+1.45,LAMP,.5,.1)+.05*F.n1(t*9)*F.hit(t,0,1.5))*(G.calm?.4:1),pw=F.cl((t<.1?.15:1)*(.82+.3*F.n1(t*26))*(F.n1(t*7+3)>.55?.35:1),0,1.1);
 G.view(C.quake,t,s,0);G.im('ws',0,-372);G.im('wu',150,-372);
 // repedés a vakolaton
 const p=F.ss(t,.75,1.7);if(p>0){x.strokeStyle='rgba(196,160,112,.35)';crack(p,2.2,5);x.strokeStyle='#120a07';crack(p,0,6)}
 // téglatörmelék a gerendáról: a fal előtt, de az ember mögött hullik, hogy semmi ne kerüljön az arca elé
 x.fillStyle='#4a2a1e';for(let k=0;k<22;k++){const T=Y.fallT(DROP)+.25*h(k+70),u=t-.05-h(k+71)*.6;if(u<0)continue;const c=Math.floor(u/T),p=u-c*T,z=k*3+c*7,X=165+480*h(z),r=3+7*h(z+1);x.fillRect(X,60+Math.min(DROP,Y.fall(p))*M.room,r*1.4,r)}
 const bj=F.n1(t*29)*3.4;G.rt('br',465,490,bj*.012,1,1,bj*.6,0);
 // sisak: legurul a hordóról
 {const f=Math.max(0,t-.45),up=t<.35?0:1,r=Math.min(f,HT2)*62+F.ss(t,.3,.47)*9;HL[0]=(F.ss(t,.3,.5)*.35+Math.min(f,HT2)*7)*up+bj*.02*(1-up);HL[1]=r+(up?0:bj);HL[2]=226-Y.bounce(f,HH0,.35)*M.room-(up?0:Math.abs(bj))}
 const mj=F.n1(t*33+9)*2.2;x.fillStyle='#000';G.al(.34);x.beginPath();x.ellipse(270,502,112,12,0,0,7);x.fill();x.globalAlpha=1;G.rt('m3',250,500,mj*.006,1,1,mj,-Math.abs(mj)*.7);
 G.rt('hl',502,284,HL[0],1,1,HL[1],HL[2]);
 A.fall(t);
 // kilengő lámpa és fénykúpja
 x.save();x.translate(398,-318);x.rotate(an);x.globalCompositeOperation='lighter';G.al(.3*pw);x.drawImage(G.gl[1],0,0,128,128,-260,100,520,980);G.al(.3*pw);x.drawImage(G.gl[0],0,0,128,128,-140,60,280,700);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.fillStyle='#17181a';x.fillRect(-1.6,0,3.2,130);x.drawImage(G.I.fa,D.AT.lamp[1],D.AT.lamp[2],88,52,-44,128,88,52);x.restore();
 const lx=398-Math.sin(an)*170,ly=-318+Math.cos(an)*172;G.glow(0,lx,ly,60,44,.9*pw);
 // hulló por a gerendáról
 for(let k=0;k<34;k++){const q=k*2.7,T=.55+.5*h(q),u=t-h(q+1)*.5;if(u<0)continue;const c=Math.floor(u/T),p=u/T-c,z=q+c*5.3,X=170+470*h(z);G.puff(k%3?0:1,X+F.n1(z+p*2)*12,70+p*p*(330+90*h(z+2)),12+26*h(z+3),p,k%3?.3:.7)}
 G.fill('#04060c',F.cl(.56-.4*pw+(t<.09?.4:0),0,.9));G.fill('#fff3cf',G.calm?0:.6*F.hit(t,0,.06))};
// ---- város éjjel: a mélyből felérő vetődés elcsúsztatja a talajt; tűz és láva nincs, csak törés, por és áramszünet ----
const AR=[0,0,0];
let sx0=0,tl=0,gy=0,dy=0;const pt=(x,y)=>P.L(x+(gy-y)*tl,y+dy);
const house=(x,wd,ht,rf,v,k,on)=>{P.B();pt(x,gy+1.5*P.u);pt(x,gy-ht);pt(x+wd,gy-ht);pt(x+wd,gy+1.5*P.u);P.F(v+16,3,v);P.B();pt(x-1.5*P.u,gy-ht);if(rf>0){pt(x+wd*.5,gy-ht-rf);}else{pt(x+wd*.2,gy-ht+rf);pt(x+wd*.8,gy-ht+rf)}pt(x+wd+1.5*P.u,gy-ht);P.F(v-10,3);const n=Math.max(1,Math.round(wd/(7*P.u))),m=Math.max(1,Math.round(ht/(10*P.u)));
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=h(k*31+i*7+j*13),X=x+(i+.5)*wd/n,Y=gy-ht+(j+.55)*ht/m;if(q<.3)continue;P.B();pt(X-1.5*P.u,Y-2.2*P.u);pt(X+1.5*P.u,Y-2.2*P.u);pt(X+1.5*P.u,Y+2*P.u);pt(X-1.5*P.u,Y+2*P.u);P.F(on>q?205:v-14,on>q?1:3)}};
A.town=t=>{const u=P.u,w=P.w,H=P.h,cx=P.cx,s=G.calm?0:1,rp=F.ss(t,.1,.55),sl=F.out3(F.seg(t,.55,1.15)),TH=1.7*M.town*u*sl,fx=w*.56;gy=H*(H>w?.5:.62);P.pal(0,L.ink,0);P.pal(1,L.fire,0);P.pal(3,L.night,0);
 P.gr(0,gy+10*u,8,168,3);for(let k=0;k<70;k++)P.pt(h(k)*w,h(k+90)*gy*.8,120+110*h(k+5)*(.7+.3*Math.sin(t*5+k)),3);P.dsc(cx+48*u,gy-118*u,11*u,11*u,232,3);P.dsc(cx+44*u,gy-120*u,10*u,10*u,42,3);P.rad(cx+50*u,gy-118*u,42*u,42*u,34);
 for(let x=0;x<w;x++){const y=gy-(26+Math.abs(F.n1(x/u*.021+8))*46+F.fb(x/u*.09)*4)*u;for(let j=Math.max(0,y|0);j<gy;j++){const i=j*w+x;P.T[i]=52;P.M[i]=3}}
 // föld keresztmetszete: normálvető, 65°-os lejtésű síkkal; a jobb oldal 1,7 m-t süllyed, a rétegek is
 for(let j=Math.max(0,gy|0);j<H;j++){const xf=fx+(j-gy)*.466+F.fb((j-gy)/u*.11+4)*3.4*u,q0=(j-gy)/u;for(let x=0,i=j*w;x<w;x++,i++){const rt=x>xf,q=q0-(rt?TH/u:0);if(q<0){P.T[i]=30;P.M[i]=3;continue}const a=x/u*.05+Math.floor(q/17)*9,n=a|0,f=a-n,z=(q+((HH[n&1023]*(1-f)+HH[(n+1)&1023]*f)*6-3)+17)%17;P.T[i]=Math.max(10,62-q*.32)+(z<1.2?-22:0)+(((q/17)|0)%2?9:0)+(HH[(((x/u*.4)|0)*7+((q*.5)|0)*31)&1023]-.5)*13;P.M[i]=0;
  const d=Math.abs(x-xf)/u;if((H-j)/(H-gy)<rp*1.02){if(d<.9+.8*sl)P.T[i]=4;else if(d<5&&HH[(x*7+j*13)&1023]>.45+d*.1)P.T[i]-=24}}}
 const jx=F.n1(t*31)*3.2*u*s,U=Math.min(1.15,w/u/180);dy=0;
 // házak: kilengenek; amelyik a vetőnél áll, megdől; elmegy az áram
 for(let k=0;k<11;k++){const q=(k+.1)/11,x=q*w+(h(k)-.5)*5*u,near=1-F.ss(Math.abs(x-fx)/u,8,46),T0=.6+.6*(k%3),on=1-F.ss(t,T0,T0+.05)*1.2;if(k===7)continue;tl=F.n1(t*13+k*5)*.06*s*(.3+F.hit(t,.1,2))+near*sl*(x<fx?.13:-.1);dy=(x>fx?TH:0)+F.n1(t*29+k)*1.2*u*s;house(x+jx*.4,(14+9*h(k+8))*u*U,(24+26*h(k+9))*u,(k%3?9+7*h(k):-6)*u,40,k,on)}
 // templomtorony (21 m): a talpán fordul ki, egyre gyorsulva
 {const x=w*.7,a=Y.topple(t-.55,21,0,.24)*(t>.55?1:0)+.02*F.n1(t*15)*s,c=Math.cos(a),d=Math.sin(a),by=gy+TH,q=(X,V)=>P.L(x+X*u*c+V*u*d,by+X*u*d-V*u*c),tx=(X,V)=>x+X*u*c+V*u*d,ty=(X,V)=>by+X*u*d-V*u*c;P.B();q(-9,-2);q(-8,74);q(8,74);q(9,-2);P.F(118,3,92);P.B();q(-10,74);q(-3,90);q(0,122);q(3,90);q(10,74);P.F(74,3);P.dsc(tx(0,60),ty(0,60),4.4*u,4.4*u,215,1);P.limb(tx(0,60),ty(0,60),.6*u,tx(3,61),ty(3,61),.5*u,20,3,0);for(let k=0;k<2;k++){P.B();q(-2,40-k*20);q(2,40-k*20);q(2,32-k*20);q(-2,32-k*20);P.F(t<1.8?190:26,t<1.8?1:3)}
  // a kiborult alap körül feltörő föld
  P.dsc(x,by+3*u,(11+4*Math.min(1,a))*u,3*u,30,0)}
 // menekülők: 3,5 m/s
 for(let k=0;k<5;k++)A.man(w*(.5-k*.085)-t*3.5*M.town*u,gy+3*u,.54*u,1,t*15+k*2,6,-1);
 // sötét repedések az utcán a vető körül
 for(let k=0;k<4;k++){const x=fx+[-34,-15,17,38][k]*u,p=F.ss(t,.6+k*.08,1),y0=gy+(x>fx?TH:0),l=(9+9*h(k+3))*u*p;if(p<=0)continue;let X=x,V=y0;for(let j=1;j<=4;j++){const X1=x+(h(k*5+j)-.5)*6*u,V1=y0+l*j/4;P.limb(X,V,(1.3-j*.25)*u*p,X1,V1,(1.05-j*.25)*u*p,5,0,0);X=X1;V=V1}}
 G.pix(1.07+.05*F.ss(t,0,2.4),F.n1(t*30)*8*s*(.35+.9*A.beat(t+.6)),F.n1(t*26+3)*8*s*(.35+.9*A.beat(t+.6)));
 // por: a vető mentén és ahová a torony dől
 const Z=G.h/H,gz=gy*Z;for(let k=0;k<12;k++)G.puff(1,fx*Z+(h(k)-.5)*110,gz+4-14*h(k+4)-30*Math.max(0,t-.6)*h(k+2),18+26*h(k+1),F.seg(t,.55+h(k+6)*.3,1.7+h(k)*.9),.7);
 for(let k=0;k<12;k++)G.puff(1,G.w*(.72+.3*h(k+3)),gz-26*h(k+6),30+44*h(k+1),F.seg(t,1.75+h(k)*.4,3),.8);
 G.fill('#04050a',Math.max(1-F.ss(t,0,.12),0))};
// ---- szeizmográf ----
// nem rengés: szabályos szívverés (core/film/phys.js heart); a kar egy távoli csapon fordul, ezért a toll íven jár
A.needle=t=>{const u=P.u,w=P.w,H=P.h,cy=P.cy,nx=w*.6,v=92*u,sc=Math.min(1,H/u/210);P.pal(0,L.ink,0);P.pal(1,L.fire,0);P.pal(3,L.steel,0);
 const R=Math.min(H*.46,120*u);for(let y=0;y<H;y++){const q=(y-cy)/R,o=q*q<1,g=o?Math.asin(q)*R/u:0,gl=((g%15)+15)%15<1,bs=o?222-128*Math.pow(Math.abs(q),2.6):0,od=q*q<1.17?120-70*Math.abs(Math.abs(q)-1.03)*8:34+20*F.n1(y*.3);for(let x=0,i=y*w;x<w;x++,i++){if(o){const X=x/u+t*v/u;P.T[i]=(((X%15)+15)%15<1||gl?.84:1)*bs+P.G[i]*.06;P.M[i]=0}else{P.T[i]=od+(((x/u+t*v/u)%9)<1.4&&q*q<1.17?-46:0);P.M[i]=3}}}
 const AL=170*u,am=66*sc*u,dyp=q=>R*Math.sin(F.cl(Y.heart(q)*am/R,-1.3,1.3)),dxp=d=>AL-Math.sqrt(Math.max(0,AL*AL-d*d)),dt=1.2*u/v,n=Math.ceil(nx/v/dt)+16;let d0=dyp(t),X0=nx+dxp(d0),Y0=cy+d0;const ex=X0,ty=Y0;for(let k=1;k<=n;k++){const d=dyp(t-k*dt),X1=nx-k*dt*v+dxp(d),Y1=cy+d;P.limb(X0,Y0,.75*u,X1,Y1,.75*u,26,0,0);X0=X1;Y0=Y1}
 // tollkar: a hegye mindig a vonalon, a csapja egy helyben
 const mx=ex+22*u,my=F.lerp(ty,cy,22*u/Math.max(1,nx+AL-ex));P.limb(ex+4*u,ty+5*u,3*u,nx+AL,cy+16*u,6*u,24,0,0);P.limb(ex,ty,1.1*u,mx,my,3*u,150,3,70);P.limb(mx,my,3*u,nx+AL,cy,5.4*u,140,3,80);P.dsc(mx,my,5*u,5*u,176,3);P.dsc(mx,my,2*u,2*u,60,3);P.dsc(ex,ty,1.6*u,1.6*u,10,0);
 const k=F.ss(t,.2,1.1)*(G.calm?0:1);G.pix(1.06+.16*F.ss(t,0,1.2),F.n1(t*32)*9*k,F.n1(t*28+5)*9*k);G.fill('#000',F.ss(t,1.08,1.2))};
// ---- a sötét Föld: a legmélyebb fúrásunk apró karcolás. Méretarányos: a 62 m-es toronytól a teljes gömbig nagyítunk ki, a fúrás végig 12,262 km ----
// a két futásiidő-tábla egyszer, a film betöltésekor készül el (~50 kB)
let TP=null,WM=null;const WN=240;A.warm=()=>{if(!TP){TP=Y.times(0);WM=W.WYRM.mask(WN)}};
// a sárkány fényereje (0–1) a Föld közepétől dx, dy távolságra (r: egy képpont a Föld sugarához mérve): négy minta átlaga
const wyrm=(dx,dy,r)=>{let s=0;for(let j=0;j<4;j++){const X=((dx+(j&1?r:-r)*.5+1)*.5*WN)|0,V=((dy+(j&2?r:-r)*.5+1)*.5*WN)|0;if(X>=0&&V>=0&&X<WN&&V<WN)s+=WM[V*WN+X]}return s/1020};
A.earth=(t,d)=>{const u=P.u,w=P.w,H=P.h,cx=P.cx,e=F.ss(t,.35,1.75),EA=D.EARTH,K=EA.R/EA.TOWER*62/76,R0=Math.min(76*u,H*.385),R=R0*Math.pow(K,1-e),top=F.lerp(H*.52,P.cy-R0,F.ss(t,.35,1.9)),cy=top+R,z=Math.pow(K,-e),T=P.T,M=P.M;P.pal(0,L.ink,0);P.pal(1,L.fire,0);P.pal(3,L.night,0);
 P.gr(0,H,6,F.lerp(96,10,F.ss(t,.3,1)),3);for(let k=0;k<110;k++){const q=.6+.4*e;P.pt(cx+(h(k)-.5)*w*1.6*q,P.cy+(h(k+50)-.5)*H*1.5*q,90+150*h(k+9)*(.75+.25*Math.sin(t*3+k)),3)}
 // hullámok: a front alakja a P-hullám mért sebességeiből (core/film/phys.js); az első a határokat, a második a folyékony külső magban Gro'Mort rajzolja ki
 A.warm();const glow=1-.85*F.ss(t,2.85,3.3),TD=Y.at(TP,1,Math.PI)/2,x0=Math.max(0,Math.floor(cx-R-3*u)),x1=Math.min(w-1,Math.ceil(cx+R+3*u)),y0=Math.max(0,Math.floor(cy-R-3*u)),y1=Math.min(H-1,Math.ceil(cy+R+3*u));
 for(let y=y0;y<=y1;y++)for(let x=x0,i=y*w+x0;x<=x1;x++,i++){const dx=x-cx,dy=y-cy,r=Math.sqrt(dx*dx+dy*dy),q=r/R;if(r>R+2.4*u)continue;if(r>R){T[i]=Math.max(T[i],120*(1-(r-R)/(2.4*u)));M[i]=3;continue}const de=(R-r)/u;if(de<1.5){T[i]=dx<0||e<.8?170:112;M[i]=3;continue}
  let v=20-13*q+P.G[i]*.05;if(e<1&&de<60)v+=Math.max(0,34-de*.8)*(1-e)+((((x*2+y)&7)===0)?6*(1-e):0);
  if(e>.7){const an=Math.acos(F.cl((dx*.555-dy*.832)/Math.max(r,1e-6),-1,1)),f0=Y.at(TP,q,an)/TD;for(let k=0;k<3;k++){const f=f0,c=(t-(k===2?2.7:k===1?1.72:1.6))*(k===1?2.7:2.5),g=c-f,lm=k===1?9:1.3;if(g<0||g>lm)continue;if(g<.035)v+=170*Math.max(0,1.25-f*.5);else{const b=k===1?glow*(1-.3*F.cl(g/1.6,0,1)):1-(g-.035)/(lm-.035);let s=0;
     if(k===0)s=(Math.abs(q-.546)<.018?1:0)+(Math.abs(q-.192)<.02?1:0)+(q<.546?.2:0)+(q<.192?.3:0);
     else if(k===1)s=wyrm(dx/R,dy/R,1/R);
     else{const ey=Math.abs(dy/R)<.3*Math.pow(Math.max(0,1-Math.pow(dx/R/.62,2)),.8);s=ey?(q<.26?(Math.abs(dx/R)<.035+.02*(1-q)&&q<.24?.1:1):.45):0}
     v+=s*(k===0?70:k===1?290:215)*b*Math.sqrt(b)}}}
  T[i]=v;M[i]=v>70&&e>.7?1:0}
 // a sárkány szeme felizzik, majd a mag nagy szeme veszi át a fényt
 const wk=F.ss(t,2.4,2.5)*(1-F.ss(t,2.95,3.2))*(.88+.12*Math.sin(t*31));if(wk>0){const X=cx+W.WYRM.EX*R,V=cy+W.WYRM.EY*R;const X2=cx+W.WYRM.EX2*R;P.rad((X+X2)/2,V,20*u,14*u,80*wk);if(wk>.45){P.dsc(X,V,1.5*u,1.2*u,255,1);P.dsc(X2,V,1.5*u,1.2*u,255,1)}}
 // fúrótorony és a karcolás
 if(z*62>.7){const s=62*u*z,b=top+1*u;P.limb(cx-.2*s,b,Math.max(.5,1.1*u*z),cx-.03*s,b-s,Math.max(.5,.9*u*z),10,3,0);P.limb(cx+.2*s,b,Math.max(.5,1.1*u*z),cx+.03*s,b-s,Math.max(.5,.9*u*z),10,3,0);for(let k=0;k<5;k++){const a=k/5,c=(k+1)/5;P.limb(cx-(.2-.17*a)*s,b-a*s,.6*u*z,cx+(.2-.17*c)*s,b-c*s,.6*u*z,10,3,0);P.limb(cx+(.2-.17*a)*s,b-a*s,.6*u*z,cx-(.2-.17*c)*s,b-c*s,.6*u*z,10,3,0)}P.dsc(cx,b-s,Math.max(1,2.2*u*z),Math.max(1,2.2*u*z),250,1);P.rad(cx,b-s*.5,34*u*z,44*u*z,60);P.bx(cx-.34*s,b-.12*s,cx-.2*s,b,12,3);P.bx(cx-.31*s,b-.08*s,cx-.27*s,b-.04*s,220,1)}
 P.limb(cx,top,Math.max(.5,1.2*u*z),cx,top+R*EA.HOLE/EA.R,Math.max(.5,1*u*z),240,1,0);P.dsc(cx,top,(1.4+.5*Math.sin(t*9))*u,(1.4+.5*Math.sin(t*9))*u,235,1);P.rad(cx,top,8*u,8*u,60);
 G.pix(1+.42*F.ss(t,1.9,2.9)-.42*F.ss(t,2.95,3.35),0,0);G.fill('#000',Math.max(1-F.ss(t,0,.25),F.ss(t,3.4,3.6)))};
A.blank=t=>{const x=G.x,L1=.55+.45*F.ss(t,.1,1.3)*(1-.08*Math.max(0,F.n1(t*13)));G.view(C.blank,t,1.2*F.hit(t,0,.4),0);G.im('ws',0,-372);A.scar();G.sp('br',0,0);G.sp('hl',36,226);
 // a huzat átfordítja a képes lapot, utána még egyet: mögöttük már nincs semmi
 K.shade(BX-8,BY+30,1,0);if(K.begin(BX,BY)){const a=F.ss(t,.28,1.02),b=F.ss(t,.6,1.3);K.left(1,'l');K.right(1,'r');if(a>.5){K.leaf(a,1,'earth','earthB');if(b>0)K.leaf(b,1,'r','l')}else{if(b>0)K.leaf(b,1,'r','l');K.leaf(a,1,'earth','earthB')}K.end();
  // por hull a lapokra, és ott marad
  x.fillStyle='#7d6246';for(let k=0;k<130;k++){const q=k*3.3,T0=1.1+h(q)*1.25,p=F.seg(t,T0-.6,T0),r=.35+.6*h(q+3);if(p<=0)continue;const u=-70+146*h(q+1),v=3+80*h(q+2);x.globalAlpha=(p<1?.55:.42)*(.5+.5*h(q+4));x.fillRect(K.X(u,v)+(1-p)*F.n1(q+t)*5,K.Y(u,v,7)-(1-p)*62,r,r)}x.globalAlpha=1}
 // a kitépett utolsó lap csonkja a gerincnél: rongyos szél, alatta árnyék
 const st=F.ss(t,1.1,1.35);if(st>0){for(let j=0;j<2;j++){x.globalAlpha=st*(j?1:.4);x.fillStyle=j?'#e8d8b2':'#2a1a0e';x.beginPath();x.moveTo(K.X(1,2),K.Y(1,2,7));for(let i=0;i<=26;i++){const v=2+i*3.2,u=(j?0:2.2)+7+5*h(i+40)+5*Math.sin(i*.5)*Math.sin(i*.23);x.lineTo(K.X(u,v),K.Y(u,v,j?9.5:7.2))}x.lineTo(K.X(1,85),K.Y(1,85,7));x.closePath();x.fill();if(j){x.strokeStyle='#8a6c44';x.lineWidth=.7;x.stroke()}}x.globalAlpha=1}
 // a kéz végigsimít az üres lapon
 const m=F.out3(F.seg(t,1.35,2.1));if(m>0){const X=F.lerp(520,404,m)+2.4*Math.sin(t*3),Y=F.lerp(596,526,m)+1.2*Math.sin(t*4);x.fillStyle='#000';G.al(.22*m);x.beginPath();x.ellipse(X+7,Y+4.5,11,3.4,.5,0,7);x.fill();x.globalAlpha=1;x.save();x.translate(X,Y);x.scale(.215,.2);G.sp('h2',-503,-288);x.restore()}
 for(let k=0;k<7;k++)G.puff(k%2,250+300*h(k),470+110*h(k+4),26+24*h(k+2),F.seg(t,-.3+h(k)*.4,1.2+h(k+1)*.8),.5);
 G.dust(30,250,360,560,600,t+4,1.2,.7,11);G.glow(1,404,530,150,90,.16*L1);G.fill('#05060a',(1-L1)*1.2);G.fill('#000',1-F.ss(t,0,.25))};
})(window);
