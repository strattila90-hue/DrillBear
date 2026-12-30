/* ui/screens/orecat.js – a nyersanyag-kereső felülete a nagy térkép (js/scimap.js) alatt (ORECU): a hét érc katalógusa, három magyarázó sor
   (mire, hol, út) és egyetlen fő gomb, amely mindig a következő lépést mutatja. Adat: js/orecat.js (OREC). Stílus: ui/screens/orecat.css. Terv: docs/TERV_nyersanyag.md. */
(function(W){
'use strict';
const L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,TR=s=>W.I18N&&I18N.tr?I18N.tr(s):s,$i=id=>typeof document!=='undefined'&&document.getElementById?document.getElementById(id):null;
const F=(s,...a)=>TR(s).replace(/\{(\d)\}/g,(m,i)=>a[i]),short=n=>TR(String(n).replace(/ \([^)]*\)$/,'')),km=(a,b)=>nf(a/1e3,1)+'–'+nf(b/1e3,1)+'\u00a0km';
const LAB={buy:['Szkenner','Scanner'],fuel:['Tankolás','Refuel'],fix:['Fej javítása','Repair the bit'],mend:['Páncél javítása','Repair the armor'],unload:['Kirakodás','Unload'],bit:['Jobb fúrófej','Better drill bit'],armor:['Jobb páncél','Better armor'],home:['HAZA','HOME'],go:['Odafúrás','Drill there'],halt:['Átveszem','Take over'],up:['Fejlesztés','Upgrade']};
let t0=0;
const LG=r=>OREG.lim?ORCC.legs(r,OREG.lim):1;
const ORECU={
 // megnyitás: k, l az alkatrész és a szint; nélkülük a mentett cél, vagy az első hiányzó érc
 open(k,l){if(typeof tab!=='undefined'&&tab!==0){tab=0;view()}if(!SMAP.on())SMAP.toggle();SMAP.open();if(!SMAP.open_)return;if(OREF.off()){ORECU.draw();return}
  if(k)OREC.set(k,l);else if(!OREC.goal()){const o=OREC.first(),q=o&&OREC.uses(o)[0];if(q)OREC.set(q.k,q.l)}ORECU.look()},
 // a célsáv X-e: a térkép kiválasztott cél nélkül, a játékos választ
 ask(){if(typeof tab!=='undefined'&&tab!==0){tab=0;view()}if(!SMAP.on())SMAP.toggle();ORECU.none='';ORECU.free=1;SMAP.open();if(SMAP.open_)ORECU.look()},free:0,
 // egy érc a katalógusból; ugyanannak az ércnek a másik alkatrésze
 ore(o){const g=OREC.goal(),A=OREC.uses(o);if(!A.length){S.og=null;ORECU.none=o;ORECU.look();return}const q=A.find(p=>g&&p.k===g.k)||A[0];OREC.set(q.k,q.l);ORECU.look()},none:'',
 part(k){const g=OREC.goal(),q=g&&OREC.uses(g.o).find(p=>p.k===k);if(q){OREC.set(q.k,q.l);ORECU.look()}},
 // a cél megkeresése és a térkép odaállítása
 look(){if(OREC.goal()){ORECU.none='';ORECU.free=0}OREC.look();SMAP.sel=null;ORECU.draw();SMAP.info();ORECU.frame();SMAP.lim();SMAP.big()},
 frame(){const R=OREF.res,q=OREF.mark(),v=SMAP.v,c=$i('sciBc'),as=c&&c.clientWidth?c.clientHeight/c.clientWidth:1;v.fol=!R;if(!R)return;if(R.r==='dep'&&q){v.x=(S.x+OREFC.cx(q))/2;v.d=(Math.max(0,S.depth)+q.d)/2;v.span=PHX.clamp(Math.max(Math.abs(OREFC.cx(q)-S.x)+q.s,Math.abs(q.d-Math.max(0,S.depth))/Math.max(.3,as))*D.FIT,MAPDATA.SPAN[0],MAPDATA.SPAN[1]);if(c&&c.clientHeight<D.LOW_PX)v.d+=v.span*as*D.LOW_UP;/* alacsony térképen a gombok alul sorban állnak: feljebb kerül a kép */
   if(Math.abs(q.d-S.depth)>v.span*as){v.x=OREFC.cx(q);v.d=q.d;v.span=Math.min(v.span,Math.max(q.s*4,MAPDATA.SPAN_BIG))}}
  else if(R.r==='lay'&&W.OREG&&OREG.see&&OREG.see.o){const e=OREG.see.o.M.at(-1),d=Math.max(0,S.depth);v.x=(S.x+e.x)/2;v.d=(d+e.d)/2;v.span=PHX.clamp(Math.max(Math.abs(e.x-S.x),Math.abs(e.d-d)/Math.max(.3,as))*D.FIT,MAPDATA.SPAN[0],MAPDATA.SPAN[1])}
  else if(R.r!=='ok'&&R.d1>0){v.x=S.x;v.d=PHX.clamp(S.depth,R.d0,R.d1)}else v.fol=true},
 // ---- tartalom
 label(id){const l=LAB[id];return l?L(l[0],l[1]):''},
 tiles(){const g=OREC.goal(),sel=g?g.o:ORECU.none;return C.ORES.map(o=>{const s=OREC.state(o),A=OREC.uses(o),q=g&&g.o===o&&A.find(p=>p.k===g.k)||A[0],n=q&&s==='miss'?UMTC.need(q.k,q.l):0,p=n>0?PHX.clamp(1-q.m/n,0,1):0,t=s==='miss'&&q.m>0?fk(q.m):s==='later'?TR(L('később','later')):TR(L('megvan','ready'));
  return`<button type="button" class="du-ctl ocT ${s}${o===sel?' on':''}" data-a="ore" data-o="${o}" aria-pressed="${o===sel}" aria-label="${TR(o)}, ${t}">${W.ORB?ORB.icon(o,34):''}<span>${TR(o)}</span><small>${t}</small>${s==='miss'?`<i class="ocB"><i style="width:${Math.round(p*100)}%"></i></i>`:''}</button>`}).join('')},
 time(s){return TR(s<90?Math.max(5,Math.round(s/5)*5)+' mp':Math.round(s/60)+' perc')},
 // mit javít a szint: az alkatrész első sora (most, utána)
 gain(k,l){const p=BP.part(k),t=p&&p.t(),a=t&&t[l-1],b=t&&t[l];if(!b)return'';const x=String(p.st(a)).split(' · ')[0],y=String(p.st(b)).split(' · ')[0],f=e=>p.u==='kg'?fk(p.v(e)):nf(p.v(e))+' '+p.u;return`<em>${(p.lab||[]).length===1?f(a):TR(x)} {i:arr} ${(p.lab||[]).length===1?f(b):TR(y)}</em>`},
 // [cím, mire, hol, út] a kiválasztott célhoz
 rows(){const r=ORECU.rows0();r[3]=r[3].replace(/\.{2,}/g,'.');return r},
 rows0(){const g=OREC.goal();if(!g)return ORECU.none?[TR(ORECU.none),TR(L('Minden fejlesztésed megvan ebből.','You already have every upgrade that uses it.')),'','']:ORECU.free&&OREC.first()&&OREC.state(OREC.first())==='miss'?[TR(L('Melyik ércet keressük?','Which ore shall we look for?')),'','','']:[TR(L('Minden érc megvan a következő fejlesztésekhez.','You have all the ore for the next upgrades.')),'','',''];
  const R=OREF.res||{r:'ok'},m=OREF.need(g.k,g.l),A=OREC.uses(g.o),q=OREF.mark(),N=OREC.next().id,later=R.r==='later',nm=TR(g.o),why=OREFU.PART;
  const head=later?F(L('{0}: később kell','{0}: needed later'),nm):m>1e-6?F(L('{0}: még {1} kell','{0}: {1} more needed'),nm,fk(m)):F(L('{0}: megvan, ami kell','{0}: you have enough'),nm);
  const par=(A.length>1?`<span class="ocQ">${A.map(p=>`<button type="button" class="du-ctl ocP${p.k===g.k?' on':''}" data-a="part" data-k="${p.k}" aria-pressed="${p.k===g.k}">${WSP.icon(p.k,p.l)}<b class="ocV">${TR(why[p.k])}</b></button>`).join('')}</span>`:'')+`<span>${TR(why[g.k])}, ${F(L('{0}. szint','level {0}'),g.l+1)}: ${ORECU.gain(g.k,g.l)}</span>`;
  const lay=UMTC.lay(LY,g.o),at=lay?short(lay[0]):'';let hol,ut='';
  if(R.r==='dep'&&q)hol=F(L('{0} mélyen','{0} deep'),DPT.fmt(Math.round(q.d)))+(Math.abs(OREFC.cx(q)-S.x)>=1?', '+SMAP.way(OREFC.cx(q)-S.x,0):'')+'. '+at;else hol=(lay?km(lay[1],lay[2])+'. ':'')+at;
  if(later)ut=L('Előbb a mostani fejlesztések jönnek.','The current upgrades come first.');else if(N==='home'&&!(m>1e-6))ut=L('Vidd haza: a műhely félreteszi.','Take it home: the workshop sets it aside.');else if(N==='unload'&&!(m>1e-6))ut=L('Rakodj ki: a műhely félreteszi.','Unload: the workshop sets it aside.');
  else if(N==='up')ut=L('Minden megvan a fejlesztéshez.','Everything is ready for the upgrade.');else if(N==='cash')ut=F(L('Az érc megvan, a fejlesztéshez még {0} kell.','The ore is ready; the upgrade needs {0} more.'),WSP.price(OREC.price(g.k,g.l)-S.cash));
  else if(R.r==='hard')ut=OREC.stop()==='bit'?L('Az odafúráshoz előbb javítsd meg a fúrófejet.','Repair the bit before auto drilling.'):L('Ehhez a kőzethez erősebb fúrófej kell.','This rock needs a stronger bit.');else if(R.r==='heat')ut=L('Oda a mostani páncél nem ér le.','Your armor cannot go that deep yet.');
  else if(W.OREG&&OREG.act)ut=L('A gép magától megy. Bármelyik iránygombbal átveheted.','The machine drives itself. Any direction button takes over.');
  else if(W.OREG&&OREG.see){const s=OREG.see,z=s.r?OREFU.why().trim():'';if(z)ut=z;else{const r=s.o&&s.o.tr;ut=r?F(L('{0} új fúrás, kb. {1}.','{0} of new drilling, about {1}.'),DPT.fmt(Math.max(1,Math.round(r.s))),ORECU.time(r.t))+(LG(r)>1?' '+F(L('Kb. {0} fordulóban, az akna megmarad.','About {0} trips; the shaft stays.'),LG(r)):'')+(s.k?' '+OREFU.why().trim():''):''}}
  return[head,par,hol,TR(ut)]},
 btn(){const n=OREC.next(),l=LAB[n.id];return l?`<button type="button" class="du-btn du-btn--${n.id==='halt'?'secondary':'primary'} ocGo${n.on&&n.id!=='halt'?' ntf':''}" data-a="do" data-n="${n.id}" ${n.on?'':'disabled'}><span>${TR(L(l[0],l[1]))}</span>${n.c?`<b>${WSP.price(n.c)}</b>`:''}</button>`:''},
 body(){if(OREF.off())return'';const r=ORECU.rows(),li=(a,b)=>b?`<div><dt>${TR(a)}</dt><dd>${b}</dd></div>`:'';
  return`<div class="ocC" role="group" aria-label="${L('Ércek','Ores')}">${ORECU.tiles()}</div><h3 class="ocN">${r[0]}</h3><dl class="ocD">${li(L('Mire','For'),r[1])}${li(L('Hol','Where'),r[2])}${li(L('Út','Route'),r[3])}</dl>${ORECU.btn()}`},
 // csak akkor ír, ha változott
 draw(){const e=$i('smO');if(!e||!W.SMAP)return;const h=ORECU.body();if(e._h===h)return;e._h=h;e.innerHTML=h;e.hidden=!h;ORECU.fit(e)},
 // a hosszú feliratok kicsinyítése a csempén belül (12 nyelv)
 fit(e){if(!e.querySelectorAll)return;const A=e.querySelectorAll('.ocT span,.ocT small'),n=A.length,R=[];for(let i=0;i<n;i++){const w=A[i].scrollWidth,v=A[i].clientWidth;R.push(v>0&&w>v?v/w*.98:1)}for(let i=0;i<n;i++)if(R[i]<1)A[i].style.fontSize=(12*Math.max(.64,R[i])).toFixed(1)+'px'},
 // nyitott keresőnél másodpercenként: útvonal és feliratok
 tick(dt){t0-=dt;if(t0>0)return;t0=D.TICK_S;if(OREF.off())return;if(OREF.res&&(OREF.res.r==='dep'||OREF.res.r==='lay')&&W.OREG&&!OREG.act&&OREG.cur())OREG.look();ORECU.draw()},
 act(id){const c=OREC.act(id);if(c)SMAP.close();else if(SMAP.open_)ORECU.look()},
 // koppintás a keresőben (js/scimap.js bind)
 click(b){const a=b.dataset.a;if(a==='ore')ORECU.ore(b.dataset.o);else if(a==='part')ORECU.part(b.dataset.k);else if(a==='do')ORECU.act(b.dataset.n);else return false;try{beep(1300,.015,.05,'square')}catch(e){}return true}
};
const C=W.ORCC,D=W.ORCD;
W.ORECU=ORECU;
})(typeof window!=='undefined'?window:globalThis);
