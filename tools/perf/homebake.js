/* Hazaérkezés (v8.66): hányszor méreteződik át a játék WebGL-vászna és a gép körvonal-vászna a HAZA után (a Depó és a Műhely gépképének sütése).
   Használat: node tools/perf/homebake.js 8000 [képpont-egyezés: 1]; közben a http.server fut. */
const {chromium}=require('playwright');const port=process.argv[2]||8000;
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:{width:394,height:853},deviceScaleFactor:3.25,isMobile:true,hasTouch:true,serviceWorkers:'block'});
await c.addInitScript(()=>{for(const k of['du_intro','du_tut','du_dp2'])localStorage.setItem(k,'1');localStorage.setItem('du_lang','hu');localStorage.setItem('du_ep','0')});
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${port}/index.html`);await p.waitForTimeout(4500);
await p.evaluate(d=>{try{INTRO.skip()}catch(e){}try{TUT.skip()}catch(e){}hideMM();tab=0;view();S.fuel=1e9;S.tn=[[40,0,40,d,0]];S.x=40;S.depth=d;S.st='idle';rx=40;ry=d},497);await p.waitForTimeout(9000);
await p.evaluate(()=>{const R=GFX.app.renderer,f=R.resize;window.__N=[];R.resize=function(w,h){__N.push(w+'x'+h);return f.call(R,w,h)};window.__O=OLN;go('H')});await p.waitForTimeout(13000);
console.log(port,await p.evaluate(()=>JSON.stringify({vászon:__N.length,méretek:__N.join(' '),körvonal:OLN-__O,részek:GMACH.st.parts,depó:D2G.err||D2S.err||'ok',műhely:!!BPM.pic,hiba:BPM.err})));
if(process.argv[3])console.log(await p.evaluate(()=>{const q=JTDATA.SRC,K=60,t=document.createElement('canvas');t.width=Math.ceil((q[2]-q[0])*K)+8;t.height=Math.ceil((q[3]-q[1])*K)+8;
 const shot=()=>{JTN.iso(t,K,[t.width/2,t.height/2],mach,OUTL,true);return JTN.cv.getContext('2d').getImageData(0,0,JTN.cv.width,JTN.cv.height).data};const P=GMACH.part,cmp=(a,b)=>{let m=0,s=0,n=0;for(let i=0;i<a.length;i++){const d=Math.abs(a[i]-b[i]);s+=d;if(d>m)m=d;if(d>2)n++}return{átlag:+(s/a.length).toFixed(4),max:m,eltérő:n,összes:a.length}};
 const a=shot();GMACH.part=()=>false;const b=shot(),c=shot();GMACH.part=P;return JSON.stringify({'új–régi':cmp(a,b),'régi–régi':cmp(b,c),w:t.width,h:t.height})}));
await b.close()})();
