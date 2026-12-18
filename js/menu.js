/* Drill Up – Beállítások-menü: csoportosított, görgethető lista kapcsolókkal.
   A meglévő setBody() tartalmát (minden vezérlő, minden onchange) alakítja át: a vezérlők maradnak, csak a megjelenés és a csoportosítás új.
   Hiba esetén a régi menü jelenik meg. A lista saját görgetősávban van (a menü háttere nem görög), a „Vissza” gomb fent rögzített. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('menu');
const L=(hu,en)=>{try{return I18N.lang==='en'?en:hu}catch(e){return hu}};
/* v5.93: fülek (bal oldali sáv laptopon, vízszintes görgethető sor telefonon) – egyszerre egy csoport látszik */
const GROUPS=[
 ['{i:speaker}','Hang és rezgés','Sound & vibration',['vol','mus','amb','hap']],
 ['{i:pad}','Játékmenet','Gameplay',['sc','auto','abk','alp','tnl','sbx']],
 ['{i:hammer}','Gép és irányítás','Machine & controls',['snap','arc','grid','gridv','erect','ccam','uiz']],
 ['{i:display}','Kijelző és grafika','Display & graphics',['thm','q','fps','calm','rl','fcl','fs','fpsb','gfx']],
 ['{i:globe}','Nyelv / Language','Language / Nyelv',['lang']],
 ['{i:disk}','Adatok és hibakeresés','Data & debugging',['save','DIAG','dbg']]];
const keyOf=h=>{if(/I18N\.set/.test(h))return'lang';if(/SBX\.enter/.test(h))return'sbx';if(/CALM\.set/.test(h))return'calm';if(/THEME\.set/.test(h))return'thm';if(/GFX\.set|data-gfx|data-gmem/.test(h))return'gfx';if(/MOB\.set\('uiz'/.test(h))return'uiz';if(/MOB\.set\('fps'/.test(h))return'fps';
 if(/DIAG\.show|DLOG\.|TUT\.|ERRLOG\./.test(h))return'DIAG';if(/expSave|impSave/.test(h))return'save';if(/FS\.set/.test(h))return'fs';const m=/S\.set\.(\w+)/.exec(h);return m?m[1]:'?'};
/* a setBody() nyers HTML-je elemekre bontva: kártyahatár, beágyazott „margin-top” sorok és a mentés-gombsor is külön elem */
const split=raw=>{let b=raw.replace(/^\s*<div class="card"[^>]*>/,'').replace(/<button class="du-btn du-btn--primary mb pri" onclick="showMM\(\)">[^<]*<\/button>\s*$/,'').replace(/<\/div>\s*$/,'');
 b=b.replace(/<\/div>\s*<div class="card"[^>]*>/g,'<br><br>').replace(/<div style="margin-top:1\dpx">([\s\S]*?<\/select>)<\/div>/g,'<br><br>$1<br><br>').replace(/<div class="row" style="margin-top:12px">/,'<br><br><div class="row">');
 return b.split(/<br><br>/).map(x=>x.trim()).filter(Boolean)};
const conv=h=>{h=h.trim();let m;
 if(m=/^<label>\s*<input type="checkbox"([^>]*)>\s*([\s\S]*?)<\/label>$/.exec(h)){const t=m[2].trim(),i=t.search(/\s/),ic=/^[^\wÁ-ű]/.test(t)&&i>0?t.slice(0,i):'',tx=ic?t.slice(i).trim():t,k=/^(.*?)(?:[:–(]|$)/.exec(tx),t0=(k&&k[1]||tx).trim(),r0=tx.slice(t0.length).replace(/^[:–\s]+/,''),/* v6.02: „Cím (rövidítés): leírás” -> a zárójeles rész a címhez tartozik */pq=/^(\([^)]*\))[:–\s]+(\S[\s\S]*)$/.exec(r0),title=pq?t0+' '+pq[1]:t0,rest=pq?pq[2]:r0;
  return`<label class="mrw"><span class="mtx">${ic?'<em>'+ic+'</em>':''}<b>${title}</b>${rest?'<small>'+rest.replace(/^\(|\)$/g,'')+'</small>':''}</span><input type="checkbox"${m[1]}><i class="msw"></i></label>`}
 if(m=/^([\s\S]*?)(<select[\s\S]*<\/select>)$/.exec(h))return`<div class="mrw sel"><span class="mtx"><b>${m[1].trim()}</b></span>${m[2]}</div>`;
 if(m=/^([\s\S]*?)(<input type="range"[^>]*>)$/.exec(h))return`<div class="mrw col"><span class="mtx"><b>${m[1].trim()}</b></span>${m[2]}</div>`;
 return`<div class="mrw col">${h}</div>`};
const MNU={
 cur:0,
 // fülváltás újrarajzolás nélkül (a vezérlők állapota megmarad)
 tab(i){MNU.cur=i|0;try{const r=document.querySelector('.mset');if(!r)return;r.querySelectorAll('[data-t]').forEach(b=>{const on=+b.getAttribute('data-t')===MNU.cur;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false')});
  r.querySelectorAll('.msec[data-p]').forEach(p=>p.classList.toggle('on',+p.getAttribute('data-p')===MNU.cur));const sc=r.querySelector('.msc');if(sc)sc.scrollTop=0}catch(e){}},
 set(raw){try{
  const items=split(raw),by={};for(const h of items){const k=keyOf(h);(by[k]=by[k]||[]).push(h)}
  const used=new Set(),tabs=[],secs=[];
  const add=(ic,ti,g)=>{const i=tabs.length;tabs.push(`<button type="button" class="du-btn du-btn--tab" role="tab" data-t="${i}" onclick="MNU.tab(${i})"><span>${ic}</span><b>${ti}</b></button>`);secs.push(`<section class="msec" data-p="${i}" role="tabpanel"><h4><span>${ic}</span>${ti}</h4>${g}</section>`)};
  for(const[ic,hu,en,keys]of GROUPS){let g='';for(const k of keys)for(const h of by[k]||[]){if(used.has(h))continue;used.add(h);g+=conv(h)}if(g)add(ic,L(hu,en),g)}
  const rest=items.filter(h=>!used.has(h));if(rest.length)add('⋯',L('Egyéb','Other'),rest.map(conv).join(''));
  if(MNU.cur>=tabs.length)MNU.cur=0;const c=MNU.cur;
  const T=tabs.map((t,i)=>i===c?t.replace('role="tab"','role="tab" class="on" aria-selected="true"'):t).join(''),P=secs.map((t,i)=>i===c?t.replace('class="msec"','class="msec on"'):t).join('');
  return`<div class="mset v2"><div class="mhd"><button class="du-btn du-btn--secondary mbk" onclick="showMM()" aria-label="${L('Vissza','Back')}">{i:left}</button><b>${L('Beállítások','Settings')}</b><small>v${typeof VER!=='undefined'?VER:''}</small></div>`+
   `<div class="mbd"><nav class="mtabs" role="tablist">${T}</nav><div class="msc">${P}<div class="mfoot">Drill Up</div></div></div></div>`}catch(e){return raw}}};
W.MNU=MNU;
})(typeof window!=='undefined'?window:globalThis);
