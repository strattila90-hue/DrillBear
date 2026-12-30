/* Drill Up – v7.25.2: a Tesztüzem valódi gépnézete a Műhelyben, olvadással és robbanással (tulajdonos 2026-12-21, 2. döntés: csak a Műhelyben,
   a valódi gépen, nem a műszaki rajzon). Fizika: core/physics/meltdown.js (MELT), adatok: data/testmode.js (TSTDATA).
   • Nézet: a játék saját géprajza (OUTL + mach, PixiJS-géppel) egy rejtett vászonra, gépi méter-koordinátákban (WSDATA keret, PPM képpont/m),
     onnan a látható #tstC vászonra; a szint és az izzás (GLW) azonnal látszik. Nyugalomban VIEW_FPS-sel frissül, változáskor rögtön.
   • Olvadás (v7.30: fokozatos – a hő a fejtől hátrafelé terjed, a vékony részek előbb; a megolvadó részek alján izzó csepp gyűlik, leszakad, a tócsába csobban): induláskor a gép képe befagy; a befoglaló téglalap oszlopokra bomlik (COL_PX), oszloponként az elemek (fej, gépház, test, váz,
     lánctalp) a saját idejükkel roskadnak (MELT.slump), csepp-zajjal; fehér, majd narancs izzás; alatta nő az olvadt fémtócsa.
   • Robbanás (BOOM_S): villanás és lökéshullám, a megroskadt gép képe 28 töredékre esik (TSTDATA.FRAG), a töredékek MELT szerint repülnek,
     forognak, pattannak, csúsznak és kihűlnek; szikra és füst. A kamera távolodik (ZOOM_OUT), a csarnok falai látszanak.
   • A „kevesebb mozgás” beállításnál a villanás halvány. Képkockánként nincs foglalás: minden puffer előre (a befagyáskor egyszer) készül. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('meltfx');
const D=W.TSTDATA,NF=D.FRAG.length,PPM=40;
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const ease=k=>{k=cl(k,0,1);return k*k*(3-2*k)};
const doc=()=>typeof document!=='undefined'&&document.createElement?document:null;
const mk=(w,h)=>{const d=doc();if(!d)return null;const c=d.createElement('canvas');c.width=w;c.height=h;return c};
const MO={glow:0,ts:0,ph:1,sp:0,sk:.6,dr:false,act:false,lit2:true,lw:()=>[0,0],GL:[],lamp:()=>{},dep:0,heat:0,ht:0,stroke:0,trk:0,pv:1,grip:1,main:1,hyd:.3,alarm:false,brk:0,bkT:0};
const drawM=c=>mach(c,MO);
const OS=new Float32Array(2);
const MFX={dirty:1,vt:0,live:null,lx:null,src:null,sx:null,work:null,wx:null,frz:null,hot:null,heat:null,pud:null,
 bb:new Float32Array(4),gy:2.2,ok:false,
 // oszlopok: forrás-x, szegmensek (felső, magasság, elem) – a befagyáskor egyszer
 nc:0,cs:null,cn:null,seg:null,top:0,
 fr:new Float32Array(NF*4),fcx:new Float32Array(NF),fcy:new Float32Array(NF),
 sp:new Float32Array(D.SPARK_N*5),sm:new Float32Array(D.SMOKE_N*5),
 reset(){MFX.dirty=1;MFX.ok=false;MFX.cs=null},
 // a gép rajza a rejtett vászonra (gépi m -> PPM képpont/m)
 render(ts){const d=W.WSDATA;if(!d||typeof mach!=='function'||typeof OUTL!=='function')return false;const w=Math.round((d.X1-d.X0)*PPM),h=Math.round((d.Y1-d.Y0)*PPM);
  if(!MFX.live){MFX.live=mk(w,h);if(!MFX.live)return false;MFX.lx=MFX.live.getContext('2d',{willReadFrequently:true})}const x=MFX.lx;if(!x)return false;
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);x.setTransform(PPM,0,0,PPM,-d.X0*PPM,-d.Y0*PPM);MO.ts=ts;MO.ht=S.u.f;MO.heat=W.GLW&&W.GLOWP?GLOWP.g(GLW.TE[0]):0;
  try{if(W.SAFE)SAFE(x,()=>OUTL(x,drawM),'tesztüzem');else OUTL(x,drawM)}catch(e){if(W.DBG)DBG.err='meltfx: '+(e.message||e)}x.setTransform(1,0,0,1,0,0);return true},
 // a kép befoglaló téglalapja (képpont) és a talaj (m) – szintváltáskor és befagyáskor (egyszeri visszaolvasás)
 bbox(){const c=MFX.live,x=MFX.lx,d=W.WSDATA;if(!c||!x)return;let a;try{a=x.getImageData(0,0,c.width,c.height).data}catch(e){return}
  const w=c.width,h=c.height;let x0=w,y0=h,x1=-1,y1=-1;for(let y=0;y<h;y+=2){const o=y*w*4;for(let i=0;i<w;i+=2)if(a[o+i*4+3]>40){if(i<x0)x0=i;if(i>x1)x1=i;if(y<y0)y0=y;if(y>y1)y1=y}}
  if(x1<x0){MFX.ok=false;return}MFX.bb[0]=x0;MFX.bb[1]=y0;MFX.bb[2]=x1+2;MFX.bb[3]=Math.min(h,y1+2);MFX.gy=d.Y0+MFX.bb[3]/PPM;MFX.ok=true},
 // olvadás indul: a kép befagy, az oszlopok és a szegmensek elkészülnek
 begin(){const d=W.WSDATA;if(!d)return;if(!MFX.live)MFX.render(0);MFX.bbox();const w=MFX.live?MFX.live.width:0,h=MFX.live?MFX.live.height:0;if(!w)return;
  if(!MFX.src||MFX.src.width!==w){MFX.src=mk(w,h);MFX.work=mk(w,h);MFX.frz=mk(w,h);MFX.hot=mk(w,h);MFX.heat=mk(w,h);MFX.sx=MFX.src.getContext('2d');MFX.wx=MFX.work.getContext('2d')}
  MFX.sx.clearRect(0,0,w,h);MFX.sx.drawImage(MFX.live,0,0);
  const b=MFX.bb,cw=D.COL_PX,nc=Math.max(1,Math.ceil((b[2]-b[0])/cw)),bh=b[3]-b[1],BV=[0,.26,.7,.82,1];
  MFX.nc=nc;MFX.cs=new Float32Array(nc);MFX.cn=new Float32Array(nc);MFX.seg=new Float32Array(nc*12);
  // csepp-zaj: NOISE_SPAN oszloponként új érték, köztük simítva, plusz kis oszlop-eltérés (hullámzó, nem csíkos roskadás)
  const SP=Math.max(1,D.NOISE_SPAN|0),hz=(i,s)=>W.MELT?MELT.h01(i,s):.5;
  for(let c=0;c<nc;c++){const sx=b[0]+c*cw,u=(c+.5)/nc,k=Math.floor(c/SP),f=ease((c-k*SP)/SP),a=hz(k,17),bb=hz(k+1,17);MFX.cs[c]=sx;
   MFX.cn[c]=cl((a+(bb-a)*f)*(1-D.NOISE_JIT)+D.NOISE_JIT*hz(c,29),0,1);
   for(let j=0;j<4;j++){const v0=BV[j],v1=BV[j+1],o=c*12+j*3;MFX.seg[o]=b[1]+v0*bh;MFX.seg[o+1]=(v1-v0)*bh;MFX.seg[o+2]=W.MELT?MELT.band(u,(v0+v1)/2):2}}
  MFX.heatMap(w,h);MFX.pudMap();
  for(let i=0;i<D.SPARK_N;i++)MFX.sp[i*5+4]=0;for(let i=0;i<D.SMOKE_N;i++)MFX.sm[i*5+3]=0},
 // a tócsa képe (egyszer): sötét kéreg, izzó mag sugaras átmenettel, sötétebb salakfoltok és világos erek
 pudMap(){if(!MFX.pud)MFX.pud=mk(D.PUD_W,D.PUD_H);const c=MFX.pud;if(!c)return;const x=c.getContext('2d'),w=c.width,h=c.height;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);
  if(!x.createRadialGradient||!x.ellipse)return;x.save();x.translate(w/2,h/2);x.scale(1,h/w);
  const g=x.createRadialGradient(0,0,0,0,0,w/2);g.addColorStop(0,'#fff0b0');g.addColorStop(.35,'#ffb040');g.addColorStop(.7,'#e0581a');g.addColorStop(.88,'#6a2410');g.addColorStop(1,'rgba(40,22,16,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,w/2,0,6.2832);x.fill();
  for(let i=0;i<14;i++){const a=MELT.h01(i,61)*6.2832,r=w*.42*Math.sqrt(MELT.h01(i,67)),px=Math.cos(a)*r,py=Math.sin(a)*r,rr=w*(.03+.05*MELT.h01(i,71));x.globalAlpha=.35+.3*MELT.h01(i,73);x.fillStyle=MELT.h01(i,79)>.5?'#4a1c0e':'#ffe0a0';x.beginPath();x.arc(px,py,rr,0,6.2832);x.fill()}
  x.restore();x.globalAlpha=1},
 // hőtérkép (egyszer, a befagyáskor): alul sárgásfehér, felfelé vörösbe hűlő színátmenet, rajta forró és hűlő foltok
 heatMap(w,h){const c=MFX.heat;if(!c)return;const x=c.getContext('2d'),b=MFX.bb,y0=b[1],y1=b[3];x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,w,h);
  const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#8a2a10');g.addColorStop(.45,'#d8561c');g.addColorStop(.8,'#ff9a34');g.addColorStop(1,'#ffe2a0');x.fillStyle=g;x.fillRect(0,0,w,h);
  if(x.createRadialGradient)for(let i=0;i<D.HOT_BLOBS;i++){const px=b[0]+(b[2]-b[0])*MELT.h01(i,41),py=y0+(y1-y0)*MELT.h01(i,43),r=6+(b[2]-b[0])*.09*MELT.h01(i,47),hot=MELT.h01(i,53)>.45,
   rg=x.createRadialGradient(px,py,0,px,py,r);rg.addColorStop(0,hot?'rgba(255,236,170,.85)':'rgba(70,16,8,.7)');rg.addColorStop(1,hot?'rgba(255,200,90,0)':'rgba(70,16,8,0)');x.fillStyle=rg;x.fillRect(px-r,py-r,2*r,2*r)}},
 // a megroskadt gép a munkavászonra (t: fázisidő); tócsa-adat: átlagos roskadás
 meltDraw(t){const x=MFX.wx,b=MFX.bb,cw=D.COL_PX,w=MFX.work.width,h=MFX.work.height;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,w,h);
  let top=b[3],sum=0;for(let c=0;c<MFX.nc;c++){const sx=MFX.cs[c],n=MFX.cn[c],u=(c+.5)/MFX.nc;for(let j=0;j<4;j++){const o=c*12+j*3,sh=MFX.seg[o+1];if(sh<=0)continue;const m=MELT.mf(MFX.seg[o+2],t,u);sum+=m;
   MELT.slump(MFX.seg[o],sh,b[3],m,n,OS);if(OS[1]<.5)continue;x.drawImage(MFX.src,sx,MFX.seg[o],cw,sh,sx,OS[0],cw,OS[1]);if(OS[0]<top)top=OS[0]}}
  MFX.top=top;const av=MFX.avg=MFX.nc?sum/(MFX.nc*4):0;
  // izzás (csak a gép képpontjain): rövid fehér villanás, majd a foltos hőtérkép (alul forróbb), az olvadással erősödve – nem egyszínű narancs
  // v7.30: oszloponkénti izzás – a hőfront a fejtől hátrafelé halad (MELT.glow), nem egyszerre izzik fel az egész gép
  x.globalCompositeOperation='source-atop';
  if(MFX.heat)for(let c=0;c<MFX.nc;c++){const u=(c+.5)/MFX.nc,gl=MELT.glow(u,t);if(gl<.01)continue;const m=MELT.mf(MFX.seg[c*12+5],t,u);x.globalAlpha=cl(gl*(D.TINT_A0+(D.TINT_A1-D.TINT_A0)*cl(m/.6,0,1)+D.GLOW_A),0,.75);x.drawImage(MFX.heat,MFX.cs[c],0,cw,h,MFX.cs[c],0,cw,h)}
  x.globalCompositeOperation='source-over';
  // csepp-csíkok: a leginkább folyó oszlopok tetejéről izzó fém fut le a talajig (a tócsába)
  if(t>=D.WHITE_S){x.fillStyle='#ffb04a';const dw=Math.max(1,cw*.4);for(let c=0;c<MFX.nc;c++){const n=MFX.cn[c];if(n<D.DRIP_MIN)continue;const o=c*12,m=MELT.mf(MFX.seg[o+2],t,(c+.5)/MFX.nc);if(m<.15)continue;
   MELT.slump(MFX.seg[o],MFX.seg[o+1],b[3],m,n,OS);const y=OS[0]+OS[1]*.3,l=(b[3]-y)*cl(m*1.4,0,1);if(l<2)continue;x.globalAlpha=D.DRIP_A*cl((n-D.DRIP_MIN)/(1-D.DRIP_MIN)+.3,0,1)*cl(m*2,0,1);x.fillRect(MFX.cs[c]+(cw-dw)/2,y,dw,l)}}
  x.globalAlpha=1;MFX.dripDraw(x)},
 // v7.30: csepegő fém – a megolvadó részek alján csepp gyűlik, leszakad és a tócsába esik (MELT.drip / dripStep); dt s, t fázisidő
 drips(dt,t){if(!(dt>0)||!MFX.cs)return;const b=MFX.bb,cw=D.COL_PX,g=D.G*PPM;MELT.dripStep(dt,b[3],g);if(t<D.WHITE_S)return;
  for(let c=0;c<MFX.nc;c++){const u=(c+.5)/MFX.nc;let best=-1,bm=0;for(let j=0;j<3;j++){const o=c*12+j*3;if(MFX.seg[o+1]<=0)continue;const m=MELT.mf(MFX.seg[o+2],t,u),e=D.EL[MFX.seg[o+2]|0],k=e?m/Math.max(e[3],1e-6):0;if(k>D.DRIP_ON&&k<D.DRIP_OFF&&k*(1-k)>bm){bm=k*(1-k);best=j}}
   if(best<0)continue;MFX.dk=(MFX.dk+1)|0;if(MELT.h01(MFX.dk,91)>=D.DRIP_RATE*dt*4*bm)continue;const o=c*12+best*3,m=MELT.mf(MFX.seg[o+2],t,u);MELT.slump(MFX.seg[o],MFX.seg[o+1],b[3],m,MFX.cn[c],OS);
   const y=OS[0]+OS[1];if(y>=b[3]-2)continue;MELT.drip(MFX.cs[c]+cw*(.2+.6*MELT.h01(MFX.dk,93)),y,D.DRIP_R0+(D.DRIP_R1-D.DRIP_R0)*MELT.h01(MFX.dk,97))}},
 dk:0,
 dripDraw(x){const P=MELT.DP;for(let i=0;i<D.DRIP_N;i++){const o=i*6,st=P[o+4];if(st===0)continue;const px=P[o],py=P[o+1],r=P[o+3],a=P[o+5];
   if(st===1){const k=cl(a/D.DRIP_GROW_S,0,1),rr=r*(.35+.65*k);x.fillStyle='#e8661e';x.beginPath();x.moveTo(px-rr*.7,py);x.quadraticCurveTo(px,py+rr*2.6*k,px+rr*.7,py);x.fill();x.fillStyle='#ffd27a';x.beginPath();x.arc(px,py+rr*1.3*k,rr*.55,0,6.2832);x.fill()}
   else if(st===2){const st2=1+Math.min(2.2,P[o+2]*.006);x.fillStyle='#ff9a2e';x.beginPath();if(x.ellipse)x.ellipse(px,py,r,r*st2,0,0,6.2832);else x.arc(px,py,r,0,6.2832);x.fill();x.fillStyle='#fff1b8';x.beginPath();x.arc(px,py+r*.3,r*.5,0,6.2832);x.fill()}
   else{const k=cl(a/D.SPLASH_S,0,1);x.globalAlpha=1-k;x.fillStyle='#ffb04a';x.beginPath();if(x.ellipse)x.ellipse(px,py-.5,r*(1.2+2.4*k),r*.6,0,0,6.2832);else x.arc(px,py,r*(1+k),0,6.2832);x.fill();
    x.fillRect(px-r*(1+3*k),py-r*(1+5*k)+k*k*r*4,1.2,1.2);x.fillRect(px+r*(1+3*k),py-r*(1+4*k)+k*k*r*4,1.2,1.2);x.globalAlpha=1}}},
 // robbanás: a megroskadt kép befagy, 28 töredék a befoglaló téglalapból (a roskadt felső széltől a talajig)
 boom(){const b=MFX.bb,w=MFX.work.width,h=MFX.work.height,d=W.WSDATA,f=MFX.frz.getContext('2d'),hx=MFX.hot.getContext('2d');
  f.clearRect(0,0,w,h);f.drawImage(MFX.work,0,0);hx.clearRect(0,0,w,h);hx.drawImage(MFX.work,0,0);hx.globalCompositeOperation='source-atop';hx.globalAlpha=.85;if(MFX.heat)hx.drawImage(MFX.heat,0,0);else{hx.fillStyle='#ff9a30';hx.fillRect(0,0,w,h)}hx.globalAlpha=1;hx.globalCompositeOperation='source-over';
  const y0=Math.min(MFX.top,b[3]-8),bw=b[2]-b[0],bh=b[3]-y0;
  for(let i=0;i<NF;i++){const q=D.FRAG[i],o=i*4;MFX.fr[o]=b[0]+q[0]*bw;MFX.fr[o+1]=y0+q[1]*bh;MFX.fr[o+2]=Math.max(1,(q[2]-q[0])*bw);MFX.fr[o+3]=Math.max(1,(q[3]-q[1])*bh);
   MFX.fcx[i]=d.X0+(MFX.fr[o]+MFX.fr[o+2]/2)/PPM;MFX.fcy[i]=d.Y0+(MFX.fr[o+1]+MFX.fr[o+3]/2)/PPM}
  const ex=d.X0+(b[0]+bw/2)/PPM,ey=MFX.gy-.6;MELT.init(MFX.fcx,MFX.fcy,ex,ey,MFX.gy,(Date.now()&1023)+1);
  for(let i=0;i<D.SPARK_N;i++){const o=i*5,a=-Math.PI*Math.random(),v=6+14*Math.random();MFX.sp[o]=ex+(Math.random()-.5)*4;MFX.sp[o+1]=ey;MFX.sp[o+2]=Math.cos(a)*v;MFX.sp[o+3]=Math.sin(a)*v;MFX.sp[o+4]=.6+Math.random()*.9}
  for(let i=0;i<D.SMOKE_N;i++){const o=i*5;MFX.sm[o]=ex+(Math.random()-.5)*8;MFX.sm[o+1]=MFX.gy-.5-Math.random()*2;MFX.sm[o+2]=.8+Math.random()*1.2;MFX.sm[o+3]=3+Math.random()*3;MFX.sm[o+4]=(Math.random()-.5)*1.2}},
 // képkocka (dt s): rejtett munka mindig (a robbanás akkor is a helyén indul, ha a nézet épp nem látszik), rajz csak látható vásznon
 frame(dt){if(!W.TST||!TST.on)return;const busy=W.MELT&&MELT.t>=0,t=busy?MELT.t:-1;
  if(!busy){MFX.vt+=dt;if(MFX.dirty||MFX.vt>=1/D.VIEW_FPS){const c=MFX.cv();if(!c)return;MFX.vt=0;const nb=MFX.dirty;MFX.dirty=0;if(MFX.render(Date.now())&&(nb||!MFX.ok))MFX.bbox()}}
  else{if(!MFX.cs)MFX.begin();if(!MFX.cs)return;if(t<D.BOOM_S){MFX.drips(Math.min(dt,D.MAX_DT),t);MFX.meltDraw(t)}else if(!MELT.armed)MFX.boom();MFX.parts(dt,t)}
  const c=MFX.cv();if(c)MFX.paint(c,t)},
 cv(){const d=doc();if(!d||!d.getElementById)return null;const c=d.getElementById('tstC');if(!c||!c.getContext)return null;return c},
 // szikra és füst (m, s)
 parts(dt,t){if(t<D.BOOM_S)return;const g=D.G;for(let i=0;i<D.SPARK_N;i++){const o=i*5;if(MFX.sp[o+4]<=0)continue;MFX.sp[o+3]+=g*dt;MFX.sp[o]+=MFX.sp[o+2]*dt;MFX.sp[o+1]+=MFX.sp[o+3]*dt;MFX.sp[o+4]-=dt;if(MFX.sp[o+1]>MFX.gy){MFX.sp[o+1]=MFX.gy;MFX.sp[o+3]*=-.3}}
  for(let i=0;i<D.SMOKE_N;i++){const o=i*5;if(MFX.sm[o+3]<=0)continue;MFX.sm[o+1]-=.9*dt;MFX.sm[o]+=MFX.sm[o+4]*dt;MFX.sm[o+2]+=.5*dt;MFX.sm[o+3]-=dt}},
 // a látható vászon: csarnok, tócsa, gép / töredékek, villanás, lökéshullám
 paint(c,t){const d=W.WSDATA;if(!d)return;const dpr=Math.min(2,W.devicePixelRatio||1),cw=Math.max(1,Math.round((c.clientWidth||300)*dpr)),ch=Math.max(1,Math.round((c.clientHeight||180)*dpr));
  if(c.width!==cw)c.width=cw;if(c.height!==ch)c.height=ch;const x=c.getContext('2d');if(!x)return;
  const bt=t-D.BOOM_S,z=bt>0?1+(D.ZOOM_OUT-1)*ease(bt/D.ZOOM_S):1,s0=Math.min(cw/(d.X1-d.X0),ch/(d.Y1-d.Y0))/* alacsony ablakban a magasság a szűkebb */,s=s0*z,e=bt>0?ease(bt/D.ZOOM_S):0,
   camX=(d.X0+d.X1)/2+((D.WALL_L+D.WALL_R)/2-(d.X0+d.X1)/2)*e,camY=(d.Y0+d.Y1)/2+((MFX.gy-.3*ch/s)-(d.Y0+d.Y1)/2)*e,
   ox=cw/2-camX*s,oy=ch/2-camY*s,gyp=MFX.gy*s+oy;
  x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.fillStyle='#141920';x.fillRect(0,0,cw,ch);
  x.fillStyle='#221d17';x.fillRect(0,gyp,cw,ch-gyp);x.fillStyle='#5a4a36';x.fillRect(0,gyp-1,cw,2*dpr);
  if(bt>0){x.globalAlpha=e;x.fillStyle='#2c323c';x.fillRect(D.WALL_L*s+ox-6*dpr,D.CEIL*s+oy,6*dpr,gyp-(D.CEIL*s+oy));x.fillRect(D.WALL_R*s+ox,D.CEIL*s+oy,6*dpr,gyp-(D.CEIL*s+oy));x.fillRect(D.WALL_L*s+ox-6*dpr,D.CEIL*s+oy-6*dpr,(D.WALL_R-D.WALL_L)*s+12*dpr,6*dpr);x.globalAlpha=1}
  const k=s/PPM,ix=d.X0*s+ox,iy=d.Y0*s+oy;
  if(t<0){if(MFX.live)x.drawImage(MFX.live,ix,iy,MFX.live.width*k,MFX.live.height*k);return}
  // tócsa: sötét kéreg, rajta az izzó fém (a hővel halványul)
  const ht=t<D.BOOM_S?1:MELT.heat(t),pw=(MFX.bb[2]-MFX.bb[0])*k*.5*(.15+.9*cl((MFX.avg||0)/.6,0,1)+Math.min(D.PUD_DRIP_MAX,(W.MELT?MELT.dl:0)*D.PUD_DRIP)),pcx=ix+(MFX.bb[0]+MFX.bb[2])/2*k,ph=Math.max(2,pw*.07);
  if(t>=D.WHITE_S&&pw>1&&x.ellipse){x.fillStyle='#2e221a';x.beginPath();x.ellipse(pcx,gyp,pw,ph,0,0,6.2832);x.fill();if(MFX.pud){x.globalAlpha=ht;x.drawImage(MFX.pud,pcx-pw*.95,gyp-ph*.85,pw*1.9,ph*1.7)}x.globalAlpha=1}
  if(t<D.BOOM_S){x.drawImage(MFX.work,ix,iy,MFX.work.width*k,MFX.work.height*k);return}
  // töredékek
  const S=MELT.S;for(let i=0;i<NF;i++){const o=i*MELT.ST,q=i*4,fx=S[o]*s+ox,fy=S[o+1]*s+oy,a=S[o+4],co=Math.cos(a)*k,si=Math.sin(a)*k,sw=MFX.fr[q+2],sh=MFX.fr[q+3];
   // a darab alja a talajon nyugszik (y a darab középpontja; a talajra érve fél magasságot emelünk)
   x.setTransform(co,si,-si,co,fx,Math.min(fy,gyp-sh*k*.5));x.globalAlpha=1;x.drawImage(MFX.frz,MFX.fr[q],MFX.fr[q+1],sw,sh,-sw/2,-sh/2,sw,sh);
   if(ht>.02){x.globalAlpha=ht;x.drawImage(MFX.hot,MFX.fr[q],MFX.fr[q+1],sw,sh,-sw/2,-sh/2,sw,sh)}}
  x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;
  // füst, szikra
  x.fillStyle='#3a3632';for(let i=0;i<D.SMOKE_N;i++){const o=i*5,l=MFX.sm[o+3];if(l<=0)continue;x.globalAlpha=cl(l/4,0,.55);x.beginPath();x.arc(MFX.sm[o]*s+ox,MFX.sm[o+1]*s+oy,MFX.sm[o+2]*s,0,6.2832);x.fill()}
  x.globalAlpha=1;x.strokeStyle='#ffd070';x.lineWidth=Math.max(1,1.5*dpr);x.beginPath();for(let i=0;i<D.SPARK_N;i++){const o=i*5;if(MFX.sp[o+4]<=0)continue;const px=MFX.sp[o]*s+ox,py=MFX.sp[o+1]*s+oy;x.moveTo(px,py);x.lineTo(px-MFX.sp[o+2]*s*.03,py-MFX.sp[o+3]*s*.03)}x.stroke();
  // villanás és lökéshullám („kevesebb mozgás” mellett halvány villanás)
  const rm=!!(W.NAT&&NAT.reduced&&NAT.reduced());if(bt<D.FLASH_S){x.globalAlpha=(1-bt/D.FLASH_S)*(rm?.25:.9);x.fillStyle='#fff6dc';x.fillRect(0,0,cw,ch)}
  if(bt<D.RING_S){const r=D.RING_M*s*ease(bt/D.RING_S);x.globalAlpha=1-bt/D.RING_S;x.strokeStyle='#ffd890';x.lineWidth=4*dpr;x.beginPath();x.arc(pcx,gyp-.6*s,Math.max(1,r),0,6.2832);x.stroke()}
  x.globalAlpha=1}
};
W.MFX=MFX;
})(typeof window!=='undefined'?window:globalThis);
