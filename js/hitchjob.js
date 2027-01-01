/* js/hitchjob.js – v8.44: mi futott éppen akadáskor (HJOB). A ritka, nagyobb munkák (sütések, Depó gépképe, mentés, lapváltás) idejét méri, és a két
   képkocka közti legnagyobbat adja a naplónak (js/dlog.js: poll, hitch). Munkánként két óraolvasás; szöveget, objektumot nem hoz létre.
   Egymásba ágyazott munkáknál mindegyik csak a saját idejét kapja, így a tényleges okozó neve látszik. A 'frame'-figyelőket az EV (index.html) méri
   (lap0, lap), egy-egy óraolvasással. Az érintéskezelők és a böngésző saját munkája: core/engine/longframe.js. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hitchjob');
const FR_MS=25;// a képkocka maradék számítása (sim, drawF) csak ennél hosszabban számít oknak
const MIN_MS=8;// ennél rövidebb munka nem magyaráz akadást
// [objektum, metódus, név a naplóban]; objektum nélkül: globális függvény
const LIST=Object.freeze([['D2G','shot','Depó gépképe, felvétel / Depot machine picture, capture'],['D2G','step','Depó gépképe, lépés / Depot machine picture, step'],['D2K','part','Depó képei / Depot pictures'],
 ['SKB','bakeL','ég: hegy, erdő / sky: hills, forest'],['SKB','bakeC','ég: felhők / sky: clouds'],['SKB','bakeM','ég: hold / sky: moon'],
 ['SBK','bakeT','bázis csempéje / base tile'],['SBK','bakeTr','vonat képei / train pictures'],['SYARD','bakeG','homokos udvar / sand yard'],['SYARD','bakeP','udvari tárgyak / yard props'],['SYARD','bakeS','udvar szelete / yard slice'],
 ['SITEB','bake','épületek / buildings'],['FRB','bake','daru, csarnok / crane, hall'],['LIFTR','bake','LIFT'],['WCH','bake','kőzetdarab / rock chunk'],
 ['MBK','bake','gép sütése / machine bake'],['MBK','sheet','fúrófej lapja / drill head sheet'],['MBK','hot','izzó fúrófej lapja / hot drill head sheet'],['Save','save','mentés / save'],['','view','lap felépítése / page build'],['D2A','warm','Depó hangmintái / Depot sound samples'],['D2S','size','Depó rétegei / Depot layers'],['YGATE','frame','kapu, kerítés / gate, fence'],
 ['BPM','step','Műhely gépképe / Workshop machine picture'],['LAY','measure','elrendezés mérése / layout measuring'],['DESK','uis','képernyőméret mérése / screen size measuring'],['CDK','tick','műszerfal / dashboard'],['TUB','frame','csőműszerek / tube gauges'],
 ['NAVU','tick','menüsor / menu bar'],['MMSH','add','menü kőszilánkjai / menu rock shards'],['GW','draw','Pixi-világ rajza / Pixi world drawing'],['','aInit','hangrendszer indítása / sound system start'],['','go','irányváltás / direction change'],['','showMM','menü megnyitása / opening the menu'],['','hideMM','menü bezárása / closing the menu'],
 /* v8.59: a Pixi-világ rajzának részei, külön névvel */['GFX','size','Pixi-vászon átméretezése / Pixi canvas resize'],['WGL','up','kőzetdarab feltöltése / rock chunk upload'],['GFXP','mergeW','szikrák és szemcsék / sparks and grains']].map(Object.freeze));
const FR=Object.freeze(['sim','drawF']),FRN=Object.freeze(['szimuláció / simulation','a képkocka rajza / frame drawing']);// a képkocka teljes számítása és rajza: összegezve
const now=()=>W.performance&&W.performance.now?W.performance.now():Date.now();
let ch=0,lt=0;// ch: a futó munkába ágyazott mért munkák ideje; lt: az előző figyelő vége
const H={LIST,MIN_MS,FR_MS,i:-1,ms:0,js:0,on:false,fi:-1,fm:0,lm:'',lms:0,out:0,
 add(i,ms){if(ms>H.ms){H.ms=ms;H.i=i}},
 lap0(){lt=now()},
 lap(f){const t=now(),d=t-lt;lt=t;H.js+=d;if(d>H.lms){H.lms=d;H.lm=f&&f._m||'?'}},
 /* a legnagyobb munka neve, vagy üres (ideje: H.out). Sorrend: megnevezett munka; képkocka-figyelő, ha a benne futó munka a felét sem magyarázza;
    végül a sim / drawF maradéka. Olvasás után a reset() nulláz */
 name(){const j=H.i>=0&&H.ms>=MIN_MS,l=H.lms>=MIN_MS,m=Math.max(j?H.ms:0,l?H.lms:0);
  if(H.fm>=FR_MS&&H.fm>2*m){H.out=H.fm;return FRN[H.fi]}
  if(j&&(!l||2*H.ms>=H.lms)){H.out=H.ms;return LIST[H.i][2]}
  if(l){H.out=H.lms;return'figyelő / listener: '+H.lm}H.out=0;return''},
 reset(){H.i=H.fi=-1;H.ms=H.js=H.fm=H.lms=0;H.lm='';ch=0},
 // a burkoló megtartja a függvényre tett jelzőket (pl. view._feel); i < 0: a képkocka része (FR[-1-i])
 wrap(o,k,i){const f=o&&o[k];if(typeof f!=='function'||f._hj)return false;
  const g=i<0?function(a){const c=ch,t=now();ch=0;try{return f.call(this,a)}finally{const d=now()-t;H.js+=d;if(d-ch>H.fm){H.fm=d-ch;H.fi=-1-i}ch=c+d}}
   :function(){const c=ch,t=now();ch=0;try{return f.apply(this,arguments)}finally{const d=now()-t;H.add(i,d-ch);ch=c+d}};
  try{Object.assign(g,f);g._hj=true;o[k]=g;return o[k]===g}catch(e){return false}},
 // az első képkockánál, amikor már minden modul betöltődött
 start(){if(H.on)return;H.on=true;for(let i=0;i<LIST.length;i++){const q=LIST[i];H.wrap(q[0]?W[q[0]]:W,q[1],i)}for(let i=0;i<FR.length;i++)H.wrap(W,FR[i],-1-i);H.reset()}
};
W.HJOB=H;
if(W.on)W.on('frame',()=>H.start());
})(typeof window!=='undefined'?window:globalThis);
