/* Drill Up – Depó-felület: átfolyó „tartályok” (gép -> depó) és anyagsorok.
   A gép raktára csúszkaszerűen ürül, miközben a depó tartálya megtelik; a csövek csak akkor mozognak, amikor tényleg folyik az anyag.
   Csak megjelenítés: a depó logikáját (DEP) nem változtatja; ha hibázik, a Depó fül a régi módon is használható. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('depotui');
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const hue=n=>{let h=0;for(let i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))%360;return h};
const col=n=>'hsl('+hue(n)+',55%,52%)';
const DUI={sig:'',last:{},
 // a gép rakományának anyagai érték szerint rendezve (a kirakodás is így halad)
 names(){try{return Object.keys(S.cg).filter(n=>S.cg[n]>1e-6).sort((a,b)=>{const pa=DEP.bp(a),pb=DEP.bp(b);return(pb||0)-(pa||0)||S.cg[b]-S.cg[a]}).slice(0,7)}catch(e){return[]}},
 fr(){const c=DEP.used()/Math.max(1,cap()),s=DEP.stock()/Math.max(1,DEP.val('s')),T=DEP.trainPhase();return{m:cl(c,0,1),d:cl(s,0,1),t:T.away?(T.loaded?1-T.f*.0:0):0,tl:T.loaded,away:T.away,tf:T.f}},
 // a dioráma mini-modellje ikonnak; ha nincs, a vonalas ikon
 pic(k,ic){return k==='m'&&W.DRIG&&DRIG.ico()||(W.HDEP&&HDEP.ico&&HDEP.ico(k,DEP.lvl('m')))||ic},
 // a Mozdony gomb felirata: úton a hátralévő idő, különben a szint
 train(){const T=DEP.trainPhase();return T.away?(T.loaded?'úton':'üresen vissza')+' · '+Math.max(0,Math.ceil((S.tw.t1-Date.now())/1e3))+' mp':DX.lvT('m')},
 // a felső „átfolyó” sor: gép -> depó; a gombok a tartályok (a gép gombja a Raktár lapra visz)
 tanks(){if(!W.DX)return'';const f=DUI.fr();
  return`<div class="dtx" id="dtx">${DX.btn('','tab=2;view()','dtM',f.m,DUI.pic('m','{i:box}'),'Gép','dtMt',fk(DEP.used())+' / '+fk(cap()))}<div class="dpipe${DEP.job?' on':''}" id="dtP1"><u></u><u></u><u></u></div>${DX.btn('s',"DX.open('s')",'dtD',f.d,DUI.pic('d','{i:crane}'),'Depó kapacitás','dtDt',fk(DEP.stock())+' / '+fk(DEP.val('s')))}</div>`},
 // a gép rakományának anyagsorai (fogynak, ahogy a kirakodás halad)
 rows(){const L=DUI.names();DUI.sig=L.join('|');if(!L.length)return'<div class="mu">A gép üres.</div>';const mx=Math.max(...L.map(n=>S.cg[n]));
  return'<div class="mrs">'+L.map(n=>`<div class="mrow" data-n="${n}"><span class="mn"><i style="background:${col(n)}"></i>${n}</span><div class="mbar"><b style="width:${(S.cg[n]/mx*100).toFixed(1)}%;background:${col(n)}"></b></div><span class="mk">${fk(S.cg[n])}</span></div>`).join('')+'</div>'},
 // minden képkockán: csak a méretek és a számok (olcsó); ha az anyagok halmaza változik, újrarajzoltatja a fület
 update(){try{
  const tb=typeof tab!=='undefined'?tab:-1;if(tb!==3&&tb!==2)return;const f=DUI.fr(),q=id=>document.getElementById(id);
  const set=(id,pct)=>{const e=q(id);if(!e)return;const v=(pct*100).toFixed(1);if(DUI.last[id]!==v&&(Date.now()-(DUI.lt&&DUI.lt['h'+id]||0)>120)){DUI.lt=DUI.lt||{};DUI.lt['h'+id]=Date.now();DUI.last[id]=v;e.style.height=v+'%'}};
  const now=Date.now(),slow={dtUse:1,dtMt:1,dtDt:1,dpAct:1};DUI.lt=DUI.lt||{};const txt=(id,t)=>{const e=q(id);if(e&&DUI.last[id]!==t){if(slow[id]&&now-(DUI.lt[id]||0)<300)return;DUI.lt[id]=now;DUI.last[id]=t;e.textContent=t}};
  if(DEP.job)txt('dpAct',DEP.act().t);
  if(DEP.job&&DEP.paid>(DUI.pp||0)+1&&now-(DUI.pt||0)>700){DUI.pp=DEP.paid;DUI.pt=now;const h=q('hd');if(h){h.classList.remove('cashUp');void h.offsetWidth;h.classList.add('cashUp')}}if(!DEP.job)DUI.pp=0; // ürítés közben élőben: maradék + már kifizetett összeg
  set('dtM',f.m);set('dtD',f.d);
  txt('dtUse',fk(DEP.used())+' / '+fk(cap()));txt('dtMt',fk(DEP.used())+' / '+fk(cap()));txt('dtDt',fk(DEP.stock())+' / '+fk(DEP.val('s')));
  txt('dtTt',DUI.train());if(now-(DUI.ot||0)>500){DUI.ot=now;for(const k in DEP.BLD){const e=q('up_'+k);if(e){const c=DX.can(k);if(e.classList.contains('ok')!==c)e.classList.toggle('ok',c)}}}
  const p1=q('dtP1');if(p1&&p1.classList.contains('on')!==!!DEP.job)p1.classList.toggle('on',!!DEP.job);
  const L=DUI.names();if(L.join('|')!==DUI.sig&&q('dtx')){DUI.sig=L.join('|');DEP.refresh();return}
  if(L.length){const mx=Math.max(...L.map(n=>S.cg[n]));for(const n of L){const r=document.querySelector('.mrow[data-n="'+n+'"]');if(!r)continue;const b=r.querySelector('b'),k=r.querySelector('.mk'),v=(S.cg[n]/mx*100).toFixed(1),id='r'+n;if(DUI.last[id]!==v){DUI.last[id]=v;if(b)b.style.width=v+'%';if(k)k.textContent=fk(S.cg[n])}}}
 }catch(e){}}};
W.DUI=DUI;
if(W.on)on('frame',()=>DUI.update());
})(typeof window!=='undefined'?window:globalThis);
