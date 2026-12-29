/* js/surfwarm.js – v7.13 D: a felszín gyorsítótárának előre-építése hazatéréskor (SWARM) és a felszín-újrarajzolás naplózása.
   Tünet (tulajdonosi telefon): hazatéréskor a teljes felszín pár másodpercig fekete volt, majd újrarajzolódott.
   Valószínű okok (fej nélkül nem reprodukálható, ezért mindkettőre van védelem és naplóbejegyzés):
   • a Dioráma-égbolt csempéi (js/hd2dsky.js HSKY.tile) napszak-fokozatonként épülnek, és csak a felszínen – hosszú föld alatti út után
     a fokozat megváltozik, és az ÖSSZES réteg egyszerre, az első felszíni képkockában készül újra (hosszú képkocka);
   • Androidon a böngésző memóriahiánykor elveheti a háttérvásznak tartalmát (2D „context lost”): a tárolt csempe üres, amíg újra nem készül.
   Javítás: felfelé úton (HAZA, fel, csörlő), a felszín közelében (PREWARM_M) képkockánként EGY réteg előre elkészül az aktuális
   napszakra; az elveszett vásznú csempe újraépül. Minden építés és az érkezés utáni első képkockák költsége a diagnosztikai naplóba kerül.
   noGC: képkockánként csak számolás; csempe-építés (foglal) legfeljebb egy rétegnyi, és csak ha tényleg hiányzik. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('surfwarm');
const K=Object.freeze({AWAY_M:40,/* ennél mélyebben „távol” a felszíntől */PREWARM_M:160,/* ettől a mélységtől felfelé menet előre épít */ARRIVE_N:45,/* az érkezés utáni ennyi képkocka költségét figyeli */SLOW_MS:4/* ennél hosszabb csempe-építés naplózva */,FREE_N:20/* ennyi fél mp folyamatos Pixi-ég után a tartalék csempék felszabadulnak */});
const now=()=>{const p=W.performance;return p&&p.now?p.now():Date.now()};
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const SWARM={K,away:false,k:0,arr:0,amx:0,nb:0,nl:0,dayV:1,dayT:-1e9,
 // a felszín napszaka (index.html drawF: el = sin((óra − 6)/12·π), day = clamp(3·el + 0,35, 0, 1)); másodpercenként frissül
 day(t){if(t-SWARM.dayT<1000)return SWARM.dayV;SWARM.dayT=t;const d=new Date(),hr=d.getHours()+d.getMinutes()/60,el=Math.sin((hr-6)/12*Math.PI);SWARM.dayV=cl(el*3+.35,0,1);return SWARM.dayV},
 layers(){const T=W.THEMEDATA;return T&&T.HSKY&&T.HSKY.L?T.HSKY.L:null},
 // v8.22: ha az eget a js/gfxsurf.js adja, ezek a csempék sosem kerülnek a képre: ne készüljenek el (négy nagy vászon volt minden hazatéréskor)
 gpu(){const G=W.GSURF;return!!(G&&G.want&&G.want())},
 // egy réteg csempéje hiányzik-e (rossz napszak, nincs, vagy elveszett a vászon tartalma)
 miss(l,day){const H=W.HSKY;if(!H||!H.tiles)return false;const r=H.tiles[l],bi=Math.round(cl(+day||0,0,1)*8);if(!r||!r.t||r.b!==bi)return true;return SWARM.lost(r.t)},
 lost(cv){try{const c=cv.getContext&&cv.getContext('2d');return!!(c&&c.isContextLost&&c.isContextLost())}catch(e){return false}},
 // egy réteg építése (előre vagy pótlólag), naplózva
 build(l,day,why){const H=W.HSKY,r=H.tiles[l];if(r&&r.t&&SWARM.lost(r.t)){r.b=-1;SWARM.nl++;if(W.DLOG)DLOG.add(DLOG.C.CACHE,0,0,'elveszett vászon újra/lost canvas rebuilt: '+l)}
  const t0=now();H.tile(l,day);const ms=now()-t0;SWARM.nb++;
  if(W.DLOG){if(why==='pre')DLOG.add(DLOG.C.PREWARM,typeof S!=='undefined'?Math.round(S.depth):0,Math.round(ms*10)/10,'égbolt/sky '+l);else if(ms>=K.SLOW_MS)DLOG.add(DLOG.C.SURF,Math.round(ms*10)/10,0,'égbolt-csempe/sky tile '+l+' ('+why+')')}return ms},
 tick(){if(typeof S==='undefined'||!S)return;const d=+S.depth||0,t=now();
  if(d>K.AWAY_M){if(!SWARM.away){SWARM.away=true;SWARM.k=0}}
  const up=S.st==='H'||S.st==='U'||!!(W.WIN&&WIN.on&&WIN.on());
  if(SWARM.away&&up&&d<K.PREWARM_M&&d>.5){const L=SWARM.layers();if(L&&W.HSKY&&W.THEME&&THEME.hd&&THEME.hd()&&!SWARM.gpu()){const day=SWARM.day(t);
    // képkockánként legfeljebb egy hiányzó réteg
    for(let n=0;n<L.length;n++){const l=L[SWARM.k%L.length];SWARM.k++;if(SWARM.miss(l,day)){SWARM.build(l,day,'pre');break}}}}
  // érkezés: az első felszíni képkockák közül a leghosszabb (valódi képkocka-idő) a naplóba
  if(SWARM.away&&d<=.5){SWARM.away=false;SWARM.arr=K.ARRIVE_N;SWARM.amx=0;if(W.DLOG)DLOG.add(DLOG.C.SURF,0,0,'hazatérés – felszín/arrival – surface')}
  /* v7.14: a valódi képkocka-idő (két kirajzolt képkocka közti idő, DLOG.P.dt) – a DBG.raw itt mindig 0 volt */
  if(SWARM.arr>0){const raw=W.DLOG&&DLOG.P&&DLOG.P.dt>0?DLOG.P.dt:0;if(raw>SWARM.amx)SWARM.amx=raw;SWARM.arr--;if(SWARM.arr===0&&W.DLOG)DLOG.add(DLOG.C.ARRIVE,Math.round(SWARM.amx*10)/10,K.ARRIVE_N,'')}},
 // a felszínen (a rajz előtt) az elveszett vásznú csempék pótlása; ritkítva (nem minden képkockán)
 heal(t){if(typeof S==='undefined'||!S||S.depth>2||!W.HSKY||!W.HSKY.tiles)return;if(t-SWARM.ht<500)return;SWARM.ht=t;const L=SWARM.layers();if(!L)return;
  for(let i=0;i<L.length;i++){const r=W.HSKY.tiles[L[i]];if(r&&r.t&&SWARM.lost(r.t)){r.b=-1;SWARM.nl++;if(W.DLOG)DLOG.add(DLOG.C.CACHE,0,0,'elveszett vászon/lost canvas: '+L[i])}}},
 ht:0,
 // v8.23: indításkor, a Pixi betöltése előtt négy nagy csempe még elkészül; ha már tartósan a Pixi adja az eget, felszabadulnak
 fr:0,free(t){if(t-SWARM.ft<500)return;SWARM.ft=t;const H=W.HSKY;if(!H||!H.tiles||!SWARM.gpu()||!(W.GFX&&GFX.state==='run')){SWARM.fr=0;return}if(++SWARM.fr===K.FREE_N)H.flush()},ft:0
};
W.SWARM=SWARM;
// a HSKY.tile építéseinek naplózása (mikor, mennyi ideig, mi miatt): csak hiányzó csempénél mér
function wrap(){const H=W.HSKY;if(!H||H._sw)return;const o=H.tile;H._sw=1;H.tile=function(l,day){if(!SWARM.miss(l,day))return o(l,day);const t0=now(),r=o(l,day),ms=now()-t0;
  if(ms>=K.SLOW_MS&&W.DLOG&&!SWARM.inb)DLOG.add(DLOG.C.SURF,Math.round(ms*10)/10,0,'égbolt-csempe/sky tile '+l+(typeof S!=='undefined'&&S.depth<1?' (felszín/surface)':''));return r}}
const ob=SWARM.build;SWARM.build=function(l,day,why){SWARM.inb=1;try{return ob(l,day,why)}finally{SWARM.inb=0}};
if(W.on)W.on('frame',()=>{try{wrap();const t=now();SWARM.tick();SWARM.heal(t);SWARM.free(t)}catch(e){}});
})(typeof window!=='undefined'?window:globalThis);
