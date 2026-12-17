'use strict';
/* v7.0 PixiJS 3–4. lépés: föld alatti WebGL-réteg (GW) – kőzetrétegek, ércerek, járatfal-sáv, barlangok, folyadék-shaderek,
   textúra-betöltő (GTX), Nyugodt kép, lassú-eszköz védelem (Z72). A PIXI itt kamu (csak állapotot tárol); a valódi WebGL-képet
   a böngészős QA ellenőrzi (lyukkeresés, élek, előtte–utána képek). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z72) v7.0 PixiJS 3–4.: kőzet, érc, járatfal, barlang és folyadék WebGL-ből');
const body=(s,a,b)=>{const i=s.indexOf(a),j=b?s.indexOf(b,i+a.length):s.length;ok(i>=0&&j>i,'törzs: '+a);return s.slice(i,j)};
const noGC=(b,w)=>{b=b.replace(/catch\(\w*\)\{\}/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.toFixed\(|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(/);ok(!m,'zero-GC: '+w+(m?' → '+b.slice(Math.max(0,m.index-30),m.index+20):''))};
// kamu PIXI: csak az állapotot tárolja, amit a GW beállít
const mkP=()=>{const v2=()=>({x:0,y:0,set(a,b){this.x=a;this.y=b===undefined?a:b}});
 class Ct{constructor(){this.children=[];this.visible=true;this.x=0;this.y=0;this.scale=v2();this.alpha=1;this.parent=null;this.mask=null;this.filters=null}
  addChild(c){this.children.push(c);c.parent=this;return c}removeChild(c){const i=this.children.indexOf(c);if(i>=0)this.children.splice(i,1);c.parent=null}destroy(){this.destroyed=true}}
 class Sp extends Ct{constructor(tx){super();this.texture=tx;this.tint=0xffffff;this.width=1;this.height=1;this.anchor=v2();this.rotation=0}}
 class Ts extends Sp{constructor(tx,w,h){super(tx);this.width=w;this.height=h;this.tileScale=v2();this.tileScale.set(1,1);this.tilePosition=v2()}}
 class Gr extends Ct{constructor(){super();this.ops=[]}beginFill(c,a){this.ops.push('fill');return this}drawRect(){this.ops.push('rect');return this}drawPolygon(p){this.ops.push('poly:'+p.length);return this}
  endFill(){return this}beginTextureFill(o){this.ops.push('tex');this.tfill=o;return this}}
 const tex=(w,h)=>({width:w,height:h,baseTexture:{wrapMode:0,scaleMode:1},destroy(){this.dead=true}});
 return{Container:Ct,Sprite:Sp,TilingSprite:Ts,Graphics:Gr,Texture:{WHITE:tex(16,16),from:s=>tex(s&&s.width||64,s&&s.height||64)},
  Matrix:class{constructor(){this.a=1}scale(x){this.a*=x;return this}},Filter:class{constructor(v,f,u){this.frag=f;this.uniforms=u}},
  SCALE_MODES:{NEAREST:0,LINEAR:1},WRAP_MODES:{REPEAT:10497}}};
// próbapad: GFX futó állapotban, kamu alkalmazással; Image a betöltő tesztjéhez
const rig=(o={})=>{const g=boot({store:{du_gfx:'pixi'}}),sb=g.sb,P=mkP();sb.PIXI=P;const G=sb.GFX,cnt={render:0,fail:0,blit:0};
 const L={};for(const k of ['sky','parallax','rock','shaft','machine','fx','overlay'])L[k]=new P.Container();
 const root=new P.Container();Object.assign(G,{state:'run',present:'composite',lay:L,root,view:{width:0,height:0},frames:0,w:0,h:0,
  app:{renderer:{resolution:1,resize(w,h){G.view.width=w;G.view.height=h},render(){cnt.render++}}}});
 G.size=(w,h)=>{G.w=w;G.h=h};G.fail=r=>{cnt.fail++;G.state='fail';G.reason=r};
 const imgs=[];sb.Image=class{constructor(){imgs.push(this)}};
 let T=0;sb.performance={now:()=>T};
 const x={canvas:{width:o.W||1000,height:o.H||600},ops:0,save(){},restore(){},setTransform(){},drawImage(v){if(v===G.view)cnt.blit++;T+=o.blitMs||0}};
 const TC=[],texP=(c,li)=>TC[li]||(TC[li]={c:{width:320,height:320,li},dp:1});/* mint a játékban: rétegenként gyorsítótárazott csempe */
 const S=g.T.S,LY=g.T.LY;S.x=0;S.depth=o.depth||1200;S.tn=o.tn||[];
 // a drawF hívásával azonos paraméterek: középpont a világ (rx, ry) pontján; s = dpw·zo
 const draw=(ry,rx=0,s=1,dt=.016,ts=1000)=>sb.GW.draw(x,LY,texP,S,x.canvas.width,x.canvas.height,x.canvas.width/2,x.canvas.height/2,rx,ry,10,s,ts,dt,true);
 return{g,sb,G,P,L,x,cnt,imgs,draw,LY,S,GW:sb.GW,GTX:sb.GTX,tick(ms){T+=ms}}};

t('adatok: fagyasztott GWDATA; a 11 réteg és a 4 kiegészítő kép neve egyezik az MVP-listával; a folyadékok teljesek; a Nyugodt kép megállítja a shadert',()=>{
 const g=boot(),D=g.sb.GWDATA,doc=rd('docs/PixiJS_v7_MVP_grafikai_lista.md');ok(Object.isFrozen(D)&&Object.isFrozen(D.FLUID.water)&&Object.isFrozen(D.LAYER_FILES));
 eq(D.LAYER_FILES.length,11);eq(D.LAYER_FILES.length,g.T.LY.length,'minden rétegnek egy kép');
 for(const f of D.LAYER_FILES.concat(Object.values(D.FILES)))ok(doc.includes('`'+f+'`'),'MVP-lista: '+f);
 eq(D.DIR,'assets/gfx/');eq(D.PPM,64);eq(D.CALM_RATE,0);ok(D.DT_MAX>0&&D.DT_MAX<=.25);
 for(const k of ['water','lava','core']){const F=D.FLUID[k];for(const q of ['amp','speed','scale','glow','mode'])ok(Number.isFinite(F[q]),k+'.'+q)}
 ok(D.SLOW_MS>0&&D.SLOW_MS<16.7&&D.SLOW_N>=60&&D.SLOW_K>0&&D.SLOW_K<1,'lassú-eszköz küszöb')});

t('végleges textúrák: a 11 kőzetréteg (512×512), a vágott fal (256×512 RGBA), a barlangfal (512×512), az ércér (256×256) és a zaj (256×256) PNG-je megvan az assets/gfx alatt; az APK bemásolja, a PWA nem tölti elő',()=>{
 const g=boot(),D=g.sb.GWDATA;for(const f of D.LAYER_FILES){const b=fs.readFileSync(__dirname+'/../assets/gfx/'+f);
  ok(b.slice(1,4).toString()==='PNG','PNG: '+f);eq(b.readUInt32BE(16),512,f+' szélesség');eq(b.readUInt32BE(20),512,f+' magasság');ok([2,6].includes(b[25]),f+' színtípus')}
 const png=f=>{const b=fs.readFileSync(__dirname+'/../assets/gfx/'+f);ok(b.slice(1,4).toString()==='PNG',f);return{w:b.readUInt32BE(16),h:b.readUInt32BE(20),ct:b[25]}};
 const wl=png(D.FILES.wall);eq([wl.w,wl.h,wl.ct].join(),'256,512,6','wall_cut: 256×512 RGBA');const nz=png(D.FILES.noise);eq([nz.w,nz.h].join(),'256,256','fx_noise: 256×256');
 /* a beküldött barlangfal (512×512) és ércér (256×256, x-ben csempe, a keresztmetszet szélén átlátszó) */const cv=png(D.FILES.cave),vn=png(D.FILES.vein);
 eq([cv.w,cv.h,cv.ct].join(),'512,512,6','cave_rock: 512×512 RGBA');eq([vn.w,vn.h,vn.ct].join(),'256,256,6','vein_ore: 256×256 RGBA');
 const sw=rd('sw.js');ok(!/assets\/gfx\//.test(sw.replace(/const GDEP_PRE=\[[^\]]*\];/,'').replace(/const GLAY_PRE=\[[^\]]*\];/,'').replace(/const GREST_PRE=\[[^\]]*\];/,'')),'nincs előtöltve (csak a WebGL mód kéri, futás közben tárolódik; kivétel a depó 12 képe)');
 const cw=rd('mobile/copy-web.js');ok(/assets\/gfx/.test(cw)&&/readdirSync\(GX\)/.test(cw),'APK: bemásolja')});

t('bekötés: szkriptsorrend, sw.js, drawF (gwOn → a Canvas2D kőzetkitöltés kimarad, minden más marad), barlang-menet a js/caves.js-ben',()=>{
 const h=rd('index.html'),s=rd('sw.js'),c=rd('js/caves.js');const ix=f=>h.indexOf('<script src="'+f+'"></script>');
 for(const f of ['data/gfxworld.js','js/gfxtex.js','js/gfxfluid.js','js/gfxworld.js']){ok(ix(f)>0,f);ok(s.includes("'"+f+"'"),'sw: '+f)}
 ok(ix('data/gfxworld.js')<ix('js/gfxworld.js')&&ix('js/gfxtex.js')<ix('js/gfxworld.js')&&ix('js/gfxfluid.js')<ix('js/gfxworld.js')&&ix('js/gfx.js')<ix('js/gfxworld.js'));
 ok(/gwOn=GW\.draw\(x,LY,texP,S,w,h,cx,cy,rx,ry,K,dpw\*zo,ts,dt,!!wbx\)/.test(h),'GW.draw a drawF-ben');ok(/catch\(e\)\{gwOn=false;DBG\.err='gw: '/.test(h),'hiba → Canvas2D');
 ok(/if\(!gwOn\)x\.fillRect\(0,yt,w,b-yt\)/.test(h)&&/else if\(!gwOn\)x\.fillRect\(0,a,w,b-a\)/.test(h),'kőzetkitöltés csak Canvas2D-n');
 ok(/GW\.cavePass\(x\)/.test(c)&&/const pg=!!\(W\.GW&&GW\.cav\)/.test(c),'barlang-menet')});

t('Pixi nélkül (kikapcsolva, betöltés, elvesztett környezet, overlay mód) a GW nem rajzol, a világpufferhez nem nyúl → a Canvas2D kép változatlan',()=>{
 for(const st of ['off','load','lost','fail']){const r=rig();r.G.state=st;eq(r.draw(1200),false,st);eq(r.cnt.blit,0);eq(r.cnt.render,0);eq(r.GW.on,false);eq(r.GW.cav,false)}
 const r=rig();r.G.present='overlay';eq(r.draw(1200),false,'overlay');eq(r.cnt.blit,0);
 const z=rig({W:1,H:1});eq(z.draw(1200),false,'nulla méret');
 const n=rig();eq(n.draw(NaN),false,'NaN kamera');eq(n.cnt.blit,0)});

t('rétegsávok: közös, egész képpontos élek (nincs rés, nincs átfedés) bármely mélységben és nagyításnál; az alapszín a Canvas2D THEME.ly színe',()=>{
 const r=rig(),Z=r.sb.ZM;let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const ds=[3.5,37,400,3999.5,20000.2,35000,410000,660000,2700000,2890000,5150000,6370999];
 for(const d of ds)for(let k=0;k<4;k++){Z.az=1+rnd()*1.4;Z.atx=(rnd()-.5)*300;Z.aty=(rnd()-.5)*300;const s=.5+rnd()*2.5;ok(r.draw(d+rnd()*20,(rnd()-.5)*9000,s),'rajzolt '+d);
  let prev=null,n=0;const Hd=r.GW.Hd;for(let i=0;i<r.GW.base.length;i++){const q=r.GW.base[i];if(!q.visible)continue;n++;
   ok(Number.isInteger(q.y)&&Number.isInteger(q.height)&&q.height>0,'egész él');if(prev!==null)eq(q.y,prev,'közös él '+d);else eq(q.y,r.GW.top,'első sáv a tetőnél');prev=q.y+q.height;
   const B=r.GW.band[i];if(B.visible){eq(B.y,q.y);eq(B.height,q.height);ok(Number.isInteger(B.tilePosition.x)&&Number.isInteger(B.tilePosition.y),'egész csempe-eltolás')}}
  if(r.GW.top>=Hd){eq(n,0,'a kép egésze a felszín fölött');continue}ok(n>=1,'van sáv '+d);const last=r.LY[r.LY.length-1][2],yEnd=Math.round(r.GW.oy+last*r.GW.ppm);eq(prev,Math.min(Hd,Math.max(r.GW.top,yEnd)),'az utolsó sáv a kép aljáig (vagy a Föld középpontjáig) ér '+d);eq(r.GW.n.band,n)}
 Z.az=1;Z.atx=0;Z.aty=0;r.draw(1200);const li=2,q=r.GW.base[li];ok(q.visible,'a 2. réteg látszik 1200 m-en');eq(q.tint,parseInt(String(r.sb.THEME.ly(li,r.LY[li][4])).slice(1),16),'THEME.ly szín')});

t('csempe a világhoz rögzítve: egy csempényi görgetés után ugyanaz az eltolás; a helyettesítő (Canvas2D csempe) és a végleges kép (64 px/m) léptéke',()=>{
 const r=rig(),D=r.sb.GWDATA;r.draw(1200,0,1);const B=r.GW.band[2];const e=r.GTX.LA[2];ok(!e.real,'helyettesítő');eq(e.tw,320);
 near(B.tileScale.x,1*1/(320/320),1e-9,'a Canvas2D csempe 1:1');const p0=B.tilePosition.x,q0=B.tilePosition.y;
 r.draw(1200,32,1);eq(B.tilePosition.x,p0,'32 m = 1 csempe (vízszintes)');r.draw(1200+32,0,1);eq(B.tilePosition.y,q0,'függőleges');
 r.draw(1200,0.1,1);ok(Math.abs(((B.tilePosition.x-p0)+320)%320-319)<=1,'0,1 m = 1 képpont balra');
 // végleges kép: léptéke ppm / 64, a csempe világmérete 512 / 64 = 8 m
 e.real=true;e.tex={width:512,height:512,baseTexture:{}};r.draw(1200,0,1);near(B.tileScale.x,r.GW.ppm/D.PPM,1e-9);const p1=B.tilePosition.x;r.draw(1200,8,1);eq(B.tilePosition.x,p1,'8 m = 1 végleges csempe')});

t('textúra-betöltő: a 11 réteg + 4 kép kérése az assets/gfx alól; sikeres betöltéskor csere (real, ver++), hiánynál a helyettesítő marad; egyszerre csak egy kör',()=>{
 const r=rig();r.draw(1200);const D=r.sb.GWDATA,n=r.imgs.length;eq(n,15,'15 kérés');eq(r.GTX.load(),0,'folyamatban: nincs második kör');
 ok(r.imgs.every(i=>i.src.startsWith('assets/gfx/')));const i0=r.imgs.find(i=>i.src.endsWith(D.LAYER_FILES[2])),iw=r.imgs.find(i=>i.src.endsWith(D.FILES.wall));
 const v0=r.GTX.ver,w0=r.GTX.get('wall').tex;i0.width=i0.height=512;i0.onload();ok(r.GTX.LA[2].real);eq(r.GTX.LA[2].ppm,64);eq(r.GTX.ver,v0+1);
 iw.onerror();eq(r.GTX.get('wall').tex,w0,'hiány: helyettesítő marad');ok(!r.GTX.get('wall').real);
 // a falkép a teljes kőoszlop: a sáv a jobb felét kapja (x = 0 a járat felőli közép); más kép változatlan
 let dx=null;const oc=r.sb.document.createElement;r.sb.document.createElement=t=>{const c=oc(t);c.getContext=()=>({drawImage(im,x){dx=x}});return c};
 const hc=r.GTX.half('wall',{width:256,height:512});eq([hc.width,hc.height].join(),'128,512');eq(dx,-128,'jobb fél');const im={width:512,height:512};eq(r.GTX.half('L3',im),im);
 r.draw(1200);eq(r.GW.band[2].visible?r.GW.band[2].texture:r.GTX.LA[2].tex,r.GTX.LA[2].tex,'a rajzoló átvette')});

t('előtöltés: amint a Pixi fut, a jelenet felépül és a letöltés indul – még az első föld alatti képkocka előtt',()=>{
 const r=rig(),D=r.sb.GWDATA,mine=new Set(D.LAYER_FILES.concat(Object.values(D.FILES)).map(f=>D.DIR+f)),gi=()=>r.imgs.filter(i=>mine.has(i.src)).length;/* a gép 8 képét a js/gfxmach.js külön kéri (Z73) */eq(gi(),0);r.g.frames(1);ok(r.GW.app===r.G.app,'felépítve');eq(gi(),15);r.g.frames(3);eq(gi(),15,'csak egyszer')});

t('ércerek: csak a mélységtartományban; minden látható ér középpontja a VEINS mezőben ér (at > 0); a sávmaszk a sáv határára vág',()=>{
 const r=rig();let tot=0;for(const d of [60,300,1200,9000,60000]){for(let x=-2000;x<=2000;x+=400){r.draw(d,x);const ox=r.GW.ox,oy=r.GW.oy,ppm=r.GW.ppm,seed=r.sb.VEINB.seed();
   for(let k=0;k<3;k++)for(const v of r.GW.vP[k]){if(!v.visible)continue;tot++;ok(r.GW.vC[k].visible);
    const wx=(v.x-ox)/ppm,wd=(v.y-oy)/ppm,m=r.GW.vM[k],ma=(m.y-oy)/ppm,mb=(m.y+m.scale.y-oy)/ppm;if(wd<ma||wd>mb)continue;/* a sávhatáron átnyúló ér középpontja a szomszéd sávba esik – ott a maszk vágja */ok(r.sb.VEINS.at(wx,wd,seed)>0,'ér a középpontban '+wx.toFixed(1)+','+wd.toFixed(1));ok(v.alpha>=.35-1e-9&&v.alpha<=.9+1e-9);ok(Number.isFinite(v.rotation))}}}
 ok(tot>3,'van látható ér ('+tot+')');const K=r.sb.PHYSDATA;r.draw(K.VEIN_DMAX_M+5e5);eq(r.GW.n.vein,0,'a tartomány alatt nincs ér')});

t('járatfal-sáv: akna két oldalt (0 / π), vízszintes járat fent / lent (∓π/2); a belső él a járatfal mögött; a minta a világhoz rögzítve; a halványulás követi a TNL.fade-et',()=>{
 const r=rig({tn:[[0,1000,0,1300],[-40,1200,0,1200]]});r.draw(1200);eq(r.GW.n.wall,4);const W=r.GW.wP.filter(v=>v.visible),D=r.sb.GWDATA,pk=r.GW.ppm/10;
 eq(W.map(v=>+v.rotation.toFixed(4)).join(),[0,+Math.PI.toFixed(4),+(-Math.PI/2).toFixed(4),+(Math.PI/2).toFixed(4)].join());
 near(W[0].x-(r.GW.ox),Math.round((D.TUN_HALF-D.WALL_IN)*pk+r.GW.ox)-r.GW.ox,1,'akna jobb fal');ok(W.every(v=>v.alpha>0&&v.alpha<=D.WALL_A+1e-9&&Number.isInteger(v.x)&&Number.isInteger(v.y)));
 const tp=W[0].tilePosition.y;r.draw(1200+(W[0].tileScale.x*256)/r.GW.ppm);near(r.GW.wP.filter(v=>v.visible)[0].tilePosition.y,tp,1,'világhoz rögzítve');
 const e=rig({tn:[[0,0,0,1200]]});e.sb.TNL.fade=()=>0;e.draw(1200);eq(e.GW.n.wall,0,'teljesen elhalványult');
 const z=rig({tn:[]});z.draw(1200);eq(z.GW.n.wall,0)});

t('barlangok: tó → víz-shader, pokol → láva-shader a barlang alakjában (maszk); a C2D barlangháttér helyett külön menet (cavePass) a díszek alá; textúracserénél újraépül',()=>{
 const r=rig(),C=r.sb.CAV,F=r.sb.GWDATA.FLUID;const lake={id:'L1',t:'lake',x:0,d:1200,rx:30,ry:14},hell={id:'H1',t:'hell',x:30,d:1210,rx:12,ry:8},art={id:'A1',t:'art',x:-30,d:1190,rx:10,ry:6};
 C.near=()=>[lake,hell,art];C.found=()=>({L1:1,H1:1,A1:1});r.draw(1200,0,1,.016,5000);eq(r.GW.n.cave,3);
 const e=id=>r.GW.cave.get(id);eq(e('L1').f.kind,'water');eq(e('H1').f.kind,'lava');eq(e('A1').f,null,'száraz barlang: nincs shader');
 ok(e('L1').fl.mask===e('L1').mask,'maszk');eq(e('L1').body.ops[0],'tex');eq(e('L1').body.ops[1],'poly:'+2*(r.sb.GWDATA.CAVE_N+1));
 near(e('L1').f.uniforms.uTop,1200+14*F.water.top,1e-9,'vízfelszín (m)');eq(r.L.fx.visible,false,'az 1. menetben rejtve');
 const n0=r.cnt.render,b0=r.cnt.blit;ok(r.GW.cavePass(r.x));eq(r.cnt.render,n0+1);eq(r.cnt.blit,b0+1);eq(r.L.rock.visible,true);eq(r.L.shaft.visible,true);eq(r.L.fx.visible,false,'visszaállítva');
 // a végleges barlangfal-kép betöltése után az alakzatok újraépülnek (a textúra a kitöltésbe sül)
 const old=e('L1');r.GTX.get('cave').tex={width:512,height:512,baseTexture:{}};r.draw(1200,0,1,.016,5300);ok(old.root.destroyed,'régi eldobva');ok(e('L1')&&e('L1')!==old,'új alakzat');
 // csak felfedezett vagy közeli barlang látszik (mint a Canvas2D-n)
 const q=rig();q.sb.CAV.near=()=>[{id:'F',t:'lake',x:5000,d:1200,rx:30,ry:14}];q.sb.CAV.found=()=>({});q.draw(1200,5000,1,.016,5000);eq(q.GW.n.cave,0,'messze és felfedezetlen')});

t('folyadék-shader: highp, közös zajtextúra, világhoz rögzített koordináta; képkockánként csak számok íródnak a meglévő tömbökbe; Nyugodt kép: az idő áll',()=>{
 const r=rig(),Fl=r.sb.GFL;ok(/^precision highp float;/.test(Fl.FRAG));ok(/uniform sampler2D uNoise;/.test(Fl.FRAG)&&/uOrigin/.test(Fl.FRAG)&&/uPPM/.test(Fl.FRAG));
 r.draw(1200);const f=Fl.make(r.P,'lava',r.GTX.get('noise').tex),o=f.uniforms.uOrigin;Fl.set(f,10,20,30,4,5,6,null);ok(f.uniforms.uOrigin===o);eq(Array.from(o).join(),'10,20');eq(f.uniforms.uTime,4);
 noGC(body(r.sb.GFL.set.toString(),'set'),'GFL.set');
 const C=r.sb.CALM;C.v=false;const t0=r.GW.t;r.draw(1200,0,1,.02);near(r.GW.t-t0,.02,1e-12);r.draw(1200,0,1,5);near(r.GW.t-t0,.02+r.sb.GWDATA.DT_MAX,1e-12,'DT_MAX-ra vágva');
 C.v=true;const t1=r.GW.t;for(let i=0;i<10;i++)r.draw(1200,0,1,.016);eq(r.GW.t,t1,'Nyugodt kép: áll');C.v=false;r.draw(1200,0,1,-1);eq(r.GW.t,t1,'negatív dt nem léptet vissza');
 // a külső mag rétegén a shader rajta van, a frissítés a rajzban történik
 r.draw(4000000);const B=r.GW.band[r.sb.GWDATA.CORE_LI];ok(B.visible&&B.filters&&B.filters[0]===r.GW.coreF);eq(r.GW.coreF.uniforms.uTime,r.GW.t)});

t('lassú eszköz (hiszterézis): bemelegítés, SLOW_N képkocka mozgóátlag, majd SLOW_HOLD képkockán át tartósan SLOW_MS fölött → Canvas2D tartalék; GC-/betöltési tüske, rövid lassulás, rejtett lap és textúracsere nem kapcsol le',()=>{
 const D=boot().sb.GWDATA;ok(D.SLOW_WARM>0&&D.SLOW_HOLD>=60&&D.SLOW_CLAMP_MS>D.SLOW_MS&&D.SLOW_LO>0&&D.SLOW_LO<1,'adatok');
 // tartósan lassú: a döntés a bemelegítés + az átlag feltöltése + a tartás után (a mérés egy képkockát késik: a következő rajz elején értékelődik)
 const need=D.SLOW_WARM+D.SLOW_N-1+D.SLOW_HOLD+1;const a=rig({blitMs:D.SLOW_MS*2});for(let i=0;i<need-1;i++)a.draw(1200);eq(a.cnt.fail,0,'még nem dönt ('+(need-1)+')');a.draw(1200);eq(a.cnt.fail,1,'lekapcsol ('+need+')');ok(/^slow: \d+\.\d ms$/.test(a.G.reason));
 const b=rig({blitMs:D.SLOW_MS*.5});for(let i=0;i<need*2;i++)b.draw(1200);eq(b.cnt.fail,0,'gyors eszköz');
 // egyetlen óriás tüske (GC, textúra-feltöltés): a vágás (SLOW_CLAMP_MS) miatt az átlag nem ugrik a küszöb fölé tartósan
 const c=rig({blitMs:D.SLOW_MS*.5});for(let i=0;i<need*2;i++){if(i===need)c.tick(5000);c.draw(1200)}eq(c.cnt.fail,0,'egy tüske');
 // rövid lassulás (a tartásnál rövidebb), majd gyors: nem kapcsol, és a számláló a SLOW_LO alatt nullázódik
 const eo={blitMs:D.SLOW_MS*2},e=rig(eo);for(let i=0;i<D.SLOW_WARM+D.SLOW_N+(D.SLOW_HOLD>>1);i++)e.draw(1200);eq(e.cnt.fail,0);ok(e.GW.bh>0,'tartás számol');
 eo.blitMs=D.SLOW_MS*.25;for(let i=0;i<D.SLOW_N*3;i++)e.draw(1200);eq(e.GW.bh,0,'gyors szakasz nulláz');eq(e.cnt.fail,0);
 // textúracsere (GTX.ver vagy GMACH.ver nő): újra bemelegítés
 const f=rig({blitMs:D.SLOW_MS*2});for(let i=0;i<need-5;i++)f.draw(1200);f.GTX.ver++;for(let i=0;i<10;i++)f.draw(1200);eq(f.cnt.fail,0,'csere után újra bemelegít');
 // rejtett lap: nem mér
 const h=rig({blitMs:D.SLOW_MS*2});h.sb.document.hidden=true;for(let i=0;i<need*2;i++)h.draw(1200);eq(h.cnt.fail,0,'rejtett lap');
 const s=rd('js/gfx.js');ok(/lassú a WebGL-kép beillesztése/.test(s)&&/compositing the WebGL image is slow/.test(s))});

t('szélsőértékek: 6371 km, 2,4× nagyítás, apró és óriás vászon – nincs NaN/Infinity a sprite-okon',()=>{
 const fin=v=>Number.isFinite(v);for(const [W,H] of [[2,2],[320,180],[3840,2160]])for(const d of [0.5,6371000,6370999.99]){const r=rig({W,H,tn:[[0,d-50,0,d],[-30,d,0,d]]});r.sb.ZM.az=2.4;r.draw(d,0,3);
  for(const q of r.GW.base.concat(r.GW.band,r.GW.wP))for(const k of ['x','y','width','height','alpha'])ok(fin(q[k]),k+' '+d);
  for(const B of r.GW.band)ok(fin(B.tilePosition.x)&&fin(B.tilePosition.y)&&fin(B.tileScale.x))}});

t('zero-GC: a képkocka útja (draw, veins, walls, ws, lyTint, cavesDraw, cavePass, slow) nem foglal; a barlanglista csak CAVE_MS-onként frissül',()=>{
 const g=boot(),GW=g.sb.GW,src=rd('js/gfxworld.js');for(const k of ['draw','veins','walls','ws','lyTint','cavesDraw','cavePass'])noGC(GW[k].toString(),'GW.'+k);
 noGC(GW.slow.toString().replace(/const r='slow: '\+GW\.bl\.toFixed\(1\)\+' ms';/,''),'GW.slow (a hibaszöveg csak lekapcsoláskor)');
 ok(/ts-GW\.cvT>D\.CAVE_MS/.test(src),'ritkított barlanglista');const r=rig(),C=r.sb.CAV;let n=0;C.near=()=>{n++;return[]};for(let i=0;i<30;i++)r.draw(1200,0,1,.016,1000+i*16);ok(n<=3,'barlanglista hívás: '+n)});
};
