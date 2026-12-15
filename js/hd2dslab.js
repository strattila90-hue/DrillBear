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
// színek napszak-fokozatonként (egyszer): sávok (hátul párás → elöl telített), és a részletek színei
const KEYS=['ROADC','RUT','PAD','PADF','JNT','TUFT','TUFT2','STONE','STONEH','PUD','OIL','BUSH','LIP'];
const PAL=[];
function pal(b){if(PAL[b])return PAL[b];const t=D(),u=b/15,o={band:[]},far=mix(t.FAR[0],t.FAR[1],u),near=mix(t.NEAR[0],t.NEAR[1],u);
 for(let i=0;i<t.BANDS;i++)o.band.push(mix(far,near,i/(t.BANDS-1)));for(const k of KEYS)o[k]=mix(t[k][0],t[k][1],u);o.roof=[];o.side=[];o.seam=[];for(const q of t.BLD){o.roof.push(mix(q[0],q[1],u));o.side.push(mix(q[2],q[3],u));o.seam.push(mix(mix(q[0],q[1],u),'#000000',.3))}return PAL[b]=o}
// vetítés: m méter, u mélység (0 hátul, 1 elöl) → képernyő x (a hátsó sor lassabban görög)
function sxF(m,u,cx,rx,K,fb){return cx+(m-rx)*K*(fb+(1-fb)*u)}
const S={err:'',D:0,top:0,on:false,bk:15,
 // a fák mélysége (0 = elöl, 1 = hátul) a fa sorszámából; a hívó ennyivel feljebb és kisebbre rajzolja
 dep(k){const t=D();if(!t)return 0;return t.TREE_D[0]+(t.TREE_D[1]-t.TREE_D[0])*hs(+k*3.7+11)},
 // épület mélysége: a homlokzat (m0..m1 méter, h magas) mögé hátrafelé dm méter mély test – a tetőlap és a képernyő közepe felé néző oldalfal.
 // A homlokzatot a hívó utána rajzolja rá. Csak akkor rajzol, ha a talajsáv látszik (Dioráma, felszín). k: épületfajta (HSLAB.BLD)
 bld(x,V,m0,m1,h,dm,k,z0){const t=D();if(!S.on||!t||!V)return;const K=V.K,cx=V.cx,rx=V.rx,Ys=V.Ys;if(!(K>0)||!Number.isFinite(K)||!Number.isFinite(m0)||!Number.isFinite(m1)||!(m1>m0)||!(h>0)||!(dm>0))return;
  const C=PAL[S.bk]||pal(S.bk),fb=1-t.PAR,ub=Math.max(0,1-dm/t.DEPTH_M),f1=fb+(1-fb)*ub,dy=(1-ub)*S.D,i=(k|0)%t.BLD.length,
   X0=cx+(m0-rx)*K,X1=cx+(m1-rx)*K,Ya=Ys-(z0>0&&z0<h?z0:0)*K,Yt=Ys-h*K,B0=cx+(m0-rx)*K*f1,B1=cx+(m1-rx)*K*f1,Bt=Yt-dy,Bb=Ya-dy;if(Math.max(X1,B1)<-20||Math.min(X0,B0)>V.w+20)return;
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
 // a sáv képpont-magassága (a rajzolás után érvényes; 0, ha nem látszik)
 draw(x,Ys,w,h,rx,cx,K,day,ts){const t=D();S.on=false;S.D=0;if(!t||!(K>0)||!Number.isFinite(K)||!Number.isFinite(Ys)||!Number.isFinite(rx))return;
  const Dp=cl(t.DEPTH_M*t.OBL*K,t.DMIN,t.DMAX),top=Ys-Dp;if(Ys<-4||top>h)return;S.D=Dp;S.top=top;S.on=true;
  S.bk=Math.round(cl(Number.isFinite(day)?day:1,0,1)*15);const C=pal(S.bk),N=t.BANDS;
  for(let i=0;i<N;i++){const y0=top+Dp*i/N;x.fillStyle=C.band[i];x.fillRect(0,Math.floor(y0),w,Math.ceil(Dp/N)+1)}
  x.fillStyle='rgba(0,0,0,.22)';x.fillRect(0,top,w,Dp*.1);x.fillStyle='rgba(0,0,0,.1)';x.fillRect(0,top+Dp*.1,w,Dp*.1);// árnyék a távoli erdősáv tövében
  const fb=1-t.PAR,B0=t.BASE[0],B1=t.BASE[1];
  // vetítés: m méter, u mélység (0 hátul, 1 elöl) → képernyő x (a hátsó sor lassabban görög)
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
