/* DrillUp Core Quest – lánctalp-fejlesztés (Műhely → Lánctalp fül) és a kettéosztott futómű.
   • A gépnek két lánctalp-egysége van (hátsó és első forgóváz), a csuklós szakasz alatt réssel – a rajz (vart.js) ezt kérdezi le: TRK.units().
   • Összetétel (anyag): tapadás, kopásállóság, felszíni sebesség, hőtűrés. Sorban vásárolható; a Tűzhegy lángjában kovácsolt lánctalpat
     nem lehet megvenni: a Hamuúr adja ajándékba (TRK.gift()), utána a Műhelyben öt szinten tovább kovácsolható.
   • Kinézet (festés / felület): tisztán látvány, bármikor átváltható, a meglévő kinézetek ingyen.
   Állapot: S.trk={m:anyag,own:[..],sk:kinézet,sko:[..],ash:0|1,lv:0..5}. Hiányzó mező = alapértelmezés (régi mentés változatlan). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('tracks');
const MAT=[
 {n:'Acél lánctalp',d:'Gyári, hegesztett szénacél lánctagok.',mu:0,wr:1,sp:1,heat:0,p:0,col:null},
 {n:'Mangánacél',d:'Ütésálló, keményedő Hadfield-acél – kőzúzókban is ezt használják.',mu:.05,wr:.75,sp:1.06,heat:200,p:45000,col:'#8fa0b4'},
 {n:'Gumibetétes kompozit',d:'Acélmag, gumi talpbetét: csendes, jól tapad, kíméli a terepet.',mu:.1,wr:.62,sp:1.14,heat:0,p:120000,col:'#4a4a4a'},
 {n:'Titán-kerámia',d:'Titánötvözet lánctagok kerámia kopófelülettel – könnyű és szinte kophatatlan.',mu:.14,wr:.42,sp:1.2,heat:600,p:320000,col:'#c9ced6'},
 {n:'Tűzhegy lángjában kovácsolt',d:'A Hamuúr ajándéka. Fekete fém, izzó erezet – a láva sem árt neki.',mu:.18,wr:.32,sp:1.24,heat:1400,p:-1,col:'#3a2420',ash:1}];
const SKIN=[
 {n:'Gyári',c:null,hub:'#7a756c'},
 {n:'Sivatagi homok',c:'#d8b47a',hub:'#c9a061',p:4000},
 {n:'Katonai olíva',c:'#7d8a4e',hub:'#5f6b3a',p:4000},
 {n:'Króm',c:'#e8eef5',hub:'#f4f8fc',p:12000,shine:1},
 {n:'Versenypiros',c:'#d24030',hub:'#ff5a3a',p:9000},
 {n:'Izzó hamu',c:'#ff7a2a',hub:'#ff9a3a',glow:1,ash:1}];
const FORGE=[90000,160000,260000,400000,600000];
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const tr=s=>{try{return W.I18N&&I18N.tr?I18N.tr(s):s}catch(e){return s}};
const TRK={MAT,SKIN,FORGE,
 st(){if(typeof S==='undefined'||!S)return{m:0,own:[0],sk:0,sko:[0],ash:0,lv:0};let o=S.trk;if(!o||typeof o!=='object'||Array.isArray(o))o=S.trk={};
  if(!(o.m>=0&&o.m<MAT.length))o.m=0;if(!Array.isArray(o.own))o.own=[0];if(!o.own.includes(0))o.own.push(0);if(!(o.sk>=0&&o.sk<SKIN.length))o.sk=0;if(!Array.isArray(o.sko))o.sko=[0];if(!o.sko.includes(0))o.sko.push(0);
  o.ash=o.ash?1:0;o.lv=cl(o.lv|0,0,FORGE.length);return o},
 mat(){return MAT[TRK.st().m]},
 // a kovácsolt lánctalp szintje tovább javít
 lvB(){const o=TRK.st();return o.m===4?o.lv:0},
 mu(){const m=TRK.mat();return 1+m.mu+TRK.lvB()*.02},
 wr(){const m=TRK.mat();return Math.max(.12,m.wr-TRK.lvB()*.04)},
 spd(){const m=TRK.mat();return m.sp+TRK.lvB()*.03},
 heat(){const m=TRK.mat();return m.heat+TRK.lvB()*150},
 // a két lánctalp-egység (a fúrófej csúcsától mért x, m): hátsó és első forgóváz, a csuklós szakasz alatt rés
 units(){return[[-10.9,-7.15],[-5.75,-1.9]]},
 skin(){return SKIN[TRK.st().sk]},
 // ---- vásárlás ----
 isBase(){try{return!!base()}catch(e){return false}},
 disc(){return W.SRF?SRF.disc('ws'):1},
 buy(i){const o=TRK.st(),m=MAT[i];if(!m||m.ash)return;if(o.own.includes(i)){o.m=i;TRK.done('🛞 '+tr('Felszerelve')+': '+tr(m.n));return}
  if(!TRK.isBase())return toast(tr('A lánctalpat csak a bázison lehet cserélni.'));const p=Math.round(m.p*TRK.disc());if(S.cash<p)return toast(tr('Nincs elég pénzed.'));
  if(i>0&&!o.own.includes(i-1))return toast(tr('Előbb az előző anyagot kell beszerezni.'));S.cash-=p;o.own.push(i);o.m=i;S.tk=0;TRK.done('🛞 '+tr('Új lánctalp')+': '+tr(m.n))},
 forge(){const o=TRK.st();if(!o.ash||o.lv>=FORGE.length)return;if(!TRK.isBase())return toast(tr('Kovácsolni csak a bázison lehet.'));const p=Math.round(FORGE[o.lv]*TRK.disc());if(S.cash<p)return toast(tr('Nincs elég pénzed.'));
  S.cash-=p;o.lv++;o.m=4;TRK.flash=1;TRK.done('🔥 '+tr('Lánctalp átkovácsolva')+' · '+o.lv+'/'+FORGE.length)},
 skinSet(i){const o=TRK.st(),s=SKIN[i];if(!s)return;if(s.ash&&!o.ash)return;if(!o.sko.includes(i)){const p=s.p||0;if(S.cash<p)return toast(tr('Nincs elég pénzed.'));S.cash-=p;o.sko.push(i)}o.sk=i;TRK.done('🎨 '+tr('Lánctalp kinézet')+': '+tr(s.n))},
 done(m){try{msg(m)}catch(e){}try{if(W.clank)clank(.5)}catch(e){}try{save()}catch(e){}try{view()}catch(e){}},
 // ---- a Hamuúr ajándéka ----
 gift(){const o=TRK.st();if(o.ash)return false;o.ash=1;if(!o.own.includes(4))o.own.push(4);o.m=4;if(!o.sko.includes(5))o.sko.push(5);o.sk=5;S.tk=0;TRK.flash=1;
  try{msg('🎁 '+tr('A Hamuúr ajándéka')+': '+tr('Tűzhegy lángjában kovácsolt lánctalp')+' – '+tr('felszerelve. A Műhely → Lánctalp fülön tovább kovácsolható.'))}catch(e){}try{save()}catch(e){}return true},
 // ---- műhely-fül ----
 html(){const o=TRK.st(),b=TRK.isBase(),k=TRK.disc(),m=TRK.mat(),sk=TRK.skin(),pc=v=>Math.round((v-1)*100);
  const stat=(l,v,u)=>`<span class="tkS"><small>${l}</small><b>${v}${u||''}</b></span>`;
  let h=`<div class="card tkHero"><div class="tkPrev">${TRK.svg(o.m,o.sk,o.lv)}</div><div class="tkHd"><b>🛞 ${tr(m.n)}${o.m===4&&o.lv?' +'+o.lv:''}</b><span class="mu">${tr('Kinézet')}: ${tr(sk.n)} · ${tr('két lánctalp-egység (hátsó és első forgóváz)')}</span></div>
  <div class="tkStats">${stat(tr('Tapadás'),'+'+pc(TRK.mu()),'%')}${stat(tr('Kopásarány'),Math.round(TRK.wr()*100),'%')}${stat(tr('Sebesség'),'+'+pc(TRK.spd()),'%')}${stat(tr('Hőtűrés'),TRK.heat(),' °C')}</div></div>`;
  if(W.WEAR)h+=WEAR.html();/* a kopás / felújítás (a gyakori tennivaló) elöl */
  h+=`<h3 class="tkH">${tr('Összetétel')}</h3>`;
  let later='',nl=0,rows='';/* a még nem megvehető (későbbi / titkos) anyagok összecsukva – kevesebb görgetés */
  MAT.forEach((q,i)=>{const own=o.own.includes(i),cur=o.m===i,lock=q.ash&&!o.ash,p=Math.round(q.p*k),prevOk=i===0||o.own.includes(i-1);
   let btn;if(cur)btn=`<button class="b" disabled>✔ ${tr('Felszerelve')}</button>`;else if(own)btn=`<button class="b" onclick="TRK.buy(${i})">${tr('Felszerel')}</button>`;
   else if(q.ash)btn=`<button class="b" disabled>🔒 ${tr('Csak ajándékba')}</button>`;else btn=`<button class="b g" ${b&&S.cash>=p&&prevOk?'':'disabled'} onclick="TRK.buy(${i})">${ft(p)}</button>`;
   const row=`<div class="card tkRow${cur?' on':''}${lock?' lock':''}${q.ash?' ash':''}"><div class="tkIc">${TRK.svg(i,cur?o.sk:(q.ash?5:0),q.ash?o.lv:0,1)}</div><div class="tkTx"><b>${lock?'??? – '+tr('a Tűzhegy titka'):tr(q.n)}</b><span class="mu">${lock?tr('Valaki a Tűzhegy előtti gerincen talán megajándékoz vele…'):tr(q.d)}</span>
   <span class="tkMini">${tr('tapadás')} +${Math.round(q.mu*100)}% · ${tr('kopásarány')} ${Math.round(q.wr*100)}% · ${tr('sebesség')} +${Math.round((q.sp-1)*100)}%${q.heat?' · '+q.heat+' °C':''}</span></div>${btn}</div>`;
   if(cur||own||(prevOk&&!q.ash)||!(W.BP&&BP.acc))rows+=row;else{later+=row;nl++}});
  h+=`<div class="tkList">${rows}</div>`;
  if(later)h+=BP.acc('tlater',`🔒 <b>${tr('Későbbi anyagok')}</b> <span class="mu">(${nl})</span>`,later);
  if(o.ash){const nx=FORGE[o.lv],p=nx?Math.round(nx*k):0;
   h+=`<div class="card tkForge"><b>🔥 ${tr('Kovácsolás a Tűzhegy lángjában')}</b><div class="tkPips">${FORGE.map((_,i)=>`<i class="${i<o.lv?'on':''}"></i>`).join('')}</div><span class="mu">${tr('Minden szint: +2% tapadás, −4% kopás, +3% sebesség, +150 °C hőtűrés.')}</span>
   ${nx?`<button class="b g" style="width:100%" ${b&&S.cash>=p?'':'disabled'} onclick="TRK.forge()">${tr('Átkovácsolás')} (${o.lv+1}/${FORGE.length}) – ${ft(p)}</button>`:`<div class="mu ok"><b>${tr('Tökéletesre kovácsolva')} ✔</b></div>`}</div>`}
  const skH=`<div class="tkSk">`+SKIN.map((s,i)=>{if(s.ash&&!o.ash)return'';const own=o.sko.includes(i),cur=o.sk===i;
   return`<button class="tkSw${cur?' on':''}" onclick="TRK.skinSet(${i})" ${!own&&S.cash<(s.p||0)?'disabled':''}><i style="background:${s.c||'#5b5852'};${s.glow?'box-shadow:0 0 10px #ff7a2a':''}"></i><b>${tr(s.n)}</b><small>${own?(cur?'✔':tr('megvan')):ft(s.p||0)}</small></button>`}).join('')+'</div>';
  h+=W.BP&&BP.acc?BP.acc('skin',`🎨 <b>${tr('Kinézet')}</b> <span class="mu">${tr(sk.n)}</span>`,skH):`<h3 class="tkH">${tr('Kinézet')}</h3>`+skH;
  if(!b)h+=`<div class="mu bad">${tr('Anyagcsere és kovácsolás csak a bázison.')}</div>`;
  return h},
 // kis előnézet (SVG): lánctagok, kerekek, anyag-szín, kinézet-szín, kovácsolt izzás
 svg(i,sk,lv,small){const m=MAT[i]||MAT[0],s=SKIN[sk]||SKIN[0],lk=m.col||'#55524c',hub=s.hub,ash=!!m.ash,W0=small?96:220,H0=small?40:84;
  let o=`<svg viewBox="0 0 220 84" width="${W0}" height="${H0}" class="tkSvg">`;
  const unit=(x0,x1)=>{let u=`<rect x="${x0}" y="22" width="${x1-x0}" height="40" rx="20" fill="#1d1b18" stroke="${lk}" stroke-width="7"/>`;
   for(let x=x0+8;x<x1-6;x+=9)u+=`<rect x="${x}" y="16" width="6" height="5" rx="1" fill="${lk}"/><rect x="${x}" y="63" width="6" height="5" rx="1" fill="${lk}"/>`;
   const n=3;for(let k=0;k<n;k++){const cx=x0+20+(x1-x0-40)*k/(n-1);u+=`<circle cx="${cx}" cy="48" r="11" fill="#2c2a26" stroke="#0e0d0b" stroke-width="2"/><circle cx="${cx}" cy="48" r="5" fill="${hub}"/>`}
   if(ash)for(let x=x0+12;x<x1-8;x+=9)u+=`<rect x="${x}" y="18" width="3" height="2" fill="#ff8a30" opacity="${.5+lv*.08}"/><rect x="${x+2}" y="64" width="3" height="2" fill="#ff8a30" opacity="${.5+lv*.08}"/>`;
   if(s.c)u+=`<rect x="${x0+16}" y="29" width="${x1-x0-32}" height="5" rx="2" fill="${s.c}"/>`;return u};
  o+=unit(6,106)+unit(114,214);
  if(ash)o+=`<rect x="4" y="12" width="212" height="60" rx="26" fill="none" stroke="#ff6a20" stroke-width="2" opacity="${.25+lv*.1}"/>`;
  return o+'</svg>'},
 // ---- a rajzhoz: színezett lánctag-sprite és agyfedél ----
 _tc:new Map(),
 tint(lk){const m=TRK.mat(),s=TRK.skin();const col=m.col;if(!col||typeof document==='undefined')return lk;const k=col+'|'+lk.width;let c=TRK._tc.get(k);if(c)return c;
  c=document.createElement('canvas');c.width=lk.width;c.height=lk.height;const g=c.getContext('2d');if(!g)return lk;g.drawImage(lk,0,0);g.globalCompositeOperation='multiply';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);
  g.globalCompositeOperation='screen';g.fillStyle='rgba(40,40,40,1)';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='destination-in';g.drawImage(lk,0,0);if(TRK._tc.size>30)TRK._tc.clear();TRK._tc.set(k,c);return c},
 hub(x,wx,wy,r){const s=TRK.skin();if(!s.c&&TRK.st().m!==4)return;x.fillStyle=s.hub;x.beginPath();x.arc(wx,wy,r*.36,0,7);x.fill();if(s.shine){x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.arc(wx-r*.1,wy-r*.1,r*.12,0,7);x.fill()}},
 // kovácsolt izzás a lánctagokon (a futómű után, additívan)
 glow(x,pts,ts){const o=TRK.st();if(o.m!==4)return;const t=(ts||0)/1000,a0=.35+o.lv*.08;x.save();x.globalCompositeOperation='lighter';
  for(let i=0;i<pts.length;i++){const p=pts[i],f=.5+.5*Math.sin(t*2.3+i*.9);x.fillStyle=`rgba(255,${110+f*80|0},30,${(a0*(.45+.55*f)).toFixed(3)})`;x.fillRect(p[0]-.07,p[1]-.03,.14,.06)}
  if(TRK.flash>0){x.fillStyle=`rgba(255,140,40,${(TRK.flash*.35).toFixed(3)})`;for(const p of pts){x.beginPath();x.arc(p[0],p[1],.12,0,7);x.fill()}}x.restore()}};
W.TRK=TRK;
if(W.on){on('frame',dt=>{if(TRK.flash>0)TRK.flash=Math.max(0,TRK.flash-(dt||.016)*.5)});
 // lávában: a kovácsolt lánctalp hőtűrése a páncélt is kíméli – a láva modul ezt kérdezi (TRK.heat())
}
// hatások: tapadás (HILL.mu), kopás (WEAR.add), a modulok betöltési sorrendjétől függetlenül, lazán kötve
function hook(){let ok=true;if(W.HILL&&!HILL.mu._t){const o=HILL.mu;const f=function(){return Math.min(.98,o()*TRK.mu())};f._t=1;f._w=o._w;HILL.mu=f}else if(!W.HILL)ok=false;
 if(W.WEAR&&!WEAR.add._t){const o=WEAR.add;const f=function(dx){return o(dx>0?dx*TRK.wr():dx)};f._t=1;WEAR.add=f}else if(!W.WEAR)ok=false;return ok}
if(!hook()&&W.setTimeout){setTimeout(hook,0);setTimeout(hook,500)}
})(typeof window!=='undefined'?window:globalThis);
