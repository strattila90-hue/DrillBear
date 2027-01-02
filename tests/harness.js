'use strict';
/* Fejhallgatós (böngésző nélküli) tesztkörnyezet: ugyanazokat a <script> blokkokat futtatja, mint a böngésző,
   de a canvas, a hang és a tárhely kamu. LOGIKÁT és KIVÉTELEKET ellenőriz, megjelenést/érintést/hangot NEM. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..');
const P=()=>new Proxy(function(){},{get:(o,k)=>k=='sampleRate'?44100:k=='state'?'running':k=='length'?100:k=='currentTime'?0:k=='width'?50:k==Symbol.toPrimitive?()=>0:P(),apply:()=>P(),set:()=>true});
const NAMES=['S','go','draw','drawF','hero','showMM','hideMM','step','sim','tick','calc','DBG','pd','pu','stp','tl','pr','hold','sanitizeSave','init','EV','save','D','H','T','C','HD','HR','LY','FD','R','fd','fk','ft','layer','cargoKg','cap','tank','base','emerg','view','sheetHTML','sell','fill','buy','repair','expSave','impSave','toast','msg','HEAT','sheetT','U','F','mass','acc','strand','tab','vs','names','price','Math'].filter(n=>n!=='Math');
function boot(o={}){
 const store=Object.assign({du_lang:'hu'},o.dp2?{}:{du_dp2:'0'}/* v8.07: a régi Depó tesztjei a régi nézettel futnak; az új: boot({dp2:1}), tests/depot2.js */,o.store||{}),st={quota:false,sets:0},toasts=[];let menu=!!o.menu;
 const ls={getItem:k=>(k in store?store[k]:null),setItem:(k,v)=>{if(st.quota)throw new Error('QuotaExceededError');store[k]=String(v);st.sets++},removeItem:k=>{delete store[k]}};
 const ctx2d=P(),mkc=(w,h)=>({clientWidth:w,clientHeight:h,width:0,height:0,getContext:()=>ctx2d}),cv=mkc(360,420),mc=mkc(360,740),dpc=mkc(360,170);
 const stub=()=>({innerHTML:'',textContent:'',style:{setProperty(){}},className:'',classList:{add(){},remove(){},toggle(){}},remove(){},appendChild(){},click(){}});
 const doc={querySelector:s=>s=='#dpc'?dpc:s=='#cv'?(o.noCanvas?null:cv):s=='#mc'?(menu?mc:null):s=='#mm'?(menu?{set innerHTML(v){},remove(){menu=false}}:null):s=='#toast'?{set textContent(v){toasts.push(v)},style:{}}:stub(),
  createElement:()=>Object.assign(mkc(0,0),stub()),addEventListener(){},body:{appendChild(){}},head:{appendChild(){}},hidden:false,
  write(h){for(const m of h.matchAll(/src="([^"]+)"/g))vm.runInContext(fs.readFileSync(path.join(ROOT,m[1]),'utf8'),sb,{filename:m[1]})}};/* a nyelvi betöltő (js/i18n_load.js) document.write-ja */
 const sb={document:doc,localStorage:ls,navigator:{hardwareConcurrency:8,deviceMemory:8},devicePixelRatio:o.dpr||1,AudioContext:function(){return P()},requestAnimationFrame(){},setInterval(){return 0},
  setTimeout(f){sb.__timers.push(f);return sb.__timers.length},clearTimeout(){},addEventListener(){},location:{href:'',reload(){sb.__reloaded=1}},confirm:()=>true,
  __timers:[],__now:o.now||1.7e12,URL:{createObjectURL:()=>'blob:x',revokeObjectURL(){}},Blob:function(){},FileReader:function(){},console};
 /* v7.25.2: o.rm = a telefon „kevesebb mozgás” beállítása (élő MediaQueryList-csonk: sb.__rmq.matches futás közben állítható) */
 if('rm' in o){sb.__rmq={matches:!!o.rm,addEventListener(){}};sb.matchMedia=q=>/reduced-motion/.test(q)?sb.__rmq:{matches:false,addEventListener(){}}}
 if(o.ss)sb.sessionStorage={getItem:k=>k in o.ss?o.ss[k]:null,setItem(k,v){if(o.ssBad)throw new Error('tiltva');o.ss[k]=String(v)},removeItem(k){delete o.ss[k]}};/* v8.74: o.ss = a munkamenet tárolója */
 if(o.demo)sb.DEMOBUILD=1;/* próbaverzió (js/demo.js) */
 sb.window=sb;vm.createContext(sb);vm.runInContext('Date.now=()=>__now',sb);
 vm.runInContext(fs.readFileSync(path.join(ROOT,'lang/en.js'),'utf8'),sb,{filename:'lang/en.js'});/* az angol szótár magyar futásnál is vizsgálható */
 const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8'),re=/<script(?:\s+src="([^"]+)")?\s*>([\s\S]*?)<\/script>/g;let m;
 while(m=re.exec(html)){if(m[1]&&o.skip&&o.skip.includes(m[1]))continue;vm.runInContext(m[1]?fs.readFileSync(path.join(ROOT,m[1]),'utf8'):m[2],sb,{filename:m[1]||'index.html'})}
 vm.runInContext('globalThis.__api={};'+NAMES.map(n=>`Object.defineProperty(__api,'${n}',{get(){try{return ${n}}catch(e){return undefined}},set(v){try{${n}=v}catch(e){}},configurable:true})`).join(';'),sb);
 let ts=1000;const g={T:sb.__api,sb,store,st,toasts,cv,mc,
  setMenu(v){menu=v},engineOn(){const E=sb.ENG;g.T.S.en=1;if(E){E.inited=true;E.rpm=1;E.hyd=1;E.phase='run';E.wasReady=1}},now:()=>sb.__now,advance(ms){sb.__now+=ms},
  frames(n,ms=16.7){const errs=[];for(let i=0;i<n;i++){sb.__now+=ms;ts+=ms;g.T.draw(ts);if(g.T.DBG.err){errs.push(g.T.DBG.err);g.T.DBG.err=''}}return errs},
  runTimers(){const t=sb.__timers.splice(0);t.forEach(f=>f())},ev:{preventDefault(){},stopPropagation(){}},ts:()=>ts};
 /* v7.53: normál játékban állandó a tempó; a régi mechanika-tesztek a belső óra lépését S.set.sc-vel állítják. A valódit boot({pace:1}) kéri. */
 if(!o.pace){try{sb.PACE.scale=()=>{const v=+sb.__api.S.set.sc;return v>0?v:60}}catch(e){}}
 /* a kanyarok geometriáját mérő régi tesztek a fizikai sebességgel futnak: boot({oldv:1}); az új tempó kanyarjai: tests/v753.js */
 if(o.oldv){try{sb.PACE.mul=()=>1}catch(e){}}
 if(!o.erect){try{sb.__api.S.set.erect=0}catch(e){}}
 /* o.seed: rögzített világmag (GEO.ens().seed) – a gáz- és vízzsebek ebből jönnek; véletlen mag mellett a manőver-tesztek
    útvonalán ritkán gázgyulladás → lánc-leesés → üresjárati leállás történt (időszakos bukás a soros futásban) */
 if(o.seed!=null){try{sb.GEO.ens().seed=o.seed}catch(e){}}
 /* v7.16: a tiszta vezérlőhíd (PN.CLEAN) elrejti a kisablakokat; a régi tesztek a kisablakok gépezetét vizsgálják, ezért alapból
    kikapcsolva futnak. A tiszta módot boot({clean:1}) kéri (Z106). */
 if(!o.clean){try{if(sb.PN)sb.PN.CLEAN=false;if(sb.CUT)sb.CUT.OFF=false/* a kisfilm-gépezet régi tesztjei */}catch(e){}}
 return g}
const GAS_FREE_SEED=8;// -300…600 m és 0…200 m között nincs gáz- és vízzseb (tesztelt: tests/surfpush.js)
module.exports={boot,P,ROOT,GAS_FREE_SEED};
