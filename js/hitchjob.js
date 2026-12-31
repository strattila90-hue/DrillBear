/* js/hitchjob.js – v8.44: mi futott éppen akadáskor (HJOB). A ritka, nagyobb munkák (sütések, Depó gépképe, mentés, lapváltás) idejét méri, és a két
   képkocka közti legnagyobbat adja a naplónak (js/dlog.js: poll, hitch). Munkánként két óraolvasás; szöveget, objektumot nem hoz létre. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hitchjob');
const MIN_MS=8;// ennél rövidebb munka nem magyaráz akadást
// [objektum, metódus, név a naplóban]; objektum nélkül: globális függvény
const LIST=Object.freeze([['D2G','shot','Depó gépképe, felvétel / Depot machine picture, capture'],['D2G','step','Depó gépképe, lépés / Depot machine picture, step'],['D2K','part','Depó képei / Depot pictures'],
 ['SKB','bakeL','ég: hegy, erdő / sky: hills, forest'],['SKB','bakeC','ég: felhők / sky: clouds'],['SKB','bakeM','ég: hold / sky: moon'],
 ['SBK','bakeT','bázis csempéje / base tile'],['SBK','bakeTr','vonat képei / train pictures'],['SYARD','bakeG','homokos udvar / sand yard'],['SYARD','bakeP','udvari tárgyak / yard props'],['SYARD','bakeS','udvar szelete / yard slice'],
 ['SITEB','bake','épületek / buildings'],['FRB','bake','daru, csarnok / crane, hall'],['LIFTR','bake','LIFT'],['WCH','bake','kőzetdarab / rock chunk'],
 ['MBK','bake','gép sütése / machine bake'],['MBK','sheet','fúrófej lapja / drill head sheet'],['MBK','hot','izzó fúrófej lapja / hot drill head sheet'],['Save','save','mentés / save'],['','view','lap felépítése / page build'],['D2I','prep','Depó hangmintái / Depot sound samples'],['D2S','size','Depó rétegei / Depot layers'],['YGATE','frame','kapu, kerítés / gate, fence']].map(Object.freeze));
const FR=Object.freeze(['sim','drawF']);// a képkocka teljes számítása és rajza: összegezve
const now=()=>W.performance&&W.performance.now?W.performance.now():Date.now();
const H={LIST,MIN_MS,i:-1,ms:0,js:0,on:false,
 add(i,ms){if(ms>H.ms){H.ms=ms;H.i=i}},
 // a legnagyobb munka neve, vagy üres; olvasás után a reset() nulláz
 name(){return H.i>=0&&H.ms>=MIN_MS?LIST[H.i][2]:''},
 reset(){H.i=-1;H.ms=0;H.js=0},
 // a burkoló megtartja a függvényre tett jelzőket (pl. view._feel)
 wrap(o,k,i){const f=o&&o[k];if(typeof f!=='function'||f._hj)return false;const g=i<0?function(a){const t=now();try{return f.call(this,a)}finally{H.js+=now()-t}}:function(){const t=now();try{return f.apply(this,arguments)}finally{H.add(i,now()-t)}};
  try{Object.assign(g,f);g._hj=true;o[k]=g;return o[k]===g}catch(e){return false}},
 // az első képkockánál, amikor már minden modul betöltődött
 start(){if(H.on)return;H.on=true;for(let i=0;i<LIST.length;i++){const q=LIST[i];H.wrap(q[0]?W[q[0]]:W,q[1],i)}for(const k of FR)H.wrap(W,k,-1);H.reset()}
};
W.HJOB=H;
if(W.on)W.on('frame',()=>H.start());
})(typeof window!=='undefined'?window:globalThis);
