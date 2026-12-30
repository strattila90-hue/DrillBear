/* A Depó tartalék gépképe (assets/depot2/mach.webp; WebGL nélkül ez látszik): a játékban sült futómű és test egyben.
   Futtatás: python3 -m http.server 8000 & node tools/depot2/mach.js [port] */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await(await b.newContext({viewport:{width:900,height:800},serviceWorkers:'block'})).newPage();p.on('pageerror',e=>console.log('HIBA',e.message));
 await p.addInitScript(()=>{localStorage.setItem('du_ep','0');localStorage.setItem('du_intro','1');localStorage.setItem('du_lang','hu');localStorage.setItem('du_tut','1')});
 await p.goto('http://localhost:'+(process.argv[2]||8000)+'/');await p.waitForTimeout(2500);await p.evaluate(()=>{MM2.go();S.u.h=2;S.u.f=S.hf=2;tab=0;view()});await p.waitForTimeout(1500);
 const u=await p.evaluate(async()=>{const W=n=>new Promise(r=>setTimeout(r,n));for(let i=0;i<40&&!JTN.isoOk();i++)await W(250);D2K.load();for(let i=0;i<60&&!D2K.ready;i++)await W(250);await W(800);D2G.sync(true);if(!D2G.up)return'';const c=document.createElement('canvas');c.width=D2G.up.width;c.height=D2G.up.height;const x=c.getContext('2d');x.drawImage(D2G.lo,0,0);x.drawImage(D2G.up,0,0);return c.toDataURL('image/webp',.82)});
 await b.close();if(!u)throw new Error('nincs kép');fs.writeFileSync(path.join(__dirname,'..','..','assets','depot2','mach.webp'),Buffer.from(u.split(',')[1],'base64'));console.log('kész')})().catch(e=>{console.error(e);process.exit(1)});
