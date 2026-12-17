/* Drill Up – fúrófej előtti kőzetbontás: elágazó, növekvő repedés-hálózat a világban + „közeli nézet” kisablak (nagyított fej, kőzet, repedések, szikrák).
   Csak rajzol (nem nyúl a játékállapothoz). A repedések kőzetkeménységtől függnek: puha kőzetben rövid, sűrűn elágazó törések, keményben hosszú, egyenes hajszálrepedések.
   Beállítás: S.set.fcl (0 = a kisablak kikapcsolva). A rajz a teljesítmény-szabályozó (Gov) fokozatát követi. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('face');
const hash=n=>{const v=Math.sin(n*12.9898+78.233)*43758.5453;return v-Math.floor(v)};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const cache=new Map();
// közeli nézet (v5.98): ablakméret a képernyő szélességének arányában (px), látott terület (m), a fej és a furat méretei (m, a gép rendszerében)
const IN_W=.3,IN_MIN=92,IN_MAX=132,IN_X=6,IN_Y=44,VIEW_M=11,TIP_M=1.2;
const BIT_TIP=.5,BIT_R=1.6,BIT_RY=1.85,BIT_SH=1.85,BORE_R=2.2; // BG.head: csúcs x=0,5; kupola sugara 1,6 × 1,85; pajzs-sugár; furat-sugár
const ROCK_V0=.15,ROCK_V1=.55;   // a kőzet látszó csúszása (m/s) álló közeli és teljes sebességű fúrásnál
const SHAKE_SLIP=.12,SHAKE_HARD=.025; // a fej remegése (m): elakadáskor / kemény kőzetben
const WEAR_SHOW=.35;             // e kopás fölött látszik a kopás a fejen
// elágazó törtvonal: x előre, y oldalra (egység: méter); a kisebb ágak az anyavonalból nőnek ki
function build(seed,a0,len,depth){const n=depth?5:8,pts=[[0,0]],kids=[];let x=0,y=0,a=a0;
 for(let i=1;i<=n;i++){a+=(hash(seed+i*3.1)-.5)*.85;const st=len/n*(.7+hash(seed+i*5.7)*.6);x+=Math.cos(a)*st;y+=Math.sin(a)*st;pts.push([x,y]);
  if(depth<2&&i>=2&&i<n&&hash(seed+i*7.3)<.5)kids.push({at:i/n,ox:x,oy:y,c:build(seed*1.7+i*13.1,a+(hash(seed+i)>.5?1:-1)*(.45+hash(seed+i*11)*.7),len*(.5-.12*depth),depth+1)})}
 return{pts,kids}}
function crackOf(seed,a0,len){const k=seed.toFixed(2)+'|'+a0.toFixed(2)+'|'+len.toFixed(1);let c=cache.get(k);if(!c){if(cache.size>240)cache.clear();c=build(seed,a0,len,0);cache.set(k,c)}return c}
// egy repedés rajza p (0..1) növekedési állapotban; tr: helyi->képernyő
function line(x,C,p,tr,w){const m=C.pts.length-1,f=clamp(p,0,1)*m,k=Math.floor(f);if(f<=0)return;x.beginPath();let q=tr(C.pts[0][0],C.pts[0][1]);x.moveTo(q[0],q[1]);
 for(let i=1;i<=k&&i<=m;i++){q=tr(C.pts[i][0],C.pts[i][1]);x.lineTo(q[0],q[1])}
 if(k<m){const a=C.pts[k],b=C.pts[k+1],u=f-k;q=tr(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u);x.lineTo(q[0],q[1])}x.lineWidth=w;x.stroke()}
function draw(x,C,p,tr,w,hi){ // fénycsík (a repedés pereme) + sötét mélység + elágazások
 if(hi){x.strokeStyle=hi;line(x,C,p,(a,b)=>{const q=tr(a,b);return[q[0]+.9,q[1]+.9]},Math.max(.6,w*.55))}
 x.strokeStyle='rgba(8,5,3,.92)';line(x,C,p,tr,w);
 for(const k of C.kids){const q=clamp((p-k.at)/(1.02-k.at),0,1);if(q<=0)continue;draw(x,k.c,q,(a,b)=>tr(k.ox+a,k.oy+b),w*.62,hi)}}
const FACE={ang:0,lt:0,cyc(i,T,hard){const cy=(.8+hash(i*5.3)*.7)*(1+hard*.8),u=T/cy+i*.173,n=Math.floor(u);return{p:u-n,n,seed:i*37.7+n*11.3}},
 active(){return S.mode==='drill'&&S.st!=='idle'&&!(W.NET&&NET.falling)},
 hard(){const i=LY.indexOf(layer(S.depth));return clamp((HR[i]||1)/1200,0,1)},
 // a világban: a fúrófej előtti kőzet – a fej felületéről induló repedések, szilánkok, por, zúzott szemcsék, szikra (a gép előtt, a törmelék-réteg fölött)
 world(V){if(V&&V.lw){try{const a=V.lw(.3,0),b=V.lw(1.3,0),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(l>1e-6&&isFinite(l)){FACE.ux=dx/l;FACE.uy=dy/l}}catch(e){}}
  if(W.GRD||!V.dr||!V.lw||!FACE.active())return;const x=V.x,K=V.K,T=V.ts/1e3,hard=FACE.hard(),q=W.Gov?Gov.q:2,N=[5,8,11][q]||8,[nx,ny]=V.lw(.3,0),[ax,ay]=V.lw(1.3,0);
  let ux=ax-nx,uy=ay-ny;const l=Math.hypot(ux,uy)||1;ux/=l;uy/=l;const hc=layer(S.depth)[4],P=(a,b)=>[nx+(ux*a-uy*b)*K,ny+(uy*a+ux*b)*K];x.save();x.lineCap='round';x.lineJoin='round';
  for(let i=0;i<N;i++){const c=FACE.cyc(i,T,hard),oy=(hash(c.seed+9)-.5)*2.5,oa=.25-.9*(oy/1.4)*(oy/1.4),sp=1.6-hard*.5,a0=(hash(c.seed)-.5)*sp+oy*.32,len=(.7+hash(c.seed+2)*1.4)*(.7+hard*.8),C=crackOf(c.seed,a0,len),fade=c.p>.82?1-(c.p-.82)/.18:1;
   const tr=(a,b)=>P(a+oa,b+oy);x.globalAlpha=clamp(fade,0,1);draw(x,C,Math.min(1,c.p*1.4),tr,1.3+(1-hard)*1.1,'rgba(255,236,205,.3)');
   if(c.p>.74&&c.p<.99){const t2=(c.p-.74)/.25,e=C.pts[C.pts.length-1],q2=tr(e[0],e[1]);x.globalAlpha=1-t2;
    for(let k=0;k<2;k++){const sd=c.seed+k*5.1,ang=hash(sd)*6.28+t2*(2+hash(sd+1)*4),sz=1.6+hash(sd+2)*2.8,px=q2[0]+ux*t2*(10+hash(sd+3)*10)+(hash(sd+4)-.5)*t2*14,py=q2[1]+uy*t2*(10+hash(sd+3)*10)+(hash(sd+4)-.5)*t2*14+t2*t2*22;
     x.fillStyle=k?mix(hc,'#000000',.5):mix(hc,'#ffffff',.18);x.beginPath();x.moveTo(px+Math.cos(ang)*sz,py+Math.sin(ang)*sz);x.lineTo(px+Math.cos(ang+2.3)*sz*.8,py+Math.sin(ang+2.3)*sz*.8);x.lineTo(px+Math.cos(ang+4.1)*sz*.6,py+Math.sin(ang+4.1)*sz*.6);x.closePath();x.fill()}}}
  x.globalAlpha=1;
  // zúzott szemcsék a fej felületén
  const ng=[10,18,26][q]||18;for(let i=0;i<ng;i++){const ph=(T*(1.4+hash(i)*1.2)+hash(i+7))%1,oy=(hash(i+3)-.5)*2.6,oa=.12-.9*(oy/1.5)*(oy/1.5)+ph*.5,p=P(oa,oy+Math.sin(T*9+i)*.05);x.globalAlpha=(1-ph)*.75;x.fillStyle=i%3?'#1c120b':mix(hc,'#ffffff',.25);x.fillRect(p[0],p[1],1.2+hash(i+11)*1.8,1.2+hash(i+13)*1.4)}
  x.globalAlpha=1;
  if(q>=1){ // por: a fej oldalán gomolyog ki
   for(let i=0;i<4;i++){const ph=(T*.8+i*.25)%1,sd=i%2?1:-1,p=P(.2+ph*.9,sd*(.5+ph*1.7)),r=5+ph*15,g=x.createRadialGradient(p[0],p[1],0,p[0],p[1],r);g.addColorStop(0,`rgba(${hc.length==7?[1,3,5].map(k=>parseInt(hc.substr(k,2),16)+30).join(','):'170,150,120'},${.2*(1-ph)})`);g.addColorStop(1,'rgba(150,130,100,0)');x.fillStyle=g;x.fillRect(p[0]-r,p[1]-r,r*2,r*2)}
   if(hard>.3){ // kemény kőzet: szikra a vágóéleken
    x.globalCompositeOperation='lighter';x.lineWidth=1.1;for(let i=0;i<7;i++){const ph=(T*2.6+hash(i)*3)%1;if(ph>.55)continue;const oy=(hash(i+21)-.5)*2.2,p=P(.1+ph*.2,oy),d=[ux*.8+(hash(i+5)-.5)*1.2,uy*.8+(hash(i+9)-.5)*1.2];x.strokeStyle=`rgba(255,${190-ph*140|0},80,${(1-ph*1.8)*.9})`;x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[0]+d[0]*(5+ph*20),p[1]+d[1]*(5+ph*20)+ph*ph*6);x.stroke()}x.globalCompositeOperation='source-over'}}
  x.restore()},
 // kisablak: nagyított fej és kőzet (mindig jobbra néz, a kőzet balra „csúszik”)
 // a közeli nézet háttérvászonra rajzolódik (gyengébb fokozaton ~10×/s, teljes minőségen ~30×/s), a köztes képkockákban egyetlen képként másolódik be
 cc:null,ct:-1e9,cvis:false,crc:null,
 inset(V){const q=W.Gov?Gov.q:2;if(typeof document==='undefined'||!document.createElement)return FACE.insetRaw(V);const iv=q>=2?33:100;/* v5.90: teljes minőségen is háttérvásznon, ~30×/s (korábban minden képkockán) */
  const x=V.x,ts=V.ts||0;let dp=1;try{dp=x.getTransform().a||1}catch(e){}
  const vis=!(S.set.fcl===0||!FACE.active()||(W.$&&$('#mm'))||(W.PN&&!PN.vis('face')));if(!vis){FACE.cvis=false;FACE.ct=-1e9;return}
  if(FACE.cc&&ts-FACE.ct<iv&&ts>=FACE.ct&&ts>0&&FACE.cdp===dp&&FACE.cw===V.w){if(FACE.cvis){x.drawImage(FACE.cc,0,0,FACE.cc.width,FACE.cc.height,0,0,FACE.cc.width/dp,FACE.cc.height/dp);if(W.PN&&FACE.crc)PN.reg('face',FACE.crc[0],FACE.crc[1],FACE.crc[2],FACE.crc[3])}return}
  const W2=IN_X+IN_MAX+2,H2=IN_Y+IN_MAX+2;/* v5.98: a nagyobb kisablakhoz igazodik */let c=FACE.cc;if(!c){c=FACE.cc=document.createElement('canvas')}const cw=Math.ceil(W2*dp),ch=Math.ceil(H2*dp);if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch}
  const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cw,ch);g.setTransform(dp,0,0,dp,0,0);
  const n0=W.PN?PN.R.length:0;FACE.insetRaw(Object.assign({},V,{x:g}));const r=W.PN&&PN.L.face;FACE.cvis=W.PN?PN.R.length>n0&&!!r:true;if(FACE.cvis)FACE.crc=[r.x,r.y,r.w,r.h];
  FACE.ct=ts;FACE.cdp=dp;FACE.cw=V.w;if(FACE.cvis)x.drawImage(c,0,0,cw,ch,0,0,cw/dp,ch/dp)},
 // v5.98: a kisablak a fúrás irányába fordul (le / fel / oldalra / ívben), nagyobb, és látszik benne a kifúrt járat, a falon
 // hátraáramló forgács, a fej forgása, rázkódása (kőzetelakadás), kopása, izzása és a vágóéleken pattanó szikrák.
 ux:1,uy:0,
 insetRaw(V){if(S.set.fcl===0||!FACE.active()||(W.$&&$('#mm'))||(W.PN&&!PN.vis('face')))return;if(W.ENG&&V.w<460&&(ENG.flash>0||(S.en&&!(ENG.phase==='run'&&ENG.ready()))))return;
  const x=V.x,sz=clamp(V.w*IN_W,IN_MIN,IN_MAX),px=IN_X,py=IN_Y,T=V.ts/1e3,hard=FACE.hard(),q=W.Gov?Gov.q:2,L=layer(S.depth),tier=S.u.f,heat=typeof HEAT!=='undefined'?clamp(HEAT,0,1.2):0,rt=clamp((typeof rate!=='undefined'?rate:8)/14,0,1);
  const wear=clamp((S.hw||0)/100,0,1),slip=W.SSL&&SSL.last?clamp(SSL.last.a||0,0,1):0,env=W.DFX?DFX.env:0,hc=L[4],u=sz/VIEW_M,th=Math.atan2(FACE.uy,FACE.ux);
  if(W.PN)PN.reg('face',px,py,sz,sz);
  const dtt=FACE.lt?clamp((V.ts-FACE.lt)/1e3,0,.1):0;FACE.lt=V.ts;FACE.ang=(FACE.ang+dtt*(1.5+9*rt))%62.83;FACE.scr=((FACE.scr||0)+dtt*(ROCK_V0+ROCK_V1*rt))%1e4;
  x.save();x.translate(px,py);x.beginPath();if(x.roundRect)x.roundRect(0,0,sz,sz,12);else x.rect(0,0,sz,sz);x.clip();
  // ép kőzet (világ-irányban: a rétegcsíkok vízszintesek; a kőzet a haladással ellentétesen csúszik el)
  const bg=x.createLinearGradient(0,0,0,sz);bg.addColorStop(0,mix(hc,'#000000',.18));bg.addColorStop(1,mix(hc,'#000000',.48));x.fillStyle=bg;x.fillRect(0,0,sz,sz);
  const sh=FACE.scr*u,sx=-FACE.ux*sh,sy=-FACE.uy*sh,ns=[12,20,40][q]||20;
  for(let i=0;i<ns;i++){const x0=((hash(i)*sz+sx)%sz+sz)%sz,y0=((hash(i+50)*sz+sy)%sz+sz)%sz,r=.8+hash(i+90)*2.6;x.fillStyle=i%3?'rgba(255,255,255,.08)':'rgba(0,0,0,.24)';x.beginPath();x.ellipse(x0,y0,r*1.6,r,hash(i)*3,0,7);x.fill()}
  if(q>0){x.strokeStyle='rgba(0,0,0,.2)';x.lineWidth=1;for(let i=0;i<4;i++){const y0=((sz*(.12+i*.25)+sy)%sz+sz)%sz;x.beginPath();for(let k=0;k<=8;k++){const xx=sz*k/8,yy=y0+Math.sin(k*1.3+i*2)*4;k?x.lineTo(xx,yy):x.moveTo(xx,yy)}x.stroke()}}
  // innen a fej saját iránya: +x előre (a csúcs felé)
  x.save();x.translate(sz/2,sz/2);x.rotate(th);
  const shk=(SHAKE_SLIP*slip*env+SHAKE_HARD*hard*rt)*u,ox=Math.sin(T*41)*shk*.6,oy=Math.sin(T*53)*shk,hx=(TIP_M-BIT_TIP)*u+ox,dc=hx-BIT_R*u; // hx: a fej-rajz origója (a kupola eleje), dc: a kupola közepe
  // kifúrt járat a fej mögött: sötét üreg, a frissen vágott fal világos peremmel, a falon hátracsúszó vágásnyomok
  const br=BORE_R*u,back=-sz;x.fillStyle=mix(hc,'#000000',.78);x.fillRect(back,-br,dc-back,br*2);x.beginPath();x.ellipse(dc,0,(BIT_R+.18)*u,br,0,-Math.PI/2,Math.PI/2);x.fill();
  x.strokeStyle=mix(hc,'#ffffff',.25);x.lineWidth=1.4;x.beginPath();x.moveTo(back,-br);x.lineTo(dc,-br);x.moveTo(back,br);x.lineTo(dc,br);x.stroke();
  if(q>0){x.strokeStyle='rgba(255,240,215,.16)';x.lineWidth=1;const step=.9*u,off=(sh%step+step)%step;for(let k=0;k<12;k++){const xx=dc-off-k*step;if(xx<back)break;x.beginPath();x.moveTo(xx,-br+1);x.lineTo(xx-.35*u,-br+4);x.moveTo(xx,br-1);x.lineTo(xx-.35*u,br-4);x.stroke()}}
  // zúzott zóna és repedések a fej előtt
  const tx=hx+BIT_TIP*u,pu=1+.08*Math.sin(T*23)*rt,cg=x.createRadialGradient(tx,0,0,tx,0,sz*.3*pu);cg.addColorStop(0,'rgba(10,6,4,.9)');cg.addColorStop(1,'rgba(10,6,4,0)');x.fillStyle=cg;x.fillRect(tx-sz*.35,-sz*.35,sz*.7,sz*.7);
  x.lineCap='round';x.lineJoin='round';const NC=[4,6,12][q]||6,cu=sz*.17;
  for(let i=0;i<NC;i++){const c=FACE.cyc(i+40,T,hard),a0=(i/(NC-1)-.5)*2.5+(hash(c.seed)-.5)*.5,len=(1.2+hash(c.seed+2)*1.6)*(.8+hard*.7),C=crackOf(c.seed+7,a0,len),fade=c.p>.85?1-(c.p-.85)/.15:1;
   x.globalAlpha=clamp(fade,0,1);draw(x,C,Math.min(1,c.p*1.3),(a,b)=>[tx+4+a*cu,b*cu],1.3+(1-hard)*.9,'rgba(255,236,205,.4)');
   if(c.p>.8&&c.p<.99){const t2=(c.p-.8)/.19,e=C.pts[C.pts.length-1];x.globalAlpha=1-t2;x.fillStyle=mix(hc,'#000000',.35);const fx=tx+4+e[0]*cu-t2*sz*.18,fy=e[1]*cu;x.beginPath();x.moveTo(fx,fy-4);x.lineTo(fx+5,fy+1);x.lineTo(fx+1,fy+5);x.lineTo(fx-4,fy+2);x.closePath();x.fill()}}
  x.globalAlpha=1;
  // forgács: a vágóélekről a fej oldalára, onnan a fal és a pajzs közti résben hátrafelé áramlik
  const ng=[8,16,30][q]||16;for(let i=0;i<ng;i++){const ph=(T*(1.1+hash(i)*1.4)*(.35+rt)+hash(i+7))%1,sd=i%2?1:-1,a=dc+(BIT_R*.3-ph*VIEW_M)*u,b=sd*(BIT_SH+(BORE_R-BIT_SH)*hash(i+3))*u*(ph<.12?ph/.12:1);
   x.globalAlpha=(1-ph)*.85;x.fillStyle=i%3?mix(hc,'#000000',.4):mix(hc,'#ffffff',.25);const s=1.2+hash(i+11)*2;x.fillRect(a,b-s/2,s*1.4,s)}
  x.globalAlpha=1;
  // a fúrófej: UGYANAZ a rajz, mint a játékbeli gépen (BG.head + pajzs), nagyítva; kőzetelakadásnál remeg
  x.save();x.translate(hx,oy);x.scale(u,u);
  if(W.BG){BG.shield(x,S.u.h);x.fillStyle='rgba(0,0,0,.22)';x.fillRect(-4.7,-1.65,3.1,3.3);if(!(q<2&&W.VART&&VART.ok2()&&VART.head(x,{sp:FACE.ang,heat,ht:tier})))BG.head(x,{sp:FACE.ang,heat,ht:tier,ts:V.ts})}
  // kopás: sötétedő kupola, hajszálrepedések, letompult élek
  if(wear>WEAR_SHOW){const k=(wear-WEAR_SHOW)/(1-WEAR_SHOW);x.fillStyle='rgba(40,28,20,'+(.55*k).toFixed(3)+')';x.beginPath();x.ellipse(-BIT_R,0,BIT_R,BIT_RY,0,-Math.PI/2,Math.PI/2);x.fill();
   x.strokeStyle='rgba(15,8,4,'+(.5+.4*k).toFixed(3)+')';x.lineWidth=.09;const n=2+Math.round(k*5);for(let i=0;i<n;i++){const a0=(hash(i+300)-.5)*2.4;let cx0=-BIT_R+Math.cos(a0)*BIT_R*.95,cy0=Math.sin(a0)*BIT_RY*.95;x.beginPath();x.moveTo(cx0,cy0);for(let k2=1;k2<4;k2++){cx0-=.18+hash(i*7+k2)*.2;cy0+=(hash(i*5+k2)-.5)*.35;x.lineTo(cx0,cy0)}x.stroke()}}
  x.restore();
  if(heat>.4){const hg=x.createRadialGradient(tx,0,0,tx,0,sz*.3);hg.addColorStop(0,`rgba(255,${160-heat*50|0},50,${.55*Math.min(1,heat)})`);hg.addColorStop(1,'rgba(255,100,20,0)');x.fillStyle=hg;x.fillRect(tx-sz*.3,-sz*.3,sz*.6,sz*.6)}
  // szikrák a vágóéleken (kemény kőzetben és melegen több), hátra-kifelé repülnek
  const nsp=Math.floor((q?8:3)*(.2+hard*.9+heat*.9)*rt);x.lineWidth=1.3;for(let i=0;i<nsp;i++){const g=(T*3+i*.37)%1,a=(hash(i+Math.floor(T*3+i*.37))-.5)*2.4,ex=dc+Math.cos(a)*BIT_R*u,ey=Math.sin(a)*BIT_RY*u,dd=g*sz*.3;
   x.globalAlpha=1-g;x.strokeStyle=g<.4?'#fff0b0':'#ffb050';x.beginPath();x.moveTo(ex,ey);x.lineTo(ex+Math.cos(a)*dd*.35-dd*.6,ey+Math.sin(a)*dd);x.stroke()}x.globalAlpha=1;
  x.restore();
  // elakadás: piros villanás a kereten belül
  if(slip>.05&&env>.2){x.fillStyle='rgba(255,60,40,'+(.18*slip*env).toFixed(3)+')';x.fillRect(0,0,sz,sz)}
  x.restore();
  // keret és feliratok
  x.save();x.translate(px,py);x.strokeStyle=heat>.85?'#ff5a3c':slip>.3?'#ff8a4a':'rgba(240,160,48,.8)';x.lineWidth=1.5;x.beginPath();if(x.roundRect)x.roundRect(0,0,sz,sz,12);else x.rect(0,0,sz,sz);x.stroke();
  x.font='bold 8.5px "Chakra Petch",system-ui,sans-serif';x.fillStyle='rgba(10,8,6,.7)';x.fillRect(0,0,sz,13);x.fillStyle='#f0c070';x.textAlign='left';x.fillText('FÚRÓFEJ · KÖZELI NÉZET',5,9.5,sz-26);
  const rpm=W.RPM&&RPM.ens?RPM.ens():(typeof S.rp==='number'?S.rp:60),wk=W.WOB&&WOB.last?WOB.last.wobN/1e3:0;
  x.fillStyle='rgba(10,8,6,.55)';x.fillRect(0,13,sz,12);x.font='bold 8.5px system-ui,"Segoe UI",Roboto,sans-serif';x.fillStyle='#e8dcc4';x.fillText(Math.round(isFinite(rpm)?rpm:0)+' rpm · '+Math.round(isFinite(wk)?wk:0)+' kN',5,22,sz-10);
  x.fillStyle='rgba(10,8,6,.7)';x.fillRect(0,sz-24,sz,24);x.fillStyle='#fff';x.font='9px system-ui,"Segoe UI",Roboto,sans-serif';x.fillText(L[0].split(' (')[0]+' · '+HR[LY.indexOf(L)]+' MPa',5,sz-14,sz-10);x.fillStyle=wear>.75?'#ff6a4a':'#bfb09a';x.fillText('kopás '+Math.round(S.hw||0)+'%  ·  '+(typeof HD!=='undefined'?HD[tier][0].replace(' fúrófej',''):''),5,sz-4,sz-10);x.restore()}};
W.FACE=FACE;
if(W.on){on('world.front',V=>FACE.world(V));on('hud',V=>FACE.inset(V))}
})(typeof window!=='undefined'?window:globalThis);
