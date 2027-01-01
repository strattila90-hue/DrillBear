/* Képek kibontása a fő szálon fúrás közben: 12 mp fúrás, 33 mp a felszínen (a Raktár lapon), újabb 12 mp fúrás ugyanott. A gép 3 mp-cel a Fúrás lap előtt ér a mélybe, mert a játékban is zuhanva
   közelít. A 20 ms-nál hosszabb kibontásokat írja ki, az azóta rajzolt nagy képek nevével. Használat (lásd gpu.js): node tools/perf/veins.js 8000 3500000 8  (kapu, mélység m, a gép szintje) */
const {chromium}=require('playwright'),GPU=require('./gpu.js'),[,,port=8000,DP=3500000,LV=8]=process.argv;
(async()=>{const b=await chromium.launch(GPU.opt);const c=await b.newContext({viewport:{width:320,height:420},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'});
await c.addInitScript(()=>{for(const k of['du_intro','du_tut'])localStorage.setItem(k,'1');localStorage.setItem('du_lang','hu');localStorage.setItem('du_ep','0');
 const di=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(i instanceof HTMLImageElement){if(i.width*i.height>6e5)performance.mark('M '+i.src.split('/').pop())}return di.call(this,i,...a)}});
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(`http://localhost:${port}/index.html`);await p.waitForFunction(()=>window.PREW&&PREW.done,null,{timeout:60000});
await b.startTracing(p,{categories:['cc','__metadata','blink.user_timing','-*']});
await p.evaluate(([d,l])=>{hideMM();for(const k in S.u)S.u[k]=l;const nv=i=>document.querySelectorAll('#nv button')[i].click(),full=()=>{S.fuel=1e15;S.hp=100};let run=0;tab=0;view();
 window.__q={deep(){full();S.tn=[[40,0,40,d,0]];S.x=40;S.depth=d-120;rx=40;ry=d-120;S.st='idle'},up(){run=0;S.st='idle';S.tn=[];S.depth=0;S.x=0;rx=0;ry=0;nv(2)},go(){run=1;nv(0)},shop(){nv(2)}};
 setInterval(()=>{if(!run)return;full();if(S.st!=='D')go('D')},500);__q.shop();__q.deep()},[+DP,+LV]);
for(const[k,ms]of[['',3000],['go',12000],['up',33000],['deep',3000],['go',12000]]){if(k)await p.evaluate(k=>__q[k](),k);await p.waitForTimeout(ms)}
const err=await p.evaluate(()=>DBG.err||'-');const E=JSON.parse((await b.stopTracing()).toString()).traceEvents;await b.close();
const M=E.filter(e=>/^M /.test(e.name)),D=GPU.decodes(E).filter(d=>d.ms>20).sort((a,b)=>a.ts-b.ts);let t=0,sum=0;const out=D.map(d=>{const n=new Set(M.filter(m=>m.ts>t&&m.ts<=d.ts).map(m=>m.name.slice(2)));t=d.ts;sum+=d.ms;return d.ms.toFixed(0)+' ms ('+([...n].join(', ')||'?')+')'});
console.log(`${port} · ${DP} m · ${LV}. szint: ${D.length} kibontás 20 ms fölött a fő szálon, együtt ${sum.toFixed(0)} ms; hiba: ${err}\n  ${out.join('\n  ')}`)})().catch(e=>{console.log(e.message.slice(0,300));process.exit(1)});
