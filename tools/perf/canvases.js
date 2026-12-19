/* DrillUp – vászon-szivárgás keresése (Playwright, fej nélküli Chromium). Fejlesztői eszköz, a játék nem tölti be.
   A v7.19-es telefonos mérés szerint a lassú állapot az app újraindításával megszűnik: a futó appban halmozódik fel valami.
   Ez a szkript a játék betöltése ELŐTT figyelni kezdi a vászon-létrehozást (document.createElement('canvas'), OffscreenCanvas),
   végigjátssza a telefonos útvonalat (felszín → zuhanás mélybe → mélyben állás → csörlő a Tűzhegynél → felszíni út a bázisig → bázis),
   és szakaszonként kiírja: élő vásznak száma, összes képpontjuk (MP), az eddig létrehozottak száma, és a legtöbb vásznat létrehozó kódhelyek.
   Használat:  python3 -m http.server 8000, majd  node tools/perf/canvases.js [--port 8000] [--dpr 1.5] [--scale 1] */
'use strict';
const {chromium}=require('playwright');
const A={port:8000,dpr:1.5,scale:1};
for(let i=2;i<process.argv.length;i+=2){const k=process.argv[i].replace(/^--/,''),v=process.argv[i+1];if(k in A)A[k]=+v}
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const c=await b.newContext({viewport:{width:394,height:853},deviceScaleFactor:A.dpr,isMobile:true,hasTouch:true});
 await c.addInitScript(()=>{localStorage.setItem('du_intro','1');localStorage.setItem('du_lang','hu');localStorage.setItem('du_tut','1');
  const R=window.__CV={refs:[],made:0,site:new Map()};
  const where=()=>{const s=(new Error().stack||'').split('\n').slice(3,5).map(l=>l.trim().replace(/^at /,'').replace(/https?:\/\/[^/]+\//,'')).join(' < ');return s};
  const reg=cv=>{R.made++;R.refs.push(new WeakRef(cv));const w=where();R.site.set(w,(R.site.get(w)||0)+1)};
  const ce=Document.prototype.createElement;Document.prototype.createElement=function(t,o){const e=ce.call(this,t,o);try{if(String(t).toLowerCase()==='canvas')reg(e)}catch(x){}return e};
  if(window.OffscreenCanvas){const OC=window.OffscreenCanvas;window.OffscreenCanvas=function(w,h){const o=new OC(w,h);try{reg(o)}catch(x){}return o};window.OffscreenCanvas.prototype=OC.prototype}
  window.__CVS=()=>{let n=0,px=0;const keep=[];for(const r of R.refs){const v=r.deref();if(!v)continue;keep.push(r);n++;const p=(v.width|0)*(v.height|0);if(p>0)px+=p}R.refs=keep;return{alive:n,mp:+(px/1e6).toFixed(1),made:R.made}};
  window.__CVTOP=k=>[...R.site.entries()].sort((a,b)=>b[1]-a[1]).slice(0,k||8)});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(`http://localhost:${A.port}/index.html`);await p.waitForTimeout(5000);
 await p.evaluate(()=>{try{INTRO.skip()}catch(e){}try{TUT.skip()}catch(e){}hideMM();tab=0;view();S.fuel=1e9;S.set.rl=0;window.gc&&gc()});
 const st=async(lbl)=>{const r=await p.evaluate(()=>{const o=__CVS();o.fps=Math.round(window.DBG?DBG.fps:0);o.wch=window.WCH?WCH.A.map.size+'/'+WCH.B.map.size+'/'+(WCH.C?WCH.C.map.size:'-')+' pool '+(WCH.pn?WCH.pn():'?'):'';o.x=Math.round(S.x);o.d=Math.round(S.depth);return o});
  console.log(lbl.padEnd(34),'élő vászon',String(r.alive).padStart(5),'| MP',String(r.mp).padStart(6),'| létrehozva',String(r.made).padStart(6),'| WCH A/B/C',r.wch,'| x',r.x,'d',r.d)};
 const T=A.scale;const run=async(ms,fn)=>{const n=Math.max(1,Math.round(ms*T/250));for(let i=0;i<n;i++){if(fn)await p.evaluate(fn,{i,n});await p.waitForTimeout(250)}};
 await st('0 indulás (bázis)');
 await run(15000);await st('1 bázis, 15 mp');
 // zuhanás: 0 → 9000 m egy aknában (x = 0); a mélység képkockánként nő, mint egy esésnél
 await p.evaluate(()=>{S.tn=[[0,0,0,9000,Date.now()]];S.x=0});
 await run(60000,a=>{S.depth=Math.round(9000*(a.i+1)/a.n);S.st='idle'});await st('2 zuhanás 9000 m-ig, 60 mp');
 await run(30000);await st('3 mélyben áll, 30 mp');
 // vízszintes ág a mélyben (mint a 8,7 km-es oldaljárat)
 await p.evaluate(()=>{S.tn.push([0,9000,1106,9000,Date.now()])});
 await run(40000,a=>{S.x=Math.round(1106*(a.i+1)/a.n)});await st('4 oldaljárat 1106 m-ig, 40 mp');
 // csörlő: a gép a Tűzhegy mellett ér ki
 await p.evaluate(()=>{S.depth=0;S.st='idle'});await run(10000);await st('5 kiért a felszínre (x 1106)');
 await run(60000,a=>{S.x=Math.round(1106-1106*(a.i+1)/a.n)});await st('6 felszíni út a bázisig, 60 mp');
 await run(30000);await st('7 bázis, 30 mp');
 // második kör: még egy mély út és vissza (nő-e tovább)
 await run(30000,a=>{S.depth=Math.round(9000*(a.i+1)/a.n)});await run(20000,a=>{S.depth=Math.round(9000-9000*(a.i+1)/a.n)});await run(20000);await st('8 második mély út és vissza');
 console.log('\nA legtöbb vásznat létrehozó kódhelyek (darab):');for(const[k,v]of await p.evaluate(()=>__CVTOP(12)))console.log(String(v).padStart(6),' ',k);
 if(errs.length)console.log('oldalhibák:',errs.slice(0,3));await b.close()})();
