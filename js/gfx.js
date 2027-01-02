/* Drill Up – a grafikus motor: kizárólag PixiJS (v7.14, tulajdonosi döntés: a Canvas2D játékmotor megszűnt).
   GFX.state: off | load | run | lost | fail · GFX.reason: a hiba oka (nowebgl, load, version, init, lost, lost-repeat, frame)
   A Pixi a világpufferbe rajzol („composite”); a vászon és a DOM/HUD változatlan. Saját rAF nincs (a játék 'frame' eseménye).
   Elvesztett WebGL-környezet (Android WebView háttérbe tételkor): szünet, majd visszaállás (a sütések újraépülnek, GFX.gen).
   Ha a környezet RESTORE_MS alatt nem jön vissza, LOSS_WIN_MS alatt több mint LOSS_MAX-szor vész el, vagy a WebGL el sem indul:
   NINCS csendes Canvas2D-tartalék – „A játékhoz WebGL kell” képernyő (HU/EN) jelenik meg „Újrapróbálás” gombbal.
   Indításkor egyszer törli a megszűnt motorválasztó tárolt kulcsait (du_gfxdec, du_gfxman – v7.13). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gfx');
const D=W.GFXDATA;
const L=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?en:hu}catch(e){return hu}};
const now=()=>{const p=W.performance;return p&&p.now?p.now():Date.now()};
const doc=()=>W.document;
const GFX={gen:0,// a GL-környezet helyreállításainak száma (a sütött RenderTexture-ök érvényessége)
 
 want:D.DEF,active:'none',/* v7.14: 'pixi' ha fut, különben 'none' (nincs Canvas2D-motor) */state:'off',reason:'',present:D.PRESENT,
 app:null,view:null,root:null,layers:[],lay:{},
 w:0,h:0,t:0,lostAt:0,loss:[0,0,0,0,0,0,0,0],li:0,nl:0,/* az összes környezetvesztés (diagnosztika) */frames:0,user:false,
 mode(){return'pixi'},/* v7.14: nincs Canvas2D-mód (az URL ?gfx= paramétere sem ad Canvas2D-t) */
 set(){GFX.retry()},/* v7.14: csak Pixi – a régi hívók (konzol/teszt) újrapróbálást kérnek */
 // Újrapróbálás (a WebGL-hiány képernyő gombja): a hiba törlése, a képernyő bezárása, új indítás
 retry(){GFX.want='pixi';GFX.user=true;GFX.reason='';if(GFX.state==='fail')GFX.state='off';GFX.scr(false);GFX.start()},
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
 onLost(e){if(e&&e.preventDefault)e.preventDefault();if(GFX.state!=='run'&&GFX.state!=='lost')return;const t=now();
  GFX.state='lost';GFX.lostAt=t;GFX.nl++;GFX.loss[GFX.li]=t;GFX.li=(GFX.li+1)%GFX.loss.length;
  let k=0;for(let i=0;i<GFX.loss.length;i++)if(GFX.loss[i]>0&&t-GFX.loss[i]<=D.LOSS_WIN_MS)k++;
  if(k>D.LOSS_MAX)GFX.fail('lost-repeat')},
 // a Pixi a saját figyelőjében újraépíti a GL-állapotot; a textúrák a forrásukból töltődnek újra
 onRestored(){if(GFX.state!=='lost')return;GFX.state='run';GFX.gen++;if(W.GHEAL)GHEAL.look();/* v8.76 *//* a RenderTexture-ök (sütések) tartalma elveszett: a GFX.gen változása újrasütést kér */GFX.w=GFX.h=0;GFX.t=-1e9},
 drop(){const a=GFX.app,v=GFX.view;GFX.app=null;GFX.root=null;GFX.layers.length=0;GFX.lay={};GFX.view=null;GFX.w=GFX.h=0;
  if(v){try{v.removeEventListener('webglcontextlost',GFX.onLost,false);v.removeEventListener('webglcontextrestored',GFX.onRestored,false)}catch(e){}}
  if(a){try{a.destroy(true,{children:true,texture:true,baseTexture:true})}catch(e){}}
  if(v&&v.parentNode){try{v.parentNode.removeChild(v)}catch(e){}}GFX.active='none'},
 stop(){GFX.drop();GFX.state='off';GFX.reason=''},
 // végleges hiba: nincs Canvas2D-tartalék – a WebGL-hiány képernyő (HU/EN) „Újrapróbálás” gombbal
 fail(r){if((r==='lost'||r==='lost-repeat')&&W.GHEAL&&GHEAL.gl(r)){GFX.state='lost';return}/* v8.76: a hibaképernyő helyett újratöltés (js/gpuheal.js) */GFX.drop();GFX.state='fail';GFX.reason=String(r||'?');if(W.DBG)DBG.err='gfx: '+GFX.reason;GFX.scr(true)},
 note(){if(GFX.state==='run')return L('fut','running');if(GFX.state==='lost')return L('WebGL visszaállítása…','restoring WebGL…');
  if(GFX.state==='load')return L('betöltés…','loading…');if(GFX.state==='fail')return L('nem indult: ','did not start: ')+GFX.reason;return''},
 setHTML(){const n=GFX.note();return`<div data-gfx>{i:palette} ${L('Grafikus motor: PixiJS (WebGL)','Graphics engine: PixiJS (WebGL)')}${n?' – '+n:''}</div>`},
 // a WebGL-hiány képernyő (#glDlg): megjelenítés / bezárás; a szöveg a nyelvhez igazodik, a gomb a GFX.retry()
 scr(on){const d=doc();if(!d||!d.getElementById||!d.createElement)return null;let m=d.getElementById('glDlg');
  if(!on){if(m&&m.remove)m.remove();return null}if(m)return m;if(!d.body||!d.body.appendChild)return null;
  m=d.createElement('div');m.id='glDlg';m.setAttribute('role','alertdialog');
  m.style.cssText='position:fixed;inset:0;z-index:500;display:flex;align-items:center;justify-content:center;background:#0d0b09;padding:16px;color:#f0e6d2;text-align:center';
  m.innerHTML='<div style="max-width:420px"><div style="font:700 22px/1.3 var(--font-display,serif);margin-bottom:10px" data-t></div><div style="font:15px/1.45 sans-serif;opacity:.85;margin-bottom:16px" data-d></div>'
   +'<button type="button" class="du-btn du-btn--primary b" data-r></button><div style="font:12px/1.4 monospace;opacity:.6;margin-top:12px" data-c></div></div>';
  d.body.appendChild(m);const q=k=>m.querySelector?m.querySelector(k):null,T=q('[data-t]'),Dd=q('[data-d]'),R=q('[data-r]'),C=q('[data-c]');
  const rs=W.GHEAL&&GHEAL.rest(GFX.reason);/* v8.76: a videokártya hibája után a böngésző egy ideig tiltja; magától folytatódik */if(T)T.textContent=rs?L('A grafika rövid időre leállt','Graphics paused for a moment'):L('A játékhoz WebGL kell','The game needs WebGL');
  if(Dd)Dd.textContent=rs?L('Hiba után a készülék egy-két percre letilthatja a grafikát. A játék magától folytatódik, amint lehet.','After an error the device may block graphics for a minute or two. The game continues by itself as soon as it can.'):L('A grafikus motor (PixiJS) nem tudott elindulni ezen az eszközön. Frissítsd a böngészőt vagy a WebView-t, kapcsold be a hardveres gyorsítást, majd próbáld újra.','The graphics engine (PixiJS) could not start on this device. Update the browser or WebView, enable hardware acceleration, then try again.');
  if(R){R.textContent=L('Újrapróbálás','Retry');R.onclick=()=>GFX.retry()}if(C)C.textContent=L('ok: ','reason: ')+GFX.reason;return m}
};
W.GFX=GFX;
GFX.want=GFX.mode();
/* v7.14: a megszűnt motorválasztó (v7.13) tárolt döntése és kézi beállítása egyszer törlődik – így a korábban Canvas2D-re állt telefon is Pixivel indul */
try{if(W.localStorage){let k=0;for(const n of D.OLD_KEYS)if(localStorage.getItem(n)!=null){localStorage.removeItem(n);k++}GFX.cleaned=k}}catch(e){}
if(W.on)on('frame',()=>{try{GFX.frame()}catch(e){GFX.fail('frame: '+(e&&e.message||e))}});
})(typeof window!=='undefined'?window:globalThis);
