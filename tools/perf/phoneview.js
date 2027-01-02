/* v8.77 – a telefonos keret próbája böngészőben (js/phoneview.js). Az „Asztali webhely” módot a viewport-sor elhagyása adja vissza: a böngésző 980 széles lapot ad, és lekicsinyíti.
   Futtatás: python3 -m http.server 8000 &   NODE_PATH=$(npm root -g) node tools/perf/phoneview.js [képek mappája] [próba neve …]   (PORT=8000) */
'use strict';
const {chromium}=require('playwright'),OUT=process.argv[2],URL='http://localhost:'+(process.env.PORT||8000)+'/index.html';
const TEL={viewport:{width:412,height:780},screen:{width:412,height:892},deviceScaleFactor:2.625,isMobile:true,hasTouch:true},LAP={viewport:{width:1366,height:768}},TAB={viewport:{width:800,height:1180},screen:{width:800,height:1280},deviceScaleFactor:2,isMobile:true,hasTouch:true};
const ARGS=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];let bad=0;
const say=(n,o)=>{const e=Object.keys(o).filter(k=>o[k]===false);if(e.length)bad++;console.log((e.length?'✗ ':'✓ ')+n+(e.length?' – HIBA: '+e.join(', '):'')+'  '+JSON.stringify(o))};
const open=async(b,o,desk,sw)=>{const c=await b.newContext({...o,serviceWorkers:sw?'allow':'block'});
 if(desk)await c.route(/\/(index|tel)\.html/,async r=>{const q=await r.fetch();r.fulfill({response:q,body:(await q.text()).replace(/<meta name="viewport"[^>]*>/,'')})});
 await c.addInitScript(()=>{for(const[k,v]of[['du_ep','0'],['du_intro','1'],['du_tut','1'],['du_d2z','1']])localStorage.setItem(k,v);if(!localStorage.getItem('du_lang'))localStorage.setItem('du_lang','hu')});
 const p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.goto(URL,{waitUntil:'commit'});let f=null;for(let i=0;i<60&&!f;i++){await p.waitForTimeout(250);for(const q of p.frames())if(await q.evaluate(()=>typeof S!=='undefined'&&!!document.getElementById('mm')).catch(()=>false))f=q}
 await p.waitForTimeout(1200);return{c,p,err,f,in:f!==p.mainFrame()}};
const play=f=>f.evaluate(()=>{REL.find=()=>false;toast=()=>0;hideMM();tab=0;S.fuel=tank();S.depth=0;S.sth=65535;go('idle');view()});
const shot=async(p,n)=>{if(OUT)await p.screenshot({path:OUT+'/'+n+'.png'})};
const btn=(f,re)=>f.evaluate(re=>{const e=[...document.querySelectorAll('button')].find(e=>new RegExp(re).test(e.textContent.trim())&&e.offsetWidth),r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width,r.height]},re);
const T={
 async felulet(b){const g=await open(b,TEL,1),{p,f}=g;await play(f);await p.waitForTimeout(1500);const out=await p.evaluate(()=>({iw:innerWidth,sc:+visualViewport.scale.toFixed(3),game:typeof S!=='undefined',scr:document.scripts.length})),q=await f.evaluate(()=>({iw:innerWidth,ih:innerHeight,dpr:+devicePixelRatio.toFixed(3),tub:TUB.on,er:DBG.err||''}));
  const r=await btn(f,'LE$'),k=out.iw/q.iw;await p.touchscreen.tap(r[0]*k,r[1]*k);await p.waitForTimeout(500);const st=await f.evaluate(()=>S.st);await shot(p,'keret');
  say('keret, méret, élesség, érintés',{keret:g.in,kulso:Math.abs(out.iw-980)<=2&&!out.game,belso:q.iw===412&&Math.abs(q.ih-780)<=2,eles:Math.abs(q.dpr-2.625)<.02,csovek:q.tub,LE:st==='D',hiba:!q.er&&!g.err.length,q,out,err:g.err});await g.c.close()},
 async vissza(b){const g=await open(b,TEL,1),{p,f}=g;await play(f);await f.evaluate(()=>{tab=2;view()});await p.waitForTimeout(400);const r=await btn(f,'^Raktár'),k=980/412;await p.touchscreen.tap(r[0]*k,r[1]*k);await p.waitForTimeout(600);const t0=await f.evaluate(()=>tab);
  await p.evaluate(()=>history.back());await p.waitForTimeout(900);const t1=await f.evaluate(()=>[tab,!!document.getElementById('mm')]);
  await f.evaluate(()=>{S.cash=123456;save()});const m=await p.evaluate(()=>Object.values(localStorage).some(v=>/123456/.test(v)));
  await f.evaluate(()=>location.reload()).catch(()=>{});await p.waitForTimeout(3500);const h=p.frames()[1],c=await h.evaluate(()=>[S.cash,innerWidth,TUB.on]);
  say('Vissza gomb, közös mentés, újratöltés a keretben',{vissza:t0===2&&(t1[0]!==2||t1[1]),mentes:m,ujra:Math.abs(c[0]-123456)<5e4&&c[1]===412,hiba:!g.err.length,t0,t1,c,err:g.err});await g.c.close()},
 async forgat(b){const g=await open(b,TEL,1),{p,f}=g;await play(f);const s=await g.c.newCDPSession(p),set=(w,h)=>s.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,screenWidth:w,screenHeight:h+(w<h?112:52),deviceScaleFactor:2.625,mobile:true});await set(892,360);await p.waitForTimeout(900);
  const a=await f.evaluate(()=>[innerWidth,innerHeight,getComputedStyle(document.body,'::after').content.slice(0,20)]);await shot(p,'fekve');await set(412,780);await p.waitForTimeout(900);const c=await f.evaluate(()=>[innerWidth,innerHeight,TUB.on]);
  say('elforgatás oda-vissza',{fekve:a[0]===892&&/Ford/.test(a[2]),allva:c[0]===412&&c[2],a,c});await g.c.close()},
 async harom(b){const g=await open(b,TEL,1),{p,f}=g;await play(f);await f.evaluate(()=>WLK.open());await p.waitForTimeout(6000);const q=await p.frames()[2].evaluate(()=>[innerWidth,+devicePixelRatio.toFixed(2),!!window.MEDVE||document.querySelectorAll('canvas').length]);await shot(p,'harom');await f.evaluate(()=>WLK.close());
  await f.evaluate(()=>document.documentElement.requestFullscreen()).catch(()=>{});await p.waitForTimeout(700);const fs=await f.evaluate(()=>[innerWidth,!!document.fullscreenElement]);
  say('3D-ablak és teljes képernyő a keretben',{harom:q[0]===412&&!!q[2],teljes:fs[0]===412,hiba:!g.err.length,q,fs,err:g.err});await g.c.close()},
 async regi(b0){const b=await chromium.launch({args:[...ARGS,'--disable-blink-features=StandardizedBrowserZoom']}),g=await open(b,TEL,1),{p,f}=g;await play(f);await p.waitForTimeout(1200);const q=await f.evaluate(()=>({iw:innerWidth,dpr:+devicePixelRatio.toFixed(2),tr:parent.PHV.tr,cv:document.getElementById('cv').width}));
  const r=await btn(f,'LE$'),k=980/412;await p.touchscreen.tap(r[0]*k,r[1]*k);await p.waitForTimeout(500);await shot(p,'regi');say('régi böngésző (a nagyítás nem jut a keretbe)',{belso:q.iw===412,eles:Math.abs(q.dpr-2.625)<.02,LE:await f.evaluate(()=>S.st)==='D',hiba:!g.err.length,q,err:g.err});await b.close()},
 // a tárolt példányból, hálózat nélkül is (a kiszolgálómunkás miatt itt a 980-as szélességet közvetlenül adjuk meg)
 async halozat(b){const g=await open(b,{viewport:{width:980,height:1855},screen:{width:412,height:892},deviceScaleFactor:1.1,hasTouch:true},0,1),{c,p}=g;const kesz=await g.f.evaluate(async()=>{await navigator.serviceWorker.ready;for(let i=0;i<80;i++){const k=(await caches.keys())[0];if(k&&await(await caches.open(k)).match('tel.html'))return true;await new Promise(r=>setTimeout(r,250))}return false});
  await p.waitForTimeout(1500);await c.setOffline(true);await p.reload({waitUntil:'commit'});let q=null;for(let i=0;i<40&&!q;i++){await p.waitForTimeout(300);const f=p.frames()[1];if(f)q=await f.evaluate(()=>typeof S!=='undefined'&&document.getElementById('mm')?[innerWidth,TUB.on]:null).catch(()=>null)}
  say('hálózat nélkül, a tárolt példányból',{kesz,indul:!!q&&q[0]===412&&q[1],cim:!/tel/.test(p.url()),q,url:p.url()});await c.close()},
 async tobbi(b){for(const[n,o]of[['rendes telefon',TEL],['táblagép',TAB],['laptop',LAP]]){const g=await open(b,o,0);say(n+': nincs keret',{nincs:!g.in&&await g.p.evaluate(()=>PHV.on===false&&document.querySelectorAll('iframe').length===0),hiba:!g.err.length,err:g.err});await g.c.close()}}
};
(async()=>{const b=await chromium.launch({args:ARGS}),W=process.argv.slice(3),L=Object.keys(T).filter(n=>!W.length||W.includes(n));for(let i=0;i<L.length;i+=2)await Promise.all(L.slice(i,i+2).map(n=>T[n](b).catch(e=>{bad++;console.log('✗ '+n+' '+e.message.slice(0,300))})));await b.close();process.exit(bad?1:0)})();
