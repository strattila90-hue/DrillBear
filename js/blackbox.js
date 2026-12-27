/* DrillUp Core Quest – fekete doboz: „[tape] Mi történt?” – leírja, HOGYAN és MIÉRT pusztult el (vagy veszett el) a gép.
   • Felvétel: másodpercenként egy minta (mélység, páncél, üzemanyag, hő- és nyomásterhelés, zuhanás, fék) az utolsó 90 mp-ről – csak memóriában.
   • A végzetes pillanatban (DMG.explode: robbanás / NET.crash: becsapódás / strand: üzemanyag) a felvétel lefagy és jelentés készül:
     mi történt, hogyan vezetett oda (idővonal, grafikon, az utolsó üzenetek), miért (a kiváltó ok számokkal), és mit tegyél legközelebb.
   • A jelentés a mentésbe kerül (S.bb – az újrakezdést is túléli). Utána a Fúrás nézet tetején „[tape] Mi történt?” gomb jelenik meg,
     amíg meg nem nézed; később a Tudás fülön is elérhető.
   A jelentés szövege magyar vagy angol (I18N.lang szerint). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('blackbox');
const cl=(v,a,b)=>v<a?a:v>b?b:v,EN=()=>!!(W.I18N&&I18N.lang!=='hu'),L=(hu,en)=>EN()?en:hu;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fm=m=>DPT.fmt(m);
const fP=g=>{g=+g||0;return g>=1?g.toFixed(g>=100?0:1).replace('.',W.I18N?I18N.dc:',')+' GPa':Math.round(g*1000)+' MPa'};
const n0=v=>Math.round(+v||0);
const BB={buf:[],acc:0,MAX:90,
 // ---- felvétel ----
 sample(){if(typeof S==='undefined')return null;let Tm=0,P=0,hT=1,hP=1;try{const c=calc(),h=H[S.u.h];Tm=c.Tm;P=c.P;hT=h[1];hP=h[2]}catch(e){}
  const net=W.NET||{};return{t:Date.now(),d:+S.depth||0,x:+S.x||0,hp:cl(+S.hp||0,0,100),fu:+S.fuel||0,T:Tm,P,hT,hP,r:S.depth>0?Math.max(Tm/hT,P/hP):0,st:S.st,f:net.falling?1:0,v:Math.abs(+net.vz||0),bk:W.BK&&BK.on?1:0}},
 tick(dt){BB.acc+=dt||0;if(BB.acc<1)return;BB.acc=0;const s=BB.sample();if(!s)return;BB.buf.push(s);if(BB.buf.length>BB.MAX)BB.buf.shift()},
 // ---- a végzetes pillanat ----
 cap(kind,why,info){try{if(typeof S==='undefined')return null;const now=BB.sample();if(now)BB.buf.push(now);
   const u=Object.assign({},S.u||{}),set=S.set||{};let need=0;try{need=calc().need}catch(e){}
   // a grafikonhoz és az idővonalhoz legfeljebb 30 pont (az utolsó 90 mp-ből)
   const b=BB.buf.slice(-90),step=Math.max(1,Math.ceil(b.length/30)),sm=b.filter((_,i)=>(b.length-1-i)%step===0).map(s=>({t:s.t,d:s.d,hp:s.hp,r:s.r,fu:s.fu,f:s.f,v:s.v}));
   const rep={k:kind,why:String(why||''),t:Date.now(),d:+S.depth||0,x:+S.x||0,rec:+S.max||0,u,abk:set.abk?1:0,auto:set.auto?1:0,bk:W.BK&&BK.on?1:0,
    fu:+S.fuel||0,need,info:info||{},smp:sm,log:(Array.isArray(S.log)?S.log:[]).slice(0,10).map(String),ov:BB.over(b),hp0:b.length?b[0].hp:100,seen:0,n:(Array.isArray(S.tb)?S.tb.length:0)+(kind==='lost'?0:1)};
   S.bb=rep;BB.buf=[];return rep}catch(e){if(W.DBG)DBG.err='blackbox: '+(e.message||e);return null}},
 // mióta volt folyamatosan túlterhelve a páncél (hő / nyomás) a vég előtt (mp), és mennyi páncélt vitt el
 over(b){let i=b.length-1;if(i<0||!(b[i].r>1))return{s:0,hp:0};while(i>0&&b[i-1].r>1)i--;return{s:Math.round((b[b.length-1].t-b[i].t)/1000),hp:Math.round(b[i].hp-b[b.length-1].hp)}},
 tap(px,py,T){if(!T||!(px>=T.x&&px<=T.x+T.w&&py>=T.y&&py<=T.y+T.h))return false;return BB.open()},
 get(){const r=typeof S!=='undefined'&&S.bb;return r&&typeof r==='object'&&!Array.isArray(r)&&r.k?r:null},
 // ---- elemzés: mi, hogyan, miért, mit tegyél ----
 analyze(r){const I=r.info||{},u=r.u||{},out={title:'',what:'',how:[],why:[],tips:[]};const sh=(typeof H!=='undefined'&&H[u.h])||null,nx=(typeof H!=='undefined'&&H[(u.h|0)+1])||null;
  const at=L(fm(r.d)+' mélyen',' at '+fm(r.d)+' depth'),dur=r.ov&&r.ov.s?r.ov.s:0;
  if(r.k==='heat'){const tR=I.hT?I.Tm/I.hT:0,pR=I.hP?I.P/I.hP:0,hot=tR>=pR;
   out.title=L('{i:blast} A gép felrobbant – '+(hot?'túlhevült':'összenyomta a nyomás'),'{i:blast} The machine exploded – '+(hot?'it overheated':'crushed by pressure'));
   out.what=L('A páncél '+at+' elvesztette a védőképességét, a gép felrobbant.','The armor lost its protection'+at+' and the machine exploded.');
   out.why.push(L('Ott a kőzet '+n0(I.Tm)+' °C forró és '+fP(I.P)+' nyomású volt, a páncélod ('+(sh?sh[0]:'?')+') legfeljebb '+n0(I.hT)+' °C-ot és '+fP(I.hP)+'-t bír.',
    'The rock there was '+n0(I.Tm)+' °C hot at '+fP(I.P)+', your armor ('+(sh?sh[0]:'?')+') withstands at most '+n0(I.hT)+' °C and '+fP(I.hP)+'.'));
   out.why.push(L((hot?'A hő':'A nyomás')+' '+Math.round(Math.max(tR,pR)*100-100)+'%-kal lépte túl a határt – minél nagyobb a túllépés, annál gyorsabban fogy a páncél.',
    'The '+(hot?'heat':'pressure')+' exceeded the limit by '+Math.round(Math.max(tR,pR)*100-100)+'% – the bigger the overload, the faster the armor wears.'));
   if(dur)out.how.push(L('A páncél az utolsó '+dur+' mp-ben folyamatosan túlterhelt volt (HŐTERHELÉS piros), ez alatt '+r.ov.hp+'%-ot veszített.','The armor was overloaded for the last '+dur+' s (HEAT LOAD red) and lost '+r.ov.hp+'% meanwhile.'));
   if(r.hp0<95)out.how.push(L('Már sérülten érkeztél: másfél perccel előtte a páncél csak '+n0(r.hp0)+'%-os volt.','You arrived already damaged: 90 s earlier the armor was at '+n0(r.hp0)+'% only.'));
   out.tips.push(L('Ha a HŐTERHELÉS sáv pirosba fordul, azonnal fordulj vissza ({i:home}) – a páncél csak addig bírja.','When the HEAT LOAD bar turns red, head back at once ({i:home}) – the armor only lasts so long.'));
   if(nx)out.tips.push(L('Fejleszd a páncélt a műhelyben: a következő ('+nx[0]+') '+n0(nx[1])+' °C-ot és '+fP(nx[2])+'-t bír.','Upgrade the armor in the Workshop: the next one ('+nx[0]+') withstands '+n0(nx[1])+' °C and '+fP(nx[2])+'.'));
   if(r.hp0<95)out.tips.push(L('Indulás előtt javíttasd 100%-ra a páncélt a műhelyben.','Repair the armor to 100% in the Workshop before you set out.'))}
  else if(r.k==='impact'){const v=+I.v||0,tol=+I.tol||0;
   out.title=L('{i:blast} A gép szétroncsolódott – túl gyors becsapódás','{i:blast} The machine was wrecked – impact too fast');
   out.what=L('Szabadesés után '+v.toFixed(1).replace('.',typeof I18N!=='undefined'?I18N.dc:',')+' m/s sebességgel csapódtál be '+at+'; a váz és a pajzs nem bírta, a gép felrobbant.','After a free fall you hit the ground at '+v.toFixed(1)+' m/s'+at+'; the frame and armor gave in and the machine exploded.');
   out.why.push(L('A páncélod ('+(sh?sh[0]:'?')+') kb. '+tol+' m/s becsapódást visel el sérülés nélkül – a sebességed ennek '+Math.round(tol?v/tol*100:0)+'%-a volt.','Your armor ('+(sh?sh[0]:'?')+') survives about '+tol+' m/s without damage – your speed was '+Math.round(tol?v/tol*100:0)+'% of that.'));
   if(I.fd)out.why.push(L('A zuhanás '+fm(I.fd)+' hosszú volt.','The fall was '+fm(I.fd)+' long.'));
   if(!I.bk)out.how.push(L('A ZUHANÓFÉK KI volt kapcsolva, így semmi sem fogta meg a gépet az aknában.','The FALL BRAKE was OFF, so nothing caught the machine in the shaft.'));
   if(!r.abk)out.how.push(L('Az automata fékasszisztens ki volt kapcsolva.','The automatic brake assist was off.'));
   if(r.hp0<95)out.how.push(L('A páncél már a zuhanás előtt sérült volt ('+n0(r.hp0)+'%).','The armor was already damaged before the fall ('+n0(r.hp0)+'%).'));
   out.tips.push(L('Szabadesésnél kapcsold BE a ZUHANÓFÉKET (vagy nyomd a B billentyűt) – a karok megállítják a gépet az aknában.','In a free fall switch the FALL BRAKE ON (or press B) – the arms stop the machine in the shaft.'));
   if(!r.abk)out.tips.push(L('Kapcsold be a fékautomatát (AUTO gomb a fékkar fölött): a talaj közelében magától lassít.','Turn on the automatic brake (AUTO button above the brake lever): it slows down near the ground by itself.'));
   if(nx)out.tips.push(L('Erősebb páncéllal ('+nx[0]+') nagyobb becsapódást is túlélsz.','A stronger armor ('+nx[0]+') survives harder impacts.'))}
  else if(r.k==='fuel'){
   out.title=L('{i:fuel} A gép elveszett – kifogyott az üzemanyag','{i:fuel} The machine was lost – out of fuel');
   out.what=L('Az üzemanyag '+at+' elfogyott; a gép a mélyben ragadt, a rakomány és a fejlesztések odavesztek (a pénzed megmaradt).','The fuel ran out'+at+'; the machine got stuck in the depths, cargo and upgrades were lost (your money was kept).');
   if(r.need>0)out.why.push(L('A visszaúthoz kb. '+n0(r.need)+' egységnyi üzemanyag kellett volna.','The way back would have needed about '+n0(r.need)+' units of fuel.'));
   const s=r.smp||[],f0=s.length?s[0].fu:0;if(f0>0)out.how.push(L('Másfél perccel előtte még '+n0(f0)+' egység volt a tartályban – a fúrás és a menet elfogyasztotta.','90 s earlier there were still '+n0(f0)+' units in the tank – drilling and driving used it up.'));
   if(!r.auto)out.how.push(L('Az automatikus visszatérés ki volt kapcsolva, így a gép nem fordult vissza a tartalék-határnál.','Automatic return was off, so the machine did not turn back at the reserve limit.'));
   out.tips.push(L('Figyeld az ÜZEMANYAG kijelzőt: ha a visszaúthoz szükséges mennyiség közelébe ér, indulj haza ({i:home}).','Watch the FUEL display: when it nears what the way back needs, head home ({i:home}).'));
   out.tips.push(L('Nagyobb tartály a műhelyben: hosszabb utakat bírsz ki.','A bigger tank in the Workshop lets you make longer trips.'))}
  else if(r.k==='crush'){const dn=Math.round((+I.dnt||0)*100),pc=Math.floor((+I.q||0)*100);
   out.title=L('{i:press} A gép összeroppant','{i:press} The machine was crushed');
   out.what=L('A kőzet nyomása '+at+' nagyobb lett, mint amennyit a meggyengült szerkezet elbírt, a gép összeroppant.','The rock pressure'+at+' exceeded what the weakened structure could take, and the machine was crushed.');
   out.why.push(L('A kőzet nyomása '+fP(I.P)+' volt, a szerkezet már csak '+fP(I.cap)+'-t bírt (terhelés: '+pc+'%).','The rock pressure was '+fP(I.P)+' while the structure could only take '+fP(I.cap)+' (load: '+pc+'%).'));
   if(I.hp<95)out.why.push(L('A páncél csak '+n0(I.hp)+'%-os volt, ezért kevesebbet bírt.','The armor was at only '+n0(I.hp)+'%, so it could take less.'));
   if(dn)out.why.push(L('A héj horpadása további '+dn+'%-kal gyengítette a szerkezetet.','Dents in the hull weakened the structure by another '+dn+'%.'));
   if(I.tR>1)out.why.push(L('A hőtűrésnél forróbb kőzetben a héj meglágyult.','The rock was hotter than the heat limit, so the hull softened.'));
   if(!r.abk)out.how.push(L('Az automata fékasszisztens ki volt kapcsolva.','The automatic brake assist was off.'));
   out.tips.push(L('Koppints fent a kis gépre: a szerkezeti terhelés 80% fölött már veszélyes, ilyenkor fordulj vissza.','Tap the small machine at the top: a structural load above 80% is dangerous, so turn back.'));
   out.tips.push(L('Indulás előtt javíttasd 100%-ra a páncélt a műhelyben.','Repair the armor to 100% in the Workshop before you set out.'));
   if(!r.abk)out.tips.push(L('Kapcsold be a fékautomatát (AUTO gomb a fékkar fölött): a talaj közelében magától lassít.','Turn on the automatic brake (AUTO button above the brake lever): it slows down near the ground by itself.'));
   if(nx)out.tips.push(L('Erősebb páncéllal ('+nx[0]+') nagyobb nyomást is elbírsz.','A stronger armor ('+nx[0]+') withstands higher pressure.'))}
  else if(r.k==='core'){const n1=v=>v.toFixed(1),dc=s=>s.replace('.',typeof I18N!=='undefined'?I18N.dc:',');
   if(I.w>0){const a=n1(+I.w),m=n1(+I.mb||0);out.why.push(L('A robbanás ereje '+dc(a)+' kilotonna volt, '+dc(m)+' magnitúdójú rengést keltett.','The blast yielded '+dc(a)+' kilotons and caused a magnitude '+dc(m)+' quake.'));if(I.r>0)out.how.push(L('A helyén kb. '+Math.round(I.r*2)+' m széles üreg maradt, az új géppel megtalálhatod.','It left a cavity about '+Math.round(I.r*2)+' m wide that you can find with the new machine.'))}
   out.title=L('{i:blast} A gép felrobbant – elkopott a fúrófej','{i:blast} The machine exploded – the drill bit wore out');
   out.what=L('A fúrófej '+at+' teljesen elkopott, a hajtómű megszaladt, és a motor nem állt le időben.','The drill bit wore out completely'+at+', the core ran away and the engine was not shut down in time.');
   out.tips.push(L('Ha elindul a visszaszámlálás, azonnal állítsd le a motort. Utána a gép a kész járatokban még haza tud menni.','When the countdown starts, shut down the engine at once. The machine can still drive home through finished tunnels.'));
   out.tips.push(L('75%-os kopás fölött menj haza, és cseréld vagy javítsd a fúrófejet.','Above 75% wear head home and replace or repair the drill bit.'))}
  else{out.title=L('{i:blast} A gép elpusztult','{i:blast} The machine was destroyed');out.what=L(esc(r.why)+' ('+fm(r.d)+')',esc(r.why)+' ('+fm(r.d)+')')}
  if(r.k!=='fuel'){out.how.push(L('A legénység az utolsó pillanatban mentődrónnal a felszínre jutott.','The crew reached the surface in the rescue drone at the last moment.'));if(r.x!=null)out.how.push(L('A régi gép roncsa a mélyben maradt: az új géppel megtalálhatod.','The wreck of the old machine is still down there: you can find it with the new one.'));out.how.push(L('Mindent elvesztettél, a játék elölről indult. A rekordmélységed ('+fm(r.rec)+') a felszíni emlékhelyen olvasható.','You lost everything and the game restarted. Your record depth ('+fm(r.rec)+') is on the memorial at the surface.'))}
  return out},
 // ---- megjelenítés ----
 chart(r){const s=r.smp||[];if(s.length<2)return'';const W0=300,H0=90,t0=s[0].t,t1=s[s.length-1].t||t0+1,X=t=>((t-t0)/Math.max(1,t1-t0)*W0).toFixed(1);
  const dMax=Math.max(1,...s.map(p=>p.d)),dMin=Math.min(...s.map(p=>p.d)),Y=(v,a,b)=>(H0-(b>a?(v-a)/(b-a):.5)*(H0-6)-3).toFixed(1);
  const line=(f,c)=>`<polyline fill="none" stroke="${c}" stroke-width="2" points="${s.map(p=>X(p.t)+','+f(p)).join(' ')}"/>`;
  const show=r.k==='heat';return`<svg viewBox="0 0 ${W0} ${H0}" width="100%" style="background:var(--bg-app);border:var(--bw) solid var(--edge-bronze);border-radius:var(--radius-md);margin:6px 0" role="img" aria-label="${L('grafikon','chart')}">
   <line x1="0" x2="${W0}" y1="${Y(100,0,100)}" y2="${Y(100,0,100)}" stroke="#333" stroke-dasharray="3 3"/>
   ${line(p=>Y(p.hp,0,100),'#59d65a')}${show?line(p=>Y(Math.min(2,p.r),0,2),'#ff8a30'):''}${line(p=>Y(-p.d,-dMax,-dMin),'#4fb4ff')}${r.k==='fuel'?line(p=>Y(p.fu,0,Math.max(1,s[0].fu)),'#e8c040'):''}</svg>
   <div class="mu" style="font-size:var(--text-xs)">${L('Utolsó','Last')} ${Math.round((t1-t0)/1000)} ${L('mp','s')}: <span style="color:#59d65a">{i:stop} ${L('páncél','armor')}</span> · <span style="color:#4fb4ff">{i:stop} ${L('mélység (lefelé)','depth (down)')}</span>${show?` · <span style="color:#ff8a30">{i:stop} ${L('hőterhelés','heat load')}</span>`:''}${r.k==='fuel'?` · <span style="color:#e8c040">{i:stop} ${L('üzemanyag','fuel')}</span>`:''}</div>`},
 html(){const r=BB.get();if(!r)return'';const a=BB.analyze(r),dt=new Date(r.t);
  return`<h3>{i:tape} ${L('Fekete doboz','Black box')}</h3><div class="card"><b>${esc(a.title)}</b><br><span class="mu">${dt.toLocaleString(I18N.loc)} · ${fm(r.d)}</span><br><button class="du-btn du-btn--secondary bbOpen" onclick="BB.open()">{i:tape} ${L('Mi történt?','What happened?')}</button></div>`},
 report(r){const a=BB.analyze(r),li=x=>x.length?'<ul style="margin:4px 0 8px 18px;padding:0">'+x.map(t=>'<li style="margin:3px 0">'+esc(t)+'</li>').join('')+'</ul>':'';
  return`<button class="du-btn du-btn--secondary du-btn--icon du-btn--compact bbX" onclick="BB.close()" aria-label="${L('Bezár','Close')}">{i:close}</button><h3 style="margin:0 28px 6px 0">{i:tape} ${L('Mi történt?','What happened?')}</h3>
  <div style="font-weight:bold;color:var(--accent-hi);margin-bottom:4px">${esc(a.title)}</div><div>${esc(a.what)}</div>
  ${BB.chart(r)}
  ${a.how.length?`<h4 style="margin:8px 0 2px">{i:film} ${L('Hogyan történt','How it happened')}</h4>${li(a.how)}`:''}
  ${a.why.length?`<h4 style="margin:8px 0 2px">{i:lens} ${L('Miért','Why')}</h4>${li(a.why)}`:''}
  ${a.tips.length?`<h4 style="margin:8px 0 2px">{i:bulb} ${L('Legközelebb','Next time')}</h4>${li(a.tips)}`:''}
  ${r.log&&r.log.length?`<details><summary class="mu">${L('Az utolsó üzenetek','Last messages')}</summary><div class="mu" style="font-size:var(--text-xs)">${r.log.map(esc).join('<br>')}</div></details>`:''}
  <div style="text-align:center;margin-top:10px"><button class="du-btn du-btn--secondary" onclick="BB.close()">${L('Értem','Got it')}</button></div>`},
 open(){const r=BB.get();if(!r||typeof document==='undefined'||!document.createElement)return false;let m=document.getElementById&&document.getElementById('bbM');
  if(!m){m=document.createElement('div');m.id='bbM';m.className='upM';m.setAttribute&&m.setAttribute('role','dialog');if(m.addEventListener)m.addEventListener('click',e=>{if(e.target===m)BB.close()});m.style.zIndex='9600';m.style.paddingBottom='calc(74px + env(safe-area-inset-bottom))';document.body.appendChild(m)}
  m.innerHTML='<div class="upBox" style="position:relative;max-height:calc(100% - 8px)">'+BB.report(r)+'</div>';m.style.display='flex';if(W.HNG)HNG.open(m);r.seen=1;try{save()}catch(e){}BB.ui();return true},
 close(){try{const m=document.getElementById('bbM');if(m){m.style.display='none';if(W.HNG)HNG.close(m)}}catch(e){}},
 // a „[tape] Mi történt?” gomb a Fúrás nézetben, amíg a jelentést meg nem nézted
 ui(){if(typeof document==='undefined'||!document.getElementById||!document.createElement)return;const r=BB.get(),on=!!(r&&!r.seen&&(typeof tab==='undefined'||tab===0)&&!document.getElementById('mm')&&!(W.DMG&&DMG.B));
  let b=document.getElementById('bbB');if(!on){if(b)b.style.display='none';return}
  if(!b){b=document.createElement('button');b.id='bbB';b.className='du-btn du-btn--secondary';b.type='button';b.addEventListener('click',e=>{e.stopPropagation();BB.open()});document.body.appendChild(b);
   const st=document.createElement('style');st.textContent='#bbB{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 158px);transform:translateX(-50%);z-index:8600;padding:9px 16px;border-radius:22px;border:1px solid #e8b84a;background:linear-gradient(#5a3a12,#2a1a08);color:#ffe2a0;font:bold 15px var(--hd-font);box-shadow:0 4px 18px rgba(0,0,0,.6),0 0 0 0 rgba(232,184,74,.6);animation:bbP 1.8s infinite}@keyframes bbP{70%{box-shadow:0 4px 18px rgba(0,0,0,.6),0 0 0 12px rgba(232,184,74,0)}}#bbM .bbX{position:absolute;right:10px;top:8px;background:none;border:0;color:#e8d9b8;font-size:20px}';(document.head||document.body).appendChild(typeof LAYER==='function'?LAYER(st):st)}
  b.textContent='{i:tape} '+L('Mi történt?','What happened?');b.style.display='block'}
};
W.BB=BB;
// koppintás a sírkőre (felszín, a műhely mellett): a legutóbbi jelentés megnyitása
if(typeof document!=='undefined'&&document.addEventListener){let dn=null;document.addEventListener('pointerdown',e=>{dn=e.target&&e.target.id==='cv'?{x:e.clientX,y:e.clientY,t:Date.now()}:null},true);
 document.addEventListener('pointerup',e=>{if(!dn||!e.target||e.target.id!=='cv')return;const d=dn;dn=null;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>9||Date.now()-d.t>600)return;
  if(!BB.get()||!W.DMG||!DMG.tombR||(W.CAM&&CAM.z<.99)||(W.ZM&&(ZM.t>1||ZM.z>1.02))||(W.LOOK&&LOOK.busy()))return;
  const r=e.target.getBoundingClientRect(),D=W.DESK&&DESK.pt?DESK.pt:v=>v,p0=[D(e.clientX-r.left),D(e.clientY-r.top)],[px,py]=W.LOOK?LOOK.map(p0[0],p0[1]):p0,T=DMG.tombR;
  if(BB.tap(px,py,T))e.stopPropagation()},true)}
if(W.on){let ut=0;on('frame',dt=>{try{BB.tick(Math.min(dt||0,.5));ut+=dt||0;if(ut>.4){ut=0;BB.ui()}}catch(e){if(W.DBG)DBG.err='blackbox: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
