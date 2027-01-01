/* DrillUp – „Dioráma” (HD-2D) utófeldolgozás, v6.00. Csak Dioráma témában fut (js/theme.js).
   Képkockánként, a játékvilág megrajzolása után (drawF), a kijelzők előtt:
   1. a pufferben (alacsony felbontás, CSS-képpontban): lebegő részecskék (por / parázs / spóra), színtónus, vignetta;
   2. a puffer élesen, pixelesen felnagyítva a valódi vászonra;
   3. teljes felbontásban: meleg halo a fényforrások körül (bloom), makett-homály a kép felső és alsó sávjában (tilt-shift).
   Nincs allokáció a képkockában: a részecskék előre lefoglalt Float32Array-ben, a színek előre összerakott szövegek,
   a vignetta-gradiens és a homály-kép gyorsítótárazott. Paraméterek: data/theme.js (THEMEDATA). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2dfx');
const D=W.THEMEDATA,P=D.PAL,N=D.PART_N,F=6;/* részecske: x, y, vx, vy, élet (0..1), mag */
const rgb=s=>'rgb('+s+')';
const C_DUST=rgb(P.dust),C_EMB=rgb(P.ember),C_EMBH=rgb(P.emberHi),C_SPORE=rgb(P.spore),
 C_DAY=rgb(P.gradeDay),C_NIGHT=rgb(P.gradeNight),C_DEEP=rgb(P.gradeDeep),C_VIG0='rgba('+P.vig+',0)',C_VIG1='rgba('+P.vig+',1)';
const cl=(v,a,b)=>v<a?a:v>b?b:v;
/* v7.08: Diagnosztika-szakaszjelölő (js/fprof.js, 1. csatorna) – mérésen kívül egyetlen feltétel */
const FM=k=>{const F=W.FPR;if(F&&F.on)F.mark(1,k)};
const fr=s=>{const v=Math.sin(s*12.9898+78.233)*43758.5453;return v-Math.floor(v)};
// részecske-fajták
const K_DUST=0,K_EMB=1,K_SPORE=2;
const HDFX={lt0:0,lt1:0,
 p:new Float32Array(N*F),seed:1,kind:-1,lx:NaN,ly:NaN,
 vg:null,vgK:-1,vgX:null,bl:null,blx:null,spr:null,
 flush(){HDFX.vg=null;HDFX.vgK=-1;HDFX.vgX=null;HDFX.bl=null;HDFX.blx=null;HDFX.kind=-1},
 q(){return W.Gov?Gov.q:2},
 n(){return Math.round(N*((HDFX.q()<=0)?D.PART_LOW:1))},
 // a környezet: felszín, föld alatt, forró mélység, biolumineszcens zóna
 env(ry,T){if(T>D.HOT_C)return K_EMB;if(typeof LY!=='undefined'&&LY[6]&&ry>=LY[6][1]&&ry<LY[6][2])return K_SPORE;return K_DUST},
 spawn(i,w,h,k,anyY){const p=HDFX.p,o=i*F,s=HDFX.seed++;p[o]=fr(s)*w;p[o+5]=fr(s+.5);
  if(k===K_EMB){p[o+1]=anyY?fr(s+.3)*h:h*(.75+fr(s+.3)*.3);p[o+2]=(fr(s+.7)-.5)*14;p[o+3]=-(18+fr(s+.9)*38)}
  else if(k===K_SPORE){p[o+1]=fr(s+.3)*h;p[o+2]=(fr(s+.7)-.5)*8;p[o+3]=-(3+fr(s+.9)*7)}
  else{p[o+1]=fr(s+.3)*h;p[o+2]=(fr(s+.7)-.5)*9;p[o+3]=(fr(s+.9)-.4)*6}
  p[o+4]=anyY?fr(s+.2):0},
 /* 1. a pufferben: részecskék, tónus, vignetta. x: a puffer, w×h: a látható világ CSS-képpontban */
 pre(x,V,T,w,h,hv){const dpw=THEME.dpw,dt=cl(V.dt||0,0,.05),day=cl(V.day==null?1:V.day,0,1),sky=V.Ys>0;
  x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;
  // részecskék (a kamerával együtt mozognak, mintha a világban lebegnének)
  const k=sky&&V.ry<1?K_DUST:HDFX.env(V.ry,T),n=HDFX.n(),p=HDFX.p,KZ=(V.K||1)*(LOOK_Z(V));
  if(k!==HDFX.kind){HDFX.kind=k;for(let i=0;i<N;i++)HDFX.spawn(i,w,hv,k,true);HDFX.lx=V.rx;HDFX.ly=V.ry}
  let sx=(HDFX.lx-V.rx)*KZ,sy=(HDFX.ly-V.ry)*KZ;HDFX.lx=V.rx;HDFX.ly=V.ry;if(!(Math.abs(sx)<200&&Math.abs(sy)<200)){sx=0;sy=0}
  const hot=k===K_EMB,col=hot?C_EMB:k===K_SPORE?C_SPORE:C_DUST,life=hot?1.6:6,ts=V.ts||0;
  x.globalCompositeOperation=hot||k===K_SPORE?'lighter':'source-over';x.fillStyle=col;
  for(let i=0;i<n;i++){const o=i*F;p[o]+=p[o+2]*dt+sx;p[o+1]+=p[o+3]*dt+sy;p[o+4]+=dt/life;
   if(p[o+4]>=1||p[o]<-8||p[o]>w+8||p[o+1]<-8||p[o+1]>hv+8){HDFX.spawn(i,w,hv,k,false);continue}
   const lf=p[o+4],fade=lf<.15?lf/.15:lf>.75?(1-lf)/.25:1,tw=.65+.35*Math.sin(ts*.004+p[o+5]*40);
   const a=fade*tw*(hot?.9:k===K_SPORE?.7:sky&&day>.5?.35:.45);if(a<=.02)continue;x.globalAlpha=a;
   const z=Math.max(1,Math.round((hot?1.6:1.2+p[o+5])*dpw)),X=Math.round(p[o]*dpw),Y=Math.round(p[o+1]*dpw);x.fillRect(X,Y,z,z);
   if(hot&&p[o+5]>.6){x.fillStyle=C_EMBH;x.fillRect(X,Y,Math.max(1,z-1),Math.max(1,z-1));x.fillStyle=col}}
  x.globalAlpha=1;x.globalCompositeOperation='source-over';
  // színtónus: nappal meleg, éjjel hűvös kék; a mélyben meleg borostyán, forróságnál erősebb
  x.setTransform(dpw,0,0,dpw,0,0);x.globalCompositeOperation='soft-light';
  const hp=sky&&day<.998&&V.hp&&V.hp.length>1?V.hp:null;
  if(hp){/* v8.67: éjjel, domboldalon a színtónus határa a terepet követi; a vízszintes él kettévágta a képet */if(day>.002){HDFX.part(x,hp,0);x.globalAlpha=D.GRADE_A*day;x.fillStyle=C_DAY;x.fill()}HDFX.part(x,hp,0);x.globalAlpha=D.GRADE_A*1.4*(1-day);x.fillStyle=C_NIGHT;x.fill();HDFX.part(x,hp,hv);x.globalAlpha=D.GRADE_A;x.fillStyle=C_DAY;x.fill()}
  else if(sky){const ys=cl(V.Ys,0,hv);/* v8.28: a nulla erősségű réteg kimarad */if(day>.002){x.globalAlpha=D.GRADE_A*day;x.fillStyle=C_DAY;x.fillRect(0,0,w,ys)}if(day<.998){x.globalAlpha=D.GRADE_A*1.4*(1-day);x.fillStyle=C_NIGHT;x.fillRect(0,0,w,ys)}
   x.globalAlpha=D.GRADE_A;x.fillStyle=C_DAY;x.fillRect(0,ys,w,hv-ys)}
  else{x.globalAlpha=D.GRADE_A*(1+cl(T/4000,0,.6));x.fillStyle=C_DEEP;x.fillRect(0,0,w,hv)}
  x.globalAlpha=1;x.globalCompositeOperation='source-over';
  // vignetta (a látható rész közepére); a gradiens csak méretváltáskor készül újra
  const key=Math.round(w)*100003+Math.round(hv);if(HDFX.vgK!==key||HDFX.vgX!==x){const cx=w/2,cy=hv/2,R=Math.hypot(cx,cy),g=x.createRadialGradient(cx,cy,R*D.VIG_IN,cx,cy,R*1.05);
   g.addColorStop(0,C_VIG0);g.addColorStop(1,C_VIG1);HDFX.vg=g;HDFX.vgK=key;HDFX.vgX=x}
  x.globalAlpha=D.VIG_A;x.fillStyle=HDFX.vg;x.fillRect(0,0,w,hv);x.globalAlpha=1},
 // a terepvonal fölötti (to = 0) vagy alatti (to = a kép alja) rész körvonala; hp: 6 képpontonként a talaj magassága
 part(x,hp,to){const n=hp.length,e=to>0?to+5:-5;x.beginPath();x.moveTo(0,hp[0]);for(let i=1;i<n;i++)x.lineTo(i*6,hp[i]);x.lineTo((n-1)*6,e);x.lineTo(0,e);x.closePath()},
 // meleg halo-folt (egyszer készül)
 sprite(){if(HDFX.spr)return HDFX.spr;const s=document.createElement('canvas');s.width=s.height=96;const c=s.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48);
  g.addColorStop(0,'rgba('+P.warm+',1)');g.addColorStop(.35,'rgba('+P.warm+',.45)');g.addColorStop(1,'rgba('+P.warm+',0)');c.fillStyle=g;c.fillRect(0,0,96,96);HDFX.spr=s;return s},
 /* a homálysáv maszkja: y0-nál TILT_A átlátszatlanság, y1 felé (1−u)^1,6 szerint halványul – csak méretváltáskor készül */
 mask(g,y0,y1){const gr=g.createLinearGradient(0,y0,0,y1),n=D.TILT_STOPS;for(let i=0;i<=n;i++){const u=i/n;gr.addColorStop(u,'rgba(0,0,0,'+(D.TILT_A*Math.pow(1-u,1.6)).toFixed(4)+')')}return gr},
 /* 2–3. a puffer a vászonra, majd halo és makett-homály. Visszaadja a valódi vászon rajzkörnyezetét (a kijelzők ide kerülnek).
    v7.08: ha a világ már magán a vásznon készült (THEME.wctx, azonos méret), nincs másolás; a makett-homály forrása (a kicsinyített sávok)
    ezért a halo ELŐTT készül – így a képpontok ugyanazok, mint a pufferes úton (ott a puffert a halo nem érintette) */
 post(cv,bx,V,LT,T){const m=cv.getContext('2d',{alpha:false}),b=bx.canvas,dpw=THEME.dpw;if(!m||!b)return null;
  const W0=b.width/dpw,H0=b.height/dpw,hv=cl(H0-((W.HUDB||0)),40,H0);
  FM(0);HDFX.pre(bx,V,T,W0,H0,hv);
  FM(1);if(b!==cv){m.setTransform(1,0,0,1,0,0);m.globalAlpha=1;m.globalCompositeOperation='source-over';m.imageSmoothingEnabled=false;m.drawImage(b,0,0,cv.width,cv.height)}m.imageSmoothingEnabled=true;
  const q=HDFX.q(),k=cv.width/b.width;
  // makett-homály, 1. fele: a két homályos sáv kicsinyítve és maszkolva a kis képre (a forrás még halo nélküli)
  FM(3);let tl=false,bw=0,bh=0,sy=0,tb=0,bb=0,hp=0,t1=0,b0=0,b1=0;const fx=W.FXG,tOn=q>=1&&!(W.GPUB&&GPUB.off('tilt'))&&!(fx&&fx.tiltOff())&&!(W.WGL&&W.WGL.tilt)/* mélyben a kőzettel együtt a videokártyán készül (js/wchunkgl.js) */;/* v7.16: egy 1 képpontos olvasás a homály előtt – a böngésző addig felgyűlt rajzmunkájának kivárása így külön sorba kerül (Diagnosztika, effekt-őr), nem a homályéba; a teljes munka nem nő, csak előbb történik */if(tOn&&HDFX.blx){FM(4);if(fx)fx.b();HDFX.blx.drawImage(b,0,0,1,1,0,0,1,1);if(fx)fx.we();FM(3)}if(fx)fx.b();const bl=tOn?HDFX.tilt0(b,cv,V,H0,hv):null;if(fx)fx.e(0);/* v7.09 (d) GPU-bontás: 1. szakasz */
  if(bl){tl=true;const R=HDFX.TR;bw=R[0];bh=R[1];sy=R[2];tb=R[3];bb=R[4];hp=R[5];t1=R[6];b0=R[7];b1=R[8]}
  // halo a fényforrások körül (a világ transzformációjával, teljes felbontásban)
  /* a világ transzformációja: dpw·zo, és ha a koppintásos nagyítás (ZM) él, annak szorzója és eltolása is */
  FM(2);const zo=V.zo>0&&isFinite(V.zo)?V.zo:1,zm=W.ZM&&ZM.az>0&&isFinite(ZM.az)?ZM:null,s=k*dpw*zo,zz=zm?zm.az:1;
  if(fx)fx.b();if(q>=1&&LT&&LT.length&&!(fx&&fx.bloomOff())){m.setTransform(s*zz,0,0,s*zz,zm?s*zm.atx:0,zm?s*zm.aty:0);m.globalCompositeOperation='screen';const sp=HDFX.sprite();
   for(let i=0;i<LT.length;i++){if(HDFX.lt1>0&&i>=HDFX.lt0-1&&i<HDFX.lt1)continue;/* v6.03: a gép lámpái (az első fényszóró is) nem kapnak halót – a gép elejét elmosta */const l=LT[i],r=l.r*D.BLOOM_R,a=cl(l.i*D.BLOOM_A,0,1);if(a<.01)continue;m.globalAlpha=a;m.drawImage(sp,l.x-r,l.y-r,r*2,r*2)}
   m.globalAlpha=1;m.globalCompositeOperation='source-over';m.setTransform(1,0,0,1,0,0)}if(fx)fx.e(1);
  HDFX.lt0=HDFX.lt1=0;// a gép lámpáinak tartománya képkockánként újra beállítódik (index.html, VL.light)
  // makett-homály, 2. fele: sávonként egyetlen nagyított másolás a vászonra
  FM(3);if(fx)fx.b();if(tl){m.setTransform(1,0,0,1,0,0);m.globalAlpha=1;m.globalCompositeOperation='source-over';if(t1>0)m.drawImage(bl,0,0,bw,tb*sy,0,0,cv.width,tb);if(b1>b0)m.drawImage(bl,0,(hp-bb)*sy,bw,bb*sy,0,hp-bb,cv.width,bb);m.globalAlpha=1}if(fx){fx.e(0);fx.end()}
  if(W.PHO)PHO.grain(m,cv.width,cv.height,k*dpw,V.ts,'world');/* v8.21: filmszemcse, a kijelzők előtt (render/photo.js) */
  if(b===cv){if(THEME.sv){m.restore();THEME.sv=0}m.setTransform(1,0,0,1,0,0);m.globalAlpha=1;m.globalCompositeOperation='source-over';m.imageSmoothingEnabled=true}/* a kijelzők ugyanabból az állapotból indulnak, mint a pufferes úton */
  return m},
 TR:new Float64Array(9),// a makett-homály méretei a két fél között (nincs képkockánkénti foglalás)
 /* makett-homály, 1. fele: a kicsinyített puffer simítva, a sávokban halványítva – a kis kép (vagy null) */
 tilt0(b,cv,V,H0,hv){const ds=D.TILT_DS*(W.FXG?FXG.tiltK():1)/* v7.16: az effekt-őr visszavett szintje */,bw=Math.max(8,Math.round(b.width/ds)),bh=Math.max(8,Math.round(b.height/ds));
  if(!HDFX.bl){HDFX.bl=document.createElement('canvas');HDFX.blx=null}const bl=HDFX.bl;if(bl.width!==bw||bl.height!==bh){bl.width=bw;bl.height=bh}
  if(!HDFX.blx)HDFX.blx=bl.getContext('2d');const g=HDFX.blx;if(!g)return null;g.imageSmoothingEnabled=true;
  const zo=V.zo>0&&isFinite(V.zo)?V.zo:1,sy=bh/cv.height,k2=cv.height/H0,hp=hv*k2,
   /* v6.13: a sávok a gép körüli védett zónáig érhetnek (THEMEDATA.TILT_SAFE_M): a gép és a fúrófej környéke mindig tűéles; TILT_Q lépcsőben (ritka maszk-újraépítés) */
   sz=Number.isFinite(V.cy)&&V.K>0?V.cy*zo:-1,sm=(V.K||0)*D.TILT_SAFE_M*zo,qq=D.TILT_Q,
   tb=sz>0?Math.max(0,Math.min(hp*D.TILT_TOP,Math.floor((sz-sm)*k2/qq)*qq)):hp*D.TILT_TOP,bb=sz>0?Math.max(0,Math.min(hp*D.TILT_BOT,Math.floor((hp-(sz+sm)*k2)/qq)*qq)):hp*D.TILT_BOT;
  /* v6.11: csak a két homályos sávot kicsinyítjük (eddig a teljes puffert, képkockánként – ez volt az egyik fő lassító) */
  const ky=b.height/bh,t1=Math.min(bh,Math.ceil(tb*sy)+2),b0=Math.max(0,Math.floor((hp-bb)*sy)-2),b1=Math.min(bh,Math.ceil(hp*sy)+2);
  if(t1>0)g.drawImage(b,0,0,b.width,t1*ky,0,0,bw,t1);if(b1>b0)g.drawImage(b,0,b0*ky,b.width,(b1-b0)*ky,0,b0,bw,b1-b0);
  /* v6.13: lágy maszk a kicsi képen (a lépcsős halványítás helyett folytonos, ugyanazzal a görbével), sávonként egyetlen nagyított másolás */
  const gk=bw*7+bh*13+Math.round(tb*sy)*17+Math.round(bb*sy)*19+Math.round(hp*sy)*23;if(HDFX.tgK!==gk){HDFX.tgK=gk;HDFX.tgT=HDFX.mask(g,0,tb*sy);HDFX.tgB=HDFX.mask(g,hp*sy,(hp-bb)*sy)}
  g.globalCompositeOperation='destination-in';if(t1>0){g.fillStyle=HDFX.tgT;g.fillRect(0,0,bw,t1)}if(b1>b0){g.fillStyle=HDFX.tgB;g.fillRect(0,b0,bw,b1-b0)}g.globalCompositeOperation='source-over';
  const R=HDFX.TR;R[0]=bw;R[1]=bh;R[2]=sy;R[3]=tb;R[4]=bb;R[5]=hp;R[6]=t1;R[7]=b0;R[8]=b1;return bl}
};
// a nagyítás (LOOK) a világ léptékét is változtatja – a részecskék a kamerával így mozognak együtt
function LOOK_Z(V){const z=W.LOOK&&W.LOOK.zo;return z>0&&isFinite(z)?z:1}
W.HDFX=HDFX;
})(typeof window!=='undefined'?window:globalThis);
