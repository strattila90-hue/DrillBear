/* Drill Up – grafikus motorváltó (PixiJS v7 átállás, 1. lépés: alapmotor és WebGL réteg).
   GFX.want: a kért motor ('pixi' automatikusan; 'c2d' csak ?gfx=c2d URL-paraméterrel) · GFX.active: ami valóban fut
   GFX.state: off | load | run | lost | fail | probe (v7.04: összevető Canvas2D-mérés, js/gfxauto.js) · GFX.reason: a Canvas2D-tartalék oka (nowebgl, load, version, init, lost, lost-repeat)
   A Pixi-vászon (#gfxv) a #stage-ben közvetlenül a #cv előtt áll, így a meglévő vászon és a DOM/HUD alatta marad.
   Saját rAF nincs: a játék 'frame' eseményén renderel, és csak ha valamelyik rétegben van tartalom.
   Elvesztett WebGL-környezet (Android WebView háttérbe tételkor): szünet, majd visszaállás; ha nem jön vissza
   RESTORE_MS alatt, vagy LOSS_WIN_MS alatt több mint LOSS_MAX-szor vész el, Canvas2D-re vált. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gfx');
const D=W.GFXDATA;
const L=(hu,en)=>{try{return W.I18N&&I18N.lang==='en'?en:hu}catch(e){return hu}};
const now=()=>{const p=W.performance;return p&&p.now?p.now():Date.now()};
const doc=()=>W.document;
const GFX={gen:0,// a GL-környezet helyreállításainak száma (a sütött RenderTexture-ök érvényessége)
 
 want:D.DEF,active:'c2d',state:'off',reason:'',present:D.PRESENT,
 app:null,view:null,root:null,layers:[],lay:{},
 w:0,h:0,t:0,lostAt:0,loss:[0,0,0,0,0,0,0,0],li:0,nl:0,/* az összes környezetvesztés (diagnosztika) */frames:0,user:false,
 // v7.01: a motorválasztás automatikus, az appban nincs kapcsoló – a korábban mentett du_gfx-et (pl. 'c2d') sem vesszük figyelembe.
 // Kivétel csak mérésre/hibakeresésre: az URL ?gfx=c2d paramétere erre a megnyitásra Canvas2D-t ad (nem íródik a tárba).
 mode(){let v=D.DEF;try{const q=W.location&&W.location.search||'',m=/[?&]gfx=(c2d|pixi)\b/.exec(q);if(m)v=m[1]}catch(e){}return D.MODES.indexOf(v)>=0?v:D.DEF},
 set(v){v=D.MODES.indexOf(v)>=0?v:D.DEF;GFX.want=v;GFX.user=true;/* v7.01: belső (konzol/teszt) váltás, nem mentődik – az appban nincs kapcsoló */
  if(v==='pixi'){GFX.reason='';if(GFX.state==='fail')GFX.state='off';GFX.start()}else GFX.stop()},
 // van-e használható WebGL? (próbavászon, a környezetet azonnal elengedjük)
 webgl(){const d=doc();if(!d||!d.createElement)return false;let c,g=null;
  try{c=d.createElement('canvas');g=c.getContext('webgl2',D.GL_OPT)||c.getContext('webgl',D.GL_OPT)||c.getContext('experimental-webgl',D.GL_OPT)}catch(e){g=null}
  if(!g)return false;try{const x=g.getExtension&&g.getExtension('WEBGL_lose_context');if(x)x.loseContext()}catch(e){}return true},
 ok(){const P=W.PIXI;return!!(P&&P.Application&&P.Container&&typeof P.VERSION==='string'&&parseInt(P.VERSION,10)===D.VER_MAJOR)},
 // a helyi csomag dinamikus betöltése (csak 'pixi' módban; a sw.js offline is kiszolgálja)
 load(cb){if(W.PIXI)return cb(GFX.ok());const d=doc();if(!d||!d.createElement||!d.head)return cb(false);
  let done=false,tm=0;const fin=k=>{if(done)return;done=true;if(tm)clearTimeout(tm);cb(k&&GFX.ok())};
  const s=d.createElement('script');s.src=D.SRC;s.async=true;s.onload=()=>fin(true);s.onerror=()=>fin(false);
  tm=setTimeout(()=>fin(false),D.LOAD_MS);d.head.appendChild(s)},
 start(){if(GFX.want!=='pixi'||GFX.state==='load'||GFX.state==='run'||GFX.state==='lost'||GFX.state==='fail')return;
  if(!GFX.webgl())return GFX.fail('nowebgl');
  GFX.state='load';GFX.load(k=>{if(GFX.want!=='pixi'){GFX.state='off';return}
   if(!k)return GFX.fail(W.PIXI?'version':'load');
   try{GFX.init()}catch(e){GFX.fail('init: '+(e&&e.message||e))}})},
 init(){const P=W.PIXI,d=doc(),v=d.createElement('canvas');v.id=D.ID;v.setAttribute('aria-hidden','true');
  const st=v.style;st.position='absolute';st.left='0';st.top='0';st.width='100%';st.height='100%';st.pointerEvents='none';st.display='block';
  // a saját figyelők a Pixi ContextSystem-é mellett: preventDefault -> a böngésző visszaadhatja a környezetet
  v.addEventListener('webglcontextlost',GFX.onLost,false);v.addEventListener('webglcontextrestored',GFX.onRestored,false);
  GFX.view=v;
  const app=new P.Application({view:v,width:1,height:1,backgroundAlpha:0,antialias:false,autoDensity:false,autoStart:false,sharedTicker:false,
   resolution:GFX.res(),powerPreference:D.GL_OPT.powerPreference,premultipliedAlpha:true,hello:false});
  GFX.app=app;if(app.ticker&&app.ticker.stop)app.ticker.stop();
  const T=P.RENDERER_TYPE;if(T&&app.renderer&&app.renderer.type!==T.WEBGL)throw new Error('renderer');
  GFX.root=app.stage;GFX.layers.length=0;
  for(let i=0;i<D.LAYERS.length;i++){const c=new P.Container();c.name=D.LAYERS[i];GFX.root.addChild(c);GFX.layers.push(c);GFX.lay[D.LAYERS[i]]=c}
  GFX.state='run';GFX.active='pixi';GFX.reason='';GFX.w=GFX.h=0;GFX.t=-1e9;GFX.measure(now())},
 res(){const r=+W.devicePixelRatio||1;return Math.max(1,Math.min(D.RES_MAX,r))},
 // a Pixi-vászon a #cv elé (alá); a játék a #stage-et újraépítheti, ilyenkor újra beszúrjuk
 attach(){const d=doc(),v=GFX.view;if(!d||!v||!d.getElementById)return false;const s=d.getElementById('stage'),c=d.getElementById('cv');
  if(!s||!c||c.parentNode!==s)return false;if(v.parentNode!==s||v.nextSibling!==c)s.insertBefore(v,c);return true},
 measure(t){GFX.t=t;if(GFX.present!=='overlay')return;if(!GFX.attach())return;const c=doc().getElementById('cv'),w=Math.max(1,c.clientWidth|0),h=Math.max(1,c.clientHeight|0),r=GFX.res(),R=GFX.app.renderer;
  if(w!==GFX.w||h!==GFX.h||R.resolution!==r){GFX.w=w;GFX.h=h;R.resolution=r;R.resize(w,h)}},
 // composite mód: a renderelő pontosan a világpuffer képpontméretén (felbontás 1)
 size(w,h){const R=GFX.app&&GFX.app.renderer;if(!R)return;w=Math.max(1,w|0);h=Math.max(1,h|0);if(w!==GFX.w||h!==GFX.h||R.resolution!==1){GFX.w=w;GFX.h=h;R.resolution=1;R.resize(w,h)}},
 // tartalom van-e (üres színpadot nem renderelünk – az 1. lépésben a rétegek még üresek)
 n(){let k=0;const a=GFX.layers;for(let i=0;i<a.length;i++)k+=a[i].children.length;return k},
 frame(){if(GFX.state!=='run'){if(GFX.state==='off'&&GFX.want==='pixi')GFX.start();else if(GFX.state==='lost'&&now()-GFX.lostAt>D.RESTORE_MS)GFX.fail('lost');return}
  if(GFX.present!=='overlay')return;/* composite: a js/gfxworld.js renderel a világ rajzában */const t=now();if(t-GFX.t>=D.LAYOUT_MS)GFX.measure(t);if(!GFX.view.parentNode||GFX.n()===0)return;
  GFX.app.renderer.render(GFX.root);GFX.frames++},
 onLost(e){if(e&&e.preventDefault)e.preventDefault();if(GFX.state!=='run'&&GFX.state!=='lost'&&GFX.state!=='probe')return;/* v7.04: az összevető mérés (probe) közben is: a mérés megszakad */const t=now();
  GFX.state='lost';GFX.lostAt=t;GFX.nl++;GFX.loss[GFX.li]=t;GFX.li=(GFX.li+1)%GFX.loss.length;
  let k=0;for(let i=0;i<GFX.loss.length;i++)if(GFX.loss[i]>0&&t-GFX.loss[i]<=D.LOSS_WIN_MS)k++;
  if(k>D.LOSS_MAX)GFX.fail('lost-repeat')},
 // a Pixi a saját figyelőjében újraépíti a GL-állapotot; a textúrák a forrásukból töltődnek újra
 onRestored(){if(GFX.state!=='lost')return;GFX.state='run';GFX.gen++;/* a RenderTexture-ök (sütések) tartalma elveszett: a GFX.gen változása újrasütést kér */GFX.w=GFX.h=0;GFX.t=-1e9},
 drop(){const a=GFX.app,v=GFX.view;GFX.app=null;GFX.root=null;GFX.layers.length=0;GFX.lay={};GFX.view=null;GFX.w=GFX.h=0;
  if(v){try{v.removeEventListener('webglcontextlost',GFX.onLost,false);v.removeEventListener('webglcontextrestored',GFX.onRestored,false)}catch(e){}}
  if(a){try{a.destroy(true,{children:true,texture:true,baseTexture:true})}catch(e){}}
  if(v&&v.parentNode){try{v.parentNode.removeChild(v)}catch(e){}}GFX.active='c2d'},
 stop(){GFX.drop();GFX.state='off';GFX.reason=''},
 // Canvas2D tartalék: a választás megmarad (a következő indításkor újra próbálja), az ok a beállításokban látszik
 fail(r){GFX.drop();GFX.state='fail';GFX.reason=String(r||'?');if(W.DBG)DBG.err='gfx: '+GFX.reason;
  if(GFX.user&&typeof W.msg==='function'){try{msg(/^slow/.test(GFX.reason)?L('{i:warn} PixiJS: ezen az eszközön lassú a WebGL-kép beillesztése ('+GFX.reason.slice(6)+') – visszaváltás Canvas2D-re.','{i:warn} PixiJS: compositing the WebGL image is slow on this device ('+GFX.reason.slice(6)+') – switching back to Canvas2D.'):L('{i:warn} PixiJS/WebGL nem indult ('+GFX.reason+') – a Canvas2D rajz marad.','{i:warn} PixiJS/WebGL did not start ('+GFX.reason+') – staying on Canvas2D.'))}catch(e){}}},
 note(){if(GFX.state==='run')return L('fut','running');if(GFX.state==='lost')return L('WebGL visszaállítása…','restoring WebGL…');
  if(GFX.state==='load')return L('betöltés…','loading…');if(GFX.state==='probe')return L('összevető mérés (Canvas2D)…','comparison measurement (Canvas2D)…');if(GFX.state==='fail')return L('Canvas2D tartalék: ','Canvas2D fallback: ')+GFX.reason;return''},
 setHTML(){const n=GFX.note(),c=GFX.want!=='pixi';return`<div data-gfx>{i:palette} ${L('Grafikus motor: automatikus – PixiJS (WebGL), hiba vagy lassúság esetén magától Canvas2D','Graphics engine: automatic – PixiJS (WebGL), switches to Canvas2D by itself on errors or slowness')}${c?' – '+L('Canvas2D (URL-paraméter)','Canvas2D (URL parameter)'):n?' – '+n:''}</div>`}
};
W.GFX=GFX;
GFX.want=GFX.mode();
if(W.on)on('frame',()=>{try{GFX.frame()}catch(e){GFX.fail('frame: '+(e&&e.message||e))}});
})(typeof window!=='undefined'?window:globalThis);
