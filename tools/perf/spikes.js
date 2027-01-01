/* DrillBear – mi okozza a megnevezetlen akadásokat (docs/TERV_medvecore.md). Playwright, fej nélküli Chromium; fejlesztői eszköz, a játék nem tölti be.
   A telefonos napló útvonala: menü -> játék -> zuhanás egy 800 m-es aknában -> földet érés -> HAZA -> Műhely -> Depó -> Fúrás. A küszöbnél hosszabb számítású
   feladatokat a V8 mintavételezőjével függvényekre bontja. Használat: python3 -m http.server 8000, majd node tools/perf/spikes.js [mute 0|1] [küszöb ms] [port] */
'use strict';
const {chromium}=require('playwright');const MUTE=+(process.argv[2]||1),LIM=+(process.argv[3]||12),PORT=process.argv[4]||8000;
const STEPS=[['menü -> játék',`S.tn=[[0,0,0,800]];S.tr=[];S.depth=0;S.x=0;S.fuel=tank();S.hp=100;hideMM();tab=0;view()`,4000],['indulás, zuhanás',`go('D')`,MUTE?22000:30000],['menü a mélyben',`showMM()`,3000],['vissza a mélybe',`hideMM();tab=0;view()`,3000],
 ['HAZA',`go('H')`,7000],['Műhely',`tab=1;view()`,3000],['Depó',`tab=3;view()`,4000],['Fúrás lap',`tab=0;view()`,4000]];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),c=await b.newContext({viewport:{width:394,height:853},deviceScaleFactor:1.5,isMobile:true,hasTouch:true,serviceWorkers:'block'});
 await c.addInitScript(()=>{for(const[k,v]of[['du_ep','0'],['du_intro','1'],['du_lang','hu'],['du_tut','1'],['du_d2z','1']])localStorage.setItem(k,v)});
 const p=await c.newPage(),cdp=await c.newCDPSession(p);await p.goto(`http://localhost:${PORT}/index.html`);await p.waitForFunction(()=>window.PREW&&PREW.done,null,{timeout:120000});await p.waitForTimeout(3000);
 if(MUTE)await p.evaluate(()=>{const n=()=>{};for(const k of['drawImage','fill','stroke','fillRect','strokeRect','clearRect','fillText','strokeText','putImageData'])CanvasRenderingContext2D.prototype[k]=n;for(const C of[WebGLRenderingContext,WebGL2RenderingContext])for(const k of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','texImage2D','texSubImage2D','clear'])if(C.prototype[k])C.prototype[k]=n});
 await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:200});await cdp.send('Profiler.start');
 await p.evaluate(()=>{REL.find=()=>false;S.set.fps=60;window.__MARK=()=>{const e=performance.now()+40;while(performance.now()<e);};window.__m=performance.now();__MARK()});
 const at=[];for(const[n,js,w]of STEPS){at.push([await p.evaluate(j=>{const t=performance.now();(0,eval)(j);return t},js),n]);await p.waitForTimeout(w)}
 const m=await p.evaluate(()=>({t:__m,d:S.depth,err:DBG.err||''})),{profile:P}=await cdp.send('Profiler.stop');await b.close();
 const N=new Map(P.nodes.map(n=>[n.id,n])),par=new Map();for(const n of P.nodes)for(const k of n.children||[])par.set(k,n.id);
 const lab=n=>{const f=n.callFrame;return f.url?f.url.replace(/^.*?:\d+\//,'').replace(/\?.*/,'')+' '+(f.functionName||'?')+':'+(f.lineNumber+1):''};
 let t=P.startTime/1000,off=null;const T=[];for(let i=0;i<P.samples.length;i++){t+=P.timeDeltas[i]/1000;T.push(t);if(off===null&&N.get(P.samples[i]).callFrame.functionName.endsWith('__MARK'))off=t-m.t}
 // egy „feladat”: összefüggő, nem üres mintasor (0,4 ms-nál rövidebb szünettel)
 const idle=i=>{const f=N.get(P.samples[i]).callFrame.functionName;return f==='(idle)'||f==='(program)'},out=[];let a=-1,last=-1;
 for(let i=0;i<=P.samples.length;i++){if(i<P.samples.length&&!idle(i)){if(a<0)a=i;last=i;continue}if(a>=0&&(i===P.samples.length||T[i]-T[last]>.4)){if(T[last]-T[a]>LIM)out.push([a,last]);a=-1}}
 console.log(MUTE?'NÉMA':'VALÓDI RAJZ','| küszöb',LIM,'ms | mélység a végén',Math.round(m.d),m.err);
 for(const[x,y]of out){const t0=T[x]-off;if(t0<at[0][0])continue;let st=at[0];for(const q of at)if(q[0]<=t0+1)st=q;const I=new Map();for(let i=x;i<=y;i++){const d=P.timeDeltas[i]/1000,s=new Set();for(let n=N.get(P.samples[i]);n;n=N.get(par.get(n.id))){const l=lab(n);if(l&&!s.has(l)){s.add(l);I.set(l,(I.get(l)||0)+d)}}}
  console.log(`+${Math.round(t0-st[0])} ms · ${st[1]} · ${Math.round(T[y]-T[x])} ms: `+[...I].filter(e=>!/hitchjob|draw:741|__MARK|spikes/.test(e[0])&&e[1]>(T[y]-T[x])*.12).sort((p,q)=>q[1]-p[1]).slice(0,9).map(([k,v])=>k+' '+v.toFixed(1)).join(' < '))}})().catch(e=>{console.error(e);process.exit(1)});
