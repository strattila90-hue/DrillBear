/* DrillBear – az EGYETEMES OKLEVÉL rajza (CERTR). Két kész kép: a szálcsiszolt aranylemez szórt fényben és erős fényben; a második csak egy vándorló
   fénysávban látszik, ettől csillan. A szöveg egyszer készül el, vésett betűkkel, a játékos nyelvén. Csak rajzol, adatot nem ír. */
(function(W){
'use strict';
const D=W.CERTD,mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(2,w|0);c.height=Math.max(2,h|0);return c};
const ZS='"Zilla Slab",Georgia,"Noto Serif CJK SC","Hiragino Mincho ProN",serif',PS='"IBM Plex Sans",system-ui,sans-serif';
const R={im:null,
 load(){if(!R.im)R.im=D.IMG.map(u=>{const i=new Image();i.src=u;return i});return Promise.all(R.im.map(i=>i.decode?i.decode():new Promise((a,b)=>{if(i.complete)a();else{i.onload=a;i.onerror=b}})))},
 // sortörés szélességre; írásjel nem kerül sor elejére, a szóköz nélküli írásoknál betűnként tör
 wrap(x,s,w){const cjk=/[\u3040-\u30ff\u4e00-\u9fff]/.test(s),p=cjk?s.match(/.[、。，．！]?/gu)||[]:s.split(' '),j=cjk?'':' ',o=[];let l='';for(const q of p){const n=l?l+j+q:q;if(l&&x.measureText(n).width>w){o.push(l);l=q}else l=n}if(l)o.push(l);return o},
 // a legnagyobb betűméret, amellyel a szöveg elfér
 fit(x,s,wt,fam,px,w){let z=px;for(let i=0;i<30;i++){x.font=wt+' '+z+'px '+fam;if(x.measureText(s).width<=w||z<12)break;z*=.95}return z},
 ink(x,s,X,Y){x.fillStyle=D.LIP;x.fillText(s,X+1.6,Y+2);x.fillStyle=D.INK;x.globalAlpha=.9;x.fillText(s,X,Y);x.globalAlpha=1},
 // szöveg köríven, betűnként; al: alsó ív (olvasható, felfelé álló betűkkel)
 arc(x,s,cx,cy,r,px,sp,al){x.font='700 '+px+'px '+ZS;const ch=[...s];let t=0;for(const c of ch)t+=x.measureText(c).width+sp;t-=sp;let a=(al?Math.PI/2+t/2/r:-Math.PI/2-t/2/r);for(const c of ch){const w=x.measureText(c).width,b=a+(al?-1:1)*w/2/r;x.save();x.translate(cx+Math.cos(b)*r,cy+Math.sin(b)*r);x.rotate(b+(al?-Math.PI/2:Math.PI/2));R.ink(x,c,0,0);x.restore();a+=(al?-1:1)*(w+sp)/r}},
 // t: {brand,title,for,name,did,body,cols:[[szám, felirat]…],cont,date,dated,sealA,sealB,rtl}
 text(w,h,t){const c=mk(w,h),x=c.getContext('2d'),k=w/(D.W-2*D.CROP);x.setTransform(k,0,0,k,-D.CROP*k,-D.CROP*k);x.textAlign='center';x.textBaseline='alphabetic';x.direction=t.rtl?'rtl':'ltr';const CX=D.CX,sp=v=>{try{x.letterSpacing=v+'px'}catch(e){}};
  sp(12);x.font='700 '+D.BRAND[1]+'px '+ZS;x.direction='ltr';R.ink(x,t.brand,CX+6,D.BRAND[0]);x.direction=t.rtl?'rtl':'ltr';
  // cím: sötéten kontúrozott, domború aranybetű
  sp(t.rtl?0:4);R.fit(x,t.title,700,ZS,D.TITLE[1],D.TW);const y=D.TITLE[0];x.lineJoin='round';x.strokeStyle='rgba(255,240,190,.75)';x.lineWidth=9;x.strokeText(t.title,CX+2,y+3);x.strokeStyle=D.INK;x.lineWidth=9;x.strokeText(t.title,CX,y);
  const g=x.createLinearGradient(0,y-80,0,y);g.addColorStop(0,'#fff3c4');g.addColorStop(.45,'#e6b75c');g.addColorStop(.55,'#c98f34');g.addColorStop(1,'#f6dc96');x.fillStyle=g;x.fillText(t.title,CX,y);sp(0);
  R.fit(x,t.for,600,ZS,D.FOR[1],900);R.ink(x,t.for,CX,D.FOR[0]);
  if(t.name){R.fit(x,t.name,700,ZS,D.NAME[1],D.NAME[2]);R.ink(x,t.name,CX,D.NAME[0])}
  R.fit(x,t.did,600,PS,D.DID[1],D.DID[2]);R.ink(x,t.did,CX,D.DID[0]);
  let z=D.BODY[1],L;for(let i=0;i<20;i++){x.font='400 '+z+'px '+PS;L=R.wrap(x,t.body,D.BODY[3]);if(L.length<=D.BODY[4])break;z*=.96}L.forEach((s,i)=>R.ink(x,s,CX,D.BODY[0]+i*D.BODY[2]));
  t.cols.forEach((q,i)=>{const p=D.COL[i];R.fit(x,q[0],700,ZS,D.COL_Y[1],p[1]);R.ink(x,q[0],p[0],D.COL_Y[0]);R.fit(x,q[1],400,PS,D.COL_Y[3],p[1]);R.ink(x,q[1],p[0],D.COL_Y[2])});
  R.fit(x,t.cont,400,PS,D.FOOT[1],D.CONT[1]);R.ink(x,t.cont,D.CONT[0],D.FOOT[0]);R.fit(x,t.date,600,ZS,D.DATE[2],D.DATE[3]);R.ink(x,t.date,D.DATE[0],D.DATE[1]);R.fit(x,t.dated,400,PS,D.FOOT[1],D.DATE[3]);R.ink(x,t.dated,D.DATE[0],D.FOOT[0]);
  x.direction='ltr';const q=D.SEAL;R.arc(x,t.sealA,q[0],q[1],q[2],R.seal(x,t.sealA,q[2],q[3]),3,false);R.arc(x,t.sealB,q[0],q[1],q[4],q[5],4,true);return c},
 seal(x,s,r,px){x.font='700 '+px+'px '+ZS;const w=x.measureText(s).width+3*[...s].length,m=r*Math.PI*.92;return w>m?px*m/w:px},
 // egy nézet: az alap, az erős fényű kép és a szöveg a vászon méretében
 view(w,h,t){const V={w,h,b:mk(w,h),l:mk(w,h),m:mk(w,h),t:R.text(w,h,t),g:null};for(const[c,i]of[[V.b,0],[V.l,1]]){const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(R.im[i],0,0,w,h)}V.mx=V.m.getContext('2d');
  const g=V.g=V.mx.createLinearGradient(-w*1.2,0,w*1.2,0);for(let i=0;i<=48;i++){const u=(i/48*2-1)*1.2;let a=0;for(const q of D.BAND)a+=q[2]*Math.exp(-Math.pow((u-q[0])/q[1],2));g.addColorStop(i/48,'rgba(0,0,0,'+Math.min(1,a).toFixed(3)+')')}return V},
 retext(V,t){V.t=R.text(V.w,V.h,t)},
 // u: a fény helye (0–1 körül)
 paint(x,V,u){const w=V.w,h=V.h,m=V.mx,d=D.DIR;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);x.drawImage(V.b,0,0);
  m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='copy';m.drawImage(V.l,0,0);m.globalCompositeOperation='destination-in';m.rotate(Math.atan2(d[1],d[0]));m.translate(u*w,0);m.fillStyle=V.g;m.fillRect(-w*4,-h*3,w*8,h*6);
  x.globalAlpha=.92;x.drawImage(V.m,0,0);x.globalAlpha=1;x.drawImage(V.t,0,0)}
};
W.CERTR=R;
})(typeof window!=='undefined'?window:globalThis);
