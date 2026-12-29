/* DrillBear™ – v7.83: a Műhely Gépészet füle – felül a kiválasztott alkatrész nagyban (vagy a teljes gép műszaki rajza), alatta nyolc kártya saját rajzzal.
   Csak HTML-t ad a BP (js/blueprint.js) adataiból, nem fut képkockánként. Adatok: data/wsparts.js, stílus: ui/screens/wsparts.css. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('wsparts');
const D=W.WSPART,L=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?en:hu}catch(e){return hu}},ic=n=>W.ICN?ICN(n):'',cl=(v,a,b)=>v<a?a:v>b?b:v;
const WSP={up:null,
 src(k,i){return D.DIR+k+(cl(i|0,0,D.LV[k]-1)+1)+D.EXT},
 // a rajz mérete a szinttel nő (SC0 … 1)
 sc(k,i){const m=Math.max(1,D.LV[k]-1);return D.SC0+(1-D.SC0)*cl(i,0,m)/m},
 img(k,i,c){return`<img class="${c||''}" src="${WSP.src(k,i)}" alt="" decoding="sync" draggable="false" style="--s:${WSP.sc(k,i).toFixed(3)}">`},
 price(v,t){return v>=(t?D.TILE_FT:D.SHORT_FT)&&W.GL&&GL.fm?GL.fm(v):ft(v)},
 /* v8.24: az összeg nagy, stencilezett ipari számmal: a szám nagyban, az egység kisebben. --n: a szélesség em-ben, ebből számol a stílus akkora betűt, amekkora kitölti a gombot.
    A felosztás a lefordított szövegen történik (más nyelven elöl áll a pénznem, és rövidebb a szöveg) */
 amt(s,c){let t=String(s);try{if(W.I18N&&I18N.tr)t=I18N.tr(t)}catch(e){}const m=/^(\D*)(\d[\d\s.,\u00a0\u202f]*)(.*)$/.exec(t);if(!m)return`<b class="amt ${c||''}" style="--n:${(t.length*(t==='MAX'?D.AMT.C:D.AMT.W)).toFixed(2)}"><i>${t}</i></b>`;
  const a=m[1].trim(),n=m[2].trim(),u=m[3].trim();if(n==='0')c='nt';/* nincs mit fizetni: semleges szín */const g=n.replace(/\d/g,'').length,w=(n.length-g)*D.AMT.N+g*D.AMT.S+(a.length+u.length)*D.AMT.U+(u?D.AMT.G:0);
  return`<b class="amt ${c||''}" style="--n:${w.toFixed(2)}">${a?`<u>${a}</u>`:''}<i>${n}</i>${u?`<u>${u}</u>`:''}</b>`},
 // a Műhely többi fülén a „Felirat – 45 000 Ft” gombok összege is ugyanilyen
 big(h){return h.replace(/(<button\b[^>]*>)([^<]*?) – ((?:\d[\d\s.,\u00a0\u202f]*(?:Mrd |M )?Ft|\$[\d\s.,\u00a0\u202f]+))<\/button>/g,(m,b,l,p)=>`${b}<span class="amw"><span>${l}</span>${WSP.amt(p)}</span></button>`)},
 pips(i,mx){let o='';for(let n=0;n<=mx;n++)o+=`<s${n<=i?' class="on"':''}></s>`;return`<i class="wpp">${o}</i>`},
 bad(k,p){return p!=null&&(k==='l'?p>=D.WARN.l:D.WARN[k]!=null&&p<D.WARN[k])},
 // vásárlás előtt: innen tudja a következő kirajzolás, miből mivé alakul az alkatrész
 mark(k,lv){WSP.up={k,lv,t:Date.now()}},
 fx(k,i){const u=WSP.up;if(!u||u.k!==k||u.lv===i)return'';const a=Date.now()-u.t;if(a>D.FX_MS||(W.NAT&&NAT.reduced&&NAT.reduced())){WSP.up=null;return''}
  const d=v=>`animation-delay:${(v-a/1e3).toFixed(2)}s`;
  return WSP.img(k,u.lv,'wpold').replace('style="',`style="${d(0)};`)+`<i class="wpfl" style="${d(0)}"></i>`+D.SPARK.map(q=>`<i class="wpsk" style="left:${q[0]}%;top:${q[1]}%;--x:${q[2]}px;--y:${q[3]}px;${d(q[4])}"></i>`).join('')},
 tile(q,n){const ok=q.can,mx=q.i>=q.mx,pc=q.price>0?cl(Math.min(S.cash/q.price,q.mt?q.mt.p:1)*100,0,100):0,/* v8.19: pénz és alapanyag közül a rosszabbul álló */sl=W.WSCARDS&&WSCARDS.ST[q.k]?WSCARDS.ST[q.k][L(0,1)]:'',w=WSP.bad(q.k,q.cp);
  return`<button class="du-tile wpc${q.sel?' sel':''}${ok?' ntf ok':''}" style="--c:${q.c}" onclick="BP.pick('${q.k}')" aria-label="${n}. ${q.n} – ${q.i+1}/${q.mx+1}${q.val?' – '+q.val:''}">`+
   `<b class="wpt"><i>${n}.</i> <span class="wplg">${q.n}</span><span class="wpsh">${q.s}</span></b>${WSP.img(q.k,q.i)}`+
   (q.cp!=null?`<small class="wpst${w?' bad':''}">${q.cp}%<i> ${sl}</i></small>`:'')+
   `<span class="wppr">${mx?WSP.amt('MAX','nt'):q.price==null?'–':WSP.amt(q.price?WSP.price(q.price,1):L('Felszerel','Fit'))}${ok||mx||!q.price?'':`<u><u style="width:${pc.toFixed(0)}%"></u></u>`}</span>`+
   `<span class="wpft"><em>${q.i+1}/${q.mx+1}</em>${WSP.pips(q.i,q.mx)}</span></button>`},
 // v8.19: mi kell a következő szinthez – pénz és alapanyag, pipával vagy kereszttel; a hiányzó anyagnál csík és a lelőhelye (js/upmat.js row)
 needs(q){const m=q.mt;if(!m)return'';const li=(ok,a,b,c,k)=>`<li class="${ok?'ok':'no'}${k||''}">${ic(ok?'check':'close')}<span>${a}</span><b>${b}</b>${c||''}</li>`;
  return`<ul class="wpnd">${li(S.cash>=q.price,L('Pénz','Money'),WSP.price(q.price),'',' mo')}${m.old?`<li class="ok">${ic('check')}<span>${UMT.OLD}</span></li>`:li(m.ok,m.n,m.q,m.ok?'':`<u><u style="width:${(m.p*100).toFixed(0)}%"></u></u><small><i>${m.lay}</i>, <i class="at">${m.at}</i></small>`)}</ul>`},
 hero(q,n,dx){const nx=q.i<q.mx&&q.next;
  const row=r=>`<div><dt>${r[0]}</dt><dd>${r[1]}${r[2]&&r[2]!==r[1]?` <em>{i:arr} ${r[2]}</em>`:''}</dd></div>`;
  return`<section class="wph bpd${dx?' dx':''}" style="--c:${q.c}"><h3 class="wpt"><i>${n}.</i> <span>${q.n}</span></h3><span class="wplv">${q.lvl}</span>`+
   `<div class="wpa">${WSP.img(q.k,q.i,'wpcur')}${WSP.fx(q.k,q.i)}</div>`+
   `<div class="wpr">${dx?`<div class="wpdt">${q.det}</div>`:`<div class="wpty">${q.type}</div><dl>${q.rows.map(row).join('')}</dl>${WSP.pips(q.i,q.mx)}`}${WSP.needs(q)}${q.why}${q.btn}</div>`+
   `<div class="wpx">${nx?`<span class="wpnx" aria-hidden="true">{i:arr}${WSP.img(q.k,q.i+1)}</span>`:''}<button class="du-btn du-btn--compact" aria-expanded="${!!dx}" onclick="BP.more()">${dx?L('Vissza','Back'):L('Részletek','Details')}</button></div>${W.TST?TST.btn():''}</section>`},
 // a nyolcadik kártya: a teljes gép (a kis vásznat a js/bpdraw.js festi)
 whole(tot,sel){return`<button class="du-tile wpc wpal${sel?' sel':''}" style="--c:#e0a34a" onclick="BP.whole()" aria-label="${L('Teljes gép','Whole machine')} – ${tot}%"><b class="wpt"><span class="wplg">${L('Teljes gép','Whole machine')}</span><span class="wpsh">${L('Teljes gép','Machine')}</span></b><canvas id="bpdM" aria-hidden="true"></canvas><span class="wpft"><em>${tot}%</em><i class="wpp"><s class="on" style="flex:${Math.max(1,tot)}"></s><s style="flex:${Math.max(1,100-tot)}"></s></i></span></button>`}
};
W.WSP=WSP;
})(typeof window!=='undefined'?window:globalThis);
