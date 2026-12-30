/* Drill Up – beépített diagnosztika (főmenü -> „Teszt és hibajelentés” -> Diagnosztika). Nem módosítja a játékállapotot; a jelentés helyben, másolható szövegként készül.
   v7.0 7b-5: a valós mobilos GPU-méréshez kibővítve:
   • eszköz és GPU (személyes adat nélkül): WEBGL_debug_renderer_info -> UNMASKED_RENDERER_WEBGL, tartalékként gl.RENDERER; az eszköz általános
     OS/böngésző/modell-azonosítója (navigator.userAgentData, vagy a userAgent tisztított, verzió-főszámra kerekített része – a nyers UA nem kerül a jelentésbe);
   • a Pixi textúramemória BECSLÉSE (nem mérés): a GPU-ra feltöltött BaseTexture-ök realWidth × realHeight × 4 bájt, mipmappel × 4/3, külön a sütött RenderTexture-ök;
   • WebGL környezetvesztés: GFX.nl (összes), GFX.gen (helyreállítás), az utolsó óta eltelt idő; a depó (GDEP) sütése, felszabadítása;
   • a rajzolómotor (PixiJS; ha nem indult, az oka), a Pixi-beillesztés mért ideje (GW, csak mérés), a minőség állapota (v7.25.2: a Nyugodt kép megszűnt);
   • képkockaidő-mérés (átlag, p95, max, akadás) négy módban: gyors (6 mp), (a) depó, (b) újranyitás a 60 mp-es felszabadítás után, (c) tartós játék.
   A mérés csak kérésre fut (saját rAF, csak aktív mérés alatt). A képkockánkénti rész (DIAG.tick) nem foglal: előre lefoglalt Float32Array gyűrűpuffer,
   a statisztika (rendezés, szöveg) csak a mérés végén készül. A jelzőn nincs animáció. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('diag');
// mérési paraméterek (ms, darab)
const C=Object.freeze({
 CAP:8192,              // a gyűrűpuffer mérete (120 Hz-en 68 mp)
 FL_DT:10000,          // v8.23: az (f) öblítő mérés képkockái (a mérés maga lassít) ennyiig számítanak
 MAX_DT:1000,           // ennél hosszabb képkocka-köz nem minta (háttérbe tett lap, alvás)
 HITCH_MS:50,           // „akadás”: ennél hosszabb képkocka
 POLL_MS:250,           // a várakozó állapot (depó látszik-e) ilyen sűrűn néz rá a DOM-ra
 DUR:Object.freeze({quick:6000,depot:20000,reopen:20000,play:60000,flush:60000,gpu:(W.GPUB&&W.GPUB.DUR>0?W.GPUB.DUR:132000)}),/* gpu: (e) GPU-bontás, 33 × 4 mp (v7.23.2: +3 kőzet-alszakasz) (js/gpub.js; v7.19 K0: +Pixi-világ, +sütött darabok) */
 DEP_SETTLE_MS:30000,   // (a): a depó ennyi ideig legyen nyitva a mérés előtt (a protokoll 2. lépése)
 PLAY_DELAY_MS:3000,    // (c): a fúrás nézet ennyi ideje látszódjon (párbeszéd és főmenü nélkül), mielőtt a rögzítés indul
 REL_S:60,              // a depó felszabadítása (GDDATA.RELEASE_S, ha nincs: ez)
 REL_SLACK_MS:10000,    // Canvas2D-ben nincs felszabadítás-jel: RELEASE_S + ennyi zárva tartás számít annak
 MIP_K:4/3,             // a mipmap-lánc többlete
 BPP:4,                 // RGBA8
 MB:1048576,
 DEP_MIN_PX:20          // a depó vászna ekkora fölött számít láthatónak
});
const MODES=Object.freeze(['quick','depot','reopen','play','gpu','flush']);const PLAYV=m=>m==='play'||m==='gpu'||m==='flush';/* v7.16: (f) öblítő bontás – mint a (c), de minden egység a saját GPU-idejével (js/fprof.js FPR.fl) *//* a fúrás nézetben futó mérések */
const L=(hu,en,lang)=>{let l=lang;if(!l)try{l=W.I18N&&I18N.lang!=='hu'?'en':'hu'}catch(e){l='hu'}return l==='en'?en:hu};
const pnow=()=>{const p=W.performance;return p&&p.now?p.now():Date.now()};
const r1=v=>Math.round(v*10)/10;
const cut=(s,n)=>String(s==null?'':s).replace(/[^\x20-\x7e\u00a0-\u024f]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
// előre lefoglalt pufferek (a mérés közben semmi új nem készül)
const RING=new Float32Array(C.CAP),SORT=new Float32Array(C.CAP),K0=new Float64Array(6);
// M: a futó mérés állapota (számok és logikai értékek; a mód neve a MODES egy eleme)
const M={on:false,sum:0,ph:0,/* 0 várakozás, 1 rögzítés */mode:'',cb:null,raf:0,lt:0,t0:0,ta:0,n:0,hk:0,pf:0,vs:0,cl:0,rel:false,r0:0,pk:0,pv:false,vf:0,dur:0,lost0:0,act0:''};
const DIAG={busy:false,last:null,done:null,res:{},hint:null,gpuInfo:null,C,RING,M,
 // ---- eszköz (személyes adat nélkül) ----
 dev(){const n=W.navigator||{},ua=String(n.userAgent||''),o={os:'?',br:'?',model:'',mobile:null,wv:/;\s*wv\)/.test(ua)};
  let m=ua.match(/Android\s([\d]+)/);if(m)o.os='Android '+m[1];else if((m=ua.match(/(?:iPhone|iPad|iPod).*?OS\s(\d+)/)))o.os='iOS '+m[1];
  else if(/Windows/.test(ua))o.os='Windows';else if(/CrOS/.test(ua))o.os='ChromeOS';else if(/Mac OS X/.test(ua))o.os='macOS';else if(/Linux/.test(ua))o.os='Linux';
  if((m=ua.match(/SamsungBrowser\/(\d+)/)))o.br='Samsung Internet '+m[1];else if((m=ua.match(/Edg\w*\/(\d+)/)))o.br='Edge '+m[1];else if((m=ua.match(/Firefox\/(\d+)/)))o.br='Firefox '+m[1];
  else if((m=ua.match(/Chrome\/(\d+)/)))o.br='Chrome '+m[1];else if((m=ua.match(/Version\/(\d+).*Safari/)))o.br='Safari '+m[1];
  // Android-modell a UA-ból (csökkentett UA-ban „K” – az nem modell); egyedi azonosító (sorozatszám, build-szám) nem kerül bele
  if((m=ua.match(/Android\s[\d.]+;\s*([^;)]+?)(?:\s+Build\/[^;)]*)?\s*[;)]/))&&m[1]&&m[1]!=='K'&&!/^[a-z]{2}[-_][a-z]{2}$/i.test(m[1]))o.model=cut(m[1],40);
  const ud=n.userAgentData;if(ud){if(typeof ud.mobile==='boolean')o.mobile=ud.mobile;if(ud.platform&&o.os==='?')o.os=cut(ud.platform,20)}
  const h=DIAG.hint;if(h){if(h.model)o.model=cut(h.model,40);if(h.pv&&/^Android$|^$/.test(o.os.replace(/\s\d+$/,'')))o.os=(o.os.replace(/\s\d+$/,'')||'Android')+' '+cut(h.pv,8).split('.')[0]}
  if(o.mobile===null)o.mobile=/Mobi|Android|iPhone|iPad/.test(ua);return o},
 // magas entrópiájú értékek (csak modell és platformverzió) – aszinkron, a jelentés megnyitásakor egyszer
 askHint(){const ud=W.navigator&&W.navigator.userAgentData;if(DIAG.hint||!ud||typeof ud.getHighEntropyValues!=='function')return;
  try{ud.getHighEntropyValues(['model','platformVersion']).then(v=>{DIAG.hint={model:v&&v.model||'',pv:v&&v.platformVersion||''}},()=>{})}catch(e){}},
 // ---- GPU-név: a futó Pixi-környezetből; ha nincs, próbavászonból (azonnal elengedve – futó Pixi mellett nem nyitunk újat, mert mobilon az elvesztheti a környezetét) ----
 gpu(){if(DIAG.gpuInfo&&DIAG.gpuInfo.src!=='none')return DIAG.gpuInfo;const G=W.GFX;let gl=G&&G.app&&G.app.renderer&&G.app.renderer.gl||null,tmp=false;
  if(!gl&&!(G&&G.app)){const d=W.document;try{if(d&&d.createElement){const c=d.createElement('canvas');gl=c.getContext('webgl2')||c.getContext('webgl');tmp=!!gl}}catch(e){gl=null}}
  const o={gpu:'',vendor:'',src:'none',v2:false};
  if(gl){try{o.v2=typeof W.WebGL2RenderingContext!=='undefined'&&gl instanceof W.WebGL2RenderingContext}catch(e){}
   try{const x=gl.getExtension&&gl.getExtension('WEBGL_debug_renderer_info');if(x){o.gpu=cut(gl.getParameter(x.UNMASKED_RENDERER_WEBGL),80);o.vendor=cut(gl.getParameter(x.UNMASKED_VENDOR_WEBGL),40);if(o.gpu)o.src='unmasked'}}catch(e){}
   if(!o.gpu){try{o.gpu=cut(gl.getParameter(gl.RENDERER),80);o.vendor=cut(gl.getParameter(gl.VENDOR),40);if(o.gpu)o.src='renderer'}catch(e){}}
   if(tmp){try{const x=gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()}catch(e){}}}
  DIAG.gpuInfo=o;return o},
 // ---- becsült textúramemória (BECSLÉS: a GPU-meghajtó tényleges foglalása eltérhet) ----
 tex(){const G=W.GFX,P=W.PIXI,o={ok:false,src:'',img:0,nImg:0,rt:0,nRt:0,mip:0,named:[]};if(!G||!G.app||!G.app.renderer||!P)return o;
  const R=G.app.renderer,TS=R.texture,uid=R.CONTEXT_UID,seen=new Set();let list=TS&&TS.managedTextures;o.src='gpu';
  const MM=P.MIPMAP_MODES||{};
  const add=bt=>{if(!bt||seen.has(bt)||bt.destroyed)return;seen.add(bt);const w=+bt.realWidth||0,h=+bt.realHeight||0;if(!(w>0&&h>0))return;
   const gt=bt._glTextures&&uid!==undefined?bt._glTextures[uid]:null;const mip=gt?!!gt.mipmap:(bt.mipmap===MM.ON||(bt.mipmap===MM.POW2&&!!bt.isPowerOfTwo));
   let b=w*h*C.BPP;if(mip){b*=C.MIP_K;o.mip++}if(bt.framebuffer){o.rt+=b;o.nRt++}else{o.img+=b;o.nImg++}};
  if(!list||typeof list.length!=='number'){o.src='cache';list=[];const c=P.utils&&P.utils.BaseTextureCache;if(c)for(const k in c)list.push(c[k])}
  for(let i=0;i<list.length;i++)add(list[i]);
  // a cache-ben nem szereplő, de ismert sütések (tartalék forrásnál)
  const named=[];const nm=(k,rt)=>{if(!rt||!rt.baseTexture)return;const bt=rt.baseTexture,w=+bt.realWidth||0,h=+bt.realHeight||0;named.push({k,w,h,mb:w*h*C.BPP/C.MB});if(o.src==='cache')add(bt)};
  if(W.GDEP)nm('depot',GDEP.rt);if(W.GBASE&&GBASE.B)for(const k in GBASE.B)nm(k,GBASE.B[k].rt);
  o.named=named;o.img/=C.MB;o.rt/=C.MB;o.ok=true;return o},
 // ---- WebGL-környezet ----
 glst(){const G=W.GFX;if(!G)return{lost:0,gen:0,ago:-1,state:'off'};return{lost:G.nl|0,gen:G.gen|0,ago:G.lostAt>0?pnow()-G.lostAt:-1,state:G.state}},
 // ---- depó ----
 dep(){const D=W.GDEP;if(!D)return null;const s=D.st||{};const rt=D.rt?'active':(s.rel>0&&!D.built?'released':'none');
  const bt=D.rt&&D.rt.baseTexture;return{rt,w:bt?+bt.realWidth||0:0,h:bt?+bt.realHeight||0:0,bms:+D.bms||0,ago:D.bat>0?Date.now()-D.bat:-1,bake:s.bake|0,rel:s.rel|0,hold:s.hold|0,fb:s.fb|0,frame:s.frame|0,real:D.real|0,nk:W.GDDATA&&GDDATA.FILES?Object.keys(GDDATA.FILES).length:0,bad:D.bad||''}},
 // v8.34: az új Depó (render/depot2) él-e; a GDEP számai csak a régi, tartalék nézetről szólnak
 d2(){try{return!!(W.DLF&&DLF.on&&DLF.on())}catch(e){return false}},
 // ---- motor, hiszterézis, minőség ----
 eng(){const G=W.GFX,GW=W.GW,GD=W.GWDATA||{};const o={want:G?G.want:'pixi',active:G?G.active:'none',state:G?G.state:'off',reason:G?G.reason:'',present:G?G.present:'',
  slow:GW?{avg:+GW.bl||0,lim:+GW.slowMs||0,warm:GW.sw|0,n:GW.bn|0}:null,/* v7.14: csak mérés – lassúság miatt nincs motorváltás */
  q:W.Gov?Gov.q:'?',mode:W.Gov?Gov.mode:'?',
  half:!!(W.MOB&&MOB.half&&MOB.half()),lr:W.Gov?Gov.lr|0:0,c60:W.Gov?Gov.c60|0:0,rs:W.Gov?Gov.rs|0:0,
  /* v7.19 K0: a képfrissítés valós beállítása (Auto / 60 / 30 / kijelző saját) és a mért kijelző-frekvencia; a felbontás legkisebb lépcsője */
  fs:(()=>{try{const f=S.set&&S.set.fps;return f==null?'a':+f}catch(e){return'a'}})(),cap:W.MOB&&MOB.fps?MOB.fps():60,hz:W.DLOG&&DLOG.P?+DLOG.P.hz||0:0,rm:W.Gov&&Gov.rsMin?Gov.rsMin():0};return o},
 caps(){const n=W.navigator||{},o={};
  o.dpr=W.devicePixelRatio||1;o.scr=(W.innerWidth||0)+'×'+(W.innerHeight||0);o.mem=n.deviceMemory||'?';o.cores=n.hardwareConcurrency||'?';
  o.standalone=!!(W.NAT&&NAT.app);o.vibrate=!!n.vibrate;o.wake=!!(n.wakeLock);o.sw=!!(n.serviceWorker&&n.serviceWorker.controller);o.apk=!!W.Capacitor;o.audio=!!(W.AudioContext||W.webkitAudioContext);
  o.q=W.Gov?Gov.q:'?';o.mode=W.Gov?Gov.mode:'?';o.persisted=(W.NAT&&NAT.persisted)===true;return o},
 // ---- a depó látszik-e (a #dpc vászon mérete; teszt felülírhatja) ----
 dvis(){const d=W.document;if(!d||!d.getElementById)return false;const e=d.getElementById('dpc')||d.getElementById('dp2');return!!e&&e.isConnected!==false&&(e.clientWidth|0)>=C.DEP_MIN_PX&&(e.clientHeight|0)>=C.DEP_MIN_PX},
 // ---- a fúrás nézet (világ) látszik-e: #v.dr, a #cv vászon, és nincs fölötte főmenü vagy párbeszéd (teszt felülírhatja) ----
 wvis(){const d=W.document;if(!d||!d.getElementById)return false;const v=d.getElementById('v'),c=d.getElementById('cv'),mm=d.getElementById('mm'),dl=d.getElementById('natDlg');
  return!!v&&/(^|\s)dr(\s|$)/.test(v.className||'')&&!!c&&(c.clientWidth|0)>=C.DEP_MIN_PX&&(c.clientHeight|0)>=C.DEP_MIN_PX&&!(mm&&(mm.clientHeight|0)>0)&&!dl},
 vis(){return PLAYV(M.mode)?DIAG.wvis():DIAG.dvis()},
 // ---- mérés ----
 arm(mode,cb){if(M.on||MODES.indexOf(mode)<0||typeof W.requestAnimationFrame!=='function')return false;
  M.on=true;DIAG.busy=true;DIAG.done=null;M.sum=0;M.mode=mode;M.cb=cb||null;M.ph=0;M.lt=0;M.t0=0;M.ta=0;M.n=0;M.hk=0;M.pf=0;M.vs=0;M.cl=0;M.rel=false;M.pk=0;M.pv=false;M.vf=0;M.dur=C.DUR[mode];
  const D=W.GDEP;M.r0=D&&D.st?D.st.rel|0:0;if(mode==='reopen'&&D&&D.st&&D.st.rel>0&&!D.rt)M.rel=true;// már felszabadult
  M.raf=W.requestAnimationFrame(DIAG.tick);DIAG.badge();return true},
 cancel(){if(!M.on)return;M.on=false;if(W.DLOG&&DLOG.diag)try{DLOG.diag('x',M.mode)}catch(e){}if(W.FPR)try{FPR.stop();FPR.fl=false;FPR.fx=null}catch(e){}if(W.GPUB)GPUB.stop();DIAG.done=null;DIAG.busy=false;if(M.raf&&typeof W.cancelAnimationFrame==='function')W.cancelAnimationFrame(M.raf);M.raf=0;DIAG.badge()},
 // a rögzítés kezdete: a számlálók pillanatképe (előre lefoglalt K0)
 begin(ts){const D=W.GDEP,s=D&&D.st;M.ph=1;M.t0=ts;M.lt=0;M.n=0;M.hk=0;M.pf=0;M.vf=0;
  K0[0]=s?s.bake:0;K0[1]=s?s.hold:0;K0[2]=s?s.fb:0;K0[3]=s?s.rel:0;K0[4]=s?s.frame:0;K0[5]=W.GFX?GFX.nl:0;
  if((M.mode==='play'||M.mode==='flush')&&W.FPR)try{FPR.fl=M.mode==='flush';FPR.start()}catch(e){}if(M.mode==='gpu'&&W.GPUB)GPUB.start();if(W.DLOG&&DLOG.diag)try{DLOG.diag('b',M.mode)}catch(e){}/* v7.05: alrendszer-profil, zuhanás / egyéb bontásban (js/fprof.js) */},
 // KÉPKOCKÁNKÉNT (csak aktív mérés alatt): nincs foglalás – számok, a gyűrűpuffer és a DIAG.tick maga a visszahívás
 tick(ts){M.raf=0;if(!M.on)return;if(!(ts>=0))ts=pnow();
  if(M.ph===0){if(M.ta===0)M.ta=ts;
   if(M.mode==='quick')DIAG.begin(ts);
   else{if(ts-M.pk>=C.POLL_MS){M.pk=ts;M.pv=DIAG.vis()}const v=M.pv;
    if(PLAYV(M.mode)){if(v){if(M.vs===0)M.vs=ts;if(ts-M.vs>=C.PLAY_DELAY_MS)DIAG.begin(ts)}else M.vs=0}
    else if(M.mode==='depot'){if(v){if(M.vs===0)M.vs=ts;if(ts-M.vs>=C.DEP_SETTLE_MS)DIAG.begin(ts)}else M.vs=0}
    else{const D=W.GDEP;if(!v){if(M.cl===0)M.cl=ts;if((D&&D.st&&D.st.rel>M.r0)||ts-M.cl>=DIAG.relMs()+C.REL_SLACK_MS)M.rel=true}
     else{M.cl=0;if(M.rel)DIAG.begin(ts)}}}}
  else{if(M.lt>0){const dt=ts-M.lt;if(dt>0&&dt<(M.mode==='flush'?C.FL_DT:C.MAX_DT)){RING[M.n%C.CAP]=dt;M.n++;M.sum+=dt;if(dt>C.HITCH_MS)M.hk++}}M.lt=ts;
   const D=W.GDEP;if(D&&D.drew)M.pf++;if(M.mode!=='quick'){if(ts-M.pk>=C.POLL_MS){M.pk=ts;M.pv=DIAG.vis()}if(M.pv)M.vf++}
   if(M.mode==='gpu'&&W.GPUB)GPUB.at(ts-M.t0);if(ts-M.t0>=M.dur){DIAG.finish(ts);return}}
  M.raf=W.requestAnimationFrame(DIAG.tick)},
 relMs(){const g=W.GDDATA;return(g&&g.RELEASE_S>0?g.RELEASE_S:C.REL_S)*1e3},
 // a mérés vége (nem képkockánkénti): rendezés, statisztika, eredmény
 finish(ts){const n=Math.min(M.n,C.CAP),D=W.GDEP,s=D&&D.st;M.on=false;DIAG.busy=false;let sum=0,prof=null;if((M.mode==='play'||M.mode==='flush')&&W.FPR)try{prof=FPR.stop()}catch(e){prof=null}if(W.FPR){FPR.fl=false;FPR.fx=null}const gpub=M.mode==='gpu'&&W.GPUB?GPUB.stop():null;
  for(let i=0;i<n;i++){SORT[i]=RING[i];sum+=RING[i]}const v=SORT.subarray(0,n);v.sort();
  const avg=n?sum/n:0,p95=n?v[Math.min(n-1,Math.floor(n*.95))]:0,mx=n?v[n-1]:0;
  const r={mode:M.mode,frames:n,fps:avg>0?r1(1000/avg):0,avgMs:r1(avg),p95Ms:r1(p95),maxMs:Math.round(mx),hitch:M.hk,durS:Math.round((ts-M.t0)/1e3),
   pixiDep:n?Math.round(M.pf/(n+1)*100):0,inView:M.mode==='quick'?-1:n?Math.min(100,Math.round(M.vf/(n+1)*100)):0,dBake:s?s.bake-K0[0]:0,dHold:s?s.hold-K0[1]:0,dFb:s?s.fb-K0[2]:0,dRel:s?s.rel-K0[3]:0,dLost:(W.GFX?GFX.nl:0)-K0[5],
   eng:W.GFX?GFX.active:'none',reason:W.GFX?GFX.reason:'',q:W.Gov?Gov.q:'?',prof,gpub,tg:DIAG.target(),dp2:DIAG.d2(),at:Date.now()};
  if(W.DLOG&&DLOG.diag)try{DLOG.diag('e',M.mode,r.fps,r.frames)}catch(e){}DIAG.res[M.mode]=r;if(M.mode!=='quick')DIAG.done={mode:M.mode};DIAG.badge();const cb=M.cb;M.cb=null;if(cb)try{cb(r)}catch(e){}return r},
 // régi felület: 6 mp-es gyors mérés, majd a teljes jelentés-objektum
 run(cb){return DIAG.arm('quick',q=>{const r=DIAG.report();DIAG.last=r;cb&&cb(r)})},
 // v8.34: tg = a beállított cél (fps); 60 fölötti célnál csak a cél közelében „Kiváló”
 target(){try{const f=W.MOB?MOB.fps():60;return f>0?f:W.DLOG&&DLOG.P&&+DLOG.P.hz>=60?+DLOG.P.hz:60}catch(e){return 60}},
 verdict(fps,lang,tg){if(tg>66&&fps>=55)return fps>=tg*.92?L('Kiváló – eléri a beállított '+Math.round(tg)+' fps-t','Excellent – reaches the set '+Math.round(tg)+' fps',lang):L('Jó, de a beállított '+Math.round(tg)+' fps-t nem éri el – melegedés ellen állítsd a Képfrissítést 60-ra','Good, but below the set '+Math.round(tg)+' fps – set Frame rate to 60 to reduce heating',lang);return fps>=55?L('Kiváló – sima 60 fps','Excellent – smooth 60 fps',lang):fps>=40?L('Jó','Good',lang):fps>=28?L('Elfogadható – érdemes a Grafikát Alacsonyra állítani','Acceptable – consider setting Graphics to Low',lang):L('Lassú – állítsd a Grafikát Alacsonyra','Slow – set Graphics to Low',lang)},
 // a teljes jelentés adatai (kérésre)
 report(){DIAG.askHint();const q=DIAG.res.quick;const r=Object.assign(DIAG.caps(),{dev:DIAG.dev(),gpu:DIAG.gpu(),tex:DIAG.tex(),gl:DIAG.glst(),dep:DIAG.dep(),d2:DIAG.d2(),eng:DIAG.eng(),res:DIAG.res,
  ver:typeof W.VER!=='undefined'?W.VER:(typeof VER!=='undefined'?VER:'?'),depth:typeof S!=='undefined'&&S?Math.round(S.depth)||0:0,
  save:(()=>{try{return Math.round((W.localStorage.getItem('drillup1')||'').length/1024)}catch(e){return -1}})()});
  if(q){r.frames=q.frames;r.fps=q.fps;r.avgMs=q.avgMs;r.p95Ms=q.p95Ms;r.maxMs=q.maxMs;r.qStart=q.q}return r},
 ago(ms,lang){if(!(ms>=0))return L('még nem volt','none yet',lang);const s=Math.round(ms/1e3);if(s<60)return s+L(' mp ezelőtt',' s ago',lang);const m=Math.floor(s/60);
  return m<60?m+L(' p ',' min ',lang)+(s%60)+L(' mp ezelőtt',' s ago',lang):Math.floor(m/60)+L(' ó ',' h ',lang)+(m%60)+L(' p ezelőtt',' min ago',lang)},
 mname(k,lang){return k==='flush'?L('(f) Öblítő bontás (felszín, depó)','(f) Flushed breakdown (surface, depot)',lang):k==='depot'?L('(a) Depó megnyitva','(a) Depot open',lang):k==='reopen'?L('(b) Újranyitás a 60 mp-es felszabadítás után','(b) Reopen after the 60 s release',lang):k==='play'?L('(c) Tartós játék','(c) Sustained play',lang):k==='gpu'?L('(e) GPU-bontás','(e) GPU breakdown',lang):L('Gyors mérés (6 mp, a beállítások képernyőjén – nem játék közben)','Quick measurement (6 s, on the settings screen – not during play)',lang)},
 mline(k,q,lang){const nm=DIAG.mname(k,lang);if(!q)return nm+': '+L('nincs mérés','not measured',lang);
  return nm+': '+q.fps+' fps · '+L('átlag','avg',lang)+' '+q.avgMs+' ms · p95 '+q.p95Ms+' ms · max '+q.maxMs+' ms · '+L('akadás','hitches',lang)+' (>'+C.HITCH_MS+' ms): '+q.hitch+' · '+q.frames+L(' képkocka / ',' frames / ',lang)+q.durS+' s'
   +((k==='depot'||k==='reopen')&&!q.dp2?' · '+L('Pixi-depó képkocka','Pixi depot frames',lang)+': '+q.pixiDep+'% · '+L('sütés','bakes',lang)+' +'+q.dBake+' · '+L('tartott kép','held frames',lang)+' +'+q.dHold+' · '+L('C2D-visszaesés','C2D fallback',lang)+' +'+q.dFb:'')
   +(q.inView>=0?' · '+L('a mért nézet látszott','measured view visible',lang)+': '+q.inView+'%':'')+(q.dLost>0?' · '+L('környezetvesztés','context losses',lang)+' +'+q.dLost:'')+' · '+(q.dp2&&(k==='depot'||k==='reopen')?'Canvas2D':q.eng==='pixi'?'Pixi WebGL':'Canvas2D')},
 text(r,lang){r=r||DIAG.last;if(!r)return'';const T=(hu,en)=>L(hu,en,lang),yn=v=>v?T('igen','yes'):T('nem','no'),out=[];
  out.push('DrillBear™ v'+r.ver+' '+T('diagnosztika','diagnostics'));
  if(r.fps!=null)out.push('FPS: '+r.fps+' ('+T('átlag','avg')+' '+r.avgMs+' ms, 95%: '+r.p95Ms+' ms, max '+r.maxMs+' ms, '+r.frames+' '+T('képkocka','frames')+')');
  const d=r.dev,g=r.gpu;
  out.push('— '+T('Eszköz','Device')+' —');
  if(d)out.push(T('Eszköz','Device')+': '+d.os+' · '+d.br+(d.model?' · '+T('modell','model')+': '+d.model:'')+' · '+(d.mobile?T('mobil','mobile'):T('asztali','desktop'))+(d.wv?' · WebView':''));
  if(g)out.push('GPU: '+(g.gpu||T('ismeretlen','unknown'))+(g.vendor?' ('+g.vendor+')':'')+' · '+T('forrás','source')+': '+(g.src==='unmasked'?'WEBGL_debug_renderer_info':g.src==='renderer'?T('gl.RENDERER (a böngésző elrejti a pontos nevet)','gl.RENDERER (the browser masks the exact name)'):T('nincs WebGL','no WebGL'))+(g.v2?' · WebGL2':''));
  out.push(T('Minőség','Quality')+': '+(r.qStart!=null?r.qStart:r.q)+' ('+T('mód','mode')+': '+r.mode+') · DPR '+r.dpr+' · '+T('kijelző','screen')+' '+r.scr+' · '+r.cores+T(' mag, ',' cores, ')+r.mem+' GB');
  out.push(T('Telepített app','Installed app')+': '+yn(r.standalone)+' · offline: '+(r.apk?T('az APK-ba csomagolva (SW nélkül)','bundled in the APK (no SW)'):'SW '+yn(r.sw))+' · '+T('rezgés','vibration')+': '+yn(r.vibrate)+' · '+T('képernyő-ébrentartás','wake lock')+': '+yn(r.wake)+' · '+T('hang','audio')+': '+yn(r.audio)+' · '+T('védett tároló','persistent storage')+': '+yn(r.persisted));
  const e=r.eng;if(e){out.push('— '+T('Rajzolómotor','Renderer')+' —');
   const act=e.active==='pixi'?'Pixi WebGL ('+e.present+')':e.state==='fail'?T('PixiJS nem indult – ok: ','PixiJS did not start – reason: ')+(e.reason||'?'):'PixiJS ('+T('állapot','state')+': '+e.state+')';
   out.push(T('Aktív','Active')+': '+act);
   if(e.slow)out.push(T('Pixi-beillesztés (csak mérés, nincs motorváltás)','Pixi compositing (measurement only, no engine switch)')+': '+T('átlag','avg')+' '+r1(e.slow.avg)+' ms / '+T('figyelmeztető határ','warning level')+' '+e.slow.lim+' ms · '+T('bemelegedés','warm-up')+' '+e.slow.warm+' · '+T('minták','samples')+' '+e.slow.n);
   const hz=e.hz>0?' ('+e.hz+' Hz)':'';/* v7.19 K0: eddig Auto módban is „60 fps” állt, pedig az Auto a kijelző saját frekvenciáján rajzol */
   out.push(T('Képfrissítés','Frame rate')+': '+(e.half?T('Auto – 30 fps-es tartalék aktív','Auto – 30 fps fallback active'):e.fs==='a'||e.fs==null?(e.cap>0?T('Auto – '+e.cap+' fps-es korlát','Auto – '+e.cap+' fps cap'):T('Auto – a kijelző saját frekvenciáján','Auto – at the display rate')+hz):e.fs===0?T('kijelző saját','display native')+hz:e.fs===30?T('rögzített 30 fps','fixed 30 fps'):T('rögzített 60 fps','fixed 60 fps'))+' · '+T('felbontás-lépcső','resolution step')+' '+e.rs+(e.rm>0?' ('+T('legkisebb','lowest')+' '+e.rm+': '+T('natív tiltva, legfeljebb 2×','native blocked, at most 2×')+')':'')+' · 30 fps '+T('szint','level')+' '+e.lr+' · '+'60 fps '+T('fokozat','step')+' '+(e.c60|0));}
  const gl=r.gl;if(gl)out.push(T('WebGL környezetvesztés','WebGL context loss')+': '+gl.lost+' · '+T('helyreállítás','restored')+': '+gl.gen+' · '+T('utolsó','last')+': '+DIAG.ago(gl.ago,lang));
  const x=r.tex;out.push('— '+T('Pixi textúramemória (BECSLÉS, nem mért érték)','Pixi texture memory (ESTIMATED, not measured)')+' —');
  if(!x||!x.ok)out.push(T('nincs futó Pixi-renderer','no running Pixi renderer'));
  else{out.push(T('Becsült összesen','Estimated total')+' ≈ '+r1(x.img+x.rt)+' MB · '+T('képek','images')+': '+r1(x.img)+' MB ('+x.nImg+T(' db',' pcs')+') · '+T('sütött RenderTexture','baked RenderTexture')+': '+r1(x.rt)+' MB ('+x.nRt+T(' db',' pcs')+') · mipmap: '+x.mip+' · '+T('forrás','source')+': '+(x.src==='gpu'?T('GPU-ra feltöltött textúrák','textures uploaded to the GPU'):T('textúra-gyorsítótár','texture cache')));
   out.push(T('Képlet','Formula')+': realWidth × realHeight × 4 B'+T(', mipmappel × 1,333',', × 1.333 with mipmaps'));
   if(x.named.length)out.push(T('Sütések','Bakes')+': '+x.named.map(q=>q.k+' '+q.w+'×'+q.h+' ≈ '+r1(q.mb)+' MB').join(' · '))}
  if(r.d2){const c=typeof document!=='undefined'&&document.getElementById?document.getElementById('dp2'):null;out.push('— '+T('Depó 2.0','Depot 2.0')+' —');out.push(T('Rajz','Drawing')+': Canvas2D'+(c&&c.width>1?' · '+c.width+'×'+c.height:'')+' · '+T('a régi Depó (GDEP) nincs használatban; sebessége lent, az (a) mérésnél','the old depot (GDEP) is not in use; speed is listed below at (a)'))}
  const p=r.d2?null:r.dep;if(p){out.push('— '+T('Depó (GDEP)','Depot (GDEP)')+' —');
   out.push(T('Sütött RenderTexture','Baked RenderTexture')+': '+(p.rt==='active'?T('aktív','active')+' ('+p.w+'×'+p.h+')':p.rt==='released'?T('felszabadítva (60 mp-cel a bezárás után)','released (60 s after closing)'):T('még nem készült','not baked yet'))+' · '+T('képek','images')+': '+p.real+'/'+p.nk);
   out.push(T('Utolsó sütés','Last bake')+': '+(p.ago>=0?r1(p.bms)+' ms, '+DIAG.ago(p.ago,lang):T('még nem volt','none yet'))+' · '+T('sütések','bakes')+': '+p.bake+' · '+T('újrasütések','re-bakes')+': '+Math.max(0,p.bake-1)+' · '+T('felszabadítások','releases')+': '+p.rel+' · '+T('tartott képkockák','held frames')+': '+p.hold+' · '+T('C2D-visszaesés','C2D fallback')+': '+p.fb+(p.bad?' · '+T('hiba','error')+': '+p.bad:''))}
  if(W.LK&&LK.dtext)try{LK.dtext(out,T)}catch(e){}/* v7.26: lemezkar */
  out.push('— '+T('Képkockaidő-mérések','Frame-time measurements')+' —');
  for(const k of['depot','reopen','play','gpu','flush','quick'])out.push(DIAG.mline(k,r.res&&r.res[k],lang));
  const pf=r.res&&r.res.play&&r.res.play.prof;if(pf&&W.FPR){out.push('— '+T('(c) bontás: zuhanás / egyéb (JS saját idő, ms / képkocka)','(c) breakdown: falling / other (JS self time, ms / frame)')+' —');const pl=FPR.lines(pf,T);for(let i=0;i<pl.length;i++)out.push(pl[i])}
  {const pq=r.res&&r.res.flush&&r.res.flush.prof;if(pq&&W.FPR){out.push('— '+T('(f) öblítő bontás: egységenként a rajzmunka kivárásával (ms; képkockánként egy egység)','(f) flushed breakdown: per unit, waiting for its drawing work (ms; one unit per frame)')+' —');const pl=FPR.lines(pq,T);for(let i=0;i<pl.length;i++)out.push(pl[i])}}
  const gb=r.res&&r.res.gpu&&r.res.gpu.gpub;if(gb&&W.GPUB){out.push('— '+T('(e) GPU-bontás: rajzelemek kikapcsolva, két alapszakasz között, 4 mp-enként (játék-képkocka, ms)','(e) GPU breakdown: drawing elements switched off between two baseline stages, 4 s each (game frame, ms)')+' —');const gl=GPUB.lines(gb,lang);for(let i=0;i<gl.length;i++)out.push(gl[i])}
  out.push(T('Mélység','Depth')+': '+r.depth+' m · '+T('mentés','save')+': '+r.save+' kB');
  const f=r.res&&r.res.play;if(f)out.push(T('Értékelés ((c) alapján)','Verdict (based on (c))')+': '+DIAG.verdict(f.fps,lang,f.tg));else if(r.res&&r.res.quick)out.push(T('Értékelés: a (c) tartós játék mérése után (a gyors mérés nem játék közben fut)','Verdict: after the (c) sustained-play measurement (the quick measurement does not run during play)'));else if(r.verdict)out.push(T('Értékelés','Verdict')+': '+r.verdict);
  return out.join('\n')},
 // ---- felület ----
 // ---- játék közbeni mérőablak (v7.05+): a mérés alatt élő számokkal, elrejthető; a mérés végén Másolás / Teljes jelentés / Bezár ----
 // Másodpercenként frissül (nem képkockánként). Elrejtve csak egy kis sáv marad (a választás eszköz-szintű: localStorage du_diagmin).
 // Nincs animáció.
 min:null,
 isMin(){if(DIAG.min===null){try{DIAG.min=W.localStorage&&W.localStorage.getItem('du_diagmin')==='1'}catch(e){DIAG.min=false}}return!!DIAG.min},
 setMin(v){DIAG.min=!!v;try{W.localStorage&&W.localStorage.setItem('du_diagmin',v?'1':'0')}catch(e){}DIAG.badge()},
 // a mérőablak szövegei (tesztelhető, DOM nélkül): {head, lines[], done}
 panel(lang){const t=pnow(),nm=DIAG.mname(M.on?M.mode:(DIAG.done&&DIAG.done.mode)||'play',lang),o={head:'',lines:[],done:false};
  if(!M.on&&DIAG.done){const q=DIAG.res[DIAG.done.mode];o.done=true;o.head='{i:check} '+nm+' – '+L('kész','done',lang);
   if(q){o.lines.push(q.fps+' fps · '+L('átlag','avg',lang)+' '+q.avgMs+' ms · p95 '+q.p95Ms+' ms · '+L('akadás','hitches',lang)+': '+q.hitch);
    const pf=q.prof;if(pf&&pf.fall)o.lines.push(L('Zuhanás','Falling',lang)+': '+pf.fall.fps+' fps · JS '+pf.fall.jsMs+' ms + '+L('GPU / várakozás','GPU / wait',lang)+' '+pf.fall.waitMs+' ms');
    const gb=q.gpub;if(gb&&gb.el&&W.GPUB){let a=-1,b=-1;const E=gb.el;for(let k=0;k<E.length;k++){if(E[k].bad)continue;const g=E[k].gain;if(a<0||g>E[a].gain){b=a;a=k}else if(b<0||g>E[b].gain)b=k}
     o.lines.push(L('Alap','Baseline',lang)+': '+gb.base+' ms'+(a>=0?' · '+L('legnagyobb','largest',lang)+': '+W.GPUB.name(E[a].e,lang)+' '+E[a].gain+' ms':'')+(b>=0?', '+W.GPUB.name(E[b].e,lang)+' '+E[b].gain+' ms':''))}
    if(pf&&pf.other)o.lines.push(L('Egyéb játék','Other play',lang)+': '+pf.other.fps+' fps · JS '+pf.other.jsMs+' ms + '+L('GPU / várakozás','GPU / wait',lang)+' '+pf.other.waitMs+' ms')}
   o.lines.push(L('Az eredmény bekerül a főmenü jelentésébe.','The result is added to the report on the main menu.',lang));o.short=o.head;return o}
  let s;if(M.ph===1)s=L('mérés','measuring',lang)+' '+Math.min(Math.round(M.dur/1e3),Math.round((t-M.t0)/1e3))+'/'+Math.round(M.dur/1e3)+' s';
  else if(M.mode==='depot')s=M.vs>0?L('a depó nyitva – a mérés indul ','depot open – measurement starts in ',lang)+Math.max(0,Math.ceil((C.DEP_SETTLE_MS-(t-M.vs))/1e3))+' s':L('nyisd meg a depót','open the depot',lang);
  else if(M.mode==='reopen')s=M.rel?L('most nyisd meg újra a depót','now reopen the depot',lang):M.cl>0?L('várj a felszabadításra: ','waiting for the release: ',lang)+Math.max(0,Math.ceil((DIAG.relMs()+C.REL_SLACK_MS-(t-M.cl))/1e3))+' s':L('zárd be a depót, és várj 60+ mp-et','close the depot and wait 60+ s',lang);
  else s=M.vs>0?L('fúrás nézet – a mérés indul ','drill view – measurement starts in ',lang)+Math.max(0,Math.ceil((C.PLAY_DELAY_MS-(t-M.vs))/1e3))+' s':L('menj vissza a fúrás nézetre','go back to the drill view',lang);
  o.head='{i:timer} '+nm+' – '+s;o.short='{i:timer} '+s;
  if(M.ph===1&&M.n>0){const a=M.sum/M.n;o.lines.push(L('Eddig','So far',lang)+': '+(a>0?r1(1000/a):0)+' fps · '+L('átlag','avg',lang)+' '+r1(a)+' ms · '+L('akadás','hitches',lang)+' (>'+C.HITCH_MS+' ms): '+M.hk);
   const F=W.FPR;if(F&&F.on&&F.FR){const one=(b,hu,en)=>{const n=F.FR[b];return L(hu,en,lang)+': '+(n>0&&F.IV[b]>0?r1(1000*n/F.IV[b])+' fps ('+n+L(' képkocka',' frames',lang)+')':'–')};
    o.lines.push(one(1,'Zuhanás','Falling')+' · '+one(0,'Egyéb','Other'))}}
  else if(M.ph===1)o.lines.push(L('Mérés indul…','Starting…',lang));
  if(M.mode==='play'&&M.ph===1)o.lines.push(L('Tipp: zuhanj is a mérés alatt.','Tip: include a fall during the measurement.',lang));
  if(M.mode==='gpu'&&M.ph===1&&W.GPUB&&GPUB.k>=0)o.lines.push(L('Szakasz','Stage',lang)+' '+(GPUB.k+1)+'/'+GPUB.ST.length+': '+GPUB.sname(GPUB.k,lang));
  if(M.mode==='gpu')o.lines.push(L('Maradj ugyanabban a helyzetben (állva vagy egyenletes fúrással), ne nyiss menüt; a kép szakaszonként változik, a végén visszaáll.','Stay in the same situation (standing or drilling steadily), open no menu; the picture changes per stage and is restored at the end.',lang));
  return o},
 // másolás: vágólap-API, tartalékként rejtett szövegmező (régi WebView)
 copy(btn){const txt=DIAG.text(DIAG.report()),ok=()=>{if(btn)btn.textContent='{i:check} '+L('Másolva','Copied')},bad=()=>{if(btn)btn.textContent=L('Nem másolható – nyisd meg a teljes jelentést','Cannot copy – open the full report')};
  const fb=()=>{const d=W.document;try{const ta=d.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;left:-9999px;top:0';d.body.appendChild(ta);ta.select();const r=d.execCommand&&d.execCommand('copy');ta.remove();if(r)ok();else bad()}catch(e){bad()}};
  try{const c=W.navigator&&W.navigator.clipboard;if(c&&c.writeText)c.writeText(txt).then(ok,fb);else fb()}catch(e){fb()}},
 badge(){const d=W.document;if(!d||!d.getElementById||!d.body||!d.createElement)return;let b=d.getElementById('diagBadge');
  const live=M.on&&M.mode!=='quick',done=!M.on&&!!DIAG.done;
  if(!live&&!done){if(b)b.remove();if(DIAG._bi){clearInterval(DIAG._bi);DIAG._bi=0}return}
  if(!b){b=d.createElement('div');b.id='diagBadge';b.setAttribute('role','status');b.setAttribute('aria-live','polite');
   b.style.cssText='position:fixed;left:8px;top:calc(env(safe-area-inset-top,0px) + 64px);z-index:190;max-width:min(92vw,420px);padding:8px 10px;border-radius:10px;background:#000d;color:#f0e6d2;font:12px/1.35 "IBM Plex Sans",system-ui,sans-serif;border:1px solid #6b5636;pointer-events:auto';
   b.onclick=e=>{const k=e&&e.target&&e.target.getAttribute?e.target.getAttribute('data-dg'):null;if(!k)return;if(e.stopPropagation)e.stopPropagation();
    if(k==='min')DIAG.setMin(!DIAG.isMin());else if(k==='stop')DIAG.cancel();else if(k==='copy')DIAG.copy(e.target);
    else if(k==='full'){DIAG.done=null;DIAG.badge();DIAG.show()}else if(k==='close'){DIAG.done=null;DIAG.badge()}};
   d.body.appendChild(b)}
  if(live&&!DIAG._bi&&typeof setInterval==='function')DIAG._bi=setInterval(()=>DIAG.badge(),1000);
  if(!live&&DIAG._bi){clearInterval(DIAG._bi);DIAG._bi=0}
  const p=DIAG.panel(),mn=DIAG.isMin(),btn=(k,t,pri)=>'<button type="button" class="du-btn '+(pri?'du-btn--primary':'du-btn--secondary')+' b" data-dg="'+k+'" style="padding:4px 10px;min-height:32px;font-size:12px;margin:6px 6px 0 0">'+t+'</button>',
   esc=v=>String(v).replace(/[&<>]/g,c=>c==='&'?'&amp;':c==='<'?'&lt;':'&gt;');
  let h='<div style="font-weight:600">'+esc(mn?p.short:p.head)+'</div>';
  if(!mn)for(let i=0;i<p.lines.length;i++)h+='<div>'+esc(p.lines[i])+'</div>';
  h+='<div>'+btn('min',mn?L('Mutat','Show'):L('Elrejt','Hide'))+(p.done?btn('copy','{i:clip} '+L('Másolás','Copy'),true)+btn('full',L('Teljes jelentés','Full report'))+btn('close',L('Bezár','Close')):btn('stop',L('Megszakít','Cancel')))+'</div>';
  b.innerHTML=h},
 /* v7.19 K0 (tulajdonosi jóváhagyás): diagnosztikai gomb – a játéktér rajzvásznainak újraépítése a futó appban, mint egy újraindításnál:
    a világpuffer (THEME.buf), az effekt-pufferek (HDFX) és az ég-/textúra-gyorsítótár eldobása (THEME.flush), fúrás nézetben a látható #cv is
    újra létrejön (view()). Telefonon igazolandó, hogy a tartós lassulást megszünteti-e; automatikusan nem fut. Nem képkockánkénti. */
 rebuild(){let w=false;try{if(W.THEME&&THEME.flush)THEME.flush()}catch(e){}
  try{if(typeof tab!=='undefined'&&tab===0&&typeof view==='function'){view(true)/* v7.91: új vászon (js/keepcv.js nélkül) */;w=true}}catch(e){}
  if(W.DLOG&&DLOG.diag)try{DLOG.diag('r',w?'w':'')}catch(e){}return w},
 show(){const d=W.document;if(!d||!d.body||!d.createElement||!d.getElementById)return;let m=d.getElementById('natDlg');if(m)m.remove();
  DIAG.askHint();m=d.createElement('div');m.id='natDlg';
  m.innerHTML='<div class="nd" style="width:min(100%,560px)"><button type="button" class="du-btn du-btn--secondary du-btn--icon du-btn--compact xb" aria-label="Bezár" data-c2>{i:close}</button><div class="nm" id="dgT" style="white-space:pre-wrap;font-size:12px;max-height:55vh;overflow:auto"></div>'
   +'<div class="nb" style="flex-wrap:wrap"><button class="du-btn du-btn--secondary b g" data-m="depot"></button><button class="du-btn du-btn--secondary b g" data-m="reopen"></button><button class="du-btn du-btn--secondary b g" data-m="play"></button><button class="du-btn du-btn--secondary b g" data-m="gpu"></button><button class="du-btn du-btn--secondary b g" data-m="flush"></button><button class="du-btn du-btn--secondary b g" data-rb style="flex:1 1 100%"></button></div>'
   +'<div class="nb" style="margin-top:8px"><button class="du-btn du-btn--secondary b g" data-c></button><button class="du-btn du-btn--secondary b g" data-lg></button><button class="du-btn du-btn--primary b" data-o></button></div></div>';d.body.appendChild(m);
  const T=m.querySelector('#dgT'),bo=m.querySelector('[data-o]'),bc=m.querySelector('[data-c]');bc.textContent=L('Bezár','Close');const bl=m.querySelector('[data-lg]');if(bl){bl.textContent=L('Napló','Log');bl.onclick=()=>{if(W.DLOG)DLOG.show()}};bo.textContent='{i:clip} '+L('Másolás','Copy');
  const lab={depot:'{i:factory} '+L('(a) Depó-mérés','(a) Depot test'),reopen:'{i:repeat} '+L('(b) Újranyitás-mérés','(b) Reopen test'),play:'{i:pad} '+L('(c) Tartós játék (60 mp)','(c) Sustained play (60 s)'),gpu:'{i:gear} '+L('(e) GPU-bontás (132 mp, a fúrás nézetben)','(e) GPU breakdown (132 s, in the drill view)'),flush:'{i:timer} '+L('(f) Öblítő bontás (60 mp, a felszínen)','(f) Flushed breakdown (60 s, on the surface)')};
  m.querySelectorAll('[data-m]').forEach(b=>{const k=b.getAttribute('data-m');b.textContent=lab[k];b.style.flex='1 1 100%';b.onclick=()=>{if(M.on&&M.mode==='quick')DIAG.cancel();if(DIAG.arm(k))m.remove()}});
  const fill=()=>{if(!m.isConnected)return;const r=DIAG.report();DIAG.last=r;T.textContent=(M.on&&M.mode==='quick'?'{i:timer} '+L('Gyors mérés folyamatban (6 mp)… közben játssz vagy fúrj, hogy valós terhelést mérjen.','Quick measurement running (6 s)… play or drill meanwhile to measure a real load.')+'\n\n':'')+DIAG.text(r)};
  const rb=m.querySelector('[data-rb]');if(rb){rb.textContent='{i:repeat} '+L('Játéktér-vászon újraépítése (próba)','Rebuild world canvas (test)');rb.onclick=()=>{DIAG.rebuild();rb.textContent='{i:check} '+L('Újraépítve – zárd be, játssz tovább, és nézd, javul-e a képkockaidő','Rebuilt – close, keep playing and see whether the frame time improves')}};
  bc.onclick=()=>{if(M.on&&M.mode==='quick')DIAG.cancel();m.remove()};const b2=m.querySelector('[data-c2]');if(b2)b2.onclick=bc.onclick;
  bo.onclick=async()=>{try{await navigator.clipboard.writeText(DIAG.text(DIAG.report()));bo.textContent='{i:check} '+L('Másolva','Copied')}catch(e){bo.textContent=L('Nem másolható','Cannot copy')}};
  if(!M.on)DIAG.arm('quick',()=>fill());fill()}
};
W.DIAG=DIAG;
})(typeof window!=='undefined'?window:globalThis);
