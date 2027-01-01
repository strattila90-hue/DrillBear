/* Lapváltás ára (v8.65): a Depó első nyitásakor képkockánként először rajzolt képek (MP, ennyit kell a videokártyára tölteni), és öt Fúrás lapra visszalépés új vásznai.
   Használat: node tools/perf/tabswitch.js 8000 [képek előtagja]; közben a http.server fut. */
const {chromium}=require('playwright');const port=process.argv[2];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:{width:394,height:853},deviceScaleFactor:3.25,isMobile:true,hasTouch:true,serviceWorkers:'block'});
await c.addInitScript(()=>{for(const k of['du_intro','du_tut','du_dp2'])localStorage.setItem(k,'1');localStorage.setItem('du_lang','hu');localStorage.setItem('du_ep','0');
 const M=window.__M={mp:0,cv:0,fr:[]};const ce=Document.prototype.createElement;Document.prototype.createElement=function(t,o){if(t==='canvas')M.cv++;return ce.call(this,t,o)};
 const di=CanvasRenderingContext2D.prototype.drawImage,seen=new WeakSet();CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(!(i instanceof HTMLCanvasElement)&&!seen.has(i)){seen.add(i);M.mp+=i.width*i.height/1e6}return di.call(this,i,...a)};
 const t=()=>{M.fr.push(M.mp);M.mp=0;requestAnimationFrame(t)};requestAnimationFrame(t)});
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${port}/index.html`);await p.waitForTimeout(4500);
await p.evaluate(()=>{try{INTRO.skip()}catch(e){}try{TUT.skip()}catch(e){}hideMM();tab=0;view();S.fuel=1e9});await p.waitForTimeout(8000);
const nv=k=>p.evaluate(k=>{__M.fr=[];__M.cv=0;document.querySelectorAll('#nv button')[k].click()},k);const r={};
await nv(3);await p.waitForTimeout(3000);Object.assign(r,await p.evaluate(()=>({depoMaxMP:+Math.max(...__M.fr).toFixed(2),depoSum:+__M.fr.reduce((a,b)=>a+b,0).toFixed(1),frames:__M.fr.filter(v=>v>.05).map(v=>+v.toFixed(2)).join('/'),err:D2S.err})));
if(process.argv[3])await p.screenshot({path:process.argv[3]+'_depo.png'});
let n=0;for(let i=0;i<5;i++){await nv(2);await p.waitForTimeout(500);await nv(0);await p.waitForTimeout(900);n+=await p.evaluate(()=>__M.cv)}r.cv5=n;
r.h=await p.evaluate(()=>TUB.T.map(t=>t.cv.offsetHeight));if(process.argv[3])await p.screenshot({path:process.argv[3]+'_fur.png'});
console.log(port,JSON.stringify(r));await b.close()})();
