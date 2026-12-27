/* DrillBear™ – a zárófilm (v7.42): a Föld közepén súlytalan minden, a nagy szem elalszik, elkészül az utolsó lap, a lámpa kialszik – és a falban még dobban valami.
   A könyvből indul, amikor a gép elérte a középpontot (ui/screens/book.js). Ütemterv: FILM.FIN (data/filmfin.js). */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,C=D.CAM,N=D.FIN,A=W.FSC,P=W.PIX,h=F.h,HH=P.HH,PI2=Math.PI*2;
const GOLD=[0x1a0c06,0x4a2410,0x8a4f1a,0xc98a2c,0xeeb84a,0xffdd86,0xfff1c2,0xfffdf2],EYE=[0x040305,0x24100a,0x5e2a0c,0xa45f12,0xe09a24,0xffcb56,0xffe99a,0xfffbe6],ROC=[0x040305,0x0f0b0c,0x201715,0x382a22,0x58443a,0x86705a,0xbda57c,0xf6e2b0];
// ---- a játék gépe a képpontos kép fölött: (X,V) a közepe a képpontos képen, a: dőlés, sz: a hossza ott, z: a kép nagyítása ----
const mach=(X,V,a,sz,z,al)=>{const x=G.x,q=z*G.w/P.w;x.save();G.scr();x.translate(G.w/2+(X-P.w/2)*q,G.h/2+(V-P.h/2)*q);x.rotate(a);const s=sz*q/529;x.scale(s,s);x.translate(-393,-215);G.al(al);G.sp('d7',0,0);x.globalAlpha=1;G.glow(0,398,264,60,60,.6*al);G.glow(1,350,383,60,60,.6*al);G.glow(1,446,383,60,60,.6*al);x.restore()};
// ---- a belső mag: vaskristály-katedrális, középen a fény ----
let RY=null,RD=null,rw=0,rh=0;const polar=(cx,cy,u)=>{const w=P.w,H=P.h;if(RY&&rw===w&&rh===H)return;rw=w;rh=H;RY=new Float32Array(w*H);RD=new Float32Array(w*H);for(let y=0,i=0;y<H;y++)for(let x=0;x<w;x++,i++){const a=Math.atan2(y-cy,x-cx);RD[i]=Math.hypot(x-cx,y-cy)/u;RY[i]=F.n1(a*9+3)*.6+F.n1(a*23+31)*.4}};
// kristálycsokrok a szélek felől: [irány, tő iránya a középponthoz képest, csúcs távolsága, félszélesség, tónus, hátsó/első]
const CR=[],HU=[-1.57,-.86,-2.3,1.57,.8,2.36,-.2,3.36];for(let i=0;i<8;i++)for(let k=0;k<5;k++){const q=i*5+k,b=k<3;CR.push([HU[i]+(k-2)*.2+(h(q)-.5)*.16,(k-2)*.13+(h(q+50)-.5)*.3,(b?74:116)+(b?52:44)*h(q+20)+(k===1?-12:0),(b?6:12)+(b?8:11)*h(q+7),b?84+34*h(q+9):34+16*h(q+9),b?0:1])}
const FC=[-1,-.3,.46,1],FT=[.6,1.14,.86];
const crystal=(cx,cy,u,c,z,b)=>{const ox=cx+Math.cos(c[0])*c[2]*u*z,oy=cy+Math.sin(c[0])*c[2]*u*z,ax=Math.cos(c[0]+c[1]),ay=Math.sin(c[0]+c[1]),nx=-ay,ny=ax,wd=c[3]*u*z,r1=wd*(1.5+h(c[2])),r2=r1+330*u,pt=(r,o)=>P.L(ox+ax*r+nx*o*wd,oy+ay*r+ny*o*wd);
 for(let p=0;p<2;p++)for(let j=0;j<3;j++){const o=p?0:1.1*u/wd,v=p?c[4]*FT[j]*b:c[4]*.22,A0=FC[j]-(j===0?o:0),A1=FC[j+1]+(j===2?o:0);P.B();pt(r1,A0);pt(r1,A1);pt(r2,A1);pt(r2,A0);P.F(v,0);P.B();pt(r1,A0);pt(r1,A1);pt(-(p?0:1.4*u),.1);P.F(p?v+16:v,0)}};
A.core=t=>{const U0=A.fit(230),u=P.u,w=P.w,H=P.h,cx=P.cx,cy=P.cy+H*.03,z=1+.2*F.ss(t,0,4.8),dn=F.ss(t,3.2,4.7),pu=.94+.06*Math.sin(t*2.6);polar(cx,cy,u);P.fine=1;P.pal(0,GOLD,1);P.pal(1,GOLD,0);
 const T=P.T,M=P.M,n=w*H,k1=60*z;for(let i=0;i<n;i++){const d=RD[i],e=Math.exp(-d/k1);T[i]=34+226*e*pu+RY[i]*70*Math.exp(-d/130)*(1-e);M[i]=d<44?1:0}
 for(const c of CR)if(!c[5])crystal(cx,cy,u,c,z,1);P.rad(cx,cy,170*u,170*u,84);
 // súlytalan törmelék
 for(let k=0;k<18;k++){const a=h(k)*PI2+t*.05*(k&1?1:-1),r=(40+92*h(k+5))*u*(1+.05*Math.sin(t+k)),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*1.2,s=(1+2.4*h(k+8))*u,o=t*(.4+h(k+2))+k;P.B();for(let j=0;j<5;j++)P.L(x+Math.cos(o+j*1.257)*s*(.8+.4*h(k+j)),y+Math.sin(o+j*1.257)*s*(.8+.4*h(k+j+3)));P.F(40,0,90)}
 // a gép leereszkedik, megáll a fúró, elveszti a súlyát
 const e=F.out3(F.seg(t,.35,3.1)),fx=F.ss(t,2.2,3.6),y=F.lerp(-H*.62,-46*u,e)+Math.sin(t*1.5)*2.4*u*fx,X=cx+Math.sin(t*.9)*3*u*fx+4*u*fx;
 for(const c of CR)if(c[5])crystal(cx,cy,u,c,z*1.14,1);P.rad(cx,cy,190*u,190*u,26);
 for(let k=0;k<60;k++){const q=h(k*3),a=h(k)*PI2+t*.03,r=(12+130*Math.sqrt(q))*u;P.pt(cx+Math.cos(a)*r,cy+Math.sin(a)*r*1.4,255,1)}
 // a fény közepén pupilla nyílik
 if(dn>0){const B=58*u,a=96*u;for(let x=0;x<w;x++){const X=(x-cx)/a,q=1-X*X,c=q>0?B*Math.pow(q,.8):0,ox=q>0?0:Math.abs(x-cx)-a;for(let y=0,i=x;y<H;y++,i+=w){const dy=Math.abs(y-cy)-c,o=ox>0?Math.hypot(ox,Math.max(0,dy)):dy;const s=F.cl(o/(1.6*u)+.5,0,1);T[i]*=1-dn*(s*(.62+.24*Math.exp(-Math.max(0,o)/(9*u)))+(1-s)*.3*Math.exp(Math.min(0,o)/(6*u)))}}
  // hasadék pupilla, puha széllel
  const pr=(1+4*dn)*u,ph=42*u*dn,e=1.6*u;for(let y=Math.max(0,(cy-ph)|0);y<Math.min(H,cy+ph);y++){const k=(y-cy)/ph,r=pr*Math.sqrt(Math.max(0,1-k*k));for(let x=Math.max(0,(cx-r-e)|0);x<Math.min(w,cx+r+e+1);x++){const g=F.cl((Math.abs(x-cx)-r)/e+.5,0,1),i=y*w+x;T[i]=14+(T[i]-14)*g}}}
 P.u=U0;G.pix(1.02,0,0);mach(X,cy+y,.34*F.ss(t,2.1,4.8)+.05*Math.sin(t*1.1)*fx,62*u,1.02,1);G.fill('#ffe2a8',1-F.ss(t,.1,1.2))};
// ---- a nagy szem pupillája barátságosan kitágul, aztán lassan lehunyja; a pupillában nem látszik alak (tulajdonosi döntés) ----
let IR=null,iw=0,ih=0;const iris=(R,cx,cy,u)=>{const w=P.w,H=P.h;if(IR&&iw===w&&ih===H)return IR;iw=w;ih=H;IR=new Float32Array(w*H);for(let y=0,i=0;y<H;y++)for(let x=0;x<w;x++,i++){const ex=(x-cx)/u,ey=(y-cy)/u,e=Math.sqrt(ex*ex+ey*ey)*u/R,an=Math.atan2(ey,ex),
  // szivárványhártya: finom sugaras rostok, belül gallér, a széle felé sötét gyűrű; kívül a szemfehérje sima, a gyűrű mellett árnyékos
  fb=F.n1(Math.cos(an)*9+3)*F.n1(Math.sin(an)*9+8)*.5+F.n1(an*31+e*2)*.32*F.ss(3.1416-Math.abs(an),0,.25)+F.n1(an*13+40)*.5*F.ss(3.1416-Math.abs(an),0,.5),v=182+92*fb*(.3+.7*e)-46*e*e+18*Math.exp(-Math.pow((e-.52)/.07,2)),o=74-26*F.cl(e-1,0,2),q=F.ss(e,.9,1.05);IR[i]=(v+(o-v)*q)*(1-.5*Math.exp(-Math.pow((e-.985)/.05,2)))}return IR};
G.fr.push(()=>{IR=RY=RD=PA=PB=PL=WD=null});
A.wake=(t,d)=>{const zz=1.02+.05*F.ss(t,0,5),u=P.u,w=P.w,H=P.h,cx=P.cx,cy=P.cy+H*.03,cl=F.ss(t,2.7,4.25),op=(1-cl)*(1-.94*F.win(t,1.62,1.74,1.78,2)),a=Math.min(w*.74,154*u),B=Math.min(74*u,H*.3),R=Math.min(62*u,H*.27),T=P.T,M=P.M,I=iris(R,cx,cy,u);
 // a pupilla a szemréssel együtt húzódik össze: mindig kerek végű marad, a szemhéj nem vágja szögletesre
 const pw=F.lerp(4.2,23,F.ss(t,.25,1.2))*(.16+.84*F.ss(op,0,.85))*u,ph=Math.min(R*.86,B*op*.8),pe=1.7*u,AU=a/u,hs=F.ss(pw/u,9,17)*F.ss(ph/u,14,26),HX=cx-.37*pw,HY=cy-.46*ph;// a csillanás a pupillán belül marad
 P.fine=1;P.pal(0,ROC,0);P.pal(1,EYE,0);P.all(4,0);
 for(let x=0;x<w;x++){const X=(x-cx)/a,q0=1-X*X,c=q0>0?Math.pow(q0,.8):0,up=(-c*op*.98-(q0>0?(1-op)*.02:0))*B+cy,lo=(c*op*.86+(q0>0?(1-op)*.02:0))*B+cy,ex=(x-cx)/u,ax=Math.abs(ex),ot=ax>AU?ax-AU:0;
  for(let y=0,i=x;y<H;y++,i+=w){if(q0>0&&y>up&&y<lo){let v=I[i];const ky=(y-cy)/Math.max(ph,1),k2=1-ky*ky,pr=k2>0?pw*Math.sqrt(k2):0,g=F.cl((Math.abs(x-cx)-pr)/pe+.5,0,1);
    // a pupilla peremén a hártya izzik, belül mély, meleg sötét
    if(k2>0){v+=34*Math.exp(-Math.max(0,Math.abs(x-cx)-pr)/(9*u));const dk=16+12*F.cl(ky,0,1);v=dk+(v-dk)*g}
    // csillanás: a szemgolyón ül, a szemhéj eltakarja, de nem lapítja össze
    const h1=Math.hypot((x-HX)/(4.4*u),(y-HY)/(5.8*u)),h2=Math.hypot((x-HX-7*u)/(1.7*u),(y-HY-11*u)/(2*u)),hl=hs*Math.max(1-F.ss(h1,.72,1.12),.8*(1-F.ss(h2,.6,1.2)));if(hl>0)v+=(250-v)*hl;
    const g1=(y-up)/u;if(g1<15)v*=.24+.76*F.ss(g1,0,15);const g2=(lo-y)/u;if(g2<7)v*=.45+.55*F.ss(g2,0,7);T[i]=v*(1-.45*cl);M[i]=1;continue}
   // pikkelyes bőr, a szem saját fényében; a szemzugon túl a sorok a sarok köré hajlanak és elsötétednek
   const dy=(y<cy?up-y:y-lo)/u,rr=ot>0?Math.sqrt(dy*dy+ot*ot*.3):dy,rz=rr/6.5,row=Math.floor(rz),k=ex/(9+row*.35)+(row&1)*.5,kf=Math.floor(k),fx=k-kf,fy=rz-row,ar=(1-(fx*2-1)*(fx*2-1))*.92,in1=F.cl((ar-fy)*7+.5,0,1),lt=Math.max(0,1-rr/62)*(q0>0?.35+.65*c:.35*Math.exp(-ot/16));let v=7+(15+24*(1-fy)+(HH[(kf*7+row*13)&1023]-.5)*14)*in1;if(rr<4)v+=20-rr*4;v*=.42+1.5*lt*op+.5*lt*(1-op);v+=(14+50*in1)*lt*op;const wm=F.ss(18*op-rr,-5,5)*(ot>0?Math.exp(-ot/7):1);T[i]=v*(1+.35*wm);M[i]=0;if(op>.02&&wm>.5)M[i]=1}}
 P.rad(cx,cy,w*.95,H*.44,18*op);const se=F.win(t,3.9,4.25,4.4,5.1);if(se>0){for(let x=0;x<w;x++){const q=1-Math.pow((x-cx)/(a*.9),2);if(q>0){const i=(Math.round(cy+Math.sin(x/u*.05)*0)*w+x)|0;T[i]=250*se*q;M[i]=1;T[i+w]=170*se*q;M[i+w]=1}}P.rad(cx,cy,a,26*u,80*se)}
 // a gép súlytalanul lebeg a szem előtt
 const X=cx-Math.min(w*.3,56*u)+Math.sin(t*.8)*3*u,Y=cy-Math.min(H*.3,104*u)+Math.sin(t*1.3)*3*u;P.rad(X,Y-10*u,24*u,24*u,60);
 for(let k=0;k<46;k++){const y=(h(k)*H-t*(5+9*h(k+3))*u+H*3)%H,x=h(k+7)*w+Math.sin(t*.6+k)*3*u;const v=60+150*h(k+1)*(.3+.7*op),i=(y|0)*w+(x|0);if(x>=0&&x<w&&T[i]<v*.6&&!(Math.abs(x-cx)<R&&Math.abs(y-cy)<B*op))P.pt(x,y,v,1)}
 G.pix(zz,0,0);mach(X,Y,.34+.08*Math.sin(t*.9),58*u,zz,.95);
 G.fill('#ffe2a8',.8*(1-F.ss(t,0,.3)));G.fill('#000',F.ss(t,4.75,5.3));if(t>5.25&&!PB)page()};
// ---- az elkészült utolsó lap: a ceruza felteszi az utolsó pontot, és a fény végigfut minden rétegen ----
let PA=null,PB=null,PL=null,WD=null,g0=null;const PW=720,PH=1010,MG=26,NW=300,NH=420;
const cv=(w,H,s)=>{const c=document.createElement('canvas');c.width=w*s;c.height=H*s;const q=c.getContext('2d');q.scale(s,s);return[c,q]};
const page=()=>{const E=W.PAGE;g0=E.geo(50,64,PW-100,PH-104);let c=cv(PW+2*MG,PH+2*MG,1.9);c[1].translate(MG,MG);W.DESK2.book(c[1],W.DESK2.dim(0,0,PW,PH));E.draw(c[1],g0,6371e3);PB=c[0];c=cv(NW,NH,4);c[1].translate(NW/2-g0.cx,NH/2-g0.cy);E.paper(c[1],0,0,PW,PH,3);E.draw(c[1],g0,6371e3);PA=c[0];c=cv(420,560,1);W.DESK2.wood(c[1],420,560);WD=c[0]};
// a bal lap (csak széles képen látszik): az utolsó réteg metszete a keretében
const left=()=>{const c=cv(PW,PH+2*MG,1),q=c[1],L=W.DESK2.dim(0,0,PW,PH),g=PW*.07,ew=PW-2.4*g,eh=ew*.82,id=W.BOOKD.LEG[10];q.translate(PW+MG,MG);W.DESK2.book(q,L);L.land=true;L.e=[g-PW,(PH-eh)/2,ew,eh];W.DESK2.frame(q,L);q.imageSmoothingEnabled=false;q.drawImage(W.BK3.snap(id,W.BOOKD.WIN[id][1]-.3,Math.round(ew),Math.round(eh),112),g-PW,(PH-eh)/2,ew,eh);PL=c[0]};
A.page=t=>{if(!PB)page();const x=G.x,w=G.w,H=G.h,two=w/H>1.3,R=g0.R,core=W.PAGE.RK[9]*R,z0=Math.log(Math.min(w,H*1.1)/(core*2.1)),z1=Math.log(Math.min(w/(PW*(two?2.1:1.07)),H/(PH*1.09))),e=F.sm(F.seg(t,1.05,4.1)),s=Math.exp(z0+(z1-z0)*e)*(1+.03*F.ss(t,0,1.1)),px=g0.cx+((two?0:PW/2)-g0.cx)*e,py=g0.cy+(PH/2-g0.cy)*Math.pow(e,1.4),ro=-.07*(1-F.ss(t,1,4));
 x.drawImage(WD,0,0,w,H);x.save();x.translate(w/2,H/2);x.rotate(ro);x.scale(s,s);x.translate(-px,-py);if(two){if(!PL)left();x.drawImage(PL,-PW-MG,-MG,PW+1,PH+2*MG)}x.drawImage(PB,-MG,-MG,PW+2*MG,PH+2*MG);
 if(s>1.45){x.globalAlpha=F.cl((s-1.45)/.7,0,1);x.drawImage(PA,g0.cx-NW/2,g0.cy-NH/2,NW,NH);x.globalAlpha=1}
 // fényhullám a középpontból a felszínig
 const u=F.seg(t,.72,3.5),rr=(F.out3(u)*.5+u*.5)*1.16*R;if(u>0&&u<1){x.globalCompositeOperation='lighter';x.strokeStyle='#ffd27a';for(let k=0;k<4;k++){x.globalAlpha=[.1,.16,.26,.5][k]*(1-u*.75);x.lineWidth=[74,40,18,5][k];x.beginPath();x.arc(g0.cx,g0.cy,Math.max(.1,rr-k*3),0,PI2);x.stroke()}x.globalCompositeOperation='source-over'}
 const o=F.ss(t,.05,.5),b=F.in3(F.seg(t,.86,1.5));x.globalAlpha=1;if(t>.6){x.fillStyle='#fff7da';x.beginPath();x.arc(g0.cx+2,g0.cy-3,2.6*F.ss(t,.6,.7),0,PI2);x.fill()}W.DESK2.pencil(x,g0.cx+2+(1-o)*70+b*190,g0.cy-3+(1-o)*46+b*120+(t>.56&&t<.7?.8:0),.95);x.restore();
 const X=w/2+(g0.cx-px)*s,Y=H/2+(g0.cy-py)*s,k=F.ss(t,.62,.9)*(1+.1*Math.sin(t*5)),c=Math.max(60,core*s*1.5);G.glow(4,X,Y,c*.5,c*.5,.5*F.hit(t,.62,.35)*(t>.62?1:0));G.glow(1,X,Y,c,c,.4*k);G.glow(0,X,Y,c*.6,c*.6,.4*k);G.dust(26,0,0,w,H,t,1.6,.5,5);G.fill('#000',Math.max(1-F.ss(t,0,.35),F.ss(t,4.5,4.8)))};
// ---- a műhelyben kialszik a lámpa; a fal repedésében még kettőt dobban a mélység ----
const BT=[3,3.24,4.2,4.44];
A.shut=t=>{const x=G.x,L=t<2.1?1-.05*Math.max(0,F.n1(t*21)):t<2.16?.25:t<2.24?.8:t<2.3?.08:0,br=1+.0045*Math.sin(t*2.1);G.view(C.shut,t,0,0);const px=(G.V[1]-398)*.035,py=(G.V[2]-60)*.02;G.im('ws',0,-372);A.scar();G.sp('lamp',0,0);G.sp('br',px*.6,py*.4);
 /* a kristály a sisak mögött áll; lámpafény nélkül is világít */{const X=N.CRW[0]+px*.6,V=N.CRW[1]+py*.4,s=N.CRW[2],p=.75+.25*Math.sin(t*2.6);x.save();x.translate(X,V);x.rotate(.1);x.scale(s,s);x.translate(-46,-206);G.sp('cr',0,0);x.restore();G.glow(3,X,V-100*s,66,76,.5*p);G.glow(1,X,V-100*s,110,100,.14*p)}G.sp('hl',px*.6,py*.4);x.fillStyle='#000';G.al(.34);x.beginPath();x.ellipse(290+px,488,118,13,0,0,7);x.fill();x.globalAlpha=1;
 x.save();x.translate(px,py+506);x.scale(1,br);x.translate(0,-506);G.sp('m1',0,0);A.emblem(L);const ey=A.lids('m1',t,1.2);if(ey)G.sp(ey,0,0);x.restore();G.glow(1,330+px,250,150,120,.3*L);G.glow(0,296+px,190,60,60,.24*L);
 x.save();G.scr();x.fillStyle='#04060c';x.globalAlpha=(1-L)*.95;x.fillRect(0,0,G.w,G.h);x.restore();if(L<1){const X=N.CRW[0]+px*.6,V=N.CRW[1]+py*.4-100*N.CRW[2],p=(1-L)*(.75+.25*Math.sin(t*2.6));x.save();x.translate(X,V+100*N.CRW[2]);x.rotate(.1);x.scale(N.CRW[2],N.CRW[2]);x.translate(-46,-206);G.al(.85*(1-L));G.sp('cr',0,0);x.restore();x.globalAlpha=1;G.glow(3,X,V,24,40,.35*p);G.glow(3,X,V,150,130,.34*p)}G.glow(0,398,-146,70*L+1,46*L+1,.95*L);G.glow(0,398,40,190,330,.13*L);G.dust(46,250,-90,560,440,t,2.1,.6*L,3);
 let p=0;for(let k=0;k<4;k++)p=Math.max(p,F.hit(t,BT[k],k&1?.42:.2)*(k&1?1:.7));if(p>.01){A.ember(p);G.glow(2,440,170,200,330,.34*p);G.glow(1,440,190,90,250,.3*p);G.glow(1,300,190,120,140,.12*p)}G.fill('#000',Math.max(1-F.ss(t,0,.5),F.ss(t,4.85,5.35)))};
})(window);
