/* DrillBear – a DensityCore-terv mérése (docs/TERV_medvecore.md). Playwright, fej nélküli Chromium. Fejlesztői eszköz, a játék nem tölti be.
   Öt jelenet: felszin, m700, km3000, depo, muhely. Egy futás = új böngésző, rögzített véletlen, három külön szakasz, hogy a mérés ne torzítsa önmagát:
     A  képkockaidő és JS-munka, profilozó nélkül (--ms, alap 60 mp); mellette a ritka nagy munkák (HJOB.add) és a DLOG akadás-sorai
     B  modulonkénti saját idő a játék profilozójával (FPR, js/fprof.js) és fájlonként a V8 mintavételezőjével (--prof, alap 20 mp)
     C  foglalás fájlonként (V8 mintavételes halom-profil, a már felszabadítottakkal együtt)
   Külön: --scene start = indulási idő (--cpu 4: négyszeresen lassított processzor).
   A kép szoftveres raszterrel készül: a képkocka-köz NEM a telefoné, csak a JS-idő, a darabszám és az előtte–utána arány használható.
   --mute 1 („néma” mód): a 2D és WebGL rajzhívások üresek, ezért csak a játék saját JS-ideje látszik, valódi 60 fps mellett, felbontás-visszalépés nélkül
     (a rajzhívások kiadásának ára, ami a telefonon is van, ebből hiányzik).
   Használat: python3 -m http.server 8000, majd
     node tools/perf/mcore.js --scene m700 --runs 3 --out ki.json [--ms 60000] [--prof 20000] [--shot kep.png] [--port 8000] */
'use strict';
const {chromium}=require('playwright'),fs=require('fs');
const A={port:8000,scene:'m700',runs:3,ms:60000,prof:20000,settle:12000,dpr:1.5,cpu:1,mute:0,out:'',shot:''};
for(let i=2;i<process.argv.length;i+=2){const k=process.argv[i].replace(/^--/,''),v=process.argv[i+1];if(k in A)A[k]=typeof A[k]==='number'?+v:v}
const URL=`http://localhost:${A.port}/index.html`;
const off=12-new Date().getUTCHours(),TZ=off===0?'Etc/GMT':'Etc/GMT'+(off>0?'-':'+')+Math.abs(off);// mindig dél
const lev=n=>`for(const k in S.u)S.u[k]=Math.min(${n},U[k]?U[k][1].length-1:4);S.hf=S.u.f;`;
const dive=(d,n)=>`hideMM();${lev(n)}tab=0;view();S.x=0;S.tn=[[0,0,0,${d}]];S.tr=[['D',${d}]];S.depth=${d};S.max=${d};S.hp=100;S.cash=48500000;S.fuel=tank();go('D')`;
// kezdés + percenkénti fenntartás (KEEP másodpercenként fut: a jelenet ne álljon meg)
const FILL=`S.fuel=tank();S.hp=100;S.cg={};`;
const SC={
 felszin:{go:`hideMM();${lev(4)}S.depth=0;S.x=0;S.tn=[[0,0,0,0]];S.tr=[];S.cg={};S.fuel=tank();tab=0;view();__k=0;go('R')`,keep:`${FILL}__k++;if(__k%20===10)go('L');else if(__k%20===0)go('R')`},
 m700:{go:dive(690,1),keep:`${FILL}if(S.st!=='D')go('D')`},
 km3000:{go:dive(3000000,9),keep:`${FILL}if(S.st!=='D')go('D')`},
 depo:{go:`hideMM();${lev(5)}go('idle');S.depth=0;S.x=0;S.tn=[[0,0,0,0]];S.tr=[];S.bd={s:5,b:4,v:4,m:4};S.fuel=tank();S.cg={'Vasérc':cap()*.5,'Kavics':cap()*.3};S.set.da=1;__k=0;tab=3;view();DLF.arr=1;DLF.press('lift')`,
  keep:`__k++;if(__k%20===0){S.cg={'Vasérc':cap()*.5,'Kavics':cap()*.3};S.dp={'Vasérc':30000};DLF.arr=1;try{DLF.press('lift')}catch(e){}}`},
 muhely:{go:`hideMM();${lev(5)}go('idle');S.depth=0;S.x=0;S.tn=[[0,0,0,0]];S.tr=[];S.fuel=tank();S.cash=4.85e9;BP.sub='g';BP.all=true;tab=1;view()`,keep:``}};
const q=(a,p)=>a.length?a[Math.min(a.length-1,Math.floor(a.length*p))]:0,r2=v=>Math.round(v*100)/100;
const st=a=>{const s=a.slice().sort((x,y)=>x-y);return{n:s.length,p50:r2(q(s,.5)),p95:r2(q(s,.95)),p99:r2(q(s,.99)),max:r2(s[s.length-1]||0)}};
const file=u=>{const m=/https?:\/\/[^/]+\/([^?]*)/.exec(u||'');return m?m[1]||'index.html':u?'(egyéb)':''};
const top=(m,n)=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,n);
async function ctx(b){const c=await b.newContext({viewport:{width:394,height:853},deviceScaleFactor:A.dpr,isMobile:true,hasTouch:true,timezoneId:TZ,serviceWorkers:'block'});
 await c.addInitScript(()=>{for(const[k,v]of[['du_ep','0'],['du_intro','1'],['du_lang','hu'],['du_tut','1'],['du_d2z','1']])localStorage.setItem(k,v);
  let s=12345;Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  // indulás: a „boot” osztály levétele = a menü elkészült
  performance.setResourceTimingBufferSize(3000);const T=window.__t={};new MutationObserver((_,o)=>{const h=document.documentElement;if(h&&h.classList.contains('boot'))T.s=1;else if(T.s&&!T.boot){T.boot=performance.now();o.disconnect()}}).observe(document,{subtree:true,attributes:true,childList:true});
  });
 return c}
const launch=()=>chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
// fájlonkénti saját idő a V8-profilból; az üresjárat külön
function byFile(p){const N=new Map(p.nodes.map(n=>[n.id,n])),par=new Map();for(const n of p.nodes)for(const c of n.children||[])par.set(c,n.id);
 const M=new Map(),F=new Map();let idle=0,tot=0;for(let i=0;i<p.samples.length;i++){const d=p.timeDeltas[i]/1000;tot+=d;let n=N.get(p.samples[i]);const nm=n.callFrame.functionName;
  if(nm==='(idle)'){idle+=d;continue}
  // natív hívás (pl. drawImage) a hívó fájlhoz számít
  let k=nm==='(garbage collector)'?'(szemétgyűjtés)':'',m=n;while(!k&&m){k=file(m.callFrame.url);if(!k)m=N.get(par.get(m.id))}k=k||'(böngésző: '+nm.replace(/[()]/g,'')+')';M.set(k,(M.get(k)||0)+d);
  if(m&&m.callFrame.url){const f=k+' '+(m.callFrame.functionName||'?')+':'+(m.callFrame.lineNumber+1);F.set(f,(F.get(f)||0)+d)}}
 return{idle,tot,M,F}}
async function start(){const b=await launch(),c=await ctx(b),p=await c.newPage(),cdp=await c.newCDPSession(p);if(A.cpu>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:A.cpu});
 await b.startTracing(p,{categories:['devtools.timeline','v8.compile','disabled-by-default-v8.compile']});
 await p.goto(URL,{waitUntil:'load',timeout:120000});await p.waitForFunction(()=>window.__t.boot&&window.PREW&&PREW.done,null,{timeout:120000,polling:50});
 const r=await p.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0],R=performance.getEntriesByType('resource'),js=R.filter(e=>/\.js($|\?)/.test(e.name));
  return{boot:__t.boot,dcl:n.domContentLoadedEventEnd,load:n.loadEventEnd,prew:performance.now(),njs:js.length,kbjs:js.reduce((s,e)=>s+e.decodedBodySize,0)/1024,nres:R.length,kb:R.reduce((s,e)=>s+e.decodedBodySize,0)/1024}});
 // EvaluateScript: fordítás + első futás fájlonként
 const ev=JSON.parse((await b.stopTracing()).toString()).traceEvents,F=new Map(),G=new Map();let tot=0;
 for(const e of ev)if(e.name==='EvaluateScript'&&e.dur&&e.args.data){const k=file(e.args.data.url)||'?',ms=e.dur/1000;tot+=ms;F.set(k,(F.get(k)||0)+ms);const d=k.includes('/')?k.split('/').slice(0,-1).join('/'):k;G.set(d,(G.get(d)||0)+ms)}
 r.evalMs=tot;r.top=top(F,14).map(([k,v])=>[k,r2(v)]);r.dirs=top(G,20).map(([k,v])=>[k,r2(v)]);r.files=Object.fromEntries([...F].map(([k,v])=>[k,r2(v)]));
 for(const k of['boot','dcl','load','prew','kbjs','kb','evalMs'])r[k]=Math.round(r[k]);await b.close();return r}
async function run(name,shot){const s=SC[name],b=await launch(),c=await ctx(b),p=await c.newPage(),cdp=await c.newCDPSession(p),errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL,{timeout:120000});await p.waitForFunction(()=>window.PREW&&PREW.done,null,{timeout:120000});await p.waitForTimeout(2000);
 if(A.cpu>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:A.cpu});
 if(A.mute)await p.evaluate(()=>{const n=()=>{};for(const C of[CanvasRenderingContext2D,OffscreenCanvasRenderingContext2D])for(const k of['drawImage','fill','stroke','fillRect','strokeRect','clearRect','fillText','strokeText','putImageData'])C.prototype[k]=n;
  for(const C of[WebGLRenderingContext,WebGL2RenderingContext])for(const k of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','texImage2D','texSubImage2D','clear'])if(C.prototype[k])C.prototype[k]=n});
 await p.evaluate(([g,k])=>{try{TUT.skip()}catch(e){}REL.find=()=>false;GEO.ens().seed=8;S.set.fps=60;/* rögzített cél: a szabályozó ne ugráljon */
  const R=window.__R={on:false,dt:[],js:[],job:{},gw:[],lt:0,hit:false};
  const d0=draw;draw=function(ts){R.hit=false;const t=performance.now();d0(ts);if(R.hit&&R.on)R.js.push(performance.now()-t)};// a teljes képkocka számítása és rajzhívásai
  on('frame',()=>{R.hit=true;const t=performance.now();if(R.on&&R.lt)R.dt.push(t-R.lt);R.lt=t;if(R.on)R.gw.push(GW.sa||0)});
  const a0=HJOB.add;HJOB.add=(i,ms)=>{if(R.on){const n=HJOB.LIST[i][2].split(' / ')[0],j=R.job[n]||(R.job[n]={n:0,ms:0,max:0});j.n++;j.ms+=ms;if(ms>j.max)j.max=ms}a0(i,ms)};
  (0,eval)('var __k=0;'+g);window.__kp=setInterval(()=>{try{(0,eval)(k)}catch(e){console.error(e)}},1000)},[s.go,s.keep]);
 await p.waitForTimeout(A.settle);
 const snap=()=>p.evaluate(()=>({depth:Math.round(S.depth),x:Math.round(S.x),st:S.st,rs:Gov.rs,lr:Gov.lr,cv:[...document.querySelectorAll('canvas')].filter(c=>c.clientWidth>50).map(c=>c.id+' '+c.width+'×'+c.height).join(', '),err:DBG.err||'',gfx:GFX.active}));
 const s0=await snap(),m0=(await cdp.send('Performance.enable'),await cdp.send('Performance.getMetrics')).metrics;
 await p.evaluate(()=>{const R=__R;R.lt=0;R.on=true;R.t0=performance.now();R.dl=DLOG.n});await p.waitForTimeout(A.ms);
 const a=await p.evaluate(()=>{const R=__R;R.on=false;return{dt:R.dt,js:R.js,job:R.job,gw:R.gw,s:(performance.now()-R.t0)/1000}});
 const m1=(await cdp.send('Performance.getMetrics')).metrics,met=k=>m1.find(e=>e.name===k).value-m0.find(e=>e.name===k).value;
 if(shot)await p.screenshot({path:shot});
 const s1=await snap();
 // B: FPR, utána külön a V8-profil
 await p.evaluate(()=>{FPR.topN=40;FPR.start()});await p.waitForTimeout(A.prof);const fp=await p.evaluate(()=>{const g={},n=FPR.JF[0]||1;let k=0;for(let i=0;i<FPR.ns;i++){const e=/^(frame|world\.back|world\.front):/.exec(FPR.names[i]);if(!e)continue;const v=FPR.SELF[i]/n;const q=g[e[1]]||(g[e[1]]={mod:0,ms:0,top:[]});q.mod++;q.ms+=v;q.top.push([FPR.names[i].split(':')[1],v])}
  for(const e in g){g[e].sub=HK[e].length;g[e].top.sort((a,b)=>b[1]-a[1]);g[e].top=g[e].top.slice(0,12).map(([a,b])=>[a,+b.toFixed(3)]);g[e].ms=+g[e].ms.toFixed(3)}const r=FPR.stop();r.ev=g;return r});
 await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:500});await p.evaluate(()=>{__R.js=[];__R.on=true});await cdp.send('Profiler.start');await p.waitForTimeout(A.prof);const{profile}=await cdp.send('Profiler.stop');
 const nf=await p.evaluate(()=>{__R.on=false;return __R.js.length}),f=byFile(profile);
 // C: foglalás
 await p.evaluate(()=>{__R.js=[];__R.on=true});await cdp.send('HeapProfiler.startSampling',{samplingInterval:4096,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true});await p.waitForTimeout(A.prof);
 const hp=(await cdp.send('HeapProfiler.stopSampling')).profile,nh=await p.evaluate(()=>{__R.on=false;return __R.js.length}),H=new Map(),HF=new Map();let hs=0;
 (function w(n,k,fn){const u=file(n.callFrame.url);if(u){k=u;fn=k+' '+(n.callFrame.functionName||'?')+':'+(n.callFrame.lineNumber+1)}if(n.selfSize){const kk=k||'(böngésző)';H.set(kk,(H.get(kk)||0)+n.selfSize);if(fn)HF.set(fn,(HF.get(fn)||0)+n.selfSize);hs+=n.selfSize}for(const c of n.children||[])w(c,k,fn)})(hp.head,'','');
 const o={scene:name,mute:A.mute,s:r2(a.s),fps:r2(a.dt.length/a.s),dt:st(a.dt),js:st(a.js),jsAvg:r2(a.js.reduce((x,y)=>x+y,0)/(a.js.length||1)),hitch:a.dt.filter(v=>v>50).length,hitch2:0,js16:a.js.filter(v=>v>16.7).length,js50:a.js.filter(v=>v>50).length,gwAvg:r2(a.gw.reduce((x,y)=>x+y,0)/(a.gw.length||1)),
  job:Object.entries(a.job).map(([k,v])=>[k,v.n,r2(v.ms),r2(v.max)]).sort((x,y)=>y[2]-x[2]).slice(0,10),
  main:{task:r2(met('TaskDuration')/a.dt.length*1000),script:r2(met('ScriptDuration')/a.dt.length*1000),layout:r2(met('LayoutDuration')/a.dt.length*1000),style:r2(met('RecalcStyleDuration')/a.dt.length*1000)},
  fpr:fp&&fp.other?{jsMs:fp.other.jsMs,frames:fp.other.frames,ev:fp.ev,top:fp.other.top.map(e=>[e.k,e.ms])}:null,
  cpu:{frames:nf,ms:r2((f.tot-f.idle)/nf),top:top(f.M,16).map(([k,v])=>[k,r2(v/nf)]),fn:top(f.F,16).map(([k,v])=>[k,r2(v/nf)])},
  heap:{kbFrame:r2(hs/nh/1024),top:top(H,14).map(([k,v])=>[k,r2(v/nh/1024)]),fn:top(HF,16).map(([k,v])=>[k,r2(v/nh/1024)])},from:s0,to:s1,errs:errs.slice(0,3)};
 const med=o.dt.p50;o.hitch2=a.dt.filter(v=>v>med*2).length;await b.close();return o}
(async()=>{const out=[];for(let i=0;i<A.runs;i++){const o=A.scene==='start'?await start():await run(A.scene,i===0?A.shot:'');out.push(o);
  console.log(JSON.stringify(A.scene==='start'?Object.assign({},o,{files:undefined}):{sc:o.scene,fps:o.fps,dt:o.dt,js:o.js,jsAvg:o.jsAvg,hitch:o.hitch,hitch2:o.hitch2,js16:o.js16,main:o.main,kb:o.heap.kbFrame,from:o.from,to:o.to,errs:o.errs}))}
 if(A.out)fs.writeFileSync(A.out,JSON.stringify(out,null,1))})().catch(e=>{console.error(e);process.exit(1)});
