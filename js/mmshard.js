/* DrillBear – a főmenü gombjainak széttörése és összeállása (js/mmdrill.js hívja). A gomb képe egyszer kerül egy kis vászonra, a darabok
   háromszögek ebből a képből, egyetlen közös vásznon (#m3sk, a fúrófej mögött). A mozgás az idő zárt függvénye, ezért visszafelé is lejátszható.
   Képkockánként nincs foglalás és nincs új elem. Adatok: data/mmdrill.js. */
(function(W){'use strict';
const D=W.MMDDATA;if(!D)return;
const NX=D.SHARD[0],NY=D.SHARD[1],N=NX*NY*2,F=12,q=s=>document.querySelector(s),cl=(v,a,b)=>v<a?a:v>b?b:v;
// egy darab adatai: 3 csúcs (x, y), súlypont (x, y), vízszintes út, emelkedés, esés, fordulat
const mk=()=>({el:null,on:false,rev:false,t:0,delay:0,x:0,y:0,w:0,h:0,sd:1,c:null,pat:null,A:new Float32Array(N*F)}),B=[];for(let i=0;i<D.ROWS.length*2;i++)B.push(mk());
const IM={};// ikonképek a gombok SVG-jéből
const SH={B,n:0,
 // a darab helye a k (0…1) időpontban: o = [eltolás x, eltolás y, fordulat (rad), áttetszőség]; előbb reped, aztán felugrik, végül lehull
 at(k,vx,up,dn,ro,sd,o){k=Number.isFinite(k)?cl(k,0,1):1;if(k<.1){const a=k/.1;o[0]=sd*2.5*a;o[1]=1.5*a;o[2]=0;o[3]=1}else if(k<.42){const a=(k-.1)/.32;o[0]=sd*2.5+(vx*.45-sd*2.5)*a;o[1]=1.5+(up-1.5)*a*(2-a);o[2]=ro*.4*a;o[3]=1}else{const a=(k-.42)/.58;o[0]=vx*(.45+.55*a);o[1]=up+(dn-up)*a*a;o[2]=ro*(.4+.6*a);o[3]=1-a*a}return o},o:[0,0,0,1],
 icon(svg){const k=svg.outerHTML;let i=IM[k];if(i===undefined&&typeof Image!=='undefined'){let s=k.replace(/currentColor/g,'#f3a531');if(!/xmlns=/.test(s))s=s.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"');i=IM[k]=new Image();i.src='data:image/svg+xml,'+encodeURIComponent(s)}return i&&i.complete&&i.naturalWidth?i:null},
 // az ikonok betöltése előre (a menü kirajzolásakor)
 warm(){try{for(const v of document.querySelectorAll('#mm .m3b svg'))SH.icon(v)}catch(e){}},
 // a gomb képe: réz körvonal, sötét acél lap, ikon, felirat – ugyanaz, mint a stílusban (ui/screens/mainmenu.css)
 face(o,b,dp){const w=o.w,h=o.h,s=o.s,l=o.sd<0,c=o.c||(o.c=document.createElement('canvas'));c.width=Math.ceil(w*dp);c.height=Math.ceil(h*dp);const x=c.getContext('2d');if(!x)return false;x.setTransform(dp,0,0,dp,0,0);
  const P=m=>{const X=v=>l?v:w-v,e=w*.05;x.beginPath();x.moveTo(X(e+m*.4),m);x.lineTo(X(w-s-m),m);x.lineTo(X(w-m),h-m);x.lineTo(X(e+m*.4),h-m);x.lineTo(X(m),h*.86);x.lineTo(X(m),h*.14);x.closePath()};
  let g=x.createLinearGradient(0,0,w*.4,h);g.addColorStop(0,'#ffe9b0');g.addColorStop(.24,'#d4a359');g.addColorStop(.58,'#7a5420');g.addColorStop(1,'#e5bb70');P(0);x.fillStyle=g;x.fill();g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#4b4640');g.addColorStop(.46,'#2a2725');g.addColorStop(1,'#171514');P(2);x.fillStyle=g;x.fill();
  const R=b.getBoundingClientRect(),v=b.querySelector('svg'),sp=b.querySelector('span');if(v){const r=v.getBoundingClientRect(),i=SH.icon(v);if(i)try{x.drawImage(i,r.left-R.left,r.top-R.top,r.width,r.height)}catch(e){}}
  if(sp){const cs=getComputedStyle(sp),r=sp.getBoundingClientRect(),fs=parseFloat(cs.fontSize)||14,T=(cs.textTransform==='uppercase'?sp.textContent.toLocaleUpperCase():sp.textContent).trim();x.font=`700 ${fs}px ${cs.fontFamily}`;x.fillStyle='#f6ead2';x.textAlign='center';x.textBaseline='middle';
   const L=[],ws=T.split(' ');let a='';for(const t of ws){const n=a?a+' '+t:t;if(a&&x.measureText(n).width>r.width+2){L.push(a);a=t}else a=n}L.push(a);const lh=r.height/L.length;L.forEach((t,i)=>x.fillText(t,r.left-R.left+r.width/2,r.top-R.top+lh*(i+.5)))}
  o.pat=x.createPattern(c,'no-repeat');return!!o.pat},
 cv(show){const c=q('#m3sk');if(!c||!c.getContext)return null;if(!show){if(c.width>1){c.width=c.height=1;c.style.display='none'}return null}if(c.style.display!=='block')c.style.display='block';const w=c.clientWidth,h=c.clientHeight;if(w<10)return null;const dp=Math.min(D.SHARD_DPR,W.devicePixelRatio||1),a=Math.round(w*dp),e=Math.round(h*dp);if(c.width!==a||c.height!==e){c.width=a;c.height=e}SH.dp=dp;return c},dp:1,
 // egy gomb eltörik (rev: összeáll); delay: késleltetés (s)
 add(b,rev,delay){try{if(!b||!b.offsetWidth)return;const c=SH.cv(true);if(!c)return;const o=B.find(e=>!e.on);if(!o)return;const r=b.getBoundingClientRect(),z=c.getBoundingClientRect();o.w=b.offsetWidth;o.h=b.offsetHeight;o.sd=b.classList.contains('l')?-1:1;o.s=parseFloat(b.style.getPropertyValue('--s'))*(o.h/Math.max(1e-6,parseFloat(b.style.getPropertyValue('--h'))))||0;o.x=r.left-z.left;o.y=r.top-z.top;
   if(!SH.face(o,b,SH.dp))return;const w=o.w,h=o.h,rn=Math.random,V=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++)V.push((i+(i&&i<NX?(rn()-.5)*.5:0))/NX*w,(j+(j&&j<NY?(rn()-.5)*.6:0))/NY*h);
   let k=0;const A=o.A,id=(i,j)=>(j*(NX+1)+i)*2;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)for(let m=0;m<2;m++){const T=m?[id(i+1,j),id(i+1,j+1),id(i,j+1)]:[id(i,j),id(i+1,j),id(i,j+1)],a=k*F;let mx=0,my=0;for(let n=0;n<3;n++){A[a+n*2]=V[T[n]];A[a+n*2+1]=V[T[n]+1];mx+=V[T[n]]/3;my+=V[T[n]+1]/3}
     const near=o.sd<0?mx/w:1-mx/w;A[a+6]=mx;A[a+7]=my;A[a+8]=o.sd*(.25+near*.9+rn()*.4)*w*.6;A[a+9]=-(.35+rn()*.9)*h;A[a+10]=(3.2+rn()*3)*h;A[a+11]=(rn()-.5)*9.8;k++}
   o.el=b;o.on=true;o.rev=!!rev;o.t=0;o.delay=delay||0;b.style.opacity='0';SH.n++}catch(e){if(W.DBG)DBG.err='mmshard: '+(e.message||e)}},
 step(dt){if(!SH.n)return;const c=SH.cv(true);if(!c)return;const x=c.getContext('2d'),dp=SH.dp,o=SH.o;if(!x)return;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.clearRect(0,0,c.width,c.height);
  for(let i=0;i<B.length;i++){const b=B[i];if(!b.on)continue;b.t+=dt;const u=cl((b.t-b.delay)/D.SHARD_S,0,1),k=b.rev?1-u:u;if(u>=1){b.on=false;SH.n--;if(b.rev&&b.el)b.el.style.opacity='';b.el=null;continue}
   x.fillStyle=b.pat;const A=b.A;for(let n=0;n<N;n++){const a=n*F;SH.at(k,A[a+8],A[a+9],A[a+10],A[a+11],b.sd,o);if(o[3]<.02)continue;const cs=Math.cos(o[2]),sn=Math.sin(o[2]),mx=A[a+6],my=A[a+7],tx=b.x+mx+o[0],ty=b.y+my+o[1];
     x.globalAlpha=o[3];x.setTransform(cs*dp,sn*dp,-sn*dp,cs*dp,(tx-(mx*cs-my*sn))*dp,(ty-(mx*sn+my*cs))*dp);x.beginPath();x.moveTo(A[a],A[a+1]);x.lineTo(A[a+2],A[a+3]);x.lineTo(A[a+4],A[a+5]);x.closePath();
     /* a minta a vászon képpontjaiban van: a kitöltés előtt vissza kell méretezni */x.scale(1/dp,1/dp);x.fill()}}
  if(!SH.n)SH.cv(false)},
 clear(){for(let i=0;i<B.length;i++){const b=B[i];if(b.on&&b.el&&b.rev)b.el.style.opacity='';b.on=false;b.el=null}SH.n=0;if(typeof document!=='undefined'&&document.querySelector)SH.cv(false)}
};
W.MMSH=SH;
})(typeof window!=='undefined'?window:globalThis);
