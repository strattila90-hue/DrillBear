/* DrillBear™ – v8.25: a Műhely Gépészet füle. Felül a teljes gép vagy a kiválasztott alkatrész, alatta a hét kis kép; a részletek és a szerviz felugró lapon.
   Csak HTML-t ad a BP (js/blueprint.js) adataiból, nem fut képkockánként. Adatok: data/wsparts.js, stílus: ui/screens/wsparts.css. Terv: docs/TERV_muhely3.md. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('wsparts');
const D=W.WSPART,L=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?en:hu}catch(e){return hu}},ic=n=>W.ICN?ICN(n):'',cl=(v,a,b)=>v<a?a:v>b?b:v;
const BACK='M15 4l-8 8 8 8',FWD='M9 4l8 8-8 8';let x0=null;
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
 // vásárlás előtt: innen tudja a következő kirajzolás, miből mivé alakul az alkatrész
 mark(k,lv){WSP.up={k,lv,t:Date.now()}},
 fx(k,i){const u=WSP.up;if(!u||u.k!==k||u.lv===i)return'';const a=Date.now()-u.t;if(a>D.FX_MS||(W.NAT&&NAT.reduced&&NAT.reduced())){WSP.up=null;return''}
  const d=v=>`animation-delay:${(v-a/1e3).toFixed(2)}s`;
  return WSP.img(k,u.lv,'wpold').replace('style="',`style="${d(0)};`)+`<i class="wpfl" style="${d(0)}"></i>`+D.SPARK.map(q=>`<i class="wpsk" style="left:${q[0]}%;top:${q[1]}%;--x:${q[2]}px;--y:${q[3]}px;${d(q[4])}"></i>`).join('')},
 // gomb: felirat és ár; g: fő gomb, amely most megnyomható
 btn(on,fn,lab,price,sec){return`<button class="du-btn du-btn--${sec?'secondary':'primary'} mwB${on&&!sec?' ntf':''}" ${on?'':'disabled'} onclick="${fn}"><span>${lab}</span>${price!=null?`<b>${WSP.price(price)}</b>`:''}</button>`},
 head(t,sub,act,back){return`<header class="mwH">${back?`<button class="du-ctl mwL mwBk" onclick="BP.whole()" aria-label="${L('Teljes gép','Whole machine')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 5l-7 7 7 7"/></svg></button>`:''}<div><h2>${t}</h2><p>${sub}</p></div>${act||''}</header>`},
 link(lab,fn){return`<button class="du-ctl mwL" onclick="${fn}">${lab}</button>`},
 rows(a){return`<dl class="mwD">${a.map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}${r[2]&&r[2]!==r[1]?` <em>{i:arr} ${r[2]}</em>`:''}</dd></div>`).join('')}</dl>`},
 /* mi kell a következő szinthez: pénz és alapanyag (js/upmat.js row); a hiányt szöveg mondja ki */
 needs(q){if(q.price==null||!q.act)return'';const m=q.mt,mo=S.cash>=q.price,li=(ok,a,s,b)=>`<li class="${ok?'hv':'mi'}">${ok?ic('check'):'<i></i>'}<span>${a}${s?`<small>${s}</small>`:''}</span>${b?`<b>${b}</b>`:''}</li>`;
  return`<ul class="mwN">${li(mo,L('Pénz','Money'),mo?'':L('még {0} kell','{0} more needed').replace('{0}',WSP.price(q.price-S.cash)),WSP.price(q.price))}${!m?'':m.old?`<li class="hv">${ic('check')}<span><small>${UMT.OLD}</small></span></li>`:m.ok||!W.OREFU?li(m.ok,m.n,m.ok?'':`<i>${m.lay}</i>, <i>${m.at}</i>`,m.q):`<li class="mi"><i></i><span><i>${m.n}</i> <b>${m.q}</b><small><i>${m.lay}</i>, <i>${m.at}</i></small></span>${OREFU.btn(q.k,q.i+1)}</li>`}</ul>`},
 // a hét kis kép: szint, zöld lámpa, ha most fejleszthető, borostyán, ha javítani kell
 thumbs(Q){return`<nav class="mwK" aria-label="${L('Alkatrészek','Parts')}">${Q.map(q=>`<button class="du-ctl mwKi${!BP.all&&BP.sel===q.k?' sel':''}${q.can?' ntf ok':WSP.bad(q.k,q.cp)?' wr':''}" onclick="BP.pick('${q.k}')" aria-label="${q.n}, ${q.i+1}/${q.mx+1}">${WSP.icon(q.k,q.i)}<em>${q.i+1}</em></button>`).join('')}</nav>`},
 hero(q){const ar=(d,p,l)=>`<button class="du-ctl mwA ${d<0?'l':'r'}" onclick="BP.step(${d})" aria-label="${l}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg></button>`;
  return`<section class="mwP bpd">${WSP.head(q.n,`<span>${q.type.replace(/ <i class="bpmat[^]*$/,'')}</span>, <span>${q.lvl}</span>`,WSP.link(L('Részletek','Details'),'BP.more()'),1)}`+
   `<div class="mwV" onpointerdown="WSP.grab(event)" onpointerup="WSP.drop(event)" onpointercancel="WSP.drop()"><div class="wpa">${WSP.img(q.k,q.i,'wpcur')}${WSP.fx(q.k,q.i)}</div>${ar(-1,BACK,L('Előző alkatrész','Previous part'))}${ar(1,FWD,L('Következő alkatrész','Next part'))}</div>`+
   `<div class="mwR">${WSP.rows(q.rows)}${WSP.needs(q)}${q.act?WSP.btn(q.act.on,q.act.fn,q.act.lab,q.act.price):`<p class="mwM">${L('Maximális szint','Maximum level')}</p>`}${q.act?q.why:''}</div></section>`},
 // húzás a képen: lapozás
 grab(e){x0=e.clientX},drop(e){const d=e&&x0!=null?e.clientX-x0:0;x0=null;if(Math.abs(d)>D.SWIPE_PX)BP.step(d<0?1:-1)},
 whole(pic,tot,can,svc){return`<section class="mwP mwG">${WSP.head(L('A teljes gép','The whole machine'),`<span>${L('Fejlettség','Progress')} ${tot}%.</span> <span>${L('Koppints egy alkatrészre.','Tap a part.')}</span>`)}<div class="mwC">${W.WBAY&&WBAY.live()?WBAYR.html():pic}</div>`+
  `<div class="mwR">${W.WLK?`<button class="du-btn du-btn--secondary mwB" onclick="WLK.open()"><span>${L('Körbejárás 3D-ben','Walk around in 3D')}</span></button>`:''}${svc}${can?`<p class="mwO">${L('Zöld lámpa: most fejleszthető.','Green lamp: can be upgraded now.')}</p>`:''}${W.TST?TST.btn():''}</div></section>`},
 // a szerviz sora: állapotok (koppintásra a tételek lapja) és egyetlen gomb
 svc(l,b,tot){const pc=q=>(q.l.match(/\d+%/)||[''])[0];
  return`<div class="mwS"><button class="du-ctl mwSl" onclick="BP.more('s')"><span class="mwSt">${L('Szerviz','Service')}</span>${!b?`<small>${L('csak a bázison','only at base')}</small>`:l.length?l.map(q=>`<span class="mwSi" aria-label="${q.l}">${q.ic} ${pc(q)}</span>`).join(''):`<small>${L('minden rendben','all good')}</small>`}</button>${b&&l.length?`<button class="du-btn du-btn--secondary mwSf${S.cash>0?' ntf':''}" ${S.cash>0?'':'disabled'} onclick="BP.fixAll()"><span>${L('Mindent rendbe','Fix everything')}</span><b>${WSP.price(tot)}</b></button>`:''}</div>`},
 sheet(t,h){return`<section class="mwX" role="dialog" aria-label="${t}"><header><h2>${t}</h2><button class="du-btn du-btn--secondary du-btn--compact" onclick="BP.more()">${L('Bezárás','Close')}</button></header><div class="mwXb">${h}</div></section>`}
};
W.WSP=WSP;
})(typeof window!=='undefined'?window:globalThis);
