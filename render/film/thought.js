/* DrillBear™ – gondolatbuborék a kisfilm álomjelenetében (v7.82): a Föld metszete valódi rétegarányokkal, benne a mag felé fúró géppel. */
(function(W){
'use strict';
const G=W.FSTG,F=W.FTL,E=W.FILM.EARTH,D=W.FILM.THOUGHT,h=F.h,Q=D.PX,N=D.N,R=D.R/Q,PI2=Math.PI*2;
// a felhő pereme: a középponttól mért sugár (képpont) az irány szerint
const rim=a=>{let m=0;for(let k=0;k<D.LOBES;k++){const b=k/D.LOBES*PI2+.2*h(k),X=Math.cos(b)*D.RX/Q,Y=Math.sin(b)*D.RY/Q,r=(D.LR+7*h(k+9))/Q,c=X*Math.cos(a)+Y*Math.sin(a),q=r*r-(X*X+Y*Y-c*c);if(q>0)m=Math.max(m,c+Math.sqrt(q))}return m};
const C=[[1.01,96,140,150],[.985,70,92,58],[.965,128,92,60],[E.V[9]/E.R,96,48,30],[E.V[12]/E.R,142,54,26],[E.CMB/E.R,232,108,26],[E.ICB/E.R,255,214,112]];
// egyszer megrajzolt kép; a kép csak a mérettől függ
const bake=()=>{const c=document.createElement('canvas');c.width=c.height=N;const q=c.getContext('2d'),I=q.createImageData(N,N),P=I.data,H=N/2,T=new Float32Array(361);for(let i=0;i<=360;i++)T[i]=rim(i/360*PI2);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x+.5-H,Y=y+.5-H,d=Math.hypot(X,Y),a=(Math.atan2(Y,X)+PI2)%PI2,e=T[Math.round(a/PI2*360)]-d;if(e<0)continue;const n=h(x*3.1+y*71.7),i=(y*N+x)*4;let r,g,b;
  if(e<1.6){r=24;g=17;b=12}else if(e<5.5){const s=Y>0?.74:1;r=214*s;g=194*s;b=150*s}else if(e<7){r=112;g=94;b=66}
  else{const s=n>.994?150:0;r=16+s;g=15+s;b=20+s*.8;const z=d/R;if(z<1.14&&z>1){const w=(1.14-z)/.14;r+=26*w;g+=52*w;b+=66*w}
   if(z<=1.01){let k=0;while(k<C.length-1&&z<=C[k+1][0])k++;const m=C[k],t=.86+.16*((x+y)&1)*.5+.2*(n-.5)+.12*F.fb(a*9+z*14);r=m[1]*t;g=m[2]*t;b=m[3]*t;
    if(k===0){const land=F.fb(a*2.6+3)>.02;r=land?86:44;g=land?112:98;b=land?58:140}
    if(k===5){const w=(.5+.5*Math.sin(a*5+z*26+3*F.fb(a*3)))*34;r+=w*.6;g+=w}
    if(k===6){const w=1-z/C[6][0];r=255;g=206+44*w;b=100+130*w}
    if(k<C.length-1&&z-C[k+1][0]<.9/R&&k>0){r*=.62;g*=.6;b*=.6}}}
  P[i]=r;P[i+1]=g;P[i+2]=b;P[i+3]=255}
 q.putImageData(I,0,0);return c};
const puff=(x,X,Y,r,k)=>{if(k<=0)return;r*=k;for(let i=0;i<2;i++){const s=r-i*2.4;if(s<=0)continue;x.fillStyle=i?'#d6c296':'#18110c';for(let y=-s;y<s;y+=Q){const w=Math.round(Math.sqrt(Math.max(0,s*s-(y+Q/2)*(y+Q/2)))/Q)*Q;x.fillRect(X-w,Y+y,w*2,Q+.3)}}};
// t: a jelenet ideje; a buborékok sorban nőnek ki a fejből, aztán a gép a mag felé fúr
G.thought=t=>{const x=G.x,m=G.thc||(G.thc=bake()),A=D.AT,bob=Math.sin(t*1.3)*3,s=N*Q;
 for(let i=0;i<D.DOTS.length;i+=3)puff(x,D.DOTS[i],D.DOTS[i+1]+bob*.3*(i/3+1),D.DOTS[i+2],F.back(F.seg(t,D.T0+i/3*.18,D.T0+.35+i/3*.18)));
 const k=F.back(F.seg(t,D.T1,D.T1+.75));if(k<=0)return;const b=.85+.15*Math.pow(.5+.5*Math.sin(t*5.24),3);
 x.save();x.translate(A[0],A[1]+bob);x.scale(k,k);G.glow(1,0,0,s*.62,s*.6,.22);x.imageSmoothingEnabled=false;x.drawImage(m,-s/2,-s/2,s,s);
 G.glow(1,0,0,D.R*.72,D.R*.72,.42*b);G.glow(0,0,0,D.R*.26,D.R*.26,.7*b);
 x.beginPath();x.arc(0,0,D.R*1.24,0,PI2);x.clip();
 // az út: előbb szaggatott vonal a középpontig, aztán a gép végigfúrja
 const top=-D.R,L=F.ss(t,D.T1+.8,D.T1+1.4),p=F.sm(F.seg(t,D.T1+1.2,D.T2)),y=F.lerp(top,-D.R*D.STOP,p);
 x.fillStyle='#ffe9b8';for(let v=top;v<top*(1-L);v+=8)if(v>y)x.fillRect(-1.2,v,2.4,4);
 x.fillStyle='#0b0806';x.fillRect(-D.W*.34,top-2,D.W*.68,Math.max(0,y-top));
 if(L>0){const z=D.W/150;x.save();x.translate(0,y);x.scale(z,z);x.translate(-398,-480);x.imageSmoothingEnabled=true;G.al(L);G.sp('d7',0,0);x.restore();x.globalAlpha=1;G.glow(0,0,y,11,11,.9*p*(1-p*.3));G.spark(12,0,y,t,60,60,-2.8,-.3,1.5,5)}
 x.restore()};
})(window);
