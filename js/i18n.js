/* DrillUp Core Quest – nyelv (HU/EN). A játék szövegei magyarul íródtak; az angol változatot fordítási réteg adja:
   a megjelenő szöveget (DOM-szöveg, címkék, rajzra írt feliratok) a js/i18n_en.js szótára alapján cseréli.
   A nyelv a böngésző tárolójában van (du_lang), NEM a mentésben; váltáskor az oldal újratölt. A szótárban nem szereplő szöveg magyarul marad. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('i18n');
const KEY='du_lang';let L='hu';
try{L=localStorage.getItem(KEY)||'en'}catch(e){L='en'}
if(L!=='hu'&&L!=='en')L='en';
const I={lang:L,miss:new Set(),
 set(l){try{localStorage.setItem(KEY,l)}catch(e){}try{if(typeof save==='function')save()}catch(e){}location.reload()},
 toggle(){I.set(L==='hu'?'en':'hu')},
 tr:s=>s};
// ---- fordító ----
const UNITS=[[/(\d[\d.,\u00a0]*)\s*Mrd\s*Ft\b/g,'$$$1 B'],[/(\d[\d.,\u00a0]*)\s*Ft\b/g,'$$$1'],[/\bFt\b/g,'$$'],[/\/db\b/g,'/pc'],[/\bmp\/kör\b/g,'s/round'],[/\bkg\/út\b/g,'kg/trip'],[/\bt\/út\b/g,'t/trip'],[/(\d)\s*mp\b/g,'$1 s'],[/(\d)\s*db\b/g,'$1 pcs'],[/(\d)\s*perc\b/g,'$1 min'],[/(\d)\s*óra\b/g,'$1 h'],[/(\d)\s*nap\b/g,'$1 d'],[/(\d)\s*ó\b/g,'$1 h']];
const WORDS={'Depó':'Depot','Műhely':'Workshop','Raktár':'Hold','Szén':'Coal','Gép':'Machine','kopás':'wear','határ':'limit','tapadás':'traction','sűrűség':'density','vastagság':'thickness','váz és hajtás':'frame and drive','páncél':'armor','üzemanyag':'fuel','rakomány':'cargo','Fúrj':'Drill','kijelző':'display','az újnak':'of new','kezdődik':'starts','Gyűjts bevételt':'Earn income','Vezess':'Drive','Hatás':'Effect','Erősség':'Strength','Fűtőérték':'Heating value','Fúrás':'Drilling','mélyen':'deep','felszínen':'on the surface','fúrófej':'drill bit','műhelyben':'in the workshop','Következő':'Next','Hő':'Heat','nyomás':'pressure','Sebesség':'Speed','Vízszintes':'Horizontal','Visszaút ára':'Return trip cost','kitalált film':'fictional film','kitalált némafilm':'fictional silent film','forgatási rekvizitum':'film prop','valódi lelet':'real find','késő kréta':'Late Cretaceous','fúrás':'drilling','javítás':'repair','öngyógyító':'self-healing','haladás':'progress','tört össze':'collapsed','eltűnt':'vanished','feltételezett':'presumed','Kősó':'Rock salt','Ón':'Tin','kövült gyanta':'fossil resin','hematit':'hematite','uraninit':'uraninite','kassziterit':'cassiterite','pénzed':'your money','Arany':'Gold','Ezüst':'Silver','Vas':'Iron','Réz':'Copper'};
let WRX;try{WRX=new RegExp('(?<![\\p{L}\\p{N}])(?:'+Object.keys(WORDS).sort((a,b)=>b.length-a.length).join('|')+')(?![\\p{L}\\p{N}])','gu')}catch(e){WRX=null};
const PATS=[[/„([^”]+)”/g,'"$1"'],[/fúrás ([\d.,]+) · fel ([\d.,]+) m\/h/,'drilling $1 · up $2 m/h'],[/([\d.,]+ kg) · ([\d.,]+) kg\/ó/,'$1 · $2 kg/h'],[/\bbe · terhelés/,'on · load'],[/\bhatás: /g,'effect: '],[/(.+?) között keresd/,'look between $1'],[/(\d+)-nál:/,'at $1:'],[/(\d+\s*(?:min|h|d|perc|óra|nap)) után/,'after $1'],[/([\d.,]+) hráig elég/,'enough for $1 h'],[/(\d[\d.,]*\s*[a-z%]+)\s+tapadás/,'traction $1']];
const HU=/[A-Za-zÁ-ű]/;let dict=null,rx=null,cache=new Map();
function build(){dict=W.I18N_DICT||{};
 /* F2: a jelölős kulcsok ({i:név}) jelölő nélküli párja is (ha a szöveg már darabolva érkezik) */
 for(const k of Object.keys(dict))if(k.indexOf('{i:')>=0){const a=k.replace(/\{i:[A-Za-z0-9]+\}/g,'').trim(),v=dict[k];if(a.length>1&&dict[a]===undefined&&typeof v==='string')dict[a]=v.replace(/\{i:[A-Za-z0-9]+\}/g,'').trim()}
const keys=Object.keys(dict).filter(k=>k.length>=5&&!(k.length<9&&/^[a-záéíóöőúüű]/.test(k))).sort((a,b)=>b.length-a.length);
 const esc=k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 try{rx=keys.length?new RegExp('(?<![\\p{L}\\p{N}])(?:'+keys.map(esc).join('|')+')(?![\\p{L}\\p{N}])','gu'):null}catch(e){rx=null}}
function tr(s){
 if(L==='hu'||typeof s!=='string'||s.length<2)return s;
 let c=cache.get(s);if(c!==undefined)return c;
 if(!dict)build();
 const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s),core=m[2];let out=core;
 if(core){const ex=dict[core];if(ex!==undefined)out=ex;
  else{for(const[r,t]of(W.I18N_LONG||[]))out=out.replace(r,t);if(core.length<=140){if(rx)out=out.replace(rx,k=>dict[k]);for(const[r,t]of UNITS)out=out.replace(r,t);for(const[r,t]of PATS)out=out.replace(r,t);if(WRX)out=out.replace(WRX,w=>WORDS[w])}}}
 out=m[1]+out+m[3];
 if(cache.size>6000)cache.clear();cache.set(s,out);return out}
if(L==='en')I.tr=tr;
// ---- v-újradizájn F2: ikonjelölők ({i:név}) – a szövegben emoji helyett. A felületen SVG-ikon, a vásznon rajzolt ikon,
// a sima szöveges kimenetben (vágólap, alert, címsor) szöveges címke vagy semmi. A régi mentések emojijait (ICONDATA.EMO) a DOM-ban ikonná alakítja.
const TOKS='{i:',TOK=/\{i:([A-Za-z0-9]+)\}/g;
const LBL={check:'OK',close:'X',warn:'!',arr:'->',arrL:'<-',arrU:'^',arrD:'v',hz:'<->',vt:'^v',up:'^',down:'v',play:'>',left:'<',dot:'*',starF:'*',star:'*'};
const plain=s=>typeof s!=='string'||s.indexOf(TOKS)<0?s:s.replace(TOK,(m,n)=>LBL[n]||'').replace(/ {2,}/g,' ').replace(/^ +/,'');
I.plain=plain;I.TOK=TOK;
let LEG=null;const leg=()=>{if(LEG!==null)return LEG;const E=W.ICONDATA&&W.ICONDATA.EMO;LEG=false;
 if(E){try{LEG=new RegExp('['+Object.keys(E).join('')+']\\uFE0F?','gu')}catch(e){LEG=false}}return LEG};
// régi (emojis) mentett szöveg -> jelölős (pl. a gépnapló régi bejegyzései)
I.legacy=s=>{const r=typeof s==='string'&&leg();return r?s.replace(r,m=>'{i:'+W.ICONDATA.EMO[m.replace('\uFE0F','')]+'}'):s};
// ---- vászon: fillText / strokeText / measureText (EN-ben előtte fordít); jelölőt tartalmazó szövegnél ikonokat rajzol a sorba.
// A darabolás és a szélességek szövegenként/betűtípusonként gyorsítótárban vannak: állandó feliratnál a rajz nem foglal memóriát.
const SEG=new Map(),FPX=new Map();
function segs(s){let o=SEG.get(s);if(o)return o;const a=[];let i=0,m;TOK.lastIndex=0;
 while((m=TOK.exec(s))){a.push(s.slice(i,m.index),m[1]);i=m.index+m[0].length}a.push(s.slice(i),null);
 o={a,f:'',w:new Float32Array(a.length),W:0};if(SEG.size>600)SEG.clear();SEG.set(s,o);return o}
function fpx(f){let v=FPX.get(f);if(v===undefined){const m=/(\d+(?:\.\d+)?)px/.exec(f);v=m?+m[1]:10;if(FPX.size>200)FPX.clear();FPX.set(f,v)}return v}
function tokDraw(x,o,mt,s,px,py,mw,stroke){const g=segs(s),a=g.a,f=x.font,fs=fpx(f),sz=fs*.92,gap=fs*.08;
 if(g.f!==f){let W0=0;for(let i=0;i<a.length;i+=2){const w=a[i]?mt.call(x,a[i]).width:0;g.w[i]=w;W0+=w;if(a[i+1]){g.w[i+1]=sz+gap*2;W0+=sz+gap*2}else g.w[i+1]=0}g.W=W0;g.f=f}
 if(o===null)return g.W;
 const ta=x.textAlign,tb=x.textBaseline,k=mw>0&&g.W>mw?mw/g.W:1,tw=g.W*k;
 let sx=ta==='center'?px-tw/2:(ta==='right'||ta==='end')?px-tw:px;
 const iy=tb==='top'||tb==='hanging'?py:tb==='middle'?py-sz/2:tb==='bottom'||tb==='ideographic'?py-sz:py-sz*.82;
 x.textAlign='left';const col=stroke?x.strokeStyle:x.fillStyle;
 for(let i=0;i<a.length;i+=2){if(a[i]){if(k<1){x.save();x.translate(sx,0);x.scale(k,1);o.call(x,a[i],0,py);x.restore()}else o.call(x,a[i],sx,py)}sx+=g.w[i]*k;
  const n=a[i+1];if(n){if(!stroke&&W.ICN&&ICN.draw)ICN.draw(x,n,sx+gap*k,iy,sz*k,col);sx+=g.w[i+1]*k}}
 x.textAlign=ta}
try{const P=W.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;if(P){const mt=P.measureText;
 for(const f of['fillText','strokeText']){const o=P[f],st=f==='strokeText';P[f]=function(t,a,b,c){if(typeof t==='string'){if(L==='en')t=tr(t);if(t.indexOf(TOKS)>=0)return tokDraw(this,o,mt,t,a,b,c,st)}return o.call(this,t,a,b,c)}}
 P.measureText=function(t){if(typeof t==='string'){if(L==='en')t=tr(t);if(t.indexOf(TOKS)>=0){const w=tokDraw(this,null,mt,t);const r=mt.call(this,plain(t));return{width:w,actualBoundingBoxAscent:r.actualBoundingBoxAscent,actualBoundingBoxDescent:r.actualBoundingBoxDescent,actualBoundingBoxLeft:0,actualBoundingBoxRight:w,fontBoundingBoxAscent:r.fontBoundingBoxAscent,fontBoundingBoxDescent:r.fontBoundingBoxDescent}}}return mt.call(this,t)}}}catch(e){}
// ---- DOM: szövegcsomópont fordítása (EN), jelölő -> SVG-ikon; attribútumban (title, aria-label…) a jelölő szöveges címkévé válik
const skip=new Set(['SCRIPT','STYLE','CANVAS','TEXTAREA']),PLAINP=new Set(['OPTION','TEXTAREA','TITLE','STYLE','SCRIPT']),TPL={};
function svg(n){let t=TPL[n];if(t===undefined){t=null;try{const d=document.createElement('template');d.innerHTML=W.ICN?ICN(n):'';t=d.content.firstChild||null}catch(e){}TPL[n]=t}return t?t.cloneNode(true):null}
function conv(n,v){const p=n.parentNode;if(!p)return;
 if(PLAINP.has(p.tagName)){const t=plain(v);n.__t=t;n.data=t;return}
 const fr=document.createDocumentFragment();let i=0,m;TOK.lastIndex=0;
 const txt=s=>{if(s){const c=document.createTextNode(s);c.__t=s;fr.appendChild(c)}};
 while((m=TOK.exec(v))){txt(v.slice(i,m.index));const e=svg(m[1]);if(e)fr.appendChild(e);i=m.index+m[0].length}txt(v.slice(i));
 p.replaceChild(fr,n)}
function node(n){
 if(n.nodeType===3){let v=n.data;if(n.__t===v)return;
  if(L==='en'&&HU.test(v))v=tr(v);
  if(v.indexOf(TOKS)<0){const r=leg();if(r&&(r.lastIndex=0,r.test(v)))v=I.legacy(v)}
  if(v.indexOf(TOKS)>=0){conv(n,v);return}
  n.__t=v;if(n.data!==v)n.data=v;return}
 if(n.nodeType!==1||n.tagName==='SCRIPT'||n.tagName==='STYLE')return;
 /* v5.90: a vászon (CANVAS) feliratai is (pl. a műszerfal óráinak aria-label-je); csak a tartalma marad ki */
 for(const a of['title','aria-label','placeholder','alt']){const v=n.getAttribute&&n.getAttribute(a);if(!v)continue;let t=v;if(L==='en'&&HU.test(t))t=tr(t);t=plain(t);if(t!==v)n.setAttribute(a,t)}
 if(skip.has(n.tagName))return;for(let c=n.firstChild;c;){const nx=c.nextSibling;node(c);c=nx}}
I.node=n=>{try{node(n)}catch(e){}};
// a megfigyelő szinkron (mikrofeladat) dolgozik: a festés előtt, így a jelölő és a fordítatlan szöveg egy képkockára sem látszik
const start=()=>{try{if(L==='en')document.documentElement.lang='en';if(document.title)document.title=plain(tr(document.title));node(document.body);
 new MutationObserver(ms=>{for(const m of ms){try{if(m.type==='childList'){for(const n of m.addedNodes)if(n.parentNode)node(n)}else node(m.target)}catch(e){}}}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['title','aria-label','placeholder']})}catch(e){}};
if(typeof document!=='undefined'&&document.addEventListener){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start()}
W.I18N=I;W.T=s=>I.tr(s);
})(typeof window!=='undefined'?window:globalThis);
