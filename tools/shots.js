/* Friss képernyőképek a README-hez, a poszterhez és az itch.io-hoz (nyers: álló 1080×2400; fekvő 1920×1080: w_*; feliratok nélküli főmenü: key.png; a kisfilm rajzolt eleje és vége: film1.png, film2.png).
   Használat: python3 -m http.server 8000 a repó gyökerében, majd: node tools/shots.js <kimeneti mappa> [szűrő] ; utána node tools/promo.js <ugyanaz a mappa> [Play-mappa]
   Gyorsabb, ha nyelvenként külön fut: LANGS=hu node tools/shots.js … */
'use strict';
const {chromium}=require('playwright'),fs=require('fs');
const OUT=process.argv[2]||'raw',ONLY=process.argv[3]||'',URL=process.env.URL||'http://localhost:8000/';fs.mkdirSync(OUT,{recursive:true});
// mindig nappali kép: olyan időzóna, ahol épp dél van
const off=12-new Date().getUTCHours(),TZ=off===0?'Etc/GMT':'Etc/GMT'+(off>0?'-':'+')+Math.abs(off);
/* a gép minden darabja azonos szintű, különben a 10 szint anyagai összekeverednének a képen */const lev=n=>`for(const k in S.u)S.u[k]=Math.min(${n},U[k]?U[k][1].length-1:4);S.hf=S.u.f;`;
const rich=`${lev(5)}go('idle');S.depth=0;S.x=0;S.tn=[[0,0,0,0]];S.tr=[];S.cash=48500000;S.bd={s:5,b:4,v:4,m:4};S.cg={};`;
const dive=(d,n=5)=>`hideMM();${lev(n)}tab=0;view();S.x=0;S.tn=[[0,0,0,${d}]];S.tr=[['D',${d}]];S.depth=${d};S.max=${d};S.hp=100;S.cash=48500000;S.fuel=tank();go('D')`;
/* a „lassú képkocka” üzenet a képfelvételről szól, nem a játékról: ne kerüljön a képekre */const NOSLOW=`REL.find=()=>false;{/* a véletlenül talált relikvia ablaka eltakarná a képet */const o=toast;toast=(m,...a)=>/Slow frames|Lassúság/.test(m)?0:o(m,...a)}`;
const SC=[ // [név, kód, várakozás ms, vagy [feltétel, utána ms]]
 ['menu',`showMM()`,2500],
 ['lang',`showMM();MM2.open('lang')`,1500],
 ['start',`hideMM();tab=0;view()`,3500],
 ['dive1',dive(900),5500], // ekkor látszik a bányatörténeti kártya
 ['dive2',dive(2500,9),12000],
 ['workshop',`hideMM();${rich}S.cash=4.85e9;BP.sub='g';BP.all=true;tab=1;view()`,6500],
 ['depot',`hideMM();${rich}S.dp={'Vasérc':90000,'Kavics':60000};S.cg={'Vasérc':cap()*.5,'Kavics':cap()*.3};S.set.da=1;tab=3;view();DLF.arr=1;DLF.press('lift')`,[`DLF.L.ph===DLFC.TILT&&DLF.b0<1&&DLF.b1>.25`,120]]/* ürítés közben: nyitott hátsó ajtó, a kő a csúszdán (később a kamera a silóhoz megy) */,
 // a főmenü képe feliratok és gombok nélkül: a fejléckép háttere (utolsó, mert a stílusa ott marad)
 ['eye',`showMM();MM2.close();document.head.insertAdjacentHTML('beforeend','<style id="eyeSt">#mm *{visibility:hidden!important}#mm canvas{visibility:visible!important}</style>')`,2500]];
const rest=async(p,w)=>{if(w[0]){await p.waitForFunction(w[0],null,{timeout:90000});w=w[1]}await p.waitForTimeout(w)};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const LG=(process.env.LANGS||'hu,en,de,sk,cs,uk,ar,zh,ja,hi,es,ru').split(',');
async function one(lang){const c=await b.newContext({viewport:{width:360,height:800},deviceScaleFactor:3,isMobile:true,hasTouch:true,timezoneId:TZ,serviceWorkers:'block'});
 await c.addInitScript(l=>{(localStorage.setItem('du_ep','0'),localStorage.setItem('du_intro','1'));localStorage.setItem('du_lang',l);localStorage.setItem('du_tut','1');localStorage.setItem('du_d2z','1')},lang);
 if(process.env.PLAY)await c.addInitScript(()=>{window.PLAYBUILD=1});/* a Google Play-változat felülete: nincs Frissítés gomb */
 const p=await c.newPage();p.on('pageerror',e=>console.log(lang,'HIBA',e.message));await p.goto(URL);await p.waitForTimeout(6000);
 await p.addStyleTag({content:'@layer dsbase{html:root body #toast#toast#toast{color:transparent!important;background:#140f09!important}}'});await p.evaluate(NOSLOW);/* a teljesítmény-üzenet a lassú képfelvételé, nem a játéké */
 for(const [n,js,w] of SC){if(ONLY&&!ONLY.split(',').includes(n))continue;await p.evaluate(js).catch(e=>console.log(lang,n,e.message.slice(0,160)));await rest(p,w);
  await p.screenshot({path:`${OUT}/${n}_${lang}.png`})}
 /* bemutató GIF képkockái (angol): főmenü, indulás, mélyfúrás, depó */
 if(lang==='en'&&(!ONLY||ONLY.split(',').includes('gif'))){let i=0;const seq=[[`document.getElementById('eyeSt')?.remove();showMM()`,6,1800],[`hideMM();S.depth=0;S.x=0;S.tn=[[0,0,0,0]];S.tr=[];S.cg={};S.fuel=tank();tab=0;view();go('D')`,22,1200],[dive(900),16,2500],[`${rich}S.cg={'Vasérc':cap()*.5,'Kavics':cap()*.3};S.set.da=1;tab=3;view();DLF.arr=1;DLF.press('lift')`,20,[`DLF.L.ph===DLFC.TILT`,50]]];fs.mkdirSync(OUT+'/gif',{recursive:true});
  for(const [js,n,w] of seq){await p.evaluate(js).catch(e=>console.log('gif',e.message));await rest(p,w);for(let k=0;k<n;k++)await p.screenshot({path:`${OUT}/gif/${String(i++).padStart(3,'0')}.jpg`,type:'jpeg',quality:92,scale:'css'})}}
 await c.close()}
// fekvő képek a számítógépes játékosoknak (itch.io), és a főmenü képe gombok és feliratok nélkül
async function wide(lang){const c=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1.5,timezoneId:TZ,serviceWorkers:'block'});
 await c.addInitScript(l=>{(localStorage.setItem('du_ep','0'),localStorage.setItem('du_intro','1'));localStorage.setItem('du_lang',l);localStorage.setItem('du_tut','1');localStorage.setItem('du_d2z','1')},lang);
 const p=await c.newPage();p.on('pageerror',e=>console.log(lang,'HIBA',e.message));await p.goto(URL,{timeout:90000});await p.waitForTimeout(6000);
 await p.addStyleTag({content:'@layer dsbase{html:root body #toast#toast#toast{color:transparent!important;background:#140f09!important}}'});await p.evaluate(NOSLOW);
 for(const [n,js,w] of SC){if(n==='lang'||ONLY&&!ONLY.split(',').includes('w_'+n))continue;await p.evaluate(js).catch(e=>console.log(lang,n,e.message.slice(0,160)));await rest(p,w);await p.screenshot({path:`${OUT}/w_${n}_${lang}.png`})}
 // a 3D körbejárás belső nézete, félig töltött raktárral (medve/)
 if(!ONLY||ONLY.split(',').includes('w_inside')){await p.evaluate(`hideMM();WLK.open()`);await p.waitForFunction(()=>{const w=document.querySelector('#wlkOv iframe').contentWindow;return w.MEDVE&&w.document.querySelector('#load.off')},null,{timeout:90000});await p.waitForTimeout(4000);
  await p.evaluate(()=>{const w=document.querySelector('#wlkOv iframe').contentWindow,M=w.MEDVE;M.auto=false;M.fixed=true;w.document.getElementById('xr').click();Object.assign(M.want,{az:94,el:8,near:.42});for(let i=0;i<760;i++)M.step(1/60);M.render(1/60)});await p.waitForTimeout(1500);await p.screenshot({path:`${OUT}/w_inside_${lang}.png`});await p.evaluate('WLK.close()')}
 if(lang==='en'&&(!ONLY||ONLY.split(',').includes('key'))){await p.evaluate('showMM()');await p.addStyleTag({content:'#mm .m3hud,#mm .m3hud *,#mm .m3t,#mm .m3t *,#mm .m3f,#mm .m3f *,#mm .m3b,#mm .m3b *,#mm .m3go,#mm .m3go *{visibility:hidden!important}'});await p.waitForTimeout(3000);await p.screenshot({path:`${OUT}/key.png`})}
 await c.close()}
// a kisfilm két képe (nincs rajta szöveg, minden nyelvhez ugyanaz): a kéz rajzol; a megrajzolt szem a kézre néz
async function film(){const c=await b.newContext({viewport:{width:360,height:800},deviceScaleFactor:3,serviceWorkers:'block'}),p=await c.newPage();await p.addInitScript(()=>(localStorage.setItem('du_ep','0'),localStorage.setItem('du_intro','1')));p.on('pageerror',e=>console.log('film HIBA',e.message));await p.goto(URL);await p.waitForFunction(()=>window.FSC&&FSC.last);
 for(const[n,id,t]of[['film1','draw',2.05],['film2','last',4.4]]){await p.evaluate(async([id,t])=>{await FSTG.load();INTRO.P=Object.assign({},FILM,{BAR:[0,0,0]});FSTG.cap=3;let v=document.getElementById('fShot');if(!v){v=document.createElement('canvas');v.id='fShot';v.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:2147483000';document.body.append(v)}INTRO.paint(v,FILM.SC[FILM.ID.indexOf(id)]+t)},[id,t]);await p.screenshot({path:`${OUT}/${n}.png`})}await c.close()}
if(LG.includes('en')&&(!ONLY||ONLY.split(',').includes('film')))await film();
for(let i=0;i<LG.length;i++){if(!ONLY||ONLY.split(',').some(n=>!/^(w_|key|film)/.test(n)))await one(LG[i]);if(LG[i]==='hu'||LG[i]==='en')await wide(LG[i])}
await b.close()})();
