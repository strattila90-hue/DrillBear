/* Drill Up – PixiJS föld alatti réteg (v7.0, 3–4. lépés): kőzetrétegek, ércerek, vágott járatfal-sáv, barlangfal, víz/láva/folyó mag.
   Hibrid összeillesztés: a Pixi a Canvas2D világpufferrel AZONOS képpontméretben és UGYANAZZAL a kamerával (s = dpw·zo, ZM nagyítás:
   az, atx, aty) rajzol, majd a kép a kőzet helyére kerül a Canvas2D világba (drawImage 1:1, egységmátrixszal). Így a rajzsorrend
   (kőzet -> rétegzettség/kőtömbök/izzás -> járatok -> barlangdíszek -> gép -> HUD) és a Dioráma utófeldolgozás változatlan.
   Tűéles illeszkedés: minden határ egész képpontra kerekítve, a szomszédos rétegek ugyanazt a kerekített élt használják (nincs rés,
   nincs átfedés); a csempék eltolása a világ (0 m, 0 m) pontjához rögzített, a csempemérettel maradékolva (float-pontosság mélyen is).
   Zero-GC: minden sprite előre lefoglalt készletből; képkockánként csak számok változnak. Új barlang megjelenésekor épül egy alakzat.
   Ha a Pixi nem fut (kikapcsolva, betöltés, elvesztett környezet, domb a képben), draw() false-t ad, és a Canvas2D rajzol mindent. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gfxworld');
const D=W.GWDATA;
const hx=h=>parseInt(String(h).slice(1),16)||0;
const dark=(c,k)=>(Math.round((c>>16&255)*k)<<16)|(Math.round((c>>8&255)*k)<<8)|Math.round((c&255)*k);
const md=(a,m)=>m>0?((a%m)+m)%m:0;
const CT=['art','fun','lake','cry','ali','hell','nuk','wrk','sak'];
const GW={
 on:false,cav:false,mac:null,app:null,P:null,tv:-1,hd:null,t:0,cTex:null,
 pf:1,wa:1,wd:1,/* v7.14: alacsony minőségű látványprofil: mintalépték, falerősség, falsötétítés */
 s:1,az:1,tx:0,ty:0,ox:0,oy:0,ppm:1,top:0,Wd:0,Hd:0,
 band:[],base:[],bs:[],pP:[],bc:new Int32Array(16),coreF:null,vC:[],vM:[],vP:[],wP:[],cave:null,ce:[],cvT:0,
 CN:0,CI:new Array(64).fill(null),CX:new Float64Array(64),CD:new Float64Array(64),CRX:new Float32Array(64),CRY:new Float32Array(64),CK:new Uint8Array(64),
 bl:0,bn:0,bh:0,sa:0,sw:0,sv:-1,slowMs:D.SLOW_MS,
 LYC:new Int32Array(16),VT:new Int32Array(4),n:{band:0,vein:0,wall:0,cave:0,pock:0},
 // a jelenet felépítése (egyszer egy Pixi-példányhoz; környezetváltás vagy újraindítás után újra)
 build(P){const G=W.GFX,L=G.lay;GW.P=P;GW.app=G.app;W.GTX.init(P);GW.tv=-1;GW.hd=null;GW.bn=0;GW.bl=0;GW.bh=0;GW.sa=0;GW.sw=D.SLOW_WARM;
  GW.band.length=GW.base.length=GW.bs.length=0;for(let i=0;i<D.LAYER_FILES.length;i++){const q=new P.Sprite(P.Texture.WHITE);q.visible=false;L.rock.addChild(q);GW.base.push(q);GW.bs.push(null);
   const t=new P.TilingSprite(P.Texture.WHITE,1,1);t.visible=false;L.rock.addChild(t);GW.band.push(t)}
  {const q=W.GTX.macro();GW.mac=q?new P.TilingSprite(P.Texture.from(q),1,1):null;if(GW.mac){GW.mac.texture.baseTexture.wrapMode=P.WRAP_MODES.REPEAT;GW.mac.visible=false;L.rock.addChild(GW.mac)}}/* v8.20: foltos tónus */
  GW.coreF=W.GFL.make(P,'core',W.GTX.get('noise').tex);
  GW.vC.length=GW.vM.length=GW.vP.length=0;const per=Math.ceil(D.VEIN_MAX/3);
  for(let k=0;k<3;k++){const c=new P.Container(),m=new P.Graphics();m.beginFill(0xffffff).drawRect(0,0,1,1).endFill();c.mask=m;L.rock.addChild(m);L.rock.addChild(c);GW.vC.push(c);GW.vM.push(m);
   const pool=[];for(let i=0;i<per;i++){const v=new P.TilingSprite(P.Texture.WHITE,1,1);v.anchor.set(.5,.5);v.visible=false;c.addChild(v);pool.push(v)}GW.vP.push(pool)}
  /* v7.09: ásványzsebek (js/orebind.js) – előre lefoglalt sprite-készlet a telérek fölött */GW.pP.length=0;if(W.ORB){const c=new P.Container();L.rock.addChild(c);/* v7.20: darabok (ORB.vis – a szakaszok képláncai) */for(let i=0;i<ORESDATA.POCKET.PIECE_MAX;i++){const q=new P.Sprite(P.Texture.WHITE);q.anchor.set(.5,.5);q.visible=false;c.addChild(q);GW.pP.push(q)}}
  GW.wP.length=0;for(let i=0;i<D.TUN_MAX*2;i++){const t=new P.TilingSprite(P.Texture.WHITE,1,1);t.visible=false;L.shaft.addChild(t);GW.wP.push(t)}
  if(W.WGL)W.WGL.build(P,GW.app,L.shaft);/* a sütött darabok és a makett-homály a falsáv fölött */
  GW.cave=new Map();GW.ce.length=0;GW.cTex=null;GW.cvT=-1e9;GW.CN=0;
  for(let i=0;i<4;i++)GW.VT[i]=hx(D.VEIN_TINT[i]);W.GTX.load();return true},
 // egy barlang alakja (helyi koordináta: méter, középpont = 0,0) – a js/caves.js blob() képlete
 poly(c,sc){const n=D.CAVE_N,o=[];for(let i=0;i<=n;i++){const a=i/n*6.2832,kk=c.t==='nuk'||c.t==='wrk'?.4:1,w=1+kk*(.13*Math.sin(a*3+c.x)+.08*Math.sin(a*7+c.d)+.05*Math.sin(a*13));
   o.push(Math.cos(a)*c.rx*w*sc,Math.sin(a)*c.ry*w*sc*(Math.sin(a)>0?.82:1))}return o},
 mkCave(c,k){const P=GW.P,root=new P.Container(),pts=GW.poly(c,1),halo=new P.Graphics(),body=new P.Graphics(),T=W.GTX.get('cave'),M=new P.Matrix();M.scale(1/D.PPM,1/D.PPM);
  halo.beginFill(0x000000,D.CAVE_HALO_A).drawPolygon(GW.poly(c,D.CAVE_HALO)).endFill();
  body.beginTextureFill({texture:T.tex,color:hx(D.CAVE_TINT[CT[k]]||'#444444'),matrix:M}).drawPolygon(pts).endFill();
  root.addChild(halo);root.addChild(body);const e={root,halo,body,f:null,fl:null,mask:null,seen:0,k,id:0};
  const kind=CT[k]==='lake'?'water':CT[k]==='hell'?'lava':null;
  if(kind){const F=D.FLUID[kind],fl=new P.Sprite(P.Texture.WHITE),mask=new P.Graphics();mask.beginFill(0xffffff).drawPolygon(pts).endFill();
   fl.x=-c.rx*1.2;fl.y=c.ry*F.top;fl.width=c.rx*2.4;fl.height=c.ry*1.2;fl.mask=mask;e.f=W.GFL.make(P,kind,W.GTX.get('noise').tex);fl.filters=[e.f];e.fl=fl;e.mask=mask;e.kind=kind;
   root.addChild(mask);root.addChild(fl)}
  W.GFX.lay.fx.addChild(root);return e},
 // a látható barlangok listája (ritkán frissül; a Canvas2D rajzzal azonos szabály: felfedezett vagy közeli)
 caves(rx,ry,w,h,K,St){const C=W.CAV;GW.CN=0;if(!C||!C.near)return;const x0=rx-(w/2)/K-80,x1=rx+(w/2)/K+80,d0=ry-(h/2)/K-60,d1=ry+(h/2)/K+60;if(d1<5)return;
  const F=C.found?C.found():{},L=C.near(x0,x1,d0,d1),sx=St?St.x:rx,sd=St?St.depth:ry;
  for(let i=0;i<L.length&&GW.CN<GW.CI.length;i++){const c=L[i];if(!F[c.id]&&!(Math.hypot(c.x-sx,c.d-sd)<160+c.rx))continue;const k=CT.indexOf(c.t);
   const j=GW.CN++;GW.CI[j]=c.id;GW.CX[j]=c.x;GW.CD[j]=c.d;GW.CRX[j]=c.rx;GW.CRY[j]=c.ry;GW.CK[j]=k<0?4:k;
   if(!GW.cave.has(c.id)){if(GW.cave.size>=D.CAVE_MAX)GW.evict();const e=GW.mkCave(c,GW.CK[j]);e.id=c.id;GW.cave.set(c.id,e);GW.ce.push(e)}}},
 evict(){let old=null,ok=0;GW.cave.forEach((e,id)=>{if(old===null||e.seen<ok){old=id;ok=e.seen}});if(old===null)return;GW.drop(GW.cave.get(old))},
 drop(e){if(!e)return;GW.cave.delete(e.id);const i=GW.ce.indexOf(e);if(i>=0)GW.ce.splice(i,1);
  try{e.root.parent&&e.root.parent.removeChild(e.root);e.root.destroy({children:true})}catch(err){}},
 // a barlangfal textúrája az alakzatba sül: textúracserénél (végleges kép betöltve) újraépül
 clearCaves(){while(GW.ce.length)GW.drop(GW.ce[GW.ce.length-1]);GW.cvT=-1e9},
 // a képkocka: true = a Pixi rajzolta a kőzetet és beillesztette a világpufferbe
 draw(x,LY,texP,St,w,h,cx,cy,rx,ry,K,s,ts,dt,hd,Ys,lcc){const G=W.GFX;GW.on=false;GW.cav=false;GW.slowTick();
  if(!G||G.state!=='run'||G.present!=='composite'||!G.app||!W.GTX||!W.GFL||!x||!x.canvas)return false;
  const P=W.PIXI;if(GW.app!==G.app)GW.build(P);
  const Wd=x.canvas.width|0,Hd=x.canvas.height|0;if(Wd<2||Hd<2)return false;if(Wd!==GW.Wd||Hd!==GW.Hd)GW.sw=D.SLOW_WARM;G.size(Wd,Hd);GW.Wd=Wd;GW.Hd=Hd;
  const Z=W.ZM,az=Z&&Z.az>0?Z.az:1,tx=Z?Z.atx||0:0,ty=Z?Z.aty||0:0,ppm=s*az*K,ox=s*(az*(cx-rx*K)+tx),oy=s*(az*(cy-ry*K)+ty);
  if(!(ppm>0)||!Number.isFinite(ox)||!Number.isFinite(oy))return false;
  GW.s=s;GW.az=az;GW.tx=tx;GW.ty=ty;GW.ppm=ppm;GW.ox=ox;GW.oy=oy;
  GW.t+=Math.min(Math.max(+dt||0,0),D.DT_MAX);
  const SM=P.SCALE_MODES,tv=W.GTX.ver,hdc=hd!==GW.hd;
  /* v7.14: legalacsonyabb minőség – nagyobb kőzetminta, erősebb járatfal (THEMEDATA.LOQ); a réteghatárok és a világ-méretek nem változnak */
  const LQ=W.THEME&&THEME.lo&&THEME.lo()?W.THEMEDATA.LOQ:null;GW.pf=LQ?LQ.PAT:1;GW.wa=LQ?LQ.WALL_A:1;GW.wd=LQ?LQ.WALL_DK:1;
  // 1) rétegsávok – közös, kerekített élek
  const top=Math.max(0,Math.round(oy));GW.top=top;let nb=0;
  for(let li=0;li<GW.band.length&&li<LY.length;li++){const B=GW.band[li],l=LY[li],a=Math.min(Hd,Math.max(top,Math.round(oy+l[1]*ppm))),b=Math.min(Hd,Math.max(top,Math.round(oy+l[2]*ppm)));
   const Q=GW.base[li];if(b<=a){B.visible=false;Q.visible=false;continue}
   // alapszín (a Canvas2D-vel azonos: THEME.ly), alatta nincs rés; a szöveg->szám átváltás csak színváltáskor
   const cs=W.THEME&&THEME.ly?THEME.ly(li,l[4]):l[4];if(cs!==GW.bs[li]){GW.bs[li]=cs;GW.bc[li]=hx(cs)}Q.visible=true;Q.tint=GW.bc[li];Q.x=0;Q.y=a;Q.width=Wd;Q.height=b-a;
   const e0=W.GTX.LA[li],e=W.GTX.layer(li,e0&&e0.real?null:texP(x,li));if(!e||!e.tex){B.visible=false;continue}
   if(B.texture!==e.tex){B.texture=e.tex}
   if((hdc||tv!==GW.tv)&&!e.real&&e.tex.baseTexture)e.tex.baseTexture.scaleMode=hd?SM.NEAREST:SM.LINEAR;
   B.visible=true;B.x=0;B.y=a;B.width=Wd;B.height=b-a;nb++;
   let k,tw;if(e.real){k=ppm/D.PPM*(D.LAYER_K[li]||1);tw=e.tex.width*k}else{k=s*az/((e.tex.width||1)/(e.tw||320));tw=e.tw*s*az}k*=GW.pf;tw*=GW.pf;
   B.tileScale.set(k,k);B.tilePosition.set(Math.round(md(ox,tw)),Math.round(md(oy-a,tw)));
   if(li===D.CORE_LI){if(!B.filters)B.filters=[GW.coreF];W.GFL.set(GW.coreF,ox,oy,ppm,GW.t,0,1,W.GTX.get('noise').tex)}}
  GW.n.band=nb;
  // v8.20: a világhoz rögzített foltos tónus a rétegsávok fölött (az erek, zsebek és járatok alatt)
  {const M=GW.mac;if(M){const hm=Hd-top;M.visible=nb>0&&hm>0;if(M.visible){const mw=D.MACRO.W*ppm,mh=D.MACRO.H*ppm;M.x=0;M.y=top;M.width=Wd;M.height=hm;M.tileScale.set(mw/D.MACRO.PX,mh/D.MACRO.PX);M.tilePosition.set(Math.round(md(ox,mw)),Math.round(md(oy-top,mh)))}}}
  // 2) ércerek (core/terrain/veins.js) – sávonként külön, a sáv mélységtartományára vágva
  GW.veins(LY,Wd,Hd,top);
  GW.pockets(Wd,Hd,top,hd);
  // 3) vágott járatfal-sáv a járatok mentén (a Canvas2D járatbelső és perem erre kerül)
  GW.walls(LY,St,K,top);
  // 4) barlangok: fal + tó/láva shader
  {const ct=W.GTX.get('cave').tex;if(ct!==GW.cTex){if(GW.cTex)GW.clearCaves();GW.cTex=ct}}if(ts-GW.cvT>D.CAVE_MS||GW.cvT>ts){GW.cvT=ts;GW.caves(rx,ry,w,h,K,St)}GW.cavesDraw(ts);
  GW.tv=tv;GW.hd=hd;
  // 5) render és beillesztés a világpufferbe 1:1 (a barlangok külön menetben, a Canvas2D barlangháttér helyén: cavePass)
  G.lay.fx.visible=false;if(W.WGL&&Ys!==undefined&&hd&&W.WGL.frame(x,s,w,h,cx,cy,rx,ry,K,Ys,LY,lcc))W.WGL.blur(G.root,Wd,Hd,s,cy,K,ox,oy,ppm);/* Ys: a sütött darabok futhatnak (index.html) */
  G.app.renderer.render(G.root);G.frames++;if(W.GFXP&&GFXP.pendW)GFXP.mergeW(G.app);/* v7.50: a forduló szikrái és szemcséi ugyanebben a képben */
  const t0=GW.now();x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.drawImage(G.view,0,0);x.restore();
  GW.on=true;GW.cav=true;GW.slowAdd(GW.now()-t0);return true},
 /* v7.14: szín (0xRRGGBB) sötétítése f-szeresre – egész műveletek, nincs foglalás */
 dk(c,f){if(!(f<1)||!(f>=0))return c;return(((c>>16&255)*f)<<16)|(((c>>8&255)*f)<<8)|((c&255)*f|0)},
 now(){return W.performance&&performance.now?performance.now():Date.now()},
 // a beillesztés idejének mozgóátlaga (Diagnosztika; v7.14: csak mérés)
 // lassú eszköz: a képkocka összes beillesztési ideje (világ + gép, slowAdd) a következő képkocka elején számít (slowTick)
 slowAdd(ms){if(ms>=0&&ms<1e6)GW.sa+=ms},
 slowTick(){const ms=GW.sa;GW.sa=0;if(ms>0)GW.slow(ms)},
 // egy képkocka mintája: bemelegedés (textúra-változás után) -> levágott minta -> mozgóátlag -> tartós túllépés -> Canvas2D
 slow(ms){if(!(ms>=0))return;const v=(W.GTX?GTX.ver:0)+(W.GMACH?GMACH.ver:0);if(v!==GW.sv){GW.sv=v;GW.sw=D.SLOW_WARM}
  if(GW.sw>0){GW.sw--;return}const d=W.document;if(d&&d.hidden)return;
  const q=ms<D.SLOW_CLAMP_MS?ms:D.SLOW_CLAMP_MS;GW.bn++;GW.bl=GW.bn===1?q:GW.bl+(q-GW.bl)*D.SLOW_K;if(GW.bn<D.SLOW_N)return;
  /* v7.14: csak mérés (Diagnosztika) – lassúság miatt nincs motorváltás (a Canvas2D játékmotor megszűnt) */},
 // 2. menet: a barlangok (fal + tó/láva) – a js/caves.js rajza előtt hívódik, így a rétegzettség, a kőtömbök és a járatok
 // fölé, a barlangdíszek (cseppkő, kristály, kapu) alá kerülnek – ugyanaz a sorrend, mint a Canvas2D úton
 cavePass(x){const G=W.GFX;if(!GW.on||GW.n.cave<1||!G||G.state!=='run'||!G.app||!x)return false;const L=G.lay;
  L.rock.visible=false;L.shaft.visible=false;L.fx.visible=true;G.app.renderer.render(G.root);L.rock.visible=true;L.shaft.visible=true;L.fx.visible=false;
  x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.drawImage(G.view,0,0);x.restore();return true},
 // v7.09: a látható ásványzsebek (js/orebind.js ORB.vis – előre lefoglalt tömbök) a sprite-készletre; foglalás nélkül
 pockets(Wd,Hd,top,hd){const p=GW.pP,O=W.ORB;let u=0;
  if(O&&p.length&&!hd&&O.pixi(GW.P,GW.app)){/* Dioráma módban a kőtömbös rétegek (HROCK) fölé a Canvas2D rajzolja */const ppm=GW.ppm,ox=GW.ox,oy=GW.oy,n=O.vis((0-ox)/ppm,(Wd-ox)/ppm,(top-oy)/ppm,(Hd-oy)/ppm,ppm/(GW.s||1)),T=O.ptex;
   for(let q=0;q<n&&u<p.length;q++){const v=p[u++],t=T[O.VO[q]*4+O.VT[q]];if(v.texture!==t)v.texture=t;v.visible=true;v.x=ox+O.VX[q]*ppm;v.y=oy+O.VD[q]*ppm;v.rotation=O.VA[q];
    /* v7.20: forgatott, enyhén nyújtott darab; minden második tükrözve (a scale közvetlenül: a width/height a régi előjelet vinné tovább) */v.scale.set(O.VW[q]*ppm/(t.orig.width||1),O.VF[q]*O.VH[q]*ppm/(t.orig.height||1))}}
  GW.n.pock=u;for(let i=u;i<p.length;i++)if(p[i].visible)p[i].visible=false},
 veins(LY,Wd,Hd,top){const V=W.VEINS,K=W.PHYSDATA;let nv=0;for(let k=0;k<3;k++){GW.vC[k].visible=false;const p=GW.vP[k];for(let i=0;i<p.length;i++)p[i].visible=false}
  if(!V||!K){GW.n.vein=0;return}const ox=GW.ox,oy=GW.oy,ppm=GW.ppm,X0=(0-ox)/ppm,X1=(Wd-ox)/ppm,D0=Math.max(K.VEIN_DMIN_M,(top-oy)/ppm),D1=Math.min(K.VEIN_DMAX_M,(Hd-oy)/ppm);
  if(D1<=D0){GW.n.vein=0;return}const seed=W.VEINB&&VEINB.seed?VEINB.seed():12345,SG=V.SG,T=W.GTX.get('vein'),th=T.tex.height||128,tw=T.tex.width||128;
  let b0=V.band(D0),b1=V.band(D1);if(b1-b0>2)b0=b1-2;
  for(let b=b0,k=0;b<=b1&&k<3;b++,k++){const lo=b===0?0:K.VEIN_D0_M*Math.pow(2,b),hi=b===0?2*K.VEIN_D0_M:K.VEIN_D0_M*Math.pow(2,b+1),dl=Math.max(D0,lo),dh=Math.min(D1,hi);if(dh<=dl)continue;
   const m=GW.vM[k],ya=Math.round(oy+dl*ppm),yb=Math.round(oy+dh*ppm);GW.vC[k].visible=true;m.x=0;m.y=ya;m.scale.set(Wd,Math.max(1,yb-ya));
   const cs=K.VEIN_CELL0_M*Math.pow(2,b),pool=GW.vP[k];let u=0;
   for(let i=Math.floor(X0/cs)-1;i<=Math.floor(X1/cs)+1&&u<pool.length;i++)for(let j=Math.floor(dl/cs)-1;j<=Math.floor(dh/cs)+1&&u<pool.length;j++){
    if(!V.cell(i,j,b,seed))continue;const L2=SG[4]*ppm,W2=SG[5]*ppm;if(L2<1&&W2<.5)continue;
    const cxp=ox+SG[0]*ppm,cyp=oy+SG[1]*ppm,r=Math.max(L2,W2*2);if(cxp+r<0||cxp-r>Wd||cyp+r<ya||cyp-r>yb)continue;
    const v=pool[u++];if(v.texture!==T.tex)v.texture=T.tex;v.visible=true;v.x=cxp;v.y=cyp;v.rotation=Math.atan2(SG[3],SG[2]);v.width=2*L2;v.height=Math.max(1,2*W2);
    const sc=Math.max(1,2*W2)/th;v.tileScale.set(sc,sc);v.tilePosition.set(md(SG[7]*tw*sc,tw*sc),0);
    v.tint=GW.VT[Math.min(3,Math.floor(SG[7]*4))];const g=Math.max(0,Math.min(1,SG[6]));v.alpha=D.VEIN_A[0]+(D.VEIN_A[1]-D.VEIN_A[0])*g}
   nv+=u}GW.n.vein=nv},
 // járatfal-sávok: függőleges akna két oldalt (0 / π), vízszintes járat fent / lent (−π/2 / +π/2); a minta a világhoz rögzített
 walls(LY,St,K,top){const p=GW.wP;for(let i=0;i<p.length;i++)p[i].visible=false;const tn=St&&St.tn;if(!tn||!tn.length){GW.n.wall=0;return}
  const T=W.GTX.get('wall'),tex=T.tex,tw=tex.width||128,th=tex.height||256,ppm=GW.ppm,ox=GW.ox,oy=GW.oy,pk=ppm/K,Wd=GW.Wd,Hd=GW.Hd,
   wIn=(D.TUN_HALF-D.WALL_IN)*pk,wid=(D.WALL_IN+D.WALL_W)*pk,sc=wid/tw,L=th*sc,TN=W.TNL;if(wid<1){GW.n.wall=0;return}let u=0;
  const TT=W.TNT,tOn=!!(TT&&TT.on),tN=tOn?Math.min(tn.length,TT.k+1):tn.length;/* v7.24 B: a falsáv is a megjelenített fúrófejnél ér véget (js/tntrim.js) */
  for(let q=0;q<tN&&u+1<p.length;q++){const t=tn[q];if(!t)continue;const tr=tOn&&q===TT.k,x1=ox+t[0]*ppm,y1=oy+t[1]*ppm,x2=ox+(tr?TT.ex:t[2])*ppm,y2=oy+(tr?TT.ey:t[3])*ppm,al=Math.min(1,(TN&&TN.fade?TN.fade(t):1)*D.WALL_A*GW.wa);if(!(al>0))continue;
   const md2=(t[1]+t[3])*.5,c=GW.dk(GW.lyTint(LY,md2),GW.wd);
   if(t[1]===t[3]){if(y1<top-wid-wIn||y1>Hd+wid+wIn)continue;const a=Math.max(-wid,Math.min(x1,x2)),b=Math.min(Wd+wid,Math.max(x1,x2));if(b-a<1)continue;
    let v=p[u++];GW.ws(v,tex,a,y1-wIn,-Math.PI/2,b-a,sc,md(ox-a,L),c,al,wid);v=p[u++];GW.ws(v,tex,b,y1+wIn,Math.PI/2,b-a,sc,md(b-ox,L),c,al,wid)}
   else if(t[0]===t[2]){if(x1<-wid-wIn||x1>Wd+wid+wIn)continue;const a=Math.max(top,Math.min(y1,y2)),b=Math.min(Hd+wid,Math.max(y1,y2));if(b-a<1)continue;
    let v=p[u++];GW.ws(v,tex,x1+wIn,a,0,b-a,sc,md(oy-a,L),c,al,wid);v=p[u++];GW.ws(v,tex,x1-wIn,b,Math.PI,b-a,sc,md(b-oy,L),c,al,wid)}}
  GW.n.wall=u},
 ws(v,tex,x,y,rot,len,sc,tp,c,al,wid){if(v.texture!==tex)v.texture=tex;v.visible=true;v.x=Math.round(x);v.y=Math.round(y);v.rotation=rot;v.width=wid;v.height=Math.max(1,Math.round(len));
  v.tileScale.set(sc,sc);v.tilePosition.set(0,Math.round(tp));v.tint=c;v.alpha=al},
 lyTint(LY,d){let li=0;for(let i=0;i<LY.length;i++)if(d>=LY[i][1])li=i;if(!GW.LYC[15]){for(let i=0;i<LY.length&&i<15;i++)GW.LYC[i]=dark(hx(LY[i][4]),D.WALL_DARK);GW.LYC[15]=1}return GW.LYC[li]},
 cavesDraw(ts){let nc=0;const ppm=GW.ppm,ox=GW.ox,oy=GW.oy;for(let i=0;i<GW.ce.length;i++)GW.ce[i].root.visible=false;
  for(let j=0;j<GW.CN;j++){const e=GW.cave.get(GW.CI[j]);if(!e)continue;const px=ox+GW.CX[j]*ppm,py=oy+GW.CD[j]*ppm,r=Math.max(GW.CRX[j],GW.CRY[j])*1.3*ppm;
   if(px+r<0||px-r>GW.Wd||py+r<GW.top||py-r>GW.Hd)continue;e.root.visible=true;e.root.x=px;e.root.y=py;e.root.scale.set(ppm,ppm);e.seen=ts;nc++;
   if(e.f){const F=D.FLUID[e.kind];W.GFL.set(e.f,ox,oy,ppm,GW.t,GW.CD[j]+GW.CRY[j]*F.top,GW.CRY[j]*1.2,W.GTX.get('noise').tex)}}
  GW.n.cave=nc}
};
W.GW=GW;
// előtöltés: amint a Pixi fut, felépül a jelenet és elindul a végleges textúrák letöltése (az első leereszkedéskor már készen vannak)
if(W.on)W.on('frame',()=>{GW.slowTick();const G=W.GFX;if(G&&G.state==='run'&&G.present==='composite'&&G.app&&GW.app!==G.app&&W.PIXI&&W.GTX&&W.GFL)try{GW.build(W.PIXI)}catch(e){if(W.DBG)DBG.err='gw: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
