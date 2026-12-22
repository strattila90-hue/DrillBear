/* DrillUp Core Quest – Tudás fül: a felfedezési napló olvasókártyája és statisztikai fejléce (KNC, v6.15 C).
   • Fejléc (SVG, a fül megnyitásakor egyszer készül – a vászon képkockáit nem terheli): fajtánkénti haladásgyűrűk
     (megtalált / összes) és egy Föld-keresztmetszet a felfedezések pöttyeivel (a sugár a mélységskálával azonos létrán, GG.pos).
   • Olvasókártya: a naplóbejegyzés (button.lgE[data-k]) koppintásra/kattintásra/Enterre modálisan nyílik: ikon, cím, fajta,
     mélység + réteg + dátum, kis réteg-metszet jelölővel, teljes szöveg és a réteg geológiai háttere (LE).
     Bezárás: x, Esc, vagy koppintás a kártyán kívüli sötét háttérre (ha a koppintás ott is kezdődött).
   • Görgetésvédelem: ha a lista görgetése közben ért véget az érintés (az ujj KNOW.SCROLL_PX-nél többet mozdult, vagy
     az érintés alatt vagy előtte KNOW.SCROLL_MS-on belül görgetés volt), a bejegyzés nem nyílik meg.
   Egyetlen, delegált figyelő a dokumentumon (a Tudás fül innerHTML-je minden view()-nál újraépül). Paraméterek: data/knowledge.js. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('kncard');
const TX={close:'Bezárás',deep:'mélyen',found:'Felfedezve',layer:'Réteg',bg:'Geológiai háttér',noD:'Ismeretlen mélység',
 total:'Felfedezések',earth:'Felfedezések a Föld metszetén',section:'Rétegmetszet'};
const R6=6371e3,TAU=Math.PI*2;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>c==='&'?'&amp;':c==='<'?'&lt;':c==='>'?'&gt;':'&quot;');
const KD=()=>W.KNOW||null;
const num=(v,d)=>typeof v==='number'&&isFinite(v)?v:d;
// a mélység helye a létrán (0..1): ugyanaz, mint a jobb oldali mélységskála (a vékony kéregrétegek is láthatók)
const lad=d=>{d=num(d,0);if(d<=0)return 0;try{if(W.GG&&GG.pos)return Math.min(1,Math.max(0,GG.pos(d,600).p))}catch(e){}return Math.min(1,d/R6)};
const layerAt=d=>{try{const n=LY.length;for(let i=0;i<n;i++)if(d<LY[i][2])return i;return n-1}catch(e){return-1}};
const fdm=d=>{try{if(typeof fd==='function')return fd(d)}catch(e){}return Math.round(d).toLocaleString(typeof I18N!=='undefined'?I18N.loc:'hu-HU')+' m'};
const KNC={TX,on:false,cur:null,el:null,last:null,dn:null,scT:-1e9,
 // ---- statisztika ----
 // fajtánként: [megtalált, összes]. A barlangoknál a típusok száma (a helyek száma végtelen).
 stats(E){const K=KD(),st={};if(!K)return st;for(const k of K.ORDER)st[k]=[0,0];E=E||(W.LOGB?LOGB.entries():[]);
  try{if(W.GM)st.zone[1]=GM.MILES.length}catch(e){}
  try{if(W.ANOM)st.sci[1]+=ANOM.AN.length}catch(e){}
  try{if(W.STO)for(const e of STO.DB){if(e.k==='{i:book}')st.myth[1]++;else st.sci[1]++}}catch(e){}
  try{if(W.CAV)st.cave[1]=Object.keys(CAV.T).length}catch(e){}
  try{if(W.REL)st.relic[1]=REL.list.length}catch(e){}
  const ct={};for(const e of E){if(!st[e.kind])continue;if(e.kind==='cave'){const tk=e.k.slice(3)==='hell'?'hell':e.k.slice(3).split('_')[0];if(ct[tk])continue;ct[tk]=1}st[e.kind][0]++}
  return st},
 // ---- SVG fejléc ----
 ring(k,f,n,K){const d=K.KINDS[k],r=K.RING_R,c=TAU*r,fr=n>0?Math.min(1,f/n):0;
  return `<div class="knR" style="--c:${d.c}"><svg viewBox="0 0 40 40" width="44" height="44" aria-hidden="true"><circle cx="20" cy="20" r="${r}" class="knRt" stroke-width="${K.RING_W}"/>`+
   `<circle cx="20" cy="20" r="${r}" class="knRp" stroke="${d.c}" stroke-width="${K.RING_W}" stroke-dasharray="${(c*fr).toFixed(2)} ${c.toFixed(2)}" transform="rotate(-90 20 20)"/>`+
   `<text x="20" y="24.5" text-anchor="middle" font-size="12">${d.ic}</text></svg><b>${f}<i>/${n}</i></b><span>${d.n}</span></div>`},
 earth(E,K){const R=K.EARTH_R;let o=`<svg class="knE" viewBox="-50 -50 100 100" width="104" height="104" role="img" aria-label="${TX.earth}"><title>${TX.earth}</title>`;
  // rétegek kívülről befelé, a létra szerinti sugárral
  try{const n=LY.length,D=W.THEMEDATA&&THEMEDATA.DSCALE;for(let i=0;i<n;i++){const r=R*(1-lad(LY[i][1]+1e-3)),c=D&&D.LAYERS[i]?D.LAYERS[i][0]:LY[i][4];o+=`<circle r="${Math.max(.5,r).toFixed(2)}" fill="${c}"/>`}}catch(e){o+=`<circle r="${R}" fill="#b8341b"/>`}
  o+=`<circle r="${R}" fill="none" stroke="#f6dc8a" stroke-width="1.6"/>`;
  // a fúrás útja: a felszíntől a rekordmélységig
  let mx=0;try{mx=num(S.max,0)}catch(e){}if(mx>0){const r=R*(1-lad(mx));o+=`<line x1="0" y1="${-R}" x2="0" y2="${(-r).toFixed(2)}" stroke="#fff" stroke-width="1.4" stroke-dasharray="2 1.5"/><circle cy="${(-r).toFixed(2)}" r="1.8" fill="#fff"/>`}
  // pöttyök: sugár a mélységből, szög a sorrendből (a felső legyezőben szétterítve, determinisztikusan)
  const P=E.filter(e=>e.d!=null&&isFinite(e.d)),a0=K.FAN[0],a1=K.FAN[1];
  P.forEach((e,i)=>{const kd=K.KINDS[e.kind];if(!kd)return;const a=(a0+(a1-a0)*(P.length>1?i/(P.length-1):.5))*Math.PI/180,r=R*(1-lad(e.d))-K.DOT_R*.6;
   o+=`<circle cx="${(Math.cos(a)*r).toFixed(2)}" cy="${(Math.sin(a)*r).toFixed(2)}" r="${K.DOT_R}" fill="${kd.c}" stroke="#0b0806" stroke-width=".8"/>`});
  return o+'</svg>'},
 head(){try{const K=KD();if(!K||!W.LOGB)return'';const E=LOGB.entries(),st=KNC.stats(E);let tf=0,tn=0;for(const k of K.ORDER){tf+=st[k][0];tn+=st[k][1]}
  let o=`<div class="knH"><div class="knEw">${KNC.earth(E,K)}<div class="knTot"><b>${tf}</b>/${tn}<span>${TX.total}</span></div></div><div class="knRs">`;
  for(const k of K.ORDER)o+=KNC.ring(k,st[k][0],st[k][1],K);return o+'</div></div>'}catch(e){return''}},
 // ---- olvasókártya ----
 ladder(d,K){const w=K.LADDER_W;let o=`<svg class="knL" viewBox="0 0 ${w} 22" preserveAspectRatio="none" role="img" aria-label="${TX.section}">`;
  try{const n=LY.length,D=W.THEMEDATA&&THEMEDATA.DSCALE;for(let i=0;i<n;i++){const x0=lad(LY[i][1]+1e-3)*w,x1=i===n-1?w:lad(LY[i][2])*w,c=D&&D.LAYERS[i]?D.LAYERS[i][0]:LY[i][4];o+=`<rect x="${x0.toFixed(2)}" y="6" width="${Math.max(.4,x1-x0).toFixed(2)}" height="10" fill="${c}"/>`}}catch(e){}
  o+=`<rect x=".5" y="6.5" width="${w-1}" height="9" fill="none" stroke="#f6dc8a" stroke-width="1"/>`;
  if(d!=null&&isFinite(d)){const x=lad(d)*w;o+=`<path d="M${x.toFixed(2)} 5 l-4 -5 h8z" fill="#fff" stroke="#000" stroke-width=".6"/><rect x="${(x-.75).toFixed(2)}" y="5" width="1.5" height="12" fill="#fff"/>`}
  return o+'</svg>'},
 card(e){const K=KD(),kd=K&&K.KINDS[e.kind]||{c:'#f0a030',ic:e.ic,n:''},d=e.d!=null&&isFinite(e.d)?e.d:null,li=d!=null?layerAt(d):-1;
  // minden fordítandó szó külön szövegcsomópont (a DOM-fordító egész csomópontot cserél)
  let meta=d!=null?`{i:pin} <b>${esc(fdm(d))}</b> <span>${TX.deep}</span>`:`{i:pin} <span>${TX.noD}</span>`;if(li>=0)meta+=` · <span>${TX.layer}</span>: <span>${esc(LY[li][0])}</span>`;
  if(e.tm){try{meta+=` · {i:cal} <span>${TX.found}</span>: ${new Date(e.tm).toLocaleDateString(W.I18N&&I18N.lang!=='hu'?'en-GB':'hu-HU')}`}catch(x){}}
  let bg='';try{if(li>=0&&typeof LE!=='undefined'&&LE[li])bg=`<div class="kncBg"><b>${TX.bg}</b><p>${esc(LE[li])}</p></div>`}catch(x){}
  return `<div class="kncC" style="--c:${kd.c}"><button type="button" class="du-btn du-btn--secondary du-btn--icon du-btn--compact kncX" aria-label="${TX.close}" title="${TX.close}">{i:close}</button>`+
   `<div class="kncH"><span class="kncI">${esc(e.ic)}</span><div class="kncHt"><span class="kncK">${kd.ic} <span>${esc(kd.n)}</span></span><h4 id="kncT">${esc(e.t)}</h4>${e.sub?`<div class="kncS">${esc(e.sub)}</div>`:''}</div></div>`+
   `<div class="kncM">${meta}</div>`+(K?KNC.ladder(d,K):'')+`<div class="kncLs"><span>0</span><span>6371 km</span></div>`+
   (e.x?`<p class="kncP">${esc(e.x)}</p>`:'')+bg+'</div>'},
 open(k){const e=W.LOGB?LOGB.get(k):null;if(!e||typeof document==='undefined')return false;let el=KNC.el;
  if(!el||!el.parentNode){el=document.createElement('div');el.id='knc';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','kncT');
   el.addEventListener('pointerdown',ev=>{KNC.bdn=ev.target===el});
   el.addEventListener('click',ev=>{if(ev.target===el){if(KNC.bdn!==false)KNC.close();return}if(ev.target.closest&&ev.target.closest('.kncX'))KNC.close()});
   document.body.appendChild(el);KNC.el=el}
  try{KNC.last=document.activeElement}catch(x){}
  el.innerHTML=KNC.card(e);el.className='knOpen';KNC.on=true;KNC.cur=k;KNC.bdn=null;
  try{const x=el.querySelector('.kncX');if(x&&x.focus)x.focus({preventScroll:true})}catch(x){}
  return true},
 close(){if(!KNC.on)return;KNC.on=false;KNC.cur=null;const el=KNC.el;if(el){el.className='';el.innerHTML=''}
  try{if(KNC.last&&KNC.last.focus&&document.contains(KNC.last))KNC.last.focus({preventScroll:true})}catch(x){}KNC.last=null},
 // ---- görgetésvédelem ----
 // true: a kattintás valódi koppintás (nem görgetés vége)
 tap(ev,now){const K=KD(),px=K?K.SCROLL_PX:10,ms=K?K.SCROLL_MS:250;if(!ev||ev.detail===0)return true; // billentyűzet (Enter/szóköz)
  const d=KNC.dn;if(d&&Number.isFinite(ev.clientX)&&Number.isFinite(d.x)&&Math.hypot(ev.clientX-d.x,ev.clientY-d.y)>px)return false;
  // görgetés az érintés alatt, vagy közvetlenül előtte (lendületes görgetést megállító koppintás)
  if(d&&(KNC.scT>d.t||d.t-KNC.scT<ms))return false;return true},
 bind(doc){if(!doc||!doc.addEventListener||KNC.bound)return;KNC.bound=true;const now=()=>W.performance&&performance.now?performance.now():Date.now();
  doc.addEventListener('pointerdown',ev=>{KNC.dn={x:ev.clientX,y:ev.clientY,t:now()}},true);
  doc.addEventListener('scroll',()=>{KNC.scT=now()},true);
  doc.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest?ev.target.closest('.lgE[data-k]'):null;if(!b)return;
   if(!KNC.tap(ev,now())){ev.preventDefault();return}KNC.open(b.getAttribute('data-k'))});
  doc.addEventListener('keydown',ev=>{if(KNC.on&&(ev.key==='Escape'||ev.key==='Esc')){ev.preventDefault();ev.stopPropagation();KNC.close()}},true)}
};
W.KNC=KNC;
try{if(typeof document!=='undefined'&&document.createElement&&(document.head||document.body)){KNC.bind(document);/* stílus: ui/screens/knowledge.css */}}catch(e){}
})(typeof window!=='undefined'?window:globalThis);
