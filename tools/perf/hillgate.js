/* DrillUp – v7.21 P1 domb-kapu: régi és új kapu képpontos összevetése (Playwright, fej nélküli Chromium). Fejlesztői eszköz, a játék nem tölti be.
   Ugyanazt a képkockát (megállított játékhurok, rögzített idő) kétszer rajzolja ki: egyszer az új kapuval (HILL.vis && HILL.seen –
   mélyben a domb nem kapcsolja ki a sütött darabokat), egyszer a régivel (HILL.seen = () => true, azaz csak HILL.vis – a v7.20-as út),
   és összeveti a világ-vásznat (#cv). Minden kép előtt ugyanannyi képkockát rajzol (a darabok elkészülnek), és egy harmadik képet
   is készít újra az új kapuval: az 1. és 3. kép eltérése a jelenet saját zaja (pl. a teleport utáni lassú átmenet), ehhez mér.
   Elvárás: a felszín közelében (dombon, a domb a képen) a két kép azonos, mert ott a két kapu ugyanazt adja; mélyben (pl. x 955, 300 m)
   az új kapunál WCH.on = igaz (sütött darabok), a régi kapunál hamis, és a kép csak a rajzút apró különbségeiben térhet el.
   Használat:  python3 -m http.server 8000  (a repó gyökerében), majd
     node tools/perf/hillgate.js --port 8000 --out /tmp/hillgate [--dpr 1.5] [--tol 24] [--only 955_2] [--ctrl 1]
   --ctrl 1: kontrollfutás – mindkét kép a régi kapuval; az itt mért eltérés a jelenet saját zaja (pl. véletlenszerű részecskék), nem a kapué. */
'use strict';
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const A={port:8000,out:'shots',dpr:1.5,tol:24,only:'',ctrl:0};
for(let i=2;i<process.argv.length;i+=2){const k=process.argv[i].replace(/^--/,''),v=process.argv[i+1];if(k in A)A[k]=typeof A[k]==='number'?+v:v}
/* [x m, mélység m, nagyítás] – a felszínközeli dombos helyek és egy mély ellenpróba */
/* a felszínközeli ítélet tűrése: ennél kisebb, helyi eltérés a jelölők saját animációja (pl. a „?” lelet-jelölő), a különbség-térkép mutatja */
const LIM=.001;
const POS=[[955,0,1],[955,2,1],[955,25,1],[955,25,.4],[600,12,1],[-700,20,1],[-700,20,.4],[955,300,1],[0,300,1]/* viszonyítás: a bázis alatt mélyben, itt a domb sosem volt a képen */];
(async()=>{fs.mkdirSync(A.out,{recursive:true});
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const c=await b.newContext({viewport:{width:394,height:853},deviceScaleFactor:A.dpr,isMobile:true,hasTouch:true});
 await c.addInitScript(()=>{localStorage.setItem('du_intro','1');localStorage.setItem('du_lang','hu');localStorage.setItem('du_tut','1')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(`http://localhost:${A.port}/index.html`);await p.waitForTimeout(5000);
 await p.evaluate(()=>{try{INTRO.skip()}catch(e){}try{TUT.skip()}catch(e){}hideMM();tab=0;view();S.fuel=1e5;S.set.rl=0;
  if(window.FXG)FXG.wstep=()=>false;LOOK.IDLE=Infinity;window.__seen=HILL.seen});
 await p.waitForTimeout(2000);
 // a játékhurok megállítása: innentől csak a mérő hívja a drawF-et, rögzített idővel
 await p.evaluate(()=>{window.requestAnimationFrame=()=>0;/* falióra is áll: a pulzáló körök (pl. szonár) különben képről képre mások */const D0=Date.now(),P0=performance.now();Date.now=()=>D0;performance.now=()=>P0});await p.waitForTimeout(500);
 const rows=[];let bad=0;
 for(const [x,dep,z] of POS){const nm=`${x}_${dep}_z${z}`;if(A.only&&!nm.includes(A.only))continue;
  const r=await p.evaluate(({x,dep,z,tol,ctrl})=>{
   const cv=document.getElementById('cv'),TS=123456.0,BAKE_N=120,now=Date.now();
   S.tn=dep>0?[[x,0,x,dep,now],[x-30,dep,x+30,dep,now]]:[];S.x=x;S.depth=dep;S.st='idle';S.mode='';
   /* a domb viszonyítási szintje az, amivel a gép ezen a helyen a föld alá ment (különben a teleport után elavult) */HILL.e0=S.e0=HILL.E(x);
   LOOK.z=z;LOOK.px=0;LOOK.py=0;LOOK.last=Date.now();
   const run=n=>{for(let i=0;i<n;i++){try{if(window.CAM&&CAM.target)CAM.z=CAM.target(0)}catch(e){}drawF(TS)}};
   /* rögzített véletlen: mindkét kép előtt ugyanarról a magról (a felszíni részecskék, pl. a vulkán füstje, különben képről képre mások) */
   const seed=()=>{let a=0x9e3779b9;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
   /* mindkét képnél ugyanannyi képkocka (a gép animációja a képkockák számától függ); a végén ellenőrzi, hogy minden darab elkészült */
   const bake=()=>{WCH.flush();run(BAKE_N)};
   const grab=()=>{const o=document.createElement('canvas');o.width=cv.width;o.height=cv.height;o.getContext('2d').drawImage(cv,0,0);return o};
   const st=()=>({nb:WCH.nb,on:WCH.on,onC:WCH.onC,A:WCH.A.map.size,B:WCH.B.map.size,C:WCH.C?WCH.C.map.size:-1});
   /* beállás: a teleport utáni átmenet (simítások, gyorsítótárak) lecsengése, hogy az előző hely ne zavarjon */
   HILL.seen=window.__seen;run(4*BAKE_N);
   // 1) új kapu
   let ga=null;HILL.seen=function(Ys,K,lim){const v=ctrl?true:window.__seen(Ys,K,lim);ga={Ys:Math.round(Ys),K:+K.toFixed(2),e0:+(+HILL.e0).toFixed(2),seen:v};return v};
   seed();run(3);bake();const s1=st(),k1=grab();
   // 2) régi kapu (v7.20: csak HILL.vis)
   HILL.seen=()=>true;seed();run(3);bake();const s2=st(),k2=grab();HILL.seen=window.__seen;
   // 3) zaj-kontroll: újra az új kapu (az 1. és 3. kép eltérése a jelenet saját, lassan lecsengő zaja, nem a kapué)
   seed();run(3);bake();const k3=grab();
   const w=cv.width,h=cv.height,px=a=>a.getContext('2d').getImageData(0,0,w,h).data,d1=px(k1),d2=px(k2),d3=px(k3);
   let nz=0;for(let j=0;j<d1.length;j+=4){const e=Math.max(Math.abs(d1[j]-d3[j]),Math.abs(d1[j+1]-d3[j+1]),Math.abs(d1[j+2]-d3[j+2]));if(e>tol)nz++}
   const df=document.createElement('canvas');df.width=w;df.height=h;const dx=df.getContext('2d'),di=dx.createImageData(w,h),dd=di.data;let nd=0,mx=0;
   for(let j=0;j<d1.length;j+=4){const e=Math.max(Math.abs(d1[j]-d2[j]),Math.abs(d1[j+1]-d2[j+1]),Math.abs(d1[j+2]-d2[j+2]));if(e>mx)mx=e;
    const v=(d1[j]+d1[j+1]+d1[j+2])/12;if(e>tol){nd++;dd[j]=255;dd[j+1]=0;dd[j+2]=0}else{dd[j]=dd[j+1]=dd[j+2]=v}dd[j+3]=255}
   dx.putImageData(di,0,0);
   return{s1,s2,ga,px:w*h,nd,nz,mx,img1:k1.toDataURL('image/png'),img2:k2.toDataURL('image/png'),dimg:df.toDataURL('image/png')}},{x,dep,z,tol:A.tol,ctrl:A.ctrl});
  const base=path.join(A.out,nm);for(const [k,suf] of [['img1','_uj'],['img2','_regi'],['dimg','_kulonbseg']])fs.writeFileSync(base+suf+'.png',Buffer.from(r[k].split(',')[1],'base64'));
  const same=r.s1.on===r.s2.on&&r.s1.onC===r.s2.onC;const row={hely:nm,kapu_bemenet:r.ga,uj:r.s1,regi:r.s2,kapu_azonos:same,eltero:(100*r.nd/r.px).toFixed(3)+'%',zaj:(100*r.nz/r.px).toFixed(3)+'%',max:r.mx};
  /* felszín közelében: ugyanaz a kapu-döntés, és az új–régi eltérés nem nagyobb a jelenet saját zajánál (új–új) */if(dep<100){if(!same||(r.nd>r.nz&&r.nd/r.px>LIM))bad++;else if(r.nd>r.nz)row.megj='kis helyi eltérés (< 0,1%): animált jelölő, lásd a különbség-térképet'}rows.push(row);console.log(JSON.stringify(row))}
 console.log(bad?`ELTÉRÉS a felszín közelében: ${bad} hely`:'felszín közelében: minden kép azonos');
 if(errs.length)console.log('oldalhibák:',errs.slice(0,3));await b.close();process.exitCode=bad?1:0})();
