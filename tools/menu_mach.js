/* DrillBear – a főmenü gépe a játék saját géprajzából: assets/menu/mach.webp (a test, orral lefelé, sötétítve) és assets/menu/bit.webp (a fúrófej forgásának
   kockái egymás mellett). Futtatás: python3 -m http.server 8000 mellett node tools/menu_mach.js
   A gépet fúrás közben, üres vászonra rajzoltatja (OUTL). K képpont/m; a kivágás és a kockaszám: data/mmdrill.js MACH. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),OUT=path.join(__dirname,'..','assets','menu');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>console.log(e.message));
await p.addInitScript(()=>{(localStorage.setItem('du_ep','0'),localStorage.setItem('du_intro','1'));localStorage.setItem('du_lang','hu');localStorage.setItem('du_tut','1')});
await p.goto('http://localhost:8000/');await p.waitForTimeout(2500);await p.evaluate(()=>{MM2.go();S.u.f=3});await p.waitForTimeout(1500);
await p.mouse.move(68,695);await p.mouse.down();await p.waitForTimeout(9000);// LE gomb: a gép függőlegesre áll és fúr
const r=await p.evaluate(async()=>{VL.halo=()=>{};/* a lámpák fényét a menü rajzolja */const A=MMDDATA.MACH,K=60,N=A.N,W=A.IW,L=A.IL,cut=A.CUT,o0=OUTL,shots=[];
 await new Promise((ok,no)=>{setTimeout(()=>no(new Error('nincs gép a képen')),20000);OUTL=function(x,d){if(shots.length<N&&JSK.main){const j=JSK.main,ph=SPIN.ph,bl=SPIN.blur,m=JTN.mo,st=m.stroke;
   for(let i=0;i<N;i++){const c=document.createElement('canvas');c.width=17*K;c.height=8*K;const y=c.getContext('2d');y.translate(13.8*K,4*K);y.scale(K,K);SPIN.ph=i/N*Math.PI*2/A.FLUTES;SPIN.blur=0;JSK.main=j;m.stroke=0;o0(y,d);shots.push(c)}
   SPIN.ph=ph;SPIN.blur=bl;JSK.main=j;m.stroke=st;setTimeout(ok,50)}return o0(x,d)}});
 // csak a géppel összefüggő képpontok maradnak (szálló kövek, por nélkül)
 for(const c of shots){const w=c.width,h=c.height,x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);const d=x.getImageData(0,0,w,h),a=d.data,m=new Uint8Array(w*h),q=[4*K*w+6*K];m[q[0]]=1;while(q.length){const i=q.pop();for(const j of[i-1,i+1,i-w,i+w])if(j>=0&&j<w*h&&!m[j]&&a[j*4+3]>200){m[j]=1;q.push(j)}}
  for(let i=0;i<w*h;i++)if(!m[i]&&!(m[i-1]||m[i+1]||m[i-w]||m[i+w]))a[i*4+3]=0;x.putImageData(d,0,0)}
 // a kép: bal szél x0, tengely y=4K; a forgatás után az orr lefelé, a gép jobb oldala (a rajzon fent) jobbra néz
 const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},x0=A.X0,ax=4*K;
 const turn=(src,from,to)=>{const c=mk(W,to-from),x=c.getContext('2d');x.save();x.translate(W/2,-from);x.rotate(Math.PI/2);x.drawImage(src,-x0,-ax);x.restore();
  const m=mk(c.width,c.height);m.getContext('2d').drawImage(c,0,0);x.globalCompositeOperation='multiply';const g=x.createLinearGradient(0,cut-4-from,0,cut+34-from);g.addColorStop(0,A.TINT);g.addColorStop(1,A.BTINT);x.fillStyle=g;x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='destination-in';x.drawImage(m,0,0);return c};
 const s0=shots[0],q=s0.getContext('2d');q.setTransform(1,0,0,1,0,0);{const t=mk(74,18);t.getContext('2d').drawImage(s0,205,130,74,18,0,0,74,18);q.drawImage(t,116,130)}/* a festett név helyére lemez */
 const body=turn(s0,0,cut);{const x=body.getContext('2d'),d=x.getImageData(W/2+80,480,W/2-80,90),q=d.data;for(let i=3;i<q.length;i+=4)if(q[i]<200)q[i]=0;x.putImageData(d,W/2+80,480)}/* a csukló melletti korompamacs nélkül */
 const bit=mk(W*N,L-cut);shots.forEach((s,i)=>bit.getContext('2d').drawImage(turn(s,cut,L),i*W,0));OUTL=o0;
 return[body.toDataURL('image/webp',.86),bit.toDataURL('image/webp',.84),SPIN.ph]});
for(const[n,d]of[['mach',r[0]],['bit',r[1]]]){const f=path.join(OUT,n+'.webp');fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));console.log(f,fs.statSync(f).size)}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
