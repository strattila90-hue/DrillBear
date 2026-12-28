/* DrillUp Core Quest – mélységfüggő kőzetmechanika, vágóél-hőmérséklet és fúrófej-kopás (GM).
   • Mélységprofil (depthM 0 … 6 371 000 m): 8 sáv + a Kola SG-3 mérföldkő (12 262 m). A hőmérséklet és a kőzetnyomás
     a sávhatárok között folyamatos, darabonként lineáris (a határokon nincs ugrás). A játék régi TT/PT táblái (páncél-terhelés)
     változatlanok – ez a profil a kőzetmechanika és a vágóél saját referenciája.
   • rockBurstRisk (0..1): rideg, nagy feszültségű kőzetben a mélységgel/nyomással és a fúrási terheléssel nő; ≥ 0,75 figyelmeztetés,
     onnan a fúrás közben kőzetütés is bekövetkezhet (kontrollált páncélsérülés – soha nem végzetes –, a falösszenyomódás nő, lehűlési idő).
   • convergencePct (0..100): képlékeny/mély rétegben, nagy nyomáson, főleg álló gépnél nő; 30% fölött nő a haladási ellenállás
     (boreDragFactor), 75% fölött erős szorulás. Friss kőzet fúrása és a bázis nullázza.
   • cutterTempC: a kőzethőmérséklet + a súrlódás/terhelés. PDC-lapka 650–700 °C fölött hő-degradálódik (gyors kopás, lassulás);
     a görgős/TCI fej hőtűrőbb, a PDC hidegen kicsit gyorsabb. bitWearPct = a meglévő S.hw (bits.js) – itt csak a szorzók.
   • Állapot: S.gm = {cv, rb, rbc, rw, ct, fa, ms:{id:időbélyeg}} – a mentés része, így a Sandbox és a Normál játék külön tárolja.
   • A főmenü alatt és rejtett lapnál nem fut. Minden szorzónak van alsó korlátja: a gép sosem ragad be véglegesen. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('geomech');
const cl=(v,a,b)=>v<a?a:v>b?b:v,num=(v,d)=>typeof v==='number'&&isFinite(v)?v:d,isO=o=>o&&typeof o==='object'&&!Array.isArray(o);
const RE=6371e3,KOLA=12262;
// mélységprofil: [mélység m, kőzethőmérséklet °C, kőzetnyomás MPa]
const PROF=[[0,15,.1],[500,25,15],[KOLA,180,331],[15e3,200,400],[35e3,650,1e3],[410e3,1400,14e3],[660e3,1700,24e3],[2890e3,3700,136e3],[5150e3,5200,329e3],[RE,6000,364e3]];
// felhasználói szövegek (mind szerepel a lang/en.js szótárban)
const TX={
 b0:'Talaj és üledékek',b1:'Felső kontinentális kéreg',b2:'Alsó kéreg és Moho',b3:'Felső köpeny és asztenoszféra',b4:'Köpeny-átmeneti zóna',b5:'Alsó köpeny és D″ határ',b6:'Folyékony külső mag',b7:'Szilárd belső mag és a Föld középpontja',
 kola:'Kola SG-3 mélységi rekord',kolaT:'Elérted a Kola SG-3 mélységét: innen a kőzet képlékenyebb és forróbb, a fúrófej gyorsabban kopik.',
 zone:'Új mélységi zóna',rbW:'{i:warn} Kőzetütés-veszély: nagy feszültség a rideg kőzetben. Csökkentsd a fordulatot vagy állj meg!',
 rbB:'{i:blast} Kőzetütés! A kőzet robbanásszerűen leválik – a páncél sérült, a járat összeszűkült.',
 cv30:'{i:rock} A járat fala összenyomódik: nő a haladási ellenállás.',cv75:'{i:ban} Erős szorulás: a járat fala rászorul a gépre. Haladj tovább friss kőzetbe vagy menj haza.',
 pdcHot:'{i:flame} A PDC-lapkák túlhevültek (650–700 °C fölött): gyorsan kopnak. Csökkentsd a fordulatot!',
 telem:'Kőzetmechanika',risk:'Kőzetütés-kockázat',conv:'Falösszenyomódás',drag:'Haladási ellenállás',cut:'Vágóél',rock:'Kőzet',
 c0:'görgős (acélfogas)',c1:'görgős TCI (keményfém betétes)',c2:'PDC (polikristályos gyémánt)',c3:'gyémántimpregnált',c4:'hibrid (PDC + görgő)',c5:'hipotetikus szuperkemény'};
// a 8 mélységi sáv
const BANDS=[[0,500],[500,15e3],[15e3,35e3],[35e3,410e3],[410e3,660e3],[660e3,2890e3],[2890e3,5150e3],[5150e3,RE]].map((r,i)=>({id:'b'+i,i,d0:r[0],d1:r[1],n:TX['b'+i]}));
// mérföldkövek: minden sáv kezdete + a Kola-pont + a Föld középpontja
const MILES=BANDS.slice(1).map(b=>({id:b.id,d:b.d0,n:b.n})).concat([{id:'kola',d:KOLA,n:TX.kola},{id:'ctr',d:RE,n:TX.b7}]).sort((a,b)=>a.d-b.d);
// rétegenként (a játék LY tábla sorrendjében, 11 réteg): ridegség, képlékenység (összenyomódás), koptató hatás
const BR=[0,.1,.55,1,.85,.35,.2,.15,.15,0,.1],PL=[.05,.35,.15,.1,.35,.8,.9,1,1,.6,.7],AB=[1,1.1,1,1.25,1.1,1,1,1,1,.8,1];
// vágóél-típusok a fúrófej-szintek szerint (HD): t0..t1 a hő-degradáció sávja, wH/sH = kopás/lassulás a sáv végén, w/s = alap kopás/sebesség
const CUT=[{k:'roller',t0:900,t1:1300,wH:1.5,sH:.25,w:.9,s:1},{k:'tci',t0:950,t1:1350,wH:1.5,sH:.25,w:.85,s:1},{k:'pdc',t0:650,t1:700,wH:6,sH:.5,w:1,s:1.08},
 {k:'impreg',t0:1100,t1:1400,wH:3,sH:.35,w:1,s:1},{k:'hybrid',t0:1200,t1:1800,wH:2.5,sH:.3,w:.95,s:1.03},{k:'super',t0:2600,t1:4000,wH:2,sH:.3,w:1,s:1}];
const ip=(d,c)=>{d=cl(num(d,0),0,RE);for(let i=1;i<PROF.length;i++)if(d<=PROF[i][0]){const a=PROF[i-1],b=PROF[i],f=(d-a[0])/(b[0]-a[0]);return a[c]+(b[c]-a[c])*f}return PROF[PROF.length-1][c]};
const emit=(e,a)=>{const h=W.HK&&W.HK[e];if(h)for(const f of h.slice()){try{f(a)}catch(x){}}};
const hot=x=>W.BCH?BCHC.heat(x,BCH.k('q')):x;/* v8.00: a váz döntése (js/build.js) */
const GM={TX,PROF,BANDS,MILES,CUT,BR,PL,AB,KOLA,RE,rnd:Math.random,lastD:null,lastX:null,flags:{},
 // ---- mélységprofil (tiszta függvények) ----
 tempC(d){return ip(d,1)},
 pressMPa(d){return ip(d,2)},
 band(d){d=cl(num(d,0),0,RE);for(const b of BANDS)if(d<b.d1)return b;return BANDS[BANDS.length-1]},
 miles(d){return MILES.filter(m=>num(d,0)>=m.d)},
 // ---- állapot ----
 ens(){if(typeof S==='undefined'||!S)return GM.blank();let g=S.gm;if(!isO(g))g=S.gm=GM.blank();return GM.fix(g)},
 blank(){return{cv:0,rb:0,rbc:0,rw:0,ct:20,fa:0,ms:{}}},
 fix(g){g.cv=cl(num(g.cv,0),0,100);g.rb=cl(num(g.rb,0),0,1);g.rbc=cl(num(g.rbc,0),0,600);g.rw=g.rw?1:0;g.ct=cl(num(g.ct,20),-60,9000);g.fa=cl(num(g.fa,0),0,100);
  if(!isO(g.ms))g.ms={};for(const k in g.ms)if(!isFinite(g.ms[k]))delete g.ms[k];return g},
 // ---- vágóél ----
 cutter(t){return CUT[cl(t|0,0,CUT.length-1)]},
 thermal(ct,t){const p=GM.cutter(t),x=cl((num(ct,20)-p.t0)/(p.t1-p.t0),0,1.5);return{x,wear:1+p.wH*x,spd:1-p.sH*Math.min(1,x)}},
 // a kopás okozta lassulás: 50%-ig nincs, 50–80% enyhe (−15%), 80–100% erős (−50%-ig)
 wearSpd(w){w=cl(num(w,0),0,100);return w<=50?1:w<=80?1-.15*(w-50)/30:.85-.35*(w-80)/20},
 // a vágóél célhőmérséklete: kőzet + súrlódás (terhelés, fordulat, kopás), a vízbetörés hűt
 ctTarget(e){let t=GM.tempC(e.d);if(e.drill){const r=cl(num(e.r,.5),0,1.2),k=.5+.5*cl(num(e.rpm,1),.3,2),w=cl(num(e.hw,0),0,100)/100;t+=(60+340*r)*k*(1+.8*w)}
  return t-Math.min(80,Math.max(0,num(e.wi,0))*.12)},
 // ---- kőzetmechanika ----
 rbTarget(e){const li=cl(e.li|0,0,BR.length-1),P=GM.pressMPa(e.d),ucs=Math.max(1,num(e.ucs,100)),sf=cl((P/ucs-.2)/1,0,1);
  return cl(BR[li]*sf*(.35+.65*(e.drill?cl(num(e.ld,.5),0,1):0))*(e.d>KOLA&&li<5?1.1:1),0,1)},
 cvRate(e){if(e.base||e.d<2)return 0;const li=cl(e.li|0,0,PL.length-1),P=GM.pressMPa(e.d),conf=cl(Math.log10(1+P/50)/2.5,0,1.2);
  let pl=PL[li];if(e.d>KOLA&&li===3)pl+=.3;/* a Kola-mélység alatt a gránit képlékennyé válik */
  return pl*conf*(e.drill?.04:e.moving?.06:.12)},
 drag(g,wi){g=g||GM.ens();const c=g.cv;return 1+cl(c-30,0,45)/45*.6+Math.max(0,c-75)/25*1.4+Math.min(.35,Math.max(0,num(wi,0))/1500)},
 // egy lépés valós időben (dt mp). e = környezet; visszaad: események listája. Determinisztikus, ha GM.rnd rögzített.
 step(g,dt,e){const ev=[];dt=cl(num(dt,0),0,5);if(!(dt>0))return ev;
  // vágóél
  const ctT=GM.ctTarget(e);g.ct+=(ctT-g.ct)*(1-Math.exp(-dt/(ctT>g.ct?4:10)));
  // kőzetütés-kockázat
  const rbT=GM.rbTarget(e);g.rb=cl(g.rb+(rbT-g.rb)*(1-Math.exp(-dt/(rbT>g.rb?8:15))),0,1);
  if(g.rbc>0)g.rbc=Math.max(0,g.rbc-dt);
  if(g.rb>=.75&&!g.rw){g.rw=1;ev.push('rbWarn')}else if(g.rb<.6&&g.rw)g.rw=0;
  if(g.rb>=.75&&e.drill&&g.rbc<=0){const lam=(g.rb-.7)*.5;if(GM.rnd()<1-Math.exp(-lam*dt)){const k=(g.rb-.75)/.25;g.cv=cl(g.cv+6+10*k,0,100);g.rb=.4;g.rbc=30;g.rw=0;g.fa=cl(g.fa+5,0,100);ev.push('burst');g.lastBurst=3+12*k}}
  // falösszenyomódás
  const c0=g.cv;g.cv=cl(g.cv+GM.cvRate(e)*dt-(e.drill?Math.max(0,num(e.move,0))*1.5:0),0,100);if(e.base||e.d<2)g.cv=Math.max(0,g.cv-dt*20);
  if(c0<=30&&g.cv>30)ev.push('cv30');if(c0<75&&g.cv>=75)ev.push('cv75');
  if(e.base&&g.fa>0)g.fa=Math.max(0,g.fa-dt*2);
  // PDC hőjelzés
  const th=GM.thermal(g.ct,e.tier);if(GM.cutter(e.tier).k==='pdc'&&th.x>0&&!g.ph){g.ph=1;ev.push('pdcHot')}else if(th.x<=0)g.ph=0;
  return ev},
 // ---- a játékhoz kötés ----
 paused(){if(W.PAU&&PAU.held)return true;try{if(typeof document!=='undefined'&&document.hidden)return true;if(typeof document!=='undefined'&&document.querySelector&&document.querySelector('#mm'))return true}catch(e){}return false},
 env(){const d=Math.max(0,num(S.depth,0));let li=0,ucs=100,r=.5,ld=.5,rpm=1,b=false;try{const L=layer(d);li=LY.indexOf(L);ucs=HR[li]}catch(e){}
  try{r=typeof HEAT==='number'?HEAT:.5}catch(e){}try{if(W.ENG)ld=ENG.ld}catch(e){}try{if(W.RPM)rpm=RPM.k()}catch(e){}try{b=!!base()}catch(e){}
  const drill=S.st!=='idle'&&S.mode==='drill',moving=S.st!=='idle'&&S.mode==='travel';
  let move=0;if(GM.lastD!=null&&drill)move=Math.abs(d-GM.lastD)+Math.abs(num(S.x,0)-GM.lastX);GM.lastD=d;GM.lastX=num(S.x,0);if(move>500)move=0;
  return{d,li,ucs,r,ld,rpm,drill,moving,move,base:b,hw:num(S.hw,0),tier:ERA('f'),wi:S.gm&&S.gm.wi||0}},
 live(real){if(typeof S==='undefined'||!S||GM.paused())return;const g=GM.ens(),e=GM.env();const ev=GM.step(g,Math.min(num(real,0),1),e);
  for(const m of GM.miles(e.d))if(!g.ms[m.id]){g.ms[m.id]=Date.now();try{msg((m.id==='kola'?'{i:oil} '+TX.kolaT:'{i:globe} '+TX.zone+': '+m.n)+' ('+Math.round(m.d).toLocaleString(typeof I18N!=='undefined'?I18N.loc:'hu-HU')+' m)',1)}catch(x){}emit('gm.mile',m)}
  for(const k of ev)GM.on(k,g);GM.flags.ev=ev},
 on(k,g){try{if(k==='rbWarn'){msg(TX.rbW);if(W.alarm3)alarm3()}
  else if(k==='burst'){const dmg=g.lastBurst||5;if(!(S.sbx===1))S.hp=Math.max(5,Math.min(S.hp,S.hp-dmg));S.st='idle';S.mode='';msg(TX.rbB+' (−'+Math.round(dmg)+'%)');if(W.scr)scr(.6,140,40,.9,1)}
  else if(k==='cv30')msg(TX.cv30,1);else if(k==='cv75')msg(TX.cv75);else if(k==='pdcHot')msg(TX.pdcHot)}catch(e){}emit('gm.'+k,g)},
 // ---- szorzók a step()-hez ----
 spd(){try{const g=GM.ens(),t=ERA('f'),p=GM.cutter(t),th=GM.thermal(g.ct,t),pf=W.DRV?DRV.pf():1;return Math.max(.08,p.s*hot(W.GMO?GMOC.heatSpd(th.spd,GMO.k()):th.spd)/* v7.86: Gro'Mor kristálya */ /GM.drag(g,g.wi)*pf)}catch(e){return 1}},
 trv(){try{if(!(S.depth>2))return 1;const g=GM.ens();return Math.max(.25,1/GM.drag(g,g.wi)*(W.DRV?DRV.pf():1))}catch(e){return 1}},
 wearMul(){try{const g=GM.ens(),t=ERA('f'),p=GM.cutter(t),li=LY.indexOf(layer(S.depth));return p.w*hot(W.GMO?GMOC.heatWear(GM.thermal(g.ct,t).wear,GMO.k()):GM.thermal(g.ct,t).wear)*(AB[li]||1)*(S.depth>KOLA?1.2:1)}catch(e){return 1}},
 // ---- a kért nevű állapot-nézetek ----
 geoState(){const g=GM.ens(),d=Math.max(0,num(S.depth,0));return{depthM:d,lithostaticMPa:GM.pressMPa(d),rockTempC:GM.tempC(d),gasPPM:num(g.gp,0),waterInflowLpm:num(g.wi,0),rockBurstRisk:g.rb,rockBurstCooldownS:g.rbc,convergencePct:g.cv}},
 wearState(){const g=GM.ens();return{bitWearPct:cl(num(S.hw,0),0,100),cutterTempC:g.ct,fatiguePct:g.fa,hullIntegrityPct:cl(num(S.hp,100),0,100),boreDragFactor:GM.drag(g,g.wi)}},
 // ---- kijelzés (Adatok panel, fúrófej panel) ----
 info(it){try{const g=GM.ens(),d=S.depth,b=GM.band(d);return it(TX.telem,b.n)+it(TX.rock,Math.round(GM.tempC(d))+' °C · '+GM.fmtP(GM.pressMPa(d)))+it(TX.risk,Math.round(g.rb*100)+'%'+(g.rbc>0?' · {i:timer}'+Math.ceil(g.rbc)+' s':''))+it(TX.conv,Math.round(g.cv)+'% · ×'+GM.drag(g,g.wi).toFixed(2))}catch(e){return''}},
 headLine(){try{const g=GM.ens(),t=ERA('f'),th=GM.thermal(g.ct,t);return`<div class="mu">${TX.cut}: <b class="${th.x>0?'bad':''}">${Math.round(g.ct)} °C</b> · ${TX['c'+t]} · ×${GM.wearMul().toFixed(2)} kopás</div>`}catch(e){return''}},
 fmtP(m){return m>=1000?(m/1000).toFixed(m>=1e4?0:2)+' GPa':(m<10?m.toFixed(1):Math.round(m))+' MPa'}
};
W.GM=GM;
// a fúrófej kopása: a meglévő BIT.wear szorzóval (vágóél-hő, réteg-koptatás, Kola alatti eszkaláció)
if(W.BIT&&!BIT._gm){BIT._gm=1;const w0=BIT.wear;BIT.wear=function(d,L){return w0.call(BIT,d*GM.wearMul(),L)}}
if(W.on)on('sim',real=>{try{GM.live(real)}catch(e){try{DBG.err='geomech: '+(e.message||e)}catch(_){}}});
})(typeof window!=='undefined'?window:globalThis);
