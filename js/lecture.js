/* Drill Up – Tanterem: pihenő gépnél egy gombbal induló előadás-mód (a cinematic mód felirataival és kamera-fókuszával).
   Tartalom: a gép részei a saját, aktuális adataiddal, lejtő- és tapadás-fizika, a Föld rétegei, vulkánok, a megtalált valós beszámolók.
   Csak megjelenít, a játékállapotot nem módosítja. Kilépés: koppintás (vagy vissza-gomb). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('lecture');
const cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const LEC={on:false,i:-1,list:[],bt:0,
 safe(f){try{return f()}catch(e){return null}},
 build(){const L=[],add=(e)=>{if(e&&e.t&&e.s){e.dur=e.dur||cl(8+e.s.length*.04,9,22);L.push(e)}};
  const mach=[],earth=[],story=[];
  mach.push(LEC.safe(()=>{const i=S.u.d,d=D[i],m=typeof mass==='function'?mass():1e5;return{k:'{i:gear}',sub:'A gép · Meghajtás',t:d[0],s:`Teljesítmény: ${d[1].toLocaleString(window.I18N?I18N.loc:'hu-HU')} MW, hatásfok ${Math.round(d[2]*100)}%. A gép tömege kb. ${Math.round(m/1000).toLocaleString(window.I18N?I18N.loc:'hu-HU')} tonna. Lejtőn a szükséges erő F = m·g·(gördülési ellenállás + meredekség): minél nehezebb a gép és minél meredekebb a lejtő, annál több teljesítmény kell – ezért lassul a gyengébb gép a dombon.`+(typeof massIn==='function'&&massIn()>m+1?` Ez a kívülről érezhető tömeg; a hajtogatott térrel együtt összesen ${Math.round(massIn()/1000).toLocaleString(window.I18N?I18N.loc:'hu-HU')} tonna.`:''),f:[-30,0,2]}}));
  mach.push(LEC.safe(()=>{const i=S.u.f;return{k:'{i:pick}',sub:'A gép · Fúrófej',t:HD[i][0],s:`Ez a fej ${HD[i][1]} egység kőzetkeménységig bírja. Ha a kőzet keményebb, a fej felforrósodik és kopik; mélyebben a kőzet egyre keményebb, ezért kell a jobb fej. A fej előtt a kőzet nyomásra és repedésekre törik, a szilánkokat a gép hátrahordja.`,f:[75,0,2.4]}}));
  mach.push(LEC.safe(()=>{const i=S.u.h;return{k:'{i:shield}',sub:'A gép · Páncél',t:H[i][0],s:`A páncél kb. ${H[i][1]} °C-ig véd. A Föld hőmérséklete a kéregben kilométerenként mintegy 25–30 °C-kal nő, a magnál több ezer fok van – a mélység határát gyakran a hő szabja meg, nem a kőzet.`,f:[-10,-8,2]}}));
  mach.push(LEC.safe(()=>{const mu=W.HILL?HILL.mu():.5;return{k:'{i:track}',sub:'A gép · Lánctalp és tapadás',t:`Tapadás: ${Math.round(mu*100)}%`,s:`A lánctalp súrlódási tényezője (μ) most ${mu.toFixed(2).replace('.',typeof I18N!=='undefined'?I18N.dc:',')}. Ha a lejtő meredeksége (tg α) nagyobb ennél, a gép megcsúszik és visszacsúszik. A vulkán kúpja kb. 30°-os (tg α ≈ 0,6), ehhez nagyobb gép és szélesebb lánctalp kell. A lánctalp kopása jelenleg ${W.WEAR?WEAR.tk().toFixed(0):0}%: a kopott gumi- és acéllánc kevésbé fog, ezért a bázison érdemes felújítani.`,f:[-20,24,2.4]}}));
  mach.push(LEC.safe(()=>({k:'{i:box}',sub:'A gép · Tank és raktér',t:'Üzemanyag és rakomány',s:`A tankban ${Math.round(tank()).toLocaleString(window.I18N?I18N.loc:'hu-HU')} kg üzemanyag fér el, a raktérben ${Math.round(cap()).toLocaleString(window.I18N?I18N.loc:'hu-HU')} kg anyag. Lejtőn és fúrás közben a fogyasztás nő; a szállított anyagot a bázison, a depóban lehet eladni.`,f:[-70,0,1.9]})));
  if(LEC.safe(()=>GEO.ens().sz.lv>0))mach.push({k:'{i:dish}',sub:'A gép · Szeizmográf',t:'Földrengés-hullámok',s:'A P-hullám (nyomás) gyorsabb, az S-hullám (nyírás) lassabb, és folyadékon nem megy át. Ebből derítették ki a 20. század elején, hogy a Föld magja folyékony, belül szilárd maggal.',f:[0,0,1.5]});
  for(let i=0;i<LY.length;i++){const l=LY[i];if(typeof LE!=='undefined'&&LE[i])earth.push({k:'{i:globe}',sub:'A Föld rétegei · '+STO.fd(l[1]*1)+' – '+STO.fd(l[2]),t:l[0].split(' (')[0],s:LE[i],f:[0,0,1.25]})}
  if(W.VOL)for(const f of VOL.FACTS)earth.push({k:'{i:volcano}',sub:'Vulkánok',t:'Tudtad?',s:f,f:[0,0,1.25]});
  if(W.STO)for(const e of STO.DB)if(STO.has(e.id))story.push({k:e.k,sub:e.y+' · '+STO.fd(e.d),t:e.t,s:e.s,f:[0,0,1.25],id:0});
  // sorrend: bevezető, a gép, majd a rétegek, a vulkánok és a megtalált történetek váltakozva
  const intro={k:'{i:cap}',sub:'Tanterem',t:'A DrillBear™ gép és a Föld',s:'Rövid előadás a gépedről, a lejtők fizikájáról, a Föld rétegeiről, a vulkánokról és a lejátszott valós eseményekről. Koppints bárhová a kilépéshez.',f:[-30,0,1.3],dur:8};
  add(intro);for(const e of mach)add(e);add(LEC.safe(()=>{if(!W.ST)return null;const o=ST.ss(),mx=Math.max(S.max||0,S.depth||0);if(mx<1&&!o.dm)return null;return{k:'{i:chart}',sub:'Pályafutásod',t:'Eddigi munkád számokban',s:`Rekordmélységed ${Math.round(mx).toLocaleString(window.I18N?I18N.loc:'hu-HU')} m, összesen ${Math.round(o.dm).toLocaleString(window.I18N?I18N.loc:'hu-HU')} métert fúrtál, ${o.tr} alkalommal tértél vissza a bázisra, és ${ST.dur(o.pt)} aktív játékidőt töltöttél a gép mellett.`,f:[-20,0,1.2]}}));const mx=Math.max(earth.length,story.length);for(let i=0;i<mx;i++){if(earth[i])add(earth[i]);if(story[i])add(story[i])}
  return L},
 start(){if(LEC.on||!W.CIN||typeof S==='undefined')return;if(S.st!=='idle'){try{toast('Az előadás csak álló gépnél indul.')}catch(e){}return}
  LEC.list=LEC.build();if(!LEC.list.length)return;LEC.i=-1;LEC.on=true;CIN.lec=true;CIN.enter();CIN.hint=1;LEC.next()},
 next(){if(!LEC.list.length)return;LEC.i=(LEC.i+1)%LEC.list.length;CIN.caption(LEC.list[LEC.i])},
 step(dt){if(!LEC.on)return;if(!CIN.on){LEC.on=false;return}if(!CIN.cap)LEC.next()},
 btn(){if(typeof document==='undefined'||!document.getElementById)return;const st=document.getElementById('stage');if(!st)return;let b=document.getElementById('lecBtn');
  const show=typeof S!=='undefined'&&S.st==='idle'&&!(W.CIN&&CIN.on);if(!b&&show){b=document.createElement('button');b.id='lecBtn';b.className='du-btn du-btn--secondary du-btn--round';b.setAttribute('aria-label','Tanterem – előadás');b.textContent='{i:cap}';b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();LEC.start()};st.appendChild(b)}if(b)b.style.display=show?'block':'none'}
};
W.LEC=LEC;
if(W.on)on('frame',dt=>{try{LEC.bt+=dt;if(LEC.bt>.5){LEC.bt=0;LEC.btn()}LEC.step(Math.min(dt,.1))}catch(e){DBG.err='lecture: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
