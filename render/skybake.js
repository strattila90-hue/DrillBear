/* Drill Up – v7.16 F1: előre kisütött égsáv (a felszín és depó teljesítményterve, 1. lépés).
   A Pixi égbolt-menet (js/gfxsurf.js) eddig minden képkockában WebGL-ben renderelt, majd a sávot drawImage(G.view)-val
   visszamásolta a Canvas2D pufferbe: ez szinkron GPU-várakozás volt (mérve 13–22 ms swiftshaderen, ebből a másolás 9,6 ms).
   Most a négy hegy- és erdőréteg, a felhők és a holdsarló EGYSZER sül 2D vászonra a meglévő Pixi-menetből
   (kulcs: a napszak DQ lépcsője és a lépték), képkockánként csak sima 2D drawImage megy (rétegenként 1, felhőnként 1, hold 1).
   - Rétegvászon: n periódus egymás mellett (n·tw ≥ látható szélesség + tw), így a parallaxis egyetlen kivágott drawImage, nincs csempevarrat.
   - Újrasütés legfeljebb egy elem / képkocka (nincs kiugrás); addig a régi kép (enyhén nyújtva) marad.
   - A 2D vásznak a WebGL-kontextus elvesztését is túlélik (nem kell újrasütni).
   Képkockánként nincs foglalás: a vásznak, kulcsok és állapotok egyszer készülnek; méretváltáskor a vászon csak átméreteződik. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('skybake');
const D=W.GSDATA,DQ=32,L4=['far','mt','wood','pine'],TOL=.08;
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const md=(a,m)=>m>0?((a%m)+m)%m:0;
const mk=()=>{const d=W.document;if(!d||!d.createElement)return null;const c=d.createElement('canvas');c.width=c.height=1;const g=c.getContext&&c.getContext('2d');return g?{c,g,ok:false,dq:-1,k:0,tw:0,th:0,n:0,w:0}:null};
const SKB={on:true,L:[],cld:null,moon:null,st:{bake:0,draws:0,fb:0},
 init(){if(SKB.L.length)return true;for(let i=0;i<4;i++){const o=mk();if(!o)return false;SKB.L.push(o)}SKB.cld=mk();SKB.moon=mk();return!!(SKB.cld&&SKB.moon)},
 // a réteg mérete (CSS-képpont) a jelenlegi nagyításnál – ugyanaz a képlet, mint a GSURF.sky-ban
 dim(i,zo,C,o){const S=W.GSURF,T=S.ly[i],tw0=T.texture.width||1024,th0=T.texture.height||256,sc=W.HSKY&&HSKY.lz?HSKY.lz(zo,i):zo>=1?Math.pow(zo,C.LZ[i]-1):1,
  th=C.H[L4[i]]*D.SKY_HMUL[i]*sc,k=th/th0;o.th=th;o.tw=tw0*k;o.sc=sc;o.tk=k},
 // a Pixi-gyökér (GSURF.sky0) kirajzolása a vászonra, darabokban (a G.view legfeljebb a világ-puffer méretű)
 grab(o,wD,hD,kk){const S=W.GSURF,G=W.GFX,r=S.sky0;if(wD<1||hD<1||hD>S.Hd)return false;if(o.c.width!==wD||o.c.height!==hD){o.c.width=wD;o.c.height=hD}else o.g.clearRect(0,0,wD,hD);
  for(let x0=0;x0<wD;x0+=S.Wd){const cw=Math.min(S.Wd,wD-x0);r.scale.set(kk,kk);r.position.set(-x0,0);G.app.renderer.render(r);G.frames++;o.g.drawImage(G.view,0,0,cw,hD,x0,0,cw,hD)}return true},
 hideAll(){const S=W.GSURF;for(let i=0;i<4;i++){S.ly[i].visible=false;S.lu[i].visible=false;S.hz[i].visible=false}for(let i=0;i<S.cs.length;i++)S.cs[i].visible=false;S.moonS.visible=S.moonM.visible=false},
 showAll(){const S=W.GSURF;for(let i=0;i<4;i++)S.ly[i].visible=true},
 // egy réteg sütése (a GSURF.sky réteg-ágának másolata, y=0-ra, n periódus szélesen)
 bakeL(i,dq,zo,w,C){const S=W.GSURF,o=SKB.L[i],day=dq/(DQ-1),q=SKB.T2;SKB.dim(i,zo,C,q);const tw=q.tw,th=q.th,k=q.tk;if(!(tw>1&&th>1))return false;
  const twD=Math.max(1,Math.round(tw*S.k)),kk=twD/tw,n=Math.ceil(w/tw)+1,thD=Math.ceil(th*kk),pd=D.SKY_TILE_PAD,l=L4[i];
  SKB.hideAll();const T=S.ly[i],U=S.lu[i],H=S.hz[i],lc=S.lc[i],cc=S.mix(lc[0],lc[1],day),g=D.GAIN[D.SKY_TEX[i]];
  T.visible=true;T.x=0;T.y=pd;T.width=n*tw;T.height=th-pd;T.tileScale.set(k*D.SKY_FLIP[i],k);T.tilePosition.set(0,-pd);T.tint=S.gain(cc,g);
  U.tint=S.over(cc,g);U.visible=U.tint>0;if(U.visible){U.x=0;U.y=T.y;U.width=T.width;U.height=T.height;U.tileScale.set(k*D.SKY_FLIP[i],k);U.tilePosition.set(0,-pd)}
  const ha=C.HAZE_A[l]||0;H.visible=ha>0;if(ha>0){H.x=0;H.y=th*D.HAZE_TOP;H.width=T.width;H.height=th*(1-D.HAZE_TOP);H.tint=S.mix(S.hzC[0],S.hzC[1],day);H.alpha=ha}
  let ok=false;try{ok=SKB.grab(o,n*twD,thD,kk)}finally{SKB.hideAll();SKB.showAll()}
  if(ok){o.ok=true;o.dq=dq;o.k=kk;o.tw=tw;o.th=th;o.n=n;o.w=(n-1)*tw/* a valóban lefedett szélesség: kizoomoláskor nem kell képkockánként új */;SKB.st.bake++}return ok},
 // a 4 felhő egy vászonra, egymás mellé (a napszak színével; az átlátszóság képkockánként globalAlpha)
 // v8.46: a Pixi-kép csak egyszer, fehéren készül (CR), a napszak színét sima 2D-rajz teszi rá: nincs WebGL-visszamásolás hajnalban és hazaérkezéskor
 bakeC(dq){const S=W.GSURF,o=SKB.cld,day=dq/(DQ-1),cw=D.CLOUD_W,ch=cw*.5,cc=S.mix(S.cC[0],S.cC[1],day),kk=S.k,cD=Math.max(1,Math.round(cw*kk)),hD=Math.max(1,Math.round(ch*kk)),r=SKB.raw||(SKB.raw=mk());if(!r)return false;
  if(!(r.ok&&Math.abs(r.k/kk-1)<.25)){SKB.hideAll();for(let i=0;i<S.cs.length;i++){const s=S.cs[i];s.visible=true;s.x=i*cw+cw/2;s.y=ch/2;s.width=cw;s.height=ch;s.alpha=1;s.tint=0xffffff}
   try{r.ok=SKB.grab(r,cD*S.cs.length,hD,cD/cw);r.k=kk;r.tw=cD;r.th=hD}finally{SKB.hideAll();SKB.showAll()}}
  if(!r.ok)return false;const g=o.g,w=r.c.width,h=r.c.height;if(o.c.width!==w||o.c.height!==h){o.c.width=w;o.c.height=h}else g.clearRect(0,0,w,h);
  g.globalCompositeOperation='source-over';g.drawImage(r.c,0,0);g.globalCompositeOperation='multiply';g.fillStyle='#'+(cc&0xffffff).toString(16).padStart(6,'0');g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';g.drawImage(r.c,0,0);g.globalCompositeOperation='source-over';
  o.ok=true;o.dq=dq;o.k=r.k;o.tw=r.tw;o.th=r.th;SKB.st.bake++;return true},
 // a holdsarló (maszkkal) egy kis vászonra, D.MOON_R sugárral
 bakeM(){const S=W.GSURF,o=SKB.moon,r=D.MOON_R,kk=S.k,dD=Math.max(2,Math.round(2*r*kk));SKB.hideAll();const mo=S.moonS,mm=S.moonM;mo.visible=mm.visible=true;
  mo.x=r;mo.y=r;mo.width=mo.height=2*r;mm.position.set(r,r);mm.scale.set(r,r);let ok=false;try{ok=SKB.grab(o,dD,dD,dD/(2*r))}finally{SKB.hideAll();SKB.showAll()}
  if(ok){o.ok=true;o.k=kk;o.tw=dD;SKB.st.bake++}return ok},
 // képkockánként: true = a sütött ég kirajzolva (a régi Pixi-menet kimarad); legfeljebb egy sütés
 sky(V,m){const S=W.GSURF,C=W.THEMEDATA&&THEMEDATA.HSKY;if(!SKB.on||!S||!S.sky0||!C||!SKB.init())return false;
  const w=V.w,Ys=V.Ys,K=V.K||10,rx=V.rx,day=cl(Number.isFinite(V.day)?V.day:1,0,1),zo=V.zo>0&&Number.isFinite(V.zo)?V.zo:1,x=V.x;if(!(Ys>=40)||!Number.isFinite(rx)||!(w>0))return false;
  if(!S.tx(zo))return false;const dq=Math.round(day*(DQ-1)),kNow=S.k;
  // melyik elem szorul sütésre (az első), és kész-e mind
  /* v8.44: a homokos udvar által teljesen eltakart rétegek nem sülnek (eddig nagyításkor képkockánként újra) */const vis=!(W.SYARD&&SYARD.A>=1);
  let need=-1,all=true;if(vis)for(let i=0;i<4;i++){const o=SKB.L[i];if(o.ok)SKB.dim(i,zo,C,SKB.T);if(o.ok&&o.dq===dq&&o.w*SKB.T.th/o.th>=w&&Math.abs(o.k/kNow-1)<TOL)continue;if(!o.ok)all=false;if(need<0)need=i}
  const cO=SKB.cld,mO=SKB.moon;if(need<0&&!(cO.ok&&cO.dq===dq&&Math.abs(cO.k/kNow-1)<.25))need=4;if(!cO.ok)all=false;
  if(need<0&&m&&!(mO.ok&&Math.abs(mO.k/kNow-1)<.25))need=5;if(m&&!mO.ok)all=false;
  if(need>=0&&S.prep(x,zo)){try{if(need<4)SKB.bakeL(need,dq,zo,w,C);else if(need===4)SKB.bakeC(dq);else SKB.bakeM()}catch(e){SKB.on=false;if(W.DBG)DBG.err='skybake: '+(e.message||e);return false}
   if(need<4&&!SKB.L[need].ok)all=false;if(need===4&&!cO.ok)all=false;if(need===5&&!mO.ok)all=false;
   if(!all){all=true;if(vis)for(let i=0;i<4;i++)if(!SKB.L[i].ok)all=false;if(!cO.ok||(m&&!mO.ok))all=false}}
  if(!all){SKB.st.fb++;return false}
  const calm=!!(W.CALM&&CALM.on());S.t+=calm?0:cl(+V.dt||0,0,.1);let n=0;
  // hold (a sarló), a felhők mögött
  if(m&&S.mr>0){const r=S.mr;x.drawImage(mO.c,0,0,mO.tw,mO.tw,S.mx-r,S.my-r,2*r,2*r);n++}
  // felhők: ugyanaz a hely és sodródás, mint a Pixi-menetben
  {const cw=D.CLOUD_W,ca=D.CLOUD_A[0]+(D.CLOUD_A[1]-D.CLOUD_A[0])*day,span=w+cw*2,ga=x.globalAlpha;x.globalAlpha=ca;
   for(let i=0;i<D.CLOUD_N;i++){const q=md(i*D.CLOUD_GAP-rx*K*D.CLOUD_PAR+S.t*D.CLOUD_V,span)-cw,y=Ys-D.CLOUD_Y0-i*D.CLOUD_DY;x.drawImage(cO.c,i*cO.tw,0,cO.tw,cO.th,q-cw/2,y-cw/4,cw,cw/2);n++}x.globalAlpha=ga}
  // rétegek: egy kivágott drawImage rétegenként (a parallaxis a forrás eltolása)
  /* v8.28: a bázison a homokos udvar és a gyársor van a helyükön (render/yard.js) */const tmp=SKB.T,ya=W.SYARD?1-SYARD.A:1,g1=x.globalAlpha;x.globalAlpha=g1*ya;if(ya>0)for(let i=0;i<4;i++){const o=SKB.L[i];SKB.dim(i,zo,C,tmp);const r=tmp.th/o.th;if(!(r>0))continue;
   const y=Ys-tmp.th+C.DY[i]*tmp.sc,sx=md(rx*K*C.PF[i]/r,o.tw),vw=w/r,sw=Math.min(vw,o.n*o.tw-sx);if(!(sw>0))continue;
   x.drawImage(o.c,sx*o.k,0,sw*o.k,o.c.height,0,y,sw*r,o.c.height/o.k*r);n++}x.globalAlpha=g1;
  SKB.st.draws=n;S.sOn=true;S.st.sky++;return true}
};
// ---- v7.16 F1 noGC: a Canvas2D ég- és domb-ág segédei (index.html drawF, 1. szakasz) ----
// A színek a napszak 64-es lépcsőjén gyorsítótárban (a mix() szöveget ad), a színátmenetek 1 px széles, egyszer sütött vásznak.
const NQ=64,HP_MAX=2048,BG0=Object.freeze([Object.freeze([.25,'#0c1630','#5b7794',70]),Object.freeze([.5,'#0f2418','#4f9a4a',38])]);
const GC={c:null,g:null,key:-1,top:'#000',bg:[],bgK:-1,hc:null,hg:null,hK:-1,gr:'#000',gK:-1,zc:[],zK:-1};
const one=(hgt)=>{const d=W.document;if(!d||!d.createElement)return null;const c=d.createElement('canvas');c.width=1;c.height=hgt;const g=c.getContext&&c.getContext('2d');return g?{c,g}:null};
const vgrad=(o,c0,c1)=>{const g=o.g,q=g.createLinearGradient(0,0,0,o.c.height);q.addColorStop(0,c0);q.addColorStop(1,c1);g.clearRect(0,0,1,o.c.height);g.fillStyle=q;g.fillRect(0,0,1,o.c.height)};
SKB.HPB=new Float32Array(HP_MAX);SKB.TPB=new Float32Array(HP_MAX);SKB.hp=SKB.HPB.subarray(0,0);SKB.tp=SKB.TPB.subarray(0,0);
SKB.BG0=BG0;SKB.SKV={x:null,w:0,h:0,cx:0,Ys:0,rx:0,ry:0,ts:0,dt:0,day:1,hr:12,K:10,zo:1};SKB.HGV={x:null,hp:null,cx:0,rx:0,K:10,Ys:0,w:0,h:0,day:1,ts:0};
// a domb-tömb nézete: csak méretváltáskor készül új (különben ugyanaz a Float32Array-nézet)
SKB.hpN=function(n){n=Math.max(0,Math.min(HP_MAX,n|0));if(SKB.hp.length!==n){SKB.hp=SKB.HPB.subarray(0,n);SKB.tp=SKB.TPB.subarray(0,n)}return SKB.hp};
// az égbolt színátmenete: fölötte a felső szín, Ys-260..Ys között a sütött 1 px-es sáv (mint a régi createLinearGradient)
SKB.grad=function(x,Ys,w,h,day,el,SKY,mix,K){if(!GC.c){const o=one(256);if(!o)return false;GC.c=o.c;GC.g=o.g}
 const sun=Math.min(1,Math.max(0,1-Math.abs(el-.05)/.25))*.8,key=Math.round(day*(NQ-1))*NQ+Math.round(sun*(NQ-1));
 if(key!==GC.key){const d=Math.round(day*(NQ-1))/(NQ-1),u=Math.round(sun*(NQ-1))/(NQ-1);let t1=SKY?mix(SKY.low[0],SKY.low[1],d):mix('#101a3a','#a6e0ff',d);t1=mix(t1,'#f4894a',u);
  GC.top=SKY?mix(SKY.top[0],SKY.top[1],d):mix('#050918','#2f7ce0',d);vgrad(GC,GC.top,t1);GC.key=key}
 const y0=Ys-260;x.fillStyle=GC.top;/* v8.22: egy képpont átfedés – tört képpontnál a két rész között átlátszott a fekete háttér (vékony vízszintes vonal az égen) */if(y0>0)x.fillRect(0,0,w,Math.min(h,y0+1));/* v8.28: a homokos udvar takarta alsó rész kimarad */const v=W.SYARD&&SYARD.A>=1&&K>0?cl(260-(W.YARDDATA.FB-1.5)*K,40,260):260;x.drawImage(GC.c,0,0,1,256*v/260,0,y0,w,v);return true};
// v8.22: a borult ég: felül tömör szürke, a hegyeknél ködös, a talajnál alig; a hegyek után, az épületek előtt rajzolódik (a: 0..1, HWX.cast)
SKB.cast=function(x,Ys,w,a,day,mix){const C=W.THEMEDATA&&THEMEDATA.HWX.CAST;if(!C||!(a>.004)||!(Ys>4)||!(w>0)||!Number.isFinite(Ys)||!Number.isFinite(w))return false;if(!GC.oc){const o=one(256);if(!o)return false;GC.oc=o.c;GC.og=o.g;GC.oK=-1}
 const k=Math.round(Math.min(1,Math.max(0,Number.isFinite(day)?day:1))*(NQ-1));if(k!==GC.oK){const g=GC.og,q=g.createLinearGradient(0,0,0,256),t=mix(C.TOP[0],C.TOP[1],k/(NQ-1)),l=mix(C.LOW[0],C.LOW[1],k/(NQ-1));q.addColorStop(0,t);q.addColorStop(1,l);
  g.globalCompositeOperation='source-over';g.clearRect(0,0,1,256);g.fillStyle=q;g.fillRect(0,0,1,256);g.globalCompositeOperation='destination-in';const m=g.createLinearGradient(0,0,0,256);m.addColorStop(0,'rgba(0,0,0,'+C.A[0]+')');m.addColorStop(.5,'rgba(0,0,0,'+C.A[1]+')');m.addColorStop(1,'rgba(0,0,0,'+C.A[2]+')');g.fillStyle=m;g.fillRect(0,0,1,256);g.globalCompositeOperation='source-over';GC.oK=k}
 const g0=x.globalAlpha;x.globalAlpha=g0*Math.min(1,a);x.drawImage(GC.oc,0,0,1,256,0,0,w,Ys);x.globalAlpha=g0;return true};
// a hegyvonulat-rétegek színe (a napszak lépcsőjén)
SKB.bgCol=function(L,day,mix){const k=Math.round(day*(NQ-1));if(k!==GC.bgK||GC.bg.length!==L.length){const d=k/(NQ-1);GC.bg.length=0;for(let i=0;i<L.length;i++)GC.bg.push(mix(L[i][1],L[i][2],d));GC.bgK=k}return GC.bg};
// domb: a talaj színe, a domb színátmenete (sütött sáv) és a zóna-színek (8 lépcső)
SKB.hillCol=function(day,mix){const k=Math.round(day*(NQ-1));if(k!==GC.gK){GC.gr=mix('#0f2418','#4d7a48',k/(NQ-1));GC.gK=k}return GC.gr};
SKB.hillGrad=function(day,mix){if(!GC.hc){const o=one(200);if(!o)return null;GC.hc=o.c;GC.hg=o.g}const k=Math.round(day*(NQ-1));if(k!==GC.hK){const d=k/(NQ-1);vgrad({c:GC.hc,g:GC.hg},mix('#4a3822','#a07a4c',.3+.7*d),mix('#2a1d10','#6b4a2a',.4+.6*d));GC.hK=k}return GC.hc};
SKB.zoneCol=function(day,z,mix){const k=Math.round(day*(NQ-1));if(k!==GC.zK){const d=k/(NQ-1),gc=mix('#1a3a1a','#4f9a3c',d),rc=mix('#3a302c','#8a7a6e',d);GC.zc.length=0;for(let i=0;i<=8;i++)GC.zc.push(mix(gc,rc,i/8));GC.zK=k}return GC.zc[Math.round(Math.min(1,Math.max(0,z))*8)]};
SKB.hillPath=function(x,hp,h){x.beginPath();x.moveTo(0,h+30);for(let i=0;i<hp.length;i++)x.lineTo(i*6,hp[i]);x.lineTo((hp.length-1)*6,h+30);x.closePath()};
SKB.T={th:0,tw:0,sc:1,tk:1};SKB.T2={th:0,tw:0,sc:1,tk:1};
W.SKB=SKB;
})(typeof window!=='undefined'?window:globalThis);
