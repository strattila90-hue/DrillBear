/* A /medve/ oldal kezdőképei: amíg a 3D modell tölt, ez látszik, ezért ugyanaz a gép, ugyanonnan (alapállás, 1. szint).
   Futtatás: python3 -m http.server 8000, majd node tools/medve_start.js -> medve/img/kezdo.webp, kezdo-fekvo.webp. A modell, a páncél vagy a kamera változása után kell. */
'use strict';
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'..','medve','img'),URL=(process.env.URL||'http://localhost:8000')+'/medve/#hu';
const PIC=[['kezdo',600,755,65,119,.74],['kezdo-fekvo',1200,603,57,64,.72]];       // név, szélesség, magasság, a fejléc és az alsó felirat helye (képpont), minőség
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const[n,w,h,top,bottom,q]of PIC){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:2});await p.goto(URL);
 await p.waitForFunction(()=>window.MEDVE&&document.getElementById('cv').classList.contains('on'),null,{timeout:90000});
 const u=await p.evaluate(async([w,h,top,bottom,q])=>{const S=MEDVE;window.requestAnimationFrame=()=>0;S.auto=false;await S.LV.set(0,0);Object.assign(document.getElementById('stage').style,{position:'fixed',left:0,top:0,width:w+'px',height:h+'px'});
  Object.assign(S.want,{az:38,el:9,near:0,rpm:0,yaw:0,s:0,arm:0,door:0,xr:0});Object.assign(S.insets,{top,bottom});for(let i=0;i<200;i++)S.step(.05);S.size();S.dirty=true;S.render(0);
  const a=document.getElementById('cv'),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(a,0,0,w,h);return c.toDataURL('image/webp',q)},[w,h,top,bottom,q]);
 const f=Buffer.from(u.split(',')[1],'base64');fs.writeFileSync(path.join(OUT,n+'.webp'),f);console.log(n,w+'×'+h,(f.length/1024).toFixed(1)+' kB');await p.close()}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
