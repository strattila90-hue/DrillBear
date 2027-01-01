'use strict';
/* v7.0 PixiJS 5–6. lépés: a fúrógép Pixi-rétege (GMACH: test, díszítés, kosz, lánctalp, kerekek, forgó fej + izzás) és a részecskeréteg
   (GFXP: szemcse, por, szikra egy atlaszból, ParticleContainer, előre lefoglalt spritek). A PIXI itt kamu: csak az állapotot tárolja;
   a valódi WebGL-képet a böngészős QA ellenőrzi (előtte–utána képek). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z73) v7.0 PixiJS 5–6.: fúrógép-réteg és részecskék');
const noGC=(b,w)=>{b=b.replace(/catch\(\w*\)\{\}/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.toFixed\(|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(/);ok(!m,'zero-GC: '+w+(m?' → '+b.slice(Math.max(0,m.index-30),m.index+30):''))};
const png=f=>{const b=fs.readFileSync(__dirname+'/../assets/gfx/'+f);ok(b.slice(1,4).toString()==='PNG','PNG: '+f);return{w:b.readUInt32BE(16),h:b.readUInt32BE(20),ct:b[25]}};
// kamu PIXI (a GMACH és a GFXP által használt osztályok)
const mkP=()=>{const v2=()=>({x:0,y:0,set(a,b){this.x=a;this.y=b===undefined?a:b},copyFrom(p){this.x=p.x;this.y=p.y;return this}});/* v7.27: copyFrom (a csukló iker-sprite-jai) */
 class Ct{constructor(){this.children=[];this.visible=true;this.x=0;this.y=0;this.position=v2();this.pivot=v2();this.scale=v2();this.scale.set(1);this.alpha=1;this.rotation=0;this.mask=null;this.filters=null;
  this.transform={setFromMatrix:m=>{this.M=m}}}addChild(c){this.children.push(c);c.parent=this;return c}}
 class Sp extends Ct{constructor(tx){super();this.texture=tx;this.tint=0xffffff;this.width=1;this.height=1;this.anchor=v2()}}
 class Ts extends Sp{constructor(tx,w,h){super(tx);this.width=w;this.height=h;this.tileScale=v2();this.tilePosition=v2()}}
 class Gr extends Ct{beginFill(){return this}drawRect(){return this}drawCircle(){return this}lineStyle(){return this}endFill(){return this}}
 class Buf{constructor(d){this.data=d;this.n=0}update(){this.n++}}
 class Geo{constructor(){this.b={}}addAttribute(k,d){this.b[k]=new Buf(d);return this}addIndex(){return this}getBuffer(k){return this.b[k]}}
 class Mesh extends Ct{constructor(tx,v,u,i){super();this.texture=tx;this.geometry=new Geo();this.geometry.addAttribute('aVertexPosition',v);this.geometry.addAttribute('aTextureCoord',u);this.vertices=v;this.uvs=u;this.indices=i}}
 const tex=(w,h)=>({width:w,height:h,baseTexture:{wrapMode:0},orig:{width:w,height:h}});
 class BT{constructor(){this.valid=true;this.h={}}once(e,f){this.h[e]=f}}
 return{Container:Ct,ParticleContainer:class extends Ct{constructor(n,o){super();this.max=n;this.opt=o}},Sprite:Sp,TilingSprite:Ts,Graphics:Gr,SimpleMesh:Mesh,
  Texture:Object.assign(function(b,r){return{base:b,frame:r,width:r.width,height:r.height}},{WHITE:tex(16,16),from:s=>tex(s&&s.width||64,s&&s.height||64)}),
  BaseTexture:{from:()=>new BT()},Rectangle:function(x,y,w,h){this.x=x;this.y=y;this.width=w;this.height=h},
  Matrix:class{constructor(){this.a=1;this.b=0;this.c=0;this.d=1;this.tx=0;this.ty=0}},Filter:class{constructor(v,f,u){this.frag=f;this.uniforms=u}},
  BLEND_MODES:{MULTIPLY:2,ADD:1},WRAP_MODES:{REPEAT:10497},DRAW_MODES:{TRIANGLE_STRIP:5}}};
const rig=()=>{const g=boot({store:{du_gfx:'pixi',du_theme:'hd2d'}}),sb=g.sb,P=mkP();sb.PIXI=P;const G=sb.GFX,cnt={render:0,blit:0};
 Object.assign(G,{state:'run',present:'composite',view:{width:0,height:0},app:{renderer:{render(){cnt.render++}}}});G.size=()=>{};
 const imgs=[];sb.Image=class{constructor(){imgs.push(this)}};
 const x={canvas:{width:1000,height:600},save(){},restore(){},setTransform(){},drawImage(v){if(v===G.view)cnt.blit++}};
 return{g,sb,P,G,cnt,imgs,x,GM:sb.GMACH,GP:sb.GFXP}};

t('adatok: fagyasztott GMDATA/FXDATA; a 9 géprész és az fx-atlasz PNG-je a listázott @2x méretben; az atlasz cellái a képen belül; a nevek az MVP-listában',()=>{
 const g=boot(),D=g.sb.GMDATA,F=g.sb.FXDATA,doc=rd('docs/PixiJS_v7_MVP_grafikai_lista.md');ok(Object.isFrozen(D)&&Object.isFrozen(D.PH.body)&&Object.isFrozen(F)&&Object.isFrozen(F.FR.grain[0]));
 eq(Object.keys(D.FILES).length,9);for(const k in D.FILES){ok(doc.includes('`'+D.FILES[k]+'`'),'MVP-lista: '+D.FILES[k]);if(/webp$/.test(D.FILES[k]))continue;/* a fej lapjának mérete: tests/surf716.js */const p=png(D.FILES[k]);eq([p.w,p.h].join(),D.PH[k].join(),D.FILES[k]);ok(p.ct===6,D.FILES[k]+' RGBA')}
 const a=png(F.FILE.split('/').pop());eq([a.w,a.h].join(),F.SIZE.join());ok(doc.includes('`fx_atlas.png`'));
 const cells=[F.FR.spark,F.FR.glow,F.FR.smoke].concat(F.FR.grain,F.FR.dust);for(const c of cells)ok(c[0]>=0&&c[1]>=0&&c[0]+c[2]<=F.SIZE[0]&&c[1]+c[3]<=F.SIZE[1],'cella: '+c.join());
 eq(F.FR.grain.length,4);eq(F.FR.dust.length,4);ok(F.GR_MAX>=128&&F.SP_MAX>=55&&F.PF_MAX>=6,'a pool a DFX/GRD csúcsát fedi')});

t('nincs „sötét fátyol”: a test tint-je szorzó; a lánc és a kerekek enyhe bronz-réz tintet kapnak → minden szinten csatornánként ≥ 0xd0 (a kép maga a sötét acél); az izzás-paraméterek érvényesek',()=>{
 const D=boot().sb.GMDATA;eq(D.BODY_TINT.length,10);eq(D.HEAD_TINT.length,10);
 for(const c of D.BODY_TINT)for(const s of [16,8,0])ok(((c>>s)&255)>=0xd0,'test tint: '+c.toString(16));
 ok(D.GLOW_IR0>=0&&D.GLOW_IR0<1&&D.GLOW_E0<D.GLOW_E1&&D.GLOW_BASE>=0&&D.GLOW_BASE<=1,'izzás');ok(D.GLOW_LO_C<D.GLOW_HI_C);
 const ch=c=>[(c>>16)&255,(c>>8)&255,c&255];for(const c of [D.LINK_TINT,D.WHEEL_TINT]){const [R,G,B]=ch(c);ok(R>G&&G>B,'meleg bronz-réz: '+c.toString(16));ok(B>=0x80&&R<=0xff,'enyhe szorzó')}
 const r=rig(),GM=r.GM;r.g.frames(1);ok(GM.U&&GM.U.length,'lánc felépült');for(const U of GM.U){eq(U.me.tint,D.LINK_TINT,'lánctag');eq(U.sk.tint,D.WHEEL_TINT);eq(U.id.tint,D.WHEEL_TINT);for(const w of U.w)eq(w.tint,D.WHEEL_TINT)}});

t('bekötés: szkriptsorrend (az adat a kód előtt; a gfxfx a grind/drillfx után → a világ-front végén ürít), sw.js lista, az assetek nincsenek előtöltve; OUTL / mach() / DFX / GRD ágak',()=>{
 const h=rd('index.html'),s=rd('sw.js'),ix=f=>h.indexOf('<script src="'+f+'"></script>');
 for(const f of ['data/gfxmach.js','js/gfxmach.js','data/gfxfx.js','js/gfxfx.js']){ok(ix(f)>0,f);ok(s.includes("'"+f+"'"),'sw: '+f)}
 ok(ix('data/gfxmach.js')<ix('js/gfxmach.js')&&ix('data/gfxfx.js')<ix('js/gfxfx.js'));ok(ix('js/grind.js')<ix('js/gfxfx.js')&&ix('js/drillfx.js')<ix('js/gfxfx.js'),'a gfxfx ürít utoljára');
 ok(!/assets\/gfx\//.test(s.replace(/const GDEP_PRE=\[[^\]]*\];/,'').replace(/const GLAY_PRE=\[[^\]]*\];/,'').replace(/const GREST_PRE=\[[^\]]*\];/,'')),'nincs előtöltve (a depó-listán kívül)');
 ok(/const PXM=!!\(window\.GMACH&&GMACH\.want\(\)\)/.test(h)&&/const pk=PX[MA]\?1:PXK\(\)/.test(h)&&/if\(PXM\)try\{.*?if\(!mb\)GMACH\.render\(x,m,T,bx,by,bw,bh\)\}catch/.test(h),'OUTL');
 ok(/PX=!!\(o\.main&&window\.GMACH&&GMACH\.on\)/.test(h),'mach(): rátét-mód');
 const d=rd('js/drillfx.js'),gr=rd('js/grind.js');ok(/const PX=!!\(W\.GFXP&&GFXP\.want\(\)\)/.test(d)&&/GFXP\.puff\(/.test(d)&&/GFXP\.grain\(/.test(d),'DFX');
 ok(/const PXS=!!\(W\.GFXP&&GFXP\.want\(\)\)/.test(gr)&&/GFXP\.spark\(X0,Y0,X1,Y1,/.test(gr),'GRD szikrák')});

t('aktiválás: csak mind a 9 végleges kép után (vagy QA-kényszerrel), futó Pixi + composite mellett, a Dioráma TBM-gépen (v7.14: Gov.q = 0-n is); overlay / leállt Pixi kikapcsol',()=>{
 const r=rig(),GM=r.GM;GM.form=()=>true;r.g.frames(1);ok(GM.app===r.G.app,'felépült');const MI=r.imgs.filter(i=>/assets\/gfx\/(mach|track|wheel|head)/.test(i.src||''));eq(MI.length,9,'9 kérés');
 eq(GM.want(),false,'még egy kép sincs');for(let i=0;i<8;i++){MI[i].width=MI[i].height=64;MI[i].onload()}eq(GM.real,8);eq(GM.want(),false,'8 kép: még a C2D');
 const v0=GM.ver;MI[8].width=MI[8].height=64;MI[8].onload();eq(GM.real,9);eq(GM.ver,v0+1);eq(GM.want(),true,'9 kép: Pixi');MI[8].onload();eq(GM.real,9,'kétszeri onload nem számít');
 r.sb.Gov.q=0;eq(GM.want(),true,'v7.14: Gov.q = 0 is Pixi');r.sb.Gov.q=2;r.G.present='overlay';eq(GM.want(),false,'overlay');r.G.present='composite';r.G.state='fail';eq(GM.want(),false,'Pixi leállt');
 const z=rig();z.GM.form=()=>true;z.g.frames(1);eq(z.GM.want(),false);z.GM.force=true;eq(z.GM.want(),true,'QA-kényszer');z.GM.form=()=>false;eq(z.GM.want(),false,'nem TBM-gép')});

t('a lánc íve: a szalag zárt, folytonos (felső ív, első görgő, alsó ív a rugóúttal, hátsó görgő); a rugóút-interpoláció a végeken 0',()=>{
 const r=rig(),GM=r.GM,D=r.sb.GMDATA;r.g.frames(1);ok(GM.Q&&GM.CX,'felépült');const xr=-10.9,xf=-7.15,L2=xf-xr,R=D.TRK_R,cy=D.TRK_CY,Pm=2*L2+2*Math.PI*R;GM.CN=0;
 let px=null,py=null,mx=0;for(let i=0;i<=400;i++){GM.loop(i*Pm/400,xr,xf,L2,Pm,R,cy);const x=GM.Q[0],y=GM.Q[1];ok(Number.isFinite(x)&&Number.isFinite(y)&&Number.isFinite(GM.Q[2]));if(px!==null)mx=Math.max(mx,Math.hypot(x-px,y-py));px=x;py=y}
 ok(mx<Pm/400*1.6,'nincs ugrás ('+mx.toFixed(4)+')');GM.loop(0,xr,xf,L2,Pm,R,cy);const x0=GM.Q[0],y0=GM.Q[1];GM.loop(Pm,xr,xf,L2,Pm,R,cy);near(GM.Q[0],x0,1e-9);near(GM.Q[1],y0,1e-9,'zárt');
 GM.loop(-Pm*3.25,xr,xf,L2,Pm,R,cy);ok(Number.isFinite(GM.Q[0]),'negatív ívhossz');
 GM.CX.set([xr,-9,-8,xf]);GM.CZ.set([0,.1,.2,0]);GM.CN=4;eq(GM.off(xr-1),0);eq(GM.off(xf+1),0);near(GM.off(-8.5),.15,1e-6,'lineáris');GM.CN=1;eq(GM.off(-8.5),0)});

t('fej: forgás = előre sütött képkocka a SPIN.ph szerint (egy pengeosztás SPIN_N kocka), elmosódás a blur-ral; izzás csak hőnél, munkahőn mélyvörös, túlhevülve az ironbow teteje; NaN/Infinity bemenet biztonságos',()=>{
 const r=rig(),GM=r.GM,D=r.sb.GMDATA;GM.force=true;GM.form=()=>true;r.g.frames(1);ok(GM.head,'fej felépült');const SP=r.sb.SPIN;SP.ph=Math.PI;SP.blur=.6;
 GM.headUpd(.3,2,0);eq(GM.fr.length,D.SPIN_N);ok(GM.hs.texture===GM.fr[0],'fél fordulat = három teljes pengeosztás');SP.ph=Math.PI/D.SPIN_NB;GM.headUpd(.3,2,0);ok(GM.hs.texture===GM.fr[D.SPIN_N/2],'fél pengeosztás');near(GM.hm.alpha,.6*D.SPIN_BLUR_A,1e-9);eq(GM.head.filters,null,'hideg fej');eq(GM.head.position.x,.3);
 const S=r.g.T.S;S.gm=S.gm||{};S.gm.ct=D.GLOW_HI_C+500;GM.headUpd(0,2,1);ok(GM.head.filters&&GM.head.filters[0]===GM.gf);eq(GM.gf.uniforms.uAmt,1);
 const L=GM.IR.length/3-1;near(GM.gu[0],GM.IR[L*3],1e-6,'forró: a skála teteje');S.gm.ct=D.GLOW_LO_C-100;GM.headUpd(0,2,1);for(let k=0;k<3;k++)near(GM.gu[k],r.sb.BITFD.RED[k],1e-6,'munkahőn mélyvörös, nem lila (v8.48)');
 for(const v of [NaN,Infinity,-Infinity]){SP.ph=v;SP.blur=v;GM.headUpd(v,v,v);ok(GM.fr.includes(GM.hs.texture)&&Number.isFinite(GM.head.position.x)&&Number.isFinite(GM.hm.alpha))}
 ok(/precision highp float;/.test(GM.gf.frag)&&/uE\.z/.test(GM.gf.frag),'shader')});

t('részecskék: a termelők a pool határán megállnak; ürítéskor a spriteok a poolból kapnak helyet/színt/képkockát, a maradék rejtve; a kivágás a befoglaló téglalap; Pixi nélkül a C2D rajzol',()=>{
 const r=rig(),GP=r.GP,F=r.sb.FXDATA;r.g.frames(1);ok(GP.app===r.G.app&&GP.ok,'felépült');eq(GP.gr.length,F.GR_MAX);eq(GP.sp.length,F.SP_MAX);eq(GP.pf.length,F.PF_MAX);
 ok(GP.pcA.blendMode===r.P.BLEND_MODES.ADD,'szikra: additív');ok(GP.pcN.opt.uvs&&GP.pcN.opt.tint,'a képkocka és a szín spriteonként');
 for(let i=0;i<F.GR_MAX+50;i++)GP.grain(100+i%40,200,3,i%3,1,i);eq(GP.ng,F.GR_MAX,'szemcse-pool');for(let i=0;i<F.SP_MAX+9;i++)GP.spark(10,10,14,18,1,200,100,1);eq(GP.ns,F.SP_MAX);GP.puff(300,300,20,.5,.6);
 let dst=null;r.x.drawImage=(v,sx,sy,sw,sh,dx,dy,dw,dh)=>{if(v===r.G.view){r.cnt.blit++;dst=[dx,dy,dw,dh]}};
 eq(GP.flush({x:r.x,w:1000}),true);eq(r.cnt.render,1);eq(r.cnt.blit,1);eq(GP.ng+GP.np+GP.ns,0,'ürítve');
 ok(GP.gr.every(s=>s.visible)&&GP.sp.every(s=>s.visible),'mind látszik');eq(GP.pf.filter(s=>s.visible).length,1);eq(GP.pf[0].texture,GP.T.dust[2],'por: 3. fázis (k = 0,6)');
 ok(dst[0]<10&&dst[1]<10&&dst[0]+dst[2]>300&&dst[1]+dst[3]>300,'befoglaló téglalap: '+dst.map(v=>v.toFixed(1)).join());
 const s=GP.sp[0];near(s.rotation,Math.atan2(8,4)-Math.PI/2,1e-9,'a csík a mozgás irányába');eq(s.tint,0xffc864);
 GP.grain(1,1,2,0,1,0);eq(GP.flush({x:r.x,w:500}),true);eq(GP.gr.filter(s=>s.visible).length,1,'a maradék rejtve');eq(GP.flush({x:r.x,w:500}),false,'üres: nincs rajz');
 r.G.state='off';GP.grain(1,1,2,0,1,0);eq(GP.want(),false);eq(GP.flush({x:r.x,w:500}),false);eq(GP.ng,0,'a számláló akkor is nullázódik');
 const z=rig();z.g.frames(1);z.GP.off=true;eq(z.GP.want(),false,'kikapcsolva → C2D')});

t('közös menet: ha a Pixi-gép rajzolt, a részecskék nem kapnak külön rendert/beillesztést, hanem a következő gépmenetbe kerülnek (egy render, egy drawImage, a két kivágás uniója); elavult előkészítés nem rajzolódik',()=>{
 const r=rig(),GP=r.GP,GM=r.GM;r.g.frames(1);GP.grain(100,100,3,0,1,0);GM.drew=true;const n0=r.cnt.render,b0=r.cnt.blit;eq(GP.flush({x:r.x,w:1000}),true);
 eq(r.cnt.render,n0,'nincs külön render');eq(r.cnt.blit,b0,'nincs külön beillesztés');ok(GP.pend);eq(GM.drew,false,'a jelző nullázódik');eq(GP.merge(r.G.app),false,'ugyanabban a képkockában még nem');
 /* a 'frame' esemény (fc++) – a következő képkocka gépmenete az OUTL-ben, még a world.front előtt fut */GP.fc++;eq(GP.merge(r.G.app),true,'a következő képkockában igen');eq(GP.merge({}),false,'más Pixi-alkalmazás');GP.fc++;eq(GP.merge(r.G.app),false,'két képkocka után elavult');
 ok(GP.bx0<=100-3&&GP.bx1>=100+3&&GP.by0<=97&&GP.by1>=103,'képpont-téglalap');
 GP.grain(100,100,3,0,1,0);GM.drew=false;eq(GP.flush({x:r.x,w:1000}),true);eq(r.cnt.render,n0+1,'gép nélkül: saját menet');eq(GP.pend,false);
 const src=rd('js/gfxmach.js');ok(/G\.app\.renderer\.render\(GMACH\.top\)/.test(src)&&/FX\.merge\(G\.app\)/.test(src)&&/if\(mgd\)\{if\(FX\.bx0<x0\)x0=FX\.bx0;/.test(src)&&/GMACH\.drew=true;/.test(src),'GMACH.render: egy render a gép + részecske színpadra, uniós kivágás');
 eq((src.slice(src.indexOf(' render(x,m,T')).match(/drawImage\(/g)||[]).length,1,'a gépmenetben egyetlen beillesztés (a fej-árnyalás sütése betöltéskor, a menetén kívül)')});

t('színek: a DFX rétegszíne rétegváltáskor szám lesz (#rrggbb, rgb()); hibás érték → alapszín; a szemcse alapszíne nem fekete',()=>{
 const GP=boot().sb.GFXP;eq(GP.num('#a0b0c0',1),0xa0b0c0);eq(GP.num('rgb(10, 20, 30)',1),0x0a141e);eq(GP.num('???',7),7);eq(GP.num(null,7),7);
 ok(Array.from(GP.N).every(v=>v>0x202020),'alapszín')});

t('szélsőértékek: NaN/Infinity pozíció, nulla méret és vászon – a részecske-ürítés nem dob, nem ad NaN kivágást',()=>{
 const r=rig(),GP=r.GP;r.g.frames(1);let bad=0;r.x.drawImage=(v,...a)=>{if(a.some(q=>!Number.isFinite(q)))bad++};
 GP.grain(NaN,1,2,0,1,0);GP.spark(Infinity,0,1,1,1,1,1,1);GP.puff(1,1,0,1,0);let ok1=true;try{GP.flush({x:r.x,w:500})}catch(e){ok1=false}ok(ok1,'nem dob');eq(bad,0,'nincs NaN kivágás');
 GP.grain(1,1,2,0,1,0);eq(GP.flush({x:{canvas:{width:1,height:1},drawImage(){}},w:1}),false,'apró vászon');GP.grain(1,1,2,0,1,0);eq(GP.flush({x:r.x,w:0}),true,'V.w = 0 → R = 1')});

t('zero-GC: a gép (render, tracks, headUpd, loop, off) és a részecskék (flush, grain, puff, spark) képkockánkénti útja nem foglal',()=>{
 const g=boot(),GM=g.sb.GMACH,GP=g.sb.GFXP;for(const k of ['render','prep','tracks','headUpd','loop','off'])noGC(GM[k].toString(),'GMACH.'+k);
 noGC(GP.flush.toString().replace(/if\(W\.DFX&&DFX\.col!==GFXP\.col\)\{[^}]*\}/,''),'GFXP.flush (a színcsere csak rétegváltáskor)');for(const k of ['grain','puff','spark','want','merge'])noGC(GP[k].toString(),'GFXP.'+k)});
};
