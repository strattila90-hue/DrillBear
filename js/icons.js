/* DrillUp Core Quest – saját rajzolású ikonkészlet (24×24 rács, 2 px vonal, currentColor).
   ICN(név[, osztály]) -> inline SVG szöveg. Az emoji-ikonokat váltja: minden eszközön egyforma, éles, a szövegszínt követi.
   A lebegő vásznon lévő gombokat (filmes mód, kijelzők, fúróállomás, világítás, tanterem) is ez rendezi sorba, hogy ne takarják egymást. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('icons');
// v-újradizájn F2: a rajzok a data/icons.js-ből (ICONDATA) jönnek – csak path-adat, így SVG-ként és vásznon (Path2D) is ugyanaz.
// P[név] = a kész SVG-belső (egyszer, betöltéskor); ICN(név) ebből ad szöveget.
const D=(W.ICONDATA&&W.ICONDATA.I)||{},P={};
for(const k in D){const o=D[k];P[k]=(o.s?'<path d="'+o.s+'"/>':'')+(o.f?'<path class="f" d="'+o.f+'"/>':'')}const ICN=(n,c)=>'<svg class="icn'+(c?' '+c:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(P[n]||P.core)+'</svg>';
ICN.P=P;ICN.has=n=>!!D[n];W.ICN=ICN;
// vásznon: ugyanaz a rajz Path2D-vel. A Path2D ikononként egyszer készül (gyorsítótár), utána a rajzolás nem foglal memóriát.
const P2={};
function p2(n){let o=P2[n];if(o!==undefined)return o;const d=D[n];o=null;
 if(d&&typeof W.Path2D==='function'){try{o={s:d.s?new W.Path2D(d.s):null,f:d.f?new W.Path2D(d.f):null}}catch(e){o=null}}P2[n]=o;return o}
// ICN.draw(ctx, név, x, y, méret px, szín) – a bal felső saroktól; a vonalvastagság a 24-es rácshoz arányos (2 px @ 24)
ICN.draw=function(x,n,px,py,sz,col){const o=p2(n);if(!o||!x)return false;const k=sz/24;
 x.save();x.translate(px,py);x.scale(k,k);x.lineWidth=2;x.lineCap='round';x.lineJoin='round';x.strokeStyle=col;x.fillStyle=col;
 if(o.s)x.stroke(o.s);if(o.f)x.fill(o.f);x.restore();return true};

// ---- lebegő vászon-gombok: ikon + automatikus sorba rendezés (balról, 46 px-enként, csak a láthatók)
const RAIL=[['tlB','grid'],['cinBtn','film'],['ckBtn','helm'],['pnBtn','eye'],['rgBtn','rig'],['lgBtn','bulb'],['lecBtn','cap']];
let lastT=0;
function rail(){if(typeof document==='undefined'||!document.getElementById||!W.getComputedStyle)return;let i=0;
 for(const[id,ic]of RAIL){const b=document.getElementById(id);if(!b)continue;
  if(b.dataset.ic!==ic){b.dataset.ic=ic;b.innerHTML=ICN(ic)}
  const vis=getComputedStyle(b).display!=='none';if(!vis)continue;const l=(8+i*46)+'px';if(b.style.left!==l)b.style.left=l;i++}}
if(W.on)on('frame',()=>{const t=Date.now();if(t-lastT<100)return;lastT=t;try{rail()}catch(e){}});
W.ICNrail=rail;
})(typeof window!=='undefined'?window:globalThis);
