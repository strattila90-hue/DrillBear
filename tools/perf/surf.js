/* DrillUp – felszíni jelenet rajzmunkájának mérése (Playwright, fej nélküli Chromium). Fejlesztői eszköz, a játék nem tölti be.
   A v7.18-as telefonos napló zuhanása a felszínen jött (bázis, vulkán), ezért itt a gép a felszínen áll, és az időjárás rögzíthető.
   Mér: FXG.wait (felgyűlt rajzmunka, ms/képkocka), Gov.ema, az FPR szakaszbontás.
   A fej nélküli böngésző szoftveres raszterrel fut: csak az ARÁNYOK mérvadók (pl. napsütés ↔ eső ugyanott).
   Használat:  python3 -m http.server 8000, majd
     node tools/perf/surf.js --x 0 --wx 1 --label bazis-eso
   Kapcsolók: --x (m, a gép helye; ±1000 a vulkánok), --wx (0 napsütés, 1 eső, 2 vihar, 3 havazás), --dpr, --nat, --zoom, --ms, --settle,
   --tn 1 (3000 szakaszos járathálózat a bázis körül), --ev 'js' (állapot beállítása minden beállási lépésben, pl. HMUD.v=1), --off (vesszővel elválasztott kikapcsolt rétegek próbához: wx = az időjárás rajza), --shot fájl.png */
'use strict';
const {chromium}=require('playwright');
const A={port:8000,dpr:1.5,nat:0,x:0,wx:0,zoom:1,ms:6000,settle:9000,tn:0,off:'',ev:'',label:'',shot:''};
for(let i=2;i<process.argv.length;i+=2){const k=process.argv[i].replace(/^--/,''),v=process.argv[i+1];if(k in A)A[k]=typeof A[k]==='number'?+v:v}
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const c=await b.newContext({viewport:{width:394,height:853},deviceScaleFactor:A.dpr,isMobile:true,hasTouch:true});
 await c.addInitScript(()=>{localStorage.setItem('du_intro','1');localStorage.setItem('du_lang','hu');localStorage.setItem('du_tut','1')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(`http://localhost:${A.port}/index.html`);await p.waitForTimeout(5000);
 await p.evaluate(a=>{try{INTRO.skip()}catch(e){}try{TUT.skip()}catch(e){}hideMM();tab=0;view();S.fuel=1e5;S.set.rl=0;Gov.setNat(!!a.nat);
  if(a.tn){const tn=[],now=Date.now();for(let s=0;tn.length<3000;s++){const x=Math.round((-120+(s%40)*6)*10)/10,D=200+((s*137)%1300);tn.push([x,0,x,D,now]);
   for(let br=40;br<D&&tn.length<3000;br+=90){let cx=x,cd=br;const dir=(s+br)%2?1:-1;for(let i=0;i<14&&tn.length<3000;i++){const nx=Math.round((cx+dir*.5)*10)/10;tn.push([cx,cd,nx,cd,now]);const nd=Math.round((cd+.5)*10)/10;tn.push([nx,cd,nx,nd,now]);cx=nx;cd=nd}tn.push([cx,cd,cx+dir*25,cd,now])}}S.tn=tn}
  S.x=a.x;S.depth=0;LOOK.z=a.zoom;LOOK.zo=a.zoom;LOOK.px=0;LOOK.py=0;LOOK.IDLE=Infinity;LOOK.last=Date.now();
  if(window.HWX){HWX.set(a.wx);HWX.t=1e9;HWX.st=1}
  const off=a.off?a.off.split(','):[];if(off.includes('wx')&&window.HWX)HWX.draw=()=>{};
  window.__W=[];const ow=FXG.wait;FXG.wait=function(d){window.__W.push(d);return ow.call(FXG,d)}},A);
 for(let k=0;k<3;k++){await p.waitForTimeout(A.settle/3);await p.evaluate(a=>{S.x=a.x;S.depth=0;if(window.HWX){HWX.set(a.wx);HWX.t=1e9}if(a.ev)(0,eval)(a.ev);try{if(window.CAM&&CAM.target)CAM.z=CAM.target(0)}catch(e){}},A)}
 await p.evaluate(()=>{window.__W.length=0;window.__f0=performance.now();window.__n=0;(function tk(){window.__n++;requestAnimationFrame(tk)})();FPR.start()});await p.waitForTimeout(A.ms);
 const r=await p.evaluate(()=>{const res=FPR.stop(),a=window.__W.slice().sort((x,y)=>x-y),n=a.length,fps=window.__n/((performance.now()-window.__f0)/1000);
  return{fps:+fps.toFixed(1),w:n?{n,avg:+(a.reduce((s,v)=>s+v,0)/n).toFixed(1),p50:+a[n>>1].toFixed(1),p95:+a[Math.floor(n*.95)].toFixed(1)}:null,
   ema:+Gov.ema.toFixed(1),rs:Gov.rs,wx:window.HWX?HWX.kind():'-',lines:FPR.lines(res,(h,e)=>h).slice(0,22)}});
 console.log('==',A.label,'| x',A.x,'időjárás',r.wx,'dpr',A.dpr,'| fps',r.fps,'Gov.ema',r.ema,'rs',r.rs,'| felgyűlt rajzmunka:',JSON.stringify(r.w));
 for(const l of r.lines)console.log('   ',l);
 if(A.shot)await p.screenshot({path:A.shot});
 if(errs.length)console.log('   oldalhibák:',errs.slice(0,3));await b.close()})();
