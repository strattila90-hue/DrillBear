/* A zárófilm forgó fúrófeje: a játék gépének oldalnézete nyolc fejállásban (a tools/film_mach.js „side” képével azonos nézet), r0–r7.png.
   Futtatás: lásd tools/filmfin/field.py */
const {chromium}=require('playwright'),fs=require('fs');const O=process.argv[2];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:{width:1000,height:900},serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>console.log('HIBA',e.message));
await p.addInitScript(()=>{localStorage.setItem('du_ep','0');localStorage.setItem('du_intro','1');localStorage.setItem('du_lang','hu');localStorage.setItem('du_tut','1')});
await p.goto('http://localhost:8000/');await p.waitForTimeout(2500);await p.evaluate(()=>{MM2.go();tab=0;view()});await p.waitForTimeout(2500);
const r=await p.evaluate(async()=>{const J=JTN,o={},W=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<40&&!J.isoOk();i++)await W(250);S.u.h=5;S.u.f=3;S.hf=3;await W(700);const p0=SPIN.ph;
for(let i=0;i<8;i++){SPIN.ph=i/8*Math.PI/2;const c=document.createElement('canvas');c.width=1700;c.height=900;J.iso(c,100,[1500,700],mach,OUTL);const d=document.createElement('canvas');d.width=J.cv.width;d.height=J.cv.height;d.getContext('2d').drawImage(J.cv,0,0);o['r'+i]=d.toDataURL()}SPIN.ph=p0;return o});
for(const k in r)fs.writeFileSync(O+'/'+k+'.png',Buffer.from(r[k].split(',')[1],'base64'));await b.close()})()
