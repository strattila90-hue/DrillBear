/* Drill Up – műhely: interaktív gépészeti blueprint (alkatrészenként százalék, ár, fejlesztés).
   Új alkatrészt a későbbi fázisok a BP.parts listához adnak (BP.register). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('blueprint');
/* v7.24 F: a modulok színe a műhelyrajzzal közös (data/workshop.js WSDATA.COL) */
const pc=(k,f)=>(W.WSDATA&&W.WSDATA.COL&&W.WSDATA.COL[k])||f;
const PIN_HIT=35;// csap-találati sugár rajzegységben (a rajz ~0,64-szeres méretén ~44px átmérő)
const BP={sel:'d',sub:'g',parts:[],extras:[],
 tab(s){BP.sub=s;if(W.FOC)FOC.ask('top');view()},
 register(p){BP.parts.push(p)},
 pick(k){if(k==='l'&&!W.TRK)return;BP.sel=k;if(W.FOC)FOC.ask('.bpd');view()},
 // érintés a rajzon: a legközelebbi csap (PIN_HIT sugarú, ~44px-es találati kör), így az egymásba érő körök sem tévesztenek
 hit(ev){try{const sv=ev.currentTarget,m=sv&&sv.getScreenCTM&&sv.getScreenCTM();if(!m)return;const pt=sv.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;const q=pt.matrixTransform(m.inverse());
  let best=null,bd=PIN_HIT*PIN_HIT;sv.querySelectorAll('g.pin').forEach(g=>{const dx=q.x-(+g.dataset.x),dy=q.y-(+g.dataset.y),d=dx*dx+dy*dy;if(d<=bd){bd=d;best=g}});if(best)BP.pick(best.dataset.k)}catch(e){}},
 buy(){const k=BP.sel;if(W.BPD)BPD.mark(k);buy(k)},/* v7.24 F: a rajz egyszer felvillantja a fejlesztett csoportot */
 pct(p){const t=p.t();return Math.round(S.u[p.k]/(t.length-1)*100)}};
W.BP=BP;
BP.register({k:'d',lab:['Teljesítmény','Hatásfok','Üzemanyag'],n:'Meghajtás',t:()=>D,st:e=>`${e[1]} MW · η ${Math.round(e[2]*100)}% · ${F[e[3]].n}`,fx:'Fúrási és haladási teljesítmény, üzemanyagfajta.',s:'Meghajtás',c:pc('d','#ff9a3c'),u:'MW',v:e=>e[1],cond:()=>null});
BP.register({k:'h',lab:['Hőtűrés','Nyomástűrés','Tömeg'],n:'Páncél és pajzs',t:()=>H,st:e=>`${e[1]} °C · ${e[2]} GPa · ${e[3]} t`,fx:'Mélységi hő- és nyomástűrés.',s:'Páncél',c:pc('h','#6fb4ff'),u:'°C',v:e=>e[1],cond:()=>({l:'Páncél állapota',p:S.hp})});
BP.register({k:'f',lab:['Kőzetszilárdság-határ'],n:'Fúrófej',t:()=>HD,st:e=>`kőzetszilárdság-határ ${e[1]} MPa`,fx:'Milyen kemény kőzet bontható.',s:'Fúrófej',c:pc('f','#ff5f6d'),u:'MPa',v:e=>e[1],cond:()=>({l:'Fúrófej élessége',p:W.BIT?100-S.hw:100})});
BP.register({k:'t',lab:['Kapacitás'],n:'Üzemanyagtartály',t:()=>T,st:e=>fk(e[1]),fx:'Hatótáv egy tankolással.',s:'Tank',c:pc('t','#ffd23c'),u:'kg',v:e=>e[1],cond:()=>({l:'Tank töltöttsége',p:S.fuel/tank()*100})});
BP.register({k:'c',lab:['Kapacitás'],n:'Raktér',t:()=>C,st:e=>fk(e[1]),fx:'Egy úton hazahozható rakomány.',s:'Raktér',c:pc('c','#5fd68a'),u:'kg',v:e=>e[1],cond:()=>({l:'Raktér telítettsége',p:(W.DEP?DEP.used():cargoKg())/cap()*100})});
BP.register({k:'g',lab:['Teljesítmény','Üzemanyag','Tank'],n:'Áramfejlesztő (felszíni)',t:()=>W.GN||[['–']],st:e=>e[1]?`${e[1]} kW · ${F[e[3]].n} · tank ${fk(e[4])}`:'–',fx:'Világítás, a hajtómotor tehermentesítése (+~9% fúrási teljesítmény).',s:'Generátor',c:pc('g','#c78bff'),u:'kW',v:e=>e[1]||0,cond:()=>{const g=W.GN&&GN[S.u.g];return g&&g[4]?{l:'Generátor-tank',p:S.gf/g[4]*100}:null}});
const sel=k=>BP.sel===k?' sel':'';
/* v7.24 F: a lánctalp a rajz 7. egysége (saját alfüle is van; itt kijelölhető, a panel a kopást, a felújítást és a következő anyagot mutatja) */
BP.trk={k:'l',n:'Lánctalp',s:'Lánctalp',c:pc('l','#3fdc8c')};
BP.keys=()=>BP.parts.map(p=>p.k).concat(W.TRK?['l']:[]);
BP.part=k=>k==='l'?(W.TRK?BP.trk:null):BP.parts.find(p=>p.k===k);
const trs=s=>{try{return W.I18N&&I18N.tr?I18N.tr(s):s}catch(e){return s}};
/* v7.24 F: a szerkezeti rajz – két vászon (js/bpdraw.js: a játékbeli gép körvonala, zónánként a modul színében) és fölöttük ez az SVG-réteg:
   töltöttség (tank, raktér, generátor), sérülésjelek (páncél), kopásjelek (fúrófej, lánctalp), számozott csapok vezetővonallal a modulra */
function svg(){const D=W.WSDATA,B=W.BPD;if(!D||!B)return'';const st=B.st(BP.sel),f=v=>v.toFixed(1),X=B.vx,Y=B.vy,m=B.vx(1)-B.vx(0),keys=BP.keys();
 let s=`<svg viewBox="0 0 ${D.VB_W} ${f(B.vh())}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" onclick="BP.hit(event)" role="img" aria-label="${L('A gép szerkezeti rajza','Machine structure drawing')}">`;
 const bar=(k,x0,x1,y,v)=>`<g class="lvl${sel(k)}" style="--c:${pc(k,'#fff')}"><rect class="lb" x="${f(X(x0))}" y="${f(Y(y))}" width="${f(X(x1)-X(x0))}" height="${f(m*.16)}" rx="1.5"/><rect class="lf" x="${f(X(x0))}" y="${f(Y(y))}" width="${f((X(x1)-X(x0))*Math.max(0,Math.min(1,v||0)))}" height="${f(m*.16)}" rx="1.5"/></g>`;
 const hasG=!!(W.GN&&GN[S.u.g]&&GN[S.u.g][4]),bv={t:st.fuel,c:st.cargo,g:st.gen};for(const b of D.BARS)if(b[0]!=='g'||hasG)s+=bar(b[0],b[1],b[2],b[3],bv[b[0]]);
 // kopásjelek: hiányzó vágóélek a fúrófejen, ritkuló láncszemek a lánctalpon
 if(st.hw>=D.WEAR_MARK){const H=D.HEAD,x0=H[0]+.15,x1=H[0]+H[2],n=1+Math.min(3,Math.floor((st.hw-D.WEAR_MARK)/15));for(let i=0;i<n;i++){const t=.3+i*.18,sg=i%2?1:-1,x=x0+(x1-x0)*t,y=sg*1.85*(1-t);s+=`<rect class="wm" x="${f(X(x)-m*.14)}" y="${f(Y(y)-m*.14)}" width="${f(m*.28)}" height="${f(m*.28)}" transform="rotate(35 ${f(X(x))} ${f(Y(y))})"/>`}}
 if(st.tk>=D.WEAR_MARK){const gq=B.geo(),cy=gq.cy-gq.r,n=1+Math.min(2,Math.floor((st.tk-D.WEAR_MARK)/20));for(const u of gq.units)for(let i=0;i<n;i++){const x=u[0]+(u[1]-u[0])*(.25+i*.3);s+=`<rect class="wm" x="${f(X(x))}" y="${f(Y(cy)-m*.12)}" width="${f(m*.38)}" height="${f(m*.24)}"/>`}}
 // sérülésjelek a géptesten: minden megkezdett DMG_STEP % egy repedés
 if(st.hp<99.5){const n=Math.min(D.DMG_MAX,Math.ceil((100-st.hp)/D.DMG_STEP));let d='';for(let i=0;i<n;i++){const a=D.DMG_AT[i],x=X(a[0]),y=Y(a[1]);d+=`M${f(x-7)} ${f(y-6)}l4 4l-3 3l5 2l-2 4l4 3`}s+=`<path class="dmg" d="${d}"/>`}
 // számozott csapok: a szám = a modulsor száma; egy közös találati kezelő (BP.hit) a legközelebbit választja
 for(const q of D.PINS){const p=BP.part(q[0]);if(!p)continue;const n=keys.indexOf(p.k)+1,cx=f(X(q[1])),cy=f(Y(q[2])),ax=f(X(q[3])),ay=f(Y(q[4]));
  const bad=(p.k==='h'&&st.hp<99.5)||(p.k==='f'&&st.hw>=D.WEAR_MARK)||(p.k==='l'&&st.tk>=D.WEAR_MARK);
  s+=`<g class="pin${sel(p.k)}${bad?' warn':''}" style="--c:${p.c}" data-k="${p.k}" data-x="${cx}" data-y="${cy}"><path class="ld" d="M${cx} ${cy}L${cx} ${f(+cy+(ay-cy)*.45)}L${ax} ${ay}"/><circle class="an" cx="${ax}" cy="${ay}" r="2.2"/><circle class="pc" cx="${cx}" cy="${cy}" r="${D.PIN_R}"/><text x="${cx}" y="${cy}" dy=".36em" font-size="${D.PIN_FONT}">${n}</text>${bad?`<circle class="wb" cx="${f(+cx+D.PIN_R*.75)}" cy="${f(+cy-D.PIN_R*.75)}" r="4.5"/>`:''}</g>`}
 return s+'</svg>'}
// karbantartás: egy kártyában, soronként (állapot balra, gombok jobbra) – kevesebb görgetés
function svc(){const b=base(),d=calc(),dis=b?'':'disabled',pc=v=>Math.max(0,Math.min(100,Math.round(v)));
 const row=(ic,l,st,p,btns)=>`<div class="wsR"><div class="wsRl"><b>${ic} ${l}</b><span class="mu">${st}</span><i class="wsRb"><i style="width:${pc(p)}%"></i></i></div><div class="wsRb2">${btns}</div></div>`;
 let h=b?'':'<div class="card bad">A fejlesztés és a szerviz csak a bázison (a felszínen) érhető el.</div>';
 h+=`<div class="card wsS">`+row('{i:fuel}',`Tankolás <small class="mu">(${d.f.n}, ${ft(d.f.p*(W.SRF?SRF.disc('fu'):1))}/kg)</small>`,`${fk(S.fuel)} / ${fk(tank())}`,S.fuel/tank()*100,`<button class="du-btn du-btn--secondary b g" ${dis} onclick="fill(.25)">+25%</button><button class="du-btn du-btn--primary b" ${dis} onclick="fill(1)">Tele</button>`);
 if(W.GEN){const g=GN[S.u.g],f=F[g[3]];if(g[4])h+=row('{i:bolt}',`Generátor <small class="mu">(${f.n}, ${ft(f.p)}/kg)</small>`,`${fk(S.gf)} / ${fk(g[4])}`,S.gf/g[4]*100,`<button class="du-btn du-btn--secondary b g" ${dis} onclick="GEN.fill(.25)">+25%</button><button class="du-btn du-btn--primary b" ${dis} onclick="GEN.fill(1)">Tele</button>`)}
 return h+row('{i:wrench}','Páncél',`${nf(S.hp,1)}%`,S.hp,`<button class="du-btn du-btn--primary b" ${b&&S.hp<100?'':'disabled'} onclick="repair()">Javítás – ${ft(BP.armC())}</button>`)+'</div>'}
const dl=(a,b,u)=>{const d=b-a,p=a>0?Math.round(d/a*100):null;return `<b>${nf(a)}</b> {i:arr} <b style="color:var(--c)">${nf(b)}</b> ${u}${d>0?` <span class="ok">(+${nf(d)}${p!==null?' · +'+p+'%':''})</span>`:''}`};
// összevető tábla: a p.st() „ · ”-tal tagolt értékeit a p.lab címkékkel párosítja
const vals=(p,e)=>String(p.st(e)).split(' · ');
function cmpTable(p,cur,nx){const a=vals(p,cur),b=nx?vals(p,nx):null,lab=p.lab||[];let h='<table class="bpt"><tr><th></th><th>'+L('Most','Now')+'</th>'+(b?'<th>{i:arr} '+L('Következő','Next')+'</th>':'')+'</tr>'+
 /* v7.24 F: a típusnév a táblázat első sora (a külön Most/Következő sor helyett – tömörebb panel) */'<tr><td>'+L('Típus','Type')+'</td><td>'+cur[0]+'</td>'+(b?'<td class="nx">'+nx[0]+'</td>':'')+'</tr>';
 a.forEach((v,k)=>{h+=`<tr><td>${lab[k]||''}</td><td>${v}</td>${b?`<td class="nx">${b[k]||''}</td>`:''}</tr>`});return h+'</table>'}
// alfül: f = fúrófej, l = lánctalp, p = haladás (a Tudás fülön), m = modulok (felszerelés)
const cat=f=>{const s=String(f);return /BIT\./.test(s)?'f':/WEAR\./.test(s)&&W.TRK?'l':/\b(STO|ST|QS|GL)\.html/.test(s)?'p':'m'};
const L=(hu,en)=>{try{return typeof I18N!=='undefined'&&I18N.lang!=='hu'?en:hu}catch(e){return hu}};
const ic=n=>W.ICN?ICN(n):'';
// alkatrész-ikonok (rajzolt, js/icons.js)
const PIC={d:'engine',h:'shield',f:'drill',t:'fuel',c:'box',g:'bolt',l:'track'};
const dots=(i,mx)=>{let o='';for(let n=0;n<=mx;n++)o+=`<s${n<=i?' class="on"':''}></s>`;return o};
// ---- gyorsszerviz: minden javítás / tankolás egy gombbal (a Műhely minden alfülén) ----
BP.armC=()=>(100-S.hp)*2e3*ARMK()*(W.SRF?SRF.disc('ws'):1);
BP.svcList=function(){const L=[],add=(k,ic,l,need,c,fn,tab)=>{if(need)L.push({k,ic,l,c:Math.max(0,Math.round(c)),fn,tab})};
 try{add('h','{i:shield}','páncél '+Math.round(S.hp)+'%',S.hp<99.95,BP.armC(),()=>repair(),'k')}catch(e){}
 try{const f=calc().f,miss=tank()-S.fuel;add('t','{i:fuel}','tank '+Math.round(S.fuel/tank()*100)+'%',miss>tank()*.005,miss*f.p*(W.SRF?SRF.disc('fu'):1),()=>fill(1),'k')}catch(e){}
 try{if(W.BIT&&BIT.rc)add('f','{i:nut}','fúrófej kopás '+Math.round(S.hw)+'%',S.hw>.5,BIT.rc(),()=>BIT.repair(-1),'f')}catch(e){}
 try{if(W.WEAR)add('l','{i:track}','lánctalp kopás '+Math.round(WEAR.tk())+'%',WEAR.tk()>.5,WEAR.cost(),()=>WEAR.repair(),'l')}catch(e){}
 try{if(W.GEN){const g=GN[S.u.g];if(g&&g[4]){const fu=F[g[3]];add('g','{i:bolt}','generátor '+Math.round(S.gf/g[4]*100)+'%',g[4]-S.gf>g[4]*.005,(g[4]-S.gf)*fu.p,()=>GEN.fill(1),'k')}}}catch(e){}
 return L};
// minden tétel sorban (páncél, tank, fúrófej, lánctalp, generátor) – ami a pénzből kijön; egyetlen összegző üzenet
BP.fixAll=function(){if(!base())return toast('{i:wrench} A szerviz csak a bázison (a felszínen) érhető el.');const L=BP.svcList();if(!L.length)return toast('{i:check} Minden rendben – nincs mit javítani.');
 const c0=S.cash,done=[],t0=W.toast;try{W.toast=()=>{};for(const it of L){const m=S.cash;try{it.fn()}catch(e){}if(S.cash<m-.5||!BP.svcList().some(q=>q.k===it.k))done.push(it.ic)}}finally{W.toast=t0}
 const sp=Math.round(c0-S.cash),left=BP.svcList();try{if(W.hiss)hiss(.25)}catch(e){}
 toast(done.length?'{i:wrench} Szerviz kész: '+done.join(' ')+' – '+ft(sp)+(left.length?' · pénz híján kimaradt: '+left.map(q=>q.ic).join(' '):''):'{i:coin} Nincs elég pénzed a szervizre.');view()};
BP.qs=function(){const L=BP.svcList();if(!L.length)return'';const b=base(),tot=L.reduce((a,q)=>a+q.c,0);
 return`<div class="wsQ"><div class="wsQc">${L.map(q=>`<span class="wsQi">${q.ic} ${q.l}</span>`).join('')}${b?(S.cash<tot?'<span class="wsQi bad">pénz nem elég mindenre – a páncél és a tank előbb</span>':''):'<span class="wsQi mu">csak a bázison</span>'}</div><button class="du-btn du-btn--primary b wsQb" ${b&&S.cash>0?'':'disabled'} onclick="BP.fixAll()">{i:wrench} Mindent rendbe<small>${ft(tot)}</small></button></div>`};
// figyelmet kérő alfülek: pont a fül nevén (ne kelljen végigkattintgatni)
BP.attn=function(){const a={};for(const q of BP.svcList())a[q.tab]=1;return a};
// összecsukható kártya: egyszerre egy van nyitva, az állapot az újrarajzolást is túléli
BP.op=null;BP.tg=function(el){const k=el.getAttribute('data-k');if(el.open)BP.op=k;else if(BP.op===k)BP.op=null;if(el.open&&W.document){try{document.querySelectorAll('details.wsx[open]').forEach(d=>{if(d!==el)d.open=false})}catch(e){}}};
BP.acc=function(k,sum,body,lb){return`<details class="card wsx" data-k="${k}" ontoggle="BP.tg(this)"${BP.op===k?' open':''}><summary${lb?' class="hasLvb"':''}>${sum}</summary>${body}</details>`};
// egy kártyás modul-HTML (<div class="card">fejléc…</div>) -> összecsukható; a „Megnyitás” belső lenyitó feleslegessé válik
BP.wrap=function(html,k,bdg){const t=String(html||'').trim(),O='<div class="card">';if(!t.startsWith(O)||!t.endsWith('</div>'))return t;let body=t.slice(O.length,-6);
 const m=body.search(/<br|<div|<details|<button|<table|<p[ >]/),sum=m>0?body.slice(0,m):body,rest=m>0?body.slice(m).replace(/^<br\s*\/?>/,''):'';
 const r2=rest.replace(/<details([^>]*)>\s*<summary([^>]*)>\s*Megnyitás\s*<\/summary>/g,'<details$1 open><summary class="wsxH">Megnyitás</summary>');
 /* v5.99: egységes szint/mennyiség-jelvény a sor jobb szélén, lenyitás nélkül is (a régi „n/3” felirat helyett) */
 let sm=sum;if(bdg){sm=sum.replace(/\s*<span class="mu">\d+\/\d+<\/span>/,'')+bdg}
 return BP.acc(k,sm,r2,!!bdg)};
// a Haladás-kártyák (beszámolók, pályafutás, kihívások, mérföldkövek) a Tudás fül tetején, összecsukva
BP.prog=function(){try{const h=BP.extras.filter(f=>cat(f)==='p').map((f,i)=>BP.wrap(f(),'p'+i)).join('');return h?`<h3 class="kgH">${L('Haladás','Progress')}</h3>`+h:''}catch(e){return''}};
const SUBS=[['g','gear','Gépészet','Engine'],['k','wrench','Szerviz','Service'],['f','drill','Fúrófej','Drill bits'],['l','track','Lánctalp','Tracks'],['m','grid','Modulok','Modules']];
BP.html=function(){const b=base(),at=BP.attn();if(BP.sub==='l'&&!W.TRK)BP.sub='g';if(!BP.part(BP.sel))BP.sel='d';
 const tabs=`<div class="wsT" role="tablist">${SUBS.filter(x=>x[0]!=='l'||W.TRK).map(([k,ik,hu,en])=>`<button role="tab" aria-selected="${BP.sub===k}" class="du-btn du-btn--tab${BP.sub===k?' on':''}" onclick="BP.tab('${k}')">${ic(ik)}<span>${L(hu,en)}</span>${at[k]&&BP.sub!==k?`<i class="wsDot" aria-label="${L('figyelmet kér','needs attention')}"></i>`:''}</button>`).join('')}</div>`+BP.qs();
 /* v7.24 F: a fülek és a gyorsszerviz állnak, alattuk a tartalom (#v.wsv: a Gépészet görgetés nélkül kitölti a helyet, a listák belül görgetnek) */
 const body=(h,c)=>tabs+`<div class="wsB${c?' '+c:''}">${h}</div>`;
 if(BP.sub==='k')return body(svc());
 if(BP.sub==='l'&&W.TRK)return body(TRK.html());
 if(BP.sub==='f')return body(BP.extras.filter(f=>cat(f)==='f').map(f=>f()).join(''));
 if(BP.sub==='m')return body(BP.extras.filter(f=>cat(f)==='m').map((f,k)=>BP.wrap(f(),'x'+k,W.LVB?LVB.forFn(f):'')).join(''));
 const keys=BP.keys(),tot=Math.round(BP.parts.reduce((a,q)=>a+(S.u[q.k]||0)/(q.t().length-1),0)/BP.parts.length*100),p=BP.part(BP.sel),n=keys.indexOf(p.k)+1;
 /* v7.25: modul-kártya – szám, sík ikon (data/wscards.js), fő érték, név, szint és szintsáv, állapot % (a meghajtásnak nincs: nincs kitalált százalék) */
 const C=W.WSCARDS,en=L(0,1),fv=(u,v)=>u==='kg'?fk(v):nf(v)+' '+u;
 const chip=(q,k,li,lm,val,stp)=>{const sl=C&&C.ST[q.k]?C.ST[q.k][en]:'';return`<button class="du-tile bpc${q.k===p.k?' sel':''}" style="--c:${q.c}" onclick="BP.pick('${q.k}')" aria-label="${k+1}. ${q.s} – ${li+1}/${lm+1}${stp!=null?' – '+stp+'% '+sl:''}"><span class="bpk"><i class="bpn">${k+1}</i><em class="bpv">${val}</em></span><svg class="bpi" viewBox="1 3 30 26" aria-hidden="true">${C?C.ICON[q.k]||'':''}</svg><span class="bpnm2">${q.s}</span><span class="bplv"><small class="lvn">${li+1}/${lm+1}</small><small class="bpdt">${dots(li,lm)}</small></span><small class="bpst">${stp!=null?`<span class="bpsv">${stp}%</span><i class="bpsl"> ${sl}</i>`:'&nbsp;'}</small></button>`};
 const pv=q=>{const t=q.t(),i=S.u[q.k]||0;let v='';try{v=fv(q.u,q.v(t[i]))}catch(e){}let c=null;try{const d=q.cond&&q.cond();if(d&&Number.isFinite(d.p))c=Math.round(Math.max(0,Math.min(100,d.p)))}catch(e){}return chip(q,BP.parts.indexOf(q),i,t.length-1,v,c)};
 let chips=BP.parts.map(pv).join('');if(W.TRK){const o=TRK.st();let w=0;try{w=W.WEAR?Math.round(Math.max(0,Math.min(100,WEAR.tk()))):0}catch(e){}chips+=chip(BP.trk,BP.parts.length,o.m,TRK.MAT.length-1,'+'+Math.round((TRK.spd()-1)*100)+'% '+L('seb.','spd'),w)}
 const tm=!!(W.TST&&TST.on);/* v7.25.2 Tesztüzem: a rajz helyén a valódi gép (js/meltfx.js – szintváltás, izzás, olvadás, robbanás) */
 if(W.BPD&&!tm)setTimeout(()=>{try{BPD.paint()}catch(e){if(W.DBG)DBG.err='bpdraw: '+(e.message||e)}},0);/* a vásznak a beillesztés után festődnek */
 const draw=`<div class="bpw"><div class="bpTt">M.E.D.V.E. // ${tm?L('TESZTÜZEM – VALÓDI GÉP','TEST MODE – REAL MACHINE'):L('MŰSZAKI ÁTTEKINTÉS','TECHNICAL OVERVIEW')}</div><div class="bpbox" style="--ar:${W.WSDATA?((W.WSDATA.X1-W.WSDATA.X0)/(W.WSDATA.Y1-W.WSDATA.Y0)).toFixed(3):1.75}">${tm?'<canvas id="tstC" class="bpcv tstV" aria-hidden="true"></canvas>':`<canvas id="bpdC" class="bpcv" aria-hidden="true"></canvas><canvas id="bpdS" class="bpcv bpcvS" style="--g:${p.c}" aria-hidden="true"></canvas>${svg()}`}</div><div class="bpo" title="${L('Gép fejlettsége','Machine progress')}">${L('Fejlettség','Progress')} <b>${tot}%</b><div class="bps"><i style="width:${tot}%"></i></div></div></div>`;
 return body(`<div class="bpg"><div class="bpL">${draw}<div class="bpcs">${chips}</div></div>${p.k==='l'?trkPanel(n,b):partPanel(p,n,b)}</div>`,'wsG')};
/* v7.25: a kiválasztott modul sora – név, szint (most -> következő), egy fejlesztés gomb; a Most/Következő táblázat és az állapot a „Részletek” lenyitóban (az állapota újrarajzolást is túléli) */
BP.dx=false;
const head=(p,n,lvl,btn)=>`<div class="bph"><div class="bphL"><b>${ic(PIC[p.k]||'gear')}${n}. ${p.n}</b><span>${lvl}</span></div>${btn}</div>`;
const upBtn=(on,fn,lab,price)=>`<button class="du-btn du-btn--primary b bpbuy" ${on?'':'disabled'} onclick="${fn}">${ic('up')}<span>${lab}${price!=null?`<small>${ft(price)}</small>`:''}</span></button>`;
const maxB=()=>`<div class="bpmax ok"><b>${L('Maximális szint','Maximum level')} {i:check}</b></div>`;
const det=h=>`<details class="bpx"${BP.dx?' open':''} ontoggle="BP.dx=this.open"><summary>${L('Részletek','Details')}</summary>${h}</details>`;
const lvt=(i,mx,nx)=>L(`${i+1}/${mx+1}. szint`,`Level ${i+1}/${mx+1}`)+(nx?` {i:arr} <em class="nx">${i+2}/${mx+1}</em>`:'');
/* v7.25.1: a szint anyaga (szintszín, data/lvcol.js) a fúrófejnél, a páncélnál és a lánctalpnál – ugyanaz a szín, mint a rajzon és a játékban */
const mat=(k,lv)=>W.LVT&&(k==='f'||k==='h'||k==='l')?` <i class="bpmat" style="--m:${LVT.fill(k,lv)}">${L('Anyag','Material')}: ${LVT.name(k,lv)}</i>`:'';
function partPanel(p,n,b){const t=p.t(),i=S.u[p.k]||0,mx=t.length-1,nx=t[i+1],price=nx?nx.at(-1):0,cd=p.cond?p.cond():null;
 const tm=!!(W.TST&&TST.on),btn=tm?'':nx?upBtn(b&&S.cash>=price,'BP.buy()',L('Fejlesztés','Upgrade'),price):maxB();
 const why=tm?TST.ctl(p.k):nx&&!b?`<div class="mu bad bpm">${L('Fejleszteni csak a bázison lehet.','Upgrades only at base.')}</div>`:nx&&S.cash<price?`<div class="mu bad bpm">${L('Nincs elég pénzed.','Not enough money.')}</div>`:'';
 return`<div class="bpd" style="--c:${p.c}">${head(p,n,lvt(i,mx,nx)+mat(p.k,i),btn)}${why}${det(cmpTable(p,t[i],nx)+(cd?`<div class="bpcd"><span>${cd.l}</span><b>${Math.round(cd.p)}%</b><div class="bar bpb"><i style="width:${Math.max(0,Math.min(100,cd.p))}%"></i></div></div>`:'')+`<div class="mu bpfx">${p.fx}</div>`)}${W.TST?TST.btn():''}</div>`}
/* a lánctalp sora: a következő anyag (js/tracks.js MAT), kopás és felújítás (js/wear.js); a kinézet és a kovácsolás a Lánctalp fülön marad */
function trkPanel(n,b){const o=TRK.st(),M=TRK.MAT,m=M[o.m],ni=o.m+1,q=M[ni]&&!(M[ni].ash&&!o.ash)?M[ni]:null,own=!!q&&o.own.includes(ni),price=q?Math.round(q.p*TRK.disc()):0,
  w=W.WEAR?Math.max(0,Math.min(100,WEAR.tk())):0,wc=W.WEAR?WEAR.cost():0,P=v=>Math.round(v*100),p=BP.trk;
 const row=(l,a,c)=>`<tr><td>${l}</td><td>${a}</td>${q?`<td class="nx">${c}</td>`:''}</tr>`;
 const tb=`<table class="bpt"><tr><th></th><th>${L('Most','Now')}</th>${q?`<th>{i:arr} ${L('Következő','Next')}</th>`:''}</tr>`+row(L('Típus','Type'),trs(m.n),q?trs(q.n):'')+
  row(L('Tapadás','Grip'),'+'+Math.round((TRK.mu()-1)*100)+'%',q?'+'+P(q.mu)+'%':'')+row(L('Kopásarány','Wear rate'),Math.round(TRK.wr()*100)+'%',q?P(q.wr)+'%':'')+
  row(L('Sebesség','Speed'),'+'+Math.round((TRK.spd()-1)*100)+'%',q?'+'+P(q.sp-1)+'%':'')+row(L('Hőtűrés','Heat tolerance'),TRK.heat()+' °C',q?q.heat+' °C':'')+'</table>';
 const tm=!!(W.TST&&TST.on),btn=tm?'':q?(own?upBtn(b,`TRK.buy(${ni})`,L('Felszerel','Fit'),null):upBtn(b&&S.cash>=price,`TRK.buy(${ni})`,L('Fejlesztés','Upgrade'),price)):maxB();
 const fix=w>0?`<button class="du-btn du-btn--secondary b bpfix" ${b&&S.cash>=wc?'':'disabled'} onclick="WEAR.repair();view()">${ic('wrench')}${L('Felújítás','Refurbish')} – ${ft(wc)}</button>`:'';
 return`<div class="bpd" style="--c:${p.c}">${head(p,n,lvt(o.m,M.length-1,q)+mat('l',o.m),btn)}${tm?TST.ctl('l'):q&&!b?`<div class="mu bad bpm">${L('Cserélni csak a bázison lehet.','Swapping only at base.')}</div>`:''}${det(tb+`<div class="bpcd${fix?' fx':''}"><span>${L('Lánctalp kopása','Track wear')}</span><b>${Math.round(w)}%</b><div class="bar bpb"><i style="width:${w}%"></i></div>${fix}</div><div class="mu bpfx">${L('Kinézet, festés és kovácsolás:','Look, paint and forging:')} <button class="du-btn du-btn--secondary du-btn--compact bplk" onclick="BP.tab('l')">${ic('track')}${L('Lánctalp fül','Tracks tab')}</button></div>`)}${W.TST?TST.btn():''}</div>`}
const st=document.createElement('style');st.textContent=`
.wsT{display:flex;gap:4px;margin:-4px 0 10px;border-bottom:1px solid #4a3a28}.wsT button{flex:1;background:none;border:0;border-bottom:3px solid transparent;color:#b9a585;font:700 14px var(--hd-font);padding:10px 4px 8px;cursor:pointer}.wsT button.on{color:#ffc65a;border-bottom-color:#ffb02e}
.bpw{position:relative;border-radius:12px;padding:10px;margin-bottom:8px;background:
 radial-gradient(circle at 9px 9px,#e8c38a 0 2px,#5a3d1c 2.6px,transparent 3.2px),radial-gradient(circle at calc(100% - 9px) 9px,#e8c38a 0 2px,#5a3d1c 2.6px,transparent 3.2px),
 radial-gradient(circle at 9px calc(100% - 9px),#e8c38a 0 2px,#5a3d1c 2.6px,transparent 3.2px),radial-gradient(circle at calc(100% - 9px) calc(100% - 9px),#e8c38a 0 2px,#5a3d1c 2.6px,transparent 3.2px),
 linear-gradient(160deg,#9a6a32,#5e3d1a 40%,#7a5226);box-shadow:0 6px 16px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,220,160,.35)}
.bpw svg{display:block;width:100%;height:auto;border-radius:6px;background:#221d19;box-shadow:inset 0 0 0 1px rgba(0,0,0,.6),inset 0 0 18px rgba(0,0,0,.55)}
.bpw .ln{stroke:#e9dcc0;stroke-opacity:.42;stroke-width:1;fill:none}.bpw .ln.dash{stroke-dasharray:4 3}.bpw .dm{stroke:#e9dcc0;stroke-opacity:.6;fill:none;stroke-width:.8}
.bpw .tt{fill:#e9dcc0;font:9px var(--hd-font);opacity:.8}.bpw .ttl{fill:#e9c98a;font:bold 9.5px var(--hd-font);letter-spacing:.06em}.bpw .tsel{fill:#ffb347;font:bold 10px var(--hd-font);letter-spacing:.05em}
.bpw .ln rect{fill:#e9dcc0;fill-opacity:.03}.bpw .ln .glass{fill:#e9dcc0;fill-opacity:.06;stroke-opacity:.4}
.bpw .part .ln{stroke:#d9a35a;stroke-opacity:.45}.bpw .part .lv{fill:#d9a35a;fill-opacity:.25;stroke:none}
.bpw .part.sel .ln{stroke:#ffb347;stroke-opacity:1;stroke-width:1.9;filter:drop-shadow(0 0 3px #ff8a1a) drop-shadow(0 0 7px rgba(255,138,26,.55))}
.bpw .part.sel .ln rect,.bpw .part.sel .ln circle,.bpw .part.sel rect.ln,.bpw .part.sel path.fl{fill:#ff9a2e;fill-opacity:.18}.bpw .part.sel .lv{fill:#ffb347;fill-opacity:.55}
.bpw .pin{cursor:pointer}.bpw .pin circle{fill:#2a231c;stroke:#c9a070;stroke-width:1.4}.bpw .pin text{fill:#e9dcc0;font:bold 11px var(--hd-font);text-anchor:middle;pointer-events:none}
.bpw .pin.sel circle{fill:#ffb347;stroke:#fff2d6;filter:drop-shadow(0 0 4px #ff8a1a)}.bpw .pin.sel text{fill:#2a1604}.bpw .pin circle.hit{fill:transparent;stroke:none;filter:none}
.bpo{margin:0 0 8px;color:#d9c7a6;font-size:13px}.bps{height:8px;border-radius:4px;overflow:hidden;background:#2a231c;margin-top:4px;box-shadow:inset 0 1px 2px #000}.bps i{display:block;height:100%;background:linear-gradient(90deg,#c97a1a,#ffb347)}
.bpcs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}
.bpc{display:flex;align-items:center;gap:6px;min-width:0;padding:8px 7px;border-radius:10px;border:1px solid #5a4630;background:linear-gradient(165deg,#2e2720,#1c1814);color:#e3d3b6;font:600 11.5px var(--hd-font);text-align:left;white-space:nowrap;overflow:hidden;box-shadow:inset 0 1px 0 rgba(255,220,170,.08)}
.bpc b{display:grid;place-items:center;flex:none;width:18px;height:18px;border-radius:50%;font-size:10.5px;background:#3a3027;color:#e9c98a;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 70%,transparent)}
.bpc span{overflow:hidden;text-overflow:ellipsis}.bpc small{margin-left:auto;opacity:.65;font-size:10px}
.bpc.sel{border-color:#ffb02e;background:linear-gradient(165deg,#4a351c,#2a1f14);box-shadow:0 0 0 1px #ffb02e inset,0 0 10px rgba(255,160,40,.25)}.bpc.sel b{background:#ffb347;color:#2a1604}
.bpd{border-radius:12px;padding:12px;background:linear-gradient(165deg,#2a231c,#191512);border:1px solid #5a4630;border-left:5px solid #ffb02e;color:#efe3cc}
.bph{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.bph b{color:#ffc65a;font-size:16px}.bph span{color:#b9a585;font-size:12px}.bpmat{display:block;font-style:normal;font-size:11px;color:#b9a585}.bpmat:before{content:'';display:inline-block;width:9px;height:9px;margin-right:4px;border-radius:2px;background:var(--m);vertical-align:-1px}
.bpp{display:flex;gap:3px;margin:8px 0}.bpp s{flex:1;height:9px;border-radius:2px;background:#3a3027;box-shadow:inset 0 1px 2px #000}.bpp s.on{background:linear-gradient(#ffc65a,#d9861a)}.bpp s.cur{box-shadow:0 0 6px #ff9a2e}
.bpnm{display:flex;align-items:center;gap:10px;margin:4px 0 6px}.bpnm small{display:block;color:#b9a585;font-size:11px}.bpnm b{font-size:15px}.bpnm .nx{color:#ffc65a}.bpnm .ar{color:#ffb02e;font-size:18px}
.bpt{width:100%;border-collapse:collapse;margin:4px 0;font-size:12.5px}.bpt th{color:#b9a585;font-weight:600;text-align:left;padding:3px 4px;border-bottom:1px solid #4a3a28}.bpt td{padding:4px;border-bottom:1px solid rgba(255,220,170,.07)}.bpt td:first-child{color:#b9a585}.bpt td.nx{color:#ffc65a;font-weight:700}
.bpb i{background:#ffb02e!important}
.bpw svg{max-height:min(172px,24vh);margin:0 auto}.bpc{padding:6px 7px}.bpo{font-size:12px}.bpw{padding:7px;margin-bottom:6px}.bpo{margin-bottom:6px}.bpcs{margin-bottom:8px}.bpd{padding:10px 12px}
.wsT button{position:relative}.wsDot{position:absolute;top:6px;right:6px;width:8px;height:8px;border-radius:50%;background:#ff5a3c;box-shadow:0 0 6px #ff5a3c}
.wsQ{display:flex;align-items:center;gap:8px;margin:0 0 8px;padding:7px 8px 7px 10px;border-radius:12px;border:1px solid #6a5028;background:linear-gradient(165deg,#3a2a16,#1e160d)}.wsQc{flex:1;min-width:0;display:flex;flex-wrap:wrap;gap:2px 9px;font-size:12px;color:#e8d9b8}.wsQi{white-space:nowrap}.wsQi.bad,.wsQi.mu{white-space:normal;font-size:11px}
.wsQb{flex:none;margin:0!important;padding:7px 12px;display:flex;flex-direction:column;align-items:center;line-height:1.15;background:linear-gradient(#ffcd5a,#e8860f);color:#2a1604;font-weight:700}.wsQb small{font-size:11px;font-weight:700}.wsQb:disabled{opacity:.45}
.wsS{padding:6px 12px}.wsR{display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid rgba(255,220,170,.08)}.wsR:last-child{border-bottom:0}.wsRl{flex:1;min-width:0}.wsRl b{display:block;font-size:14px}.wsRl b small{font-weight:400;font-size:11px}.wsRl .mu{font-size:12px}
.wsRb{display:block;height:5px;border-radius:3px;background:#2a231c;margin-top:4px;overflow:hidden}.wsRb i{display:block;height:100%;background:linear-gradient(90deg,#c97a1a,#ffb347)}.wsRb2{display:flex;gap:6px;flex:none}.wsRb2 .b{margin:0;padding:8px 10px;white-space:nowrap}
.wsx{padding:0;margin-bottom:6px!important}.wsx>summary{list-style:none;cursor:pointer;padding:10px 34px 10px 12px;position:relative}.wsx>summary::-webkit-details-marker{display:none}.wsx>summary::after{content:'';position:absolute;right:12px;top:50%;width:14px;height:14px;margin-top:-7px;background:var(--accent);-webkit-mask:var(--mask-caret) center/contain no-repeat;mask:var(--mask-caret) center/contain no-repeat;transition:transform .2s}
.wsx[open]>summary::after{transform:rotate(90deg)}.wsx[open]{padding-bottom:10px}.wsx>:not(summary){margin-left:12px;margin-right:12px}.wsxH{display:none}.bpbuy{width:100%;margin-top:10px!important;background:linear-gradient(#ffcd5a,#e8860f);color:#2a1604}.bpbuy:disabled{opacity:.45}
/* v7.24 F: Műhely – a fülek és a gyorsszerviz állnak, alattuk a tartalom görög; a Gépészet tetején a rajz teljes szélességben, a saját arányában (a kép az elsődleges) */
#v.wsv{display:flex;flex-direction:column;overflow:hidden}
#v.wsv>.wsT,#v.wsv>.wsQ{flex:none}
#v.wsv>.wsB{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain}
#v.wsv .wsG>.bpg{display:flex;flex-direction:column;gap:6px}
#v.wsv .wsG .bpL{display:flex;flex-direction:column;gap:6px}
#v.wsv .wsG .bpw{flex:none;position:relative;margin:0;padding:22px 9px 9px}
#v.wsv .bpbox{position:relative;width:100%;aspect-ratio:var(--ar,1.75);border-radius:7px;overflow:hidden;
 background:linear-gradient(rgba(110,160,220,.08) 1px,transparent 1px) 0 0/16px 16px,linear-gradient(90deg,rgba(110,160,220,.08) 1px,transparent 1px) 0 0/16px 16px,radial-gradient(ellipse at 50% 45%,#16202a,#0a0f14 78%);
 box-shadow:inset 0 0 0 1px rgba(0,0,0,.7),inset 0 0 22px rgba(0,0,0,.7)}
/* sarokjelek a rács belső sarkaiban */
#v.wsv .bpbox::after{content:'';position:absolute;inset:6px;pointer-events:none;--k:rgba(150,190,230,.45);
 background:linear-gradient(var(--k),var(--k)) 0 0/12px 1px,linear-gradient(var(--k),var(--k)) 0 0/1px 12px,linear-gradient(var(--k),var(--k)) 100% 0/12px 1px,linear-gradient(var(--k),var(--k)) 100% 0/1px 12px,
  linear-gradient(var(--k),var(--k)) 0 100%/12px 1px,linear-gradient(var(--k),var(--k)) 0 100%/1px 12px,linear-gradient(var(--k),var(--k)) 100% 100%/12px 1px,linear-gradient(var(--k),var(--k)) 100% 100%/1px 12px;background-repeat:no-repeat}
/* címtábla: sárgaréz lemez a keret tetején */
.bpTt{position:absolute;left:50%;top:3px;transform:translateX(-50%);z-index:2;max-width:calc(100% - 44px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
 padding:1px 16px;font:700 12px/16px var(--hd-font);letter-spacing:.08em;color:#2a1a08;text-shadow:0 1px 0 rgba(255,230,180,.45);
 background:linear-gradient(#f0cf8e,#b98540 55%,#8f6128);clip-path:polygon(0 0,100% 0,calc(100% - 8px) 100%,8px 100%);box-shadow:inset 0 1px 0 rgba(255,240,200,.6)}
#v.wsv .bpbox>canvas,#v.wsv .bpbox>svg{position:absolute;inset:0;display:block;width:100%;height:100%;max-height:none;margin:0;background:none;box-shadow:none;border-radius:0}
#v.wsv .bpbox>canvas{object-fit:contain;pointer-events:none}
#v.wsv .bpcvS{filter:drop-shadow(0 0 2px var(--g)) drop-shadow(0 0 8px var(--g))}
#v.wsv .bpcvS.fl{animation:bpdFl .7s ease-out 1}
@keyframes bpdFl{0%{opacity:1;filter:brightness(2.4) drop-shadow(0 0 14px var(--g))}100%{filter:drop-shadow(0 0 2px var(--g)) drop-shadow(0 0 8px var(--g))}}
#v.wsv .bpbox .pin{cursor:pointer}#v.wsv .bpbox .pin .pc{fill:#141a20;stroke:#9aa3ab;stroke-width:1.5}
#v.wsv .bpbox .pin text{fill:#d4dadf;font-weight:700;font-family:var(--font-mono,monospace);text-anchor:middle;pointer-events:none}
#v.wsv .bpbox .pin .ld{stroke:#9aa3ab;stroke-width:1;opacity:.55;fill:none;stroke-linejoin:round}#v.wsv .bpbox .pin .an{fill:#9aa3ab;stroke:none;opacity:.8}
#v.wsv .bpbox .pin.sel .pc{fill:var(--c);stroke:#fff6e0;stroke-width:1.6;filter:drop-shadow(0 0 3px var(--c)) drop-shadow(0 0 7px var(--c))}#v.wsv .bpbox .pin.sel text{fill:#14100a}
#v.wsv .bpbox .pin.sel .ld{stroke:var(--c);opacity:1;stroke-width:1.4;filter:drop-shadow(0 0 2px var(--c))}#v.wsv .bpbox .pin.sel .an{fill:var(--c);opacity:1}
#v.wsv .bpbox .pin .wb{fill:#ff4a3a;stroke:#12171c;stroke-width:1.2}
#v.wsv .bpbox .dmg{stroke:#ff4a3a;stroke-width:1.5;fill:none;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 2px rgba(255,74,58,.85))}
#v.wsv .bpbox .wm{fill:#0c1116;stroke:#3a2416;stroke-width:.8}
#v.wsv .bpbox .lvl .lb{fill:rgba(255,255,255,.07);stroke:var(--c);stroke-opacity:.35;stroke-width:.6}#v.wsv .bpbox .lvl .lf{fill:var(--c);opacity:.5}#v.wsv .bpbox .lvl.sel .lf{opacity:.95}
#v.wsv .bpo{right:14px;bottom:13px;min-width:0;width:auto;padding:2px 7px;z-index:2}#v.wsv .bpo .bps{width:100%}
/* v7.25 kártyasor (Straszi): mind a 7 kártya egy sorban, görgetés nélkül – szám, a kártyát kitöltő sík ikon, szint és szintsáv, állapot %;
   a név, a fő érték és az állapot neve a felolvasóban (aria-label) és a kiválasztott modul sorában; széles képernyőn ezek is látszanak */
#v.wsv .wsG .bpcs{flex:none;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:0}
#v.wsv .wsG .bpc{display:flex;flex-direction:column;align-items:stretch;gap:0;min-height:44px;height:auto;padding:3px 3px 3px;text-align:center;white-space:nowrap;overflow:hidden;
 border:1.5px solid color-mix(in srgb,var(--c) 55%,#3a3128)!important;background:linear-gradient(170deg,#262019,#16120f)!important}
#v.wsv .wsG .bpk{display:flex;align-items:center;gap:4px;min-width:0}
#v.wsv .wsG .bpn{flex:none;display:grid;place-items:center;width:18px;height:18px;border-radius:50%;font:700 12px/1 var(--font-mono,monospace);font-style:normal;color:var(--c);box-shadow:inset 0 0 0 1.5px var(--c)}
#v.wsv .wsG .bpv,#v.wsv .wsG .bpnm2,#v.wsv .wsG .bpsl{display:none}
#v.wsv .wsG .bpv{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;text-align:right;font:600 12px/1.2 var(--ui-font,system-ui);font-style:normal;color:#d9ccb4}
/* az ikon kitölti a kártya szélességét (Straszi kérése) */
#v.wsv .wsG .bpi{display:block;width:100%;height:auto;max-height:64px;margin:1px 0}
#v.wsv .wsG .bpnm2{overflow:hidden;text-overflow:ellipsis;font:700 12px/1.25 var(--hd-font);color:#efe3cc;text-align:center}
#v.wsv .wsG .bplv{display:flex;flex-direction:column;align-items:stretch;gap:2px}#v.wsv .wsG .bpc small.lvn{flex:none;margin:0;font-size:12px;line-height:1.2;opacity:.85}
#v.wsv .wsG .bpc small.bpdt{display:flex;gap:1px;margin:0;opacity:1}#v.wsv .wsG .bpdt s{flex:1;height:4px;border-radius:1px;background:#3a3128}#v.wsv .wsG .bpdt s.on{background:var(--c)}
#v.wsv .wsG .bpc small.bpst{margin:1px 0 0;font-size:12px;line-height:1.2;text-align:center;overflow:hidden;text-overflow:ellipsis}
#v.wsv .wsG .bpsv{color:var(--c);font-weight:700}#v.wsv .wsG .bpsl{font-style:normal;opacity:.85}
#v.wsv .wsG .bpc.sel .lvn,#v.wsv .wsG .bpc .lvn{background:none;color:#e9dcc0;padding:0;font:700 12px/1.2 var(--font-mono,monospace)}
@media (min-width:600px){#v.wsv .wsG .bpv,#v.wsv .wsG .bpnm2{display:block}#v.wsv .wsG .bpsl{display:inline}#v.wsv .wsG .bpc{padding:4px 6px;text-align:left}}
/* a ui/components.css .du-tile.sel (rétegen kívüli) borostyán kerete helyett a modul színe – ez a stílus a LAYER() rétegében van, ezért !important */
#v.wsv .wsG .bpc.sel{border-color:var(--c)!important;background:linear-gradient(170deg,color-mix(in srgb,var(--c) 22%,#262019),#16120f)!important;box-shadow:0 0 0 1px var(--c) inset,0 0 12px color-mix(in srgb,var(--c) 55%,transparent)!important}
#v.wsv .wsG .bpc.sel .bpn{background:var(--c);color:#14100a}
/* a kiválasztott modul sora: név, szint (most -> következő) és a fejlesztés gomb; a táblázat a „Részletek” lenyitóban */
#v.wsv .wsG .bpd{flex:none;padding:7px 10px}
#v.wsv .bph{display:flex;align-items:center;gap:8px}#v.wsv .bphL{flex:1;min-width:0;display:flex;flex-direction:column}
#v.wsv .bphL b{font-size:15px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--c)}#v.wsv .bphL>span{font-size:12px;color:#b9a585;white-space:nowrap}#v.wsv .bphL>span .nx{color:#ffc65a;font-style:normal;font-weight:700}
#v.wsv .bpbuy{flex:none;width:auto;min-width:112px;min-height:44px;margin:0!important;padding:5px 10px;font-size:14px;line-height:1.15}
#v.wsv .bpbuy span{display:flex;flex-direction:column;align-items:flex-start}#v.wsv .bpbuy small{font-size:12px;font-weight:700}
#v.wsv .bpmax{flex:none;font-size:12.5px}
#v.wsv .bpx{margin-top:2px}#v.wsv .bpx>summary{min-height:32px;display:flex;align-items:center;gap:6px;cursor:pointer;color:#e9c98a;font-size:13px;list-style:none}#v.wsv .bpx>summary::-webkit-details-marker{display:none}
#v.wsv .bpx>summary::before{content:'';width:10px;height:10px;background:var(--accent,#e9c98a);-webkit-mask:var(--mask-caret) center/contain no-repeat;mask:var(--mask-caret) center/contain no-repeat;transition:transform .2s}#v.wsv .bpx[open]>summary::before{transform:rotate(90deg)}
#v.wsv .wsG .bpt{font-size:12.5px;margin:2px 0 0;table-layout:fixed}#v.wsv .wsG .bpt td,#v.wsv .wsG .bpt th{padding:2px 4px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#v.wsv .wsG .bpt td:first-child,#v.wsv .wsG .bpt th:first-child{width:30%}
#v.wsv .wsG .bpcd{display:grid;grid-template-columns:auto minmax(40px,1fr) auto;align-items:center;gap:0 8px;margin-top:4px;font-size:12px}#v.wsv .wsG .bpcd .bar{grid-row:1;grid-column-start:2;height:5px}#v.wsv .wsG .bpcd b{grid-column-start:3;grid-row:1}#v.wsv .wsG .bpcd .bpfix{grid-column-start:4;grid-row:1;width:auto;margin:0!important;white-space:nowrap}#v.wsv .wsG .bpcd.fx{grid-template-columns:auto minmax(30px,1fr) auto auto}#v.wsv .wsG .bpm{margin-top:2px;font-size:12px}
#v.wsv .wsG .bpfx{margin-top:4px;font-size:12px;line-height:1.3}
#v.wsv .bpfix{min-height:44px;padding:4px 10px}
#v.wsv .bplk{margin:0 0 0 6px!important;min-height:44px;padding:4px 10px}
/* gyorsszerviz: egy sor, a gomb a jobb szélen */
#v.wsv .wsQ{margin:0 0 6px;padding:4px 6px 4px 10px}#v.wsv .wsQc{font-size:12px}
#v.wsv .wsQb{flex-direction:row;gap:6px;min-height:44px;padding:6px 10px}#v.wsv .wsQb small{font-size:12px}
@media (max-height:700px){#v.wsv .wsT{margin:-6px 0 6px}#v.wsv .wsT button{padding-top:3px!important;padding-bottom:3px!important;min-height:44px;gap:1px!important}#v.wsv .wsT button .icn{width:18px;height:18px}#v.wsv .wsQ{margin-bottom:4px;padding-top:2px;padding-bottom:2px}#v.wsv .wsG .bpfx{display:none}#v.wsv .wsG>.bpg,#v.wsv .wsG .bpL{gap:4px}#v.wsv .wsG .bpc{min-height:44px}#v.wsv .wsG .bpw{padding:19px 6px 6px}#v.wsv .bpbox{width:92%;margin:0 auto}#v.wsv .wsG .bpi{max-height:26px}#v.wsv .wsG .bpc small.bpst{margin:0}#v.wsv .bph{gap:6px}#v.wsv .bpbuy{min-height:44px;padding:3px 10px}#v.wsv .wsG .bpd{padding:4px 8px}#v.wsv .bpx>summary{min-height:28px}}
@media (min-width:900px){#v.wsv .wsG>.bpg{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(320px,1fr);align-items:start}}
`;
(document.head||document.body).appendChild(typeof LAYER==='function'?LAYER(st):st);
})(typeof window!=='undefined'?window:globalThis);
