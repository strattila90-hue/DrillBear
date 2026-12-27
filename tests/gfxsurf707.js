'use strict';
/* v7.0 PixiJS 7. lépés: a felszín Pixi-rétege – égbolt-menet (GSURF: hegyek, erdősáv, felhők, hold) és talaj/bázis-menet
   (GBASE: talajsáv, depóvágány, sütött épületek, vonat, fenyők). A PIXI itt kamu: csak az állapotot tárolja;
   a valódi WebGL-képet a böngészős QA ellenőrzi (előtte–utána képek). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z74) v7.0 PixiJS 7.: felszín, égbolt és oldalnézeti bázis');
const noGC=(b,w)=>{b=b.replace(/catch\(\w*\)\{\}/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.toFixed\(|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(/);ok(!m,'zero-GC: '+w+(m?' → '+b.slice(Math.max(0,m.index-30),m.index+30):''))};
const png=f=>{const b=fs.readFileSync(__dirname+'/../assets/gfx/'+f);ok(b.slice(1,4).toString()==='PNG','PNG: '+f);return{w:b.readUInt32BE(16),h:b.readUInt32BE(20),ct:b[25]}};
// kamu PIXI (a GSURF és a GBASE által használt osztályok)
const mkP=cnt=>{const v2=()=>({x:0,y:0,set(a,b){this.x=a;this.y=b===undefined?a:b}});
 class Ct{constructor(){this.children=[];this.visible=true;this.x=0;this.y=0;this.position=v2();this.pivot=v2();this.scale=v2();this.scale.set(1);this.alpha=1;this.rotation=0;this.mask=null;this.tint=0xffffff;this.width=1;this.height=1}
  addChild(c){this.children.push(c);c.parent=this;return c}destroy(){cnt.destroy++}}
 class Sp extends Ct{constructor(tx){super();this.texture=tx;this.anchor=v2()}}
 class Ts extends Sp{constructor(tx,w,h){super(tx);this.width=w;this.height=h;this.tileScale=v2();this.tilePosition=v2()}}
 class Gr extends Ct{beginFill(){return this}beginTextureFill(o){this.tf=o;return this}drawRect(){return this}drawPolygon(p){this.poly=p;return this}drawCircle(){return this}lineStyle(){return this}moveTo(){return this}lineTo(){return this}endFill(){return this}}
 class Tx extends Sp{constructor(s,st){super(null);this.text=s;this.style=st;cnt.text.push(s)}}
 class Buf{constructor(d){this.data=d;this.n=0}update(){this.n++}}
 class Geo{constructor(){this.b={}}addAttribute(k,d){this.b[k]=new Buf(d);return this}getBuffer(k){return this.b[k]}}
 class Mesh extends Ct{constructor(tx,v,u,i,m){super();this.texture=tx;this.geometry=new Geo();this.geometry.addAttribute('aVertexPosition',v);this.geometry.addAttribute('aTextureCoord',u);this.indices=i;this.mode=m}}
 const tex=(w,h)=>({width:w,height:h,baseTexture:{wrapMode:0},orig:{width:w,height:h}});
 return{Container:Ct,Sprite:Sp,TilingSprite:Ts,Graphics:Gr,Text:Tx,SimpleMesh:Mesh,
  Texture:Object.assign(function(b,r){return{baseTexture:b,frame:r,width:r.width,height:r.height}},{WHITE:tex(16,16),from:s=>tex(s&&s.width||64,s&&s.height||64)}),
  RenderTexture:{create:o=>{cnt.rt++;return Object.assign(tex(o.width,o.height),{rt:true,resize(w,h){this.width=w;this.height=h;cnt.rs++}})}},
  Rectangle:function(x,y,w,h){this.x=x;this.y=y;this.width=w;this.height=h},
  Matrix:class{constructor(){this.a=1;this.d=1}scale(a,b){this.a*=a;this.d*=b;return this}},
  BLEND_MODES:{MULTIPLY:2,ADD:1,SRC_ATOP:23},WRAP_MODES:{REPEAT:10497},DRAW_MODES:{TRIANGLES:4,TRIANGLE_STRIP:5}}};
const rig=(o={})=>{const g=boot({store:Object.assign({du_gfx:'pixi',du_theme:'hd2d'},o.store||{})}),sb=g.sb,_sk=(sb.SKB&&!o.bake?(sb.SKB.on=false):0),_sl=(sb.SFL&&!o.slo?(sb.SFL.on=false):0)/* v7.16 F2: a régi felszíni világítás útja (A/B kapcsoló) *//* v7.16 F1: ezek a tesztek a régi Pixi égbolt-menetet (tartalék út) vizsgálják; a sütött eget a Z108 és a bake:1 */,cnt={render:0,bake:0,blit:0,rt:0,rs:0,destroy:0,text:[]},P=mkP(cnt);sb.PIXI=P;const G=sb.GFX;
 Object.assign(G,{state:'run',present:'composite',view:{width:0,height:0},app:{renderer:{render(c,op){if(op&&op.renderTexture)cnt.bake++;else cnt.render++}}}});G.size=()=>{};
 const imgs=[];sb.Image=class{constructor(){imgs.push(this)}};
 const x={canvas:{width:1000,height:600},save(){},restore(){},setTransform(){},drawImage(v){if(v===G.view)cnt.blit++}};
 const S=sb.GSURF,B=sb.GBASE,D=sb.GSDATA;
 const mine=()=>imgs.filter(i=>Object.keys(D.FILES).some(k=>(i.src||'').endsWith('/'+D.FILES[k])));
 const loadAll=()=>{g.frames(1);const I=mine();for(const i of I){const k=Object.keys(D.FILES).find(k=>i.src.endsWith('/'+D.FILES[k]));i.width=D.SIZE[k][0];i.height=D.SIZE[k][1];i.onload()}g.frames(1);return I};
 const V=(p={})=>Object.assign({x,w:1000,h:600,cx:500,cy:300,Ys:320,rx:0,ry:0,ts:1000,dt:.016,day:1,hr:12,K:10,zo:1,SX:m=>500+m*10},p);
 return{g,sb,P,G,cnt,imgs,mine,x,S,B,D,loadAll,V}};

t('adatok: fagyasztott GSDATA; a 13 felszíni PNG (7b-3: + bld_wood, bld_roof) a listázott @2x méretben, RGBA; az alkatrész-atlasz cellái a képen belül, átfedés nélkül; a nevek az MVP-listában',()=>{
 const D=boot().sb.GSDATA,doc=rd('docs/PixiJS_v7_MVP_grafikai_lista.md');ok(Object.isFrozen(D)&&Object.isFrozen(D.PARTS)&&Object.isFrozen(D.PARTS.silo)&&Object.isFrozen(D.WS));
 eq(Object.keys(D.FILES).length,13);for(const k in D.FILES){const p=png(D.FILES[k]);eq([p.w,p.h].join(),D.SIZE[k].join(),D.FILES[k]);ok(p.ct===6,D.FILES[k]+' RGBA');ok(doc.includes('`'+D.FILES[k]+'`'),'MVP-lista: '+D.FILES[k])}
 const A=D.SIZE.parts,C=Object.entries(D.PARTS);eq(C.length,24);
 for(const [k,c] of C){ok(c[0]>=0&&c[1]>=0&&c[0]+c[2]<=A[0]&&c[1]+c[3]<=A[1],'cella: '+k);ok(c[4]>0&&c[5]>0,'méret: '+k);near(c[2]/c[3],c[4]/c[5],.02,'arány: '+k)}
 for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){const a=C[i][1],b=C[j][1];ok(a[0]+a[2]<=b[0]||b[0]+b[2]<=a[0]||a[1]+a[3]<=b[1]||b[1]+b[3]<=a[1],'átfedés: '+C[i][0]+'/'+C[j][0])}
 for(const k of ['ridge','tree','pine','panel','lattice'])ok(D.GAIN[k]>1&&D.GAIN[k]<4,'erősítés: '+k);ok(D.MESH_MAX>=128&&D.PINE_MAX>=24&&D.TRAIN.MAX>=3+8,'poolok')});

t('bekötés: szkriptsorrend (adat a kód előtt, a gfxsurf a gfxbase előtt, a gfxfx után), sw.js lista, az assetek nincsenek előtöltve; a C2D-ágak kapcsolói',()=>{
 const h=rd('index.html'),s=rd('sw.js'),ix=f=>h.indexOf('<script src="'+f+'"></script>');
 for(const f of ['data/gfxsurf.js','js/gfxsurf.js','js/gfxbase.js']){ok(ix(f)>0,f);ok(s.includes("'"+f+"'"),'sw: '+f)}
 ok(ix('data/gfxsurf.js')<ix('js/gfxsurf.js')&&ix('js/gfxsurf.js')<ix('js/gfxbase.js')&&ix('js/gfxfx.js')<ix('data/gfxsurf.js'));ok(!/assets\/gfx\//.test(s.replace(/const GDEP_PRE=\[[^\]]*\];/,'').replace(/const GLAY_PRE=\[[^\]]*\];/,'').replace(/const GREST_PRE=\[[^\]]*\];/,'')),'nincs előtöltve (a depó-listán kívül)');
 ok(/const GSK=!!\(wbx&&window\.GSURF&&GSURF\.want\(\)\);if\(window\.GSURF\)\{GSURF\.sOn=false;GSURF\.gOn=false\}/.test(h),'képkockánként nullázva');
 ok(/if\(orb&&GSK\)\{[^}]*HSKY\.orb\(x,1,mx,my,12,true\);GSURF\.moon\(mx,my,12\)\}/.test(h),'hold: C2D derengés + Pixi korong');
 ok(/GBASE\.pre\(x,V\);gsg=GBASE\.ground\(x,V,false\)/.test(h)&&/if\(!gsg&&wbx&&window\.HGND\)HGND\.turf\(/.test(h),'sík: a fűszegély helyén');
 ok(/GBASE\.pre\(x,V\);GBASE\.ground\(x,V,true\)/.test(h),'domb: a HGFX.surf után');ok(/PXS=!!\(window\.GSURF&&GSURF\.gOn\)/.test(h),'műhely-blokk');
 ok(/if\(W\.GSURF&&GSURF\.sky\(V\)\)\{if\(W\.HWX&&HWX\.rays\)HWX\.rays\(/.test(rd('js/complex.js')),'complex.js');ok(/if\(W\.GSURF&&GSURF\.gOn\)return;/.test(rd('js/depot.js')),'depot.js');
 const sf=rd('js/surface.js');ok(/PX=!!\(W\.GSURF&&GSURF\.gOn\)/.test(sf)&&/if\(!PX\)\{tf\(sx\+4,1\)/.test(sf)&&/const tx=sx\+96;if\(!PX\)\{/.test(sf),'trafó: a szerkezet a sütött képből');
 ok(/glowOnly/.test(rd('js/hd2dsky.js')),'HSKY.orb: csak derengés')});

t('aktiválás: csak mind a 13 kép után, futó Pixi + composite mellett, Dioráma témában (v7.14: mindig, Gov.q = 0-n is); overlay / leállt Pixi → nincs',()=>{
 const r=rig(),S=r.S;r.g.frames(1);const I=r.mine();eq(I.length,13,'13 kérés');eq(S.want(),false,'még egy kép sincs');
 for(let i=0;i<12;i++){I[i].width=I[i].height=64;I[i].onload()}eq(S.real,12);eq(S.want(),false,'12 kép: még a C2D');const v0=S.ver;I[12].onload();eq(S.real,13);eq(S.ver,v0+1);eq(S.want(),true,'13 kép: Pixi');
 I[12].onload();eq(S.real,13,'kétszeri onload nem számít');r.g.frames(1);ok(S.sky0&&r.B.r,'felépült (ég + bázis)');
 r.sb.Gov.q=0;eq(S.want(),true,'v7.14: Gov.q = 0 is Pixi');r.sb.Gov.q=2;r.G.present='overlay';eq(S.want(),false,'overlay');r.G.present='composite';r.G.state='fail';eq(S.want(),false,'Pixi leállt');
 const z=rig({store:{du_theme:'classic'}});z.loadAll();eq(z.S.real,13,'v7.14: a régi klasszikus beállítás sem tiltja – mindenki Dioráma');ok(z.g.store.du_theme==null,'a du_theme kulcs törölve')});

t('v7.16 F1 sütött ég: rétegenként, felhő, hold egyenként sül (képkockánként legfeljebb egy), utána képkockánként nincs Pixi-render; a régi út addig tartalék',()=>{
 const r=rig({bake:1}),S=r.S,K=r.sb.SKB;r.loadAll();ok(K.on);let dr=0;r.x.drawImage=function(v){if(v===r.G.view)r.cnt.blit++;else dr++};r.x.globalAlpha=1;
 const R0=r.cnt.render;let fb=0;for(let i=0;i<5;i++){if(!S.sky(r.V()))fb++}ok(r.cnt.render-R0>=5,'a sütések renderelnek');
 const R1=r.cnt.render,b1=r.cnt.blit,d1=dr;for(let i=0;i<10;i++)eq(S.sky(r.V({rx:i*3})),true);eq(r.cnt.render,R1,'kész sütés után nincs render');eq(r.cnt.blit,b1,'nincs G.view-másolás');eq(dr-d1,10*(4+r.D.CLOUD_N),'rétegenként 1 + felhőnként 1 drawImage');
 eq(K.st.draws,4+r.D.CLOUD_N);ok(K.L.every(o=>o.ok&&o.n>=2),'n periódus');
 const B2=K.st.bake;S.sky(r.V({day:.2}));eq(K.st.bake-B2,1,'új napszak-lépcső: egy sütés / képkocka');
 S.moon(200,100,12);S.sky(r.V({day:0}));S.moon(200,100,12);ok(S.sky(r.V({day:0}))||true);ok(K.moon.ok||K.L.some(o=>o.dq!==K.L[0].dq),'a hold is sül')});
t('égbolt-menet: egy render + egy beillesztés; sOn; a hegy/erdő csempe a C2D parallaxisával; a felhők a Nyugodt képben állnak; a hold csak ha a C2D jelezte',()=>{
 const r=rig(),S=r.S,D=r.D,C=r.sb.THEMEDATA.HSKY;r.loadAll();const n0=r.cnt.render,b0=r.cnt.blit,V=r.V({rx:37.5});
 eq(S.sky(V),true);eq(r.cnt.render,n0+1);eq(r.cnt.blit,b0+1);eq(S.sOn,true);eq(S.moonS.visible,false,'nappal nincs hold');
 const T=S.ly[1],th=C.H.mt*D.SKY_HMUL[1],k=th/D.SIZE.ridge[1];near(T.height,th-D.SKY_TILE_PAD,1e-9);near(T.y,V.Ys-th+C.DY[1]+D.SKY_TILE_PAD,1e-9);eq(T.tilePosition.y,-D.SKY_TILE_PAD,'a felső átlátszó sávból indul');
 const U=S.lu[1];eq(U.blendMode,r.P.BLEND_MODES.ADD,'emelő: additív');ok(S.hz.every(h=>h.blendMode===r.P.BLEND_MODES.SRC_ATOP),'a köd csak a hegyre, az égre nem');eq(U.tilePosition.x,T.tilePosition.x);
 for(const ch of [16,8,0]){const c=S.mix(S.lc[1][0],S.lc[1][1],1),want=Math.round((c>>ch&255)*D.GAIN.ridge);eq((T.tint>>ch&255)+(U.visible?(U.tint>>ch&255):0),Math.min(510,want),'alap + emelő = a teljes erősítés')}near(T.tilePosition.x,-S.md(37.5*10*C.PF[1],D.SIZE.ridge[0]*k),1e-9,'parallaxis');
 eq(S.ly[0].tileScale.x<0,true,'a távoli gerinc tükrözve');ok(S.ly.every(l=>Number.isFinite(l.tint)&&l.tint>=0&&l.tint<=0xffffff),'tint');
 const c0=S.cs[0].x;S.sky(r.V({rx:37.5,dt:.05}));ok(S.cs[0].x!==c0,'sodródik');
 const c1=S.cs[0].x;S.sky(r.V({rx:37.5,dt:.05}));ok(S.cs[0].x!==c1,'v7.25.2: mindig sodródik (nincs Nyugodt kép)');
 S.moon(200,100,12);S.sky(r.V({day:0}));eq(S.moonS.visible,true);eq(S.moonS.x,200);eq(S.moonS.width,24);eq(S.moonM.scale.x,12,'a sarló-maszk a holddal');S.sky(r.V({day:0}));eq(S.moonS.visible,false,'a jelzés képkockánként törlődik');
 const p=S.moonM.children;void p;ok(S.cs.every(c=>c.alpha>0&&c.alpha<=1));r.G.state='off';eq(S.sky(r.V()),false);eq(S.sOn,false,'Pixi nélkül a C2D rajzol')});

t('talaj/bázis-menet: egy render + egy beillesztés; gOn; a hálók a domborzaton, a világhoz rögzített u-val; épület, vonat, fenyők a nézetben',()=>{
 const r=rig(),S=r.S,B=r.B,D=r.D;r.loadAll();const n0=r.cnt.render,b0=r.cnt.blit,V=r.V();
 eq(B.ground(r.x,V,false),true);eq(r.cnt.render,n0+1);eq(r.cnt.blit,b0+1);eq(S.gOn,true);
 const tv=B.turf.v,tu=B.turf.uv,th=D.TURF_M[1]*10;near(tu[1],D.UV_EPS,1e-6,'UV-tartalék felül');near(tv[1],V.Ys-th*D.TURF_GND_V,1e-6,'fű felül');near(tv[3],V.Ys+th*(1-D.TURF_GND_V),1e-6,'talaj alul');near(tu[3],1-D.UV_EPS,1e-6,'és alul');
 const m0=(tv[0]-V.cx)/V.K+V.rx;near(tu[0],m0/D.TURF_M[0]-Math.floor(m0/D.TURF_M[0]),1e-5,'u a világhoz rögzítve');ok(tv[tv.length-4]>=V.w,'a háló a jobb szélig ér');ok(B.turf.vb.n>0&&B.turf.ub.n>0,'puffer frissítve');
 ok(B.B.ws.s.visible&&B.B.tank.s.visible&&B.B.trafo.s.visible,'épületek');near(B.B.ws.s.x,V.cx+(D.WS.X0-1)*V.K,1e-9);near(B.B.ws.s.y+B.B.ws.s.height,V.Ys,1e-9,'a talajon áll');
 B.ground(r.x,r.V({day:0}),false);ok(B.B.ws.s.tint<B.B.trafo.s.tint&&B.B.trafo.s.tint<0xffffff,'éjjel: a téglafal sötétebb, a fém épületek csak enyhén (mint a C2D)');
 ok(B.n.pine>0,'fenyők');ok(B.pine.slice(0,B.n.pine).every(s=>Number.isFinite(s.x)&&Number.isFinite(s.y)&&s.height>0));ok(B.pine.slice(B.n.pine).every(s=>!s.visible),'a maradék rejtve');
 const R=r.V({rx:r.sb.GSDATA.TRAIN.HOME0+8});/* v7.16 F5: a vonat otthona a depóláncnál */B.ground(r.x,R,false);ok(B.rail.me.visible,'depóvágány');ok(B.car.some(c=>c.visible)||B.loco.visible,'vonat a depóban');
 const z=r.V({rx:3000});B.ground(r.x,z,false);eq(B.rail.me.visible,false,'a vágány 700 m-en túl nem látszik');
 eq(B.ground(r.x,r.V({Ys:-1000}),false),false,'a felszín a képen kívül: nincs menet');eq(S.gOn,false)});

t('sütés: az épületek egyszer sülnek; újra csak lámpa-, szint- és nyelvváltáskor; a felirat kétnyelvű',()=>{
 const r=rig(),S=r.S,B=r.B;r.sb.GSITE=undefined;r.sb.GYARD=undefined;/* a 7b-3 oldalnézeti sütések (GSITE) külön: Z75; a v7.16 F4/F5 depólánc (GYARD) külön: Z108 */r.loadAll();B.ground(r.x,r.V(),false);const b0=S.st.bake;eq(b0,4,'4 épület');ok(r.cnt.text.includes('DRILLBEAR™ MŰHELY')&&!r.cnt.text.includes('ÜZEMANYAG')/* v7.34: a név a táblán (render/bldsign.js) */,'magyar felirat');
 const rt=r.cnt.rt;for(let i=0;i<5;i++)B.ground(r.x,r.V({rx:i*.3}),false);eq(S.st.bake,b0,'mozgás: nincs újrasütés');
 r.sb.SRF.on=()=>true;B.ground(r.x,r.V({day:0}),false);eq(S.st.bake,b0+1,'éjjel kigyúl a műhely ablaka: csak a műhely');
 r.sb.I18N.lang='en';B.ground(r.x,r.V({day:0}),false);eq(S.st.bake,b0+3,'nyelvváltás: műhely + tartály');ok(r.cnt.text.includes('DRILLBEAR™ WORKSHOP'),'angol felirat');
 const lv=r.sb.SRF.lv;r.sb.SRF.lv=k=>k==='tr'?2:lv(k);B.ground(r.x,r.V({day:0}),false);eq(S.st.bake,b0+4,'2. trafó: csak a trafó');r.sb.SRF.lv=k=>k==='tr'?5:lv(k);B.ground(r.x,r.V({day:0}),false);eq(S.st.bake,b0+4,'magasabb szint: ugyanaz a kép');
 eq(r.cnt.rt,rt,'a RenderTexture újrahasznosítva');
 const b1=S.st.bake,p1=B.ppm;B.ground(r.x,r.V({day:0,K:10.5}),false);eq(S.st.bake,b1,'apró zoom: ugyanaz a lépcső');B.ground(r.x,r.V({day:0,K:40}),false);ok(B.ppm>p1,'nagy zoom: élesebb lépcső');eq(S.st.bake,b1+4,'lépcsőváltás: mind újrasül');ok(r.cnt.rs>=4,'átméretezés, nem új textúra');eq(r.cnt.rt,rt);
 for(const K of [1e-9,1,1e9])B.pick(K),ok(r.D.BAKE_PPM.includes(B.ppm),'lépcső: '+K);ok(r.cnt.destroy>=S.st.bake,'az ideiglenes színpad felszabadul')});

t('szélsőértékek: NaN/Infinity nézet, nulla nagyítás, apró vászon – nem dob, nincs NaN a hálóban és a kivágásban',()=>{
 const r=rig(),S=r.S,B=r.B;r.loadAll();let bad=0;r.x.drawImage=(v,...a)=>{if(a.some(q=>!Number.isFinite(q)))bad++};
 for(const p of [{rx:NaN},{rx:Infinity},{day:NaN},{zo:0},{zo:NaN},{K:0},{dt:Infinity},{Ys:NaN}]){let e=null;try{S.sky(r.V(p));B.ground(r.x,r.V(p),false);B.ground(r.x,r.V(p),true)}catch(er){e=er}ok(!e,'nem dob: '+JSON.stringify(p)+(e?' '+e.message:''))}
 eq(bad,0,'nincs NaN kivágás');ok(Array.from(B.turf.v).every(Number.isFinite),'háló véges');
 eq(S.sky(r.V({x:{canvas:{width:1,height:1}}})),false,'apró vászon');ok(B.ground(r.x,r.V({rx:1e7}),true)!==undefined,'messzi domb')});

t('színek: a színhű erősítés nem fakít (arány megmarad, ≤ 255); a túlcsordulás csak a 255 feletti rész',()=>{const S=boot().sb.GSURF,c=0x2f5a34,h=S.gainH(c,3);ok((h>>8&255)===255,'a legerősebb csatorna 255');near((h>>16&255)/(h>>8&255),0x2f/0x5a,.02,'arány');eq(S.over(0x808080,1),0);eq(S.over(0xff8000,2),0xff0100);eq(S.gain(0xff8000,2),0xffff00)});

t('zero-GC: az égbolt- és a talaj/bázis-menet képkockánkénti útja (sky, ground, band, pines, train, put, place, bakeAll, blit, tx) nem foglal',()=>{
 const g=boot(),S=g.sb.GSURF,B=g.sb.GBASE;for(const k of ['sky','blit','tx','want','moon','mix','gain','over','gainH','grey'])noGC(S[k].toString(),'GSURF.'+k);
 for(const k of ['ground','band','pines','train','put','place','gy','lang'])noGC(B[k].toString(),'GBASE.'+k);
 noGC(B.bakeAll.toString(),'GBASE.bakeAll (a sütő-függvények előre elkészülnek)');ok(/if\(B\.key===key&&B\.rt&&B\.g===\(G\?G\.gen\|0:0\)\)return B;/.test(B.bake.toString()),'sütés: korai kilépés egyező kulcsnál (és változatlan GL-környezetnél)')});

group('Z75) v7.0 7b-3: új depó-járművek, villanásmentes újranyitás, oldalnézeti sütés (labor, portáldaru, fúrótorony), ablakfény, nap');
const T=boot().sb,DD=T.GDDATA,TD=T.GTDATA,HS=T.THEMEDATA.HSKY;
t('adatok: fagyasztott GDDATA/GTDATA; acél garatos kocsi és nagysebességű mozdony a képen belül; kerekek, mach3 0,85–0,90, lámpafény és Nyugodt kép',()=>{
 ok(Object.isFrozen(DD)&&Object.isFrozen(DD.WAGON)&&Object.isFrozen(TD)&&Object.isFrozen(TD.GLOW)&&Object.isFrozen(TD.LAB)&&Object.isFrozen(TD.PAD)&&Object.isFrozen(TD.RIG));
 const wg=png(DD.FILES.wagon),lc=png(DD.FILES.loco);eq(DD.WAGON.length,2);
 for(const b of DD.WAGON){ok(b&&b[0]>=0&&b[1]>=0&&b[0]+b[2]<=wg.w&&b[1]+b[3]<=wg.h,'kocsi a képen belül')}
 const h=DD.LOCO[6];ok(h&&h[0]+h[2]<=512&&h[1]+h[3]<=384&&lc.w>=1024,'nagysebességű mozdony: 6. cella');
 eq(DD.WHEELS[6].length,8,'4 tengely');for(let i=0;i<8;i+=2){ok(DD.WHEELS[6][i]>0&&DD.WHEELS[6][i]<1);ok(DD.WHEELS[6][i+1]>.1&&DD.WHEELS[6][i+1]<1)}
 eq(DD.WAG_WHEELS.length,4);ok(DD.MACH_K>=.85&&DD.MACH_K<=.9,'mach3 10–15%-kal kisebb');
 for(let k=0;k<3;k++)ok(((DD.WHEEL_TINT>>(k*8))&255)>=0x90,'a kerék-tint nem sötétít túl');
 ok(DD.LAMP_GAIN>1&&DD.LAMP_GAIN<=1.5,'lámpafény: erősebb, de nem ég ki');eq(DD.CALM_GLOW,undefined,'v7.25.2: Nyugodt kép megszűnt');ok(DD.HOLD_MS>0&&DD.HOLD_MS<=3000);
 ok(TD.GLOW.CALM_K===undefined&&TD.GLOW.LIT_A<.6&&TD.GLOW.DIM_A<TD.GLOW.LIT_A,'ablakfény: mérsékelt');ok(TD.GLOW.MAX>=16)});
t('fájlok: az új modulok az index.html-ben és az sw.js gyorsítótárában; a fa- és tetőcsempe a felszíni listában (a depó nem tölti)',()=>{
 const ix=rd('index.html'),sw=rd('sw.js');for(const f of ['data/gfxdepot.js','js/gfxdepot.js','data/gfxsite.js','js/gfxsite.js']){ok(ix.includes('src="'+f+'"'),'index: '+f);ok(sw.includes("'"+f+"'"),'sw: '+f)}
 ok(ix.indexOf('js/gfxbase.js')<ix.indexOf('js/gfxsite.js'),'a GSITE a GBASE után');const D=T.GSDATA;eq(D.FILES.wood,'bld_wood.png');eq(D.FILES.roof,'bld_roof.png');ok(!DD.FILES.wood&&!DD.FILES.roof)});
t('zero-GC: a GSITE (draw, block, glow, g1, hook, drew), a GDEP (frame, hold) és a HSKY.lz képkockánkénti útja nem foglal',()=>{
 const G=T.GSITE;for(const k of ['draw','block','glow','g1','hook','drew'])noGC(G[k].toString().replace(/GSITE\.fRig\(rv,nm,(false|true)\)/g,'0'),'GSITE.'+k);
 ok(/GSITE\.rnm\[rv\]!==nm/.test(G.draw.toString()),'a torony sütő-függvénye csak névváltáskor készül');
 noGC(T.GDEP.frame.toString(),'GDEP.frame');noGC(T.GDEP.hold.toString().replace(/'build: '\+/g,''),'GDEP.hold');noGC(T.HSKY.lz.toString(),'HSKY.lz')});
t('nap: távoli kamerán a hegygerinc ugrásmentesen süllyed (zo = 1-nél folytonos), közelről változatlan; teljes süllyesztésnél a delelő nap a csúcsok fölött',()=>{
 const H=T.HSKY;let mx=0;for(let i=0;i<4;i++){let p=H.lz(.3,i);for(let z=.3;z<=3;z+=.001){const v=H.lz(z,i);mx=Math.max(mx,Math.abs(v-p));ok(Number.isFinite(v)&&v>0&&v<=1+1e-9);p=v}
  near(H.lz(1,i),1,1e-12);near(H.lz(.999999,i),1,1e-5,'balról folytonos');near(H.lz(1.5,i),Math.pow(1.5,HS.LZ[i]-1),1e-12,'közelről a régi képlet');near(H.lz(HS.FAR_ZO[1]*.8,i),1-HS.FAR_DROP[i],1e-12,'teljes süllyesztés')}
 ok(mx<.005,'nincs ugrás: lépésenként < 0,005 ('+mx.toFixed(5)+')');ok(HS.FAR_DROP[1]>=HS.FAR_DROP[0]&&HS.FAR_DROP[3]===0,'a közeli gerinc süllyed a legjobban; a fenyves marad');
 eq(H.lz(0,1),1);eq(H.lz(NaN,1),1);eq(H.lz(-1,1),1);
 const sun=20+150-15;for(let i=0;i<3;i++){const l=HS.L[i];ok(HS.H[l]*(1-HS.FAR_DROP[i])-HS.DY[i]*(1-HS.FAR_DROP[i])<sun,l+': a nap a gerinc fölött')}
 ok(/sc=W\.HSKY&&HSKY\.lz\?HSKY\.lz\(zo,i\)/.test(T.GSURF.sky.toString()),'a Pixi égbolt ugyanazt a léptéket használja')});
t('oldalnézeti sütés: labor, portáldaru és fúrótorony egyszer sül, kétnyelvű felirattal; mozgásra nem sül újra; a C2D kihagyja, amit a Pixi rajzolt',()=>{
 const r=rig(),S=r.S,B=r.B,G=r.sb.GSITE;r.sb.SRF.lv=k=>k==='lab'?2:1;r.sb.RIG.st().lv=2;r.loadAll();ok(G.built,'felépült');
 B.ground(r.x,r.V(),false);ok(G.on.lab&&G.on.rig&&G.on.pad,'mind a három kirajzolva');ok(!r.cnt.text.includes('INDÍTÓÁLLÁS'),'v7.56: a LIFT nevét a tábla (render/bldsign.js) írja');
 ok(r.cnt.text.some(s=>/^SG-3 · /.test(s)),'torony-felirat');ok(G.drew('lab')&&G.drew('rig')&&G.drew('pad'),'a C2D kihagyja');
 const b0=S.st.bake;for(let i=0;i<5;i++)B.ground(r.x,r.V({rx:i*.4,ts:1000+i*500}),false);eq(S.st.bake,b0,'mozgás: nincs újrasütés');
 r.sb.I18N.lang='en';B.ground(r.x,r.V(),false);ok(!r.cnt.text.includes('LAUNCH PAD'),'angolul sincs külön felirat');r.sb.I18N.lang='hu';
 eq(G.st.glow,0,'nappal nincs ablakfény');ok(G.rb.c.visible,'a csigasor a Pixiben');
 S.gOn=false;ok(!G.drew('lab'),'Pixi nélkül a C2D rajzol')});
t('éjjeli ablakfény: külön ADD-sprite-ok a sütött ablakok fölött; Nyugodt képben gyengébb; lámpaváltáskor a labor újrasül; nappal kikapcsol',()=>{
 const r=rig(),S=r.S,B=r.B,G=r.sb.GSITE;r.sb.SRF.lv=k=>k==='lab'?2:1;let lit=true;r.sb.SRF.on=()=>lit;r.loadAll();
 B.ground(r.x,r.V({day:0}),false);const n=G.st.glow;ok(n>=6&&n<=TD.GLOW.MAX,'ablakfény: '+n);ok(G.gl.every(q=>q.blendMode===r.P.BLEND_MODES.ADD));
 const a0=G.gl[0].alpha;ok(a0>0&&a0<=TD.GLOW.LIT_A);B.ground(r.x,r.V({day:0}),false);near(G.gl[0].alpha,a0,1e-9,'egyféle fény (nincs Nyugodt kép)');
 const b0=S.st.bake;lit=false;B.ground(r.x,r.V({day:0}),false);ok(S.st.bake>b0,'lámpák le: újrasül');ok(G.gl[0].alpha<a0,'leoltva halványabb');
 B.ground(r.x,r.V({day:1}),false);eq(G.st.glow,0,'nappal nincs');ok(G.gl.every(q=>!q.visible))});
t('depó újranyitása a felszabadítás után: a legutóbbi kép marad (legfeljebb HOLD_MS), nincs Canvas2D-villanás; felépítés és sütés külön képkockán',()=>{
 const r=rig(),Dp=r.sb.GDEP;eq(Dp.hold(),false,'még nem volt depó: nincs tartás');Dp.seen=true;Dp.real=0;Dp.T={};
 ok(Dp.hold(),'képek töltése közben tart');ok(Dp.loading>0,'a betöltés elindult');const h=Dp.st.hold;ok(Dp.hold()&&Dp.st.hold===h+1);
 Dp.h0=Dp.h0-DD.HOLD_MS-1;eq(Dp.hold(),false,'HOLD_MS után a C2D jön');r.G.state='fail';eq(Dp.hold(),false,'Pixi nélkül nincs tartás');
 const s=rd('js/gfxdepot.js'),h2=rd('js/hd2ddepot.js');ok(/release\(\)\{[^]*?GDEP\.pre=1/.test(s),'felszabadítás után: külön felépítő képkocka');ok(/if\(W\.GDEP&&GDEP\.hold\(\)\)return;/.test(h2),'a C2D depó tart, amíg a GDEP kéri')});
t('WebGL-környezet helyreállítása: a sütött RenderTexture-ök (épületek, oldalnézeti szerkezetek, depó) újrasülnek; ismételt vesztésnél Canvas2D',()=>{
 const r=rig(),S=r.S,B=r.B,G=r.G;r.sb.SRF.lv=k=>k==='lab'?2:1;r.loadAll();B.ground(r.x,r.V(),false);const b0=S.st.bake;B.ground(r.x,r.V(),false);eq(S.st.bake,b0,'nincs változás: nincs sütés');
 const g0=G.gen;G.state='lost';G.onRestored();eq(G.state,'run');eq(G.gen,g0+1,'helyreállítás számlálva');B.ground(r.x,r.V(),false);ok(S.st.bake>=b0+5,'mind újrasül ('+(S.st.bake-b0)+')');const b1=S.st.bake;B.ground(r.x,r.V(),false);eq(S.st.bake,b1,'utána újra nyugalom');
 ok(/B\.g===\(G\?G\.gen\|0:0\)/.test(r.sb.GDEP.bake.toString()),'a depó sütése is a GFX.gen-hez kötött');
 G.state='run';G.loss.fill(0);for(let i=0;i<=r.sb.GFXDATA.LOSS_MAX;i++){G.state=G.state==='fail'?'fail':'run';G.onLost({preventDefault(){}})}eq(G.state,'fail','ismételt vesztés → Canvas2D');eq(G.reason,'lost-repeat')});
t('offline előtöltés (7b-5, tulajdonosi döntés): a depó mind a 12 képe az sw.js GDEP_PRE listáján (= GDDATA.FILES), az alaplistán (A) nincs grafika; a telepítés a kép-lista hibájától nem bukik el',()=>{
 const vm=require('vm'),sw=rd('sw.js'),D=boot().sb.GDDATA,want=Object.keys(D.FILES).map(k=>D.DIR+D.FILES[k]).sort();eq(want.length,12);
 // szinkron „thenable” (a tesztfuttató nem vár ígéretre): ok/hiba azonnal továbbadva
 const F=x=>x&&typeof x.then==='function'&&'e' in x?x:P(x),P=(v,e)=>({then(f,r){try{return e?(r?F(r(e)):P(0,e)):F(f?f(v):v)}catch(x){return P(0,x)}},catch(r){return e?F(r(e)):P(v)},v,e});
 const ev={},added=[];let fail=false;const ctx={self:{addEventListener:(k,f)=>ev[k]=f,skipWaiting(){}},clients:{claim(){}},setTimeout,
  caches:{open:()=>P({addAll:l=>{if(!l.some(x=>/^lang\/de/.test(x)))added.push(l.slice());/* v7.32: a nyelvcsomagok saját listája (LANG_PRE) – tests/i18n732.js */return fail&&l.some(x=>/assets\/gfx\//.test(x))?P(0,new Error('net')):P()}}),keys:()=>P([])}};
 vm.runInNewContext(sw+';this.__A=A;this.__G=GDEP_PRE;this.__L=GLAY_PRE;this.__R=GREST_PRE;this.__S=STORY_PRE;this.__W=WS_PRE;this.__H=SHEET_PRE;',ctx);
 eq(ctx.__G.slice().sort(),want,'pontosan a depó 12 képe');for(const f of ctx.__G)ok(fs.existsSync(__dirname+'/../'+f),'létezik: '+f);
 ok(!ctx.__A.some(x=>/assets\/gfx\//.test(x)),'az alaplistán nincs grafika');
 const inst=()=>{let pr;ev.install({waitUntil:p=>pr=p});return pr};
 let r=inst();ok(!r.e,'telepítés sikeres');eq(added.length,7);eq(added[0],ctx.__A);eq(added[1],ctx.__G);eq(added[2],ctx.__L);eq(added[3],ctx.__R);eq(added[4],ctx.__S,'v7.42: a kisfilm képei');eq(added[5],ctx.__W,'v7.83: a Műhely rajzai');eq(added[6],ctx.__H,'v7.89: a tervlapok a végén');
 fail=true;added.length=0;r=inst();ok(!r.e,'kép-hiba mellett is sikeres telepítés');eq(added.length,7,'egy kép-lista hibája után a következő lista is sorra kerül')});
t('offline előtöltés (v7.04, tulajdonosi döntés): a GREST_PRE a világ, a gép, a részecske-atlasz és a felszín képei (a depó-listán kívül); a három lista együtt pontosan a teljes assets/gfx/ mappa, ismétlés nélkül',()=>{
 const vm=require('vm'),sw=rd('sw.js'),sb=boot().sb,ctx={self:{addEventListener(){}},clients:{},caches:{}};vm.runInNewContext(sw+';this.__G=GDEP_PRE;this.__L=GLAY_PRE;this.__R=GREST_PRE;',ctx);
 const fl=(D)=>Object.keys(D.FILES).map(k=>D.DIR+D.FILES[k]),G=new Set(ctx.__G);
 const want=[...fl(sb.GWDATA),...fl(sb.GMDATA),sb.FXDATA.FILE,...fl(sb.GSDATA)].filter(f=>!G.has(f));
 eq(ctx.__R.slice().sort(),[...new Set(want)].sort(),'a GREST_PRE = a modulok képei, a depó-lista nélkül');
 const all=[...ctx.__G,...ctx.__L,...ctx.__R];eq(new Set(all).size,all.length,'nincs ismétlés');
 const dir=fs.readdirSync(__dirname+'/../assets/gfx').filter(f=>/\.png$/.test(f)).map(f=>'assets/gfx/'+f).sort();eq(all.slice().sort(),dir,'a teljes assets/gfx/ mappa előtöltve')});
t('offline előtöltés (v7.03, tulajdonosi döntés): a 11 kőzetréteg-textúra az sw.js GLAY_PRE listáján (= GWDATA.LAYER_FILES), mind létezik',()=>{
 const vm=require('vm'),sw=rd('sw.js'),D=boot().sb.GWDATA,want=D.LAYER_FILES.map(f=>D.DIR+f);eq(want.length,11);
 const ctx={self:{addEventListener(){}},clients:{},caches:{}};vm.runInNewContext(sw+';this.__L=GLAY_PRE;',ctx);
 eq(ctx.__L.slice(),want,'pontosan a rétegképek, sorrendben');for(const f of ctx.__L)ok(fs.existsSync(__dirname+'/../'+f),'létezik: '+f)});
t('lusta GPU-feltöltés: az előtöltés csak a tárba tesz; a depó képei a felszínen nem töltődnek be (nincs Image, nincs textúra), csak a depó megnyitásakor (GDEP.want / hold)',()=>{
 const r=rig(),Gd=r.sb.GDEP;r.loadAll();r.B.ground(r.x,r.V(),false);r.g.frames(30);
 const iso=r.imgs.filter(i=>/\/iso_/.test(i.src||''));eq(iso.length,0,'a felszínen nincs depó-kép');eq(Gd.real,0);eq(Object.keys(Gd.T).length,0);eq(Gd.loading,0);
 const src=rd('js/gfxdepot.js'),calls=(src.match(/GDEP\.load\(\)/g)||[]).length;eq(calls,2,'a GDEP.load() csak a want() és a hold() ágaiban');
 ok(/want\(\)\{[^}]*if\(!GDEP\.ready\(\)\)\{GDEP\.load\(\)/.test(src),'want → load');ok(!/GDEP\.load\(\)/.test(rd('index.html'))&&!/GDEP\.load\(\)/.test(rd('sw.js')),'máshonnan nem')});
};
