/* DrillUp – sütött darabok és élő rajz képpontos összevetése (Playwright, fej nélküli Chromium). Fejlesztői eszköz, a játék nem tölti be.
   Ugyanazt a képkockát (megállított játékhurok, rögzített idő) kétszer rajzolja ki: egyszer a sütött darabokból (WCH), egyszer élő rajzzal
   (WCH.off = true – ez a v7.17-es út), és összeveti a világ-vásznat (#cv). Kiírja az eltérő képpontok arányát és a legnagyobb eltérést,
   és elmenti a két képet meg a különbség-térképet (piros = eltérés > küszöb).
   Helyzetek: felszín (0 m), felszínközel (48 m, a felszín a képen), mélyben (700 m); nagyítás: a legkisebb (0,4×), 1×, 2×, 3×.
   Használat:  python3 -m http.server 8000  (a repó gyökerében), majd
     node tools/perf/chunks_vs_live.js --port 8000 --out /tmp/shots [--dpr 2] [--tol 24] [--only mely700_z0.4]  (a v7.17-es kódon is fut: ott nincs C-készlet és tartalék-számláló) */
'use strict';
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const A={port:8000,out:'shots',dpr:2,tol:24,only:''};
for(let i=2;i<process.argv.length;i+=2){const k=process.argv[i].replace(/^--/,''),v=process.argv[i+1];if(k in A)A[k]=typeof A[k]==='number'?+v:v}
const POS=[['felszin',0,0],['felszinkozel48',48,1],['mely700',700,0]],ZS=[.4,1,2,3];
(async()=>{fs.mkdirSync(A.out,{recursive:true});
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const c=await b.newContext({viewport:{width:394,height:853},deviceScaleFactor:A.dpr,isMobile:true,hasTouch:true});
 await c.addInitScript(()=>{localStorage.setItem('du_intro','1');localStorage.setItem('du_lang','hu');localStorage.setItem('du_tut','1')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(`http://localhost:${A.port}/index.html`);await p.waitForTimeout(5000);
 await p.evaluate(()=>{try{INTRO.skip()}catch(e){}try{TUT.skip()}catch(e){}hideMM();tab=0;view();S.fuel=1e5;S.set.rl=0;
  const tn=[],now=Date.now();for(let s=0;tn.length<3000;s++){const x=Math.round((-120+(s%40)*6)*10)/10,D=200+((s*137)%1300);tn.push([x,0,x,D,now]);
   for(let br=40;br<D&&tn.length<3000;br+=90){let cx=x,cd=br;const dir=(s+br)%2?1:-1;for(let i=0;i<14&&tn.length<3000;i++){const nx=Math.round((cx+dir*.5)*10)/10;tn.push([cx,cd,nx,cd,now]);const nd=Math.round((cd+.5)*10)/10;tn.push([nx,cd,nx,nd,now]);cx=nx;cd=nd}tn.push([cx,cd,cx+dir*25,cd,now])}}
  S.tn=tn;S.x=tn[0][0];if(window.FXG)FXG.wstep=()=>false;LOOK.IDLE=Infinity});
 await p.waitForTimeout(3000);
 // a játékhurok megállítása: innentől csak a mérő hívja a drawF-et, rögzített idővel
 await p.evaluate(()=>{window.__raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0});await p.waitForTimeout(500);
 const rows=[];
 for(const [nm,dep,sky] of POS)for(const z of ZS){if(A.only&&!(nm+'_z'+z).includes(A.only))continue;
  const r=await p.evaluate(({dep,sky,z,tol})=>{
   const cv=document.getElementById('cv'),TS=123456.0,FB=()=>window.SCN&&SCN.st&&SCN.st.fb||0;S.depth=dep;S.st='idle';LOOK.z=z;LOOK.px=0;LOOK.py=0;LOOK.last=Date.now();
   const run=n=>{for(let i=0;i<n;i++){try{if(window.CAM&&CAM.target)CAM.z=CAM.target(0)}catch(e){}drawF(TS)}};
   run(3);if(sky){for(let k=0;k<3;k++){const P=WCH.P;if(Number.isFinite(P.Ys)&&P.h>0)LOOK.py+=P.h*.3-P.Ys;run(2)}}
   const grab=()=>{const o=document.createElement('canvas');o.width=cv.width;o.height=cv.height;o.getContext('2d').drawImage(cv,0,0);return o};
   // 1) sütött darabokból: addig rajzol, amíg minden darab elkészül (a tartalék-rajz elmarad)
   WCH.off=false;WCH.flush();let fb0=0,i=0;for(;i<240;i++){fb0=FB();run(1);if(i>12&&FB()===fb0&&WCH.nb===0)break}
   const fbEnd=FB()-fb0;run(2);const st=JSON.stringify({A:WCH.A.map.size,B:WCH.B.map.size,C:WCH.C?WCH.C.map.size:-1,on:WCH.on,onC:WCH.onC,over:WCH.over});const k1=grab();
   // 2) élő rajz (v7.17-es út)
   WCH.off=true;run(3);const k2=grab();WCH.off=false;
   const w=cv.width,h=cv.height,d1=k1.getContext('2d').getImageData(0,0,w,h).data,d2=k2.getContext('2d').getImageData(0,0,w,h).data;
   const df=document.createElement('canvas');df.width=w;df.height=h;const dx=df.getContext('2d'),di=dx.createImageData(w,h),dd=di.data;let nd=0,mx=0;
   for(let j=0;j<d1.length;j+=4){const e=Math.max(Math.abs(d1[j]-d2[j]),Math.abs(d1[j+1]-d2[j+1]),Math.abs(d1[j+2]-d2[j+2]));if(e>mx)mx=e;
    const v=(d1[j]+d1[j+1]+d1[j+2])/12;if(e>tol){nd++;dd[j]=255;dd[j+1]=0;dd[j+2]=0}else{dd[j]=dd[j+1]=dd[j+2]=v}dd[j+3]=255}
   dx.putImageData(di,0,0);
   return{st,frames:i,fbEnd,ys:Math.round(WCH.P.Ys),px:w*h,nd,mx,img1:k1.toDataURL('image/png'),img2:k2.toDataURL('image/png'),dimg:df.toDataURL('image/png')}},{dep,sky,z,tol:A.tol});
  const base=path.join(A.out,`${nm}_z${z}`);for(const [k,suf] of [['img1','_darab'],['img2','_elo'],['dimg','_kulonbseg']])fs.writeFileSync(base+suf+'.png',Buffer.from(r[k].split(',')[1],'base64'));
  const row={hely:nm,nagyitas:z,darabok:r.st,felszinYs:r.ys,kepkocka:r.frames,eltero:(100*r.nd/r.px).toFixed(3)+'%',max:r.mx,tartalek_a_vegen:r.fbEnd};rows.push(row);console.log(JSON.stringify(row))}
 if(errs.length)console.log('oldalhibák:',errs.slice(0,3));await b.close()})();
