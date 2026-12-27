/* render/hangar.js – a „Mi történt?” ablak háttere: szerelőcsarnok, benne több tucat, különböző készültségű géppel. Egyetlen állókép: a gépek
   ugyanannak a négy előre sütött készültségi foknak a másolatai (assets/gfx/iso_mach.png). Csak nyitáskor készül, záráskor felszabadul;
   mozogni csak néhány hegesztőszikra mozog rajta (ui/screens/blackbox.css). */
(function(W){
'use strict';
const h1=(i,j)=>{const v=Math.sin(i*127.1+j*311.7+7.3)*43758.5453;return v-Math.floor(v)};
const SRC={mach:'assets/gfx/iso_mach.png',man:'assets/gfx/iso_worker.png'},IW=640,IH=512;
const ROWS=8,Y0=.43,Y1=1.16,S0=.17,S1=.8;// sorok; az első és utolsó sor talpa, illetve a gépek szélessége a csarnok magasságának arányában
const im={};let ST=null,seq=0;
const load=()=>Promise.all(Object.keys(SRC).map(k=>im[k]?0:new Promise(r=>{const i=new Image();i.onload=()=>{im[k]=i;r()};i.onerror=()=>r();i.src=SRC[k]})));
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// a gép tengelye a képen: a fartól az orrig; t: 0 far … 1 hegy
const AX=[70,120,612,378],px=t=>AX[0]+(AX[2]-AX[0])*t,py=t=>AX[1]+(AX[3]-AX[1])*t;
// kivágás a tengelyre merőleges vonalig (a gép előtte lévő része), illetve csak a test (a futómű nélkül)
function cut(x,t){const ax=px(t),ay=py(t);x.beginPath();x.moveTo(-50,-50);x.lineTo(ax+150,-50);x.lineTo(ax+62,ay-150);x.quadraticCurveTo(ax+10,ay+30,ax-62,ay+160);x.lineTo(ax-120,IH+50);x.lineTo(-50,IH+50);x.closePath()}
// bordás váz: ívek a tengely mentén, hosszmerevítők
function ribs(x,t0,t1){const n=Math.round((t1-t0)*15);x.lineCap='round';for(let p=0;p<2;p++){x.lineWidth=p?5:10;x.strokeStyle=p?'#b8703a':'#170f0a';for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n;x.beginPath();x.ellipse(px(t),py(t),44,112,-.36,0,6.2832);x.stroke()}
  for(let k=0;k<7;k++){const a=k/7*6.2832+.3,ox=Math.cos(a)*44,oy=Math.sin(a)*112,c=Math.cos(-.36),s=Math.sin(-.36),dx=ox*c-oy*s,dy=ox*s+oy*c;x.beginPath();x.moveTo(px(t0)+dx,py(t0)+dy);x.lineTo(px(t1)+dx,py(t1)+dy);x.stroke()}}}
// 0 kész · 1 fúrófej nélkül · 2 félig lemezelt · 3 csak váz
function stages(){if(ST)return ST;const m=im.mach;if(!m)return null;ST=[];for(let k=0;k<4;k++){const c=cv(IW,IH),x=c.getContext('2d');if(!k){x.drawImage(m,0,0,IW,IH)}
  else{ribs(x,k===1?.7:k===2?.4:.06,k===1?.74:.74);
   // a lánctalpak minden fokon megvannak
   x.save();x.beginPath();x.moveTo(40,262);x.lineTo(300,392);x.lineTo(300,360);x.lineTo(480,452);x.lineTo(480,IH);x.lineTo(0,IH);x.lineTo(0,262);x.closePath();x.clip();x.drawImage(m,0,0,IW,IH);x.restore();
   if(k<3){x.save();cut(x,k===1?.72:.42);x.clip();x.drawImage(m,0,0,IW,IH);if(k===2){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(150,84,44,.38)';x.fillRect(0,0,IW,IH)}x.restore()}}
  ST.push(c)}return ST}
function glow(x,X,Y,r,c,a){const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r)}
const HNG={n:0,
 // a csarnok: tető, ablakok, oszlopok, padló
 hall(x,w,h){const hz=h*.3,vx=w*.5;let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0d0a09');g.addColorStop(.28,'#3a261a');g.addColorStop(.33,'#6b4526');g.addColorStop(.4,'#3b2a20');g.addColorStop(1,'#17110e');x.fillStyle=g;x.fillRect(0,0,w,h);
  // hátsó kapu fénye és magas ablakok
  glow(x,vx,hz,h*.55,'255,196,120',.62);x.fillStyle='rgba(255,226,170,.75)';for(let i=-3;i<=3;i++){const q=h*.05;x.fillRect(vx+i*q*1.35-q/2,hz-h*.075,q,h*.06);x.fillStyle=`rgba(255,226,170,${.55+.2*h1(i+9,1)})`}
  x.fillStyle='#2a1c13';x.fillRect(vx-h*.25,hz-h*.05,h*.5,h*.004);
  // rácsos tartók a távlat szerint
  for(let i=0;i<7;i++){const u=Math.pow(i/6,1.8),y=hz-h*.1-u*h*.24,W2=w*(.2+u*.75),lw=Math.max(1,h*(.003+.007*u));x.strokeStyle=`rgb(${22+i*3},${15+i*2},${11+i})`;x.lineWidth=lw;x.beginPath();x.moveTo(vx-W2,y);x.lineTo(vx+W2,y);x.moveTo(vx-W2,y+lw*5);x.lineTo(vx+W2,y+lw*5);const n=14;for(let k=0;k<n;k++){const a=vx-W2+2*W2*k/n,b=vx-W2+2*W2*(k+.5)/n,c=vx-W2+2*W2*(k+1)/n;x.moveTo(a,y+lw*5);x.lineTo(b,y);x.lineTo(c,y+lw*5)}
   for(const s of[-1,1]){x.moveTo(vx+s*W2,y);x.lineTo(vx+s*W2,h*(.33+.75*u))}x.stroke();
   // lámpasor
   for(let k=-2;k<=2;k++){const X=vx+k*W2*.36,Y=y+lw*7;glow(x,X,Y,h*(.018+.05*u),'255,214,140',.7);x.fillStyle='#fff3d2';x.beginPath();x.ellipse(X,Y,lw*2.2,lw*.8,0,0,7);x.fill();g=x.createLinearGradient(0,Y,0,Y+h*(.1+.3*u));g.addColorStop(0,'rgba(255,214,140,.13)');g.addColorStop(1,'rgba(255,214,140,0)');x.fillStyle=g;x.beginPath();x.moveTo(X-lw*2,Y);x.lineTo(X+lw*2,Y);x.lineTo(X+w*(.03+.1*u),Y+h*(.1+.3*u));x.lineTo(X-w*(.03+.1*u),Y+h*(.1+.3*u));x.fill()}}
  // padló: olajfényes beton, sárga sávok a távlatban
  x.fillStyle='#2b211b';x.fillRect(0,h*.355,w,h);x.strokeStyle='rgba(222,164,52,.4)';for(let i=-6;i<=6;i++){x.lineWidth=1.5;x.beginPath();x.moveTo(vx+i*w*.05,h*.355);x.lineTo(vx+i*w*.42,h*1.05);x.stroke()}},
 // egy daru: a sín alatt függő fúrófej vagy lemez
 crane(x,X,Y,s,k){x.strokeStyle='#0f0b09';x.lineWidth=Math.max(1,s*.05);x.beginPath();x.moveTo(X,-5);x.lineTo(X,Y);x.moveTo(X,Y);x.lineTo(X-s*.5,Y+s*.4);x.moveTo(X,Y);x.lineTo(X+s*.5,Y+s*.4);x.stroke();x.fillStyle='#d9a12c';x.fillRect(X-s*.16,Y-s*.2,s*.32,s*.26);
  if(k&&im.mach)x.drawImage(im.mach,440,235,200,185,X-s*.8,Y+s*.3,s*1.6,s*1.48);else{x.fillStyle='#7d4b28';x.fillRect(X-s*.62,Y+s*.4,s*1.24,s*.5);x.strokeStyle='#1a110b';x.strokeRect(X-s*.62,Y+s*.4,s*1.24,s*.5)}},
 // h: a csarnok magassága a képen; alatta (a jelentés mögött) csak sötét padló
 paint(c,w,h){const x=c.getContext('2d');if(!x)return 0;const A=stages();x.fillStyle='#17110e';x.fillRect(0,0,w,c.height);HNG.hall(x,w,h);const SP=[];let n=0;if(A)for(let r=0;r<ROWS;r++){const u=r/(ROWS-1),q=Math.pow(u,1.35),base=h*(Y0+(Y1-Y0)*q),mw=h*(S0+(S1-S0)*q),mh=mw*IH/IW,st=mw*.86,m=Math.ceil(w/st/2)+1,off=(r%2)*.5;
   for(let i=-m;i<=m;i++){const X=w/2+(i+off)*st-mw/2,Y=base-mh*.97;if(X>w||X+mw<0)continue;const k=h1(i+20,r+1),s=k<.34?0:k<.56?1:k<.8?2:3;x.fillStyle='rgba(0,0,0,.42)';x.beginPath();x.ellipse(X+mw*.44,base-mh*.15,mw*.45,mh*.17,.36,0,7);x.fill();x.drawImage(A[s],X,Y,mw,mh);n++;
    if(s&&h1(i+3,r+5)>.45){const a=X+mw*(.3+.4*h1(i,r)),b=Y+mh*(.3+.25*h1(r,i));glow(x,a,b,mw*.2,'150,200,255',.75);glow(x,a,b,mw*.05,'255,255,255',1);SP.push(a,b,mw)}
    if(im.man&&r>1)for(let z=0;z<2;z++){if(h1(i*3+z,r+8)<.35)continue;const mz=mw*.23,cx=Math.floor(h1(i,z+r)*8)*64,a=X+mw*(z?.76:-.06),b=base-mh*(z?.62:.12);x.drawImage(im.man,cx,z?128:0,64,128,a,b-mz,mz*.5,mz)}}
   // a távolabbi sorok a csarnok poros fényébe vesznek
   if(r<ROWS-1){x.fillStyle=`rgba(${92-34*u|0},${60-24*u|0},${36-14*u|0},${(.2*(1-u)+.02).toFixed(3)})`;x.fillRect(0,h*.26,w,base-h*.26)}
   if(r===3)HNG.crane(x,w*.2,h*.2,h*.1,1);if(r===5)HNG.crane(x,w*.82,h*.16,h*.11,0)}
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(.2,'rgba(0,0,0,0)');g.addColorStop(.6,'rgba(0,0,0,.05)');g.addColorStop(1,'rgba(0,0,0,.6)');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='rgba(0,0,0,.6)';x.fillRect(0,h,w,c.height);HNG.n=n;HNG.sp=SP;return n},
 // a háttér az ablak alá kerül; a kép betöltéséig sötét csarnok
 open(m){if(!m||!m.insertBefore||typeof Image==='undefined')return;const id=++seq,c=document.createElement('canvas');c.className='hngC';c.setAttribute&&c.setAttribute('aria-hidden','true');m.insertBefore(c,m.firstChild);
  const go=()=>{if(id!==seq||!c.isConnected)return;const k=Math.min(1.5,W.devicePixelRatio||1),w=m.clientWidth,h=m.clientHeight;if(!(w>0&&h>0))return;c.width=Math.round(w*k);c.height=Math.round(h*k);const b=m.querySelector&&m.querySelector('.upBox'),T=b?b.offsetTop:h;HNG.lim=T;HNG.paint(c,c.width,Math.round((w>900?h:Math.min(h,T*1.12))*k));HNG.sparks(m,k)};
  try{go();load().then(()=>{try{go()}catch(e){if(W.DBG)DBG.err='hangar: '+(e.message||e)}})}catch(e){if(W.DBG)DBG.err='hangar: '+(e.message||e)}},
 sparks(m,k){for(const e of m.querySelectorAll('.hngS'))e.remove();if(W.DOOM&&DOOM.low())return;const s=HNG.sp||[];for(let i=0,n=0;i<s.length&&n<5;i+=3){if(s[i+1]/k>(HNG.lim||0)||s[i]<0||s[i]/k>m.clientWidth)continue;n++;const e=document.createElement('i');e.className='hngS';e.style.cssText=`left:${s[i]/k}px;top:${s[i+1]/k}px;animation-delay:${-n*.37}s`;m.insertBefore(e,m.children[1]||null)}},
 close(m){seq++;ST=null;if(!m||!m.querySelectorAll)return;for(const e of m.querySelectorAll('.hngC,.hngS')){if(e.width)e.width=e.height=0;e.remove()}}
};
W.HNG=HNG;
})(typeof window!=='undefined'?window:globalThis);
