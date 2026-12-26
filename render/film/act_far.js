/* DrillBear™ – a zárófilm új jelenetei (v7.83): menekülés a mag elől (chase), emelkedés a rétegeken át (climb), a várakozó rét (meadow),
   a feltörés (burst) és az ünnep (cheer). Számok, helyek: data/filmfin.js. */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,N=D.FIN,C=N.CAM,A=W.FSC,h=F.h,PI2=Math.PI*2,Y=W.FPH;
const beat=(t,T)=>{let m=0;for(let i=0;i<T.length;i++)m=Math.max(m,F.hit(t,T[i],.3)*(i&1?.6:1));return m};
const HB=[1.2,1.48,2.4,2.68,3.3,3.58,4.2,4.48];
// fordított járat: a gép orral fölfelé, alatta (a képen lent) a láva; v: a láva magassága 0–1
const shaft=(t,ty,z,sc,v,bh)=>{const x=G.x,w=G.w,H=G.h,k=G.dp,cx=w/2,hw=70*z,sh=G.calm?0:3.2*z,ox=F.n1(t*31)*sh,oy=F.n1(t*37+9)*sh,wl=(q,s)=>cx+s*(hw+F.fb((q+sc)/z*.05+s*20)*9*z);
 x.setTransform(-k,0,0,-k,(w+ox)*k,(H+oy)*k);G.strata(ty,z,sc,0);if(bh){bh(t,z);x.setTransform(-k,0,0,-k,(w+ox)*k,(H+oy)*k)}
 x.fillStyle='#0d0907';x.beginPath();x.moveTo(wl(-20,-1),-20);for(let q=-20;q<ty-96*z;q+=7*z)x.lineTo(wl(q,-1),q);x.lineTo(cx,ty+3*z);for(let q=ty-96*z;q>-20;q-=7*z)x.lineTo(wl(q,1),q);x.closePath();x.fill();
 // láva a járatban, a gép nyomában
 if(v>0){const Q=v*(ty-430*z);x.save();x.clip();x.fillStyle='#c8380c';x.beginPath();x.moveTo(-30,-30);for(let X=cx-hw*1.4;X<=cx+hw*1.4;X+=6*z)x.lineTo(X,Q+F.fb(X/z*.05+t*2.3)*26*z);x.lineTo(w+30,-30);x.fill();x.fillStyle='#ffb040';for(let q=0;q<26;q++){const p=(t*(.6+.5*h(q))+h(q+3))%1,s=(3+9*h(q+5))*z;G.al((1-p)*.9);x.fillRect(cx+(h(q+1)-.5)*hw*2,Q-20*z+p*150*z*h(q+2),s,s*.7)}x.restore();x.globalAlpha=1;G.glow(2,cx,Q,230*z,190*z,.8);G.glow(1,cx,Q,120*z,110*z,.7)}
 x.strokeStyle='#ff7a2a';x.lineWidth=2.4*z;G.al(.5);x.beginPath();x.moveTo(wl(ty-150*z,-1),ty-150*z);x.lineTo(wl(ty-96*z,-1),ty-96*z);x.lineTo(cx,ty+3*z);x.lineTo(wl(ty-96*z,1),ty-96*z);x.lineTo(wl(ty-150*z,1),ty-150*z);x.stroke();x.globalAlpha=1;
 const s=.86*z;x.save();x.translate(cx+F.n1(t*43)*1.4*z,ty);x.scale(s,s);x.translate(-398,-480);G.rig(0,0,t);G.glow(1,398,462,96,112,.7);G.glow(0,398,480,44,40,1);G.glow(1,350,383,30,30,.8);G.glow(1,446,383,30,30,.8);G.glow(0,398,264,26,26,.6);G.spark(60,398,476,t+3,420,-260,-2.9,-.24,2.6,31);x.restore();
 for(let q=0;q<14;q++){const p=(t*1.6+q/14)%1;G.puff(q&1,cx+(h(q)-.5)*80*z,ty-470*z-p*300*z,(18+20*h(q+2))*z,p,.35)}
 // lehulló kövek (a fordított képen fölfelé gyorsulnak)
 for(let q=0;q<28;q++){const T=.5+.4*h(q),u=t+h(q+2),cc=Math.floor(u/T),p=u-cc*T,e=q*3+cc*7,r=(3+9*h(e+3))*z;if(p<.12)continue;x.fillStyle=h(e+4)>.5?'#1d1410':'#5c4433';x.fillRect(cx+(h(e)-.5)*90*z+(h(e+1)-.5)*620*z*p,ty-20*z-160*z*p-900*z*p*p,r*1.3,r)}};
// a kőzet mögött, a gép alatt: sötét szikla, benne a szarvas fej sziluettje és a két szem; a végén lecsukódik
const behind=(t,z)=>{const u=t-1.8,x=G.x,w=G.w,H=G.h,wide=w>H,hb=beat(t,HB),ex=F.win(u,.15,.6,2,2.6),rise=F.ss(u,0,1.5)-1.1*F.ss(u,1.9,3),k=(wide?1.06:.96)*z,V=H*(wide?.98:1)-(wide?40:90)*z*rise;G.scr();x.globalCompositeOperation='multiply';x.fillStyle='#4a241c';G.al(.86);x.fillRect(0,0,w,H);G.nor();if(ex<=0)return;
 G.glow(2,w/2,V+40*z,w*.7,270*z,.55*ex);G.gromorHead(w/2,V+3*Math.sin(t*9)*z,k,.02*Math.sin(t*2),0,ex,0,t,.7*ex);G.glow(1,w/2,V,w*.42,140*z,.16*ex*(1+hb))};
// a mag sötétjében újra dobban valami; két szem nyílik; a gép orral fölfelé menekül, nyomában a láva; aztán a szemek lassan lecsukódnak
A.chase=(t,d)=>{const x=G.x,w=G.w,H=G.h,z=Math.min(w,H)/390,hb=beat(t,HB);
 if(t<1.8){const q=F.in3(F.seg(t,.35,1.75)),X=F.lerp(500,700,q),V=F.lerp(280,-420,q);G.view(D.CAM.coil,1.2+t*.5,3*F.hit(t,1.2,.5),0);x.save();x.translate(450,440);x.rotate(.16*F.ss(t,.2,1.8));x.translate(-450,-440);G.im('gc',0,0);G.gromorHead(408,580-4*hb,.58,.02,0,F.ss(t,1.22,1.5),0,t);x.restore();
  G.glow(1,450,440,420,420,.2*hb);x.fillStyle='#040305';G.al(.88-.5*Math.min(1,hb));x.fillRect(-900,-900,2700,2700);x.globalAlpha=1;
  const e=F.ss(t,1.22,1.5);if(e>0){G.glow(1,318,520,60,40,.5*e);G.glow(0,318,520,20,11,.7*e)}
  x.strokeStyle='#ffd9a0';x.lineWidth=1.4;for(let k=0;k<9;k++){G.al(.6*F.ss(t,.35,.7)*(1-k/9));x.beginPath();x.moveTo(X-k*5*q,V+k*14*q);x.lineTo(X-k*5*q-5*q,V+k*14*q+14*q);x.stroke()}x.globalAlpha=1;G.glow(0,X,V,20,20,.95);G.glow(1,X,V,66,66,.3);x.fillStyle='#fff6da';x.fillRect(X-1.5,V-1.5,3,3);G.dust(34,40,60,860,860,t+6,2,.5,23,'#ffb45a');G.fill('#000',Math.max(1-F.ss(t,0,.4),F.ss(t,1.72,1.8)));return}
 const u=t-1.8,ty=H*(H>w?.6:.72)+F.n1(t*3)*4;shaft(t,ty,z,9e3*z-(u*620+u*u*150)*z,.28+.5*F.ss(u,.1,1.5)-.34*F.ss(u,1.9,2.8),behind);
 G.scr();x.globalCompositeOperation='lighter';G.al(.35+.25*hb);x.drawImage(G.gl[2],-w*.35,H*.62,w*1.7,H*.9);G.nor();G.fill('#fff1cf',G.calm?0:.2*F.hit(u,0,.08));G.fill('#000',F.ss(t,4.3,4.75))};
// emelkedés: a rétegek fordított sorrendben maradnak el, a mélység izzása lent marad, fentről hűvös fény szűrődik
A.climb=(t,d)=>{const x=G.x,w=G.w,H=G.h,z=Math.min(w,H)/390,ty=H*(H>w?.62:.74)+F.n1(t*3)*4,up=F.ss(t,1.8,3.6),n=D.ROCK.length*560*z;shaft(t,ty,z,F.lerp(n*.98,60*z,F.seg(t,0,3.6)*.55+.45*F.sm(F.seg(t,0,3.6))),0);G.scr();
 x.globalCompositeOperation='lighter';G.al(.6*(1-up));x.drawImage(G.gl[2],-w*.35,H*.5,w*1.7,H*1.1);G.al(.5*up);x.drawImage(G.gl[3],-w*.4,-H*.5,w*1.8,H*.9);x.fillStyle='#ffd9a0';for(let q=0;q<26;q++){const V=(h(q)*H*1.6+t*(1700+1400*h(q+3))*z)%(H*1.6)-H*.3,X=h(q+5)*w;if(Math.abs(X-w/2)<70*z)continue;G.al(.15);x.fillRect(X,V,1.6*z,(70+120*h(q+7))*z)}G.nor();
 G.fill('#fff1cf',Math.max(G.calm?0:.24*F.hit(t,0,.08),0));G.fill('#000',F.ss(t,3.35,3.58))};
// ---- a rét: a festett kép fölött csillagos ég, alatta sötét föld; a szélek a kép szélső soraiból nyúlnak tovább ----
const field=(t,jp)=>{const x=G.x,i=G.I.fm;if(!i)return;const w=i.width,H=i.height;x.imageSmoothingEnabled=true;x.fillStyle='#03050a';x.fillRect(-200,-900,1900,910);x.drawImage(i,0,0,w,3,-80,-260,w+160,262);x.fillStyle='#03050a';for(let k=0;k<13;k++){G.al(.16);x.fillRect(-200,-300,1900,14+k*20)}x.globalAlpha=1;x.fillStyle='#070503';x.fillRect(-200,H-2,1900,600);x.drawImage(i,-0,0);x.drawImage(i,0,0,4,H,-80,0,82,H);x.drawImage(i,w-4,0,4,H,w-2,0,82,H);
 for(let k=0;k<90;k++){G.al((.25+.6*h(k))*(.7+.3*Math.sin(t*2+k)));x.fillStyle=k%5?'#dfe6f2':'#ffd9a0';const q=k%7?2:3;x.fillRect(-60+1540*h(k+3),-740+820*h(k+5),q,q)}x.globalAlpha=1;
 // a két oldalsó tömeg oszloponként ugrál
 if(jp>0)for(const m of N.MOB){const c=m[2]/m[4];for(let k=0;k<m[4];k++){const v=-Math.abs(Math.sin(t*(5.4+1.8*h(k+m[0]))+k*1.7))*5*jp;x.drawImage(i,m[0]+k*c,m[1],c,m[3],m[0]+k*c,m[1]+v,c,m[3])}}
 // füzér izzói
 for(let k=0;k<9;k++)G.glow(1,60+k*122,k<4?232-26*k:150+Math.min(100,(k-4)*34),46,34,.1+.05*Math.sin(t*3+k))};
// a háttal álló nézők; jp: ugrálás, w: integetés
const front=(t,jp,wv)=>{const x=G.x;for(let k=0;k<16;k++){const n=P[k],f=4.6+1.6*h(k+9);G.sp(n,wv*2.4*Math.sin(t*3+k),-Math.abs(Math.sin(t*f+k*1.3))*(16*jp+3*wv))}for(let k=0;k<N.NEAR.length;k++){const m=N.NEAR[k],a=N.AT[m[0]],i=G.I.fg;if(!i)return;const v=-Math.abs(Math.sin(t*(4.4+h(k+30))+k*2.1))*(22*jp+4*wv),W0=a[3]*m[3],H0=a[4]*m[3];x.drawImage(i,a[1],a[2],a[3],a[4],m[1]+wv*3*Math.sin(t*2.6+k),m[2]+v,W0,H0);x.fillStyle='#070503';x.fillRect(m[1]-10,m[2]+H0-14,W0+20,60)}};
const P=[];for(let k=0;k<16;k++)P.push('p'+k);
A.meadow=(t,d)=>{const x=G.x,q=F.ss(t,1.2,1.35),wv=1-q,tr=q*(1.2+4*F.ss(t,1.3,2.4));G.view(C.meadow,t,tr*1.4,0);field(t,.35*wv);front(t,0,wv);
 // remeg a föld: por száll, felpúposodik a közepe
 if(t>1.2){for(let k=0;k<22;k++){const p=((t-1.2)*(.8+.5*h(k))+h(k+2))%1;if((t-1.2)<p*.7)continue;G.puff(1,N.PIT[0]+(h(k+4)-.5)*420,N.PIT[1]+20*(h(k+6)-.5)-60*p,16+20*h(k+1),p,.4*q)}crack(t-1.2,.4)}
 G.fill('#000',1-F.ss(t,0,.35))};
// repedések a földben, izzó fénnyel
const crack=(u,a)=>{const x=G.x,X=N.PIT[0],V=N.PIT[1];if(u<=0)return;x.save();x.translate(X,V);x.scale(1,.34);for(let k=0;k<9;k++){const an=k*.698+.3*h(k),L=(90+150*h(k+4))*F.cl(u*.9,0,1);for(let p=0;p<2;p++){x.strokeStyle=p?'#ff8a30':'#0a0605';x.lineWidth=p?3:12;G.al(p?a:1);x.beginPath();x.moveTo(0,0);for(let j=1;j<=5;j++){const r=L*j/5,b=an+(h(k*7+j)-.5)*.5;x.lineTo(Math.cos(b)*r,Math.sin(b)*r)}x.stroke()}}x.restore();x.globalAlpha=1;G.glow(1,X,V,210,70,.5*a)};
// a gép a földből: a pályája a saját tengelye mentén fut, a gödör pereme előtt csak a föld fölötti része látszik
const mach=(t,out)=>{const x=G.x,e=F.out3(out),dx=N.FROM[0]*(1-e),dy=N.FROM[1]*(1-e),ro=-.16*F.win(out,.05,.5,.72,.96),X=N.PIT[0]-60;x.save();x.beginPath();x.rect(-200,-900,1900,900+N.EDGE);x.clip();x.translate(X+dx,N.EDGE+dy);x.rotate(ro);x.translate(-X-dx,-N.EDGE-dy);G.sp('mx',dx,dy);
 const hx=905+dx,hy=332+dy,fl=.85+.15*F.n1(t*29);G.glow(1,hx,hy,190,150,.55*fl);G.glow(0,hx,hy,70,60,.8*fl);G.glow(1,680+dx,428+dy,40,40,.5);x.restore()};
const rubble=(t,g)=>{const x=G.x;if(g<=0)return;x.fillStyle='#0b0705';G.al(.85*g);x.beginPath();x.ellipse(620,596,300*g,48*g,0,0,7);x.fill();x.globalAlpha=1;G.rt('mr',567,612,0,.35+.65*g,g);for(let k=0;k<5;k++)G.sp(M5[k],0,(1-g)*40)};
const M5=['ms0','ms1','ms2','ms3','ms4'];
// kövek a feltöréskor: ferde hajítás valódi nehézségi gyorsulással
const stones=u=>{if(u<=0||u>4)return;const x=G.x,m=N.PPM;for(let k=0;k<N.STONES*3;k++){const T=u-.25*h(k+40);if(T<0)continue;const X=N.PIT[0]+(h(k)-.4)*150+(h(k+1)-.45)*2*N.VX*m*T,V=N.PIT[1]-(N.VY[0]+(N.VY[1]-N.VY[0])*h(k+2))*m*T+Y.fall(T)*m;if(V>640+60*h(k+3))continue;if(k<N.STONES){const n=M5[k%5],a=N.AT[n],s=.35+.6*h(k+5);G.rt(n,a[5]+a[3]/2,a[6]+a[4]/2,T*(h(k+6)-.5)*9,s,s,X-a[5]-a[3]/2,V-a[6]-a[4]/2)}else{const s=3+8*h(k+7);x.fillStyle=h(k+8)>.5?'#2a1a10':'#6b4527';x.fillRect(X,V,s*1.3,s)}}};
A.burst=(t,d)=>{const u=t-N.OUT,g=F.ss(u,0,.3),out=F.seg(u,0,N.LAND-N.OUT+.35),sh=G.calm?0:5*(1-F.ss(t,.4,.6))+17*F.hit(u,0,.5)+10*F.hit(t,N.LAND,.35);G.view(C.burst,t,sh,0);field(t,.9*F.ss(t,2.5,3.2));if(u<.2){crack(1.2+t,.7);for(let k=0;k<20;k++){const p=(t*(1.4+h(k))+h(k+2))%1;G.puff(1,N.PIT[0]+(h(k+4)-.5)*340,N.PIT[1]+16*(h(k+6)-.5)-90*p,20+26*h(k+1),p,.5)}}rubble(t,g);if(u>0){mach(t,out);G.rt('mr',567,612,0,.35+.65*g,g)}
 stones(u);
 // gőz és por
 if(u>0)for(let k=0;k<54;k++){const p=(u-.5*h(k))/(1.6+1.4*h(k+1));G.puff(k%3?1:0,N.PIT[0]+(h(k+2)-.45)*(160+560*p),N.PIT[1]+10-(60+300*h(k+3))*p,40+70*h(k+4),p,.62)}
 if(u>1.2)steam(t);front(t,F.ss(t,2.4,3),0);confetti(t-2.4);G.fill('#fff1cf',G.calm?.12*F.hit(u,0,.3):.55*F.hit(u,0,.14))};
const steam=t=>{for(let k=0;k<9;k++){const p=(t*.4+k/9)%1;G.puff(0,390-60*p+20*F.n1(k+t),400-190*p,14+22*p+8*h(k),p,.5)}};
const confetti=(t,n)=>{if(t<=0)return;const x=G.x;for(let k=0;k<130;k++){const v=60+70*h(k),T=t+h(k+9)*3,V=-620+(T*v*2+h(k+2)*1500)%1500;if(V>-620+v*2*t+200&&t<6&&V>760)continue;x.fillStyle=N.CONF[k%5];const s=4+4*h(k+4),c=Math.abs(Math.cos(t*(3+4*h(k+5))+k));G.al(.95*F.ss(t,0,.8));x.fillRect(-60+1540*h(k+3)+26*Math.sin(t*1.3+k),V,s,s*(.25+.75*c))}x.globalAlpha=1};A.confetti=confetti;
// tűzijáték: gyűrűkben szétfutó, lassulva hulló szemek
const fire=t=>{const x=G.x;for(const f of N.FIRE){const u=t-f[0];if(u<-.5||u>1.9)continue;if(u<0){const q=(u+.5)*2;x.fillStyle='#ffe9b8';G.al(.9);x.fillRect(f[1]-1.5,F.lerp(300,f[2],F.out3(q)),3,12);continue}const e=F.out3(F.seg(u,0,1.1)),a=1-F.ss(u,.7,1.9);G.glow(1,f[1],f[2],f[3]*1.5,f[3]*1.5,.5*a*(G.calm?.5:1));x.fillStyle=N.FCOL[f[4]];for(let k=0;k<26;k++){const an=k/26*PI2,c=Math.cos(an),s=Math.sin(an);for(let j=2;j<9;j++){const r=f[3]*e*j/8;G.al(a*(.25+.75*j/8));x.fillRect(f[1]+c*r-1.6,f[2]+s*r-1.6+34*u*u*(j/8),3.4,3.4)}}}x.globalAlpha=1};
A.cheer=(t,d)=>{const x=G.x,o=F.out3(F.seg(t,.25,.9)),b=N.DOOR;G.view(C.cheer,t,0,0);field(t,1);G.x.save();G.x.translate(0,250*F.ss(G.w/G.h,.72,1.45));fire(t);G.x.restore();rubble(t,1);G.sp('mx',0,0);G.glow(1,905,332,150,120,.35+.08*F.n1(t*20));
 // kinyílik a kerek ajtó, meleg fény ömlik ki; a három kezelő kilép
 if(o>0){x.save();x.translate(b[0],b[1]);x.rotate(b[4]);x.fillStyle='#1a0d06';x.beginPath();x.ellipse(0,0,b[2],b[3],0,0,7);x.fill();x.fillStyle='#ffd890';G.al(.95*o);x.beginPath();x.ellipse(0,0,b[2]*o,b[3]*.94,0,0,7);x.fill();x.restore();x.globalAlpha=1;G.glow(1,b[0],b[1],170,150,.55*o);G.glow(0,b[0],b[1]+20,70,70,.45*o)}
 G.sp('mr',0,0);for(let k=0;k<3;k++){const c=N.CREW[k],a=N.AT[c[0]],q=F.ss(t,.7+.28*k,1.15+.28*k),i=G.I.fg;if(q<=0||!i)continue;const s=F.lerp(.5,1,q),X=F.lerp(b[0]-a[3]*s/2,c[1]-a[3]/2,q),V=F.lerp(b[1]-a[4]*s*.5,c[2]-6*Math.abs(Math.sin(t*5+k*2))*F.ss(t,1.8,2.1),q);G.al(F.cl(q*3,0,1));x.drawImage(i,a[1],a[2],a[3],a[4],X,V,a[3]*s,a[4]*s)}x.globalAlpha=1;
 steam(t);front(t,1,0);confetti(t+2.4);G.fill('#000',F.ss(t,3.3,3.58))};
})(window);
