/* DrillBear™ – v8.25, új lap v8.73 (tulajdonosi döntés; terv: docs/TERV_gep_muhely.md): a Műhely Gépészet füle. Felül mindig a daru alatt lógó, teljes gép látszik, rajta a kiválasztott
   alkatrész neonfénnyel (render/neon.js); alatta a hét kis kép, majd az alkatrész három lapja: Fejlesztés, Működése, Története (szövegek: data/partstory.js). A szerviz és a részletek felugró lapon.
   Csak HTML-t ad a BP (js/blueprint.js) adataiból, nem fut képkockánként. Adatok: data/wsparts.js, stílus: ui/screens/wsparts.css. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('wsparts');
const D=W.WSPART,L=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?en:hu}catch(e){return hu}},ic=n=>W.ICN?ICN(n):'',cl=(v,a,b)=>v<a?a:v>b?b:v;
const SEG=[['Fejlesztés','Upgrade'],['Működése','How it works'],['Története','Its story']],XY=[0,0];let x0=null,y0=0;
const WSP={up:null,
 src(k,i){return D.DIR+k+(cl(i|0,0,D.LV[k]-1)+1)+D.EXT},
 // a rajz mérete a szinttel nő (SC0 … 1)
 sc(k,i){const m=Math.max(1,D.LV[k]-1);return D.SC0+(1-D.SC0)*cl(i,0,m)/m},
 img(k,i,c){return`<img class="${c||''}" src="${WSP.src(k,i)}" alt="" decoding="sync" draggable="false" style="--s:${WSP.sc(k,i).toFixed(3)}">`},
 // a kis gomb képe: egyetlen közös lap egy kockája (assets/nav/parts.webp, a stílusban)
 icon(k,i){const I=D.ICON,r=Math.max(0,I.ROW.indexOf(k)),l=cl(i|0,0,D.LV[k]-1);return`<i class="mwKp" style="background-position:${(l/(I.N-1)*100).toFixed(2)}% ${(r/(I.ROW.length-1)*100).toFixed(2)}%"></i>`},
 price(v){return v>=D.SHORT_FT&&W.GL&&GL.fm?GL.fm(v):ft(v)},
 // kopott vagy fogytán: a kis képen borostyán lámpa
 bad(k,p){return p!=null&&(k==='l'?p>=D.WARN.l:D.WARN[k]!=null&&p<D.WARN[k])},
 // vásárlás előtt: miből mivé alakul az alkatrész; a gépen az alkatrész felizzik, és szikrák szállnak belőle
 mark(k,lv){WSP.up={k,lv,t:Date.now()}},
 fx(k,i){const u=WSP.up;if(!u||u.k!==k||u.lv===i)return'';const a=Date.now()-u.t;if(a>D.FX_MS||(W.NAT&&NAT.reduced&&NAT.reduced())){WSP.up=null;return''}
  if(W.NEON&&!u.f){u.f=1;NEON.flash()}const o=WSP.spot(k),d=v=>`animation-delay:${(v-a/1e3).toFixed(2)}s`;
  return`<div class="mwFx" style="left:${o[0].toFixed(1)}%;top:${o[1].toFixed(1)}%">`+D.SPARK.map(q=>`<i class="wpsk" style="left:${q[0]}%;top:${q[1]}%;--x:${q[2]}px;--y:${q[3]}px;${d(q[4])}"></i>`).join('')+'</div>'},
 // az alkatrész közepe a jelenet kivágásában, százalékban
 spot(k){const o=W.NEON&&NEON.mid(k,XY)&&W.WBAYR?WBAYR.toView(XY):null;return o&&o[0]>0&&o[0]<100&&o[1]>0&&o[1]<100?o:[50,55]},
 // gomb: felirat és ár; g: fő gomb, amely most megnyomható
 btn(on,fn,lab,price,sec){return`<button class="du-btn du-btn--${sec?'secondary':'primary'} mwB${on&&!sec?' ntf':''}" ${on?'':'disabled'} onclick="${fn}"><span>${lab}</span>${price!=null?`<b>${WSP.price(price)}</b>`:''}</button>`},
 head(t,sub,act){return`<header class="mwH"><div><h2>${t}</h2><p>${sub}</p></div>${act||''}</header>`},
 link(lab,fn){return`<button class="du-ctl mwL" onclick="${fn}">${lab}</button>`},
 rows(a){return`<dl class="mwD">${a.map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}${r[2]&&r[2]!==r[1]?` <em>{i:arr} ${r[2]}</em>`:''}</dd></div>`).join('')}</dl>`},
 /* mi kell a következő szinthez: pénz és alapanyag (js/upmat.js row); a hiányt szöveg mondja ki */
 needs(q){if(q.price==null||!q.act)return'';const m=q.mt,mo=S.cash>=q.price,li=(ok,a,s,b)=>`<li class="${ok?'hv':'mi'}">${ok?ic('check'):'<i></i>'}<span>${a}${s?`<small>${s}</small>`:''}</span>${b?`<b>${b}</b>`:''}</li>`;
  return`<ul class="mwN">${li(mo,L('Pénz','Money'),mo?'':L('még {0} kell','{0} more needed').replace('{0}',WSP.price(q.price-S.cash)),WSP.price(q.price))}${!m?'':m.old?`<li class="hv">${ic('check')}<span><small>${UMT.OLD}</small></span></li>`:m.ok||!W.OREFU?li(m.ok,m.n,m.ok?'':`<i>${m.lay}</i>, <i>${m.at}</i>`,m.q):`<li class="mi"><i></i><span><i>${m.n}</i> <b>${m.q}</b><small><i>${m.lay}</i>, <i>${m.at}</i></small></span>${OREFU.btn(q.k,q.i+1)}</li>`}</ul>`},
 // a hét kis kép: szint, zöld lámpa, ha most fejleszthető, borostyán, ha javítani kell; a kijelöltre koppintva újra a teljes gép
 thumbs(Q){return`<nav class="mwK" aria-label="${L('Alkatrészek','Parts')}">${Q.map(q=>`<button class="du-ctl mwKi${!BP.all&&BP.sel===q.k?' sel':''}${q.can?' ntf ok':WSP.bad(q.k,q.cp)?' wr':''}" onclick="BP.tap('${q.k}')" aria-label="${q.n}, ${q.i+1}/${q.mx+1}" aria-pressed="${!BP.all&&BP.sel===q.k}">${WSP.icon(q.k,q.i)}<em>${q.i+1}</em></button>`).join('')}</nav>`},
 // a daru alatt lógó gép; ahol nincs élő jelenet, az álló képe (pic). q: a kiválasztott alkatrész
 scene(pic,q){return`<div class="mwC${q?' on':''}" onpointerdown="WSP.grab(event)" onpointerup="WSP.drop(event)" onpointercancel="WSP.drop()">${W.WBAY&&WBAY.live()?WBAYR.html():pic}${q?WSP.fx(q.k,q.i)+`<button class="du-ctl mwBk" onclick="BP.whole()" aria-label="${L('A teljes gép','The whole machine')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg></button>`:''}${W.WLK?`<button class="du-ctl mwW" onclick="WLK.open()" aria-label="${L('Körbejárás 3D-ben','Walk around in 3D')}"><b>3D</b><span>${L('Körbejárás 3D-ben','Walk around in 3D')}</span></button>`:''}</div>`},
 // egy alkatrész: név, szint, három lap
 part(q){return`<div class="mwR bpd" style="--c:${WSP.col(q.k)}"><header class="mwH mwHp"><i class="mwDt"></i><h2>${q.n}</h2><button class="du-ctl mwLv" onclick="BP.more()" aria-label="${L('Részletek','Details')}"><span>${q.lvl}</span>${ic('clip')}</button></header>`+
  `<div class="mwG3" role="tablist">${SEG.map((e,i)=>`<button role="tab" aria-selected="${BP.seg===i}" class="du-ctl mwSg${BP.seg===i?' on':''}" onclick="BP.segs(${i})"><span>${L(e[0],e[1])}</span></button>`).join('')}</div>${WSP.pane(q)}</div>`},
 pane(q){const t=W.PSTD&&PSTD[q.k];
  return BP.seg===1&&t?`<div class="mwPn mwTx" role="tabpanel">${WSP.fold(q)}<p>${t.w}</p></div>`:BP.seg===2&&t?`<div class="mwPn mwTx" role="tabpanel"><p>${t.s}</p></div>`:
  `<div class="mwPn" role="tabpanel">${WSP.rows(q.rows)}${WSP.needs(q)}${q.act?q.why:''}${q.act?WSP.btn(q.act.on,q.act.fn,q.act.lab,q.act.price):`<p class="mwM">${L('Maximális szint','Maximum level')}</p>`}</div>`},
 // raktér: a hajtogatott tér két száma – mekkora kívülről, mennyi fér bele
 fold(q){if(q.k!=='c'||!W.FOLD)return'';const a=FOLD.inner(0),b=FOLD.inner(BP.part('c').t()[q.i][1]);return b>a*1.03?`<dl class="mwFo"><div><dt>${L('Kívülről','Outside')}</dt><dd>${nf(a)} m³</dd></div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg><div><dt>${L('Belülről','Inside')}</dt><dd class="nx">${nf(b)} m³</dd></div></dl>`:''},
 col(k){return W.NEOND&&NEOND.COL[k]||BP.part(k).c},
 // húzás a képen: lapozás; koppintás: a gép azon része, ahová esett, a gép mellé esve újra a teljes gép
 grab(e){x0=e.target&&e.target.closest&&e.target.closest('button')?null:e.clientX;y0=e.clientY},
 drop(e){const d=e&&x0!=null?e.clientX-x0:0,tp=e&&x0!=null&&Math.abs(d)<D.TAP_PX&&Math.abs(e.clientY-y0)<D.TAP_PX;x0=null;if(Math.abs(d)>D.SWIPE_PX)BP.step(d<0?1:-1);else if(tp)WSP.hit(e)},
 hit(e){const k=W.NEON?WSP.under(e.clientX,e.clientY):'';if(k)BP.tap(k);else if(!BP.all)BP.whole()},
 // a képernyő (X, Y) pontján lévő alkatrész: az élő jeleneten, illetve az álló gépképen
 under(X,Y){if(W.WBAY&&WBAY.live()){const o=WBAYR.toCanvas(X,Y,XY);return o?NEON.at(o[0],o[1]):''}const c=document.getElementById('bpdC'),d=W.WSDATA;if(!c||!d||!(c.width>0))return'';
  const r=c.getBoundingClientRect(),z=Math.min(r.width/c.width,r.height/c.height),P=c.width/(d.X1-d.X0)*z;return z>0?NEON.part((X-r.left-(r.width-c.width*z)/2)/P+d.X0,(Y-r.top-(r.height-c.height*z)/2)/P+d.Y0):''},
 // a teljes gép: fejlettség, szerviz
 whole(tot,can,svc){return`<div class="mwR mwG bpd">${WSP.head(L('A teljes gép','The whole machine'),`<span>${L('Fejlettség','Progress')} ${tot}%.</span> <span>${L('Koppints egy alkatrészre.','Tap a part.')}</span>`)}<div class="mwPn"><div class="mwBr" aria-hidden="true"><i style="width:${tot}%"></i></div>${svc}${can?`<p class="mwO">${L('Zöld lámpa: most fejleszthető.','Green lamp: can be upgraded now.')}</p>`:''}${W.TST?TST.btn():''}</div></div>`},
 /* a két szöveges lap betűje addig kicsinyül, amíg görgetés nélkül kifér (bármelyik nyelven) */
 fit(){const e=W.document&&W.document.querySelector&&W.document.querySelector('#v .mwTx');if(!e||!e.style||!(e.clientHeight>0))return;const F=D.FIT;for(let v=F[0];v>=F[1];v-=.5){e.style.fontSize=v+'px';if(e.scrollHeight<=e.clientHeight+1)break}},
 // a szerviz sora: állapotok (koppintásra a tételek lapja) és egyetlen gomb
 svc(l,b,tot){const pc=q=>(q.l.match(/\d+%/)||[''])[0];
  return`<div class="mwS"><button class="du-ctl mwSl" onclick="BP.more('s')"><span class="mwSt">${L('Szerviz','Service')}</span>${!b?`<small>${L('csak a bázison','only at base')}</small>`:l.length?l.map(q=>`<span class="mwSi" aria-label="${q.l}">${q.ic} ${pc(q)}</span>`).join(''):`<small>${L('minden rendben','all good')}</small>`}</button>${b&&l.length?`<button class="du-btn du-btn--secondary mwSf${S.cash>0?' ntf':''}" ${S.cash>0?'':'disabled'} onclick="BP.fixAll()"><span>${L('Mindent rendbe','Fix everything')}</span><b>${WSP.price(tot)}</b></button>`:''}</div>`},
 sheet(t,h){return`<section class="mwX" role="dialog" aria-label="${t}"><header><h2>${t}</h2><button class="du-btn du-btn--secondary du-btn--compact" onclick="BP.more()">${L('Bezárás','Close')}</button></header><div class="mwXb">${h}</div></section>`}
};
W.WSP=WSP;
if(W.addEventListener)W.addEventListener('resize',()=>{try{if(typeof tab!=='undefined'&&tab===1)WSP.fit()}catch(e){}});
try{if(W.document&&document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>WSP.fit())}catch(e){}
})(typeof window!=='undefined'?window:globalThis);
