/* DrillUp Core Quest – mélyföldi anomáliák (ANOM) és a szűrhető felfedezési napló (LOGB) a Tudás fülön.
   • Három, mélységhez kötött, egyszer felfedezhető jelenség (mentésenként; a pontos mélység a mentés magjából, S.geo.seed):
     [microbe] Mélységi bioszféra (1 500–12 000 m, felső kéreg) – tudományos; minta-jutalom és telemetria-bejegyzés.
     [crystal] Ringwoodit-zseb (410–660 km, átmeneti zóna) – tudományos; ásvány-jelzés, rövid hő-enyhülés és ritka ásvány a raktárba.
     [moon] LLSVP szeizmikus árnyék (2 000–2 890 km, alsó köpeny / D″) – tudományos (spekulatív geofizika); a telemetria rövid ideig torzul.
   • Felfedezés: fúrás közben, a sávon belül a mentés szerinti mélységet elérve; a jutalom a mélységgel nő; kis, nem blokkoló értesítő-pirula.
     Képkockánként csak néhány összehasonlítás (nincs gradiens/elmosás).
   • Állapot: S.gm.an = {id:{t,d,rw}} – a mentés része, így a Sandbox felfedezései sosem kerülnek a Normál mentésbe.
   • Napló: minden bejegyzés kategóriát kap – scientific (mélységi zónák, Kola SG-3, anomáliák, valós beszámolók), mythic (barlangok,
     a Pokol bejárata, irodalmi/legendás beszámolók), relic (filmes relikviák) – és könnyű szűrő-gombokkal szűrhető. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('deepanom');
const isO=o=>o&&typeof o==='object'&&!Array.isArray(o),num=(v,d)=>typeof v==='number'&&isFinite(v)?v:d;
const TX={
 bio:'Mélységi bioszféra',bioT:'Napfény nélkül élő extremofil mikrobakolóniák a kőzet repedéseiben: kemolitoautotróf, a kőzetek kémiai energiájából és a radioaktív bomlásból élő sejtek.',
 rw:'Ringwoodit-zseb',rwT:'Hidratált ringwoodit-kristályok: az átmeneti zóna ásványa vizet köt meg a kristályrácsában – a Föld mélyének egyik nagy víztározója.',
 llsvp:'LLSVP szeizmikus árnyék',llsvpT:'Hatalmas, rendkívül sűrű tartomány a köpeny–mag határ közelében, ahol a földrengéshullámok lelassulnak. Egyes (spekulatív) elméletek szerint egy ősi bolygó, a Theia maradványa.',
 found:'Mélyföldi felfedezés',reward:'Jutalom',sample:'Minta a laborba',relief:'Hő-enyhülés: a hidratált kristályok elnyelik a vágóél hőjét.',shadow:'{i:dish} Szeizmikus árnyék: a telemetria torzul.',
 log:'Felfedezési napló',all:'Mind',sci:'Tudományos',myth:'Anomáliák & Mítosz',rel:'Relikviák',empty:'Ebben a kategóriában még nincs bejegyzés.',more:'további bejegyzés',
 cSci:'tudományos',cMyth:'anomália / mítosz',cRel:'relikvia',zone:'Mélységi zóna',cave:'Barlang',story:'Beszámoló'};
const AN=[
 {id:'bio',ic:'{i:microbe}',cat:'scientific',d:[1500,12e3],rw:4e5},
 {id:'rw',ic:'{i:crystal}',cat:'scientific',d:[410e3,660e3],rw:3e7},
 {id:'llsvp',ic:'{i:moon}',cat:'scientific',d:[2e6,2890e3],rw:8e8}];
const h=(a,b)=>{if(W.GEO)return((GEO.hash(a,b)>>>0)%100000)/100000;const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)};
const ANOM={TX,AN,shadowT:0,pillT:0,
 seed(){try{return W.GEO?GEO.ens().seed:12345}catch(e){return 12345}},
 got(){try{const g=W.GM?GM.ens():(S.gm=isO(S.gm)?S.gm:{});if(!isO(g.an))g.an={};for(const k in g.an)if(!isO(g.an[k])||!AN.some(a=>a.id===k))delete g.an[k];return g.an}catch(e){return{}}},
 has(id){return!!ANOM.got()[id]},
 // a mentés szerinti felfedezési mélység a sávon belül (15–85%)
 depthOf(id){const i=AN.findIndex(a=>a.id===id),a=AN[i];if(!a)return NaN;return a.d[0]+(a.d[1]-a.d[0])*(.15+.7*h(ANOM.seed()^0x3d7,i+1))},
 inWindow(id,d){const a=AN.find(q=>q.id===id);return!!a&&d>=ANOM.depthOf(id)&&d<=a.d[1]},
 reward(a,d){return Math.round(a.rw*(1+d/5e4)/1000)*1000},
 // fúrás közben hívódik; visszaadja az újonnan felfedezett azonosítót (vagy null)
 check(d,drill){if(!drill||!(d>0))return null;for(const a of AN){if(ANOM.has(a.id)||!ANOM.inWindow(a.id,d))continue;return ANOM.find(a.id,d)}return null},
 find(id,d){const a=AN.find(q=>q.id===id);if(!a||ANOM.has(id))return null;d=num(d,ANOM.depthOf(id));const rw=ANOM.reward(a,d);ANOM.got()[id]={t:Date.now(),d:Math.round(d),rw};
  try{S.cash+=rw}catch(e){}
  try{if(id==='rw'){const g=W.GM?GM.ens():{};g.ct=Math.max(W.GM?GM.tempC(d):0,num(g.ct,20)-150);g.ht=Math.max(30,num(g.ht,35)-10);if(W.DEP&&DEP.add)DEP.add('Ringwoodit',50);else S.cg['Ringwoodit']=(S.cg['Ringwoodit']||0)+50;msg('{i:temp} '+TX.relief,1)}
   if(id==='bio')msg('{i:micro} '+TX.sample,1);
   if(id==='llsvp'){ANOM.shadowT=12;msg(TX.shadow,1)}}catch(e){}
  try{msg(a.ic+' '+TX.found+': '+TX[id]+' ('+Math.round(d).toLocaleString(typeof I18N!=='undefined'?I18N.loc:'hu-HU')+' m). '+TX.reward+': +'+ft(rw)+'.',1)}catch(e){}
  try{if(W.CUT)CUT.play('anom',{t:({bio:'fun',rw:'cry'})[id]||'ali',ic:a.ic,n:TX[id],txt:TX.found+': '+TX[id]+' ('+Math.round(d).toLocaleString(typeof I18N!=='undefined'?I18N.loc:'hu-HU')+' m).',dep:d})}catch(e){}
  try{if(typeof ding==='function')ding()}catch(e){}
  ANOM.pill(a,rw);const hk=W.HK&&W.HK['anom.find'];if(hk)for(const f of hk.slice()){try{f(a)}catch(x){}}return id},
 // kis, nem blokkoló értesítő (lapos színek, nincs elmosás)
 pill(a,rw){ANOM.pillT=4.5;try{if(typeof document==='undefined'||typeof document.getElementById!=='function'||!document.body)return;let p=document.getElementById('anPill');
  if(!p){p=document.createElement('div');p.id='anPill';p.setAttribute('role','status');p.addEventListener&&p.addEventListener('pointerdown',()=>{p.className=''});document.body.appendChild(p)}
  p.textContent=a.ic+' '+TX[a.id]+' · +'+ft(rw);p.className='on'}catch(e){}},
 tick(dt){if(ANOM.shadowT>0)ANOM.shadowT=Math.max(0,ANOM.shadowT-dt);if(ANOM.pillT>0){ANOM.pillT-=dt;if(ANOM.pillT<=0){try{const p=document.getElementById('anPill');if(p)p.className=''}catch(e){}}}},
 shadow(){return ANOM.shadowT>0},
 live(real){if(typeof S==='undefined'||!S||(W.GM&&GM.paused()))return;ANOM.tick(Math.min(num(real,0),1));ANOM.check(S.depth,S.st!=='idle'&&S.mode==='drill')}
};
// ---------- felfedezési napló ----------
const CAT={scientific:TX.cSci,mythic:TX.cMyth,relic:TX.cRel},FL=[['all',TX.all],['scientific',TX.sci],['mythic',TX.myth],['relic',TX.rel]];
const LOGB={f:'all',CAT,FL,max:60,
 // v6.15 C: minden bejegyzés kap egy kulcsot (k: az olvasókártyához), fajtát (kind: szín, gyűrű), teljes szöveget (x) és ha ismert, felfedezési időt (tm)
 entries(){const out=[];
  try{const g=W.GM?GM.ens():null;if(g&&W.GM)for(const m of GM.MILES)if(g.ms[m.id])out.push({k:'ms:'+m.id,kind:'zone',cat:'scientific',ic:m.id==='kola'?'{i:oil}':'{i:globe}',t:m.n,sub:TX.zone,d:m.d,x:m.id==='kola'?GM.TX.kolaT:null})}catch(e){}
  try{const an=ANOM.got();for(const a of AN)if(an[a.id])out.push({k:'an:'+a.id,kind:'sci',cat:a.cat,ic:a.ic,t:TX[a.id],sub:TX.found,x:TX[a.id+'T'],d:an[a.id].d,tm:an[a.id].t})}catch(e){}
  try{if(W.STO)for(const e of STO.DB)if(STO.has(e.id))out.push({k:'st:'+e.id,kind:e.k==='{i:book}'?'myth':'sci',cat:e.k==='{i:book}'?'mythic':'scientific',ic:e.k,t:e.t,sub:TX.story+' · '+e.y,d:e.d,x:e.s||null})}catch(e){}
  try{if(W.CAV){const F=CAV.found();for(const id in F){const tk=id==='hell'?'hell':id.split('_')[0],t=CAV.T[tk];if(t)out.push({k:'cv:'+id,kind:'cave',cat:'mythic',ic:t.ic,t:t.n,sub:TX.cave,d:LOGB.caveD(id),x:t.t||null})}}}catch(e){}
  try{if(W.REL)for(const r of REL.list)if(REL.has(r.id)){const tm=REL.got()[r.id];out.push({k:'rl:'+r.id,kind:'relic',cat:'relic',ic:'{i:film}',t:r.n,sub:r.film,d:null,x:r.t||null,tm:typeof tm==='number'&&tm>1?tm:null})}}catch(e){}
  return out.sort((a,b)=>(a.d==null?1e12:a.d)-(b.d==null?1e12:b.d))},
 // a barlang mélysége az azonosítóból (típus_oszlop_sáv_rés): a helyek determinisztikusak; ismeretlen -> null
 caveD(id){try{if(id==='hell')return 6660;const p=String(id).split('_'),i=+p[1],j=+p[2];if(p.length<4||!Number.isFinite(i)||!Number.isFinite(j))return null;
  const c=CAV.cell(i,j).find(q=>q.id===id);return c&&Number.isFinite(c.d)?Math.round(c.d):null}catch(e){return null}},
 get(k){return LOGB.entries().find(e=>e.k===k)||null},
 filter(c){const e=LOGB.entries();return!c||c==='all'?e:e.filter(x=>x.cat===c)},
 count(){const e=LOGB.entries(),n={all:e.length,scientific:0,mythic:0,relic:0};for(const x of e)n[x.cat]++;return n},
 setF(c){LOGB.f=FL.some(x=>x[0]===c)?c:'all';try{if(typeof view==='function')view()}catch(e){}},
 html(){try{const n=LOGB.count(),L=LOGB.filter(LOGB.f),sh=L.slice(0,LOGB.max);
  let o=`<div class="card lgB"><b>{i:book} ${TX.log}</b> <span class="mu">(${n.all})</span>`+(W.KNC?KNC.head():'')+`<div class="lgF" role="tablist">`+FL.map(([k,l])=>`<button class="du-btn du-btn--tab lgP${LOGB.f===k?' on':''}" role="tab" aria-selected="${LOGB.f===k}" onclick="LOGB.setF('${k}')"><span>${l}</span> <i>${n[k]}</i></button>`).join('')+'</div>';
  if(!sh.length)o+=`<div class="mu">${TX.empty}</div>`;
  // v6.15 C: a bejegyzés gomb (érintéssel, egérrel, billentyűzettel nyitja az olvasókártyát – js/kncard.js); a színe a fajtából
  for(const e of sh){const kd=W.KNOW&&KNOW.KINDS[e.kind],col=kd?kd.c:'#f0a030';
   o+=`<button type="button" class="du-tile lgE lg-${e.cat} kn-${e.kind||'x'}" data-k="${e.k}" style="--c:${col}"><span class="lgI">${e.ic}</span><span class="lgT"><b>${e.t}</b><span class="mu"><span class="lgC">${kd?kd.n:CAT[e.cat]}</span>${e.d!=null?' · '+Math.round(e.d).toLocaleString(typeof I18N!=='undefined'?I18N.loc:'hu-HU')+' m':''}</span>${e.x?`<span class="mu lgX">${e.x}</span>`:''}</span><span class="lgA" aria-hidden="true">›</span></button>`}
  if(L.length>sh.length)o+=`<div class="mu">+${L.length-sh.length} ${TX.more}</div>`;
  return o+'</div>'}catch(e){return''}}};
W.ANOM=ANOM;W.LOGB=LOGB;
// stílus: lapos színek, nincs backdrop-filter, nincs animált gradiens; a „kevesebb mozgás” beállításnál nincs áttűnés
try{if(typeof document!=='undefined'&&document.createElement&&(document.head||document.body)){const st=document.createElement('style');st.id='anomCss';
 st.textContent=`#anPill{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 92px);transform:translate(-50%,-6px);z-index:58;max-width:min(88vw,360px);padding:6px 12px;border-radius:14px;background:#10262b;color:#bff3ff;border:1px solid #3fb7c9;font:700 12px var(--hd-font);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;box-shadow:0 2px 6px rgba(0,0,0,.5)}
#anPill.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
.lgF{display:flex;flex-wrap:wrap;gap:5px;margin:7px 0 6px}.lgP{flex:1 1 auto;min-width:0;border:1px solid #4a3a2a;background:#1d1611;color:#d8c9b2;border-radius:12px;padding:5px 8px;font:700 11px var(--hd-font);white-space:nowrap}
.lgP i{font-style:normal;opacity:.7;font-variant-numeric:tabular-nums}.lgP.on{background:#f0a030;color:#1b1208;border-color:#f0a030}
.lgE{display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-top:1px solid #3a2c20}.lgI{font-size:18px;line-height:1.2;width:22px;text-align:center}
.lgC{font-variant:small-caps;letter-spacing:.03em}.lg-scientific .lgC{color:#7fd8ff}.lg-mythic .lgC{color:#e0a0ff}.lg-relic .lgC{color:#f0c060}
@media(prefers-reduced-motion:reduce){#anPill{transition:none}}`;(document.head||document.body).appendChild(typeof LAYER==='function'?LAYER(st):st)}}catch(e){}
if(W.on)on('sim',real=>{try{ANOM.live(real)}catch(e){try{DBG.err='deepanom: '+(e.message||e)}catch(_){}}});
})(typeof window!=='undefined'?window:globalThis);
