/* Az álló, izometrikus gépképek a játék saját térbeli modelljéből (js/jturn.js JTN.iso): a Depó tartalék képe és a Műhely futóműrajza.
   Futtatás: python3 -m http.server 8000 & node tools/iso_mach.js <mappa> && python3 tools/iso_mach.py <mappa>   ->  <mappa>/iso_all.png, iso_trk.png */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),O=process.argv[2]||'.';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
await Promise.all([['iso_all',0],['iso_trk',1]].map(async([n,trk])=>{const p=await(await b.newContext({viewport:{width:1000,height:900},serviceWorkers:'block'})).newPage();p.on('pageerror',e=>console.log('HIBA',e.message));
 // csak a futómű: a többi rész kimarad a rajzolási sorból
 if(trk){await p.route('**/js/jturn.js*',async r=>{const q=await r.fetch();r.fulfill({response:q,body:(await q.text()).replace(/const RK=\{[^}]*\}/,'const RK={t00:0,t01:0,truss:1,t10:2,t11:2}')})});await p.route('**/data/jturn.js*',async r=>{const q=await r.fetch();r.fulfill({response:q,body:(await q.text()).replace(/TRUSS:.*?,\n/,m=>m.replace(/,\.1,\.98,/g,',.34,.98,')).replace(/(\.13),\.1,/g,'$1,.24,').replace(/ISO_POST:\[\[.*?\]\]/,'ISO_POST:[]').replace(/ISO_CAPC:\[[^\]]*\]/,'ISO_CAPC:[]')})})}
 await p.addInitScript(()=>{localStorage.setItem('du_ep','0');localStorage.setItem('du_intro','1');localStorage.setItem('du_lang','hu');localStorage.setItem('du_tut','1')});
 await p.goto('http://localhost:8000/');await p.waitForTimeout(2500);await p.evaluate(()=>{MM2.go();tab=0;view()});await p.waitForTimeout(2000);
 const u=await p.evaluate(async trk=>{const W=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<40&&!JTN.isoOk();i++)await W(250);S.u.h=5;S.u.f=3;S.hf=3;await W(500);const D=DRIGDATA,c=document.createElement('canvas');c.width=D.W*2;c.height=D.H*2;if(!JTN.iso(c,D.K*2,D.E.map(v=>v*2),mach,OUTL))return'';
  if(trk){/* az oszlopok felső karimája, ahol a testhez csavarozzák őket */const x=c.getContext('2d'),J=JTDATA,k=D.K*2,ov=(l,z,b,r,f)=>{x.fillStyle=f;x.beginPath();x.ellipse((l[0]-z)*k+D.E[0]*2,((l[0]+z)*.5+b)*k+D.E[1]*2,r*1.414*k,r*.707*k,0,0,7);x.fill()};for(const z of[-J.LEG_Z,J.LEG_Z])for(const l of J.LEG)for(const[b,r,f]of[[.27,.25,'#0f0f13'],[.25,.225,'#6f7682'],[.23,.225,'#a9b1bd'],[.23,.13,'#14161b']])ov(l,z,b,r,f)}
  return c.toDataURL()},trk);
 if(!u)throw new Error('nincs kép: '+n);fs.writeFileSync(path.join(O,n+'.png'),Buffer.from(u.split(',')[1],'base64'))}));await b.close()})().catch(e=>{console.error(e);process.exit(1)});
