/* Drill Up – a látható rajzvásznak megtartása a nézet újraépítésekor (v7.91).
   A view() a #v innerHTML-jével új, üres <canvas id="cv"> / <canvas id="dpc"> elemet tenne be. Álló gépnél (nyugalmi 30 fps,
   js/mobfit.js MOB.rest) és takarékos szinten (MOB.half) a következő képkocka kimaradhat, ilyenkor az üres vászon fekete
   képkockaként villan fel; a Depó újranyitásakor a GDEP.hold() a „legutóbbi képet” tartaná, de az új vászon üres.
   Ezért a view() előtt a látható vásznat félretesszük (VKC.take), utána az új jelölés vászna helyére a régit tesszük vissza
   (VKC.put): a kép, a méret és a 2D-környezet megmarad, az új jelölés attribútumai (style, onclick, aria) átkerülnek rá.
   A más fülre váltáskor félretett vászon KEEP_MS után felszabadul (szélesség 0), visszatéréskor üresként tér vissza.
   A view(true) (js/diag.js rebuild) szándékosan új vásznat kér: VKC.forget(). A figyelők a dokumentumon vannak (delegált),
   ezért a régi elem visszatétele nem kettőz figyelőt. Nem képkockánkénti: csak view()-nál és 10 mp-enként fut. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('keepcv');
const C=Object.freeze({IDS:['cv','dpc','dp2'],KEEP_MS:30000,SWEEP_MS:10000});
const now=()=>{const p=W.performance;return p&&p.now?p.now():Date.now()};
const NOATTR={width:1,height:1};
const VKC={C,bag:{},at:{},st:{kept:0,drop:0,fresh:0},
 // a view() előtt: a dokumentumban lévő vásznak félretétele
 take(d){d=d||W.document;if(!d||!d.getElementById)return 0;let n=0;
  for(let i=0;i<C.IDS.length;i++){const id=C.IDS[i],c=d.getElementById(id);if(!c||c.isConnected===false||String(c.tagName).toUpperCase()!=='CANVAS')continue;VKC.bag[id]=c;VKC.at[id]=now();n++}return n},
 // a view() után: az új (üres) vászon helyére a félretett régi kerül, az új attribútumaival
 put(d){d=d||W.document;if(!d||!d.getElementById)return 0;let n=0;
  for(let i=0;i<C.IDS.length;i++){const id=C.IDS[i],o=VKC.bag[id],c=d.getElementById(id);if(!o||!c||c===o)continue;
   const p=c.parentNode;if(!p||!p.replaceChild||String(c.tagName).toUpperCase()!=='CANVAS'){continue}
   VKC.attrs(c,o);try{p.replaceChild(o,c)}catch(e){continue}delete VKC.bag[id];delete VKC.at[id];VKC.st.kept++;n++}return n},
 // az új jelölés attribútumai a régi elemre (a width/height a régi kép mérete marad)
 attrs(src,dst){try{const a=src.attributes,b=dst.attributes;if(!a||!b||!dst.setAttribute)return;
  for(let i=b.length-1;i>=0;i--){const k=b[i].name;if(!NOATTR[k]&&!src.hasAttribute(k))dst.removeAttribute(k)}
  for(let i=0;i<a.length;i++){const k=a[i].name;if(!NOATTR[k]&&dst.getAttribute(k)!==a[i].value)dst.setAttribute(k,a[i].value)}}catch(e){}},
 // szándékos újraépítés: a félretett és a látható vászon sem tér vissza
 forget(){for(const id in VKC.bag)VKC.free(id);VKC.st.fresh++},
 free(id){const c=VKC.bag[id];delete VKC.bag[id];delete VKC.at[id];if(c&&c.isConnected!==true){try{c.width=0;c.height=0}catch(e){}VKC.st.drop++}},
 // a régóta félretett (más fülön elhagyott) vásznak felszabadítása
 sweep(t){t=+t||now();for(const id in VKC.bag)if(!(t-VKC.at[id]<C.KEEP_MS))VKC.free(id)}
};
W.VKC=VKC;
if(typeof W.setInterval==='function')W.setInterval(()=>{try{VKC.sweep()}catch(e){}},C.SWEEP_MS);
})(typeof window!=='undefined'?window:globalThis);
