'use strict';
/* v7.0 PixiJS 1. lépés: grafikus motorváltó (GFX) – helyi csomag, du_gfx kapcsoló, Canvas2D tartalék,
   a Pixi-vászon a #cv alatt, WebGL-környezetvesztés kezelése (Z71). A PIXI és a DOM itt kamu; a valódi
   WebGL-utat a böngészős QA ellenőrzi. */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),vm=require('vm'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z71) v7.0 PixiJS: alapmotor és WebGL réteg');
const body=(s,a,b)=>{const i=s.indexOf(a),j=b?s.indexOf(b,i+a.length):s.length;ok(i>=0&&j>i,'törzs: '+a);return s.slice(i,j)};
const noGC=(b,w)=>{b=b.replace(/catch\(\w*\)\{\}/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.toFixed\(/);ok(!m,'zero-GC: '+w+(m?' → '+b.slice(Math.max(0,m.index-30),m.index+20):''))};
// kamu DOM + kamu PIXI; mode: 'ok' | 'fail' | 'v8' | 'none' (mi történik a szkript betöltésekor), gl: van-e WebGL
const rig=(o={})=>{const g=boot({store:Object.assign({du_gfx:'pixi'},o.store||{}),dpr:o.dpr}),sb=g.sb,D=sb.document,G=sb.GFX;
 // az 1. lépés tesztjei a különálló (overlay) megjelenítést vizsgálják; a 3–4. lépés alapja a világpufferbe illesztés (composite, Z72)
 G.present=o.present||'overlay';
 let T=1000;sb.performance={now:()=>T};
 const cnt={script:0,render:0,resize:0,destroy:0,app:0,msg:0};let opts=null;
 const mkStage=(w,h)=>{const s={kids:[],insertBefore(v,c){if(v.parentNode)v.parentNode.removeChild(v);const i=s.kids.indexOf(c);s.kids.splice(i<0?s.kids.length:i,0,v);v.parentNode=s;v.nextSibling=c},removeChild(v){const i=s.kids.indexOf(v);if(i>=0)s.kids.splice(i,1);v.parentNode=null;v.nextSibling=null}};
  const c={id:'cv',parentNode:s,clientWidth:w,clientHeight:h};s.kids.push(c);return{s,c}};
 let cur=mkStage(400,300);
 D.getElementById=id=>id==='stage'?cur.s:id==='cv'?cur.c:null;
 const L={};
 D.createElement=tag=>{if(tag==='script'){cnt.script++;return{}}
  return{tag,style:{},parentNode:null,nextSibling:null,setAttribute(){},width:0,height:0,
   getContext:()=>o.gl===false?null:{getExtension:()=>({loseContext(){}})},
   addEventListener(k,f){L[k]=f},removeEventListener(k,f){if(L[k]===f)delete L[k]}}};
 D.head={appendChild(s){const m=o.mode||'ok';if(m==='ok'||m==='v8')sb.PIXI=fake(m==='v8'?'8.0.0':'7.4.3');if(m==='none')return;(m==='fail'?s.onerror:s.onload)()}};
 class Ct{constructor(){this.children=[]}addChild(c){this.children.push(c);return c}}
 const fake=ver=>({VERSION:ver,RENDERER_TYPE:{WEBGL:1,CANVAS:2},Container:Ct,Application:class{constructor(op){if(o.boom)throw new Error('boom');cnt.app++;opts=op;this.stage=new Ct();
  this.renderer={type:o.canvas?2:1,resolution:op.resolution,resize(w,h){cnt.resize++;this.w=w;this.h=h},render(){if(o.renderBoom)throw new Error('gl');cnt.render++}};this.ticker={stop(){}}}
  destroy(){cnt.destroy++}}});
 sb.msg=()=>{cnt.msg++};
 return{g,sb,G,D,cnt,L,get opts(){return opts},get cur(){return cur},restage(w,h){cur=mkStage(w,h)},tick(ms){T+=ms},get T(){return T}}};

t('adatok: fagyasztott GFXDATA, alapérték c2d, helyi csomag 7-es főverzióval, MIT-licenc, 7 réteg alulról felfelé',()=>{
 const g=boot(),D=g.sb.GFXDATA;ok(Object.isFrozen(D)&&Object.isFrozen(D.LAYERS)&&Object.isFrozen(D.GL_OPT));eq(D.DEF,'pixi');eq(D.MODES.join(),'c2d,pixi');eq(D.KEY,'du_gfx');
 eq(D.LAYERS.join(),'sky,parallax,rock,shaft,machine,fx,overlay');eq(D.SRC,'vendor/pixi.min.js');
 const v=rd(D.SRC);ok(/pixi\.js - v7\.\d+\.\d+/.test(v.slice(0,200)),'7-es csomag');ok(/MIT/.test(v.slice(0,300)));ok(/MIT License/.test(rd('vendor/LICENSE-pixi.txt')));
 ['LOAD_MS','LAYOUT_MS','RES_MAX','RESTORE_MS','LOSS_MAX','LOSS_WIN_MS'].forEach(k=>ok(Number.isFinite(D[k])&&D[k]>0,k));eq(D.VER_MAJOR,7)});

t('bekötés: data/gfx.js és js/gfx.js szkript, a Pixi NEM statikus szkript; sw.js gyorsítótárazza (offline + APK); beállítás a Kijelző és grafika csoportban',()=>{
 const h=rd('index.html'),s=rd('sw.js'),m=rd('js/menu.js');ok(/<script src="data\/gfx\.js"><\/script>/.test(h));ok(/<script src="js\/gfx\.js"><\/script>/.test(h));
 ok(!/<script src="vendor\/pixi/.test(h),'nem töltődik be Canvas2D módban');ok(h.indexOf('data/gfx.js')<h.indexOf('js/gfx.js'));ok(/GFX\.setHTML\(\)/.test(h));
 ['data/gfx.js','js/gfx.js','vendor/pixi.min.js'].forEach(f=>ok(s.includes("'"+f+"'"),'sw: '+f));
 ok(/GFX\\\.set/.test(m)&&/'fpsb','gfx'\]/.test(m),'menü-csoport')});

t('v7.0 alapértelmezés: PixiJS (hibás értéknél is); WebGL nélkül azonnal Canvas2D tartalék, szkript és üzenet nélkül; a kifejezett c2d választás kikapcsolja',()=>{
 for(const st of [{},{du_gfx:'webgpu'},{du_gfx:''},{du_gfx:'PIXI'}])eq(boot({store:st}).sb.GFX.want,'pixi',JSON.stringify(st));
 // WebGL nélkül: azonnal Canvas2D, a csomagot le sem tölti, üzenet nincs (nem a játékos választotta)
 const g=boot(),G=g.sb.GFX;eq(G.want,'pixi');eq(G.active,'c2d');let n=0;const oc=g.sb.document.createElement;g.sb.document.createElement=x=>{if(x==='script')n++;const el=oc(x);if(x==='canvas'){const gc=el.getContext;el.getContext=t=>/webgl/.test(t)?null:gc.call(el,t)}return el};
 const e=g.frames(5);eq(e.length,0);eq(n,0,'nincs szkript (nincs WebGL)');eq(G.state,'fail');eq(G.reason,'nowebgl');eq(G.active,'c2d');ok(!g.sb.PIXI);ok(!g.store.du_gfx,'az alapérték nem íródik a tárba (visszaállítható)');ok(!g.toasts.some(m=>/PixiJS/.test(m)),'nincs üzenet');
 // WebGL-lel: a helyi csomag betöltése indul; ha nem jön meg (időtúllépés), csendben Canvas2D
 const w=boot(),W2=w.sb.GFX;let k=0;const oc2=w.sb.document.createElement;w.sb.document.createElement=x=>{if(x==='script')k++;return oc2(x)};w.frames(2);eq(W2.state,'load');eq(k,1,'egy szkript');w.runTimers();eq(W2.state,'fail');eq(W2.reason,'load');eq(W2.active,'c2d');ok(!w.toasts.some(m=>/PixiJS/.test(m)),'nincs üzenet');
 // v7.01: nincs kapcsoló – a régi mentett du_gfx:'c2d' sem kapcsolja ki; mérésre csak a ?gfx=c2d URL-paraméter (nem mentődik)
 eq(boot({store:{du_gfx:'c2d'}}).sb.GFX.want,'pixi','a mentett c2d nem számít');
 const c=boot();c.sb.location.search='?gfx=c2d';const C2=c.sb.GFX;eq(C2.mode(),'c2d');C2.want=C2.mode();c.frames(5);eq(C2.state,'off');eq(C2.active,'c2d');ok(!c.store.du_gfx,'nem íródik a tárba')});

t('pixi mód WebGL nélkül: azonnal Canvas2D tartalék (nowebgl), a csomagot le sem tölti',()=>{
 const r=rig({gl:false});r.G.frame();eq(r.G.state,'fail');eq(r.G.reason,'nowebgl');eq(r.G.active,'c2d');eq(r.cnt.script,0);eq(r.cnt.msg,0,'indításkor csendes');
 r.G.frame();eq(r.G.state,'fail','nem próbálkozik minden képkockán')});

t('betöltési hiba és rossz főverzió → Canvas2D tartalék (load / version); a beállításból kapcsolva üzenet is jön',()=>{
 const a=rig({mode:'fail'});a.G.frame();eq(a.G.reason,'load');eq(a.G.active,'c2d');
 const b=rig({mode:'v8'});b.G.frame();eq(b.G.reason,'version');
 const c=rig({mode:'fail',store:{du_gfx:'c2d'}});c.G.set('pixi');eq(c.G.state,'fail');eq(c.cnt.msg,1);eq(c.g.store.du_gfx,'c2d','v7.01: nem mentődik (a régi érték érintetlen)');
 const d=rig({boom:true});d.G.frame();ok(/^init: boom/.test(d.G.reason));eq(d.G.active,'c2d');
 const e=rig({canvas:true});e.G.frame();ok(/^init: renderer/.test(e.G.reason),'csak WebGL-renderelő')});

t('sikeres indulás: Pixi-vászon a #stage-ben közvetlenül a #cv előtt (alatta), 7 üres réteg, átlátszó háttér, saját ticker nélkül, felbontás 1…2',()=>{
 const r=rig({dpr:3});r.G.frame();const G=r.G;eq(G.state,'run');eq(G.active,'pixi');eq(r.cnt.app,1);
 const k=r.cur.s.kids;eq(k.length,2);ok(k[0]===G.view&&k[1]===r.cur.c&&G.view.nextSibling===r.cur.c,'sorrend');eq(G.view.style.pointerEvents,'none');eq(G.view.style.position,'absolute');
 eq(G.layers.map(l=>l.name).join(),'sky,parallax,rock,shaft,machine,fx,overlay');eq(G.root.children.length,7);ok(G.lay.machine===G.layers[4]);
 eq(r.opts.backgroundAlpha,0);eq(r.opts.autoStart,false);eq(r.opts.sharedTicker,false);eq(r.opts.autoDensity,false);eq(r.opts.resolution,2);
 eq(G.w,400);eq(G.h,300);eq(r.cnt.resize,1);ok(typeof r.L.webglcontextlost==='function'&&typeof r.L.webglcontextrestored==='function');
 for(const [d,x] of [[.5,1],[1.5,1.5],[NaN,1],[0,1],[9,2]]){r.sb.devicePixelRatio=d;eq(G.res(),x,'dpr '+d)}});

t('renderelés csak tartalommal; méret-ellenőrzés LAYOUT_MS-onként; a nézet újraépítése után visszacsatol',()=>{
 const r=rig(),G=r.G,DL=r.sb.GFXDATA.LAYOUT_MS;G.frame();for(let i=0;i<10;i++){r.tick(16);G.frame()}eq(r.cnt.render,0,'üres színpad');
 G.lay.overlay.addChild({});for(let i=0;i<10;i++){r.tick(16);G.frame()}eq(r.cnt.render,10);eq(G.frames,10);
 const rz=r.cnt.resize;r.restage(320,200);r.tick(16);G.frame();ok(G.view.parentNode!==r.cur.s,'még nem mérte újra');
 r.tick(DL);G.frame();ok(G.view.parentNode===r.cur.s&&r.cur.s.kids[0]===G.view,'visszacsatolva');eq(G.w,320);eq(G.h,200);eq(r.cnt.resize,rz+1);
 r.tick(DL);G.frame();eq(r.cnt.resize,rz+1,'változatlan méretnél nincs resize')});

t('WebGL-környezetvesztés: preventDefault, szünet; visszaállás után folytatja; ha RESTORE_MS alatt nem jön vissza → Canvas2D, vászon és figyelők eltávolítva',()=>{
 const r=rig(),G=r.G,K=r.sb.GFXDATA;G.frame();G.lay.fx.addChild({});G.frame();const n0=r.cnt.render;
 let pd=0;r.L.webglcontextlost({preventDefault(){pd++}});eq(pd,1);eq(G.state,'lost');r.tick(16);G.frame();eq(r.cnt.render,n0,'nem renderel');
 r.L.webglcontextrestored();eq(G.state,'run');r.tick(16);G.frame();eq(r.cnt.render,n0+1);
 const lost=r.L.webglcontextlost;lost({preventDefault(){}});r.tick(K.RESTORE_MS-1);G.frame();eq(G.state,'lost');r.tick(2);G.frame();
 eq(G.state,'fail');eq(G.reason,'lost');eq(G.active,'c2d');eq(r.cnt.destroy,1);eq(r.cur.s.kids.length,1,'vászon eltávolítva');ok(!r.L.webglcontextlost&&!r.L.webglcontextrestored,'figyelők le');
 eq(G.layers.length,0);eq(G.app,null);
 lost({preventDefault(){}});eq(G.state,'fail','késői esemény nem éleszti fel')});

t('ismételt vesztés: LOSS_WIN_MS-on belül több mint LOSS_MAX → lost-repeat; ritka vesztés nem kapcsol le',()=>{
 const K=boot().sb.GFXDATA;
 const a=rig();a.G.frame();for(let i=0;i<=K.LOSS_MAX;i++){a.tick(1000);a.L.webglcontextlost({preventDefault(){}});if(a.G.state==='lost')a.L.webglcontextrestored()}
 eq(a.G.state,'fail');eq(a.G.reason,'lost-repeat');
 const b=rig();b.G.frame();for(let i=0;i<10;i++){b.tick(K.LOSS_WIN_MS/K.LOSS_MAX+1);b.L.webglcontextlost({preventDefault(){}});b.L.webglcontextrestored()}eq(b.G.state,'run')});

t('kapcsoló: ki → leáll és eltávolít; be → újraindul; hiba után a beállításból újrapróbálható; a képkocka-hiba Canvas2D-re vált',()=>{
 const r=rig(),G=r.G;G.frame();eq(G.state,'run');G.set('c2d');eq(G.state,'off');eq(G.active,'c2d');eq(r.cnt.destroy,1);eq(r.cur.s.kids.length,1);eq(r.g.store.du_gfx,'pixi','nem mentődik');
 r.tick(16);G.frame();eq(G.state,'off','c2d-ben nem indul');G.set('pixi');eq(G.state,'run');eq(r.cnt.app,2);
 const f=rig({gl:false});f.G.frame();eq(f.G.state,'fail');f.G.set('pixi');eq(f.G.reason,'nowebgl');eq(f.cnt.msg,1);
 const e=rig({renderBoom:true});e.G.frame();e.G.lay.sky.addChild({});vm.runInContext('EV("frame",.016)',e.sb);eq(e.G.state,'fail');ok(/^frame: gl/.test(e.G.reason));
 const p=rig({mode:'none'});p.G.frame();eq(p.G.state,'load');p.G.set('c2d');eq(p.G.state,'off');p.sb.PIXI=null});

t('zero-GC: a képkocka, a tartalomszámlálás, a méretmérés és a vesztés-kezelő nem foglal',()=>{
 const s=rd('js/gfx.js');noGC(body(s,' frame(){',' onLost('),'frame');noGC(body(s,' n(){',' frame('),'n');noGC(body(s,' measure(t){',' // tartalom'),'measure');
 noGC(body(s,' onLost(e){',' // a Pixi'),'onLost');noGC(body(s,' onRestored(){',' drop('),'onRestored');ok(/loss:\[0,0,0,0,0,0,0,0\]/.test(s),'előre lefoglalt vesztés-gyűrű')});

t('szövegek (v7.01): a Beállításokban csak állapot – nincs kapcsoló; magyar és angol, a tartalék oka látszik',()=>{
 const h=rig();ok(/Grafikus motor: automatikus/.test(h.G.setHTML()));h.G.frame();ok(/– fut</.test(h.G.setHTML()));ok(!/<input|onchange|GFX\.set\(/.test(h.G.setHTML()),'nincs kapcsoló');
 const e=rig({store:{du_lang:'en'},gl:false});e.G.frame();const s=e.G.setHTML();ok(/Graphics engine: automatic/.test(s));ok(/Canvas2D fallback: nowebgl/.test(s));ok(!/<input/.test(s));
 ok(!/GFX\.set\(/.test(require('fs').readFileSync(__dirname+'/../index.html','utf8')),'az index.html sem kapcsol')});
t('világpufferbe illesztés (composite, 3–4. lépés): a Pixi-vászon NEM kerül a DOM-ba, a GFX.frame nem renderel, a méretet a GW szabja (size)',()=>{
 const r=rig({present:'composite'}),G=r.G;eq(r.sb.GFXDATA.PRESENT,'composite','alapértelmezés');G.frame();eq(G.state,'run');eq(r.cur.s.kids.length,1,'csak a #cv');
 G.lay.rock.addChild({});for(let i=0;i<5;i++){r.tick(16);G.frame()}eq(r.cnt.render,0,'a frame nem renderel');
 const z=r.cnt.resize;G.size(640,360);eq(r.cnt.resize,z+1);eq(G.app.renderer.w,640);G.size(640,360);eq(r.cnt.resize,z+1,'változatlan méretnél nincs resize');
 noGC(body(r.sb.GFX.size.toString(),'size'),'GFX.size')});
};
