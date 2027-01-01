/* DrillBear – hányszor méreteződik át a játékkép és hány vászon készül fúrás közben, üzenetekkel (docs/TERV_medvecore.md). Playwright; fejlesztői eszköz,
   a játék nem tölti be. Használat: python3 -m http.server 8000, majd node tools/perf/resize.js [port] [képmagasság] */
'use strict';
const {chromium}=require('playwright');const PORT=process.argv[2]||8000,VH=+(process.argv[3]||853);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),c=await b.newContext({viewport:{width:394,height:VH},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'});
 await c.addInitScript(()=>{for(const[k,v]of[['du_ep','0'],['du_intro','1'],['du_lang','hu'],['du_tut','1'],['du_d2z','1']])localStorage.setItem(k,v)});
 const p=await c.newPage();await p.goto(`http://localhost:${PORT}/index.html`);await p.waitForFunction(()=>window.PREW&&PREW.done,null,{timeout:120000});
 await p.evaluate(()=>{S.tn=[[0,0,0,60]];S.depth=0;S.x=0;S.fuel=tank();S.hp=100;hideMM();tab=0;view()});await p.waitForTimeout(4000);
 await p.evaluate(()=>{const R=window.__R={st:0,px:0,cv:0,tub:0},s=document.querySelector('#stage');let h=s.clientHeight;const f=()=>{const n=s.clientHeight;if(n!==h){R.st++;h=n}requestAnimationFrame(f)};f();
  const o=GFX.size;GFX.size=function(w,q){if(w!==GFX.w||q!==GFX.h)R.px++;return o.apply(this,arguments)};const ce=document.createElement;document.createElement=function(t){if(t==='canvas'){R.cv++;if(/tubes\.js/.test(new Error().stack))R.tub++}return ce.apply(this,arguments)}});
 const M=['{i:down} Próba','Hosszú próbaüzenet, amely biztosan két sorba törik a telefon keskeny kijelzőjén, mert sok a szöveg','{i:warn} Rövid','Újabb hosszú próbaüzenet, két sorban, hogy a sáv magassága mindig más legyen, mint az előzőé'];
 await p.evaluate(()=>go('D'));for(const m of M){await p.evaluate(m=>FEEL.now(m),m);await p.waitForTimeout(5000)}
 const r=await p.evaluate(()=>({...__R,d:Math.round(S.depth),e:DBG.err||''}));console.log(`játéktér ${r.st}, Pixi ${r.px} átméretezés; új vászon ${r.cv}, ebből cső ${r.tub}; mélység ${r.d} m ${r.e}`);await b.close()})().catch(e=>{console.error(e);process.exit(1)});
