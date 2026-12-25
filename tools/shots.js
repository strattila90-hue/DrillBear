/* Friss képernyőképek a README-hez és az áruházi képekhez (nyers, 1080×2400).
   Használat: python3 -m http.server 8000 a repó gyökerében, majd: node tools/shots.js <kimeneti mappa> [szűrő] ; utána node tools/promo.js <ugyanaz a mappa> [Play-mappa]
   Az áruházi képekhez külön kör kell: PLAY=1 node tools/shots.js <Play-mappa> */
'use strict';
const {chromium}=require('playwright'),fs=require('fs');
const OUT=process.argv[2]||'raw',ONLY=process.argv[3]||'',URL=process.env.URL||'http://localhost:8000/';fs.mkdirSync(OUT,{recursive:true});
// mindig nappali kép: olyan időzóna, ahol épp dél van
const off=12-new Date().getUTCHours(),TZ=off===0?'Etc/GMT':'Etc/GMT'+(off>0?'-':'+')+Math.abs(off);
const rich=`go('idle');S.depth=0;S.x=0;S.tn=[[0,0,0,0]];S.tr=[];S.cash=48500000;S.bd={s:5,b:4,v:4,m:4};S.cg={};`;
const dive=d=>`hideMM();tab=0;view();S.x=0;S.tn=[[0,0,0,${d}]];S.tr=[['D',${d}]];S.depth=${d};S.max=${d};S.u.h=8;S.u.t=5;S.hp=100;S.cash=48500000;S.fuel=tank();go('D')`;
const SC=[ // [név, kód, várakozás ms]
 ['menu',`showMM()`,2500],
 ['lang',`showMM();MM2.open('lang')`,1500],
 ['start',`hideMM();tab=0;view()`,3500],
 ['dive1',dive(900),6000],
 ['dive2',dive(2500),6000],
 ['workshop',`hideMM();${rich}BP.sub='g';tab=1;view()`,3000],
 ['depot',`hideMM();${rich}tab=3;view()`,5000],
 // a főmenü képe feliratok és gombok nélkül: a fejléckép háttere (utolsó, mert a stílusa ott marad)
 ['eye',`showMM();MM2.close();document.head.insertAdjacentHTML('beforeend','<style>#mm *{visibility:hidden!important}#mm canvas{visibility:visible!important}</style>')`,2500]];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const LG=(process.env.LANGS||'hu,en,de,sk,cs,uk,ar,zh,ja,hi,es,ru').split(',');
async function one(lang){const c=await b.newContext({viewport:{width:360,height:800},deviceScaleFactor:3,isMobile:true,hasTouch:true,timezoneId:TZ,serviceWorkers:'block'});
 await c.addInitScript(l=>{localStorage.setItem('du_intro','1');localStorage.setItem('du_lang',l);localStorage.setItem('du_tut','1')},lang);
 if(process.env.PLAY)await c.addInitScript(()=>{window.PLAYBUILD=1});/* a Google Play-változat felülete: nincs Frissítés gomb */
 const p=await c.newPage();p.on('pageerror',e=>console.log(lang,'HIBA',e.message));await p.goto(URL);await p.waitForTimeout(6000);
 await p.addStyleTag({content:'@layer dsbase{html:root body #toast#toast#toast{color:transparent!important;background:#140f09!important}}'});/* a teljesítmény-üzenet a lassú képfelvételé, nem a játéké */
 for(const [n,js,w] of SC){if(ONLY&&!ONLY.split(',').includes(n))continue;await p.evaluate(js).catch(e=>console.log(lang,n,e.message.slice(0,160)));await p.waitForTimeout(w);
  await p.screenshot({path:`${OUT}/${n}_${lang}.png`})}
 /* bemutató GIF képkockái (angol): főmenü, indulás, mélyfúrás, depó */
 if(lang==='en'&&(!ONLY||ONLY.split(',').includes('gif'))){let i=0;const seq=[[`showMM()`,6,1800],[`hideMM();S.depth=0;S.x=0;S.tn=[[0,0,0,0]];S.tr=[];S.cg={};S.fuel=tank();tab=0;view();go('D')`,22,1200],[dive(900),16,2500],[`${rich}tab=3;view()`,14,3500]];fs.mkdirSync(OUT+'/gif',{recursive:true});
  for(const [js,n,w] of seq){await p.evaluate(js).catch(e=>console.log('gif',e.message));await p.waitForTimeout(w);for(let k=0;k<n;k++)await p.screenshot({path:`${OUT}/gif/${String(i++).padStart(3,'0')}.jpg`,type:'jpeg',quality:92,scale:'css'})}}
 await c.close()}
for(let i=0;i<LG.length;i++)await one(LG[i]);
await b.close()})();
