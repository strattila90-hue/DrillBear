/* Drill Up – PixiJS részecskeréteg (6. lépés, GFXP). A fúrás közbeni szemcséket és porfelhőket (js/drillfx.js DFX pool) és a vágóél
   szikráit (js/grind.js) egy atlaszból (assets/gfx/fx_atlas.png) rajzolja, ParticleContainer-ben, előre lefoglalt spritekkel.
   Működés: a termelők (DFX.world, GRD.world) a 'world.front' eseményben, ha GFXP.want(), a Canvas2D rajz helyett a GFXP lapos
   Float32Array-eibe írnak (GFXP.grain / puff / spark); ez a fájl a grind.js és a drillfx.js UTÁN töltődik, így a saját 'world.front'
   figyelője fut utoljára: beállítja a spriteokat, a Pixi-nézetbe rajzol, és a részecskék befoglaló téglalapját a világ-pufferbe másolja.
   Ha az atlasz nincs betöltve vagy a Pixi nem fut, a termelők a régi Canvas2D rajzot használják. Képkockánként nincs foglalás. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gfxfx');
const D=W.FXDATA;
const GS=6,PS=5,SS=8;
/* v8.56: a részecskék színe foglalás nélkül. A Pixi 7.4.3 minden képkockában, a rejtett részecskéknél is új színobjektumokon át számol;
   ugyanez itt egész számokkal. LU: a Pixi csatornánkénti kerekítése (32 bites tört, majd csonkolás), hogy a kép pontról pontra azonos maradjon. */
const LU=new Uint8Array(256);for(let i=0;i<256;i++)LU[i]=Math.fround(i/255)*255|0;
// szín (0xrrggbb, vagy c fordított sorrendben) és átlátszóság -> a videokártyának szánt 32 bites szám (Color.toPremultiplied)
function prem(c,a,pm){let r=LU[c>>16&255],g=LU[c>>8&255],b=LU[c&255];if(a===1)return(255<<24)+(r<<16)+(g<<8)+b;if(a===0&&pm)return 0;if(a===0)return(r<<16)+(g<<8)+b;if(pm){r=r*a+.5|0;g=g*a+.5|0;b=b*a+.5|0}return(a*255<<24)+(r<<16)+(g<<8)+b}
/* a Pixi uploadTint függvényének helyén. A Pixi részecskerajzolója a rejtett (visible=false) spriteokat is kirajzolja, ezért azok színe 0:
   enélkül a megszűnt szikrák és szemcsék a képernyő utolsó helyén ragadtak, és nagyításkor elcsúsztak a géptől. */
function upTint(ch,st,n,arr,sd,o){for(let i=0;i<n;i++){const s=ch[st+i],v=s.visible===false?0:prem(s._tintRGB,s.alpha,s.texture.baseTexture.alphaMode>0);arr[o]=v;arr[o+sd]=v;arr[o+sd*2]=v;arr[o+sd*3]=v;o+=sd*4}}
// a sprite színe (Sprite.tint): a részecskerajzoló csak a _tintRGB-t olvassa (kék–zöld–vörös sorrend)
const tintTo=(s,c)=>{if(typeof s._tintRGB!=='number')s.tint=c;else s._tintRGB=LU[c>>16&255]|LU[c>>8&255]<<8|LU[c&255]<<16};
const GFXP={prem,upTint,tintTo,ok:false,loading:false,app:null,P:null,stage:null,pcN:null,pcA:null,T:null,
 GR:new Float32Array(D.GR_MAX*GS),PF:new Float32Array(D.PF_MAX*PS),SP:new Float32Array(D.SP_MAX*SS),ng:0,np:0,ns:0,
 col:null,N:new Uint32Array([0x6b5a44,0x6b5a44,0x6b5a44]),dN:0xd8cbb4,st:{frames:0,ms:0,n:0,merged:0},off:false,pend:false,pendF:-9,pendW:false,opt:{clear:false},fc:0,bx0:0,by0:0,bx1:0,by1:0,
 want(){if(GFXP.off||!GFXP.ok)return false;const G=W.GFX;return!!(G&&G.state==='run'&&G.present==='composite'&&G.app===GFXP.app)},
 // termelők: csak a lapos tömbökbe írnak (a C2D felhasználói térben, képpontban)
 grain(x,y,s,sh,a,i){if(GFXP.ng>=D.GR_MAX||!(Number.isFinite(x)&&Number.isFinite(y)&&s>0))return;const o=GFXP.ng++*GS,G=GFXP.GR;G[o]=x;G[o+1]=y;G[o+2]=s;G[o+3]=sh;G[o+4]=a;G[o+5]=i},
 puff(x,y,r,a,k){if(GFXP.np>=D.PF_MAX||!(Number.isFinite(x)&&Number.isFinite(y)&&r>0))return;const o=GFXP.np++*PS,P=GFXP.PF;P[o]=x;P[o+1]=y;P[o+2]=r;P[o+3]=a;P[o+4]=k},
 spark(x0,y0,x1,y1,w,g,b,a){if(GFXP.ns>=D.SP_MAX||!(Number.isFinite(x0)&&Number.isFinite(y0)&&Number.isFinite(x1)&&Number.isFinite(y1)&&w>0))return;const o=GFXP.ns++*SS,S=GFXP.SP;S[o]=x0;S[o+1]=y0;S[o+2]=x1;S[o+3]=y1;S[o+4]=w;S[o+5]=g;S[o+6]=b;S[o+7]=a},
 // '#rrggbb' / 'rgb(r,g,b)' -> szám (csak rétegváltáskor)
 num(c,d){if(typeof c!=='string')return d;if(c[0]==='#'&&c.length===7){const v=parseInt(c.slice(1),16);return Number.isFinite(v)?v:d}
  const m=/(\d+)\D+(\d+)\D+(\d+)/.exec(c);return m?((+m[1]&255)<<16)|((+m[2]&255)<<8)|(+m[3]&255):d},
 build(P){const G=W.GFX;GFXP.P=P;GFXP.app=G.app;{const pl=G.app&&G.app.renderer&&G.app.renderer.plugins&&G.app.renderer.plugins.particle;/* a rajzoló a függvényt a létrehozásakor a listájába teszi, ott kell cserélni; a tárolók ezután készülnek */if(pl&&Array.isArray(pl.properties))for(const q of pl.properties)if(q.attributeName==='aColor')q.uploadFunction=upTint}
  const st=new P.Container(),opt={vertices:true,position:true,rotation:true,uvs:true,tint:true};
  const pcN=new P.ParticleContainer(D.PF_MAX+D.GR_MAX,opt),pcA=new P.ParticleContainer(D.SP_MAX,opt);pcA.blendMode=P.BLEND_MODES.ADD;
  st.addChild(pcN);st.addChild(pcA);GFXP.stage=st;GFXP.pcN=pcN;GFXP.pcA=pcA;
  const base=P.BaseTexture.from(D.FILE),R=f=>new P.Texture(base,new P.Rectangle(f[0],f[1],f[2],f[3]));
  GFXP.T={spark:R(D.FR.spark),grain:D.FR.grain.map(R),dust:D.FR.dust.map(R)};
  GFXP.pf=[];for(let i=0;i<D.PF_MAX;i++){const s=new P.Sprite(GFXP.T.dust[0]);s.anchor.set(.5);s.visible=false;pcN.addChild(s);GFXP.pf.push(s)}
  GFXP.gr=[];for(let i=0;i<D.GR_MAX;i++){const s=new P.Sprite(GFXP.T.grain[i&3]);s.anchor.set(.5);s.rotation=i*1.7;s.visible=false;pcN.addChild(s);GFXP.gr.push(s)}
  GFXP.sp=[];for(let i=0;i<D.SP_MAX;i++){const s=new P.Sprite(GFXP.T.spark);s.anchor.set(.5,D.SP_HEAD);s.visible=false;pcA.addChild(s);GFXP.sp.push(s)}
  const ok=()=>{GFXP.ok=true;GFXP.loading=false};if(base.valid)ok();else{GFXP.loading=true;base.once('loaded',ok);base.once('error',()=>{GFXP.loading=false})}},
 // a 'world.front' végén: spriteok beállítása képpont-térben (a világvászon a world.front alatt tiszta R-skálázás: képpont = felhasználói × R).
 // Közös menet: ha ebben a képkockában a Pixi-gép rajzolt (GMACH.drew), a részecskék a KÖVETKEZŐ képkocka gépmenetébe kerülnek –
 // egy render és egy drawImage a kettőre (js/gfxmach.js render: a két kivágás uniója). Egyébként saját menet (a gép nem Pixi-n fut).
 flush(V){const ng=GFXP.ng,np=GFXP.np,ns=GFXP.ns,mg=!!(W.GMACH&&GMACH.drew&&!(W.JSK&&JSK.live));/* csuklós rajznál a gép közbülső vászonra megy: saját menet */GFXP.ng=GFXP.np=GFXP.ns=0;if(W.GMACH)GMACH.drew=false;GFXP.pend=false;
  if(!ng&&!np&&!ns)return false;const G=W.GFX,x=V&&V.x;if(!G||!G.app||!x||!x.canvas||!GFXP.want())return false;
  const Wd=x.canvas.width|0,Hd=x.canvas.height|0,R=V.w>0?Wd/V.w:1;if(Wd<2||Hd<2||!(R>0))return false;
  // befoglaló téglalap (felhasználói tér) -> képpont
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const GR=GFXP.GR,PF=GFXP.PF,SP=GFXP.SP;
  for(let i=0;i<ng;i++){const o=i*GS,r=GR[o+2]*D.GR_K;if(GR[o]-r<x0)x0=GR[o]-r;if(GR[o]+r>x1)x1=GR[o]+r;if(GR[o+1]-r<y0)y0=GR[o+1]-r;if(GR[o+1]+r>y1)y1=GR[o+1]+r}
  for(let i=0;i<np;i++){const o=i*PS,r=PF[o+2]*D.PF_K;if(PF[o]-r<x0)x0=PF[o]-r;if(PF[o]+r>x1)x1=PF[o]+r;if(PF[o+1]-r<y0)y0=PF[o+1]-r;if(PF[o+1]+r>y1)y1=PF[o+1]+r}
  for(let i=0;i<ns;i++){const o=i*SS,r=SP[o+4]*D.SP_W*D.SP_LMIN+Math.hypot(SP[o+2]-SP[o],SP[o+3]-SP[o+1])*D.SP_LK;
   for(let j=0;j<2;j++){const px=SP[o+j*2],py=SP[o+1+j*2];if(px-r<x0)x0=px-r;if(px+r>x1)x1=px+r;if(py-r<y0)y0=py-r;if(py+r>y1)y1=py+r}}
  const p=D.PAD_PX,X0=Math.max(0,Math.floor(x0*R-p)),Y0=Math.max(0,Math.floor(y0*R-p)),X1=Math.min(Wd,Math.ceil(x1*R+p)),Y1=Math.min(Hd,Math.ceil(y1*R+p));
  if(!(X1-X0>=1&&Y1-Y0>=1))return false;GFXP.bx0=X0;GFXP.by0=Y0;GFXP.bx1=X1;GFXP.by1=Y1;
  const S=GFXP.stage;S.scale.set(R);S.position.set(0,0);
  // színek rétegváltáskor
  if(W.DFX&&DFX.col!==GFXP.col){GFXP.col=DFX.col;for(let k=0;k<3;k++)GFXP.N[k]=GFXP.num(DFX.C[k],0x6b5a44);GFXP.dN=GFXP.num(DFX.dC,0xd8cbb4)}
  const pf=GFXP.pf,gr=GFXP.gr,sp=GFXP.sp,TD=GFXP.T.dust;
  for(let i=0;i<pf.length;i++){const s=pf[i];if(i>=np){s.visible=false;continue}const o=i*PS,k=PF[o+4],f=k<0?0:k>=1?3:(k*4)|0;
   s.visible=true;if(s.texture!==TD[f])s.texture=TD[f];s.position.set(PF[o],PF[o+1]);const d=PF[o+2]*2*D.PF_K;s.width=d;s.height=d;s.alpha=PF[o+3];tintTo(s,GFXP.dN)}
  for(let i=0;i<gr.length;i++){const s=gr[i];if(i>=ng){s.visible=false;continue}const o=i*GS,d=GR[o+2]*D.GR_K,sh=GR[o+3]|0;
   s.visible=true;const t=GFXP.T.grain[(GR[o+5]|0)&3];if(s.texture!==t)s.texture=t;s.position.set(GR[o],GR[o+1]);s.width=d;s.height=d;s.alpha=GR[o+4];tintTo(s,GFXP.N[sh<0?0:sh>2?2:sh])}
  for(let i=0;i<sp.length;i++){const s=sp[i];if(i>=ns){s.visible=false;continue}const o=i*SS,dx=SP[o+2]-SP[o],dy=SP[o+3]-SP[o+1],w=SP[o+4];
   const L=Math.max(Math.hypot(dx,dy)*D.SP_LK,w*D.SP_LMIN);s.visible=true;s.position.set(SP[o+2],SP[o+3]);s.rotation=Math.atan2(dy,dx)-Math.PI/2;
   s.width=w*D.SP_W;s.height=L;s.alpha=SP[o+7];tintTo(s,0xff0000|((SP[o+5]&255)<<8)|(SP[o+6]&255))}
  GFXP.st.n=ng+np+ns;
  if(mg){GFXP.pend=true;GFXP.pendF=GFXP.fc;GFXP.st.merged++;return true}
  /* v7.50: csuklós rajznál (forduló) a szemcsék a KÖVETKEZŐ képkocka világ-menetébe kerülnek (js/gfxworld.js draw vége), ha ott minden járat és kőzet
     a videokártyán van – így nincs harmadik Pixi-kép és teljes másolás képkockánként */
  if((W.JSK&&JSK.live||W.MBK&&MBK.act)&&W.GW&&GW.on&&W.WGL&&WGL.all&&WGL.B)/* v7.89: a sütött gépnél sincs Pixi-gépmenet */{GFXP.pendW=true;GFXP.pendF=GFXP.fc;GFXP.st.merged++;return true}
  // saját menet
  const t0=W.GW?GW.now():0;G.size(Wd,Hd);S.visible=true;G.app.renderer.render(S);
  x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.drawImage(G.view,X0,Y0,X1-X0,Y1-Y0,X0,Y0,X1-X0,Y1-Y0);x.restore();
  if(W.GW){const dt=GW.now()-t0;GW.slowAdd(dt);GFXP.st.ms=dt}GFXP.st.frames++;return true},
 // a közös menetbe (GMACH.render) kerülhet-e: az előző képkockában előkészítve, ugyanazon a Pixi-alkalmazáson
 mergeW(app){const p=GFXP.pendW;GFXP.pendW=false;if(!p||GFXP.pendF!==GFXP.fc-1||!GFXP.stage||GFXP.app!==app)return false;GFXP.stage.visible=true;app.renderer.render(GFXP.stage,GFXP.opt);return true},
 merge(app){return!!(GFXP.pend&&GFXP.pendF===GFXP.fc-1&&GFXP.stage&&GFXP.app===app)}
};
W.GFXP=GFXP;
if(W.on){
 on('frame',()=>{GFXP.fc++;const G=W.GFX;if(G&&G.state==='run'&&G.present==='composite'&&G.app&&GFXP.app!==G.app&&W.PIXI)try{GFXP.ok=false;GFXP.build(W.PIXI)}catch(e){if(W.DBG)DBG.err='gfxfx: '+(e.message||e)}});
 on('world.front',V=>{try{GFXP.flush(V)}catch(e){GFXP.ng=GFXP.np=GFXP.ns=0;if(W.DBG)DBG.err='gfxfx: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
