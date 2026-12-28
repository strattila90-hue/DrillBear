/* Promóvideó a valódi játékból (álló, 720×1280, 30 kép/mp). A játék óráját a felvevő lépteti, így lassú gépen is egyenletes a mozgás.
   Vágókönyv: tools/promo/board.js, zene: tools/promo/track.js, hangok: tools/promo/sfx.js. A kép 1080×1920-ban készül, a kameramozgás és a felirat utólag kerül rá.
   Használat: python3 -m http.server 8000 a repó gyökerében, majd: node tools/promovideo.js <kimenet.mp4> <hu|en> [jelenetek azonosítói vesszővel]
   BOARD=guide: a játékbemutató (fekvő, 1920×1080; vágókönyv: tools/promo/guide.js) a promó (board.js) helyett.
   SKIP=n: próba, minden n-edik kép; DIR=mappa: a kész jelenetek megmaradnak, és nem készülnek el újra. Kell hozzá: playwright, ffmpeg */
'use strict';
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{execFile}=require('child_process'),BD=require('./promo/'+(process.env.BOARD||'board')),{B,SC}=BD,sfx=require('./promo/sfx'),track=require('./promo/track');
const OUT=process.argv[2]||'promo.mp4',LANG=process.argv[3]==='hu'?'hu':'en',ONLY=process.argv[4],URL=process.env.URL||'http://localhost:8000/',FPS=30,SKIP=+process.env.SKIP||1,[W,H]=BD.SIZE||[720,1280],VP=BD.VP||{viewport:{width:405,height:720},deviceScaleFactor:8/3,isMobile:true,hasTouch:true};
const L=SC(LANG),ti=i=>LANG==='hu'?i[0]:i[1];let T0=0;for(const s of L){s.t=T0;s.len=s.n*B;T0+=s.len}const TOTAL=T0;
const clock=()=>{let T=0,id=0,q=new Map();const D0=Date.now(),RD=Date,pf=performance;pf.now=()=>T;
 window.Date=class extends RD{constructor(...a){a.length?super(...a):super(D0+T)}static now(){return D0+T}};
 window.requestAnimationFrame=f=>{q.set(++id,f);return id};window.cancelAnimationFrame=i=>q.delete(i);
 window.__step=dt=>{T+=dt;try{window.__keep&&__keep()}catch(e){}const c=q;q=new Map();for(const f of c.values())try{f(T)}catch(e){console.error(e)}
  for(const a of document.getAnimations?document.getAnimations():[]){try{a.pause();a.currentTime=(a.currentTime||0)+dt}catch(e){}}}};
// a promó zenéje (promo/track.js) és a jelenetek hangjai, a videó hosszában; WAV
async function music(file,dur){const b=await chromium.launch(),p=await b.newPage();await p.goto(URL+'privacy.html');
 const ev=[],M={END:Math.round(dur/B)};if(BD.CH)M.CH=L.filter(s=>s.kez).map(s=>Math.round(s.t/B));for(const s of L){M[s.id]=Math.round(s.t/B);for(const [k,n,d] of s.s||[])ev.push([s.t+k*B,n,d])}
 const b64=await p.evaluate(async([M,B,dur,ev,src,trk])=>{const sr=44100,c=new OfflineAudioContext(2,Math.ceil(dur*sr),sr),get=x=>{const m={exports:0};new Function('module',x)(m);return m.exports};get(trk)(c,c.destination,M,B);
  const fx=c.createGain(),F=get(src);fx.gain.value=.32;fx.connect(c.destination);for(const [t,n,d] of ev)F(c,fx,n,t,d);
  const r=await c.startRendering(),o=0,n=r.length,L=r.getChannelData(0),R=r.getChannelData(1),v=new DataView(new ArrayBuffer(44+n*4)),w=(p,s)=>{for(let i=0;i<4;i++)v.setUint8(p+i,s.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n*4,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*4,true);
  for(let i=0;i<n;i++){v.setInt16(44+i*4,Math.max(-1,Math.min(1,L[i+o]))*32767,true);v.setInt16(46+i*4,Math.max(-1,Math.min(1,R[i+o]))*32767,true)}
  const by=new Uint8Array(v.buffer);let s='';for(let i=0;i<by.length;i+=32768)s+=String.fromCharCode(...by.subarray(i,i+32768));return btoa(s)},[M,B,dur,ev,'module.exports='+sfx.toString(),'module.exports='+track.toString()]);
 fs.writeFileSync(file,Buffer.from(b64,'base64'));await b.close()}

// feliratok: átlátszó képek a játék betűivel, mindig ugyanazon a helyen, az alsó harmadban
async function captions(dir){const b=await chromium.launch(),p=await b.newPage({viewport:{width:W,height:H}});await p.goto(URL+'privacy.html');
 // a logó a zárófelirat fölött: ugyanott, ahol a főmenüben áll, átlátszó háttérrel
 const logo=path.join(dir,'logo.png');if(!fs.existsSync(logo)){const c=await b.newContext({viewport:{width:405,height:720},deviceScaleFactor:4,serviceWorkers:'block'}),q=await c.newPage();await q.addInitScript(l=>{(localStorage.setItem('du_ep','0'),localStorage.setItem('du_intro','1'));localStorage.setItem('du_lang',l);localStorage.setItem('du_tut','1')},LANG);await q.goto(URL);await q.waitForTimeout(3500);
  await q.addStyleTag({content:'html,body,#mm{background:none!important}body *{visibility:hidden!important}#mm .m3lo,#mm .m3lo *{visibility:visible!important}'});await q.waitForTimeout(400);await q.screenshot({path:path.join(dir,'logo.png'),omitBackground:true})}
 for(const s of L){if(!s.cap&&!s.end&&!s.logo)continue;const rv='<i style="position:absolute;width:10px;height:10px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe9b0,#8a5a1e);',R=['left:9px;top:9px','right:9px;top:9px','left:9px;bottom:9px','right:9px;bottom:9px'].map(q=>rv+q+'"></i>').join('');
  await p.setContent(BD.cap?BD.cap(s,LANG,URL,'data:image/png;base64,'+fs.readFileSync(logo,'base64'),R):`<base href="${URL}"><link rel="stylesheet" href="ui/tokens.css"><style>*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;overflow:hidden;font-family:var(--font-display);text-align:center}
   .c{position:absolute;left:36px;right:36px;bottom:86px;display:flex;justify-content:center}.c b{position:relative;padding:20px 44px 22px;font:700 42px/1.12 var(--font-display);color:#ffe3a6;text-shadow:0 2px 0 #000;background:linear-gradient(#2c2015f2,#140d07f7);border:3px solid #b9813a;border-radius:12px;box-shadow:0 10px 34px #000c,inset 0 1px 0 #ffd27a55}
   .l{position:absolute;inset:0;width:100%;height:100%;transform-origin:356px 165px;transform:translate(4px,${s.logo?250:75}px) scale(1.29);filter:drop-shadow(0 10px 26px #000)}.g{position:absolute;inset:0 0 auto;height:520px;background:linear-gradient(#050308 78%,#05030800)}.e{position:absolute;left:0;right:0;bottom:120px}.e p{font:700 42px/1.2 var(--font-display);color:#ffe3a6;text-shadow:0 2px 0 #000,0 0 22px #000}.e a{display:inline-block;margin-top:14px;padding:14px 38px 15px;font:700 38px/1 var(--font-body);color:#ffe3a6;background:linear-gradient(#3a2413,#1d1108);border:3px solid #b9813a;border-radius:12px;box-shadow:0 7px 24px #000c}</style>`+(s.logo?`<img class="l" src="data:image/png;base64,${fs.readFileSync(logo,'base64')}">`:s.end?`<div class="g"></div><img class="l" src="data:image/png;base64,${fs.readFileSync(logo,'base64')}"><div class="e"><p>${ti(s.end)}</p><a>drillbear.vercel.app</a></div>`:`<div class="c"><b>${R}${ti(s.cap)}</b></div>`));
  await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(250);await p.screenshot({path:path.join(dir,'cap_'+s.id+'.png'),omitBackground:true})}
 await b.close()}
const run=a=>new Promise((ok,no)=>execFile('ffmpeg',['-v','error','-y',...a],{maxBuffer:1e8},(e,_,x)=>e?no(new Error(x||e)):ok()));
(async()=>{const tmp=process.env.DIR||fs.mkdtempSync(path.join(require('os').tmpdir(),'promo-'));fs.mkdirSync(tmp,{recursive:true});
 if(process.env.WAV){await music(OUT,TOTAL);return}const Q=L.map((s,i)=>i).filter(i=>(!ONLY||ONLY.split(',').some(q=>L[i].id.startsWith(q)))&&!L[i].draw&&!fs.existsSync(path.join(tmp,L[i].id+'.mp4')));await captions(tmp);
 const one=async n=>{const s=L[n],id=s.id,b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  // a játék világa valódi idő szerint világosodik: olyan időzóna, ahol dél van
  const h=new Date().getUTCHours(),off=12-h,c=await b.newContext({...VP,...(s.dsf?{deviceScaleFactor:s.dsf}:{}),serviceWorkers:'block',timezoneId:off===0?'Etc/GMT':'Etc/GMT'+(off>0?'-':'+')+Math.abs(off)});
  await c.addInitScript(l=>{(localStorage.setItem('du_ep','0'),localStorage.setItem('du_intro','1'));localStorage.setItem('du_lang',l);localStorage.setItem('du_tut','1')},s.lang||LANG);await c.addInitScript(clock);
  const p=await c.newPage();p.on('pageerror',e=>console.log(id,'HIBA',e.message));await p.goto(URL);await p.waitForTimeout(2500);
  const st=k=>p.evaluate(k=>{for(let i=0;i<k;i++)__step(1e3/30)},k);await st(30);await p.waitForTimeout(500);await p.evaluate('REL.find=()=>false');/* a véletlenül talált relikvia ablaka eltakarná a jelenetet */if(BD.LIB)await p.evaluate(BD.LIB);await p.evaluate(s.js).catch(e=>console.log(id,'indítás',e.message.slice(0,200)));
  await p.waitForFunction(()=>window.__r!==0,null,{timeout:40000});await p.addStyleTag({content:'@layer dsbase{html:root body #toast#toast#toast{display:none!important}}'});
  for(let i=0;i<s.w*10;i++){await st(3);if(i%5===0)await p.waitForTimeout(60)}
  const dir=path.join(tmp,'s_'+id);fs.mkdirSync(dir,{recursive:true});const nx=L[n+1],N=Math.round((s.len+(nx&&nx.x||0))*FPS);let j=0;
  for(let i=0;i<N;i++){for(const[q,k]of s.mid||[])if(i===Math.round(N*q))await p.evaluate(k).catch(e=>console.log(id,k.slice(0,60),e.message.slice(0,200)));await p.evaluate(([t,k])=>{for(;k>0;k--)__step(Math.min(1,k)*1e3/30);if(window.__film)__film(t)},[i/FPS,s.f||1]);if(i%SKIP)continue;
   await p.screenshot({path:path.join(dir,String(j++).padStart(4,'0')+'.jpg'),type:'jpeg',quality:92})}
  await b.close();
  // kamera: lágyan indul és érkezik; felirat: be- és kiúszik
  const M=N-1,c0=s.cam,u=`(on*${SKIP}/${M})`,e=`(${u}*${u}*(3-2*${u}))`,k=i=>`(${c0[i]}+(${c0[i+3]-c0[i]})*${e})`,D=N/FPS,f1=.25,a=['-framerate',String(FPS/SKIP),'-i',dir+'/%04d.jpg'];let f=c0?`[0:v]scale=${W*(s.up||BD.UP||2.25)}:${H*(s.up||BD.UP||2.25)}:flags=bicubic,zoompan=z='${k(0)}':x='(iw-iw/zoom)*${k(1)}':y='(ih-ih/zoom)*${k(2)}':d=1:s=${W}x${H}:fps=${FPS/SKIP}`:`[0:v]scale=${W}:${H}`;
  if(s.logo){a.push('-loop','1','-framerate',String(FPS/SKIP),'-t',String(D),'-i',path.join(tmp,'cap_'+id+'.png'));const z='(1+1.5*pow(max(0,1-t/0.15),2)+0.05*t)';f+=`,fade=t=in:st=0:d=0.22:color=0xffc478[a];[1:v]format=rgba,scale=w='trunc(${W}*${z}/2)*2':h='trunc(${H}*${z}/2)*2':eval=frame[c];[a][c]overlay=x='(W-w)/2':y='(H-h)/2':shortest=1`}
  if(s.cap||s.end){const o=s.co;a.push('-loop','1','-framerate',String(FPS/SKIP),'-t',String(D),'-i',path.join(tmp,'cap_'+id+'.png'));f+=`[a];[1:v]format=rgba${o==='o'||o==='-'?'':`,fade=t=in:st=${s.end?s.at:0}:d=${s.end?.6:f1}:alpha=1`}${o==='i'||o==='-'||s.end?'':`,fade=t=out:st=${(D-f1-.03).toFixed(2)}:d=${f1}:alpha=1`}[c];[a][c]overlay=0:0:shortest=1`}
  a.push('-filter_complex',f+',format=yuv420p[v]','-map','[v]','-c:v','libx264','-crf','12','-preset','veryfast',path.join(tmp,id+'.mp4'));await run(a);fs.rmSync(dir,{recursive:true});console.log(id,s.t.toFixed(1)+'–'+(s.t+s.len).toFixed(1))};
 await Promise.all([0,1,2,3].map(async()=>{while(Q.length)await one(Q.shift())}));if(ONLY||SKIP>1){console.log(tmp);return}
 for(const s of L)if(s.draw&&!fs.existsSync(path.join(tmp,s.id+'.mp4')))await new Promise((ok,no)=>execFile(process.env.PY||'python3',[path.join(__dirname,'promo/draw.py'),s.draw,tmp,String(Math.round(s.len*FPS))],(e,_,x)=>e?no(new Error(x||e)):ok()));
 const a=[];for(const s of L)a.push('-i',path.join(tmp,s.id+'.mp4'));const tb=`fps=${FPS},settb=1/${FPS}`;let f=L.map((s,i)=>`[${i}:v]${tb},setpts=PTS-STARTPTS[v${i}];`).join(''),last='v0';for(let i=1;i<L.length;i++){const s=L[i];f+=(s.x?`[${last}][v${i}]xfade=transition=fade:duration=${s.x}:offset=${s.t.toFixed(3)}`:`[${last}][v${i}]concat=n=2:v=1:a=0`)+`,${tb}[x${i}];`;last='x'+i}
 const wav=path.join(tmp,'m.wav');if(!fs.existsSync(wav))await music(wav,TOTAL);a.push('-i',wav);f+=`[${last}]fade=t=in:d=0.4,fade=t=out:st=${(TOTAL-1.1).toFixed(2)}:d=1.1,format=yuv420p[v];[${L.length}:a]afade=t=in:d=0.4,afade=t=out:st=${(TOTAL-2).toFixed(2)}:d=2,alimiter=limit=0.7:attack=4:release=120:level=0,loudnorm=I=-15:TP=-2:LRA=11,alimiter=limit=0.75:attack=4:release=80:level=0[a]`;
 await run([...a,'-filter_complex',f,'-map','[v]','-map','[a]','-c:a','aac','-b:a','224k','-ar','44100','-t',TOTAL.toFixed(3),'-r',String(FPS),'-c:v','libx264','-crf','24','-preset','slow','-movflags','+faststart',OUT]);if(!process.env.DIR)fs.rmSync(tmp,{recursive:true});console.log('kész',OUT,TOTAL.toFixed(1)+' mp')})();
