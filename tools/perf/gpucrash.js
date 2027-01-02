/* A videokártya-folyamat valódi összeomlása futó játék közben (v8.74, js/gpuheal.js): helyreáll-e a kép, ugyanoda tér-e vissza a játék.
   Előtte: python3 -m http.server 8000 &   majd: node tools/perf/gpucrash.js <mappa> [helyzet …]   (helyzet nélkül mind, egyszerre; kb. 40 mp)
   drill: fúrás közben, előtérben · depot, shop, know: a lapról háttérbe téve · silent: a böngésző nem jelzi a vesztést · menu: a főmenüben · loop: újra meg újra összeomlik */
const {chromium}=require('playwright'),{spawn}=require('child_process'),path=require('path');
const ALL=['drill','depot','shop','know','silent','menu','loop'],out=process.argv[2]||'.',want=process.argv.slice(3);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const run=async m=>{
 const b=await chromium.launch({args:['--ignore-gpu-blocklist','--enable-gpu-rasterization','--enable-accelerated-2d-canvas','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-process-crash-limit']});
 const c=await b.newContext({viewport:{width:406,height:817},hasTouch:true,isMobile:true,locale:'hu-HU',serviceWorkers:'block'}),p=await c.newPage(),er=[],S=await b.newBrowserCDPSession();let loads=0;
 p.on('pageerror',e=>er.push(e.message.slice(0,160)));p.on('load',()=>loads++);
 await p.addInitScript(m=>{try{localStorage.setItem('du_ep','0');for(const k of['du_tut','du_intro'])localStorage.setItem(k,'1')}catch(e){}window.__h=false;Object.defineProperty(document,'hidden',{configurable:true,get:()=>window.__h});
  window.__vis=h=>{window.__h=h;document.dispatchEvent(new Event('visibilitychange'))};if(m==='silent')window.addEventListener('load',()=>{GHEAL.lose=()=>{}})},m);
 const crash=()=>S.send('Browser.crashGpuProcess').catch(()=>{});
 const st=()=>p.evaluate(()=>({tab,menu:!!document.getElementById('mm'),boot:document.documentElement.classList.contains('boot'),depth:+S.depth.toFixed(1),cash:S.cash,fuel:Math.round(S.fuel),st:S.st,left:Math.cos(yaw)<0,gfx:GFX.state,low:GHEAL.low,ask:!!document.getElementById('natDlg'),bad:GHEAL.bad,lost:DLOG.CX.lost}));
 const shot=n=>p.screenshot({path:path.join(out,m+'_'+n+'.png')});
 await p.goto('http://localhost:8000/index.html');await wait(5500);if(m!=='menu'){await p.evaluate(()=>hideMM());await wait(2500)}
 if(m==='drill'){await p.evaluate(()=>{S.fuel=900;go('D')});await wait(7000)}
 if(m==='depot'||m==='know'){await p.evaluate(t=>{tab=t;nav();view()},m==='depot'?3:4);await wait(3500)}
 if(m==='shop'){await p.evaluate(()=>WBAY.ask());await p.waitForFunction(()=>tab===1,{timeout:15000});await wait(2500)}
 const a=await st();await shot('1');const hid=m!=='drill'&&m!=='loop'&&m!=='menu';let ms=0;
 const turn=async()=>{const n=loads,t=Date.now();if(hid)await p.evaluate(()=>__vis(true));await crash();await wait(hid?1500:0);if(hid)await p.evaluate(()=>__vis(false));if(m==='know'){/* az indítóképernyő a felirattal */await p.waitForFunction(()=>document.documentElement.hasAttribute('data-gh'),{timeout:3000}).catch(()=>{});await shot('0')}
  for(let i=0;i<120&&loads===n;i++)await wait(50);if(loads===n)return false;await p.waitForFunction(()=>typeof GHEAL!=='undefined'&&!document.documentElement.classList.contains('boot'),{timeout:15000});ms=Date.now()-t;return true};
 let ok=await turn(),n=1;if(m==='loop')while(ok&&n<6){await wait(700);ok=await turn();if(ok)n++}
 if(ms&&m!=='loop')await shot('2');await wait(m==='shop'?6000:3500);await shot('3');const z=await st();if(m==='loop'){/* a letiltott WebGL legfeljebb 2 perc múlva magától visszatér */for(let i=0;i<50&&await p.evaluate(()=>GFX.state!=='run');i++)await wait(3000);z.later=await p.evaluate(()=>GFX.state);await shot('4')}console.log(JSON.stringify({m,loads,n,ms,a,z,er:er.slice(0,3)}));await b.close()};
(async()=>{if(want.length===1)return run(want[0]);const L=want.length?want:ALL,N=3;/* egyszerre három böngésző */let i=0;const one=async()=>{while(i<L.length){const m=L[i++];await new Promise(r=>spawn(process.execPath,[__filename,out,m],{stdio:'inherit'}).on('exit',r))}};await Promise.all(Array.from({length:N},one))})();
