/* Drill Up – a felszín PixiJS-rétege (v7.0, 7. lépés), 1/2: betöltés, közös segédek és az ÉGBOLT-menet.
   Hibrid, mint a kőzet és a gép: a Pixi a Canvas2D világpufferrel azonos képpontméretben, ugyanazzal a kamerával rajzol
   (gyökér: nagyítás s·ZM.az, eltolás s·ZM.atx/aty; a gyerekek a C2D rajz CSS-képpontjaiban), majd a sáv drawImage-dzsel a pufferbe kerül.
   Égbolt-menet (a HSKY.para helyén, complex.js): hold (sarló-maszk) -> 4 felhő -> távoli és közeli hegy (sky_ridge, két lépték, tint)
   -> két erdősáv (sky_treeline) – rétegenként köddel. Az égbolt színátmenete, a csillagok, a nap és a hold derengése C2D marad.
   A talaj- és bázis-menet a js/gfxbase.js. Csak Dioráma témában, futó Pixi + composite mellett, és csak ha mind a 11 kép betöltődött.
   Képkockánként nincs foglalás: minden sprite, puffer és szín egyszer készül; képkockánként csak számok változnak. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gfxsurf');
const D=W.GSDATA;
const KEYS=Object.keys(D.FILES),NK=KEYS.length,L4=['far','mt','wood','pine'];
const hx=h=>parseInt(String(h).slice(1),16)||0;
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const md=(a,m)=>m>0?((a%m)+m)%m:0;
const GSURF={T:{},real:0,loading:0,ver:0,force:false,app:null,P:null,sOn:false,gOn:false,t:0,k:1,e:0,f:0,Wd:0,Hd:0,
 mx:0,my:0,mr:0,mOn:false,st:{sky:0,gnd:0,ms:0,bake:0},sky0:null,
 hx,cl,md,
 // színek: a és b keverése t-vel (egész számként), a kép átlagát visszaemelő erősítés (g), csatornánként 255-re vágva
 mix(a,b,t){t=cl(t,0,1);const r=(a>>16&255)+((b>>16&255)-(a>>16&255))*t,g=(a>>8&255)+((b>>8&255)-(a>>8&255))*t,c=(a&255)+((b&255)-(a&255))*t;return(Math.round(r)<<16)|(Math.round(g)<<8)|Math.round(c)},
 gain(c,g){return(Math.min(255,Math.round((c>>16&255)*g))<<16)|(Math.min(255,Math.round((c>>8&255)*g))<<8)|Math.min(255,Math.round((c&255)*g))},
 // a 255 fölötti rész csatornánként (az additív „emelő” réteg tint-je: alap + emelő = a teljes erősítés, a színárnyalat megmarad)
 over(c,g){return(Math.min(255,Math.max(0,Math.round((c>>16&255)*g)-255))<<16)|(Math.min(255,Math.max(0,Math.round((c>>8&255)*g)-255))<<8)|Math.min(255,Math.max(0,Math.round((c&255)*g)-255))},
 // színhű erősítés egyetlen tint-tel: ha egy csatorna túlcsordulna, mind arányosan csökken (nincs kifakuló zöld/kék)
 gainH(c,g){const r=(c>>16&255)*g,q=(c>>8&255)*g,b=(c&255)*g,m=Math.max(r,q,b),k=m>255?255/m:1;return(Math.round(r*k)<<16)|(Math.round(q*k)<<8)|Math.round(b*k)},
 grey(k){const v=Math.round(cl(k,0,1)*255);return(v<<16)|(v<<8)|v},
 mk(P,src,rep){const t=P.Texture.from(src);if(rep&&t.baseTexture&&P.WRAP_MODES)t.baseTexture.wrapMode=P.WRAP_MODES.REPEAT;return t},
 // a 11 végleges kép betöltése (egyszer); amíg nincs meg mind, a felszín a régi Canvas2D rajz
 load(){const P=GSURF.P;if(!P||typeof W.Image!=='function'||GSURF.loading||GSURF.real>=NK)return 0;let n=0;
  for(let i=0;i<NK;i++){const k=KEYS[i];if(GSURF.T[k])continue;const im=new W.Image();n++;GSURF.loading++;
   im.onload=()=>{GSURF.loading--;try{if(GSURF.T[k])return;GSURF.T[k]=GSURF.mk(P,im,!!D.REPEAT[k]);GSURF.real++;GSURF.ver++}catch(err){}};
   im.onerror=()=>{GSURF.loading--};im.src=D.DIR+D.FILES[k]}return n},
 ready(){return GSURF.real>=NK},
 want(){const G=W.GFX;return!!(G&&G.state==='run'&&G.present==='composite'&&G.app&&W.PIXI&&GSURF.ready()&&W.THEME&&THEME.hd&&THEME.hd())},
 // a világ-puffer transzformációja (index.html: dpw·zo, majd ZM.apply) – számokban, foglalás nélkül
 tx(zo){const Z=W.ZM,s=((W.THEME&&THEME.dpw)||1)*(zo>0&&Number.isFinite(zo)?zo:1),az=Z&&Z.az>0?Z.az:1;GSURF.k=s*az;GSURF.e=s*(Z?Z.atx||0:0);GSURF.f=s*(Z?Z.aty||0:0);return GSURF.k>0&&Number.isFinite(GSURF.e)&&Number.isFinite(GSURF.f)},
 // közös előkészítés egy menethez: Pixi-példány, méret, transzformáció
 prep(x,zo){const G=W.GFX,P=W.PIXI;if(!x||!x.canvas||!G||!G.app||!P)return false;if(GSURF.app!==G.app&&!GSURF.boot(P))return false;
  const Wd=x.canvas.width|0,Hd=x.canvas.height|0;if(Wd<2||Hd<2)return false;G.size(Wd,Hd);GSURF.Wd=Wd;GSURF.Hd=Hd;return GSURF.tx(zo)},
 // v8.61: a hátsó sík menete f-szeres méretben (render/yardback.js)
 back(){if(W.YBK&&YBK.on&&YBK.done)GSURF.k*=YBK.f},
 // a kész kép sávja (CSS-képpont y0..y1) -> a világ-puffer, ugyanoda
 blit(x,root,y0,y1){const G=W.GFX;root.scale.set(GSURF.k,GSURF.k);root.position.set(GSURF.e,GSURF.f);G.app.renderer.render(root);G.frames++;
  const a=Math.max(0,Math.floor(GSURF.k*y0+GSURF.f)),b=Math.min(GSURF.Hd,Math.ceil(GSURF.k*y1+GSURF.f));if(b-a<1)return;
  const t0=W.GW?GW.now():0;x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.drawImage(G.view,0,a,GSURF.Wd,b-a,0,a,GSURF.Wd,b-a);x.restore();
  if(W.GW){const dt=GW.now()-t0;GW.slowAdd(dt);GSURF.st.ms=dt}},
 tex(k){return GSURF.T[k]},
 sub(k,r){const P=GSURF.P,t=GSURF.T[k];return new P.Texture(t.baseTexture,new P.Rectangle(r[0],r[1],r[2],r[3]))},
 // felépítés (egyszer egy Pixi-alkalmazáshoz): égbolt + a talaj/bázis (js/gfxbase.js)
 boot(P){const G=W.GFX;GSURF.P=P;GSURF.app=G.app;GSURF.load();if(!GSURF.ready())return false;GSURF.buildSky(P);if(W.GBASE)GBASE.build(P);return true},
 col(nm){const C=W.THEMEDATA&&THEMEDATA.HSKY,v=C&&C[nm];return v?[hx(v[0]),hx(v[1])]:[0x808080,0xffffff]},
 haze(P){const d=W.document;if(!d||!d.createElement)return P.Texture.WHITE;const c=d.createElement('canvas');c.width=4;c.height=64;const g=c.getContext&&c.getContext('2d');if(!g)return P.Texture.WHITE;
  const q=g.createLinearGradient(0,0,0,64);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(1,'rgba(255,255,255,1)');g.fillStyle=q;g.fillRect(0,0,4,64);return P.Texture.from(c)},
 buildSky(P){const C=P.Container,r=new C();GSURF.sky0=r;
  // hold: korong + sarló-maszk (egységsugarú sokszög: a külső kör íve a lyukon kívül, a lyuk íve a korongon belül, visszafelé)
  const mo=new P.Sprite(GSURF.T.moon);mo.anchor.set(.5,.5);const mk=new P.Graphics(),H=D.MOON_HOLE,N=D.MOON_SEG,pts=[];
  for(let i=0;i<=N;i++){const a=i/N*2*Math.PI,x=Math.cos(a),y=Math.sin(a);if(Math.hypot(x-H[0],y-H[1])>=H[2])pts.push(x,y)}
  for(let i=N;i>=0;i--){const a=i/N*2*Math.PI,x=H[0]+Math.cos(a)*H[2],y=H[1]+Math.sin(a)*H[2];if(Math.hypot(x,y)<=1)pts.push(x,y)}
  mk.beginFill(0xffffff).drawPolygon(pts).endFill();mo.mask=mk;r.addChild(mk);r.addChild(mo);GSURF.moonS=mo;GSURF.moonM=mk;
  GSURF.cs=[];const ct=D.CLOUD_CELL;for(let i=0;i<D.CLOUD_N;i++){const s=new P.Sprite(GSURF.sub('cloud',[(i%2)*ct[0],(i>>1)*ct[1],ct[0],ct[1]]));s.anchor.set(.5,.5);r.addChild(s);GSURF.cs.push(s)}
  GSURF.cC=[hx(D.CLOUD_TINT[0]),hx(D.CLOUD_TINT[1])];
  const hz=GSURF.haze(P);GSURF.ly=[];GSURF.hz=[];GSURF.lc=[];GSURF.hzC=GSURF.col('HAZE');
  GSURF.lu=[];for(let i=0;i<4;i++){const t=GSURF.T[D.SKY_TEX[i]],ts=new P.TilingSprite(t,1,1);r.addChild(ts);GSURF.ly.push(ts);
   const tu=new P.TilingSprite(t,1,1);tu.blendMode=P.BLEND_MODES.ADD;r.addChild(tu);GSURF.lu.push(tu);
   /* a köd csak a már megrajzolt hegy/erdő képpontjaira kerül (SRC_ATOP: a cél alfájával), az égre nem – mint a C2D csempébe sütött köd */
   const h=new P.Sprite(hz);h.blendMode=P.BLEND_MODES.SRC_ATOP;r.addChild(h);GSURF.hz.push(h);
   const c=GSURF.col(D.SKY_COL[i]),m=D.SKY_HAZE_MIX[i];GSURF.lc.push(new Int32Array([GSURF.mix(c[0],GSURF.hzC[0],m),GSURF.mix(c[1],GSURF.hzC[1],m)]))}
  return r},
 // a hold helye ebben a képkockában (index.html, a C2D derengés mellől)
 moon(px,py,r){if(Number.isFinite(px)&&Number.isFinite(py)&&r>0){GSURF.mx=px;GSURF.my=py;GSURF.mr=r;GSURF.mOn=true}},
 // az égbolt-menet: true = a Pixi rajzolta a hegyeket, az erdősávot, a felhőket és a holdat (a HSKY.para kimarad)
 sky(V){GSURF.sOn=false;const m=GSURF.mOn;GSURF.mOn=false;/* v7.16 F1: előre kisütött égsáv (render/skybake.js) – képkockánként nincs Pixi-render és visszamásolás */if(V&&W.SKB&&GSURF.want()&&SKB.sky(V,m))return true;if(!V||!GSURF.want()||!GSURF.prep(V.x,V.zo)||!GSURF.sky0)return false;
  const w=V.w,Ys=V.Ys,K=V.K||10,rx=V.rx,day=cl(Number.isFinite(V.day)?V.day:1,0,1),zo=V.zo>0&&Number.isFinite(V.zo)?V.zo:1,C=W.THEMEDATA&&THEMEDATA.HSKY;if(!C||!(Ys>=40)||!Number.isFinite(rx))return false;
  GSURF.t+=cl(+V.dt||0,0,.1);let top=Ys;
  for(let i=0;i<4;i++){const l=L4[i],T=GSURF.ly[i],tw0=T.texture.width||1024,th0=T.texture.height||256,sc=W.HSKY&&HSKY.lz?HSKY.lz(zo,i):zo>=1?Math.pow(zo,C.LZ[i]-1):1,th=C.H[l]*D.SKY_HMUL[i]*sc,k=th/th0,tw=tw0*k,y=Ys-th+C.DY[i]*sc;
   /* a felső PAD képpont átlátszó sor: kimarad, hogy a REPEAT-szűrés ne húzzon át az alsó (átlátszatlan) sorból vonalat */
   const pd=D.SKY_TILE_PAD,ox=-md(rx*K*C.PF[i],tw);T.x=0;T.y=y+pd;T.width=w;T.height=th-pd;T.tileScale.set(k*D.SKY_FLIP[i],k);T.tilePosition.set(ox,-pd);
   const lc=GSURF.lc[i],cc=GSURF.mix(lc[0],lc[1],day),g=D.GAIN[D.SKY_TEX[i]],U=GSURF.lu[i];T.tint=GSURF.gain(cc,g);if(y<top)top=y;
   U.tint=GSURF.over(cc,g);U.visible=U.tint>0;if(U.visible){U.x=0;U.y=T.y;U.width=w;U.height=T.height;U.tileScale.set(k*D.SKY_FLIP[i],k);U.tilePosition.set(ox,-pd)}
   const H=GSURF.hz[i],ha=C.HAZE_A[l]||0;H.visible=ha>0;if(ha>0){H.x=0;H.y=y+th*D.HAZE_TOP;H.width=w;H.height=th*(1-D.HAZE_TOP);H.tint=GSURF.mix(GSURF.hzC[0],GSURF.hzC[1],day);H.alpha=ha}}
  // felhők (a C2D ellipszisek helyén), lassú sodródással
  const cw=D.CLOUD_W,ca=D.CLOUD_A[0]+(D.CLOUD_A[1]-D.CLOUD_A[0])*day,cc=GSURF.mix(GSURF.cC[0],GSURF.cC[1],day),span=w+cw*2;
  for(let i=0;i<GSURF.cs.length;i++){const s=GSURF.cs[i],q=md(i*D.CLOUD_GAP-rx*K*D.CLOUD_PAR+GSURF.t*D.CLOUD_V,span)-cw,y=Ys-D.CLOUD_Y0-i*D.CLOUD_DY;
   s.x=q;s.y=y;s.width=cw;s.height=cw*.5;s.alpha=ca;s.tint=cc;s.visible=true;if(y-cw*.25<top)top=y-cw*.25}
  // hold (a sarló a C2D arányaival)
  const mo=GSURF.moonS;mo.visible=GSURF.moonM.visible=m;if(m){mo.x=GSURF.mx;mo.y=GSURF.my;mo.width=mo.height=GSURF.mr*2;GSURF.moonM.position.set(GSURF.mx,GSURF.my);GSURF.moonM.scale.set(GSURF.mr,GSURF.mr);if(GSURF.my-GSURF.mr<top)top=GSURF.my-GSURF.mr}
  GSURF.blit(V.x,GSURF.sky0,top,Ys+D.SKY_PAD*Math.max(1,zo));GSURF.st.sky++;GSURF.sOn=true;return true}
};
W.GSURF=GSURF;
// előtöltés: amint a Pixi fut és Dioráma téma van, a 11 kép letöltése elindul (a felszín csak mind után vált)
if(W.on)W.on('frame',()=>{const G=W.GFX;if(G&&G.state==='run'&&G.present==='composite'&&G.app&&GSURF.app!==G.app&&W.PIXI&&W.THEME&&THEME.hd&&THEME.hd())try{GSURF.P=W.PIXI;GSURF.load();if(GSURF.ready())GSURF.boot(W.PIXI)}catch(e){if(W.DBG)DBG.err='gsurf: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
