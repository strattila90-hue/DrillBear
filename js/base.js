/* Drill Up – alapok: eseménykampók, mentésvédelem, teljesítmény-szabályozó.
   Csak window.* kiterjesztéseket ad; a játék magja ettől függetlenül is elindul (tartalék ágakkal). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('base');
// ---------- eseménykampók ----------
W.HK=W.HK||{};
W.on=(e,f)=>{/* v7.05: a regisztráló modul neve a Diagnosztika profiljához (js/fprof.js) */if(typeof f==='function'&&f._m===undefined){try{const m=W.MODS;f._m=m&&m.length?m[m.length-1]:''}catch(x){}}(W.HK[e]=W.HK[e]||[]).push(f)};
W.off=(e,f)=>{const h=W.HK[e];if(h){const i=h.indexOf(f);if(i>=0)h.splice(i,1)}};
// ---------- mentés ----------
const KEY='drillup1',BAK='drillup1_bak',BAK2='drillup1_bak2',VER=10;/* v8.19: 9 -> 10 – a fejlesztések alapanyagának polca, S.mt (js/upmat.js) */ /* v7.97: 8 -> 9 – a mély ásványok tömörebbek: a készlet tömege átváltva, az értéke marad (MIG[8]). */ /* v7.14: 7 -> 8 – a visszaút-verem egyszeri tömörítése (MIG[7]); az adatszerkezet nem változik */
const ls={get(k){try{return W.localStorage.getItem(k)}catch(e){return null}},set(k,v){try{W.localStorage.setItem(k,v);return true}catch(e){return false}},del(k){try{W.localStorage.removeItem(k)}catch(e){}}};
const isObj=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const clone=v=>v==null||typeof v!=='object'?v:JSON.parse(JSON.stringify(v));
// hiányzó kulcsok pótlása; a meglévő érték sosem íródik felül
function fill(t,d){for(const k in d){if(t[k]===undefined||t[k]===null)t[k]=clone(d[k]);else if(isObj(d[k])&&isObj(t[k]))fill(t[k],d[k])}return t}
// migrációk: MIG[n] az n. verzióról az n+1-edikre emel (idempotens)
const MIG={1:o=>{o.u=isObj(o.u)?o.u:{};if(o.u.f==null)o.u.f=0;if(typeof o.st!=='string'||o.st.length>1)o.st='idle';if(!Array.isArray(o.tr))o.tr=[];if(!Array.isArray(o.tn))o.tn=[];if(o.depth>0&&!o.tr.length)o.tr=[['D',o.depth]]}};
// v5.88 (6->7): új, 10 szintes fejlesztési ágak – „mindenki újrakezdi”: minden gép-alkatrész az 1. szintre (rozsdatemető) esik,
// a gép hazakerül a bázisra, a fúrófej-raktár kiürül; a pénz, a járatok, a gyűjtemény és a bázis-épületek (u.b) megmaradnak
MIG[6]=o=>{const u=isObj(o.u)?o.u:{};o.u=Object.assign({},u,{d:0,h:0,f:0,t:0,c:0,g:0});o.hf=0;o.hw=0;o.hs=[];o.depth=0;o.x=0;o.tr=[];o.st='idle';o.hp=100;
 if(typeof o.fuel==='number')o.fuel=Math.min(o.fuel,300);if(typeof o.gf==='number')o.gf=Math.min(o.gf,80);o.lvReset=1};
/* v7.16: a 3 -> 4 lépésből a járatlámpák kiosztása megszűnt; a fékasszisztens alapértéke marad */
MIG[3]=o=>{if(o.set&&typeof o.set==='object'&&o.set.abk==null)o.set.abk=1};
function addMig(from,fn){const prev=MIG[from];MIG[from]=prev?o=>{prev(o);fn(o)}:fn}
/* v7.14 (7 -> 8): a régi, tömörítetlen visszaút-verem EGYSZER tömörül (ismételt tömörítés vándorolhatna – ezért nem minden betöltéskor) */
MIG[7]=o=>{if(Array.isArray(o.tr)&&W.TPACK)try{TPACK.all(o.tr)}catch(e){}};
/* v7.97 (8 -> 9): core/game/oremass.js */
MIG[8]=o=>{if(W.OREM)OREM.fix(o)};
function migrate(o,from){for(let v=from;v<VER;v++)if(MIG[v])MIG[v](o)}
const Save={VER,KEY,addMig,lastBak:0,err:null,info:null,len:0,
 load(init,san){let raw=ls.get(KEY),obj=null,src='new';
  if(raw!==null){try{obj=JSON.parse(raw);if(!isObj(obj))throw 0;src='main'}catch(e){ls.set('drillup1_corrupt',raw);obj=null}}
  if(!obj){for(const b of [BAK,BAK2]){const s=ls.get(b);if(!s)continue;try{const o=JSON.parse(s);if(isObj(o)){obj=o;src=b;break}}catch(e){}}}
  /* v7.46: sérült verziószám (szöveg, tört, negatív) ne indítson végeláthatatlan átalakítást */const v0=obj?obj.v||1:VER,rv=Number.isInteger(v0)&&v0>=1?v0:VER;
  if(obj&&rv<VER){const pk=KEY+'_pre_v'+rv;if(ls.get(pk)===null)ls.set(pk,raw!==null&&src==='main'?raw:JSON.stringify(obj));migrate(obj,rv)}
  const S=fill(obj||{},init());S.v=VER;if(san)san(S,init);Save.info={src,from:rv};return S},
 /* v7.20 M1 (docs/TERV_asvany_meleg_mentes.md 1.): a járatlista (S.tn) szakaszai mentéskor centiméterre, az időbélyegük egészre
    kerekítve (eddig 17 jegy: kb. 85–100 bájt / szakasz, egy ARC-forduló kb. 1,5 KB). A futó állapot nem változik, csak a mentett szöveg;
    a formátum ugyanaz (régi mentés betöltődik). Mentéskor fut (2 mp-cel a megállás után, legfeljebb 30 mp-enként), nem a képkocka-ciklusban. */
 rnd(k,v){if(k!=='tn'||!Array.isArray(v)||!this||this.tn!==v||!('cash' in this))return v;const o=new Array(v.length);
  for(let i=0;i<v.length;i++){const g=v[i];if(!Array.isArray(g)){o[i]=g;continue}const r=new Array(g.length);for(let j=0;j<g.length;j++){const x=g[j];r[j]=typeof x!=='number'||!isFinite(x)?x:j<4?Math.round(x*100)/100:Math.round(x)}o[i]=r}return o},
 save(S){if(!S||!isFinite(S.cash)||!isFinite(S.depth)||!isFinite(S.fuel)){Save.err='Sérült játékállapot – a mentést kihagytam';return false}
  let str;try{str=JSON.stringify(S,Save.rnd)}catch(e){Save.err='A mentés nem készíthető el';return false}Save.len=str.length;/* v7.19 K0: a mentés mérete az állapotkép-naplóhoz (js/dlog.js) */
  if(!ls.set(KEY,str)){ls.del(BAK2);ls.del(BAK);ls.del('drillup1_corrupt');if(!ls.set(KEY,str)){Save.err='A mentés nem sikerült (elfogyott a tárhely)';return false}}
  const now=Date.now();if(S.sbx!==1&&now-Save.lastBak>6e5){/* sandboxban a tartalékok a normál játékot őrzik */Save.lastBak=now;const old=ls.get(BAK);if(old)ls.set(BAK2,old);ls.set(BAK,str)}
  Save.err=null;return true},
 exportStr(S){return JSON.stringify({app:'drillup',v:VER,at:Date.now(),data:S})},
 importStr(str,san,init){let o;try{o=JSON.parse(str)}catch(e){return 'Érvénytelen fájl (nem JSON).'}
  const d=isObj(o)&&o.app==='drillup'?o.data:o;if(!isObj(d)||typeof d.cash!=='number')return 'Ez nem DrillBear™ mentés.';delete d.sbx;delete d.sl;/* a betöltött mentés a futó helyre kerül (js/slots.js) */
  const cur=ls.get(KEY);if(cur!==null)ls.set('drillup1_pre_import',cur);
  migrate(d,d.v||1);const S=fill(d,init());S.v=VER;if(san)san(S,init);
  if(!ls.set(KEY,JSON.stringify(S)))return 'Nem sikerült menteni (elfogyott a tárhely).';return null}};
W.Save=Save;
// ---------- teljesítmény-szabályozó ----------
/* v6.13: Auto módban a látvány sosem egyszerűsödik (Gov.q = 2, minden effekt); csak a felbontás lép lefelé fokozatosan:
   natív DPR -> 2× -> 1,5× (RS), ha a simított képidő SLOW_MS fölött marad DN_MS-ig; tartósan sima futásnál (UP_MS) visszalép.
   Ismételt le-fel váltás után egyre később lép fel (hiszterézis). Ha 1,5×-en is lassú, utolsó tartalékként 30 fps (Gov.lr ≥ 1 -> MOB.half).
   „Natív felbontás kényszerítése” (eszköz-szintű, localStorage du_nat = '1'): a felbontás mindig natív.
   A kézi fokozatok (Turbó, Alacsony, Közepes, Magas) változatlanok. */
const NAT_KEY='du_nat';
const Gov={mode:'a',q:2,lr:0,rs:0,ema:16.7,lowT:0,highT:0,cool:0,wf:0,tch:false,
 /* v7.19 K0: érintőképernyős eszközön Auto módban DPR_CAP fölötti kijelzőn a natív lépcső (0) tiltva – a telefonos mérés szerint a natív
    felbontásra (3,25×) lépés után a 2D-s játéktér elvesztette a grafikus gyorsítást, és csak az app újraindítása hozta vissza */
 DPR_CAP:2,
 /* v8.08: számítógépen a lépcső a játéktér képpontszámát is korlátozza (0 = nincs korlát): átlagos monitoron a DPR 1, ott a 2× / 1,5× lépcső semmit
    sem változtatott, a nagy vászon pedig a telefonénak többszöröse. MIN: ennél kisebb sűrűségre nem megy; START: ennél több képpontnál egy lépcsővel lejjebbről indul */
 PX:Object.freeze([0,1.5e6,9.5e5]),PX_MIN:.65,PX_START:4.2e6,
 area(){const w=+W.innerWidth,h=+W.innerHeight;return w>0&&h>0?w*h:0},
 // az Auto lépcső sűrűsége d kijelző-sűrűségnél
 step(i,d){const c=Gov.RS[i],r=c?Math.min(d,c):d,px=Gov.PX[i],A=Gov.tch||!px?0:Gov.area();return A>0?Math.min(r,Math.max(Gov.PX_MIN,Math.sqrt(px/A))):r},
 RS:Object.freeze([0,2,1.5]),/* 0 = natív */SLOW_MS:20,FAST_MS:17.5,/* v7.15: 60 fps-es célnál; a tényleges küszöb a célidő SLOW_K / FAST_K-szorosa (Gov.per) */SLOW_K:1.2,BAD_K:2.2,FAST_K:1.05,/* v7.16: hiszterézis a takarékos szinthez: kilépni csak akkor, ha a munkaidő a TELJES célidő HYST_K-szorosa alatt van; minden újabb belépés a tartást duplázza (legfeljebb 2^LR_BK) */HYST_K:.75,LR_BK:3,lrN:0,DN_MS:5000,UP_MS:15000,COOL_MS:3e4,LR_MAX:1,/* v7.79: 60 fölötti (120 Hz-es) célnál, ha a legkisebb felbontás sem elég, előbb egyenletes 60 fps (c60), és csak ha az sem megy, 30. A felbontás c60 mellett vissza is élesedhet. Zuhanás közben nem érvényes */C60:60,c60:0,
 natV:ls.get(NAT_KEY)==='1',
 nat(){return Gov.natV},
 setNat(v){Gov.natV=!!v;ls.set(NAT_KEY,v?'1':'0');if(v){Gov.rs=0;Gov.lr=0}Gov.lowT=Gov.highT=0;try{if(W.THEME&&THEME.flush)THEME.flush()}catch(e){}},
 // teljes látvány: Auto mód vagy kényszerített natív – a felbontást a lépcső adja (THEME.pd is ezt követi)
 full(){return Gov.natV||Gov.mode==='a'},
 init(m){Gov.setMode(m==null?'a':m)},
 setMode(m){Gov.c60=0;Gov.dn=0;Gov.up=0;Gov.cool=0;const n=+m;Gov.mode=(m==='a'||m==null)?'a':m==='t'?'t':isFinite(n)?Math.min(2,Math.max(0,n|0)):'a';Gov.lowT=Gov.highT=0;Gov.lr=Gov.mode==='t'?2:0;Gov.lrN=0;{const g=Gov.guess();Gov.tch=g===1;Gov.rs=Gov.mode==='a'&&!Gov.natV?Math.max(g?1:0,Gov.rsMin()):0}Gov.q=Gov.mode==='a'?2:Gov.mode==='t'?0:Math.min(2,Math.max(0,Gov.mode))},
 // indulási lépcső: telefonon/táblán 2×-ről indul (sima futásnál felvált natívra), asztalon natív
 guess(){const n=W.navigator||{};let coarse=false;try{coarse=!!(W.matchMedia&&W.matchMedia('(pointer:coarse)').matches)}catch(e){}if((n.maxTouchPoints||0)>0&&coarse)return 1;const d=+W.devicePixelRatio||1;return Gov.area()*d*d>Gov.PX_START?2:0},
 /* v7.19 K0: a legkisebb megengedett lépcső – 1 (2×), ha érintőképernyős eszközön Auto módban a kijelző DPR-je DPR_CAP fölött van; a kézi
    „Natív felbontás” (natV) és a kézi fokozatok ezt nem érintik */
 rsMin(){if(Gov.mode==='a'&&!Gov.natV&&W.GHEAL&&GHEAL.low)return Gov.RS.length-1;/* v8.74: a videokártya memóriája kevés volt */if(Gov.mode!=='a'||Gov.natV||!Gov.tch)return 0;const d=+W.devicePixelRatio||1;return d>Gov.DPR_CAP?1:0},
 /* v7.19 K0: képkockánként egyszer, a draw() hívja. A szabályozó csak olyan képkockából tanul, amelyen a játéktér kirajzolódott (drawF
    beállítja a wf jelzőt): a depó és a menük gyors képkockái nem emelik a felbontást (és nem is csökkentik) – a gyors szakasz számlálója
    ilyenkor nullázódik, így felfelé csak folyamatos, játékteres gyors szakasz léptet */
 tick(ms){const w=Gov.wf;Gov.wf=0;if(w)Gov.frame(ms);else Gov.highT=0},
 /* v7.15: a cél képkockaideje (ms) – a képkocka-korlátból (MOB.fps), kijelző saját frissítésénél a mért kijelző-frekvenciából (DLOG.P.hz, legalább 60).
    Eddig a küszöbök fixen 60 fps-hez tartoztak: 120-as célnál 57 fps is „gyorsnak” számított. */
 per(full){let f=60;try{if(full&&W.MOB&&MOB.half&&MOB.half())f=S.set.fps==null?(Gov.c60?Gov.C60:0):+S.set.fps||0;else if(W.MOB&&MOB.fps)f=MOB.fps();if(!(f>0)){const h=W.DLOG&&DLOG.P?+DLOG.P.hz:0;f=h>=60&&h<=240?h:60}}catch(e){f=60}return 1000/f},
 /* v7.15: a takarékos szint (Gov.lr) csak automatikus képfrissítésnél (S.set.fps == null) jelent valamit (MOB.half: 30 fps-es rajzolás) –
    rögzített képfrissítésnél nem lép, és ha a játékos átállít, lenullázódik */
 lrOk(){try{return typeof S==='undefined'||!S.set||S.set.fps==null}catch(e){return true}},
 frame(ms){if(Gov.mode!=='a'||(W.GPUB&&GPUB.on))return;/* v7.09: a (d) GPU-bontás alatt a minőség nem lép */if(!(ms>0&&ms<1e3))return;Gov.ema+=(ms-Gov.ema)*.05;if(Gov.cool>0)Gov.cool-=ms;
  const lok=Gov.lrOk(),l6=lok||S.set.fps===0;/* v8.34: „kijelző saját” mellett is van egyenletes 60-as fokozat (melegedés); a 30-as csak automatikusnál */if(!lok&&Gov.lr)Gov.lr=0;if(!l6)Gov.c60=0;const pm=Gov.per(),sl=pm*Gov.SLOW_K,fa=pm*Gov.FAST_K;
  if(Gov.ema>sl){Gov.lowT+=Gov.ema>Math.max(sl,Gov.SLOW_MS)*Gov.BAD_K?2*ms:ms;/* v8.08: nagyon lassú (kb. 23 fps alatti) képnél fele idő alatt lép */Gov.highT=0}else if(Gov.ema<fa){Gov.highT+=ms;Gov.lowT=0}else{Gov.lowT=Gov.highT=0}
  const last=Gov.RS.length-1,rm=Gov.rsMin();if(!Gov.natV&&Gov.rs<rm)Gov.rs=rm;
  if(Gov.lowT>Gov.DN_MS){Gov.lowT=0;Gov.ema=pm;
   if(!Gov.natV&&Gov.rs<last){Gov.rs++;if(Gov.up){Gov.dn=Math.min(3,(Gov.dn||0)+1);Gov.up=0}Gov.cool=Gov.COOL_MS*(1<<(Gov.dn||0))}
   else if(l6&&!Gov.c60&&!Gov.lr&&pm<1000/Gov.C60-.5&&!(W.NET&&NET.falling)){Gov.c60=1;Gov.cool=Math.max(Gov.cool,Gov.COOL_MS)}
   else if(lok&&Gov.lr<Gov.LR_MAX&&!(W.NET&&NET.falling)/* v7.25.2 F1: zuhanás közben nem lép a 30 fps-es tartalékra */){Gov.lr++;Gov.cool=Math.max(Gov.cool,Gov.COOL_MS*(1<<Gov.lrN));Gov.lrN=Math.min(Gov.LR_BK,Gov.lrN+1)}}
  else if(Gov.highT>Gov.UP_MS&&Gov.cool<=0){Gov.highT=0;if(Gov.lr){/* v7.16: csak ha a teljes célhoz is bőven belefér (különben a 30-as cél miatt mindig „gyors” lenne -> ki-be kapcsolgatás) *//* v8.02: a kiút a 60-as fokozat, a mérce is legfeljebb az – a 120 Hz-es céllal (6,25 ms) örökre 30-on ragadhatott */if(Gov.ema<Math.max(Gov.per(true),1000/Gov.C60)*Gov.HYST_K){Gov.lr--;if(Gov.per()<1000/Gov.C60-.5)Gov.c60=1}}else if(Gov.rs>rm){Gov.rs--;Gov.up=1}}},
 parts(){return [70,120,260][Gov.q]},rate(){return [.4,.7,1][Gov.q]},dust(){return Gov.q>0},
 // a vászon sűrűsége: kényszerített natív -> mindig a kijelzőé; Auto -> a lépcső szerint; kézi fokozat -> a régi sapkák (v5.90)
 dpr(d){if(W.GPUB&&GPUB.on){const g=GPUB.dpr();if(g>0)return Math.min(d,g)}/* v7.10 (e) GPU-bontás: felbontás-szakaszok (1,5× és 1×) */if(Gov.natV)return d;if(Gov.mode==='a')return Gov.step(Math.max(Gov.rs,Gov.rsMin()),d);return Gov.lr>=2?Math.min(d,.75):Gov.lr?Math.min(d,1):Math.min(d,[1.5,1.5,2][Gov.q])},
 natHTML(){const L=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?en:hu}catch(e){return hu}};return'<br><label><input type="checkbox" '+(Gov.natV?'checked':'')+' onchange="Gov.setNat(this.checked)"> {i:lens} '+L('Natív felbontás kényszerítése (a legélesebb kép; gyenge telefonon akadhat)','Force native resolution (sharpest image; may stutter on weak phones)')+'</label>'}};
W.Gov=Gov;
})(typeof window!=='undefined'?window:globalThis);
