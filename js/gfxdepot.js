/* Drill Up – az izometrikus depó-dioráma PixiJS-rétege (v7.0, 7b kör).
   Csak Dioráma témában, futó Pixi + composite mellett, a depó fülön (ott nincs világ-vászon, a közös renderer a depó méretére áll),
   és csak ha mind a 12 kép betöltődött (a depó első megnyitásakor kéri őket); addig és hiba esetén a Canvas2D-dioráma marad.
   Felépítés (a C2D depó rajzrendjét követi):
    1. MOZDULATLAN RÉTEG – egy RenderTexture-be sül (lépcsős léptékkel; újra csak lépték-, szint-, lámpa- vagy appváltáskor):
       talaj-csempék (beton, placc, földsáv, zúzottkő-ágy; világhoz rögzített UV) -> hátsó fák -> a C2D épületek nagy felbontású képe
       (HDEP.bakeStatic: kerítés, konténerudvar, iroda, sín, műhely, szalagváz, kosz, toronydaru) -> lámpaoszlopok -> üzem (garat, törő,
       hajtófej) -> ládák -> fúrógép -> első fák.
    2. KÉPKOCKÁNKÉNT – fű háttér, a sütött réteg (eltolva, nagyítva), halom, szalag (UV-görgetés), munkások (8 fázis, 4 irány, vetett árnyék),
       mozdony (forgó kerekekkel) és kocsik, a vágányon túli fák. Egy render, egy drawImage a depó vásznára.
   A C2D a Pixi-kép fölé rajzolja a finom mozgó részeket (ércrögök, rakomány, lendkerekek, gőz, gém, zárjelző), a napszak-színezést,
   a fényeket, a táblákat és a jelvényeket (js/hd2ddepot.js). Képkockánként nincs foglalás. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gfxdepot');
const D=W.GDDATA;if(!D)return;
const KEYS=Object.keys(D.FILES),NK=KEYS.length;
const H=()=>W.THEMEDATA&&W.THEMEDATA.HDEP;
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const md=(a,m)=>m>0?((a%m)+m)%m:0;
const now=()=>Date.now();
const pn=()=>{const p=W.performance;return p&&p.now?p.now():Date.now()};// a sütés ideje (diagnosztika: GDEP.bms ms, GDEP.bat időpont)
// a C2D depó képkockánként ide írja a kamera és a mozgó elemek számait (js/hd2ddepot.js), előre lefoglalva
const PF=new Float32Array(12);// az üzem három lenyomata (sütéskor), előre lefoglalva
const ST={mo:0,dk:0,s:1,ox:0,oy:0,w:0,h:0,tt:0,yN:0,LL:9,N:0,WL:6.5,wt:0,lm:0,mv:0,pr:0,ph:0,bp:0,lb:0,ls:0,lit:0};
const GDEP={T:{},real:0,loading:0,ver:0,app:null,P:null,built:false,bad:'',last:0,drew:false,st:{bake:0,frame:0,rel:0,hold:0,fb:0},bms:0,bat:0,seen:false,h0:0,pre:0,ST,
 bk:{S:0,ox:0,oy:0,w:0,h:0,key:-1},
 // ---- betöltés (egyszer, a depó első megnyitásakor) ----
 load(){const P=W.PIXI;if(!P||typeof W.Image!=='function'||GDEP.loading||GDEP.real>=NK)return 0;let n=0;
  for(let i=0;i<NK;i++){const k=KEYS[i];if(GDEP.T[k])continue;const im=new W.Image();n++;GDEP.loading++;
   im.onload=()=>{GDEP.loading--;try{if(GDEP.T[k])return;const t=P.Texture.from(im);if(D.REPEAT[k]&&t.baseTexture&&P.WRAP_MODES)t.baseTexture.wrapMode=P.WRAP_MODES.REPEAT;GDEP.T[k]=t;GDEP.real++;GDEP.ver++}catch(e){}};
   im.onerror=()=>{GDEP.loading--};im.src=D.DIR+D.FILES[k]}return n},
 ready(){return GDEP.real>=NK},
 // a depó Pixi-rétege kell-e (és indítja a betöltést)
 can(){const G=W.GFX;return!GDEP.bad&&!!(G&&G.state==='run'&&G.present==='composite'&&G.app&&W.PIXI&&W.THEME&&THEME.hd&&THEME.hd()&&H())&&!(W.Gov&&Gov.q===0)},
 want(){const G=W.GFX;if(!GDEP.can())return false;GDEP.last=now();if(!GDEP.ready()){GDEP.load();return false}
  if(!GDEP.built||GDEP.app!==G.app){try{GDEP.build(W.PIXI)}catch(e){GDEP.bad='build: '+(e.message||e);return false}}if(GDEP.built)GDEP.seen=true;return GDEP.built},
 // felszabadítás utáni újranyitás: amíg a (gyorsítótárból jövő) képek betöltődnek, a depó vászna a legutóbbi képet tartja
 // (legfeljebb HOLD_MS-ig), így nem villan át a Canvas2D-rajzra és vissza; betöltés után a felépítés és a sütés is egy-egy külön, még tartott képkockára esik (nincs egyszerre nagy akadás)
 hold(){if(!GDEP.seen||!GDEP.can()){GDEP.h0=0;return false}const t=now();
  if(!GDEP.ready()){if(!GDEP.loading)GDEP.load();if(!GDEP.loading){GDEP.h0=0;return false}if(!GDEP.h0)GDEP.h0=t;GDEP.last=t;if(t-GDEP.h0<D.HOLD_MS){GDEP.st.hold++;return true}return false}
  GDEP.h0=0;if(!GDEP.pre)return false;GDEP.last=t;GDEP.st.hold++;
  try{if(GDEP.pre===1){GDEP.pre=GDEP.want()?2:0;return GDEP.pre===2}GDEP.pre=0;const Q=ST;if(Q.s>0)GDEP.bake(GDEP.pick(Q.s),Q.ls,Q.lb,Q.lit);return true}catch(e){GDEP.pre=0;return false}},
 // van-e kép a mozdony generációjához / a kocsitípushoz (különben a C2D rajzolja)
 loco(lm){const L=W.HLOCO;return!!(GDEP.built&&L&&D.LOCO[L.tier(lm)])},
 wag(type){return!!(GDEP.built&&D.WAGON[type===0?1:0])},
 sub(k,x,y,w,h){const P=GDEP.P;return new P.Texture(GDEP.T[k].baseTexture,new P.Rectangle(x,y,w,h))},
 // egy talaj-cella saját, ismétlődő textúrája (az atlaszból kivágva, mert a REPEAT csak egész textúrán működik)
 cell(i){const P=GDEP.P,im=GDEP.T.ground.baseTexture.resource&&GDEP.T.ground.baseTexture.resource.source,c=document.createElement('canvas'),n=D.GROUND_PX;c.width=c.height=n;
  const g=c.getContext('2d');if(g&&im)g.drawImage(im,i*n,0,n,n,0,0,n,n);const t=P.Texture.from(c);t.baseTexture.wrapMode=P.WRAP_MODES.REPEAT;return t},
 // talpfák és sínek egy talpfa-osztásnyi, ismétlődő felülnézeti csempéje (a vágány szélességében)
 track(P,t){const n=D.TRACK_PX,w=Math.round(t.RAIL_W*n),c=document.createElement('canvas');c.width=w;c.height=n;const g=c.getContext('2d');
  if(g){const th=D.TIE_W/D.TIE_M*n;g.fillStyle=t.TIE;g.fillRect(0,(n-th)/2,w,th);g.fillStyle=t.RAIL;const bw=D.BAR_W*n;
   for(let k=-1;k<=1;k+=2)g.fillRect(w/2+k*D.BAR_OFF*w-bw/2,0,bw,n)}
  const tx=P.Texture.from(c);tx.baseTexture.wrapMode=P.WRAP_MODES.REPEAT;return tx},
 tile(P,tex,tint){const s=new P.TilingSprite(tex,1,1);s.tileScale.set(D.GROUND_M/D.GROUND_PX,D.GROUND_M/D.GROUND_PX);if(tint)s.tint=tint;return s},
 // ---- felépítés (egyszer; appváltáskor újra) ----
 build(P){const G=W.GFX,t=H();GDEP.P=P;GDEP.app=G.app;GDEP.built=false;if(GDEP.stage)try{GDEP.stage.destroy({children:true})}catch(e){}if(GDEP.bstage)try{GDEP.bstage.destroy({children:true})}catch(e){}
  GDEP.M=new P.Matrix();GDEP.M2=new P.Matrix();
  if(!GDEP.gc)GDEP.gc=[GDEP.cell(D.G_GRASS),GDEP.cell(D.G_DIRT),GDEP.cell(D.G_CONC),GDEP.cell(D.G_GRAVEL)];const gc=GDEP.gc;
  // -- sütés színpada --
  const b=GDEP.bstage=new P.Container(),bw=GDEP.bw=new P.Container();b.addChild(bw);
  const C=D.CONC,p=t.PAD;GDEP.gt=[[GDEP.tile(P,gc[0],D.GRASS_TINT),0,0,t.PW,t.PH],[GDEP.tile(P,gc[2]),C[0],C[1],C[2],C[3]],[GDEP.tile(P,gc[2],D.PAD_TINT),p[0],p[1],p[2],p[3]],[GDEP.tile(P,gc[1]),D.DIRT_X0,0,t.PW-D.DIRT_X1_IN-D.DIRT_X0,t.PH],
   [GDEP.tile(P,gc[3]),t.RAIL_X-t.RAIL_W/2-D.RAIL_PAD,D.BAKE_Y[0],t.RAIL_W+2*D.RAIL_PAD,t.PH+D.BAKE_Y[1]-D.BAKE_Y[0]]];
  {const X2=W.GROUNDDATA?W.GROUNDDATA.RAIL_X2:0;if(X2>0)GDEP.gt.push([GDEP.tile(P,gc[3]),X2-t.RAIL_W/2-D.RAIL_PAD,D.BAKE_Y[0],t.RAIL_W+2*D.RAIL_PAD,t.PH+D.BAKE_Y[1]-D.BAKE_Y[0]])}// v7.31: a mellékvágány ágya
  for(let i=0;i<GDEP.gt.length;i++){const q=GDEP.gt[i],s=q[0];s.position.set(q[1],q[2]);s.width=q[3];s.height=q[4];s.tilePosition.set(-q[1],-q[2]);bw.addChild(s)}
  const pine=GDEP.T.pine,tree=GDEP.sub('props',D.TREE[0],D.TREE[1],D.TREE[2],D.TREE[3]);GDEP.trB=[];GDEP.trF=[];GDEP.trR=[];
  for(let i=0;i<t.TREES.length;i++){const q=t.TREES[i],s=new P.Sprite(i%2===0?pine:tree);s.anchor.set(.5,1);s._h=i%2===0?D.PINE_H:D.TREE_H;s._x=q[0];s._y=q[1];(q[0]>=t.RAIL_X?GDEP.trR:q[0]+q[1]<34?GDEP.trB:GDEP.trF).push(s)}
  for(let i=0;i<GDEP.trB.length;i++)b.addChild(GDEP.trB[i]);
  GDEP.cv=document.createElement('canvas');GDEP.cv.width=GDEP.cv.height=2;GDEP.ctex=null;GDEP.cspr=new P.Sprite(P.Texture.EMPTY);b.addChild(GDEP.cspr);
  const lamp=GDEP.sub('props',D.LAMP[0],D.LAMP[1],D.LAMP[2],D.LAMP[3]);GDEP.lamps=[];for(let i=0;i<t.LAMPS.length;i++){const s=new P.Sprite(lamp);s.anchor.set(.5,1);b.addChild(s);GDEP.lamps.push(s)}
  const PL=D.PLANT;GDEP.pl=[new P.Sprite(GDEP.sub('plant',PL.hopper[0],PL.hopper[1],PL.hopper[2],PL.hopper[3])),new P.Sprite(GDEP.sub('plant',PL.crusher[0],PL.crusher[1],PL.crusher[2],PL.crusher[3])),new P.Sprite(GDEP.sub('plant',PL.drive[0],PL.drive[1],PL.drive[2],PL.drive[3]))];
  for(let i=0;i<3;i++)GDEP.pl[i].anchor.set(0,1);// a képkockánkénti színpadon, a gép után (a törő és a garat a gép előtt áll)
  const CR=D.CRATE;GDEP.cr=[new P.Sprite(GDEP.sub('crate',CR.crates[0],CR.crates[1],CR.crates[2],CR.crates[3])),new P.Sprite(GDEP.sub('crate',CR.barrels[0],CR.barrels[1],CR.barrels[2],CR.barrels[3]))];
  for(let i=0;i<2;i++){GDEP.cr[i].anchor.set(0,1);b.addChild(GDEP.cr[i])}
  GDEP.mach=new P.Sprite(GDEP.sub('mach',D.MACH[0],D.MACH[1],D.MACH[2],D.MACH[3]));GDEP.mach.anchor.set(0,1);// v7.31: a gép a képkockánkénti színpadon (tolat a Műhely ürítőkapujához)
  for(let i=0;i<GDEP.trF.length;i++)b.addChild(GDEP.trF[i]);
  // -- képkockánkénti színpad --
  const S=GDEP.stage=new P.Container(),sw=GDEP.sw=new P.Container();S.addChild(sw);
  GDEP.bg=GDEP.tile(P,gc[0],D.BG_TINT);const bp=D.BG_PAD;GDEP.bg.position.set(-bp,-bp);GDEP.bg.width=t.PW+2*bp;GDEP.bg.height=t.PH+2*bp;GDEP.bg.tilePosition.set(bp,bp);sw.addChild(GDEP.bg);
  GDEP.rail=GDEP.tile(P,gc[3]);sw.addChild(GDEP.rail);// a zúzottkő-ágy a sütött terület előtt és mögött (a vágány a telken túl is fut)
  GDEP.rail2=GDEP.tile(P,gc[3]);sw.addChild(GDEP.rail2);GDEP.rail3=GDEP.tile(P,gc[3]);sw.addChild(GDEP.rail3);GDEP.rail4=GDEP.tile(P,gc[3]);sw.addChild(GDEP.rail4);// v7.31: a mellékvágány ágya
  GDEP.road=GDEP.tile(P,gc[2],D.ROAD_TINT);sw.addChild(GDEP.road);// v7.31: a bekötőút a telken túl
  GDEP.rpl=new P.Container();S.addChild(GDEP.rpl);if(GDEP.tk)GDEP.tk.destroy(true);const tk=GDEP.tk=GDEP.track(P,t);GDEP.tr1=new P.TilingSprite(tk,1,1);GDEP.tr2=new P.TilingSprite(tk,1,1);GDEP.tr3=new P.TilingSprite(tk,1,1);GDEP.tr4=new P.TilingSprite(tk,1,1);
  for(const q of [GDEP.tr1,GDEP.tr2,GDEP.tr3,GDEP.tr4]){q.tileScale.set(1/D.TRACK_PX,D.TIE_M/D.TRACK_PX);GDEP.rpl.addChild(q)}
  // fák, bokrok, parkoló a telek körül: mögötte és előtte egy-egy konténer
  GDEP.gd=null;if(W.GARDEN){const cr=W.GARDENDATA.CROWN;GDEP.gd=GARDEN.pixi(P,[pine,tree,GDEP.sub('props',cr[0],cr[1],cr[2],cr[3])]);S.addChild(GDEP.gd[0])}
  GDEP.rt=null;GDEP.bspr=new P.Sprite(P.Texture.EMPTY);S.addChild(GDEP.bspr);if(GDEP.gd)S.addChild(GDEP.gd[1]);S.addChild(GDEP.mach);for(let i=0;i<3;i++)S.addChild(GDEP.pl[i]);
  GDEP.pile=new P.Sprite(GDEP.sub('pile',D.PILE[0],D.PILE[1],D.PILE[2],D.PILE[3]));GDEP.pile.anchor.set(.5,1);S.addChild(GDEP.pile);
  // a szalag: síkbeli konténer (a szalag magasságában), két sor
  GDEP.bpl=new P.Container();S.addChild(GDEP.bpl);GDEP.belt=[];const bt=GDEP.T.belt,bk=t.BELT[4]/bt.height;
  for(let k=0;k<2;k++){const s=new P.TilingSprite(bt,1,1);s.tileScale.set(bk,bk);GDEP.bpl.addChild(s);GDEP.belt.push(s)}
  // munkások és árnyékuk
  const WC=D.WK_CELL;GDEP.wf=[];for(let r=0;r<2;r++)for(let c=0;c<D.WK_FR;c++)GDEP.wf.push(GDEP.sub('worker',c*WC[0],r*WC[1],WC[0],WC[1]));
  GDEP.wk=[];GDEP.ws=[];for(let i=0,n=W.LIFE?LIFE.N:0;i<n;i++){const h=new P.Sprite(GDEP.wf[0]);h.anchor.set(D.WK_FOOT[0]/WC[0],D.WK_FOOT[1]/WC[1]);h.tint=0;h.alpha=D.WK_SH_A;h.skew.set(D.WK_SH_SKEW,0);S.addChild(h);GDEP.ws.push(h);
   const s=new P.Sprite(GDEP.wf[0]);s.anchor.set(D.WK_FOOT[0]/WC[0],D.WK_FOOT[1]/WC[1]);S.addChild(s);GDEP.wk.push(s)}
  // vonat: mozdony, kerekek, kocsik
  GDEP.lt=[];const LC=D.LOCO_CELL;for(let i=0;i<D.LOCO.length;i++){const q=D.LOCO[i];GDEP.lt.push(q?GDEP.sub('loco',(i%4)*LC[0]+q[0],((i/4)|0)*LC[1]+q[1],q[2],q[3]):null)}
  GDEP.lo=new P.Sprite(P.Texture.EMPTY);GDEP.lo.anchor.set(0,1);S.addChild(GDEP.lo);
  const PW2=W.GSDATA&&W.GSDATA.PARTS&&W.GSDATA.PARTS.wheel,wt=PW2?GDEP.sub('parts',PW2[0],PW2[1],PW2[2],PW2[3]):P.Texture.WHITE;GDEP.wpx=PW2?PW2[2]:16;
  const wc=()=>{const c=new P.Container(),q=new P.Sprite(wt);q.anchor.set(.5,.5);q.tint=D.WHEEL_TINT;c.addChild(q);S.addChild(c);return c};
  GDEP.wh=[];for(let i=0;i<4;i++)GDEP.wh.push(wc());
  // kocsik, mindegyik után a saját két kereke (a következő kocsi már elé kerül)
  GDEP.wa=[];GDEP.ww=[];const WG=D.WAGON;GDEP.wtx=[WG[0]?GDEP.sub('wagon',WG[0][0],WG[0][1],WG[0][2],WG[0][3]):null,WG[1]?GDEP.sub('wagon',WG[1][0],WG[1][1],WG[1][2],WG[1][3]):null];
  for(let i=0;i<5;i++){const s=new P.Sprite(P.Texture.EMPTY);s.anchor.set(0,1);S.addChild(s);GDEP.wa.push(s);for(let j=0;j<D.WAG_WHEELS.length>>1;j++)GDEP.ww.push(wc())}
  for(let i=0;i<GDEP.trR.length;i++)S.addChild(GDEP.trR[i]);
  if(W.GTAP)GTAP.build(P,S);// v7.31: csapolás – szikra-, füst- és fénykészlet (egyszer)
  GDEP.bk.key=-1;GDEP.built=true;return true},
 // a vetítés (képpont): X = ox + (x−y)·s, Y = oy + (x+y)·s/2 − z·s
 X(x,y,s,ox){return ox+(x-y)*s},Y(x,y,z,s,oy){return oy+(x+y)*s*.5-z*s},
 // a világsík-konténer mátrixa (z magasságban)
 plane(c,s,ox,oy,z){const M=GDEP.M;M.set(s,s*.5,-s,s*.5,ox,oy-z*s);c.transform.setFromMatrix(M)},
 // egy sprite a lenyomata (x0..x0+dx, y0..y0+dy) szerint: bal szél = legbaloldalibb, alj = legalsó vetület
 foot(sp,x0,y0,dx,dy,s,ox,oy,k){sp.position.set(ox+(x0-y0-dy)*s,oy+(x0+dx+y0+dy)*s*.5+D.FOOT_PX*k);sp.scale.set(k,k)},
 // egy álló tárgy (fa, lámpa) a talppontján, adott magassággal (m)
 up(sp,x,y,h,s,ox,oy){const k=h*s/Math.max(1,sp.texture.height);sp.position.set(ox+(x-y)*s,oy+(x+y)*s*.5);sp.scale.set(k,k)},
 // egy forgó kerék a jármű +x oldalán (a y–z síkban): tengely (xw, wy), sugár r (m), elfordulás rot (rad)
 whl(c,xw,wy,r,rot,s,ox,oy){const M=GDEP.M2;M.set(-s,s*.5,0,-s,ox+(xw-wy)*s,oy+(xw+wy)*s*.5-r*s);c.transform.setFromMatrix(M);const q=c.children[0],k=2*r/GDEP.wpx;q.scale.set(k,k);q.rotation=rot;c.visible=true},
 // ---- a mozdulatlan réteg sütése ----
 bakeKey(S,ls,lb,lit){return((S*8+cl(ls|0,0,7))*8+cl(lb|0,0,7))*2+(lit?1:0)},
 bake(S,ls,lb,lit){const P=GDEP.P,G=W.GFX,t=H(),B=GDEP.bk,key=GDEP.bakeKey(S,ls,lb,lit)*4+(GDEP.ver&3);if(B.key===key&&GDEP.rt&&B.g===(G?G.gen|0:0))return true;const t0=pn();
  const Y0=D.BAKE_Y[0],Y1=t.PH+D.BAKE_Y[1],xmin=-Y1*S,xmax=(t.PW-Y0)*S,ymin=(Y0*.5-D.BAKE_ZTOP)*S,ymax=(t.PW+Y1)*.5*S+4,w=Math.ceil(xmax-xmin)+4,h=Math.ceil(ymax-ymin)+4,ox=-xmin+2,oy=-ymin+2;
  // 1) a C2D épületek nagy felbontásban (átlátszó háttéren)
  const cv=GDEP.cv;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}const g=cv.getContext('2d');if(!g)return false;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);
  if(!W.HDEP||!HDEP.bakeStatic(g,S,ox,oy,ls,lb,lit))return false;if(GDEP.ctex&&(GDEP.ctex.width!==w||GDEP.ctex.height!==h)){GDEP.ctex.destroy(true);GDEP.ctex=null}// méretváltáskor új textúra (sütéskor, nem képkockánként)
  if(!GDEP.ctex)GDEP.ctex=new P.Texture(new P.BaseTexture(cv));else GDEP.ctex.baseTexture.update();
  GDEP.cspr.texture=GDEP.ctex;GDEP.cspr.position.set(0,0);GDEP.cspr.scale.set(1,1);
  // 2) a Pixi-elemek ugyanabban a vetítésben
  GDEP.plane(GDEP.bw,S,ox,oy,0);const k=S/D.PPM;
  for(let i=0;i<GDEP.trB.length;i++){const q=GDEP.trB[i];GDEP.up(q,q._x,q._y,q._h,S,ox,oy)}for(let i=0;i<GDEP.trF.length;i++){const q=GDEP.trF[i];GDEP.up(q,q._x,q._y,q._h,S,ox,oy)}
  for(let i=0;i<GDEP.lamps.length;i++){const q=t.LAMPS[i];GDEP.up(GDEP.lamps[i],q[0],q[1],D.LAMP_H,S,ox,oy)}
  for(let i=0;i<2;i++){const q=D.CRATE_AT[i],sp=GDEP.cr[i];GDEP.foot(sp,q[0],q[1],q[2],q[2],S,ox,oy,S*2*q[2]/Math.max(1,sp.texture.width))}
  let rt=GDEP.rt;if(!rt)rt=GDEP.rt=P.RenderTexture.create({width:w,height:h});else if(rt.width!==w||rt.height!==h)rt.resize(w,h);
  G.app.renderer.render(GDEP.bstage,{renderTexture:rt,clear:true});GDEP.bspr.texture=rt;B.S=S;B.ox=ox;B.oy=oy;B.w=w;B.h=h;B.key=key;B.g=G?G.gen|0:0;GDEP.st.bake++;GDEP.bms=pn()-t0;GDEP.bat=now();return true},
 // a sütés lépcsője: a legkisebb, ami ≥ a kijelzett lépték (a minőség-szint korlátjával)
 pick(s){const L=D.BAKE_PPM,q=W.Gov&&Number.isFinite(Gov.q)?cl(Gov.q|0,0,2):2,mx=D.BAKE_MAX[q];let S=L[0];for(let i=0;i<L.length;i++){S=L[i];if(L[i]>=s)break}return Math.min(S,mx)},
 // ---- képkocka: a depó vásznára (x: 2D környezet, eszköz-képpontban) ----
 frame(x){const G=W.GFX,t=H(),P=GDEP.P,Q=ST;GDEP.drew=false;if(!x||!GDEP.built||!G||!G.app||!t)return false;
  const s=Q.s,ox=Q.ox,oy=Q.oy;if(!(s>0)||!Number.isFinite(ox)||!Number.isFinite(oy))return false;
  const S=GDEP.pick(s);if(!GDEP.bake(S,Q.ls,Q.lb,Q.lit))return false;const B=GDEP.bk,kb=s/B.S;
  GDEP.bspr.position.set(ox-B.ox*kb,oy-B.oy*kb);GDEP.bspr.scale.set(kb,kb);
  GDEP.plane(GDEP.sw,s,ox,oy,0);if(GDEP.gd){GARDEN.place(GDEP.gd[0],s,ox,oy);GARDEN.place(GDEP.gd[1],s,ox,oy)}
  // a vágány zúzottkő-ágya a sütött területen kívül (előtte és utána)
  {const rx=t.RAIL_X-t.RAIL_W/2-D.RAIL_PAD,rw=t.RAIL_W+2*D.RAIL_PAD,e=D.RAIL_EXT,r1=GDEP.rail,r2=GDEP.rail2;r1.position.set(rx,e[0]);r1.width=rw;r1.height=D.BAKE_Y[0]-e[0];r1.tilePosition.set(-rx,-e[0]);
   const y2=t.PH+D.BAKE_Y[1];r2.position.set(rx,y2);r2.width=rw;r2.height=t.PH+e[1]-y2;r2.tilePosition.set(-rx,-y2);
   // talpfák és sínek ugyanott (a talpfa közepe e[0] + k·TIE_M-nél, mint a C2D-ben)
   const tx=t.RAIL_X-t.RAIL_W/2,T1=GDEP.tr1,T2=GDEP.tr2,o=e[0]-D.TIE_M/2;GDEP.plane(GDEP.rpl,s,ox,oy,.05);
   T1.position.set(tx,e[0]);T1.width=t.RAIL_W;T1.height=r1.height;T1.tilePosition.set(0,o-e[0]);
   T2.position.set(tx,y2);T2.width=t.RAIL_W;T2.height=r2.height;T2.tilePosition.set(0,o-y2);
   // v7.31: a mellékvágány és a bekötőút a telken túl (GROUNDDATA)
   const GD=W.GROUNDDATA,X2=GD?GD.RAIL_X2:0,r3=GDEP.rail3,r4=GDEP.rail4,T3=GDEP.tr3,T4=GDEP.tr4,on=X2>0;r3.visible=r4.visible=T3.visible=T4.visible=GDEP.road.visible=on;
   if(on){const rx2=X2-t.RAIL_W/2-D.RAIL_PAD,tx2=X2-t.RAIL_W/2;r3.position.set(rx2,e[0]);r3.width=rw;r3.height=r1.height;r3.tilePosition.set(-rx2,-e[0]);r4.position.set(rx2,y2);r4.width=rw;r4.height=r2.height;r4.tilePosition.set(-rx2,-y2);
    T3.position.set(tx2,e[0]);T3.width=t.RAIL_W;T3.height=r1.height;T3.tilePosition.set(0,o-e[0]);T4.position.set(tx2,y2);T4.width=t.RAIL_W;T4.height=r2.height;T4.tilePosition.set(0,o-y2);
    const R=GD.ROAD,rd=GDEP.road;rd.position.set(t.PW,R[1]);rd.width=R[2]-t.PW;rd.height=R[3];rd.tilePosition.set(-t.PW,-R[1])}}
  const k=s/D.PPM;
  // v7.31: a gép a dokkhelytől Q.mo méterre (tolatás a Műhely ürítőkapujához)
  {const m=t.MACH,mk=D.MACH_K,mh=(1-mk)/2,mo=Number.isFinite(Q.mo)?Q.mo:0;if(!(W.DRIG&&DRIG.place(P,GDEP.mach,m,mo,s,ox,oy)))GDEP.foot(GDEP.mach,m[0]+mo+m[2]*mh,m[1]+m[3]*mh,m[2]*mk,m[3]*mk,s,ox,oy,k*mk)}
  // garat, törő, hajtófej: a gép előtt állnak
  {const b=t.BELT,pr=t.PROC;const F=PF;F[0]=b[0]-1.35;F[1]=b[1]-.75;F[2]=2.7;F[3]=3.1;F[4]=pr[0]-.2;F[5]=b[1]-.8;F[6]=pr[1]+.4;F[7]=b[4]+1.6;F[8]=b[2]-1.15;F[9]=b[1]-1.55;F[10]=3.3;F[11]=3.3;
   for(let i=0;i<3;i++){const o=i*4,q=GDEP.pl[i];GDEP.foot(q,F[o],F[o+1],F[o+2],F[o+3],s,ox,oy,s*(F[o+2]+F[o+3])/Math.max(1,q.texture.width))}}
  // halom
  {const p=GDEP.pile,r=Q.pr,hh=Q.ph,P0=t.PILE;if(r>.05){const rx=r*s*1.414,ry=rx*.5,c=D.PILE;p.visible=true;p.position.set(ox+(P0[0]-P0[1])*s,oy+(P0[0]+P0[1])*s*.5+ry);p.scale.set(rx*2/c[2],(ry+hh*s)/c[3])}else p.visible=false}
  // szalag (UV-görgetés)
  {const b=t.BELT,n=Q.lb>=3?2:1,u=Q.bp;GDEP.plane(GDEP.bpl,s,ox,oy,b[5]+.36);for(let i=0;i<2;i++){const q=GDEP.belt[i];q.visible=i<n;if(i>=n)continue;q.position.set(b[0],b[1]+i*2.4+.2);q.width=b[2]-b[0];q.height=b[4]-.4;q.tilePosition.set(u,0)}}
  // munkások: ugyanaz az ingajárat, mint a C2D-ben; a haladás iránya adja a sort és a tükrözést
  {const tt=Q.tt,WH=D.WK_H*s/D.WK_PX,sk=D.WK_SH_K,LF=W.LIFE;for(let i=0;i<GDEP.wk.length;i++){LF.walk(i,tt);const x0=LF.x,y0=LF.y,dx=LF.dx,dy=LF.dy,sx=dx-dy,sy=dx+dy,row=sy>0?0:1,fl=row===0?(sx>0?-1:1):(sx<0?-1:1),fr=row*D.WK_FR+(LF.mv?((tt*D.WK_FPS+i*3)|0)%D.WK_FR:0),X=ox+(x0-y0)*s,Y=oy+(x0+y0)*s*.5,sp=GDEP.wk[i],sh=GDEP.ws[i];
    sp.texture=GDEP.wf[fr];sp.position.set(X,Y);sp.scale.set(WH*fl,WH);sh.texture=GDEP.wf[fr];sh.position.set(X,Y);sh.scale.set(WH*fl,-WH*sk)}}
  // mozdony: a vágány x-én, az orr (−y vége) yN-nél; a fúziós lebeg
  {const L=W.HLOCO,li=L?L.tier(Q.lm):0,tx=GDEP.lt[li],lo=GDEP.lo,x0=t.RAIL_X-1.4,LW=D.LOCO_W,LL=Q.LL;
   if(tx&&Q.yN+LL>-30&&Q.yN<t.PH+30){lo.visible=true;lo.texture=tx;const kk=s*(LL+LW)/Math.max(1,tx.width);GDEP.foot(lo,x0,Q.yN,LW,LL,s,ox,oy,kk);if(L&&L.hov)lo.y-=L.hov*s;
    const WL=D.WHEELS[li],n=WL.length>>1,st=false;for(let i=0;i<4;i++){const c=GDEP.wh[i];if(i>=n){c.visible=false;continue}const r=WL[i*2+1];GDEP.whl(c,x0+LW-D.WHEEL_X,Q.yN+WL[i*2]*LL,r,st?0:-Q.yN/Math.max(.1,r),s,ox,oy)}}
   else{lo.visible=false;for(let i=0;i<4;i++)GDEP.wh[i].visible=false}}
  // kocsik
  {const wt=Q.wt,tx=GDEP.wtx[wt===0?1:0],WW=D.WAG_WHEELS,nw=WW.length>>1,xw=t.RAIL_X-1.3+D.WAGON_W-D.WHEEL_X,st=false;
   for(let i=0;i<5;i++){const sp=GDEP.wa[i],y=Q.yN+Q.LL+i*Q.WL,l=Q.WL-.6,on=!!tx&&i<Q.N&&y<=t.PH+30&&y+l>=-30;sp.visible=on;
    for(let j=0;j<nw;j++){const c=GDEP.ww[i*nw+j];if(!on){c.visible=false;continue}const r=WW[j*2+1];GDEP.whl(c,xw,y+WW[j*2]*l,r,st?0:-Q.yN/Math.max(.1,r),s,ox,oy)}
    if(!on)continue;sp.texture=tx;sp.tint=wt===0?0xffffff:D.WAG_TINT[wt];GDEP.foot(sp,t.RAIL_X-1.3,y,D.WAGON_W,l,s,ox,oy,s*(l+D.WAGON_W)/Math.max(1,tx.width))}}
  for(let i=0;i<GDEP.trR.length;i++){const q=GDEP.trR[i];GDEP.up(q,q._x,q._y,q._h,s,ox,oy)}
  if(W.GTAP)GTAP.frame(s,ox,oy,Q);
  // render a közös rendererrel a depó méretében, majd a vászonra
  const cw=x.canvas.width|0,ch=x.canvas.height|0;if(cw<2||ch<2)return false;G.size(cw,ch);G.app.renderer.render(GDEP.stage);G.frames++;
  x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.fillStyle=t.BG;x.fillRect(0,0,cw,ch);x.imageSmoothingEnabled=true;x.drawImage(G.view,0,0,cw,ch,0,0,cw,ch);
  GDEP.drew=true;GDEP.st.frame++;return true},
 // a depó bezárása után RELEASE_S mp-cel: képek, sütés, színpadok felszabadítása (a következő megnyitáskor újra betöltődnek)
 release(){try{if(GDEP.stage)GDEP.stage.destroy({children:true});if(GDEP.bstage)GDEP.bstage.destroy({children:true});if(GDEP.rt)GDEP.rt.destroy(true);
   if(GDEP.ctex)GDEP.ctex.destroy(true);if(GDEP.tk)GDEP.tk.destroy(true);if(GDEP.gc)for(let i=0;i<GDEP.gc.length;i++)GDEP.gc[i].destroy(true);for(let i=0;i<NK;i++){const q=GDEP.T[KEYS[i]];if(q)q.destroy(true)}}catch(e){}
  GDEP.stage=GDEP.bstage=GDEP.rt=GDEP.ctex=GDEP.gc=GDEP.tk=null;GDEP.T={};GDEP.real=0;GDEP.built=false;GDEP.pre=1;GDEP.bk.key=-1;GDEP.cv=null;GDEP.st.rel++},
 tick(){if(GDEP.real>0&&!GDEP.loading&&GDEP.last>0&&now()-GDEP.last>D.RELEASE_S*1e3)GDEP.release()}
};
W.GDEP=GDEP;
if(typeof W.setInterval==='function')W.setInterval(()=>{try{GDEP.tick()}catch(e){}},5000);
})(typeof window!=='undefined'?window:globalThis);
