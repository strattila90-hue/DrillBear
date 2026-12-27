/* DrillBear™ – a zárófilm rétje (v7.83): várakozás és földremegés (meadow), feltörés (burst), kiszállás és ünnep (cheer).
   A gép a játék saját modellje (tools/film_fin.py), az ajtó a játék ajtajának képkockáival nyílik. A talaj: ground.js; számok: data/filmfin.js. */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,N=D.FIN,C=N.CAM,A=W.FSC,h=F.h,PI2=Math.PI*2,M=N.MX,Y=W.FPH,E=G.gnd,P0=N.PIT;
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
// ---- a gép: P: [talaj x, y, dőlés, támaszpont a hosszán] ----
const Q=new Float64Array(4),LG=1064,HG=553,END=N.LAND-N.OUT;
const pose=u=>{const q=F.seg(u,0,END*.5),e=1-(1-q)*(1-q),f=F.seg(u,END*.5,END),v=u-END,K=M.C;Q[0]=M.R;Q[1]=N.EDGE;Q[3]=F.lerp(F.lerp(K[0],K[1],e),K[2],f*f);Q[2]=M.A*(1-f*f*f);
 // földet éréskor még egyszer felbillen, aztán előregurul a lánctalpán
 if(v>0){Q[2]=-.075*Math.exp(-3.4*v)*Math.abs(Math.sin(v*7.5));Q[0]+=M.ROLL*F.sm(F.seg(u+N.OUT,N.LAND+.45,N.STOP))}};
const rest=()=>{pose(99)};
const put=(t,dr,hot)=>{const x=G.x,fl=.85+.15*F.n1(t*29);x.save();if(Q[2]<-.12){x.beginPath();x.rect(-300,-1200,2200,1200+N.EDGE);x.ellipse(P0[0],P0[1],N.GR.HOLE*.97,N.GR.HOLE*N.GR.SQ*.9,0,0,Math.PI);x.clip()}x.translate(Q[0],Q[1]);x.rotate(Q[2]);x.scale(M.K,M.K);x.translate(-Q[3]*LG,-HG);G.sp('mx',0,0);if(dr>=0)G.sp(DR[dr],0,0);
 G.glow(1,M.TIP[0]-40,M.TIP[1],210*hot+60,170*hot+50,.6*fl*hot);G.glow(0,M.TIP[0]-14,M.TIP[1],80,64,.9*fl*hot);for(let k=1;k<3;k++){G.glow(0,M.LAMP[0],M.LAMP[k],46,46,.75);G.glow(1,M.LAMP[0]+70,M.LAMP[k],170,70,.32)}G.glow(1,M.HUB[0],M.HUB[1],60,60,.6)};
const DR=[];for(let k=0;k<8;k++)DR.push('md'+k);
const shadow=a=>{const x=G.x;x.fillStyle='#050302';G.al(.6*a);x.beginPath();x.ellipse(Q[0]+(.5-Q[3])*LG*M.K-20,N.EDGE+2,330,17,0,0,7);x.fill();x.globalAlpha=1};
const steam=(t,a)=>{for(let j=0;j<2;j++)for(let k=0;k<8;k++){const p=(t*.42+k/8+j*.06)%1,X=Q[0]+(M.CHIM[j][0]-Q[3]*LG)*M.K,V=N.EDGE+(M.CHIM[j][1]-HG)*M.K;G.puff(0,X-70*p*p+12*F.n1(k*3+t+j*9)*p,V-150*p,8+20*p+6*h(k+j),p,.6*a)}};
const confetti=(t,n)=>{if(t<=0)return;const x=G.x;for(let k=0;k<130;k++){const v=60+70*h(k),T=t+h(k+9)*3,V=-620+(T*v*2+h(k+2)*1500)%1500;if(V>-620+v*2*t+200&&t<6&&V>760)continue;x.fillStyle=N.CONF[k%5];const s=4+4*h(k+4),c=Math.abs(Math.cos(t*(3+4*h(k+5))+k));G.al(.95*F.ss(t,0,.8));x.fillRect(-60+1540*h(k+3)+26*Math.sin(t*1.3+k),V,s,s*(.25+.75*c))}x.globalAlpha=1};A.confetti=confetti;
// tűzijáték: a szemek lassulva szétrepülnek, csóvát húznak, aztán pislákolva lehullanak
const fire=t=>{const x=G.x;for(const f of N.FIRE){const u=t-f[0];if(u<-.5||u>2.1)continue;x.globalCompositeOperation='lighter';if(u<0){const q=(u+.5)*2;for(let j=0;j<12;j++){const r=Math.max(0,q-j*.035);G.al(.9*(1-j/12));x.fillStyle='#ffe0a0';x.fillRect(f[1]+3*Math.sin(r*20)-1.5,F.lerp(300,f[2],F.out3(r)),3,7)}G.nor();continue}
 const a=1-F.ss(u,.9,2.1);G.glow(1,f[1],f[2],f[3]*1.7,f[3]*1.7,(.3+.5*F.hit(u,0,.25))*a*(G.calm?.5:1));x.globalCompositeOperation='lighter';x.lineCap='round';
 for(let k=0;k<84;k++){const e=f[1]+k*3.7,an=h(e)*PI2,v=f[3]*(.35+.75*Math.sqrt(h(e+1))),c=Math.cos(an)*v,s=Math.sin(an)*v;for(let j=0;j<5;j++){const w=u-j*.05;if(w<0)break;const p=1-Math.exp(-3.2*w),y=w-.05<0?0:w-.05,r=1-Math.exp(-3.2*y);x.strokeStyle=j?N.FCOL[f[4]]:'#fff6de';x.lineWidth=j?2.6-.4*j:3;G.al(a*(1-j/5.5)*(u>1?.45+.55*h(e+Math.floor(t*14)):1));x.beginPath();x.moveTo(f[1]+c*p,f[2]+s*p+46*w*w);x.lineTo(f[1]+c*r,f[2]+s*r+46*y*y);x.stroke()}}G.nor()}x.lineCap='butt'};
// a repedés lökésekben halad, ahogy a gép nyomja a földet
const push=t=>150*F.out3(F.seg(t,0,.18))+110*F.out3(F.seg(t,.42,.6))+120*F.out3(F.seg(t,.84,1));
const dirt=(t,a,n)=>{for(let k=0;k<n;k++){const p=(t*(1.1+.8*h(k))+h(k+2))%1,b=h(k+4)*PI2,r=N.GR.OUT*Math.sqrt(h(k+6))*.9;G.puff(1,P0[0]+Math.cos(b)*r,P0[1]+Math.sin(b)*r*N.GR.SQ-8-60*p,13+20*h(k+1),p,a)}
 // pattogó rögök
 const x=G.x;for(let k=0;k<30;k++){const T=.28+.22*h(k+20),u=t+h(k+21),c=Math.floor(u/T),v=u-c*T,s=2+4*h(k+c*7),b=h(k+c*3)*PI2,r=N.GR.OUT*.85*Math.sqrt(h(k+c*5));x.fillStyle=h(k+c)>.5?'#7a4d2a':'#2a170c';G.al(Math.min(1,a*2.4));x.fillRect(P0[0]+Math.cos(b)*r,P0[1]+Math.sin(b)*r*N.GR.SQ-.5*Y.G*N.PPM*v*(T-v)*3-4,s*1.3,s)}x.globalAlpha=1};
A.meadow=(t,d)=>{const q=F.ss(t,1.2,1.35),wv=1-q,u=t-1.2,f=push(u);G.view(C.meadow,t,q*(1+2.4*(F.hit(u,0,.3)+F.hit(u,.42,.3)+1.4*F.hit(u,.84,.4)))*1.4,0);field(t,.35*wv);
 if(u>0){E.cracks(f,.25*F.ss(u,.5,1.2));E.heave(t,f,26*F.ss(u,.1,1.2),.5*F.ss(u,.3,1.2));dirt(u,.38*q,18)}front(t,0,wv);G.fill('#000',1-F.ss(t,0,.35))};
A.burst=(t,d)=>{const u=t-N.OUT,v=t-N.LAND,sh=G.calm?0:4+6*F.ss(t,0,.55)*(u<0?1:0)+18*F.hit(u,0,.5)+15*F.hit(v,0,.4)-4*F.ss(t,2,2.6);G.view(C.burst,t,sh,0);field(t,.9*F.ss(t,2.5,3.2));
 if(u<0){const b=F.lerp(26,92,F.in3(F.seg(t,0,N.OUT)))+6*F.ss(t,0,.3);E.cracks(380+260*F.ss(t,0,.5),.3+.7*F.ss(t,0,.5));E.heave(t,999,b,.55+.45*F.ss(t,0,.5));dirt(t+1.2,.55,26);front(t,0,0);return}
 const hot=1-F.ss(t,2.4,4.6);E.cracks(700,1-F.ss(u,.2,2.4));E.pit(1-.8*F.ss(u,.4,2.6));pose(u);shadow(F.ss(u,END*.7,END));E.slabs(u,0);E.stones(u,0);put(t,-1,.35+.65*hot);
 // izzó szikrák a fejről, föld pereg le a testről
 G.spark(50,M.TIP[0],M.TIP[1],t+3,520,900,-3.1,.6,3*hot+.4,31);const x=G.x;if(u<1.6)for(let k=0;k<44;k++){const T=.35+.4*h(k+70),w=u+h(k+71),c=Math.floor(w/T),y=w-c*T;x.fillStyle=h(k)>.5?'#6d4526':'#24140a';G.al(1-F.ss(u,1,1.6));const s=5+12*h(k+c*3);x.fillRect(1000*h(k+c*5)-y*60,120+300*h(k+c)+900*y*y,s*1.2,s)}x.globalAlpha=1;x.restore();
 E.slabs(u,1);E.stones(u,1);
 // porfelhő: a kitörésé, majd a földet érésé a lánctalpak alól
 for(let k=0;k<80;k++){const p=(u-.45*h(k))/(1.3+1.3*h(k+1)),b=h(k+2)*PI2;G.puff(1,P0[0]+Math.cos(b)*(90+330*p),P0[1]+Math.sin(b)*50*p-(40+280*h(k+3))*p*(1.5-p*.5),26+66*h(k+4)*h(k+8),p,.42)}
 if(v>0){for(let k=0;k<34;k++){const p=(v-.12*h(k))/(.8+.7*h(k+1)),s=k&1?1:-1;G.puff(1,Q[0]+(.5-Q[3])*LG*M.K+s*(150+260*p*(.5+h(k+3))),N.EDGE-6-70*p*h(k+5),22+38*h(k+4),p,.65)}
  const r=F.win(t,N.LAND+.5,N.LAND+.8,N.STOP-.3,N.STOP);if(r>0)for(let k=0;k<14;k++){const p=(t*1.5+k/14)%1;G.puff(1,Q[0]+(h(k)-.35)*620-60*p,N.EDGE-3-26*p,9+13*h(k+2),p,.5*r)}steam(t,F.ss(v,.2,1))}
 front(t,F.ss(t,2.4,3),0);confetti(t-2.4);G.fill('#fff1cf',G.calm?.1*F.hit(u,0,.3):.5*F.hit(u,0,.12))};
// ---- kiszállás ----
const RG=16,GP=RG/N.MS,hang=d=>-86+Math.sqrt(2116-d*d);
const ladder=e=>{if(e<=0)return;const x=G.x,X=M.LAD,a=M.SILL-6,b=F.lerp(a+20,N.EDGE+8,e);for(let k=0;k<2;k++){x.fillStyle=k?'#a06a3a':'#0d0705';const o=k?0:1.6,w=k?2.6:5.8;for(let y=N.EDGE+2;y>a;y-=RG)if(y-(N.EDGE-b)<=b&&y-(1-e)*180>a)x.fillRect(X-13,y-(1-e)*180-o,26,k?2.4:5.6);x.fillRect(X-15-o-(k?0:0),a-8,w,b-a+8);x.fillRect(X+12.4-o,a-8,w,b-a+8)}x.fillStyle='#ffc890';G.al(.6);x.fillRect(X-15,a-8,.9,b-a+8);x.fillRect(X+12.4,a-8,.9,b-a+8);x.globalAlpha=1};
// az ajtónyílás kivágása a rét rendszerében
const door=()=>{const x=G.x,D0=M.DOOR;x.beginPath();x.ellipse(Q[0]+(D0[0]-Q[3]*LG)*M.K,N.EDGE+(D0[1]-HG)*M.K,D0[2]*M.K,D0[3]*M.K,0,0,7)};
const face=(n,mi,X,V,s,sq,dk)=>{const a=N.AT[n],x=G.x,i=G.I[a[0]];if(!i)return;x.save();x.translate(X,V);x.scale((mi?-s:s)*sq,s);x.drawImage(i,a[1],a[2],a[3],a[4],-a[3]/2,-a[4],a[3],a[4]);x.restore()};
const foot=(X,V)=>{const x=G.x;x.fillStyle='#050302';G.al(.5);x.beginPath();x.ellipse(X,V,17,4,0,0,7);x.fill();x.globalAlpha=1};
// kezelő: elölről (f), háttal a létrán (BK); Lina a megérkezése után magasra tartja a kristályt
const FS=.5,crew=(t,c)=>{const X=M.LAD,s0=M.SILL,mi=0,S=N.MS,BK=c[1];if(t<c[2])return;
 if(t<c[3]){/* kilép az ajtóba, körülnéz, megfordul */const e=F.ss(t,c[2],c[2]+.2),q=F.seg(t,c[3]-.16,c[3]),x=G.x;x.save();door();x.clip();G.al(e);if(q<.5)face(c[0],mi,X,s0+1,FS*.52*(.86+.14*e),1-q,0);else G.back(BK,S*.95,X,s0+1,0,q,0,0,0,0,-20,hang(-5),23,hang(5));x.restore();x.globalAlpha=1;return}
 if(t<c[4]){/* létrán le, fokonként */const n0=(N.EDGE-s0)/RG,st=F.seg(t,c[3],c[4])*n0,n=Math.floor(st),f=st-n,od=n&1,r=od?1-F.sm(f):F.sm(f),V=s0+(n+F.sm(f))*RG;G.back(BK,S,X,V,(od?-1:1)*.035*Math.sin(f*3.14),1,0,r,1-r,1,-20,-GP*(4.4+r),23,-GP*(4.4+1-r));return}
 // lelép, megfordul, a helyére kocog, aztán ököllel int a tömegnek
 const q=F.seg(t,c[4],c[7]),w=F.sm(q),U=F.lerp(X,c[5],w),V=F.lerp(N.EDGE,c[6],w)-4*Math.abs(Math.sin(q*9.4))*(q<1?1:0)-(q>=1?5*Math.abs(Math.sin((t-c[7])*6+mi)):0),tw=F.seg(q,0,.22);foot(U,F.lerp(N.EDGE,c[6],w));if(tw<.5)G.back(BK,S,U,V,0,1-tw,0,0,0,0,-20,hang(-5),23,hang(5));else{const g=c[8]?F.ss(t,c[7],c[7]+.35):0;if(g>0){const x=G.x,s=.2*g;x.save();x.translate(U+34*FS*.6,V-240*FS*.6);x.scale(s,s);x.translate(-46,-196);G.sp('cr',0,0);x.restore()}face(c[0],mi,U,V,FS*.6,tw,0);if(g>0){const p=.8+.2*Math.sin(t*5);G.glow(3,U+10,V-92,46*g,54*g,.55*p);G.glow(1,U+10,V-92,90*g,90*g,.22*p)}}if(q<1&&q>.2)for(let k=0;k<3;k++)G.puff(1,U-8-8*k,N.EDGE+8,5+3*k,F.seg(q,.2+.2*k,.6+.2*k),.4)};
A.cheer=(t,d)=>{const x=G.x,op=F.seg(t,N.OPEN[0],N.OPEN[1]),dr=op<=0?-1:Math.min(7,Math.floor((op<.45?op/.45*4:4+(op-.45)/.55*4))),li=F.ss(op,.5,1),b=M.DOOR,le=F.seg(t,N.LADT[0],N.LADT[1]),fa=F.ss(t,2.9,3.6);rest();G.view(C.cheer,t,G.calm?0:2.4*F.hit(t,N.LADT[1],.15),0);field(t,1);x.save();x.translate(0,250*F.ss(G.w/G.h,.72,1.45));fire(t);x.restore();
 E.cracks(700,0);E.pit(.2);shadow(1);E.slabs(99,0);E.stones(99,0);put(t,dr,.22);
 // a nyíló résen meleg fény ömlik ki
 if(li>0){G.glow(1,b[0]+8,b[1]-10,150,150,.42*li);G.glow(0,b[0]+6,b[1]-30,60,60,.4*li)}x.restore();
 if(li>0){G.glow(1,M.LAD,M.SILL+40,150,170,.2*li);G.glow(1,M.LAD+20,N.EDGE+12,190,34,.34*li)}
 // nyomáskiegyenlítés: gőz sziszeg ki a tömítés mentén
 for(let k=0;k<18;k++){const p=(t-.42-.35*h(k))/(.6+.5*h(k+1)),an=h(k+2)*PI2;G.puff(0,M.LAD+Math.cos(an)*(28+44*p),M.SILL-40+Math.sin(an)*(40+22*p)-16*p,8+14*h(k+3),p,.5)}
 ladder(F.out3(le));if(le>=1)for(let k=0;k<5;k++)G.puff(1,M.LAD+(k-2)*12,N.EDGE+6,8,F.seg(t,N.LADT[1],N.LADT[1]+.5),.5);
 crew(t,N.CREW[1]);crew(t,N.CREW[0]);E.slabs(99,1);E.stones(99,1);
 steam(t,1);x.save();x.translate(0,150*(1-fa));front(t,1,0);x.restore();confetti(t+2.4);G.fill('#000',F.ss(t,5.7,5.98))};
})(window);
