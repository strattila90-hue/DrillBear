/* DrillBear™ – a zárófilm eleje (v7.42, v8.00): a gép eléri az izzó magot, a kőzet rászorul és megreped; utána a nagy szem elalszik.
   A középpontnál csak ez indul (FILM.MID), a túloldali feltörés után a teljes film. Ütemterv: FILM.FIN (data/filmfin.js); a vége: act_read.js, credits.js. */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,C=D.CAM,N=D.FIN,A=W.FSC,P=W.PIX,h=F.h,HH=P.HH,PI2=Math.PI*2;
const EYE=[0x040305,0x24100a,0x5e2a0c,0xa45f12,0xe09a24,0xffcb56,0xffe99a,0xfffbe6],ROC=[0x040305,0x0f0b0c,0x201715,0x382a22,0x58443a,0x86705a,0xbda57c,0xf6e2b0];
// ---- a játék gépe a képpontos kép fölött: (X,V) a közepe a képpontos képen, a: dőlés, sz: a hossza ott, z: a kép nagyítása ----
const mach=(X,V,a,sz,z,al)=>{const x=G.x,q=z*G.w/P.w;x.save();G.scr();x.translate(G.w/2+(X-P.w/2)*q,G.h/2+(V-P.h/2)*q);x.rotate(a);const s=sz*q/529;x.scale(s,s);x.translate(-393,-215);G.al(al);G.sp('d7',0,0);x.globalAlpha=1;G.glow(0,398,264,60,60,.6*al);G.glow(1,350,383,60,60,.6*al);G.glow(1,446,383,60,60,.6*al);x.restore()};
// ---- a belső mag előtt: tömör, izzó kőzet zárul a gépre, a hatalmas nyomástól reped; számok: N.CORE ----
let RK=null,rw=0,rh=0;
// a kőzetfal képe egyszer készül el: a játék belső mag anyaga, csak a mag felől kap fényt
const rock=(z,cx,cy)=>{const w=G.w,H=G.h,o=40,k=G.dp;rw=w;rh=H;RK=document.createElement('canvas');RK.width=(w+2*o)*k;RK.height=(H+2*o)*k;const q=RK.getContext('2d'),i=G.I[N.CORE.TEX],s=N.CORE.TILE*z;q.scale(k,k);q.translate(o,o);q.fillStyle='#8a5a30';q.fillRect(-o,-o,w+2*o,H+2*o);if(i)for(let Y=cy-s*Math.ceil((cy+o)/s);Y<H+o;Y+=s)for(let X=cx-s*Math.ceil((cx+o)/s);X<w+o;X+=s)q.drawImage(i,X,Y,s+.6,s+.6);
 q.globalCompositeOperation='multiply';const g=q.createRadialGradient(cx,cy,20*z,cx,cy,Math.max(w,H)*.62);for(const c of N.CORE.HEAT)g.addColorStop(c[0],c[1]);q.fillStyle=g;q.fillRect(-o,-o,w+2*o,H+2*o)};
// elvékonyodó, törött vonalú repedés: sötét hasadék, benne izzás; b: még elágazik
const CN=13,CX=[new Float32Array(CN+1),new Float32Array(CN+1)],CY=[new Float32Array(CN+1),new Float32Array(CN+1)];
const crack=(x0,y0,a,L,w,e,p,b)=>{const x=G.x,X=CX[b],Y=CY[b];X[0]=x0;Y[0]=y0;let m=1;for(let k=1;k<=CN*p;k++,m++){const c=a+(h(e+k)-.5)*(k&1?2.1:-1.7)*(.6+h(e+k+9)),l=L/CN*(.5+h(e+k+4));X[k]=X[k-1]+Math.cos(c)*l;Y[k]=Y[k-1]+Math.sin(c)*l}if(m<2)return;
 for(let q=0;q<2;q++){const W0=w*(q?.42:1);x.beginPath();for(let k=0;k<m;k++)x.lineTo(X[k],Y[k]-W0*(1-k/(m-1))*(.6+.8*h(e+k+20)));for(let k=m-1;k>=0;k--)x.lineTo(X[k],Y[k]+W0*(1-k/(m-1))*(.6+.8*h(e+k+31)));x.closePath();x.fillStyle=q?'#ff9a38':'#1d0a04';x.fill()}
 G.glow(1,x0,y0,w*9,w*9,.35);if(b)for(let k=3;k<m&&k<10;k+=3)crack(X[k],Y[k],a+(h(e+k+50)>.5?.9:-.9),L*.34,w*.5,e+k*5,Math.min(1,p*1.2),0)};
// a járat fala: szabálytalan lapok; sq: mennyire zárult rá a gépre; sd: oldal
const wall=(Y,sd,cx,ty,z,sq)=>{const u=(Y-ty)/(26*z),c=Math.floor(u),a=(h(c*3+sd*7+90)-.35),b=(h(c*3+3+sd*7+90)-.35);return cx+sd*(F.lerp(N.CORE.GAP[0],N.CORE.GAP[1],sq)*z+(a+(b-a)*(u-c))*12*z*(.5+.5*(1-sq)))};
const shaft=(cx,ty,z,sq)=>{const x=G.x,e=ty-46*z;x.beginPath();x.moveTo(wall(-20,-1,cx,ty,z,sq),-20);for(let Y=-20;Y<e;Y+=6*z)x.lineTo(wall(Y,-1,cx,ty,z,sq),Y);x.lineTo(cx,ty+4*z);for(let Y=e;Y>-20;Y-=6*z)x.lineTo(wall(Y,1,cx,ty,z,sq),Y);x.closePath()};
A.core=t=>{const x=G.x,w=G.w,H=G.h,Q=N.CORE,z=Math.min(w,H)/390,cx=w/2,cy=H*.6,sq=F.ss(t,Q.SQ[0],Q.SQ[1]),sh=G.calm?0:(1+4*F.ss(t,1,Q.SQ[1]))*z,k=G.dp,ox=F.n1(t*31)*sh,oy=F.n1(t*37+9)*sh,ty=F.lerp(H*.2,cy-52*z,F.out3(F.seg(t,0,2.6))),rx=1+.03*sq;
 if(!RK||rw!==w||rh!==H)rock(z,cx,cy);x.setTransform(k,0,0,k,ox*k,oy*k);x.save();x.translate(cx,cy);x.scale(rx,rx);x.translate(-cx,-cy);x.drawImage(RK,-40,-40,w+80,H+80);x.restore();
 shaft(cx,ty,z,sq);x.fillStyle='#120704';x.fill();x.save();x.clip();G.glow(2,cx,ty,120*z,260*z,.55);x.restore();shaft(cx,ty,z,sq);x.lineWidth=7*z;x.strokeStyle='#160904';x.stroke();x.lineWidth=1.4*z;x.strokeStyle='#ff9a40';G.al(.55);x.stroke();x.globalAlpha=1;
 // feszültségi repedések a gép testétől kifelé
 for(let q=0;q<10;q++){const sd=q&1?1:-1,Y=ty-(44+38*(q>>1)+12*h(q))*z,p=F.seg(t,.8+.16*q,1.3+.16*q);if(p>0)crack(wall(Y,sd,cx,ty,z,sq),Y,(sd>0?0:Math.PI)+(h(q+3)-.5)*1.3,(90+130*h(q+5))*z,(2.4+2.6*h(q+6))*z,q*11,p,1)}
 // a mag fénye alulról
 const pu=1+.12*F.ss(t,3,4.6)+.04*Math.sin(t*2.6);G.glow(2,cx,cy+36*z,250*z*pu,210*z*pu,.55);G.glow(1,cx,cy+36*z,150*z*pu,120*z*pu,.75);G.glow(0,cx,cy+36*z,86*z*pu,64*z*pu,.95);G.glow(4,cx,cy+36*z,46*z*pu,34*z*pu,.9);
 // a gép: a fejénél és a test mentén, ahol a fal hozzáér, szikrázik
 x.save();x.translate(cx+(G.calm?0:F.n1(t*43)*1.2*z),ty);x.scale(Q.K*z,Q.K*z);x.translate(-398,-480);G.sp('d7',0,0);G.glow(1,398,470,120,120,.8);G.glow(0,398,480,50,44,1);G.glow(0,350,383,40,40,.8);G.glow(0,446,383,40,40,.8);G.glow(0,398,264,30,30,.6);G.spark(50,398,476,t+3,460,-200,-2.9,-.24,3,31);
 for(let q=0;q<6;q++){const X=398+(q&1?70:-70),Y=20+q*62;G.glow(1,X,Y,34,60,.75*sq);if(sq>.15)G.spark(12,X,Y,t+q,260,500,q&1?-2.6:-.5,q&1?-1.4:-1.7,2.4,q*17)}x.restore();
 // a falról lepattanó lapok
 x.strokeStyle='#160904';x.lineWidth=1.4*z;for(let q=0;q<26;q++){const T=.5+.5*h(q),u=t+h(q+2),c=Math.floor(u/T),p=u-c*T,e=q*3+c*7,sd=h(e)>.5?1:-1,X=wall(ty-240*z*h(e+1),sd,cx,ty,z,sq)-sd*4*z,V=ty-250*h(e+1)*z+260*z*p*p,r=(1.4+4.4*h(e+3))*z,o=e+p*5;x.fillStyle=h(e+4)>.5?'#b8702e':'#5a2a10';x.beginPath();for(let n=0;n<6;n++){const a=n*1.047+.7*h(e+n+9),b=r*(.45+.75*h(e+n)),q=Math.cos(a)*b*1.5,g=Math.sin(a)*b*.8;x.lineTo(X+q*Math.cos(o)-g*Math.sin(o),V+q*Math.sin(o)+g*Math.cos(o))}x.closePath();G.al(F.ss(t,.8,1.6)*(1-F.ss(V,ty+6*z,ty+44*z)));x.fill();x.stroke()}x.globalAlpha=1;
 G.scr();G.fill('#ffe2a8',Math.max(1-F.ss(t,.1,1),.8*F.ss(t,4.35,4.8)))};
// ---- a nagy szem pupillája barátságosan kitágul, aztán lassan lehunyja; a pupillában nem látszik alak (tulajdonosi döntés) ----
let IR=null,iw=0,ih=0;const iris=(R,cx,cy,u)=>{const w=P.w,H=P.h;if(IR&&iw===w&&ih===H)return IR;iw=w;ih=H;IR=new Float32Array(w*H);for(let y=0,i=0;y<H;y++)for(let x=0;x<w;x++,i++){const ex=(x-cx)/u,ey=(y-cy)/u,e=Math.sqrt(ex*ex+ey*ey)*u/R,an=Math.atan2(ey,ex),
  // szivárványhártya: finom sugaras rostok, belül gallér, a széle felé sötét gyűrű; kívül a szemfehérje sima, a gyűrű mellett árnyékos
  fb=F.n1(Math.cos(an)*9+3)*F.n1(Math.sin(an)*9+8)*.5+F.n1(an*31+e*2)*.32*F.ss(3.1416-Math.abs(an),0,.25)+F.n1(an*13+40)*.5*F.ss(3.1416-Math.abs(an),0,.5),v=182+92*fb*(.3+.7*e)-46*e*e+18*Math.exp(-Math.pow((e-.52)/.07,2)),o=74-26*F.cl(e-1,0,2),q=F.ss(e,.9,1.05);IR[i]=(v+(o-v)*q)*(1-.5*Math.exp(-Math.pow((e-.985)/.05,2)))}return IR};
G.fr.push(()=>{IR=RK=null});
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
 G.fill('#ffe2a8',.8*(1-F.ss(t,0,.3)));G.fill('#000',F.ss(t,4.75,5.3));};
})(window);
