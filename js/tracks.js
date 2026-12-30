/* DrillUp Core Quest – lánctalp-fejlesztés (Műhely -> Lánctalp fül) és a kettéosztott futómű.
   • A gépnek két lánctalp-egysége van (hátsó és első forgóváz), a csuklós szakasz alatt réssel – a rajz (vart.js) ezt kérdezi le: TRK.units().
   • Összetétel (anyag): tapadás, kopásállóság, felszíni sebesség, hőtűrés. Sorban vásárolható; a Tűzhegy lángjában kovácsolt lánctalpat
     nem lehet megvenni: a Hamuúr adja ajándékba (TRK.gift()), utána a Műhelyben öt szinten tovább kovácsolható.
   • Kinézet (festés / felület): tisztán látvány, bármikor átváltható, a meglévő kinézetek ingyen.
   Állapot: S.trk={m:anyag,own:[..],sk:kinézet,sko:[..],ash:0|1,lv:0..5}. Hiányzó mező = alapértelmezés (régi mentés változatlan). */
(function(W){
'use strict';
const L2=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?en:hu}catch(e){return hu}};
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
const STEEL='#8a96b4';// v8.27: a gyári lánctalp sötét, kékes acél (a tulajdonos mintaképe)
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const tr=s=>{try{return W.I18N&&I18N.tr?I18N.tr(s):s}catch(e){return s}};
// v6.15 A: a kovácsolt izzás színei (9 fokozat) – képkockánként nincs új szöveg
const GLC=Object.freeze([0,1,2,3,4,5,6,7,8].map(k=>'rgb(255,'+(110+k*10)+',30)'));
const UNITS=Object.freeze(W.UCDATA?W.UCDATA.U.map(u=>Object.freeze([u.xr,u.xf])):[Object.freeze([-10.9,-7.15]),Object.freeze([-4.12,-2.3])]);/* v8.02: data/undercarriage.js */
const TRK={MAT,SKIN,FORGE,
 st(){if(typeof S==='undefined'||!S)return{m:0,own:[0],sk:0,sko:[0],ash:0,lv:0};let o=S.trk;if(!o||typeof o!=='object'||Array.isArray(o))o=S.trk={};
  if(!(Number.isInteger(o.m)&&MAT[o.m]))o.m=0;if(!Array.isArray(o.own))o.own=[0];if(!o.own.includes(0))o.own.push(0);if(!(Number.isInteger(o.sk)&&SKIN[o.sk]))o.sk=0;if(!Array.isArray(o.sko))o.sko=[0];if(!o.sko.includes(0))o.sko.push(0);
  o.ash=o.ash?1:0;o.lv=cl(o.lv|0,0,FORGE.length);return o},
 mat(){return MAT[TRK.st().m]},
 // a kovácsolt lánctalp szintje tovább javít
 lvB(){const o=TRK.st();return o.m===4?o.lv:0},
 mu(){const m=TRK.mat();return 1+m.mu+TRK.lvB()*.02},
 wr(){const m=TRK.mat();return Math.max(.12,m.wr-TRK.lvB()*.04)},
 spd(){const m=TRK.mat();return m.sp+TRK.lvB()*.03},
 heat(){const m=TRK.mat();return m.heat+TRK.lvB()*150},
 // a két lánctalp-egység (a fúrófej csúcsától mért x, m): hátsó és első forgóváz, a csuklós szakasz alatt rés
 // v6.15 A: állandó (befagyasztott) tömb – a rajz képkockánként kérdezi, nem foglalhat
 units(){return UNITS},
 skin(){return SKIN[TRK.st().sk]},
 // ---- vásárlás ----
 isBase(){try{return!!base()}catch(e){return false}},
 disc(){return W.SRF?SRF.disc('ws'):1},
 buy(i){const o=TRK.st(),m=MAT[i];if(!m||m.ash)return;if(o.own.includes(i)){o.m=i;TRK.done('{i:track} '+tr('Felszerelve')+': '+tr(m.n));return}
  if(!TRK.isBase())return toast(tr('A lánctalpat csak a bázison lehet cserélni.'));const p=Math.round(m.p*TRK.disc());if(S.cash<p)return toast(tr('Nincs elég pénzed.'));
  if(i>0&&!o.own.includes(i-1))return toast(tr('Előbb az előző anyagot kell beszerezni.'));S.cash-=p;o.own.push(i);o.m=i;S.tk=0;TRK.done('{i:track} '+tr('Új lánctalp')+': '+tr(m.n))},
 forge(){const o=TRK.st();if(!o.ash||o.lv>=FORGE.length)return;if(!TRK.isBase())return toast(tr('Kovácsolni csak a bázison lehet.'));const p=Math.round(FORGE[o.lv]*TRK.disc());if(S.cash<p)return toast(tr('Nincs elég pénzed.'));
  S.cash-=p;o.lv++;o.m=4;TRK.flash=1;TRK.done('{i:flame} '+tr('Lánctalp átkovácsolva')+' · '+o.lv+'/'+FORGE.length)},
 skinSet(i){const o=TRK.st(),s=SKIN[i];if(!s)return;if(s.ash&&!o.ash)return;if(!o.sko.includes(i)){const p=s.p||0;if(S.cash<p)return toast(tr('Nincs elég pénzed.'));S.cash-=p;o.sko.push(i)}o.sk=i;TRK.done('{i:palette} '+tr('Lánctalp kinézet')+': '+tr(s.n))},
 done(m){try{msg(m)}catch(e){}try{if(W.clank)clank(.5)}catch(e){}try{save()}catch(e){}try{view()}catch(e){}},
 // ---- a Hamuúr ajándéka ----
 gift(){const o=TRK.st();if(o.ash)return false;o.ash=1;if(!o.own.includes(4))o.own.push(4);o.m=4;if(!o.sko.includes(5))o.sko.push(5);o.sk=5;S.tk=0;TRK.flash=1;
  try{msg('{i:gift} '+tr('A Hamuúr ajándéka')+': '+tr('Tűzhegy lángjában kovácsolt lánctalp')+' – '+tr('felszerelve. A Műhely {i:arr} Lánctalp fülön tovább kovácsolható.'))}catch(e){}try{save()}catch(e){}return true},
 // ---- műhely-fül ----
 html(){const o=TRK.st(),b=TRK.isBase(),k=TRK.disc(),m=TRK.mat(),sk=TRK.skin(),pc=v=>Math.round((v-1)*100);
  let wNew=false;try{wNew=!!W.WEAR&&WEAR.tk()<.05}catch(e){}/* v5.95: új lánctalpnál a kopás-sor a fejlécbe kerül (nincs külön kártya -> nincs görgetés) */
  const stat=(l,v,u)=>`<span class="tkS"><small>${l}</small><b>${v}${u||''}</b></span>`;
  let h=`<div class="card tkHero"><div class="tkPrev">${TRK.svg(o.m,o.sk,o.lv)}</div><div class="tkHd"><b>{i:track} ${tr(m.n)}${o.m===4&&o.lv?' +'+o.lv:''}</b>${W.LVB?LVB.html({lv:o.m+1,max:MAT.length,tag:(()=>{try{const wv=W.WEAR?Math.round(WEAR.tk()*100):0;return L2('kopás','wear')+' '+wv+'%'}catch(e){return ''}})(),k:(()=>{try{const wv=W.WEAR?WEAR.tk():0;return wv>.6?'bad':wv>.3?'warn':'ok'}catch(e){return ''}})(),cls:'tkLvb'}):''}<span class="mu" title="${tr('két lánctalp-egység (hátsó és első forgóváz)')}">${tr('Kinézet')}: ${tr(sk.n)}${wNew?' · '+tr('kopás 0% – új állapot {i:check}'):''}</span></div>
  <div class="tkStats">${stat(tr('Tapadás'),'+'+pc(TRK.mu()),'%')}${stat(tr('Kopásarány'),Math.round(TRK.wr()*100),'%')}${stat(tr('Sebesség'),'+'+pc(TRK.spd()),'%')}${stat(tr('Hőtűrés'),TRK.heat()||'–',' °C')}</div></div>`;
  if(W.WEAR&&!wNew)h+=WEAR.html();/* a kopás / felújítás (a gyakori tennivaló) elöl */
  h+=`<h3 class="tkH">${tr('Összetétel')}</h3>`;
  let later='',nl=0,rows='';/* a még nem megvehető (későbbi / titkos) anyagok összecsukva – kevesebb görgetés */
  MAT.forEach((q,i)=>{const own=o.own.includes(i),cur=o.m===i,lock=q.ash&&!o.ash,p=Math.round(q.p*k),prevOk=i===0||o.own.includes(i-1);
   let btn;if(cur)btn=`<button class="du-btn du-btn--primary b" disabled>{i:check} ${tr('Felszerelve')}</button>`;else if(own)btn=`<button class="du-btn du-btn--primary b" onclick="TRK.buy(${i})">${tr('Felszerel')}</button>`;
   else if(q.ash)btn=`<button class="du-btn du-btn--primary b" disabled>{i:lock} ${tr('Csak ajándékba')}</button>`;else btn=`<button class="du-btn du-btn--secondary b g${b&&p<=S.cash&&prevOk?' ntf':''}" ${b&&S.cash>=p&&prevOk?'':'disabled'} onclick="TRK.buy(${i})">${W.WSP?WSP.amt(ft(p)):ft(p)}</button>`;
   const row=`<div class="card tkRow${cur?' on':''}${lock?' lock':''}${q.ash?' ash':''}"><div class="tkIc">${TRK.svg(i,cur?o.sk:(q.ash?5:0),q.ash?o.lv:0,1)}</div><div class="tkTx"><b>${lock?'??? – '+tr('a Tűzhegy titka'):tr(q.n)}</b><span class="mu">${lock?tr('Valaki a Tűzhegy előtti gerincen talán megajándékoz vele…'):tr(q.d)}</span>
   <span class="tkMini">${tr('tapadás')} +${Math.round(q.mu*100)}% · ${tr('kopásarány')} ${Math.round(q.wr*100)}% · ${tr('sebesség')} +${Math.round((q.sp-1)*100)}%${q.heat?' · '+q.heat+' °C':''}</span></div>${btn}</div>`;
   if(cur||own||(prevOk&&!q.ash)||!(W.BP&&BP.acc))rows+=row;else{later+=row;nl++}});
  h+=`<div class="tkList">${rows}</div>`;
  h+='<div class="tkMore">';
  if(later)h+=BP.acc('tlater',`{i:lock} <b>${tr('Későbbi anyagok')}</b> <span class="mu">(${nl})</span>`,later);
  if(o.ash){const nx=FORGE[o.lv],p=nx?Math.round(nx*k):0;
   h+=`<div class="card tkForge"><b>{i:flame} ${tr('Kovácsolás a Tűzhegy lángjában')}</b><div class="tkPips">${FORGE.map((_,i)=>`<i class="${i<o.lv?'on':''}"></i>`).join('')}</div><span class="mu">${tr('Minden szint: +2% tapadás, −4% kopás, +3% sebesség, +150 °C hőtűrés.')}</span>
   ${nx?`<button class="du-btn du-btn--secondary b g${b&&p<=S.cash?' ntf':''}" style="width:100%" ${b&&S.cash>=p?'':'disabled'} onclick="TRK.forge()">${tr('Átkovácsolás')} (${o.lv+1}/${FORGE.length}) – ${ft(p)}</button>`:`<div class="mu ok"><b>${tr('Tökéletesre kovácsolva')} {i:check}</b></div>`}</div>`}
  const skH=`<div class="tkSk">`+SKIN.map((s,i)=>{if(s.ash&&!o.ash)return'';const own=o.sko.includes(i),cur=o.sk===i;
   return`<button class="du-btn du-btn--tab tkSw${cur?' on':''}" onclick="TRK.skinSet(${i})" ${!own&&S.cash<(s.p||0)?'disabled':''}><i style="background:${s.c||'#5b5852'};${s.glow?'box-shadow:0 0 10px #ff7a2a':''}"></i><b>${tr(s.n)}</b><small>${own?(cur?'{i:check}':tr('megvan')):W.WSP?WSP.amt(ft(s.p||0)):ft(s.p||0)}</small></button>`}).join('')+'</div>';
  h+=W.BP&&BP.acc?BP.acc('skin',`{i:palette} <b>${tr('Kinézet')}</b> <span class="mu">${tr(sk.n)}</span>`,skH):`<h3 class="tkH">${tr('Kinézet')}</h3>`+skH;
  h+='</div>';
  if(!b)h+=`<div class="mu bad">${tr('Anyagcsere és kovácsolás csak a bázison.')}</div>`;
  return h},
 // kis előnézet (SVG, v5.95): valósághű futómű oldalnézetben – hajtó lánckerék (fogakkal, hátul, megemelve), feszítőkerék (elöl),
 // görgők alul, tartógörgő felül, oldalkeret, lánctagok kapaszkodó-bordákkal; anyag-szín, kinézet-szín, kovácsolt izzás
 svg(i,sk,lv,small){const m=MAT[i]||MAT[0],s=SKIN[sk]||SKIN[0],lk=m.col||'#55524c',hub=s.hub,ash=!!m.ash,W0=small?96:220,H0=small?40:84,gl=.5+lv*.08;
  let o=`<svg viewBox="0 0 220 84" width="${W0}" height="${H0}" class="tkSvg">`;
  const unit=(x0,x1)=>{const ix=x0+15,iy=47,ir=12.5,sx=x1-15,sy=43,sr=14.5,b0=iy+ir,b1=sy+sr,t0=iy-ir,t1=sy-sr,
    belt=`M${ix} ${t0}L${sx} ${t1}A${sr} ${sr} 0 0 1 ${sx} ${b1}L${ix} ${b0}A${ir} ${ir} 0 0 1 ${ix} ${t0}Z`;
   let u=`<ellipse cx="${(x0+x1)/2}" cy="${b0+6}" rx="${(x1-x0)/2}" ry="3" fill="#000" opacity=".25"/>`;
   // oldalkeret a kerekek mögött
   u+=`<path d="M${ix} ${iy-6}L${sx-4} ${sy-7}L${sx-6} ${sy+9}L${ix+8} ${b0-5}Z" fill="#3b3833" stroke="#1a1815" stroke-width="1.2"/>`;
   if(s.c)u+=`<path d="M${ix+6} ${iy-3.5}L${sx-8} ${sy-4.5}L${sx-8} ${sy-1}L${ix+6} ${iy}Z" fill="${s.c}"/>`;
   // lánctalp: kapaszkodó-bordák, lánctag-test, illesztések, fényél
   u+=`<path d="${belt}" fill="none" stroke="${lk}" stroke-width="12" stroke-dasharray="2.6 3.4"/><path d="${belt}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="12" stroke-dasharray="2.6 3.4"/>`;
   u+=`<path d="${belt}" fill="none" stroke="#121110" stroke-width="8.6"/><path d="${belt}" fill="none" stroke="${lk}" stroke-width="7"/>`;
   u+=`<path d="${belt}" fill="none" stroke="#000" stroke-opacity=".45" stroke-width="7" stroke-dasharray=".9 5.1"/><path d="${belt}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1.4" stroke-dasharray="4 2"/>`;
   if(ash)u+=`<path d="${belt}" fill="none" stroke="#ff8a30" stroke-opacity="${gl.toFixed(2)}" stroke-width="2" stroke-dasharray="1.5 4.5"/>`;
   // görgők (alul) és tartógörgő (felül)
   const n=4,ry=b0-3.5-6,wa=ix+ir+3.5,wb=sx-sr-3;for(let k=0;k<n;k++){const cx=(wa+(wb-wa)*k/(n-1)).toFixed(1);u+=`<circle cx="${cx}" cy="${ry}" r="6" fill="#2c2a26" stroke="#0e0d0b" stroke-width="1.4"/><circle cx="${cx}" cy="${ry}" r="2.4" fill="${hub}"/>`}
   const cx=(ix+sx)/2,cy=(t0+t1)/2+3.5+3.2;u+=`<circle cx="${cx}" cy="${cy}" r="3.2" fill="#2c2a26" stroke="#0e0d0b" stroke-width="1"/><circle cx="${cx}" cy="${cy}" r="1.2" fill="${hub}"/>`;
   // feszítőkerék
   u+=`<circle cx="${ix}" cy="${iy}" r="${ir-3.6}" fill="#2c2a26" stroke="#0e0d0b" stroke-width="1.4"/><circle cx="${ix}" cy="${iy}" r="${ir-7}" fill="none" stroke="#4a4740" stroke-width="1.6"/><circle cx="${ix}" cy="${iy}" r="3" fill="${hub}"/>`;
   // hajtó lánckerék: fogkoszorú + agy + csavarok
   u+=`<circle cx="${sx}" cy="${sy}" r="${sr-3.4}" fill="#2a2824" stroke="#4e4a43" stroke-width="3.2" stroke-dasharray="2.2 1.9"/><circle cx="${sx}" cy="${sy}" r="${sr-6.5}" fill="#34312c" stroke="#0e0d0b" stroke-width="1"/>`;
   u+=`<circle cx="${sx}" cy="${sy}" r="4" fill="${hub}"/>`;for(let k=0;k<6;k++){const a=k*1.0472;u+=`<circle cx="${(sx+Math.cos(a)*5.6).toFixed(1)}" cy="${(sy+Math.sin(a)*5.6).toFixed(1)}" r=".8" fill="#0e0d0b"/>`}
   if(s.shine)u+=`<circle cx="${sx-1.4}" cy="${sy-1.4}" r="1.3" fill="#fff" opacity=".8"/>`;
   return u};
  o+=unit(6,106)+unit(114,214);
  if(ash)o+=`<rect x="4" y="12" width="212" height="60" rx="26" fill="none" stroke="#ff6a20" stroke-width="2" opacity="${.25+lv*.1}"/>`;
  return o+'</svg>'},
 // ---- a rajzhoz: színezett lánctag-sprite és agyfedél ----
 _tc:new Map(),
 tint(lk){const m=TRK.mat(),s=TRK.skin();const col=m.col||STEEL;if(typeof document==='undefined')return lk;const TL=TRK._tl;if(TL.lk===lk&&TL.col===col&&TL.c)return TL.c;/* v6.15 A: utolsó találat – nincs kulcs-szöveg képkockánként */const k=col+'|'+lk.width;let c=TRK._tc.get(k);if(c){TL.lk=lk;TL.col=col;TL.c=c;return c}
  c=document.createElement('canvas');c.width=lk.width;c.height=lk.height;const g=c.getContext('2d');if(!g)return lk;g.drawImage(lk,0,0);if(!m.col){g.globalCompositeOperation='color';g.fillStyle=col;g.fillRect(0,0,c.width,c.height)}g.globalCompositeOperation='multiply';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);
  g.globalCompositeOperation='screen';g.fillStyle='rgba(40,40,40,1)';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='destination-in';g.drawImage(lk,0,0);if(TRK._tc.size>30)TRK._tc.clear();TRK._tc.set(k,c);TL.lk=lk;TL.col=col;TL.c=c;return c},_tl:{lk:null,col:null,c:null},
 hub(x,wx,wy,r){const s=TRK.skin();if(!s.c&&TRK.st().m!==4)return;x.fillStyle=s.hub;x.beginPath();x.arc(wx,wy,r*.36,0,7);x.fill();if(s.shine){x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.arc(wx-r*.1,wy-r*.1,r*.12,0,7);x.fill()}},
 // kovácsolt izzás a lánctagokon (a futómű után, additívan)
 // v6.15 A: pts = Float32Array (x, y párok), n = a párok száma (a rajz újrahasznosított pufferéből; a régi [[x,y],…] alak is működik)
 glow(x,pts,n,ts){const o=TRK.st();if(o.m!==4)return;const fl=!!(pts&&pts.BYTES_PER_ELEMENT);if(!fl){ts=n;n=pts?pts.length:0}const t=(ts||0)/1000,a0=.35+o.lv*.08;x.save();x.globalCompositeOperation='lighter';
  for(let i=0;i<n;i++){const px=fl?pts[2*i]:pts[i][0],py=fl?pts[2*i+1]:pts[i][1],f=.5+.5*Math.sin(t*2.3+i*.9);x.fillStyle=GLC[Math.round(f*8)];x.globalAlpha=a0*(.45+.55*f);x.fillRect(px-.07,py-.03,.14,.06)}x.globalAlpha=1;
  if(TRK.flash>0){x.fillStyle='rgb(255,140,40)';x.globalAlpha=Math.min(1,TRK.flash*.35);for(let i=0;i<n;i++){x.beginPath();x.arc(fl?pts[2*i]:pts[i][0],fl?pts[2*i+1]:pts[i][1],.12,0,7);x.fill()}x.globalAlpha=1}x.restore()}};
W.TRK=TRK;
if(W.on){on('frame',dt=>{if(TRK.flash>0)TRK.flash=Math.max(0,TRK.flash-(dt||.016)*.5)});
 // lávában: a kovácsolt lánctalp hőtűrése a páncélt is kíméli – a láva modul ezt kérdezi (TRK.heat())
}
// hatások: tapadás (HILL.mu), kopás (WEAR.add), a modulok betöltési sorrendjétől függetlenül, lazán kötve
function hook(){let ok=true;if(W.HILL&&!HILL.mu._t){const o=HILL.mu;const f=function(){return Math.min(.98,o()*TRK.mu())};f._t=1;f._w=o._w;HILL.mu=f}else if(!W.HILL)ok=false;
 if(W.WEAR&&!WEAR.add._t){const o=WEAR.add;const f=function(dx){return o(dx>0?dx*TRK.wr():dx)};f._t=1;WEAR.add=f}else if(!W.WEAR)ok=false;return ok}
if(!hook()&&W.setTimeout){setTimeout(hook,0);setTimeout(hook,500)}
})(typeof window!=='undefined'?window:globalThis);
