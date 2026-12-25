/* Promóvideó a valódi játékból (álló, 720×1280, 30 kép/mp). A játék óráját a felvevő lépteti, így lassú gépen is egyenletes a mozgás.
   Használat: python3 -m http.server 8000 a repó gyökerében, majd: node tools/promovideo.js <kimenet.mp4> <hu|en> [jelenet sorszáma] ; kell hozzá: playwright, ffmpeg */
'use strict';
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const OUT=process.argv[2]||'promo.mp4',LANG=process.argv[3]==='hu'?'hu':'en',ONLY=process.argv[4],URL=process.env.URL||'http://localhost:8000/',FPS=30,SHORT=+process.env.SHORT||0,SKIP=+process.env.SKIP||1/* próba: csak minden n-edik kép */;
const rich=`go('idle');S.depth=0;S.x=0;S.tn=[[0,0,0,0]];S.tr=[];S.cash=48500000;S.bd={s:5,b:4,v:4,m:4};S.cg={};S.tw=null;S.dp={'Vasérc':90000,'Kavics':60000};S.dq={'Vasérc':1,'Kavics':1};`;
const dive=d=>`hideMM();tab=0;view();S.x=0;S.tn=[[0,0,0,${d}]];S.tr=[['D',${d}]];S.depth=${d};S.max=${d};S.u.h=8;S.u.t=5;S.hp=100;S.cash=48500000;S.fuel=tank();go('D')`;
const mach=`for(const k in S.u)S.u[k]=5;S.hf=5;S.set.grid=1;S.set.auto=0;S.en=1;ENG.inited=true;ENG.rpm=1;ENG.hyd=1;ENG.phase='run';S.hp=100;window.__keep=()=>{S.fuel=tank();S.hp=100;S.cg={};S.hw=0};`;
// a bevezető kisfilm pillanatai: [kezdés mp, hossz mp]
const CLIP=[[20,2],[24.6,1.7],[64.4,1.9],[68.4,2.2]];
const film=`hideMM();FSTG.load().then(()=>{if(W0.BK3)for(let i=0;i<9&&!BK3.warm();i++);const c=document.createElement('canvas');c.id='pvF';c.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:2147483000;background:#000';document.body.appendChild(c);INTRO.P=FILM;const C=${JSON.stringify(CLIP)};window.__film=t=>{let i=0;while(i<C.length-1&&t>=C[i][1]){t-=C[i][1];i++}INTRO.paint(c,C[i][0]+t)}})`.replace('W0.','window.');
const lab=`GEO.ens().lab.lv=3;GEO.ens().sz.lv=3;SMAP.st().own=1;SMAP.st().on=1;`;
// az ásványtár 24 zsebásványa a játék képeivel; sorban jelennek meg
const mins=`hideMM();(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:2147482000;background:radial-gradient(circle at 50% 45%,#3b2a18,#120c07);display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:1fr;gap:6px;padding:14px 12px 84px';
 const B=ORESDATA.ORES.map(o=>{const b=document.createElement('div');b.style.cssText='display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;font:600 12px/1.1 "IBM Plex Sans",sans-serif;color:#ffe3a6;background:#1c140cd0;border:1px solid #7a5427;border-radius:8px;opacity:0;overflow:hidden';b.innerHTML=ORB.icon(o[1],70);b.append(LNG==='hu'?o[1]:o[2]);d.append(b);return b});
 document.body.append(d);window.__film=t=>B.forEach((b,i)=>{const q=Math.max(0,Math.min(1,(t-.2-i*.09)/.25));b.style.opacity=q;b.style.transform='scale('+(.7+.3*q)+')'})})()`.replace('LNG',`'${LANG}'`);
// [indító kód, bejáratás mp, hossz mp, felirat hu, felirat en, a felirat helye (felülről), [[a jelenet hányadánál, kód]…], gyorsítás]
const SC=[
 [film,1,7.8,'','','87%'],
 [`showMM()`,1.5,2.8,'Fúrj le a Föld magjáig','Drill to the core of the Earth','87%'],
 [`hideMM();S.depth=0;S.x=0;S.tn=[[0,0,0,0]];S.tr=[];S.cg={};S.fuel=tank();tab=0;view();go('D')`,1,4,'6 371 km valós méterekben','6,371 km in real metres','41%'],
 [`hideMM();go('idle');${mach}S.tn=[[0,0,0,2934,1],[0,2934,60,2934,1]];S.tr=[['D',2934],['R',60]];S.x=60;S.depth=S.max=2934;S.ahd='R';tab=0;view();go('R')`,1.2,6.5,'Fordulj a föld alatt is','Steer and turn underground','44%',[[.02,`go('D')`],[.5,`go('L')`]],5],
 [`hideMM();go('idle');${mach}${lab}S.x=0;S.tn=[[0,0,0,2500,1]];S.tr=[['D',2500]];S.depth=S.max=2500;tab=0;view();go('D');SCI.go(1)`,2.5,6,'Szeizmográf, minták, felderítő térkép','Seismograph, samples, survey map','87%',[[.12,`LAB.take()`],[.5,`SMAP.open();document.querySelector('#sciMap .smF').style.display='none'`]]],
 [`hideMM();go('idle');${mach}${lab}S.depth=0;S.x=47;S.tn=[[0,0,0,0]];S.tr=[['R',47]];S.cash=0;tab=0;view()`,1.5,3.2,'Saját laboratórium','Your own laboratory','44%',[[.35,`go('L')`]]],
 [mins,.5,4.4,'24 valódi ásvány a föld alatt','24 real minerals to find','89%'],
 [`hideMM();${rich}BP.sub='g';tab=1;view()`,2,2.8,'Fejleszd a gépedet','Upgrade your machine','12%'],
 [`hideMM();${rich}tab=3;view()`,2,4.6,'Indítsd a vonatot, és add el a rakományt','Send the train and sell your cargo','31%',[[.3,`DEP.ship()`]]],
 [`hideMM();go('idle');${mach}delete window.__keep;S.x=0;S.tn=[[0,0,0,900]];S.tr=[['D',900]];S.depth=S.max=900;S.fuel=290;tab=0;view();go('D')`,2.5,7.5,'Vigyázz: a mag felrobbanhat','Careful: the core can explode','9%',[[.03,`DMG.explode(CDN.TX.why,NUK.info())`]]],
 [`showMM()`,1.5,3.4,'Próbáld ki ingyen · 10 nyelven','Try the free demo · 10 languages','87%']];
const clock=()=>{let T=0,id=0,q=new Map();const D0=Date.now(),RD=Date,pf=performance;pf.now=()=>T;
 window.Date=class extends RD{constructor(...a){a.length?super(...a):super(D0+T)}static now(){return D0+T}};
 window.requestAnimationFrame=f=>{q.set(++id,f);return id};window.cancelAnimationFrame=i=>q.delete(i);
 window.__step=dt=>{T+=dt;try{window.__keep&&__keep()}catch(e){}const c=q;q=new Map();for(const f of c.values())try{f(T)}catch(e){console.error(e)}
  for(const a of document.getAnimations?document.getAnimations():[]){try{a.pause();a.currentTime=(a.currentTime||0)+dt}catch(e){}}}};
// a játék saját filmzenéje (audio/filmscore.js), S0 mp-től, a videó hosszában; WAV
const S0=+process.env.MUS||35;
async function music(file,dur){const b=await chromium.launch(),p=await b.newPage();await p.addInitScript(()=>localStorage.setItem('du_intro','1'));await p.goto(URL);await p.waitForTimeout(1500);
 const b64=await p.evaluate(async([a,dur])=>{const S=FSCORE,sr=44100,k0=Math.max(0,Math.floor(a/S.CH)-2),k1=Math.min(S.parts(),Math.ceil((a+dur)/S.CH)),B=await Promise.all(Array.from({length:k1-k0},(_,i)=>S.bake(k0+i,sr,[1,0])));
  const c=new OfflineAudioContext(2,Math.ceil((a-k0*S.CH+dur)*sr),sr),u=S.bus(c,c.destination);B.forEach((x,i)=>{if(!x)return;const q=c.createBufferSource();q.buffer=x;q.connect(u.i);q.start(i*S.CH)});
  const r=await c.startRendering(),o=Math.round((a-k0*S.CH)*sr),n=r.length-o,L=r.getChannelData(0),R=r.getChannelData(1),v=new DataView(new ArrayBuffer(44+n*4)),w=(p,s)=>{for(let i=0;i<4;i++)v.setUint8(p+i,s.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n*4,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*4,true);
  for(let i=0;i<n;i++){v.setInt16(44+i*4,Math.max(-1,Math.min(1,L[i+o]))*32767,true);v.setInt16(46+i*4,Math.max(-1,Math.min(1,R[i+o]))*32767,true)}
  const by=new Uint8Array(v.buffer);let s='';for(let i=0;i<by.length;i+=32768)s+=String.fromCharCode(...by.subarray(i,i+32768));return btoa(s)},[S0,dur]);
 fs.writeFileSync(file,Buffer.from(b64,'base64'));await b.close()}
(async()=>{if(process.env.WAV){await music(OUT,+process.env.WAV);return}const tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'promo-')),parts=[];
 const Q=ONLY!=null?ONLY.split(',').map(Number):SC.map((_,i)=>i),one=async n=>{const [js,warm,len,hu,en,top,mid,fast]=SC[n];const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const h=new Date().getUTCHours(),off=12-h,c=await b.newContext({viewport:{width:405,height:720},deviceScaleFactor:16/9,isMobile:true,hasTouch:true,serviceWorkers:'block',timezoneId:off===0?'Etc/GMT':'Etc/GMT'+(off>0?'-':'+')+Math.abs(off)});
  await c.addInitScript(l=>{localStorage.setItem('du_intro','1');localStorage.setItem('du_lang',l);localStorage.setItem('du_tut','1')},LANG);await c.addInitScript(clock);
  const p=await c.newPage();p.on('pageerror',e=>console.log(n,'HIBA',e.message));await p.goto(URL);await p.waitForTimeout(2500);
  const st=k=>p.evaluate(k=>{for(let i=0;i<k;i++)__step(1e3/30)},k);await st(30);await p.waitForTimeout(500);await p.evaluate(js).catch(e=>console.log(n,'indítás',e.message.slice(0,200)));
  await p.addStyleTag({content:'@layer dsbase{html:root body #toast#toast#toast{'+(n===8?'color:transparent':'display:none')+'!important}html:root body #relCard#relCard{display:none!important}}'});
  await p.evaluate(([t,y])=>{const d=document.createElement('div');d.id='pvCap';d.style.cssText='position:fixed;left:14px;right:14px;top:'+y+';z-index:2147483647;padding:10px 12px;text-align:center;font:700 22px/1.2 "Zilla Slab",serif;color:#ffe3a6;background:rgba(16,11,6,.86);border:2px solid #b9813a;border-radius:8px;box-shadow:0 4px 18px #000a;pointer-events:none;opacity:0';d.textContent=t;document.body.appendChild(d)},[LANG==='hu'?hu:en,top]);
  for(let i=0;i<warm*10;i++){await st(3);if(i%5===0)await p.waitForTimeout(60)}
  const cap=LANG==='hu'?hu:en,dir=path.join(tmp,'s'+n);fs.mkdirSync(dir);const N=Math.round((SHORT||len)*FPS);
  for(let i=0;i<N;i++){for(const[q,c]of mid||[])if(i===Math.round(N*q))await p.evaluate(c).catch(e=>console.log(n,c.slice(0,60),e.message.slice(0,200)));await p.evaluate(([a,t,k])=>{while(k--)__step(1e3/30);if(window.__film)__film(t);document.getElementById('pvCap').style.opacity=a},[cap?Math.min(1,i/9,(N-1-i)/9):0,i/FPS,fast||1]);if(i%SKIP)continue;
   await p.screenshot({path:path.join(dir,String(i).padStart(4,'0')+'.jpg'),type:'jpeg',quality:93})}
  await b.close();parts[n]=[dir,N/FPS]};
 await Promise.all([0,1,2,3].map(async()=>{while(Q.length)await one(Q.shift())}));
 if(SKIP>1){console.log(tmp);return}const P=parts.filter(Boolean),X=.35,a=['-v','error','-y'];for(const[d]of P)a.push('-framerate',''+FPS,'-i',d+'/%04d.jpg');
 let f='',last='0:v',t=0;for(let i=1;i<P.length;i++){t+=P[i-1][1]-X;f+=`[${last}][${i}:v]xfade=transition=fade:duration=${X}:offset=${t.toFixed(3)}[x${i}];`;last='x'+i}
 f+=`[${last}]format=yuv420p[v]`;t+=P[P.length-1][1];const wav=path.join(tmp,'m.wav');await music(wav,t);a.push('-i',wav);f+=`;[${P.length}:a]afade=t=in:d=0.4,afade=t=out:st=${(t-1.6).toFixed(2)}:d=1.6,loudnorm=I=-16:TP=-1.5[a]`;a.push('-filter_complex',f,'-map','[v]','-map','[a]','-c:a','aac','-b:a','128k','-ar','44100','-shortest','-c:v','libx264','-crf','26','-preset','slow','-movflags','+faststart',OUT);execFileSync('ffmpeg',a);fs.rmSync(tmp,{recursive:true});console.log('kész',OUT)})();
