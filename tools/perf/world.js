/* DrillUp – világ-rajzmunka mérése böngészőben (Playwright, fej nélküli Chromium). Fejlesztői eszköz, a játék nem tölti be.
   Mit mér egy helyzetben (álló gép, adott mélység, adott nagyítás):
   • a felgyűlt (még ki nem rajzolt) világ-rajzmunkát: az FXG.wait nyers értékei (ms/képkocka) – ezt mutatja a telefon „HDFX várakozás” sora,
   • az FPR szakaszbontást (köztük a „gép teste” szakaszt, drawF),
   • a sütött darabok statisztikáját (WCH.st: sütés, kiürítés, blit, közvetlen rajz) és a készletek méretét (A/B/C).
   A fej nélküli böngésző szoftveres raszterrel fut: az abszolút ms-ok nem a telefoné, csak az előtte–utána ARÁNY és a darabszámok mérvadók.
   Használat:  python3 -m http.server 8000   (a repó gyökerében), majd
     node tools/perf/world.js --port 8000 --dpr 3.25 --nat 1 --depth 700 --zoom 1 --label mely
     node tools/perf/world.js --port 8000 --dpr 3.25 --nat 1 --depth 48 --zoom 2 --sky 1 --label felszin48
   Kapcsolók: --dpr (eszköz pixelarány), --nat 1 (natív felbontás kényszerítése), --depth (m), --zoom (LOOK.z), --sky 1 (a kamera úgy,
   hogy a felszín is a képen legyen), --rl 0 (Élethű effektek ki, alapérték), --ms (mérési idő), --settle (beállási idő), --py (rögzített nézelődő eltolás: két változat összevetéséhez ugyanaz a kép), --guard 0 (a rajzmunka-őr világ-lépései kikapcsolva: a sütött darabok hatása külön), --shot fájl.png (képernyőkép a mérés végén), --mbk 0 (v7.89: a sütött gép helyett a régi, Pixi-másolós út – összevetéshez). */
'use strict';
const {chromium}=require('playwright');
const A={port:8000,dpr:2,nat:0,depth:700,zoom:1,sky:0,rl:0,ms:6000,settle:12000,guard:1,py:NaN,label:'',shot:'',mbk:1};
for(let i=2;i<process.argv.length;i+=2){const k=process.argv[i].replace(/^--/,''),v=process.argv[i+1];if(k in A)A[k]=typeof A[k]==='number'?+v:v}
const PYF=Number.isFinite(A.py);
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const c=await b.newContext({viewport:{width:394,height:853},deviceScaleFactor:A.dpr,isMobile:true,hasTouch:true});
 await c.addInitScript(mb=>{localStorage.setItem('du_intro','1');localStorage.setItem('du_lang','hu');localStorage.setItem('du_tut','1');localStorage.setItem('du_mbk',mb?'1':'0')},A.mbk);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(`http://localhost:${A.port}/index.html`);await p.waitForTimeout(5000);
 await p.evaluate(a=>{try{INTRO.skip()}catch(e){}try{TUT.skip()}catch(e){}hideMM();tab=0;view();S.fuel=1e5;S.set.rl=a.rl;Gov.setNat(!!a.nat);
  // 3000 szakaszos járathálózat (a mentés felső korlátja): aknák a bázis körül + lépcsős ágak
  const tn=[],now=Date.now();for(let s=0;tn.length<3000;s++){const x=Math.round((-120+(s%40)*6)*10)/10,D=200+((s*137)%1300);tn.push([x,0,x,D,now]);
   for(let br=40;br<D&&tn.length<3000;br+=90){let cx=x,cd=br;const dir=(s+br)%2?1:-1;for(let i=0;i<14&&tn.length<3000;i++){const nx=Math.round((cx+dir*.5)*10)/10;tn.push([cx,cd,nx,cd,now]);const nd=Math.round((cd+.5)*10)/10;tn.push([nx,cd,nx,nd,now]);cx=nx;cd=nd}tn.push([cx,cd,cx+dir*25,cd,now])}}
  S.tn=tn;S.x=tn[0][0];S.depth=a.depth;LOOK.z=a.zoom;LOOK.zo=a.zoom;LOOK.px=0;LOOK.py=0;LOOK.IDLE=Infinity;LOOK.last=Date.now();
  if(!a.guard)FXG.wstep=()=>false;window.__W=[];const ow=FXG.wait;FXG.wait=function(d){window.__W.push(d);return ow.call(FXG,d)}},A);
 // a kamera (CAM.z) beállása; --sky 1: a nézelődő eltolás úgy, hogy a felszín a kép felső harmadában legyen
 for(let k=0;k<3;k++){await p.waitForTimeout(A.settle/3);if(PYF)await p.evaluate(py=>{LOOK.py=py},A.py);else if(A.sky)await p.evaluate(()=>{const P=WCH.P;if(Number.isFinite(P.Ys)&&P.h>0){LOOK.py+=P.h*.3-P.Ys;LOOK.clampP()}});
  /* a kamera nagyítása a célértékére (a szoftveres raszter lassú képkockáin a beúszás percekig tartana) */
  await p.evaluate(()=>{try{if(window.CAM&&CAM.target)CAM.z=CAM.target(0)}catch(e){}})}
 const st0=await p.evaluate(()=>{window.__W.length=0;window.__oln=typeof OUTLN==='function'?OUTLN():-1;FPR.start();return JSON.stringify(WCH.st)});await p.waitForTimeout(A.ms);
 const r=await p.evaluate(()=>{const res=FPR.stop(),a=window.__W.slice().sort((x,y)=>x-y),n=a.length;
  return{w:n?{n,avg:+(a.reduce((s,v)=>s+v,0)/n).toFixed(1),p50:+a[n>>1].toFixed(1),p95:+a[Math.floor(n*.95)].toFixed(1)}:null,
   wch:WCH.st,on:WCH.on,onC:!!WCH.onC,A:WCH.A.map.size,B:WCH.B.map.size,C:WCH.C?WCH.C.map.size:-1,scn:window.SCN?SCN.st:null,
   rs:Gov.rs,mbk:window.MBK?JSON.stringify(MBK.st)+' tár '+MBK.size()+' db '+MBK.mb.toFixed(1)+' MB':'',gm:window.GMACH?GMACH.st.frames:0,ys:Math.round(WCH.P.Ys),py:+LOOK.py.toFixed(1),oln:typeof OUTLN==='function'?OUTLN()-window.__oln:-1,rg:(()=>{const o=[];for(let k=0;k<DLOG.n;k++){const e=DLOG.entry(k);if(e.c===29||e.c===30)o.push(DLOG.line(k,false))}return o.slice(-6)})(),lines:FPR.lines(res,(h,e)=>h).slice(0,26)}});
 console.log('==',A.label,'| dpr',A.dpr,'natív',A.nat,'mélység',A.depth,'nagyítás',A.zoom,'felszín a képen',A.sky,'| felgyűlt rajzmunka (ms/képkocka):',JSON.stringify(r.w));
 console.log('   darabok előtte',st0,'utána',JSON.stringify(r.wch),'| A/B/C',r.A,r.B,r.C,'| felszín Ys',r.ys,'felbontás-lépcső',r.rs,'LOOK.py',r.py,'körvonal-vászon átméretezés',r.oln,'| mély',r.on,'felszínközel',r.onC,'| SCN',JSON.stringify(r.scn));
 console.log('   sütött gép (MBK):',r.mbk,'| Pixi-gépmenetek:',r.gm);for(const l of r.rg)console.log('   napló:',l);for(const l of r.lines)console.log('   ',l);
 if(A.shot)await p.screenshot({path:A.shot});
 if(errs.length)console.log('   oldalhibák:',errs.slice(0,3));await b.close()})();
