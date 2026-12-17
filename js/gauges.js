/* Drill Up – orosz (szovjet) típusú, masszív mechanikus műszerfal a kezelőpulton.
   Saját rajz (nem kép): szegecselt sárgaréz/acél peremű kerek órák (teljes és félköríves skálával), üvegcsöves szintjelző, jelzőlámpák –
   háttérlemez nélkül, a felirat domború rézbetű; a kör mindig a lehető legnagyobb, így nincs üres hézag.
   Üzemanyag (szintjelző cső), nyomás, hőmérséklet, raktár, motor (fordulat), generátor (terhelés). A számlapok egyszer, előre rajzolódnak
   (méretváltáskor újra), képkockánként csak a mutató mozog – rugózva, mechanikusan, járó motornál enyhe remegéssel.
   Érintés: motor -> be/ki, generátor -> be/ki, üzemanyag -> tankolás a bázison, raktár -> Raktár panel, nyomás/hőmérséklet -> Adatok panel. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gauges');
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),TAU=Math.PI*2;
const lg=(v,mx)=>Math.log10(1+Math.max(0,v))/Math.log10(1+mx);
const safe=f=>{try{const v=f();return isFinite(v)?v:0}catch(e){return 0}};
// műszerek: típus, felirat, értékfüggvény (0..1), skála-feliratok, piros zóna kezdete (0..1), kijelzett érték szövege
const DEF=[
 {k:'fuel',t:'tube',lab:'ÜZEMANYAG',sh:'ÜZEM.',v:()=>safe(()=>S.fuel/Math.max(1e-9,tank())),warnLow:.15},
 {k:'spg',t:'tube',lab:'PORGEN.',sh:'PORG.',c:['#0b3350','#7fd8ff'],v:()=>safe(()=>W.SPG?cl(S.fuel/SPG.goal(),0,1)*(SPG.glow>.05||SPG.need()?1:0):0),lamp:()=>safe(()=>W.SPG&&SPG.glow>.05?1:0),tap:()=>{try{const p=W.SPG?Math.round(cl(S.fuel/SPG.goal(),0,1)*100):0;toast(W.SPG&&SPG.need()?'{i:vortex} Porszemcse-generátor: tölt, '+p+'% – utána a gép magától indul.':'{i:vortex} Porszemcse-generátor: pihen (csak akkor dolgozik, ha minden üzemanyag elfogyott).')}catch(e){}}},
 {k:'pres',t:'round',rim:'steel',lab:'NYOMÁS',unit:'MPa',v:()=>safe(()=>lg(lerp(PT,Math.max(0,S.depth))*1000,360000)),sc:['0','10','1k','100k'],sp:[0,lg(10,360000),lg(1000,360000),lg(1e5,360000)],red:.82},
 {k:'temp',t:'round',rim:'brass',lab:'HŐMÉRSÉKLET',unit:'°C',v:()=>safe(()=>{const d=Math.max(0,S.depth);const T=W.VOL?VOL.tm(S.x,d,lerp(TT,d)):lerp(TT,d);return Math.sqrt(Math.max(0,T)/6000)}),sc:['0','200','1500','6000'],sp:[0,Math.sqrt(200/6000),Math.sqrt(1500/6000),1],red:.78},
 {k:'cargo',t:'olive',lab:'RAKTÁR',v:()=>safe(()=>{const c=W.DEP&&DEP.room?1-DEP.room()/Math.max(1,cap()):cargoKg()/Math.max(1,cap());return c}),red:.88},
 {k:'eng',t:'round',rim:'steel',lab:'MOTOR',unit:'×1000/p',v:()=>safe(()=>W.ENG?ENG.rpm/1.25:0),sc:['0','1','2','3'],red:.84,tap:()=>W.PW&&PW.toggleEng()},
 {k:'bit',t:'olive',lab:'FÚRÓFEJ',v:()=>safe(()=>(S.hw||0)/100),red:.8,tap:()=>{try{shT('head')}catch(e){}}},
 {k:'gen',t:'olive',lab:'GENERÁTOR',v:()=>safe(()=>W.GEN&&GEN.running()?cl(GEN.lf,0,1):0),red:.9,lamp:()=>safe(()=>W.GEN&&GEN.running()?1:0),tap:()=>W.PW&&PW.toggleGen()}];
const K=k=>DEF.find(d=>d.k===k);K('fuel').tap=()=>{try{if(typeof base==='function'&&base())fill(1);else toast('{i:fuel} Tankolni a bázison lehet ({i:home}).')}catch(e){}};
K('cargo').tap=()=>{try{shT('store')}catch(e){}};K('pres').tap=K('temp').tap=()=>{try{shT('info')}catch(e){}};
const GAU={DEF,val:{},vel:{},faces:{},key:'',
 ui(keys,cls){const L=keys?keys.map(k=>DEF.find(d=>d.k===k)).filter(Boolean):DEF;return`<div class="gauges ${cls||''}">`+L.map(d=>`<canvas class="gi gi-${d.t}" data-k="${d.k}" role="button" aria-label="${d.lab}"></canvas>`).join('')+'</div>'}};
W.GAU=GAU;

// ---------- számlapok (előre rajzolva) ----------
function screws(x,pts,r){for(const[px,py]of pts){const g=x.createRadialGradient(px-r*.3,py-r*.3,0,px,py,r);g.addColorStop(0,'#f2f2ee');g.addColorStop(1,'#55534e');x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,TAU);x.fill();x.strokeStyle='rgba(0,0,0,.55)';x.lineWidth=r*.35;x.beginPath();x.moveTo(px-r*.6,py);x.lineTo(px+r*.6,py);x.moveTo(px,py-r*.6);x.lineTo(px,py+r*.6);x.stroke()}}
function grime(x,cx,cy,r,seed){for(let i=0;i<14;i++){const a=(seed*13+i*2.4)%TAU,d=r*((i*37%100)/100)*.9;x.fillStyle=`rgba(120,90,40,${.05+(i%4)*.025})`;x.beginPath();x.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d,r*(.05+(i%3)*.04),0,TAU);x.fill()}}
const A0=Math.PI*.75,A1=Math.PI*2.25; // kerek óra: 270°-os ív
// közös méretezés: alul a felirat sávja (háttér nélkül), fölötte a lehető legnagyobb kör – nincs üres hézag
const LH=h=>Math.max(8,Math.min(11,h*.15));
function geo(w,h){const lh=LH(h),R=Math.max(6,Math.min(w,h-lh)/2-.5);return{cx:w/2,cy:(h-lh)/2,R,r:R*.76,lh}}
// sárgaréz/acél perem szegecsekkel (a mintapult óráihoz hasonló, kopott réz)
function bezel(x,cx,cy,R,kind,seed){let g=x.createLinearGradient(cx-R,cy-R,cx+R,cy+R);
 if(kind==='steel'){g.addColorStop(0,'#eceae4');g.addColorStop(.45,'#8d8a82');g.addColorStop(1,'#2f2d2a')}else{g.addColorStop(0,'#ffe3a0');g.addColorStop(.4,'#c08a34');g.addColorStop(.75,'#7a5218');g.addColorStop(1,'#3a2608')}
 x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.arc(cx+.8,cy+1.4,R,0,TAU);x.fill();
 x.fillStyle=g;x.beginPath();x.arc(cx,cy,R,0,TAU);x.fill();x.strokeStyle='#1a1208';x.lineWidth=1;x.stroke();
 // belső, sötét horony + kopás-foltok a peremen
 x.strokeStyle='rgba(20,12,4,.85)';x.lineWidth=Math.max(1,R*.05);x.beginPath();x.arc(cx,cy,R*.8,0,TAU);x.stroke();
 for(let i=0;i<5;i++){const a=(seed*1.7+i*1.33)%TAU;x.fillStyle='rgba(70,40,10,.28)';x.beginPath();x.arc(cx+Math.cos(a)*R*.9,cy+Math.sin(a)*R*.9,R*(.05+(i%3)*.025),0,TAU);x.fill()}
 const sp=[];for(let i=0;i<6;i++){const a=i/6*TAU+Math.PI/6;sp.push([cx+Math.cos(a)*R*.9,cy+Math.sin(a)*R*.9])}screws(x,sp,Math.max(1.1,R*.06))}
function dial(x,cx,cy,r,seed){const g=x.createRadialGradient(cx-r*.3,cy-r*.35,r*.1,cx,cy,r);g.addColorStop(0,'#fdf6e2');g.addColorStop(.8,'#e8d9b2');g.addColorStop(1,'#bfa978');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill();grime(x,cx,cy,r,seed);
 // mélységérzet: a perem alatti belső árnyék (a számlap a ház mélyén ül)
 const ish=x.createRadialGradient(cx,cy+r*.06,r*.78,cx,cy+r*.06,r*1.02);ish.addColorStop(0,'rgba(0,0,0,0)');ish.addColorStop(1,'rgba(20,12,2,.42)');x.fillStyle=ish;x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill();
 x.strokeStyle='#2a2116';x.lineWidth=1;x.stroke()}
// föld alatt: foszforeszkáló (zöldes) skálapontok – a számlap sötétebb, a jelek „világítanak”
function lumDots(x,cx,cy,r,a0,a1,n,rr){x.fillStyle='rgba(8,14,10,.38)';x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill();x.save();x.shadowColor='rgba(140,255,170,.9)';x.shadowBlur=Math.max(2,r*.12);x.fillStyle='#b8ffc8';
 for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;x.beginPath();x.arc(cx+Math.cos(a)*r*rr,cy+Math.sin(a)*r*rr,Math.max(.8,r*.045),0,TAU);x.fill()}x.restore()}
function roundFace(x,w,h,d){const{cx,cy,R,r}=geo(w,h);bezel(x,cx,cy,R,d.rim,d.k.length);dial(x,cx,cy,r,d.k.length);
 // zöld (biztonságos) és piros sáv a külső szélen
 if(d.red){x.lineWidth=r*.13;x.strokeStyle='#3d9a3a';x.beginPath();x.arc(cx,cy,r*.84,A0+(A1-A0)*.04,A0+(A1-A0)*Math.max(.1,d.red-.3));x.stroke();
  x.strokeStyle='#c8261c';x.beginPath();x.arc(cx,cy,r*.84,A0+(A1-A0)*d.red,A1);x.stroke()}
 x.strokeStyle='#1d1a16';for(let i=0;i<=30;i++){const a=A0+(A1-A0)*i/30,big=i%10===0,l=big?r*.22:i%5===0?r*.15:r*.09;x.lineWidth=big?1.3:.7;x.beginPath();x.moveTo(cx+Math.cos(a)*r*.93,cy+Math.sin(a)*r*.93);x.lineTo(cx+Math.cos(a)*(r*.93-l),cy+Math.sin(a)*(r*.93-l));x.stroke()}
 x.fillStyle='#1d1a16';x.font=`bold ${Math.max(6,r*.24)}px "JetBrains Mono",ui-monospace,monospace`;x.textAlign='center';x.textBaseline='middle';
 (d.sc||[]).forEach((s,i)=>{const a=A0+(A1-A0)*(d.sp?d.sp[i]:i/3);x.fillText(s,cx+Math.cos(a)*r*.52,cy+Math.sin(a)*r*.52)});
 x.font=`${Math.max(5,r*.17)}px "IBM Plex Sans",system-ui,sans-serif`;x.fillStyle='#4a3e2c';if(d.unit)x.fillText(d.unit,cx,cy-r*.34);
 if(d._lum)lumDots(x,cx,cy,r,A0,A1,3,.72);glass(x,cx,cy,r);labelPlate(x,w,h,d)}
// félköríves (terhelés-jellegű) műszer: kerek réz ház, felül krémszínű skála, alul acél jelzőlámpa-mező
function oliveFace(x,w,h,d){const{cx,cy,R,r}=geo(w,h);bezel(x,cx,cy,R,'brass',d.k.length+3);
 let g=x.createLinearGradient(0,cy-r,0,cy+r);g.addColorStop(0,'#3e3a33');g.addColorStop(1,'#1b1916');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill();
 x.save();x.beginPath();x.arc(cx,cy,r,Math.PI,TAU);x.closePath();x.clip();dial(x,cx,cy,r,d.k.length+3);x.restore();
 x.lineWidth=r*.15;x.strokeStyle='#3d9a3a';x.beginPath();x.arc(cx,cy,r*.82,Math.PI+.05,Math.PI+Math.PI*Math.max(.1,d.red-.3));x.stroke();
 x.strokeStyle='#c8261c';x.beginPath();x.arc(cx,cy,r*.82,Math.PI+Math.PI*d.red,TAU-.03);x.stroke();
 x.strokeStyle='#1d1a16';for(let i=0;i<=10;i++){const a=Math.PI+Math.PI*i/10,l=i%5?r*.12:r*.22;x.lineWidth=i%5?.7:1.3;x.beginPath();x.moveTo(cx+Math.cos(a)*r*.95,cy+Math.sin(a)*r*.95);x.lineTo(cx+Math.cos(a)*(r*.95-l),cy+Math.sin(a)*(r*.95-l));x.stroke()}
 x.strokeStyle='#8a6424';x.lineWidth=Math.max(1,r*.05);x.beginPath();x.moveTo(cx-r,cy);x.lineTo(cx+r,cy);x.stroke();
 if(d._lum){x.save();x.beginPath();x.arc(cx,cy,r,Math.PI,TAU);x.closePath();x.clip();lumDots(x,cx,cy,r,Math.PI,TAU,2,.7);x.restore()}glass(x,cx,cy,r);labelPlate(x,w,h,d)}
function glass(x,cx,cy,r){if(W.CALM&&CALM.on())return;/* nyugodt kép: nincs üveg-csillanás */const g=x.createLinearGradient(cx-r,cy-r,cx+r*.3,cy+r*.3);g.addColorStop(0,'rgba(255,255,255,.28)');g.addColorStop(.45,'rgba(255,255,255,.04)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,Math.PI*.9,Math.PI*1.9);x.fill();
 // domború üveg: vékony, ívelt csillanás felül és halvány visszfény jobbra lent
 x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=Math.max(.8,r*.05);x.lineCap='round';x.beginPath();x.arc(cx,cy,r*.86,Math.PI*1.18,Math.PI*1.42);x.stroke();
 x.strokeStyle='rgba(255,255,255,.16)';x.lineWidth=Math.max(.6,r*.04);x.beginPath();x.arc(cx,cy,r*.9,Math.PI*.12,Math.PI*.38);x.stroke()}
// üvegcsöves szintjelző: sárgaréz kupakok, acél skála – keskeny, a sorban kitölti a helyét
function tubeGeo(w,h){const lh=LH(h),cx=w/2,tw=Math.max(7,Math.min(w*.42,12)),t0=6,t1=h-lh-11;return{cx,tw,t0,t1,ly:h-lh-5.5}}
function tubeFace(x,w,h,d){const{cx,tw,t0,t1}=tubeGeo(w,h);
 x.fillStyle='rgba(0,0,0,.4)';x.fillRect(cx-tw*.45+1,t0+1,tw*.9,t1-t0);
 for(const[y,hh]of[[t0-5,6],[t1-1,6]]){const g=x.createLinearGradient(cx-tw,0,cx+tw,0);g.addColorStop(0,'#5a3e12');g.addColorStop(.45,'#ffe09a');g.addColorStop(1,'#5a3e12');x.fillStyle=g;rr(x,cx-tw*.72,y,tw*1.44,hh,2);x.fill();x.strokeStyle='#2a1a06';x.lineWidth=.7;x.stroke()}
 // réz skálalemez a cső mellett
 const sx=cx+tw*.5;x.fillStyle='#c79a46';x.fillRect(sx,t0+1,Math.max(3,w-sx-1),t1-t0-2);x.strokeStyle='#1d1a16';
 for(let i=0;i<=10;i++){const y=t1-2-(t1-t0-4)*i/10;x.lineWidth=i%5?.6:1;x.beginPath();x.moveTo(sx,y);x.lineTo(sx+(i%5?2.5:4.5),y);x.stroke()}
 x.fillStyle='rgba(30,26,22,.85)';rr(x,cx-tw*.45,t0,tw*.9,t1-t0,3);x.fill();x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=1;x.stroke();
 labelPlate(x,w,h,d)}
// felirat háttérlemez nélkül: domború, sötét körvonalas rézbetű
function labelPlate(x,w,h,d){const lh=LH(h),lab=w<34&&d.sh?d.sh:d.lab;let fs=Math.max(6,lh-1.5);x.font=`bold ${fs}px "JetBrains Mono",ui-monospace,monospace`;const tw=x.measureText(lab).width,mw=Math.max(w*1.6,w+14);
 x.textAlign='center';x.textBaseline='middle';const y=h-lh/2;x.save();if(tw>w-1){x.translate(w/2,y);x.scale(Math.max(.5,(w-1)/tw),1);x.translate(-w/2,-y)}
 x.lineJoin='round';x.lineWidth=2.4;x.strokeStyle='#120d07';x.strokeText(lab,w/2,y,mw);x.fillStyle='#f0d595';x.fillText(lab,w/2,y,mw);x.restore()}
function rr(x,a,b,w,h,r){x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h)}

// ---------- mutatók (képkockánként) ----------
function needle(x,cx,cy,a,len,col,w){x.save();x.translate(cx+1,cy+1.6);x.rotate(a);x.fillStyle='rgba(0,0,0,.28)';x.beginPath();x.moveTo(-len*.24,w*1.2);x.lineTo(len,0);x.lineTo(-len*.24,-w*1.2);x.closePath();x.fill();x.restore();
 x.save();x.translate(cx,cy);x.rotate(a);x.fillStyle=col;x.beginPath();x.moveTo(-len*.2,w);x.lineTo(len*.7,w*.45);x.lineTo(len,0);x.lineTo(len*.7,-w*.45);x.lineTo(-len*.2,-w);x.closePath();x.fill();
 x.fillStyle='#c8261c';x.beginPath();x.moveTo(len*.68,w*.47);x.lineTo(len,0);x.lineTo(len*.68,-w*.47);x.closePath();x.fill();/* piros mutatócsúcs */
 x.fillStyle=col;x.beginPath();x.arc(-len*.22,0,w*1.35,0,TAU);x.fill();/* ellensúly */x.fillStyle='rgba(255,255,255,.18)';x.fillRect(-len*.18,-w*.25,len*.8,w*.3);x.restore();
 const g=x.createRadialGradient(cx-1,cy-1,0,cx,cy,w*2.2);g.addColorStop(0,'#eee');g.addColorStop(1,'#2a2a2a');x.fillStyle=g;x.beginPath();x.arc(cx,cy,w*2,0,TAU);x.fill();x.fillStyle='#b8261c';x.beginPath();x.arc(cx,cy,w*.8,0,TAU);x.fill()}
function lamp(x,px,py,r,on,col){const g=x.createRadialGradient(px-r*.3,py-r*.3,0,px,py,r);g.addColorStop(0,on?'#fff':'#bbb');g.addColorStop(.35,on?col:'#3a3a3a');g.addColorStop(1,on?'#3a0a05':'#111');x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,TAU);x.fill();x.strokeStyle='#888';x.lineWidth=.8;x.stroke();
 if(on){x.fillStyle=col.replace('rgb','rgba').replace(')',',.25)');x.beginPath();x.arc(px,py,r*2.2,0,TAU);x.fill()}}
function draw(cv,d,ts){const w=cv.clientWidth,h=cv.clientHeight;if(w<10||h<10)return;const lum=safe(()=>S.depth>2?1:0)===1;d._lum=lum;const dp=Math.min((W.DESK&&DESK.u>1)?3:2,(W.devicePixelRatio||1)*(W.DESK?DESK.u||1:1))/* nagy kijelzőn a CSS-nagyítással élesen; telefonon legfeljebb 2× (3× sűrűségen is éles, de feleannyi pixel) */,key=w+'x'+h+'@'+dp+(lum?'L':'')+(W.CALM&&CALM.on()?'c':'');
 if(cv._k!==key){cv._k=key;cv.width=Math.round(w*dp);cv.height=Math.round(h*dp);const f=document.createElement('canvas');f.width=cv.width;f.height=cv.height;const fx=f.getContext('2d');fx.scale(dp,dp);
  (d.t==='round'?roundFace:d.t==='olive'?oliveFace:tubeFace)(fx,w,h,d);cv._f=f;cv._sig=''}
 // rugózott mutató (valódi időlépéssel, a képkockaszámtól független) + remegés járó motornál
 const tgt=cl(d.v(),0,1.08),v0=GAU.val[d.k]??tgt,vv=GAU.vel[d.k]||0,pdt=cl((ts-(cv._ts||ts-16))/1000,.001,.1);cv._ts=ts;
 let nval=v0,nv=vv;for(let s=0,n=Math.ceil(pdt/.016);s<n;s++){const st=pdt/n,acc=(tgt-nval)*60-nv*11;nv+=acc*st;nval+=nv*st}GAU.vel[d.k]=nv;GAU.val[d.k]=nval;
 const shake=(W.ENG&&S.en&&ENG.rpm>.1?Math.sin(ts/23+d.k.length)*.006*ENG.rpm:0)+TR.k*.014*Math.sin(ts/17+d.k.length*1.7),v=cl(nval+shake,0,1.08);
 const red=d.warnLow?v<d.warnLow:v>=(d.red||2),blink=Math.floor(ts/350)%2===0;
 // nincs újrarajzolás, ha a mutató és a lámpák nem változtak (álló gépnél a műszerfal szinte semmibe sem kerül)
 const sig=Math.round(v*1500)+'|'+(red&&blink?1:0)+'|'+(d.lamp?d.lamp():0)+'|'+(d.lamp&&(blink||ts%700<500)?1:0);if(sig===cv._sig)return;cv._sig=sig;
 const x=cv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);x.drawImage(cv._f,0,0);x.setTransform(dp,0,0,dp,0,0);
 if(d.t==='round'){const{cx,cy,r}=geo(w,h);needle(x,cx,cy,A0+(A1-A0)*v,r*.84,'#141210',Math.max(1.2,r*.07));
  lamp(x,cx,cy+r*.66,Math.max(2,r*.11),red&&blink,'rgb(255,60,40)')}
 else if(d.t==='olive'){const{cx,cy,r:R}=geo(w,h);needle(x,cx,cy,Math.PI+Math.PI*cl(v,0,1),R*.88,'#141210',Math.max(1.1,R*.07));
  lamp(x,cx,cy+R*.52,Math.max(2,R*.14),d.lamp?d.lamp()>0:red&&blink,d.lamp?'rgb(70,230,90)':'rgb(255,60,40)');if(d.lamp&&red&&blink)lamp(x,cx+R*.5,cy+R*.52,Math.max(2,R*.11),true,'rgb(255,60,40)')}
 else{const{cx,tw,t0,t1,ly}=tubeGeo(w,h),lv=t1-(t1-t0)*cl(v,0,1),g=x.createLinearGradient(cx-tw*.45,0,cx+tw*.45,0),c0=d.c?d.c[0]:'#7a3d06',c1=d.c?d.c[1]:'#ffb43a';g.addColorStop(0,c0);g.addColorStop(.5,c1);g.addColorStop(1,c0);
  x.fillStyle=g;x.fillRect(cx-tw*.4,lv,tw*.8,t1-lv);x.fillStyle='rgba(255,240,200,.7)';x.fillRect(cx-tw*.4,lv,tw*.8,1.2);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(cx-tw*.25,t0+2,1.5,t1-t0-4);
  const lr=Math.max(2,Math.min(3.2,w*.13));if(d.lamp)lamp(x,cx,ly,lr,d.lamp()>0&&(blink||ts%700<500),'rgb(90,190,255)');else lamp(x,cx,ly,lr,red&&blink,'rgb(255,60,40)')}}
// föld alatti rengés: a műszerfal (műszerek + kezelőpult) csak picit remeg – legfeljebb ~1 px, néhány tized fok; a mutatók is rezegnek
const TR={k:0,els:null,et:0,
 hook(){if(W.SZ&&!SZ._tr&&typeof SZ.hit==='function'){SZ._tr=1;const h=SZ.hit;SZ.hit=function(e){const r=h.apply(this,arguments);try{if(e&&S.depth>=50&&e.I>=2.4)TR.k=Math.max(TR.k,Math.min(1,(e.I-2.4)/3+.35))}catch(_){}return r}}},
 step(dt,ts){TR.hook();let t=0;try{if(S.depth>2&&W.VOL&&VOL.sh>.05)t=Math.min(1,VOL.sh)}catch(e){}TR.k=Math.max(t,TR.k-dt/1.8);
  if(typeof document==='undefined'||!document.querySelectorAll)return;
  if(!TR.els||ts-TR.et>1000){TR.et=ts;TR.els=[...document.querySelectorAll('.dock.hudB .hbSide,.gauges.hudR')]}
  if(TR.rm===undefined){TR.rm=false;try{const mq=W.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');if(mq){TR.rm=mq.matches;mq.addEventListener&&mq.addEventListener('change',e=>{TR.rm=e.matches})}}catch(e){}}const red=TR.rm||!!(W.CALM&&CALM.on());/* v5.93: Nyugodt kép – nincs műszerfal-remegés */
  const k=red?0:TR.k;for(const el of TR.els){if(k<.01){if(el._tr){el._tr=0;el.style.translate='';el.style.rotate=''}continue}
   el._tr=1;const ph=ts/1000*TAU,dx=(Math.sin(ph*13.1)+.5*Math.sin(ph*29.7))*.8*k,dy=(Math.sin(ph*17.3+1)+.5*Math.sin(ph*23.9))*.6*k;
   el.style.translate=dx.toFixed(2)+'px '+dy.toFixed(2)+'px';el.style.rotate=(Math.sin(ph*11.7)*.3*k).toFixed(3)+'deg'}}};
GAU.TR=TR;
if(W.on)on('frame',dt=>{try{TR.step(dt,performance.now())}catch(e){}});
let last=0,lastFit=0,GL=null;
// a pult takarása a játékkép alján (W.HUDB, --hb) – akkor is, ha nincs jobb oldali műszeroszlop (v5.83: a műszerek a pultban vannak)
function fitB(){try{const cv=document.getElementById('cv'),dk=document.querySelector('.dock');if(cv&&dk&&getComputedStyle(dk).position==='absolute'){const a=cv.getBoundingClientRect(),r=dk.getBoundingClientRect();W.HUDB=r.height>0?Math.max(0,Math.round(a.bottom-r.top)):0}else W.HUDB=0}catch(e){}
 try{const st=document.getElementById('stage');if(st&&st._hb!==W.HUDB){st._hb=W.HUDB;st.style.setProperty('--hb',(W.HUDB||0)+'px')}}catch(e){}}
// a jobb oldali műszeroszlop: ami nem fér ki a játékkép aljáig (a vezérlőpult fölé), azt elrejti – kis kijelzőn nem lóg a pult alá
function fitR(){const g=document.querySelector('.gauges.hudR');if(!g){fitB();W.GRR=null;return}const pw=g.parentElement&&g.parentElement.getBoundingClientRect();if(!pw)return;
 let lim=Math.min(pw.bottom,W.innerHeight||1e9);const dk=document.querySelector('.dock');if(dk){const r=dk.getBoundingClientRect();if(r.height>0&&r.top>pw.top+40)lim=Math.min(lim,r.top)}
 try{const cv=document.getElementById('cv');if(cv&&dk&&getComputedStyle(dk).position==='absolute'){const a=cv.getBoundingClientRect(),r=dk.getBoundingClientRect();W.HUDB=r.height>0?Math.max(0,Math.round(a.bottom-r.top)):0/* rejtett pult (filmes mód) nem foglal helyet */}else W.HUDB=0}catch(e){}
 try{const st=document.getElementById('stage');if(st&&st._hb!==W.HUDB){st._hb=W.HUDB;st.style.setProperty('--hb',(W.HUDB||0)+'px')}}catch(e){}
 try{const gr=g.getBoundingClientRect();document.querySelectorAll('.stmb,#cinBtn,#pnBtn').forEach(e=>{const r=e.getBoundingClientRect();if(r.width>0&&r.height>0&&r.right>gr.left+2&&r.left<gr.right-2&&r.top>pw.top+40)lim=Math.min(lim,r.top)})}catch(e){}
 /* v6.13: a láthatóság újramérése (display-írás + méretolvasás = kényszerített elrendezés) csak akkor, ha a hely vagy a műszerek változtak */
 const fk=Math.round(lim)+'|'+Math.round(pw.top)+'|'+Math.round(pw.width)+'|'+g.children.length+'|'+g.className+'|'+g.scrollHeight+'|'+(W.innerWidth||0)+'x'+(W.innerHeight||0);
 if(g._fk!==fk){g._fk=fk;const cs=[...g.children];cs.forEach(c=>{if(c.style.display)c.style.display=''});for(const c of cs){if(c.getBoundingClientRect().bottom>lim-4)c.style.display='none'}}
 try{const cv=document.getElementById('cv'),a=cv.getBoundingClientRect(),r=g.getBoundingClientRect();W.GRR=r.height>0&&getComputedStyle(g).display!=='none'?(q=>({l:(r.left-a.left)/q,t:(r.top-a.top)/q,r:(r.right-a.left)/q,b:(r.bottom-a.top)/q}))(W.DESK?DESK.s||1:1):null}catch(e){W.GRR=null}}
if(W.on)on('frame',()=>{if(typeof document==='undefined'||!document.getElementById)return;if(W.GPUB&&GPUB.off('dash'))return;/* v7.09 (d) GPU-bontás */const ts=performance.now();if(ts-last<33)return;last=ts;/* ~30 fps, de csak a változó órák rajzolódnak újra */if(ts-lastFit>500){lastFit=ts;try{fitR()}catch(e){}GL=null}
 try{if(GL&&GL.some(a=>!a[0].isConnected))GL=null;if(!GL)GL=[...document.querySelectorAll('.gauges canvas')].map(cv=>[cv,DEF.find(q=>q.k===cv.dataset.k)]).filter(a=>a[1]);for(const[cv,d]of GL){if(cv.isConnected&&cv.offsetParent)draw(cv,d,ts)}}catch(e){if(W.DBG)DBG.err='gauges: '+(e.message||e)}});
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',e=>{const c=e.target&&e.target.closest&&e.target.closest('.gauges canvas');if(!c)return;const d=DEF.find(q=>q.k===c.dataset.k);if(d&&d.tap){try{d.tap()}catch(_){}try{beep(300,.04,.05,'square')}catch(_){}}});
})(typeof window!=='undefined'?window:globalThis);
