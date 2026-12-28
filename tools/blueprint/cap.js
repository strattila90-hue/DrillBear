/* Tervlapok 1/3: a játék saját gépének két oldalnézete (kitolt és behúzott futóművel), 122 képpont/m.
   Futtatás: python3 -m http.server 8000 & node tools/blueprint/cap.js <mappa> && python3 tools/blueprint/line.py <mappa> && node tools/blueprint/sheets.js <mappa> */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),O=process.argv[2]||'.';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:{width:1000,height:900},deviceScaleFactor:1,serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>console.log('HIBA',e.message));
await p.route('**/data/jturn.js*',async r=>{const q=await r.fetch();r.fulfill({response:q,body:(await q.text()).replace('SRC:[-14.8,-5.7,1.1,2.55]','SRC:[-14.8,-8.2,1.1,2.55]')})});// az árboc teteje is kell
await p.addInitScript(()=>{localStorage.setItem('du_ep','0');localStorage.setItem('du_intro','1');localStorage.setItem('du_lang','hu');localStorage.setItem('du_tut','1')});
await p.goto('http://localhost:8000/');await p.waitForTimeout(2500);await p.evaluate(()=>{MM2.go();tab=0;view()});await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{const J=JTN,out={},W=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<40&&!J.isoOk();i++)await W(250);
 S.u.h=5;S.u.f=3;S.hf=3;await W(700);
 // 2048-nál szélesebb vászonnál a Pixi-gép helyett a régi rajz jönne
 const side=(n,o)=>{const mm=o?(x,q)=>mach(x,Object.assign({},q,o)):mach;const c=document.createElement('canvas');c.width=2000;c.height=1200;J.iso(c,120,[1760,936],mm,OUTL);const q=J.cv,d=document.createElement('canvas');d.width=q.width;d.height=q.height;d.getContext('2d').drawImage(q,0,0);out[n]=d.toDataURL();out.geo=J.S};
 side('side');const L=TBM.LIFT,u=TBM.u;TBM.LIFT=0;TBM.u=0;side('up',{dep:1,stroke:0});TBM.LIFT=L;TBM.u=u;return out});
fs.writeFileSync(path.join(O,'geo.json'),JSON.stringify(r.geo));for(const k of['side','up'])fs.writeFileSync(path.join(O,k+'.png'),Buffer.from(r[k].split(',')[1],'base64'));await b.close()})().catch(e=>{console.error(e);process.exit(1)});
