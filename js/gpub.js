/* Drill Up – (d) GPU-bontás (v7.09): a játéknézet rajzolóelemeinek GPU-/böngészőoldali költsége a tulajdonos telefonján.
   A JS-időmérő (js/fprof.js) a GPU munkáját nem látja; ezért itt kísérlet fut: 6 mp-es szakaszonként egy-egy rajzelem ideiglenesen
   ki van kapcsolva, és a játék ténylegesen kirajzolt képkockáinak köze (draw(), a 60 fps-es ütemező után) és saját JS-ideje mérődik.
   Az elem költsége ≈ az alapszakaszok átlaga − a kikapcsolt szakasz átlaga. Az alap az elején és a végén is lefut (melegedés, sodródás).
   • Kapcsolók (GPUB.k, a szakasz indexe): 1 makett-homály (js/hd2dfx.js), 2 fények + sötétség (index.html), 3 Dioráma kőtömbök (HROCK),
     4 műszerfal-vásznak (js/drillui.js, js/gauges.js, js/steam.js), 5 Pixi-beillesztés (a kőzetet a Canvas2D rajzolja), 6 felbontás 1× (Gov.dpr).
   • A mérés alatt az automatikus minőségállítás (Gov) nem lép, hogy a szakaszok összevethetők maradjanak; a végén minden visszaáll.
   • Szakaszonként az első WARM_MS (pl. a felbontásváltás utáni átméretezés) nem minta.
   Képkockánként nincs foglalás: előre lefoglalt típusos tömbök; a statisztika és a szöveg csak a végén készül.
   Indítás és kijelzés: js/diag.js ('gpu' mód, a Diagnosztika ablakából). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gpub');
const C=Object.freeze({
 STAGE_MS:6000,   // egy szakasz hossza
 WARM_MS:1000,    // a szakasz elején ennyi nem minta
 CAPS:1024,       // szakaszonkénti minta-tár (120 Hz-en 8,5 mp)
 MAX_DT:250,      // ennél hosszabb képkocka-köz nem minta (háttér, alvás)
 HITCH_MS:50
});
// [kulcs, magyar, angol] – a 0. és a 7. az alap (semmi sincs kikapcsolva)
const ST=Object.freeze([
 ['base','alap (minden be)','baseline (all on)'],
 ['tilt','makett-homály ki','tilt-shift off'],
 ['light','fények + sötétség ki','lights + darkness off'],
 ['hrock','Dioráma kőtömbök ki','Diorama rock blocks off'],
 ['dash','műszerfal-vásznak ki','dashboard canvases off'],
 ['pixi','Pixi-beillesztés ki (Canvas2D kőzet)','Pixi composite off (Canvas2D rock)'],
 ['dpr1','felbontás 1×','resolution 1×'],
 ['base2','alap újra','baseline again']].map(Object.freeze));
const NS=ST.length,DUR=NS*C.STAGE_MS;
const L=(hu,en,lang)=>{let l=lang;if(!l)try{l=W.I18N&&I18N.lang==='en'?'en':'hu'}catch(e){l='hu'}return l==='en'?en:hu};
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
const GPUB={C,ST,DUR,on:false,k:-1,el:0,lt:0,
 N:new Int32Array(NS),SUM:new Float64Array(NS),JS:new Float64Array(NS),JN:new Int32Array(NS),HK:new Int32Array(NS),SMP:new Float32Array(NS*C.CAPS),
 // a mérés kezdete (DIAG.begin)
 start(){GPUB.N.fill(0);GPUB.SUM.fill(0);GPUB.JS.fill(0);GPUB.JN.fill(0);GPUB.HK.fill(0);GPUB.el=0;GPUB.lt=0;GPUB.k=0;GPUB.on=true},
 // az eltelt idő (ms) a rögzítés kezdete óta – DIAG.tick hívja képkockánként; a szakaszváltásnál a képkocka-köz lánca újraindul
 at(el){if(!GPUB.on||!(el>=0))return;GPUB.el=el;const k=Math.min(NS-1,Math.floor(el/C.STAGE_MS));if(k!==GPUB.k){GPUB.k=k;GPUB.lt=0}},
 warm(){return GPUB.el-GPUB.k*C.STAGE_MS<C.WARM_MS},
 // egy kirajzolt játék-képkocka (index.html draw(), a 60 fps-es ütemező után): ts = rAF-idő
 frame(ts){if(!GPUB.on)return;const lt=GPUB.lt;GPUB.lt=ts;if(!(lt>0)||GPUB.warm())return;const dt=ts-lt,k=GPUB.k;if(!(dt>0&&dt<C.MAX_DT))return;
  const n=GPUB.N[k];if(n<C.CAPS)GPUB.SMP[k*C.CAPS+n]=dt;GPUB.N[k]=n+1;GPUB.SUM[k]+=dt;if(dt>C.HITCH_MS)GPUB.HK[k]++},
 // a képkocka saját JS-ideje (ms)
 js(ms){if(!GPUB.on||GPUB.warm()||!(ms>=0&&ms<C.MAX_DT))return;GPUB.JS[GPUB.k]+=ms;GPUB.JN[GPUB.k]++},
 // a mérés vége (DIAG.finish / cancel): minden kapcsoló visszaáll; az eredmény (nem képkockánkénti)
 stop(){const was=GPUB.on;GPUB.on=false;GPUB.k=-1;GPUB.lt=0;return was?GPUB.result():null},
 result(){const o={st:[],base:0};
  for(let k=0;k<NS;k++){const n=Math.min(GPUB.N[k],C.CAPS),a=GPUB.SMP.slice(k*C.CAPS,k*C.CAPS+n).sort(),avg=GPUB.N[k]?GPUB.SUM[k]/GPUB.N[k]:0,js=GPUB.JN[k]?GPUB.JS[k]/GPUB.JN[k]:0;
   o.st.push({key:ST[k][0],n:GPUB.N[k],avg:r2(avg),fps:avg>0?r1(1000/avg):0,p95:n?r1(a[Math.min(n-1,Math.floor(n*.95))]):0,hk:GPUB.HK[k],js:r2(js),wait:r2(Math.max(0,avg-js))})}
  const b0=o.st[0],b1=o.st[NS-1],bs=[b0,b1].filter(s=>s.n>0);o.base=bs.length?r2(bs.reduce((a,s)=>a+s.avg,0)/bs.length):0;
  o.drift=b0.n&&b1.n?r2(b1.avg-b0.avg):0;for(const s of o.st)s.gain=s.n&&o.base?r2(o.base-s.avg):0;return o},
 // kapcsoló-lekérdezés a bekötési helyeken (k: a szakasz indexe)
 off(k){return GPUB.on&&GPUB.k===k&&!(k===0||k===NS-1)},
 name(k,lang){const s=ST[k];return s?L(s[1],s[2],lang):''},
 // a jelentés sorai (DIAG.text)
 lines(r,lang){const T=(hu,en)=>L(hu,en,lang),out=[];if(!r||!r.st)return out;
  out.push(T('Alap','Baseline')+': '+r.base+' ms / '+T('képkocka','frame')+(r.base>0?' ('+r1(1000/r.base)+' fps)':'')+' · '+T('sodródás (alap a végén − az elején)','drift (baseline end − start)')+': '+(r.drift>0?'+':'')+r.drift+' ms');
  for(let k=0;k<r.st.length;k++){const s=r.st[k];out.push((k+1)+'. '+GPUB.name(k,lang)+': '+(s.n?s.avg+' ms ('+s.fps+' fps) · p95 '+s.p95+' ms · JS '+s.js+' + '+T('GPU / várakozás','GPU / wait')+' '+s.wait+' ms · '+T('akadás','hitches')+' '+s.hk+' · '+s.n+T(' képkocka',' frames')
   +(k>0&&k<r.st.length-1?' · '+T('nyereség','gain')+': '+(s.gain>0?'+':'')+s.gain+' ms':''):T('nincs minta','no samples')))}
  out.push(T('Olvasat: a nyereség az alap és a kikapcsolt szakasz különbsége – ennyi időbe kerül az elem a képkockában (ha nagyobb a sodródásnál).','Reading: the gain is the baseline minus the stage with the element off – what the element costs per frame (when larger than the drift).'));
  return out}
};
W.GPUB=GPUB;
})(typeof window!=='undefined'?window:globalThis);
