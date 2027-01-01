/* Drill Up – v6.08 Dioráma felszín: térbeli talajsáv. A felszín vonala (a makett vágott pereme) mögött a terep hátrafelé fut:
   ferde (kabinet) vetítés, a mélység rövidítve (OBL), a hátsó sor lassabban görög (parallaxis) és a távolban párásabb.
   Rajta: fű, fűcsomók, virágok, kövek, bokrok, tócsák, földút keréknyomokkal; a bázis előtt betonplacc hátrafelé összetartó
   dilatációs hézagokkal és olajfoltokkal. A perem világos élt kap. A fák (index.html) különböző mélységben állnak (HSLAB.dep).
   A színek napszakonként (16 fokozat) egyszer készülnek; képkockánként nincs foglalás. Paraméterek: data/theme.js (THEMEDATA.HSLAB). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2dslab');
const D=()=>W.THEMEDATA&&W.THEMEDATA.HSLAB;
const hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const hx=(c,i)=>parseInt(c.slice(1+i*2,3+i*2),16);
const h2=v=>{v=Math.round(cl(v,0,255));return(v<16?'0':'')+v.toString(16)};
function mix(a,b,u){let o='#';for(let i=0;i<3;i++)o+=h2(hx(a,i)+(hx(b,i)-hx(a,i))*u);return o}
// színek napszak-fokozatonként (egyszer): sávok (hátul párás -> elöl telített), és a részletek színei
const KEYS=['ROADC','RUT','PAD','PADF','JNT','TUFT','TUFT2','STONE','STONEH','PUD','OIL','BUSH','LIP'];
const PAL=[];
function pal(b){if(PAL[b])return PAL[b];const t=D(),u=b/15,o={band:[]},far=mix(t.FAR[0],t.FAR[1],u),near=mix(t.NEAR[0],t.NEAR[1],u);
 for(let i=0;i<t.BANDS;i++)o.band.push(mix(far,near,i/(t.BANDS-1)));for(const k of KEYS)o[k]=mix(t[k][0],t[k][1],u);o.roof=[];o.side=[];o.seam=[];for(const q of t.BLD){o.roof.push(mix(q[0],q[1],u));o.side.push(mix(q[2],q[3],u));o.seam.push(mix(mix(q[0],q[1],u),'#000000',.3))}return PAL[b]=o}
// vetítés: m méter, u mélység (0 hátul, 1 elöl) -> képernyő x (a hátsó sor lassabban görög)
function sxF(m,u,cx,rx,K,fb){return cx+(m-rx)*K*(fb+(1-fb)*u)}
/* v8.22: a festett rét (render/scene.js SCN 'mead') a napszak árnyalatával: a 16 fokozat közül a mostani, egyetlen vásznon; nappal maga a kép */
let MC=null,MB=-1,MI=null;
function mead(b){const Q=W.SCN;if(!Q||!Q.ok('mead'))return null;const im=Q.I.mead;if(b>=15)return im;if(MC&&MB===b&&MI===im)return MC;if(typeof document==='undefined')return im;if(!MC)MC=document.createElement('canvas');MC.width=im.width;MC.height=im.height;const g=MC.getContext('2d');if(!g)return im;
 g.drawImage(im,0,0);g.globalCompositeOperation='multiply';g.fillStyle=mix(D().MEADOW.NIGHT,'#ffffff',b/15);g.fillRect(0,0,MC.width,MC.height);g.globalCompositeOperation='destination-in';g.drawImage(im,0,0);g.globalCompositeOperation='source-over';MB=b;MI=im;return MC}
// a kép egy vízszintes sávja (sy, sh képpont) az y, dh helyre, a világhoz rögzítve, f: a sor görgése és mérete
function band(x,im,sy,sh,y,dh,w,cx,rx,K,f){const tw=D().MEADOW.W_M*K*f;if(!(tw>8)||!(dh>0))return 0;let X=cx-rx*K*f;X-=Math.ceil(X/tw)*tw;let n=0;for(;X<w&&n<64;X+=tw,n++)x.drawImage(im,0,sy,im.width,sh,X,y,tw+.5,dh);return n}
const S={err:'',n:0,band,mead,D:0,top:0,on:false,bk:15,
 // a fák mélysége (0 = elöl, 1 = hátul) a fa sorszámából; a hívó ennyivel feljebb és kisebbre rajzolja
 dep(k){const t=D();if(!t)return 0;return t.TREE_D[0]+(t.TREE_D[1]-t.TREE_D[0])*hs(+k*3.7+11)},
 // épület mélysége: a homlokzat (m0..m1 méter, h magas) mögé hátrafelé dm méter mély test – a tetőlap és a képernyő közepe felé néző oldalfal.
 // A homlokzatot a hívó utána rajzolja rá. Csak akkor rajzol, ha a talajsáv látszik (Dioráma, felszín). k: épületfajta (HSLAB.BLD)
 bld(x,V,m0,m1,h,dm,k,z0){const t=D();if(!S.on||!t||!V)return;const K=V.K,cx=V.cx,rx=V.rx,Ys=V.Ys;if(!(K>0)||!Number.isFinite(K)||!Number.isFinite(m0)||!Number.isFinite(m1)||!(m1>m0)||!(h>0)||!(dm>0))return;
  const C=PAL[S.bk]||pal(S.bk),fb=1-t.PAR,ub=Math.max(0,1-dm/t.DEPTH_M),yd=!!(W.SYARD&&SYARD.A>=1),f1=yd?YRDC.f(dm):fb+(1-fb)*ub,i=(k|0)%t.BLD.length,/* v8.28: az udvaron ugyanaz a távlat */
   X0=cx+(m0-rx)*K,X1=cx+(m1-rx)*K,Ya=Ys-(z0>0&&z0<h?z0:0)*K,Yt=Ys-h*K,B0=cx+(m0-rx)*K*f1,B1=cx+(m1-rx)*K*f1,Bt=yd?Ys-YRDC.z(dm)*K-(Ys-Yt)*f1:Yt-(1-ub)*S.D,Bb=yd?Ys-YRDC.z(dm)*K-(Ys-Ya)*f1:Ya-(1-ub)*S.D;if(Math.max(X1,B1)<-20||Math.min(X0,B0)>V.w+20)return;
  // oldalfal: a képernyő közepe felé néző oldal (a hátsó él a közép felé tolódik)
  x.fillStyle=C.side[i];x.beginPath();if((X0+X1)*.5>cx){x.moveTo(X0,Yt);x.lineTo(B0,Bt);x.lineTo(B0,Bb);x.lineTo(X0,Ya)}else{x.moveTo(X1,Yt);x.lineTo(B1,Bt);x.lineTo(B1,Bb);x.lineTo(X1,Ya)}x.closePath();x.fill();
  {const L=(X0+X1)*.5>cx,Fx=L?X0:X1,Bx=L?B0:B1;x.strokeStyle=C.seam[i];x.lineWidth=1;x.beginPath();const nh=Math.max(1,Math.floor(h/t.SEAM));for(let q=1;q<=nh;q++){const z=q/(nh+1);x.moveTo(Fx,Ya-(Ya-Yt)*z);x.lineTo(Bx,Bb-(Bb-Bt)*z)}x.stroke();
   x.fillStyle='rgba(0,0,0,.18)';x.beginPath();x.moveTo(Fx,Yt);x.lineTo(Bx,Bt);x.lineTo(Bx,Bb);x.lineTo(Fx,Ya);x.closePath();x.globalAlpha=.6;x.fill();x.globalAlpha=1}// sorok, árnyalás a mélység felé
  // tetőlap illesztési vonalakkal és világos első éllel
  x.fillStyle=C.roof[i];x.beginPath();x.moveTo(X0,Yt);x.lineTo(X1,Yt);x.lineTo(B1,Bt);x.lineTo(B0,Bt);x.closePath();x.fill();
  x.strokeStyle=C.seam[i];x.lineWidth=1;x.beginPath();const n=Math.max(1,Math.floor((m1-m0)/t.SEAM));for(let q=1;q<n;q++){const m=m0+(m1-m0)*q/n;x.moveTo(cx+(m-rx)*K,Yt);x.lineTo(cx+(m-rx)*K*f1,Bt)}x.stroke();
  x.fillStyle='rgba(255,255,255,.22)';x.fillRect(Math.min(X0,X1),Yt-1,Math.abs(X1-X0),1);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(Math.min(B0,B1),Bt,Math.abs(B1-B0),1)},
 // hátsó oszlop (daruláb): m-nél, dm méterrel hátrébb, w széles, h magas
 post(x,V,m,w,h,dm,k){const t=D();if(!S.on||!t||!V)return;const K=V.K;if(!(K>0)||!Number.isFinite(K)||!Number.isFinite(m)||!(h>0)||!(dm>0))return;const C=PAL[S.bk]||pal(S.bk),fb=1-t.PAR,ub=Math.max(0,1-dm/t.DEPTH_M),f1=fb+(1-fb)*ub,dy=(1-ub)*S.D,
  X=V.cx+(m-V.rx)*K*f1,Y=V.Ys-dy;x.fillStyle=C.side[(k|0)%t.BLD.length];x.fillRect(X-w*K*.5,Y-h*K,w*K,h*K);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(X-w*K*.5,Y-h*K,Math.max(1,w*K*.25),h*K)},
 // v6.08 finomítás: a vágott fal rétegei lépcsős párkányként – hullámos, világhoz rögzített perem, világos felső él, alatta árnyék és kiálló tömbök
 cut(x,LY,SY,Ys,w,h,rx,cx,K){const t=D();if(!t||!LY||typeof SY!=='function'||!(K>0)||!Number.isFinite(K)||!Number.isFinite(rx)||!Number.isFinite(Ys))return;const A=t.LEDGE[0],A2=t.LEDGE[1],SH=t.LEDGE[2],TF=SH*.45,ox=rx*K-cx;
  for(let i=0;i<LY.length;i++){const yb=SY(LY[i][2]);if(!Number.isFinite(yb)||yb<Ys+6||yb>h+SH)continue;
   // párkány teteje (világos lap)
   x.fillStyle='rgba(255,232,190,.13)';x.globalAlpha=t.LEDGE_A[0]/.13;x.beginPath();x.moveTo(-8,yb-TF);for(let px=-8;px<=w+8;px+=8){const q=px+ox;x.lineTo(px,yb+A*Math.sin(q*.03+i)+A2*Math.sin(q*.07+i*2))}x.lineTo(w+8,yb-TF);x.closePath();x.fill();
   // árnyék a párkány alatt
   x.globalAlpha=t.LEDGE_A[1]/.42;x.fillStyle='rgba(0,0,0,.42)';x.beginPath();x.moveTo(-8,yb+SH);for(let px=-8;px<=w+8;px+=8){const q=px+ox;x.lineTo(px,yb+A*Math.sin(q*.03+i)+A2*Math.sin(q*.07+i*2))}x.lineTo(w+8,yb+SH);x.closePath();x.fill();
   x.fillStyle='rgba(0,0,0,.2)';x.fillRect(0,yb+SH,w,SH*.7);x.fillStyle='rgba(0,0,0,.09)';x.fillRect(0,yb+SH*1.7,w,SH*.8);
   // világos homlokél
   x.globalAlpha=t.LEDGE_A[2]/.42;x.strokeStyle='rgba(255,236,200,.42)';x.lineWidth=2;x.beginPath();for(let px=-8;px<=w+8;px+=8){const q=px+ox,y=yb-1+A*Math.sin(q*.03+i)+A2*Math.sin(q*.07+i*2);if(px>-8)x.lineTo(px,y);else x.moveTo(px,y)}x.stroke();x.globalAlpha=1}},/* v8.22: az áttetsző téglalapok megszűntek, a párkány éle halvány */
 // a perem: vastag, áthajló fűszegély, alatta mély árnyék a vágott falon
 lip(x,Ys,w,rx,cx,K,day){const t=D();if(!t||!(K>0)||!Number.isFinite(K)||!Number.isFinite(Ys)||!Number.isFinite(rx))return;const C=PAL[S.bk]||pal(S.bk),Hl=t.LIP_H,ox=rx*K-cx;
  x.fillStyle='rgba(0,0,0,.55)';x.fillRect(0,Ys,w,Hl*2);x.fillStyle='rgba(0,0,0,.32)';x.fillRect(0,Ys+Hl*2,w,Hl*1.6);x.fillStyle='rgba(0,0,0,.16)';x.fillRect(0,Ys+Hl*3.6,w,Hl*2);x.fillStyle='rgba(0,0,0,.07)';x.fillRect(0,Ys+Hl*5.6,w,Hl*2);
  x.fillStyle=C.TUFT;x.beginPath();x.moveTo(0,Ys-2);for(let px=0;px<=w+4;px+=4){const q=px+ox;x.lineTo(px,Ys+Hl*(.55+.35*Math.sin(q*.21)+.3*hs(Math.floor(q/4))))}x.lineTo(w+4,Ys-2);x.closePath();x.fill();
  x.fillStyle=C.TUFT2;x.fillRect(0,Ys-3,w,2);x.fillStyle='rgba(0,0,0,.25)';for(let px=0;px<=w;px+=9){const q=px+ox,v=hs(Math.floor(q/9)+3);if(v>.55)x.fillRect(px,Ys+Hl*(.8+v),2,Hl*(.6+v))}},
 // éjjel a lámpák fénytócsája a talajsávon (képernyő x, erősség 0..1)
 pool(x,X,a){if(!S.on||W.YBK&&YBK.on/* v8.61: az udvaron nincs régi talajsáv */||!(a>0)||!Number.isFinite(X))return;const y=S.top+S.D*.8,r=S.D*1.1;x.globalCompositeOperation='lighter';x.globalAlpha=.18*Math.min(1,a);x.fillStyle='#ffc070';x.beginPath();x.ellipse(X,y,r*1.6,r*.45,0,0,6.2832);x.fill();x.globalAlpha=.14*Math.min(1,a);x.beginPath();x.ellipse(X,y,r*.8,r*.22,0,0,6.2832);x.fill();x.globalAlpha=1;x.globalCompositeOperation='source-over'},
  /* v8.22: festett rét soronként, hátulról előre, benne a földút; a bázison foltos beton halvány hézagokkal */
 paint(x,im,Ys,w,rx,cx,K,Dp,top,C){const t=D(),M=t.MEADOW,fb=1-t.PAR,B0=t.BASE[0],B1=t.BASE[1],dy=Dp/M.ROWS,q=dy/M.STEP;let n=0;
  const xa=sxF(B0,0,cx,rx,K,fb),xb=sxF(B1,0,cx,rx,K,fb),xc=sxF(B1,1,cx,rx,K,fb),xd=sxF(B0,1,cx,rx,K,fb),pad=xc>-50&&Math.min(xa,xd)<w+50,all=pad&&Math.max(xa,xd)<=0&&Math.min(xb,xc)>=w;
  if(!all)for(let i=0;i<M.ROWS;i++)n+=band(x,im,i*M.CELL+M.TOP,M.SOLID+M.STEP-M.TOP,top+dy*i-(M.SOLID-M.TOP)*q,dy+(M.SOLID-M.TOP)*q+(i<M.ROWS-1?1:0),w,cx,rx,K,fb+(1-fb)*(i+.5)/M.ROWS);
  if(pad){x.save();x.beginPath();x.moveTo(xa,top);x.lineTo(xb,top);x.lineTo(xc,Ys);x.lineTo(xd,Ys);x.closePath();x.clip();const h=M.PAD_H/M.PAD_N,d=Dp/M.PAD_N;for(let i=0;i<M.PAD_N;i++)n+=band(x,im,M.PAD_Y+i*h,h,top+d*i,d+(i<M.PAD_N-1?1:0),w,cx,rx,K,fb+(1-fb)*(i+.5)/M.PAD_N);x.restore();
   x.strokeStyle=C.JNT;x.lineWidth=1;x.globalAlpha=M.JNT_A;x.beginPath();const j0=Math.ceil(Math.max(B0,rx-(cx+60)/(K*fb))/t.JOINT)*t.JOINT,j1=Math.min(B1,rx+(w-cx+60)/(K*fb));for(let m=j0;m<=j1;m+=t.JOINT){x.moveTo(sxF(m,0,cx,rx,K,fb),top);x.lineTo(sxF(m,1,cx,rx,K,fb),Ys)}
   for(let k=1;k<4;k++){const u=k/4,yy=top+Dp*u;x.moveTo(Math.max(0,sxF(B0,u,cx,rx,K,fb)),yy);x.lineTo(Math.min(w,sxF(B1,u,cx,rx,K,fb)),yy)}x.stroke();x.globalAlpha=1;
   x.fillStyle='rgba(0,0,0,.2)';x.fillRect(Math.max(0,xa),top,Math.min(w,xb)-Math.max(0,xa),Dp*.08)}
  S.n=n},
 // a sáv képpont-magassága (a rajzolás után érvényes; 0, ha nem látszik)
 draw(x,Ys,w,h,rx,cx,K,day,ts){const t=D();S.on=false;S.D=0;if(!t||!(K>0)||!Number.isFinite(K)||!Number.isFinite(Ys)||!Number.isFinite(rx))return;
  const Dp=cl(t.DEPTH_M*t.OBL*K,t.DMIN,t.DMAX),top=Ys-Dp;if(Ys<-4||top>h)return;S.D=Dp;S.top=top;S.on=true;
  S.bk=Math.round(cl(Number.isFinite(day)?day:1,0,1)*15);const C=pal(S.bk),N=t.BANDS;
  if(W.SYARD&&SYARD.A>=1)return;/* v8.28: a bázison a homokos udvar takarja (render/yard.js) */const im=mead(S.bk);if(im){S.paint(x,im,Ys,w,rx,cx,K,Dp,top,C);return}/* amíg a kép nincs meg: a régi, sávos talaj */
  for(let i=0;i<N;i++){const y0=top+Dp*i/N;x.fillStyle=C.band[i];x.fillRect(0,Math.floor(y0),w,Math.ceil(Dp/N)+1)}
  x.fillStyle='rgba(0,0,0,.22)';x.fillRect(0,top,w,Dp*.1);x.fillStyle='rgba(0,0,0,.1)';x.fillRect(0,top+Dp*.1,w,Dp*.1);// árnyék a távoli erdősáv tövében
  const fb=1-t.PAR,B0=t.BASE[0],B1=t.BASE[1];
  // vetítés: m méter, u mélység (0 hátul, 1 elöl) -> képernyő x (a hátsó sor lassabban görög)
  // földút keréknyomokkal (a bázison kívül), majd a betonplacc
  {const r0=t.ROAD[0],r1=t.ROAD[1],ya=top+Dp*r0,yb=top+Dp*r1;x.fillStyle=C.ROADC;x.fillRect(0,ya,w,yb-ya);x.fillStyle=C.RUT;for(let k=0;k<2;k++){const yy=ya+(yb-ya)*(.28+k*.42);x.fillRect(0,yy,w,Math.max(1,Dp*.03))}}
  {const xa=sxF(B0,0,cx,rx,K,fb),xb=sxF(B1,0,cx,rx,K,fb),xc=sxF(B1,1,cx,rx,K,fb),xd=sxF(B0,1,cx,rx,K,fb);if(xc>-50&&xa<w+50){x.fillStyle=C.PAD;x.beginPath();x.moveTo(xa,top);x.lineTo(xb,top);x.lineTo(xc,Ys);x.lineTo(xd,Ys);x.closePath();x.fill();
   x.fillStyle=C.PADF;x.beginPath();x.moveTo(sxF(B0,.55,cx,rx,K,fb),top+Dp*.55);x.lineTo(sxF(B1,.55,cx,rx,K,fb),top+Dp*.55);x.lineTo(xc,Ys);x.lineTo(xd,Ys);x.closePath();x.fill();
   x.strokeStyle=C.JNT;x.lineWidth=1;x.beginPath();const j0=Math.ceil(Math.max(B0,rx-(cx+60)/(K*fb))/t.JOINT)*t.JOINT,j1=Math.min(B1,rx+(w-cx+60)/(K*fb));for(let m=j0;m<=j1;m+=t.JOINT){x.moveTo(sxF(m,0,cx,rx,K,fb),top);x.lineTo(sxF(m,1,cx,rx,K,fb),Ys)}
   for(let q=1;q<4;q++){const u=q/4,yy=top+Dp*u;x.moveTo(Math.max(0,sxF(B0,u,cx,rx,K,fb)),yy);x.lineTo(Math.min(w,sxF(B1,u,cx,rx,K,fb)),yy)}x.stroke()}}
  // részletek soronként, világhoz rögzített rácson (determinisztikus)
  const R=t.ROWS,g=t.CELL;for(let r=0;r<R;r++){const u=(r+.5)/R,f=fb+(1-fb)*u,y=top+Dp*u,sc=.55+.45*u,ma=rx-(cx+20)/(K*f),mb=rx+(w-cx+20)/(K*f),road=u>t.ROAD[0]&&u<t.ROAD[1];
   for(let k=Math.floor(ma/g);k<=mb/g;k++){const m=k*g+hs(k*1.7+r*31)*g,v=hs(k*7.1+r*131),X=cx+(m-rx)*K*f,Y=y+(hs(k*3.3+r*17)-.5)*Dp/R,pad=m>B0&&m<B1,q=Math.max(1,K*.26*sc);
    if(pad){if(v>.93){x.fillStyle=C.OIL;x.globalAlpha=.55;x.beginPath();x.ellipse(X,Y,q*3.2,q*1.1,0,0,6.2832);x.fill();x.globalAlpha=1}else if(v<.06){x.fillStyle=C.STONE;x.fillRect(X,Y,q,q*.7)}continue}
    if(road){if(v>.9){x.fillStyle=C.PUD;x.globalAlpha=.8;x.beginPath();x.ellipse(X,Y,q*4,q*1.2,0,0,6.2832);x.fill();x.globalAlpha=1}else if(v<.35){x.fillStyle=v<.12?C.STONEH:C.STONE;x.fillRect(X,Y,q*(.6+v*2),q*.6)}continue}
    if(v<.42){x.fillStyle=v<.2?C.TUFT:C.TUFT2;x.fillRect(X,Y-q*1.6,q*.5,q*1.6);x.fillRect(X+q*.6,Y-q*2.2,q*.5,q*2.2);x.fillRect(X+q*1.2,Y-q*1.3,q*.5,q*1.3)}
    else if(v<.5){x.fillStyle=C.STONE;x.fillRect(X,Y-q*.7,q*1.6,q*.9);x.fillStyle=C.STONEH;x.fillRect(X,Y-q*.7,q*1.1,q*.35)}
    else if(v<.57){x.fillStyle=t.FLOW[(k+r)&3];x.fillRect(X,Y-q,q*.7,q*.7)}
    else if(v>.965){const bR=q*2.6;x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.ellipse(X+bR*.3,Y,bR*1.2,bR*.35,0,0,6.2832);x.fill();x.fillStyle=C.BUSH;x.beginPath();x.arc(X,Y-bR*.6,bR,0,6.2832);x.arc(X+bR*.9,Y-bR*.4,bR*.7,0,6.2832);x.fill();x.fillStyle=C.TUFT2;x.fillRect(X-bR*.4,Y-bR*1.3,q,q)}}}
  // a vágott perem világos éle
  x.fillStyle=C.LIP;x.globalAlpha=.55;x.fillRect(0,Ys-1,w,1);x.globalAlpha=1}
};
W.HSLAB=S;
})(typeof window!=='undefined'?window:globalThis);
