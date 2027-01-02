/* Drill Up – műhely: interaktív gépészeti blueprint (alkatrészenként százalék, ár, fejlesztés).
   Új alkatrészt a későbbi fázisok a BP.parts listához adnak (BP.register). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('blueprint');
/* v7.24 F: a modulok színe a műhelyrajzzal közös (data/workshop.js WSDATA.COL) */
const pc=(k,f)=>(W.WSDATA&&W.WSDATA.COL&&W.WSDATA.COL[k])||f;
const PIN_HIT=35;// csap-találati sugár rajzegységben (a rajz ~0,64-szeres méretén ~44px átmérő)
const BP={sel:'d',sub:'g',parts:[],extras:[],
 /* v8.25: három fül (g, f, m). A régi Szerviz és Lánctalp fül helye: a felugró lap (sheet: s = szerviz, d = részletek) */
 sheet:null,
 tab(s){BP.sheet=null;BP.seg=0;if(s==='k'){BP.sub='g';BP.all=true;BP.sheet='s'}else if(s==='l'){BP.sub='g';BP.all=false;BP.sel='l';BP.sheet='d'}else{if(s==='g'&&BP.sub==='g')BP.all=true;BP.sub=s;if(s==='f'&&W.BTR)BTR.i=null}if(W.FOC)FOC.ask('top');view()},
 // a hét alkatrész körbe lapozható (nyíl, húzás)
 step(d){const K=BP.keys(),n=K.length,i=K.indexOf(BP.sel);BP.pick(K[((i<0?0:i)+(d>0?1:-1)+n)%n])},
 register(p){BP.parts.push(p)},
 pick(k){if(k==='l'&&!W.TRK)return;BP.sel=k;BP.all=false;BP.sheet=null;if(W.FOC)FOC.ask('.bpd');view()},
 // v8.73: a kijelölt alkatrészre újra koppintva a teljes gép
 tap(k){if(!BP.all&&BP.sel===k)BP.whole();else BP.pick(k)},
 // v8.73: az alkatrész lapja (0 Fejlesztés, 1 Működése, 2 Története); csak a lap cserélődik, a jelenet marad
 seg:0,segs(i){BP.seg=i===1||i===2?i:0;const e=W.document&&document.querySelector?document.querySelector('#v .mwR'):null;if(!e||!e.parentNode||BP.all||BP.sheet||BP.sub!=='g')return view();e.outerHTML=WSP.part(BP.info(BP.sel,base()));WSP.fit();if(W.NTF&&NTF.sync)NTF.sync()},
 // „Részletek”: a teljes összevető tábla
 all:true/* v8.11: alapból a teljes gép (tulajdonosi döntés) */,whole(){BP.all=true;BP.sheet=null;view()},more(k){BP.sheet=BP.sheet?null:k||'d';view()},
 // érintés a rajzon: a legközelebbi csap (PIN_HIT sugarú, ~44px-es találati kör), így az egymásba érő körök sem tévesztenek
 hit(ev){try{const sv=ev.currentTarget,m=sv&&sv.getScreenCTM&&sv.getScreenCTM();if(!m)return;const pt=sv.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;const q=pt.matrixTransform(m.inverse());
  let best=null,bd=PIN_HIT*PIN_HIT;sv.querySelectorAll('g.pin').forEach(g=>{const dx=q.x-(+g.dataset.x),dy=q.y-(+g.dataset.y),d=dx*dx+dy*dy;if(d<=bd){bd=d;best=g}});if(best)BP.pick(best.dataset.k)}catch(e){}},
 buy(){const k=BP.sel,i=S.u[k]||0;if(W.BPD)BPD.mark(k);BP.fx(k,i,()=>buy(k))},
 trk2(n){const o=TRK.st().m;BP.fx('l',o,()=>TRK.buy(n))},
 // a vásárlás köré: átalakulás a rajzon, siker esetén csattanás és rezgés
 fx(k,i,f){if(W.WSP)WSP.mark(k,i);f();const n=k==='l'?TRK.st().m:S.u[k];if(n===i){if(W.WSP)WSP.up=null;return}try{if(typeof clank==='function')clank(.5)}catch(e){}try{if(W.NAT&&NAT.hap)NAT.hap([25,40,60])}catch(e){}},/* v7.24 F: a rajz egyszer felvillantja a fejlesztett csoportot */
 pct(p){const t=p.t();return Math.round(S.u[p.k]/(t.length-1)*100)}};
W.BP=BP;
BP.register({k:'d',lab:['Teljesítmény','Hatásfok','Üzemanyag'],n:'Meghajtás',t:()=>D,st:e=>`${nf(e[1],3)} MW · η ${Math.round(e[2]*100)}% · ${F[e[3]].n}`,fx:'Fúrási és haladási teljesítmény, üzemanyagfajta.',s:'Meghajtás',c:pc('d','#ff9a3c'),u:'MW',v:e=>e[1],cond:()=>null});
BP.register({k:'h',lab:['Hőtűrés','Nyomástűrés','Tömeg'],n:'Páncél és pajzs',t:()=>H,st:e=>`${nf(e[1])} °C · ${nf(e[2],3)} GPa · ${nf(e[3],2)} t`,fx:'Mélységi hő- és nyomástűrés.',s:'Páncél',c:pc('h','#6fb4ff'),u:'°C',v:e=>e[1],cond:()=>({l:'Páncél állapota',p:S.hp})});
BP.register({k:'f',lab:['Kőzetszilárdság-határ'],n:'Fúrófej',t:()=>HD,st:e=>`kőzetszilárdság-határ ${e[1]} MPa`,fx:'Milyen kemény kőzet bontható.',s:'Fúrófej',c:pc('f','#ff5f6d'),u:'MPa',v:e=>e[1],cond:()=>({l:'Fúrófej élessége',p:W.BIT?100-S.hw:100})});
BP.register({k:'t',lab:['Kapacitás'],n:'Üzemanyagtartály',t:()=>T,st:e=>fk(e[1]),fx:'Hatótáv egy tankolással.',s:'Tank',c:pc('t','#ffd23c'),u:'kg',v:e=>e[1],cond:()=>({l:'Tank töltöttsége',p:FRNG.lvl()*100})});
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
 if(st.tk>=D.WEAR_MARK){const gq=B.geo(),cy=gq.cy-gq.r,n=1+Math.min(2,Math.floor((st.tk-D.WEAR_MARK)/20));for(const u of gq.units)for(let i=0;i<n;i++){const x=u.xr+(u.xf-u.xr)*(.25+i*.3);s+=`<rect class="wm" x="${f(X(x))}" y="${f(Y(cy)-m*.12)}" width="${f(m*.38)}" height="${f(m*.24)}"/>`}}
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
 return h+row('{i:wrench}','Páncél',`${nf(S.hp,1)}%`,S.hp,`<button class="du-btn du-btn--primary b" ${b&&S.hp<100?'':'disabled'} onclick="repair()">Javítás – ${ft(BP.armC())}</button>`)+worn(row,b)+'</div>'}
// a fúrófej és a lánctalp kopása ugyanazon a lapon
function worn(row,b){let h='';if(W.BIT&&BIT.rc){const c=BIT.rc();h+=row('{i:nut}','Fúrófej',`Kopás ${nf(S.hw,1)}%`,100-S.hw,`<button class="du-btn du-btn--primary b" ${b&&S.hw>0&&S.cash>=c?'':'disabled'} onclick="BIT.repair(-1)">Javítás – ${ft(c)}</button>`)}
 if(W.WEAR){const c=WEAR.cost(),t=WEAR.tk();h+=row('{i:track}','Lánctalp',`Kopás ${nf(t,1)}%`,100-t,`<button class="du-btn du-btn--primary b" ${b&&t>0&&S.cash>=c?'':'disabled'} onclick="WEAR.repair()">Felújítás – ${ft(c)}</button>`)}return h}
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
 try{add('h','{i:shield}','páncél '+Math.round(S.hp)+'%',S.hp<99.95,BP.armC(),()=>repair(),'g')}catch(e){}
 try{const f=calc().f,m=FRNG.full(),miss=m-S.fuel;add('t','{i:fuel}','tank '+Math.round(FRNG.lvl()*100)+'%',miss>m*.005,miss*f.p*(W.SRF?SRF.disc('fu'):1),()=>FRNG.top(),'g')}catch(e){}
 try{if(W.BIT&&BIT.rc)add('f','{i:nut}','fúrófej kopás '+Math.round(S.hw)+'%',S.hw>.5,BIT.rc(),()=>BIT.repair(-1),'g')}catch(e){}
 try{if(W.WEAR)add('l','{i:track}','lánctalp kopás '+Math.round(WEAR.tk())+'%',WEAR.tk()>.5,WEAR.cost(),()=>WEAR.repair(),'g')}catch(e){}
 try{if(W.GEN){const g=GN[S.u.g];if(g&&g[4]){const fu=F[g[3]];add('g','{i:bolt}','generátor '+Math.round(S.gf/g[4]*100)+'%',g[4]-S.gf>g[4]*.005,(g[4]-S.gf)*fu.p,()=>GEN.fill(1),'g')}}}catch(e){}
 return L};
// minden tétel sorban (páncél, tank, fúrófej, lánctalp, generátor) – ami a pénzből kijön; egyetlen összegző üzenet
BP.fixAll=function(){if(!base())return toast('{i:wrench} A szerviz csak a bázison (a felszínen) érhető el.');const L=BP.svcList();if(!L.length)return toast('{i:check} Minden rendben – nincs mit javítani.');
 const c0=S.cash,done=[],t0=W.toast;try{W.toast=()=>{};for(const it of L){const m=S.cash;try{it.fn()}catch(e){}if(S.cash<m-.5||!BP.svcList().some(q=>q.k===it.k))done.push(it.ic)}}finally{W.toast=t0}
 const sp=Math.round(c0-S.cash),left=BP.svcList();try{if(W.hiss)hiss(.25)}catch(e){}
 toast(done.length?'{i:wrench} Szerviz kész: '+done.join(' ')+' – '+ft(sp)+(left.length?' · pénz híján kimaradt: '+left.map(q=>q.ic).join(' '):''):'{i:coin} Nincs elég pénzed a szervizre.');view()};
BP.qs=function(){const L=BP.svcList(),b=base(),tot=L.reduce((a,q)=>a+q.c,0);return W.WSP?WSP.svc(L,b,tot):''};
// figyelmet kérő alfülek: pont a fül nevén (ne kelljen végigkattintgatni)
BP.attn=function(){const a={};for(const q of BP.svcList())a[q.tab]=1;if(W.BCH){if(BCH.todo(0,1))a.f=1;if(BCH.todo(1))a.m=1}return a};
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
const SUBS=[['g','Gépészet','Engine'],['f','Fúrófej','Drill bits'],['m','Modulok','Modules']];
BP.html=function(){const b=base(),at=BP.attn(),tm=!!(W.TST&&TST.on);if(!SUBS.some(x=>x[0]===BP.sub))BP.sub='g';if(!BP.part(BP.sel))BP.sel='d';
 const tabs=`<div class="mwT" role="tablist">${SUBS.map(([k,hu,en])=>`<button role="tab" aria-selected="${BP.sub===k}" class="du-ctl mwTb${BP.sub===k?' on':at[k]?' ntf':''}" onclick="BP.tab('${k}')"><span>${L(hu,en)}</span></button>`).join('')}</div>`;
 /* a fülek állnak; a Gépészet és a Fúrófej görgetés nélkül kitölti a helyet (.mw), a Modulok listája belül görget (.wsB) */
 const body=(h,c)=>tabs+(c==='mw'?`<div class="mw"><div class="mwI">${h}</div>${tm?'':over(b)}</div>`:`<div class="wsB${c?' '+c:''}">${h}</div>`);
 if(BP.sub==='f'&&W.BTR)return body(BTR.html(b),'mw');
 if(BP.sub==='m')return body((W.BCH?BCH.html(1):'')+BP.extras.filter(f=>cat(f)==='m').map((f,k)=>BP.wrap(f(),'x'+k,W.LVB?LVB.forFn(f):'')).join(''));
 const keys=BP.keys(),tot=Math.round(BP.parts.reduce((a,q)=>a+(S.u[q.k]||0)/(q.t().length-1),0)/BP.parts.length*100),p=BP.part(BP.sel),n=keys.indexOf(p.k)+1;
 if(!tm&&W.WSP)return parts(body,keys,tot,b);
 /* v7.25: modul-kártya – szám, sík ikon (data/wscards.js), fő érték, név, szint és szintsáv, állapot % (a meghajtásnak nincs: nincs kitalált százalék) */
 const C=W.WSCARDS,en=L(0,1),fv=(u,v)=>u==='kg'?fk(v):nf(v)+' '+u;
 const chip=(q,k,li,lm,val,stp)=>{const sl=C&&C.ST[q.k]?C.ST[q.k][en]:'';return`<button class="du-tile bpc${q.k===p.k?' sel':''}" style="--c:${q.c}" onclick="BP.pick('${q.k}')" aria-label="${k+1}. ${q.s} – ${li+1}/${lm+1}${stp!=null?' – '+stp+'% '+sl:''}"><span class="bpk"><i class="bpn">${k+1}</i><em class="bpv">${val}</em></span><svg class="bpi" viewBox="1 3 30 26" aria-hidden="true">${C?C.ICON[q.k]||'':''}</svg><span class="bpnm2">${q.s}</span><span class="bplv"><small class="lvn">${li+1}/${lm+1}</small><small class="bpdt">${dots(li,lm)}</small></span><small class="bpst">${stp!=null?`<span class="bpsv">${stp}%</span><i class="bpsl"> ${sl}</i>`:'&nbsp;'}</small></button>`};
 const pv=q=>{const t=q.t(),i=S.u[q.k]||0;let v='';try{v=fv(q.u,q.v(t[i]))}catch(e){}let c=null;try{const d=q.cond&&q.cond();if(d&&Number.isFinite(d.p))c=Math.round(Math.max(0,Math.min(100,d.p)))}catch(e){}return chip(q,BP.parts.indexOf(q),i,t.length-1,v,c)};
 let chips=BP.parts.map(pv).join('');if(W.TRK){const o=TRK.st();let w=0;try{w=W.WEAR?Math.round(Math.max(0,Math.min(100,WEAR.tk()))):0}catch(e){}chips+=chip(BP.trk,BP.parts.length,o.m,TRK.MAT.length-1,'+'+Math.round((TRK.spd()-1)*100)+'% '+L('seb.','spd'),w)}
 /* v7.25.2 Tesztüzem: a rajz helyén a valódi gép (js/meltfx.js – szintváltás, izzás, olvadás, robbanás) */
 if(W.BPD&&!tm)setTimeout(()=>{try{BPD.paint()}catch(e){if(W.DBG)DBG.err='bpdraw: '+(e.message||e)}},0);/* a vásznak a beillesztés után festődnek */
 const draw=drawing(tm,tot,p);
 return body(`<div class="bpg"><div class="bpL">${draw}<div class="bpcs">${chips}</div></div>${p.k==='l'?trkPanel(n,b):partPanel(p,n,b)}</div>`,'wsG')};
// a teljes gép műszaki rajza (Tesztüzemben a valódi gép)
function drawing(tm,tot,p){return`<div class="bpw"><div class="bpTt">M.E.D.V.E. // <span>${tm?L('TESZTÜZEM – VALÓDI GÉP','TEST MODE – REAL MACHINE'):L('MŰSZAKI ÁTTEKINTÉS','TECHNICAL OVERVIEW')}</span></div><div class="bpbox" style="${!tm&&W.BPM?BPM.css()+';':''}--ar:${W.WSDATA?((W.WSDATA.X1-W.WSDATA.X0)/(W.WSDATA.Y1-W.WSDATA.Y0)).toFixed(3):1.75}">${tm?'<canvas id="tstC" class="bpcv tstV" aria-hidden="true"></canvas>':`<canvas id="bpdC" class="bpcv" aria-hidden="true"></canvas><canvas id="bpdS" class="bpcv bpcvS" style="--g:${p.c}" aria-hidden="true"></canvas>${W.BPM?BPM.html():''}${svg()}`}</div><div class="bpo" title="${L('Gép fejlettsége','Machine progress')}">${L('Fejlettség','Progress')} <b>${tot}%</b><div class="bps"><i style="width:${tot}%"></i></div></div></div>`}
/* v8.73: a Gépészet nézete: felül mindig a teljes gép, rajta a kiválasztott alkatrész fénylik; alatta a hét kis kép és az alkatrész lapja (ui/screens/wsparts.js) */
BP.info=(k,b)=>k==='l'?trkInfo(b):partInfo(BP.part(k),b);
function parts(body,keys,tot,b){const Q=keys.map(k=>BP.info(k,b));
 const q=BP.all?null:Q[keys.indexOf(BP.sel)],lv=!!(W.WBAY&&WBAY.live());if(typeof setTimeout==='function')setTimeout(()=>{try{if(W.BPD&&!lv)BPD.paint();WSP.fit()}catch(e){if(W.DBG)DBG.err='bpdraw: '+(e.message||e)}},0);
 return body(`<section class="mwP">${WSP.scene(lv?'':drawing(false,tot,BP.part(BP.sel)),q)}${WSP.thumbs(Q)}${q?WSP.part(q):WSP.whole(tot,Q.some(q=>q.can),BP.qs())}</section>`,'mw')}
// felugró lap a fül fölött: szerviz, az alkatrész vagy a fúrófej részletei
function over(b){if(!BP.sheet||!W.WSP)return'';if(BP.sub==='f')return WSP.sheet(L('Részletek','Details'),BTR.more(b));if(BP.sheet==='s')return WSP.sheet(L('Szerviz','Service'),svc());
 return BP.sel==='l'&&W.TRK?WSP.sheet(L('Lánctalp','Tracks'),TRK.html()):WSP.sheet(nmS(BP.part(BP.sel)),BP.info(BP.sel,b).det)}
/* v8.10: hány alkatrész fejlesztésére futja most (a menügomb zöld száma) */
const matOk=(k,l)=>!W.UMT||UMT.ok(k,l);// v8.19: megvan-e az alapanyag a szinthez
BP.canN=()=>{let n=0;for(let i=0;i<BP.parts.length;i++){const p=BP.parts[i],nx=p.k!=='l'&&p.t?p.t()[(S.u[p.k]||0)+1]:null;if(nx&&S.cash>=nx.at(-1)&&matOk(p.k,(S.u[p.k]||0)+1))n++}if(W.TRK){const o=TRK.st(),q=TRK.MAT[o.m+1];if(q&&!(q.ash&&!o.ash)&&(o.own.includes(o.m+1)||S.cash>=Math.round(q.p*TRK.disc())))n++}return n};
const nmS=p=>String(p.n).replace(/ \([^)]*\)$/,'');
/* v7.25: a kiválasztott modul sora – név, szint (most -> következő), egy fejlesztés gomb; a Most/Következő táblázat és az állapot a „Részletek” lenyitóban (az állapota újrarajzolást is túléli) */
BP.dx=false;
const head=(p,n,lvl,btn)=>`<div class="bph"><div class="bphL"><b>${ic(PIC[p.k]||'gear')}${n}. ${p.n}</b><span>${lvl}</span></div>${btn}</div>`;
const upBtn=(on,fn,lab,price)=>`<button class="du-btn du-btn--primary b bpbuy${on?' ntf':''}" ${on?'':'disabled'} onclick="${fn}">${ic('up')}<span>${lab}${price!=null?`<small>${ft(price)}</small>`:''}</span></button>`;
const maxB=()=>`<div class="bpmax ok"><b>${L('Maximális szint','Maximum level')} {i:check}</b></div>`;
const det=h=>`<details class="bpx"${BP.dx?' open':''} ontoggle="BP.dx=this.open"><summary>${L('Részletek','Details')}</summary>${h}</details>`;
const lvt=(i,mx,nx)=>L(`${i+1}/${mx+1}. szint`,`Level ${i+1}/${mx+1}`)+(nx?` {i:arr} <em class="nx">${i+2}/${mx+1}</em>`:'');
/* v7.25.1: a szint anyaga (szintszín, data/lvcol.js) a fúrófejnél, a páncélnál és a lánctalpnál – ugyanaz a szín, mint a rajzon és a játékban */
const mat=(k,lv)=>W.LVT&&(k==='f'||k==='h'||k==='l')?` <i class="bpmat" style="--m:${LVT.fill(k,lv)}">${L('Anyag','Material')}: ${LVT.name(k,lv)}</i>`:'';
function partPanel(p,n,b){const t=p.t(),i=S.u[p.k]||0,mx=t.length-1,nx=t[i+1],price=nx?nx.at(-1):0,cd=p.cond?p.cond():null;
 const tm=!!(W.TST&&TST.on),btn=tm?'':nx?upBtn(b&&S.cash>=price&&matOk(p.k,i+1),'BP.buy()',L('Fejlesztés','Upgrade'),price):maxB();
 const why=tm?TST.ctl(p.k):whyP(nx,b,price);
 return`<div class="bpd" style="--c:${p.c}">${head(p,n,lvt(i,mx,nx)+mat(p.k,i),btn)}${why}${det(cmpTable(p,t[i],nx)+condP(cd)+`<div class="mu bpfx">${p.fx}</div>`)}${W.TST?TST.btn():''}</div>`}
const m3=e=>nf(FOLD.inner(e[1]))+' m³';// a raktér belső helye a hajtogatott térrel (core/physics/fold.js)
// egy modul minden adata a kártyákhoz: szint, ár, megvehető-e, sorok (címke, most, következő), típus, állapot %, gomb, teljes tábla
function partInfo(p,b){const t=p.t(),i=S.u[p.k]||0,mx=t.length-1,nx=t[i+1],price=nx?nx.at(-1):null,mt=nx&&W.UMT?UMT.row(p.k,i+1):null,can=!!nx&&b&&S.cash>=price&&(!mt||mt.ok),one=(p.lab||[]).length===1,v=e=>p.u==='kg'?fk(p.v(e)):nf(p.v(e))+' '+p.u;
 let cp=null;const cd=p.cond?p.cond():null;if(cd&&Number.isFinite(cd.p))cp=Math.round(Math.max(0,Math.min(100,cd.p)));
 const A=one?[v(t[i])]:vals(p,t[i]),B=nx?(one?[v(nx)]:vals(p,nx)):[];
 return{k:p.k,n:nmS(p),s:p.s,c:p.c,i,mx,price,can,mt,cp,next:!!nx,val:A[0],type:t[i][0]+mat(p.k,i),rows:A.map((a,j)=>[(p.lab||[])[j]||'',a.replace(/^η /,''),B[j]&&B[j].replace(/^η /,'')]).concat(p.k==='c'&&W.FOLD?[['Belül',m3(t[i]),nx?m3(nx):'']]:[]),lvl:lvt(i,mx),
  act:nx?{on:can,fn:'BP.buy()',lab:L('Fejlesztés','Upgrade'),price}:null,why:whyP(nx,b,0),/* a hiányzó pénzt és anyagot a lista mutatja */
  det:cmpTable(p,t[i],nx)+condP(cd)+`<div class="mu bpfx">${p.fx}</div>`}}
const condP=cd=>cd?`<div class="bpcd"><span>${cd.l}</span><b>${Math.round(cd.p)}%</b><div class="bar bpb"><i style="width:${Math.max(0,Math.min(100,cd.p))}%"></i></div></div>`:'';
const whyP=(nx,b,price)=>nx&&!b?`<div class="mu bad bpm">${L('Fejleszteni csak a bázison lehet.','Upgrades only at base.')}</div>`:nx&&S.cash<price?`<div class="mu bad bpm">${L('Nincs elég pénzed.','Not enough money.')}</div>`:'';
/* a lánctalp sora: a következő anyag (js/tracks.js MAT), kopás és felújítás (js/wear.js); a kinézet és a kovácsolás a Részletek lapján (TRK.html) */
function trkInfo(b){const o=TRK.st(),M=TRK.MAT,m=M[o.m],ni=o.m+1,q=M[ni]&&!(M[ni].ash&&!o.ash)?M[ni]:null,own=!!q&&o.own.includes(ni),price=q?Math.round(q.p*TRK.disc()):0,
  w=W.WEAR?Math.max(0,Math.min(100,WEAR.tk())):0,wc=W.WEAR?WEAR.cost():0,P=v=>Math.round(v*100),p=BP.trk;
 const row=(l,a,c)=>`<tr><td>${l}</td><td>${a}</td>${q?`<td class="nx">${c}</td>`:''}</tr>`;
 const tb=`<table class="bpt"><tr><th></th><th>${L('Most','Now')}</th>${q?`<th>{i:arr} ${L('Következő','Next')}</th>`:''}</tr>`+row(L('Típus','Type'),trs(m.n),q?trs(q.n):'')+
  row(L('Tapadás','Grip'),'+'+Math.round((TRK.mu()-1)*100)+'%',q?'+'+P(q.mu)+'%':'')+row(L('Kopásarány','Wear rate'),Math.round(TRK.wr()*100)+'%',q?P(q.wr)+'%':'')+
  row(L('Sebesség','Speed'),'+'+Math.round((TRK.spd()-1)*100)+'%',q?'+'+P(q.sp-1)+'%':'')+row(L('Hőtűrés','Heat tolerance'),TRK.heat()+' °C',q?q.heat+' °C':'')+'</table>';
 const tm=!!(W.TST&&TST.on),act=q?own?{on:b,fn:`BP.trk2(${ni})`,lab:L('Felszerel','Fit')}:{on:b&&S.cash>=price,fn:`BP.trk2(${ni})`,lab:L('Fejlesztés','Upgrade'),price}:null,btn=tm?'':act?upBtn(act.on,act.fn,act.lab,act.price):maxB();
 const fix=w>0?`<button class="du-btn du-btn--secondary b bpfix" ${b&&S.cash>=wc?'':'disabled'} onclick="WEAR.repair();view()">${ic('wrench')}${L('Felújítás','Refurbish')} – ${ft(wc)}</button>`:'';
 const why=tm?TST.ctl('l'):q&&!b?`<div class="mu bad bpm">${L('Cserélni csak a bázison lehet.','Swapping only at base.')}</div>`:'';
 const pp=v=>'+'+Math.round(v*100)+'%';
 return{k:'l',n:p.n,s:p.s,c:p.c,i:o.m,mx:M.length-1,price:q&&!own?price:null,can:!!q&&b&&(own||S.cash>=price),cp:Math.round(w),next:!!q,q,val:'',type:trs(m.n)+mat('l',o.m),lvl:lvt(o.m,M.length-1),btn,act,why,
  rows:[[L('Tapadás','Grip'),pp(TRK.mu()-1),q?pp(q.mu):''],[L('Sebesség','Speed'),pp(TRK.spd()-1),q?pp(q.sp-1):''],[L('Hőtűrés','Heat tolerance'),TRK.heat()?TRK.heat()+' °C':'–',q?q.heat+' °C':'']],
  det:tb+`<div class="bpcd${fix?' fx':''}"><span>${L('Lánctalp kopása','Track wear')}</span><b>${Math.round(w)}%</b><div class="bar bpb"><i style="width:${w}%"></i></div>${fix}</div>`}}
function trkPanel(n,b){const q=trkInfo(b);return`<div class="bpd" style="--c:${q.c}">${head(BP.trk,n,lvt(q.i,q.mx,q.q)+mat('l',q.i),q.btn)}${q.why}${det(q.det)}${W.TST?TST.btn():''}</div>`}
// stílus: ui/screens/workshop.css, wsparts.css
})(typeof window!=='undefined'?window:globalThis);
