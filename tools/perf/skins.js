/* Szintváltás (fejlesztés megvétele) a játékban: két új szint, előttük 33-33 mp, amíg a böngésző a régen használt képeket eldobja. Kiírja a fő szálon 5 ms-nál hosszabb kibontásokat a váltás
   utáni 5 mp-ben, és hányszor kerül a gép egy új képe a videokártyára. Használat (lásd gpu.js): node tools/perf/skins.js 8000 */
const {chromium}=require('playwright'),GPU=require('./gpu.js'),port=process.argv[2]||8000;
(async()=>{const b=await chromium.launch(GPU.opt);const c=await b.newContext({viewport:{width:320,height:420},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'});
await c.addInitScript(()=>{for(const k of['du_intro','du_tut'])localStorage.setItem(k,'1');localStorage.setItem('du_lang','hu');localStorage.setItem('du_ep','0')});
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(`http://localhost:${port}/index.html`);await p.waitForFunction(()=>window.PREW&&PREW.done,null,{timeout:60000});
await p.evaluate(()=>{hideMM();tab=0;view();S.fuel=1e9;for(const k in S.u)S.u[k]=3;for(const k of['skin','recol']){const f=GMACH[k];GMACH[k]=function(a){const r=f.apply(GMACH,arguments);if(r)performance.mark('K '+k+' '+(k==='skin'?a:arguments[1]));return r}}});await p.waitForTimeout(9000);
await b.startTracing(p,{categories:['cc','__metadata','blink.user_timing','-*']});
for(const l of[5,7]){await p.waitForTimeout(l===5?24000:28000);await p.evaluate(l=>{performance.mark('L '+l);S.u.h=S.u.f=l},l);await p.waitForTimeout(5000)}
const q=await p.evaluate(()=>({e:DBG.err||'-',ok:GMACH.sb&&GMACH.sh}));const E=JSON.parse((await b.stopTracing()).toString()).traceEvents;await b.close();
const D=GPU.decodes(E).filter(d=>d.ms>5),K=E.filter(e=>/^K /.test(e.name));let all=0,n=0;const out=E.filter(e=>/^L /.test(e.name)).sort((a,b)=>a.ts-b.ts).map(L=>{const i=e=>e.ts>L.ts&&e.ts<L.ts+5e6,d=D.filter(i),k=K.filter(i).map(e=>e.name.slice(2));for(const z of d)all+=z.ms;n+=k.length;return'  '+L.name.slice(2)+'. szint: kibontás '+(d.map(z=>z.ms.toFixed(0)).join(' + ')||'0')+' ms; új gépkép '+k.length+' ('+k.join(', ')+')'});
console.log(`${port}: együtt ${all.toFixed(0)} ms a fő szálon, ${n} új gépkép; kész: ${q.ok}; hiba: ${q.e}\n${out.join('\n')}`)})().catch(e=>{console.log(e.message.slice(0,300));process.exit(1)});
