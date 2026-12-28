/* DrillUp – Szeizmikus-Szonár Vezérlőhíd (v6.15 E): első személyű nézet a régi, két háttal ülő kezelős fülke helyett.
   • Felül: ívelt panoráma szonárképernyő (js/sonar.js) sárgaréz kerettel és jelmagyarázattal.
   • Alatta: páncélozott periszkóp / hőkamera-rés (js/periscope.js) – a forgó fej és a szikrák hőképe.
   • Alul középen: sárgaréz-acél vezérlőpult (fordulatszám-, vágóél- és visszhang-műszer, jelzőlámpák, mélység, kar),
     amely fúrás közben az RPM-mel arányosan, finoman rázkódik; „kevesebb mozgás” beállításnál mozdulatlan.
   • Elrendezés (lay): a lebegő HUD-gombok (BRIDGEDATA.HUD_SEL – a HAZA gomb is) helyét LAYOUT_MS-onként megméri, és a
     szonárt meg a rést a legfelső alsó gomb fölé teszi (PAD réssel); a pult a gombok közti legszélesebb sávba kerül.
   • Rajz: a fal, a keretek, a feliratok és a pult teste gyorsítótárban (csak méret- vagy elrendezés-változáskor épül);
     képkockánként a szonárkép, a rés, a mutatók és a lámpák. A szövegek csak értékváltozáskor épülnek újra.
   A CK (js/cockpit.js) kapcsolja ki/be és hívja a frame()-et. Zero-GC a képkockában (a DOM-mérés 2 Hz-en fut). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('bridge');
const BD=()=>W.BRIDGEDATA,cl=(v,a,b)=>v<a?a:v>b?b:v,TAU=Math.PI*2;
const tr=s=>{try{return W.I18N&&I18N.tr?I18N.tr(s):s}catch(e){return s}};
const PG=new Float32Array(16),TW=new Float32Array(6),L=new Float32Array(12),HR=new Float32Array(64),HEL=new Array(16).fill(null);// elrendezés: szonár (x,y,w,h), rés, pult; gomb-téglalapok
const BRG={T:['','','','','',''],vF:0,sF:'',nh:0,hv:0,lt:0,t:0,mT:-1e9,ST:null,stK:'',CN:null,cnK:'',sD:'',vD:NaN,sR:'',vR:NaN,L,HR,
 get on(){return !!(W.CK&&CK.on)},get cv(){return W.CK?CK.cv:null},toggle(v){if(W.CK)CK.toggle(v)},
 // ---- elrendezés (tiszta: w × hv vászon, n gomb-téglalap R-ben [x, y, w, h], kimenet out[12]) ----
 lay(w,hv,R,n,out){const b=BD(),P=b.PAD;w=Math.max(0,PHX.fin(w,0));hv=Math.max(0,PHX.fin(hv,0));n=Math.max(0,Math.min(n|0,R.length>>2));let bot=hv,lx=P,rx=w-P;
  for(let i=0;i<n;i++){const y=R[i*4+1],hh=R[i*4+3];if(y+hh<=0||y>=hv)continue;if(y>=hv*.4)bot=Math.min(bot,y-P);
   else{const x=R[i*4],ww=R[i*4+2];if(x+ww*.5<w*.5)lx=Math.max(lx,x+ww+P);else rx=Math.min(rx,x-P)}}
  const conTop=Math.max(b.TOP+40,Math.min(bot,hv-b.CON_MINH)),avail=Math.max(20,conTop-b.TOP-b.GAP),sw=Math.min(rx-lx,b.SON_MAXW),sx=lx+(rx-lx-sw)*.5;
  let slH=Math.max(b.SLIT_MINH,avail*(1-b.SON_K));if(avail-slH<avail*.45)slH=avail*(1-b.SON_K);const soH=avail-slH;
  out[0]=sx;out[1]=b.TOP;out[2]=sw;out[3]=soH;const pw=Math.min(sw,b.SON_MAXW*.92);out[4]=sx+(sw-pw)*.5;out[5]=b.TOP+soH+b.GAP;out[6]=pw;out[7]=conTop-out[5];
  // a pult: az alsó sáv legszélesebb szabad szakasza (a gombok között), különben középen
  let best0=0,best1=0;for(let c=-1;c<n;c++){let a=0;if(c>=0){const y=R[c*4+1],hh=R[c*4+3];if(y+hh<=conTop||y>=hv)continue;a=R[c*4]+R[c*4+2]}let e=w,inside=false;
   for(let i=0;i<n;i++){const x=R[i*4],y=R[i*4+1],ww=R[i*4+2],hh=R[i*4+3];if(y+hh<=conTop||y>=hv)continue;if(x<=a&&x+ww>a)inside=true;if(x>a&&x<e)e=x}
   if(!inside&&e-a>best1-best0){best0=a;best1=e}}
  let cw=best1-best0-2*P,cx=best0+P;if(cw<b.CON_MINW){cw=Math.min(w-2*P,b.CON_MAXW);cx=(w-cw)*.5}else if(cw>b.CON_MAXW){cx+=(cw-b.CON_MAXW)*.5;cw=b.CON_MAXW}
  out[8]=cx;out[9]=conTop+2;out[10]=cw;out[11]=Math.max(10,hv-conTop-2);return out},
 // ütközik-e a szonár / a rés egy gombbal (QA és teszt) – a gombok listája
 overlap(){const o=[];for(let i=0;i<BRG.nh;i++){const x=HR[i*4],y=HR[i*4+1],w=HR[i*4+2],h=HR[i*4+3];for(let r=0;r<2;r++){const X=L[r*4],Y=L[r*4+1],Wd=L[r*4+2],Hd=L[r*4+3];
   if(x<X+Wd&&x+w>X&&y<Y+Hd&&y+h>Y)o.push((HEL[i]&&(HEL[i].id||HEL[i].className))+'×'+(r?'rés':'szonár'))}}return o},
 // a lebegő gombok helye és a látható magasság (a kezelőpult fölött) – LAYOUT_MS-onként
 measure(c,now){if(now-BRG.mT<BD().LAYOUT_MS)return false;BRG.mT=now;const H0=c.clientHeight|0;let hv=H0;BRG.nh=0;
  try{const b=c.getBoundingClientRect(),dk=document.querySelector('.dock.hudB');if(dk&&dk.offsetParent!==null&&!(W.DESK&&DESK.wide)){const a=dk.getBoundingClientRect();if(a.top>b.top+60)hv=a.top-b.top}
   const E=document.querySelectorAll(BD().HUD_SEL);for(let i=0;i<E.length&&BRG.nh<16;i++){const e=E[i];if(e.offsetParent===null)continue;const r=e.getBoundingClientRect();if(r.width<4||r.height<4)continue;
    const k=BRG.nh++;HEL[k]=e;HR[k*4]=r.left-b.left;HR[k*4+1]=r.top-b.top;HR[k*4+2]=r.width;HR[k*4+3]=r.height}}catch(e){}
  BRG.hv=Math.round(cl(hv,Math.min(H0,120),H0));return true},
 // ---- képkocka (a CK hívja, ~33 fps) ----
 frame(c,dt,now){const b=BD();if(!b||!c)return;const dpr=Math.min(2,W.devicePixelRatio||1),w=c.clientWidth|0,h=c.clientHeight|0;if(w<40||h<40)return;
  if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);BRG.mT=-1e9}
  if(BRG.measure(c,now))BRG.lay(w,BRG.hv,HR,BRG.nh,L);BRG.t+=dt;
  const x=c.getContext('2d');if(!x)return;x.setTransform(dpr,0,0,dpr,0,0);
  const k=w*1e4+h+BRG.hv*1e8+(L[3]|0)*7+(L[9]|0)*13+(L[10]|0)*17+dpr+(W.I18N&&I18N.lang!=='hu'?.5:0);if(k!==BRG.stK){BRG.ST=BRG.build(w,h,dpr);BRG.stK=k}
  if(BRG.ST)x.drawImage(BRG.ST,0,0,w,h);else{x.fillStyle=b.WALL[0];x.fillRect(0,0,w,h)}
  let X=0,D=0,st='idle';try{X=S.x||0;D=Math.max(0,S.depth||0);st=S.st}catch(e){}
  if(W.SON){SON.step(dt,X,D,st,now);SON.draw(x,L[0]+6,L[1]+6,L[2]-12,L[3]-12);BRG.legend(x)}
  if(W.PERI)PERI.draw(x,L[4]+7,L[5]+7,L[6]-14,L[7]-14,BRG.t);
  BRG.console(x,dt,D,st);
  // riasztás: vörös keret („kevesebb mozgás” beállításnál állandó, nem lüktet)
  let alarm=false;try{alarm=S.hp<30||!!(W.LAVA&&LAVA.on)}catch(e){}if(alarm){const calm=!!(W.NAT&&NAT.reduced&&NAT.reduced());x.strokeStyle='#ff2a10';x.globalAlpha=calm?.6:.35+.3*Math.sin(BRG.t*6);x.lineWidth=6;x.strokeRect(3,3,w-6,BRG.hv-6);x.globalAlpha=1}},
 // a pult geometriája (széles / keskeny mód) – PG: [mód, g0x, g1x, g2x, gy, gr, lx0, ly, lw, lh, dx, dy1, dy2, dw, kx, ky]
 geom(cw,ch){const g=PG,wide=cw>=BD().CON_WIDE;g[0]=wide?1:0;
  if(wide){g[5]=Math.min(ch*.34,cw*.075);g[1]=cw*.11;g[2]=cw*.27;g[3]=cw*.43;g[4]=ch*.44;g[6]=cw*.53;g[7]=ch*.12;g[9]=ch*.13;g[8]=(cw*.86-g[6])/5-3;g[10]=g[6];g[11]=ch*.6;g[12]=ch*.8;g[13]=cw*.86-g[6];g[14]=cw*.93;g[15]=ch*.82}
  else{g[5]=Math.min(ch*.3,cw*.12);g[1]=cw*.16;g[2]=cw*.43;g[3]=-1;g[4]=ch*.5;g[6]=cw*.6;g[7]=ch*.12;g[9]=Math.max(5,ch*.09);g[8]=(cw*.95-g[6])/5-2;g[10]=cw*.6;g[11]=ch*.5;g[12]=ch*.74;g[13]=cw*.36;g[14]=-1;g[15]=0}return g},
 // ---- a pult (gyorsítótárazott test + mozgó részek) ----
 console(x,dt,D,st){const b=BD(),cx=L[8],cy=L[9],cw=L[10],ch=L[11];if(cw<40||ch<20)return;const g=BRG.geom(cw,ch);
  let drill=false;try{drill=S.mode==='drill'&&st!=='idle'}catch(e){}const rpm=W.SPIN?SPIN.rpm():0,calm=!!(W.NAT&&NAT.reduced&&NAT.reduced());/* v7.25.2: rázkódás és villogás a telefon „kevesebb mozgás” beállítása szerint */
  const a=calm||!drill?0:b.SHAKE_PX*cl(rpm/120,0,1.6),sx=a*.5*(Math.sin(BRG.t*b.SHAKE_HZ[0])+Math.sin(BRG.t*b.SHAKE_HZ[1]*.7)),sy=a*.5*(Math.sin(BRG.t*b.SHAKE_HZ[1])+Math.sin(BRG.t*b.SHAKE_HZ[0]*1.3));
  BRG.sx=sx;BRG.sy=sy;x.save();x.translate(sx,sy);
  if(BRG.CN)x.drawImage(BRG.CN,cx-4,cy-4,cw+8,ch+8);
  // műszerek: fordulat, vágóél-hő, visszhang (az ér közelsége)
  let ct=20,t1=700;try{ct=S.gm&&Number.isFinite(S.gm.ct)?S.gm.ct:20;if(W.GM&&GM.cutter&&S.u)t1=GM.cutter((S.u.f|0)%6).t1}catch(e){}
  const ah=W.SON&&SON.aheadL>0&&SON.R>0?1-SON.aheadL/SON.R:0,r=g[5],gy=cy+g[4];
  BRG.needle(x,cx+g[1],gy,r,cl(rpm/160,0,1),rpm>125);BRG.needle(x,cx+g[2],gy,r,cl(ct/Math.max(t1,1),0,1),ct>t1*.92);if(g[3]>=0)BRG.needle(x,cx+g[3],gy,r,cl(ah,0,1),false);
  // lámpák (a színek = a szonár jelmagyarázata; a hő vörös)
  const M=W.SON?SON.MIN:null,on0=ah>0,on1=M&&M[b.K_CAVE]>0,on2=M&&M[b.K_WATER]>0,on3=M&&M[b.K_MAGMA]>0,on4=ct>t1*.92;
  for(let i=0;i<5;i++){const on=i===0?on0:i===1?on1:i===2?on2:i===3?on3:on4;if(!on)continue;if(!calm&&i===0&&Math.sin(BRG.t*7)<-.3)continue;
   x.fillStyle=b.LAMP_C[i];x.fillRect(cx+g[6]+i*(g[8]+(g[0]?3:2)),cy+g[7],g[8],g[9])}
  // mélység és hatótáv (szöveg csak változáskor)
  BRG.txt(D,W.SON?SON.R:0,g[0]?Math.max(10,Math.round(ch*.16)):Math.max(9,Math.round(ch*.14)));x.font=BRG.sF;x.textAlign='left';x.textBaseline='middle';x.fillStyle='#7dff9a';x.fillText(BRG.sD,cx+g[10]+4,cy+g[11]);x.fillStyle='#bfe8ff';x.fillText(BRG.sR,cx+g[10]+4,cy+g[12]);
  // kar: a fordulatszám szerint (széles módban)
  if(g[14]>=0){const kx=cx+g[14],ky=cy+g[15],ka=-Math.PI*.5-.9+cl(rpm/160,0,1)*1.8,kl=ch*.55;x.strokeStyle=b.STEEL[3];x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(kx,ky);x.lineTo(kx+Math.cos(ka)*kl,ky+Math.sin(ka)*kl);x.stroke();
   x.fillStyle=b.BRASS[2];x.beginPath();x.arc(kx+Math.cos(ka)*kl,ky+Math.sin(ka)*kl,5,0,TAU);x.fill()}x.restore()},
 // a kijelzett szövegek – csak értékváltozáskor épülnek újra (a képkocka nem fűz össze szöveget)
 txt(D,R,fz){const dv=D<1000?Math.round(D*10)/10:Math.round(D/10)/100;if(dv!==BRG.vD){BRG.vD=dv;BRG.sD=D<1000?dv.toFixed(1)+' m':dv.toFixed(2)+' km'}
  const rv=Math.round(R);if(rv!==BRG.vR){BRG.vR=rv;BRG.sR='R '+(rv<1000?rv+' m':(rv/1000).toFixed(rv<1e4?1:0)+' km')}if(fz!==BRG.vF){BRG.vF=fz;BRG.sF='bold '+fz+'px "JetBrains Mono",ui-monospace,monospace'}},
 // a szonár felirata és jelmagyarázata a képernyő tetején (a szövegek a build()-ben, lefordítva)
 legend(x){const b=BD(),sx=L[0]+6,sy=L[1]+6,sw=L[2]-12;if(sw<80)return;const ty=SON.yTop(sy,L[3]-12,.5)+4;x.font='bold 10px "JetBrains Mono",ui-monospace,monospace';x.textBaseline='top';
  x.fillStyle='rgba(0,0,0,.55)';x.fillRect(sx+10,ty-2,TW[0]+10,15);x.textAlign='left';x.fillStyle=b.BRASS[2];x.fillText(BRG.T[0],sx+15,ty);
  let tw0=0;for(let i=0;i<b.LEG.length;i++)tw0+=TW[1+i]+24;const row2=tw0>sw-TW[0]-40,ly=row2?ty+17:ty;if(tw0>sw-20)return;let lx=sx+sw-12;x.textAlign='right';for(let i=b.LEG.length-1;i>=0;i--){const t=BRG.T[1+i],tw=TW[1+i];x.fillStyle='rgba(0,0,0,.55)';x.fillRect(lx-tw-16,ly-2,tw+20,15);x.fillStyle='rgba(230,240,255,.9)';x.fillText(t,lx,ly);lx-=tw+4;x.fillStyle=b.LEG_C[i];x.fillRect(lx-9,ly+1,9,9);lx-=20}x.textAlign='left'},
 needle(x,cx,cy,r,v,warn){const a=Math.PI*.75+v*Math.PI*1.5;x.strokeStyle=warn?'#ff5a3a':'#ffd060';x.lineWidth=2;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*r*.78,cy+Math.sin(a)*r*.78);x.stroke();
  x.fillStyle=BD().BRASS[2];x.beginPath();x.arc(cx,cy,r*.12+1,0,TAU);x.fill()},
 // ---- statikus réteg (méret / elrendezés / nyelv változásakor) ----
 build(w,h,dpr){if(typeof document==='undefined'||!document.createElement)return null;const b=BD(),c=document.createElement('canvas');c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);const x=c.getContext('2d');if(!x)return null;x.scale(dpr,dpr);
  const wg=x.createLinearGradient(0,0,0,h);wg.addColorStop(0,b.WALL[1]);wg.addColorStop(.6,b.WALL[0]);wg.addColorStop(1,b.WALL[2]);x.fillStyle=wg;x.fillRect(0,0,w,h);
  // páncéllemezek a falon (illesztések, szegecsek)
  x.strokeStyle='rgba(0,0,0,.55)';x.lineWidth=2;for(let i=1;i<6;i++){const px=Math.round(w*i/6)+.5;x.beginPath();x.moveTo(px,0);x.lineTo(px,h);x.stroke()}
  x.fillStyle=b.RIVET;for(let i=0;i<6;i++)for(let k=0;k<Math.ceil(h/40);k++){x.globalAlpha=.35;x.beginPath();x.arc(Math.round(w*i/6)+7,20+k*40,1.6,0,TAU);x.fill()}x.globalAlpha=1;
  // fejléc
  x.fillStyle='rgba(10,14,18,.75)';const lab=tr('{i:compass} VEZÉRLŐHÍD · C: vissza');x.font='bold 11px "JetBrains Mono",ui-monospace,monospace';const lw=x.measureText(lab).width+18;x.fillRect(8,6,lw,22);x.fillStyle='#9fe8b0';x.textBaseline='middle';x.fillText(lab,17,17);
  // szonár keret (sárgaréz) + felirat + jelmagyarázat
  const sx=L[0],sy=L[1],sw=L[2],sh=L[3];if(sw>40&&sh>30&&W.SON){x.save();SON.clip(x,sx+6,sy+6,sw-12,sh-12);x.lineWidth=12;x.strokeStyle=b.BRASS[0];x.stroke();x.lineWidth=8;x.strokeStyle=b.BRASS[1];x.stroke();x.lineWidth=2;x.strokeStyle=b.BRASS[3];x.globalAlpha=.6;x.stroke();x.globalAlpha=1;x.restore();
   BRG.T[0]=tr('SZEIZMIKUS SZONÁR');for(let i=0;i<b.LEG.length;i++)BRG.T[1+i]=tr(b.LEG[i]);x.font='bold 10px "JetBrains Mono",ui-monospace,monospace';for(let i=0;i<6;i++)TW[i]=x.measureText(BRG.T[i]).width}
  // periszkóp-rés páncélkerete + veszélyjelző sávok a két végén
  const px=L[4],py=L[5],pw=L[6],ph=L[7];if(pw>40&&ph>20){x.fillStyle=b.STEEL[3];x.fillRect(px,py,pw,ph);x.fillStyle=b.STEEL[1];x.fillRect(px+2,py+2,pw-4,5);x.fillStyle=b.STEEL[0];x.fillRect(px+2,py+ph-7,pw-4,5);
   for(let s=0;s<2;s++){const hx=s?px+pw-7:px;x.save();x.beginPath();x.rect(hx,py,7,ph);x.clip();x.fillStyle=b.HAZ[0];x.fillRect(hx,py,7,ph);x.fillStyle=b.HAZ[1];for(let yy=py-8;yy<py+ph;yy+=10){x.beginPath();x.moveTo(hx,yy);x.lineTo(hx+7,yy-6);x.lineTo(hx+7,yy-1);x.lineTo(hx,yy+5);x.closePath();x.fill()}x.restore()}
   x.fillStyle=b.RIVET;for(let i=0;i<8;i++){const rx2=px+12+i*(pw-24)/7;x.beginPath();x.arc(rx2,py+4,1.8,0,TAU);x.fill();x.beginPath();x.arc(rx2,py+ph-4,1.8,0,TAU);x.fill()}
   x.font='bold 10px "JetBrains Mono",ui-monospace,monospace';x.fillStyle=b.BRASS[2];x.textBaseline='bottom';x.fillText(tr('HŐKAMERA · PERISZKÓP'),px+12,py-1)}
  BRG.CN=BRG.panel(L[10],L[11],dpr);return c},
 // a pult teste (sárgaréz keret, acéllap, szegecsek, műszerlapok, lámpafoglalatok)
 panel(cw,ch,dpr){if(cw<40||ch<20||typeof document==='undefined')return null;const b=BD(),c=document.createElement('canvas');c.width=Math.round((cw+8)*dpr);c.height=Math.round((ch+8)*dpr);const x=c.getContext('2d');if(!x)return null;x.scale(dpr,dpr);x.translate(4,4);
  const g=x.createLinearGradient(0,0,0,ch);g.addColorStop(0,b.STEEL[2]);g.addColorStop(.25,b.STEEL[1]);g.addColorStop(1,b.STEEL[0]);x.fillStyle=g;x.beginPath();x.moveTo(cw*.04,0);x.lineTo(cw*.96,0);x.lineTo(cw,ch);x.lineTo(0,ch);x.closePath();x.fill();
  x.lineWidth=4;x.strokeStyle=b.BRASS[1];x.stroke();x.lineWidth=1.5;x.strokeStyle=b.BRASS[3];x.globalAlpha=.7;x.beginPath();x.moveTo(cw*.04+2,2);x.lineTo(cw*.96-2,2);x.stroke();x.globalAlpha=1;
  x.fillStyle=b.BRASS[0];x.fillRect(0,ch-6,cw,6);x.fillStyle=b.BRASS[2];x.fillRect(0,ch-6,cw,1.5);
  x.fillStyle=b.RIVET;for(let i=0;i<10;i++){x.beginPath();x.arc(cw*(.06+.088*i),ch*.07+3,1.7,0,TAU);x.fill()}
  const G=BRG.geom(cw,ch),r=G[5],gy=G[4],lab=['RPM',tr('VÁGÓÉL'),tr('ÉR')];
  for(let i=0;i<3;i++){const gx=G[1+i];if(gx<0)continue;x.fillStyle=b.BRASS[1];x.beginPath();x.arc(gx,gy,r+3,0,TAU);x.fill();x.fillStyle='#0d0f12';x.beginPath();x.arc(gx,gy,r,0,TAU);x.fill();
   x.strokeStyle='#d8dde2';x.lineWidth=1;for(let k=0;k<=10;k++){const a=Math.PI*.75+k/10*Math.PI*1.5;x.beginPath();x.moveTo(gx+Math.cos(a)*r*.8,gy+Math.sin(a)*r*.8);x.lineTo(gx+Math.cos(a)*r*.93,gy+Math.sin(a)*r*.93);x.stroke()}
   x.fillStyle='#c9ced6';x.font='bold '+Math.max(7,Math.round(r*.3))+'px "IBM Plex Sans",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(lab[i],gx,gy+r*.52)}
  const lg=G[0]?3:2;x.font='bold '+Math.max(6,Math.round(Math.min(ch*.08,G[8]*.16)))+'px "IBM Plex Sans",system-ui,sans-serif';x.textAlign='center';x.textBaseline='top';
  for(let i=0;i<5;i++){const lx=G[6]+i*(G[8]+lg);x.fillStyle='#1b1e22';x.fillRect(lx,G[7],G[8],G[9]);x.strokeStyle=b.BRASS[1];x.lineWidth=1;x.strokeRect(lx+.5,G[7]+.5,G[8]-1,G[9]-1);
   x.fillStyle=b.LAMP_C[i];x.globalAlpha=.25;x.fillRect(lx+1,G[7]+1,G[8]-2,G[9]-2);x.globalAlpha=1;if(G[0]){x.fillStyle='#c9ced6';x.fillText(tr(b.LAMPS[i]),lx+G[8]/2,G[7]+G[9]+2)}}
  x.fillStyle='#0a0f0a';x.fillRect(G[10],G[11]-ch*.14,G[13],ch*.4);x.strokeStyle=b.BRASS[1];x.strokeRect(G[10]+.5,G[11]-ch*.14+.5,G[13]-1,ch*.4-1);
  if(G[14]>=0){x.fillStyle='#14171b';x.fillRect(G[14]-cw*.025,ch*.25,cw*.05,ch*.62)}return c}
};
W.BRG=BRG;
})(typeof window!=='undefined'?window:globalThis);
