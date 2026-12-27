/* A kisfilm gépe: a játék saját modelljének két oldalnézete (kitolt és behúzott futóművel), orral jobbra, 106,4 képpont/m.
   Futtatás: python3 -m http.server 8000 & node tools/film_mach.js <mappa> && python3 tools/film_mach.py <mappa> */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),O=process.argv[2]||'.';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:{width:1000,height:900},deviceScaleFactor:1,serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>console.log('HIBA',e.message));
await p.addInitScript(()=>{(localStorage.setItem('du_ep','0'),localStorage.setItem('du_intro','1'));localStorage.setItem('du_lang','hu');localStorage.setItem('du_tut','1')});
await p.goto('http://localhost:8000/');await p.waitForTimeout(2500);await p.evaluate(()=>{MM2.go();tab=0;view()});await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{const J=JTN,out={},W=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<40&&!J.isoOk();i++)await W(250);
 S.u.h=5;S.u.f=3;S.hf=3;await W(700);// a filmek színe: sötét acél és réz (tulajdonosi döntés)
 const side=n=>{const c=document.createElement('canvas');c.width=1700;c.height=900;J.iso(c,100,[1500,700],mach,OUTL);const q=J.cv,d=document.createElement('canvas');d.width=q.width;d.height=q.height;d.getContext('2d').drawImage(q,0,0);out[n]=d.toDataURL()};
 side('side');if(window.HATCH){for(let i=0;i<8;i++){HATCH.open=[.12,.24,.36,.5,.62,.74,.87,1][i];side('d'+(i+1))}HATCH.open=0}/* a nyíló ajtó képkockái a zárófilmhez (tools/film_fin.py) */const L=TBM.LIFT;TBM.LIFT=0;side('sideup');TBM.LIFT=L;return out});
for(const k in r)fs.writeFileSync(path.join(O,k+'.png'),Buffer.from(r[k].split(',')[1],'base64'));await b.close()})().catch(e=>{console.error(e);process.exit(1)});
