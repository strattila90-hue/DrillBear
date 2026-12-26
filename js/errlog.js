/* DrillUp Core Quest – adatvédelmi hibajelentés: a JS hibákat csak a készüléken tárolja (localStorage, max. 20),
   semmit nem küld sehová. A lista a „Teszt és hibajelentés” ablak jelentésébe kerül (ui/screens/teszt.js). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('errlog');
const K='du_errs';
const ERRLOG={
 list(){try{return JSON.parse(localStorage.getItem(K)||'[]')}catch(e){return[]}},
 add(m){try{m=String(m||'').slice(0,200);if(!m)return;const a=ERRLOG.list(),l=a[a.length-1];if(l&&l.m===m){l.n=(l.n||1)+1}else a.push({t:new Date().toISOString(),m,n:1});while(a.length>20)a.shift();localStorage.setItem(K,JSON.stringify(a))}catch(e){}},
 clear(){try{localStorage.removeItem(K)}catch(e){}}
};
W.ERRLOG=ERRLOG;
if(typeof addEventListener==='function'){addEventListener('error',e=>ERRLOG.add((e.message||'')+' '+((e.filename||'').split('/').pop())+':'+e.lineno));addEventListener('unhandledrejection',e=>ERRLOG.add('promise: '+e.reason))}
if(W.on){let a=0,last='';on('frame',dt=>{a+=dt;if(a>3){a=0;try{if(W.DBG&&DBG.err&&DBG.err!==last){last=DBG.err;ERRLOG.add(last)}}catch(e){}}})}
})(typeof window!=='undefined'?window:globalThis);
