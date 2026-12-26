/* DrillUp Core Quest – filmes kisfilmek váratlan eseményeknél (cinematic: letterbox, filmszemcse, vignetta, kameramozgás, vágások).
   Események: ismeretlen barlang (kristály / tó / gomba / ősi rom / idegen lelet), mélységi anomália, a Pokol kapuja,
   kőzetkitörés (gm.burst), gázgyulladás (drv.ign), vízbetörés (drv.water).
   • A kisfilm alatt a játék szimulációja SZÜNETEL (a gép nem sérül tovább, nem fúr tovább), utána pontosan onnan folytatódik.
   • Koppintásra / [skip] gombbal azonnal kihagyható.  Beállítás: S.set.cut (0 = kikapcsolva).
   • v5.85: a fúrás közbeni lassított felvétel (1/8×) alapból nem jelenik meg; S.set.slowmo = 1 kapcsolja vissza.
   • Ugyanaz a fajta esemény legfeljebb 90 s-onként, bármely kisfilm legfeljebb 15 s-onként játszódik le (ne legyen tolakodó).
   A közös filmes segédeket (CUT.fx) a bevezető animáció (intro.js) is használja. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('cutscene');
const cl=(v,a,b)=>v<a?a:v>b?b:v,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,h1=n=>{const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s)},lerp=(a,b,k)=>a+(b-a)*k;
const L=v=>{try{return W.I18N&&typeof I18N.tr==='function'?I18N.tr(v):v}catch(e){return v}};/* fordítás az összetett feliratok előtt */
const sfx=(f,...a)=>{try{if(typeof W[f]==='function')W[f](...a)}catch(e){}},hum=(...a)=>{try{if(W.MX&&MX.hum)MX.hum(...a)}catch(e){}};

// ---------- közös filmes segédek ----------
const FX={
 // letterbox-sávok (k: 0..1 – beúszás)
 bars(x,w,h,k){const b=Math.round(h*.115*cl(k,0,1));if(b<1)return 0;x.fillStyle='#000';x.fillRect(0,0,w,b);x.fillRect(0,h-b,w,b);return b},
 // filmszemcse (a cine.js zajtextúrájával; ha nincs, kimarad)
 _pt:null,_pc:null,
 grain(x,w,h,a){try{const g=W.CIN&&CIN.grain?CIN.grain():null;if(!g)return;if(FX._pc!==x){FX._pc=x;FX._pt=x.createPattern(g,'repeat')}const ox=Math.random()*96|0,oy=Math.random()*96|0;
  x.save();x.globalAlpha=a;x.globalCompositeOperation='overlay';x.translate(-ox,-oy);x.fillStyle=FX._pt;x.fillRect(0,0,w+96,h+96);x.restore()}catch(e){}},
 vign(x,w,h,s){try{if(W.CIN&&CIN.vgC){x.drawImage(CIN.vgC(w,h,s),0,0,w,h);return}}catch(e){}const g=x.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,Math.hypot(w,h)*.55);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${s})`);x.fillStyle=g;x.fillRect(0,0,w,h)},
 // filmes kamera: z nagyítás a (fx,fy) pont körül, ro dőlés, sh rázás; a kép széle nem lóg ki a [0,w]×[0,h] világból
 cam(x,w,h,z,fx,fy,ro,sh){z=Math.max(1,z);const hw=w/2/z,hh=h/2/z;fx=cl(fx,hw,w-hw);fy=cl(fy,hh,h-hh);const t=performance.now()/1000,sx=sh?(Math.sin(t*61)+Math.sin(t*37)*.6)*sh:0,sy=sh?(Math.cos(t*53)+Math.sin(t*29)*.6)*sh:0;
  x.translate(w/2+sx,h/2+sy);if(ro)x.rotate(ro);x.scale(z*(ro?1+Math.abs(ro)*.9:1),z*(ro?1+Math.abs(ro)*.9:1));x.translate(-fx,-fy)},
 flash(x,w,h,a,c){if(a<=0)return;x.fillStyle=c||'#fff';x.globalAlpha=cl(a,0,1);x.fillRect(0,0,w,h);x.globalAlpha=1},
 // címkártya (bal felső, a letterbox alatt): nagy, ritkított betűk + vékony vonal + alcím
 title(x,w,h,b,txt,sub,a,col){if(a<=0)return;const s=Math.min(w,h),fs=Math.round(cl(s*.07,18,40)),X=Math.max(16,w*.06),Y=b+fs*1.35;x.save();x.globalAlpha=cl(a,0,1);x.textAlign='left';
  x.font=`bold ${fs}px "Zilla Slab",Georgia,serif`;x.shadowColor='rgba(0,0,0,.9)';x.shadowBlur=10;x.fillStyle=col||'#f3d48a';let tw=x.measureText(txt).width;const mw=w-2*X;/* v7.81: hosszú cím (telefon, más nyelv) kisebb betűvel, hogy kiférjen */if(tw>mw){x.font=`bold ${Math.max(11,Math.floor(fs*mw/tw))}px "Zilla Slab",Georgia,serif`;tw=x.measureText(txt).width}x.fillText(txt,X+(1-a)*-20,Y);
  x.shadowBlur=0;x.fillStyle=col||'#f3d48a';x.fillRect(X,Y+fs*.28,Math.min(tw,w-2*X)*cl(a*1.4,0,1),2);
  if(sub){x.font=`600 ${Math.round(fs*.42)}px "JetBrains Mono",ui-monospace,monospace`;x.fillStyle='rgba(240,228,200,.9)';x.fillText(sub,X,Y+fs*.95)}x.restore()},
 // a játék saját géprajza (mach) – az origó a fúrófej, a test balra nyúlik (~13 K)
 mach(x,K,t,o){o=o||{};try{if(typeof mach!=='function')return;x.save();x.beginPath();x.rect(-K*13.8,-K*2.6,K*15.4,K*5.2);x.clip();/* a géprajz a világhoz tartozó kötelet/árnyékot is rajzol – csak a gép maradjon */x.scale(K,K);
  mach(x,{ts:t*1000,ph:t*.6,sp:o.sp!=null?o.sp:t*9,sk:3.2,dr:o.dr!==false,act:true,lit2:true,lw:()=>[0,0],GL:[],lamp:()=>{},dep:o.dep||0,heat:o.heat||0,ht:(typeof S!=='undefined'&&S.u?S.u.f:0),stroke:0,trk:t*.3,pv:0,grip:1,hyd:o.hyd||.2,alarm:o.alarm});x.restore()}catch(e){try{x.restore()}catch(_){}}},
 // kőzet-háttér rétegsávokkal (a mélység rétegszíneivel)
 rock(x,w,h,dep,dark){const L=typeof LY!=='undefined'?LY:null;let c1='#6b4a2a',c2='#4a3220';try{if(L&&L.length){let i=0;for(let k=0;k<L.length;k++)if(dep>=(L[k][0]||0))i=k;c1=L[i][4]||c1;c2=(L[Math.min(L.length-1,i+1)]||L[i])[4]||c2}}catch(e){}
  x.fillStyle=c1;x.fillRect(-2,-2,w+4,h+4);x.globalAlpha=.35;x.fillStyle=c2;for(let i=0;i<9;i++){const y=h*(i/9)+Math.sin(i*2.1)*h*.03;x.beginPath();x.moveTo(-2,y);for(let k=0;k<=8;k++)x.lineTo(k*w/8,y+Math.sin(k*1.3+i)*h*.02);x.lineTo(w+2,y+h*.04);x.lineTo(-2,y+h*.04);x.closePath();x.fill()}
  x.globalAlpha=1;x.fillStyle=`rgba(0,0,0,${dark==null?.45:dark})`;x.fillRect(-2,-2,w+4,h+4)},
 // vízszintes alagút a géppel (oldalnézet) – visszaadja a gép fejének helyét
 tunnel(x,w,h,t,o){o=o||{};const K=Math.min(w/19,h/9.5),cy=h*.52,hx=o.hx!=null?o.hx:w*.66;FX.rock(x,w,h,o.dep||0,.5);
  // v5.90: egyenetlen falú, a fúrófej formájára lekerekített végű járat (eddig éles sarkú téglalap volt)
  const tg=x.createLinearGradient(0,cy-K*2.6,0,cy+K*2.6);tg.addColorStop(0,'#120c08');tg.addColorStop(.5,'#2a1e14');tg.addColorStop(1,'#0d0906');x.fillStyle=tg;
  const ex=hx+K*.9,e0=ex-K*2.2,N=Math.max(6,Math.ceil((e0+2)/(K*1.4))),wy=(i,s)=>cy+s*K*2.6+(h1(i*3+(s>0?7:1))-.5)*K*.42;
  const pth=c=>{c.beginPath();c.moveTo(-2,wy(0,-1));for(let i=1;i<=N;i++)c.lineTo(-2+(e0+2)*i/N,wy(i,-1));c.bezierCurveTo(ex-K*.2,cy-K*2.6,ex+K*.25,cy-K*1.2,ex+K*.25,cy);c.bezierCurveTo(ex+K*.25,cy+K*1.2,ex-K*.2,cy+K*2.6,e0,wy(N,1));
   for(let i=N-1;i>=0;i--)c.lineTo(-2+(e0+2)*i/N,wy(i,1));c.closePath()};pth(x);x.fill();x.strokeStyle='rgba(0,0,0,.6)';x.lineWidth=2;x.stroke();
  // a fal pereme: halvány fény felül, mély árnyék alul
  x.save();x.clip();const sg=x.createLinearGradient(0,cy-K*2.8,0,cy+K*2.8);sg.addColorStop(0,'rgba(255,220,170,.1)');sg.addColorStop(.12,'rgba(0,0,0,0)');sg.addColorStop(.86,'rgba(0,0,0,0)');sg.addColorStop(1,'rgba(0,0,0,.45)');x.fillStyle=sg;x.fillRect(-2,cy-K*2.8,ex+K+2,K*5.6);x.restore();
  // lámpák a falon
  for(let i=0;i<4;i++){const lx=hx-K*(15+i*9);if(lx<-20)break;const g=x.createRadialGradient(lx,cy-K*2.2,0,lx,cy-K*2.2,K*3);g.addColorStop(0,'rgba(255,200,110,.35)');g.addColorStop(1,'rgba(255,200,110,0)');x.fillStyle=g;x.fillRect(lx-K*3,cy-K*5,K*6,K*6)}
  x.save();x.translate(hx,cy);FX.mach(x,K,t,o);x.restore();return{K,cy,hx,pth}},
 // repülő darabok (determinisztikus): kezdőpont, sebesség, gravitáció
 chunks(x,n,t,ox,oy,sp,g,col,sz,seed){for(let i=0;i<n;i++){const a=h1(i+seed)*6.2832,v=sp*(.35+h1(i+seed+3)),px=ox+Math.cos(a)*v*t,py=oy+Math.sin(a)*v*t*.8+g*t*t,s=sz*(.4+h1(i+seed+7));x.fillStyle=typeof col==='function'?col(i):col;
  x.save();x.translate(px,py);x.rotate(t*(3+h1(i)*6));x.fillRect(-s/2,-s/2,s,s*.75);x.restore()}},
 stalac(x,w,y0,K,seed,col){x.fillStyle=col||'#1c140e';for(let i=0;i<14;i++){const sx=w*h1(i+seed),l=K*(.6+h1(i+seed+2)*2.2);x.beginPath();x.moveTo(sx-K*.35,y0);x.lineTo(sx,y0+l);x.lineTo(sx+K*.35,y0);x.closePath();x.fill()}}
};

// ---------- a kisfilmek ----------
const TT={cave:'ISMERETLEN ÜREG',anom:'ISMERETLEN JEL',hell:'A POKOL KAPUJA',burst:'{i:warn} KŐZETKITÖRÉS',ign:'{i:blast} GÁZGYULLADÁS',water:'{i:drop} VÍZBETÖRÉS',slow:'{i:dot} LASSÍTOTT FELVÉTEL'};
const SC={
 // ---- barlang / anomália: a fal megreped, áttörés, majd a lámpafény feltárja az üreget ----
 cave:{d:7,f(x,w,h,t,o){const dep=o.dep||0;
  if(t<1.7){ // A) közeli: a fal reped, a fúrófej áttör
   x.save();FX.cam(x,w,h,1.25+t*.25,w*.5,h*.5,0,1+t*3);FX.rock(x,w,h,dep,.3);const cx=w*.5,cy=h*.5,k=cl(t/1.5,0,1);
   x.strokeStyle='rgba(10,6,4,.9)';x.lineWidth=2.2;for(let i=0;i<9;i++){const a=h1(i+11)*6.28;x.beginPath();x.moveTo(cx,cy);let px=cx,py=cy;for(let s=1;s<=5;s++){const r=Math.min(w,h)*.08*s*k;px=cx+Math.cos(a+Math.sin(s*3+i)*.3)*r;py=cy+Math.sin(a+Math.cos(s*2+i)*.3)*r;x.lineTo(px,py)}x.stroke()}
   const lg=x.createRadialGradient(cx,cy,0,cx,cy,Math.min(w,h)*.25*k);lg.addColorStop(0,o.glow||'rgba(160,230,255,.85)');lg.addColorStop(1,'rgba(0,0,0,0)');x.globalCompositeOperation='lighter';x.fillStyle=lg;x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over';
   FX.chunks(x,26,t*.7,cx,cy,Math.min(w,h)*.5,40,'#3a2a1a',6,3);x.restore();
   if(t>1.1&&t<1.2)CUT.once('crk',()=>{sfx('scr',.6,700,160,.5);sfx('clank',.5)});return}
  const u=t-1.7; // B) tág: az üreg, a gép a résben, a lámpafény végigsöpör
  CUT.once('reveal',()=>{sfx('ding');hum(70,140,4,.08,8)});
  // v5.90: álló (keskeny) kijelzőn függőleges kép – a gép felülről, lefelé fúrva töri át az üreg tetejét (eddig balról jött, és a nagy része kilógott)
  const pt=h>w*1.05;
  x.save();FX.cam(x,w,h,1.05+u*.06,pt?w*.5:w*(.42+u*.02),pt?h*(.42+u*.02):h*.5,0,u<.5?4*(1-u*2):0);
  FX.rock(x,w,h,dep,.72);const K=pt?Math.min(w/11,h/19):Math.min(w/19,h/9.5),cx=pt?w*.5:w*.62,cy=pt?h*.63:h*.52,rx=pt?w*.47:w*.5,ry=pt?h*.3:h*.36;
  x.fillStyle='#07060a';x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.fill();
  x.save();x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.clip();FX.stalac(x,w,cy-ry,K,5,'#17120e');SC.cave.inner(x,w,h,u,o,cx,cy,rx,ry,K);
  // lámpafény-kúp a gépből
  const hx=pt?cx:cx-rx+K*.5,hy=pt?cy-ry+K*.5:cy,rl=pt?ry*1.9:rx*1.7,sw=pt?Math.PI/2+Math.sin(u*.9)*.5:-.35+Math.sin(u*.9)*.45;x.globalCompositeOperation='lighter';const bg=x.createRadialGradient(hx,hy,0,hx,hy,rl*.95);bg.addColorStop(0,'rgba(255,236,190,.38)');bg.addColorStop(1,'rgba(255,236,190,0)');x.fillStyle=bg;
  x.beginPath();x.moveTo(hx,hy);x.arc(hx,hy,rl,sw-.28,sw+.28);x.closePath();x.fill();x.globalCompositeOperation='source-over';x.restore();
  x.save();x.translate(hx,hy);if(pt)x.rotate(Math.PI/2);FX.mach(x,K,t,{sp:t*2,dep});x.restore();
  FX.chunks(x,14,u*.6+.3,hx,hy,K*6,K*4,'#2a1e14',K*.3,9);x.restore()},
  inner(x,w,h,u,o,cx,cy,rx,ry,K){const ty=o.t||'ali',p=.5+.5*Math.sin(u*3);x.globalCompositeOperation='lighter';
   if(ty==='cry'){for(let i=0;i<11;i++){const bx=cx-rx*.8+rx*1.6*h1(i+2),by=cy+ry*(.35+.4*h1(i+4)),hh=K*(1.5+h1(i)*3.2),a=-.5+h1(i+9);x.fillStyle=i%2?`rgba(190,120,255,${.5+.3*p})`:`rgba(120,220,255,${.45+.3*p})`;x.save();x.translate(bx,by);x.rotate(a);x.beginPath();x.moveTo(-K*.4,0);x.lineTo(0,-hh);x.lineTo(K*.4,0);x.lineTo(0,K*.4);x.closePath();x.fill();x.restore()}}
   else if(ty==='lake'){const wy=cy+ry*.38;x.globalCompositeOperation='source-over';const g=x.createLinearGradient(0,wy,0,cy+ry);g.addColorStop(0,'#1d4f7a');g.addColorStop(1,'#061626');x.fillStyle=g;x.fillRect(cx-rx,wy,rx*2,ry);x.globalCompositeOperation='lighter';x.strokeStyle=`rgba(140,210,255,${.35+.2*p})`;x.lineWidth=1.5;for(let i=0;i<7;i++){const yy=wy+i*K*.45,o2=Math.sin(u*2+i)*K;x.beginPath();x.moveTo(cx-rx*.7+o2,yy);x.lineTo(cx+rx*.6+o2,yy);x.stroke()}
    for(let i=0;i<6;i++){const dx=cx-rx*.6+rx*1.2*h1(i+30),ph=(u*.8+h1(i))%1;x.fillStyle='rgba(160,220,255,.8)';x.fillRect(dx,cy-ry*.7+ph*(wy-cy+ry*.7),2,5)}}
   else if(ty==='fun'){for(let i=0;i<13;i++){const bx=cx-rx*.8+rx*1.6*h1(i+40),by=cy+ry*(.5+.3*h1(i+41)),s=K*(.5+h1(i+42)*1.1),g=.4+.4*Math.sin(u*2.5+i);x.fillStyle=`rgba(80,255,200,${g})`;x.beginPath();x.ellipse(bx,by-s*1.4,s,s*.55,0,Math.PI,0);x.fill();x.fillStyle=`rgba(200,255,230,${g*.6})`;x.fillRect(bx-s*.12,by-s*1.4,s*.24,s*1.4)}
    for(let i=0;i<24;i++){const ph=(u*.15+h1(i+50))%1;x.fillStyle=`rgba(140,255,210,${.6*(1-ph)})`;x.fillRect(cx-rx*.8+rx*1.6*h1(i+51)+Math.sin(u+i)*K,cy+ry*.6-ph*ry*1.2,2,2)}}
   else if(ty==='nuk'||ty==='wrk'){x.globalCompositeOperation='source-over';for(let i=0;i<16;i++){const bx=cx-rx*.75+rx*1.5*h1(i+60),s=K*(.4+h1(i+61)*.9),by=cy+ry*(.72-.2*h1(i+62));x.fillStyle=i%2?'#2b2019':'#3f3024';x.beginPath();x.moveTo(bx-s,by+s*.5);x.lineTo(bx-s*.4,by-s*.6);x.lineTo(bx+s*.7,by-s*.4);x.lineTo(bx+s,by+s*.5);x.closePath();x.fill()}x.globalCompositeOperation='lighter';x.strokeStyle=`rgba(255,120,40,${.3+.35*p})`;x.lineWidth=2;for(let i=0;i<12;i++){const a=h1(i+70)*6.28;x.beginPath();x.moveTo(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry);x.lineTo(cx+Math.cos(a+.12)*rx*.84,cy+Math.sin(a+.12)*ry*.84);x.lineTo(cx+Math.cos(a)*rx*.7,cy+Math.sin(a)*ry*.7);x.stroke()}}
   else if(ty==='sak'){x.globalCompositeOperation='source-over';const k=Math.min(rx/23,ry/12);if(W.SAKR)SAKR.draw(x,cx+k*2.5,cy,k,u)}
   else if(ty==='art'){x.globalCompositeOperation='source-over';for(let i=0;i<5;i++){const bx=cx-rx*.55+i*rx*.28,ch=ry*(.9+.15*h1(i)),by=cy+ry*.62;x.fillStyle='#4a3a28';x.fillRect(bx-K*.45,by-ch,K*.9,ch);x.fillStyle='#5c4a34';x.fillRect(bx-K*.65,by-ch,K*1.3,K*.35);x.fillRect(bx-K*.65,by-K*.35,K*1.3,K*.35)}
    x.globalCompositeOperation='lighter';x.fillStyle=`rgba(255,190,90,${.35+.4*p})`;x.font=`bold ${Math.round(K*.8)}px "Zilla Slab",Georgia,serif`;x.textAlign='center';const gl='ᚠᚢᚦᚨᚱᚲᚷᚹ';for(let i=0;i<4;i++)x.fillText(gl[(i*3)%8]+gl[(i*5+1)%8],cx-rx*.41+i*rx*.28,cy);x.textAlign='left'}
   else{ // idegen lelet / ismeretlen jel: fekete monolit cián rúnákkal, lüktető gyűrű
    x.globalCompositeOperation='source-over';const mx=cx+rx*.2,my=cy+ry*.6,mh=ry*1.05;x.fillStyle='#050608';x.fillRect(mx-K*.9,my-mh,K*1.8,mh);x.globalCompositeOperation='lighter';
    x.fillStyle=`rgba(90,230,255,${.4+.5*p})`;for(let i=0;i<7;i++)x.fillRect(mx-K*.35+((i*7)%3)*K*.3,my-mh+K*(.7+i*.9),K*.22,K*.5);
    for(let r=0;r<3;r++){const rr=((u*.5+r/3)%1);x.strokeStyle=`rgba(120,240,255,${.6*(1-rr)})`;x.lineWidth=2;x.beginPath();x.ellipse(mx,my-mh*.5,rr*rx*.9,rr*ry*.5,0,0,7);x.stroke()}}
   x.globalCompositeOperation='source-over'}},
 // ---- a Pokol kapuja ----
 hell:{d:8,f(x,w,h,t,o){
  if(t<1.8){x.save();FX.cam(x,w,h,1.3+t*.3,w*.5,h*.5,0,2+t*4);FX.rock(x,w,h,o.dep||6660,.35);const cx=w*.5,cy=h*.5,k=cl(t/1.6,0,1);
   x.strokeStyle=`rgba(255,${120+80*k|0},30,${.4+.6*k})`;x.lineWidth=3;x.shadowColor='#ff6a1a';x.shadowBlur=14;for(let i=0;i<10;i++){const a=h1(i+21)*6.28;x.beginPath();x.moveTo(cx,cy);for(let s=1;s<=5;s++){const r=Math.min(w,h)*.09*s*k;x.lineTo(cx+Math.cos(a+Math.sin(s*3+i)*.3)*r,cy+Math.sin(a+Math.cos(s*2+i)*.3)*r)}x.stroke()}
   x.shadowBlur=0;FX.flash(x,w,h,k*.25,'#ff5010');x.restore();CUT.once('rum',()=>{hum(30,55,5,.16,9);sfx('scr',.8,300,80,.6)});return}
  const u=t-1.8;CUT.once('gate',()=>{sfx('hiss',.8);sfx('clank',.7);hum(40,80,6,.14,9)});
  const pt=h>w*1.05;/* v5.90: álló kijelzőn a kapu középen, a gép elöl, teljes hosszában */
  x.save();FX.cam(x,w,h,1.02+u*(pt?.045:.09),pt?w*.5:w*.55,pt?h*.58:h*(.5-u*.008),0,1.2);
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1a0503');g.addColorStop(.6,'#5a1406');g.addColorStop(1,'#ff6a1a');x.fillStyle=g;x.fillRect(-2,-2,w+4,h+4);
  // a kapu: hatalmas kőív, szarvakkal, izzó belsővel
  const gx=pt?w*.5:w*.6,gy=pt?h*.66:h*.78,gw=Math.min(pt?w*.52:w*.34,h*.42),gh=gw*1.35,p=.5+.5*Math.sin(u*4);
  const ig=x.createRadialGradient(gx,gy-gh*.45,0,gx,gy-gh*.45,gw*.9);ig.addColorStop(0,`rgba(255,250,200,${.85+.15*p})`);ig.addColorStop(.4,'rgba(255,140,30,.9)');ig.addColorStop(1,'rgba(120,10,0,.2)');x.fillStyle=ig;x.beginPath();x.moveTo(gx-gw*.42,gy);x.lineTo(gx-gw*.42,gy-gh*.6);x.quadraticCurveTo(gx,gy-gh*1.08,gx+gw*.42,gy-gh*.6);x.lineTo(gx+gw*.42,gy);x.closePath();x.fill();
  x.fillStyle='#1a0a06';x.strokeStyle='#000';x.lineWidth=2;x.beginPath();x.moveTo(gx-gw*.7,gy);x.lineTo(gx-gw*.58,gy-gh*.7);x.quadraticCurveTo(gx,gy-gh*1.3,gx+gw*.58,gy-gh*.7);x.lineTo(gx+gw*.7,gy);x.lineTo(gx+gw*.42,gy);x.lineTo(gx+gw*.42,gy-gh*.6);x.quadraticCurveTo(gx,gy-gh*1.08,gx-gw*.42,gy-gh*.6);x.lineTo(gx-gw*.42,gy);x.closePath();x.fill();x.stroke();
  for(const s of[-1,1]){x.beginPath();x.moveTo(gx+s*gw*.45,gy-gh*.92);x.quadraticCurveTo(gx+s*gw*.95,gy-gh*1.2,gx+s*gw*.8,gy-gh*1.5);x.quadraticCurveTo(gx+s*gw*.7,gy-gh*1.15,gx+s*gw*.3,gy-gh*.98);x.fill()}
  x.fillStyle=`rgba(255,120,30,${.5+.4*p})`;for(let i=0;i<9;i++){const a=Math.PI*(1.1+i*.1);x.fillRect(gx+Math.cos(a)*gw*.62-3,gy-gh*.55+Math.sin(a)*gh*.62-3,6,6)}
  // lávató + parázs
  x.fillStyle='#ff7a1a';x.fillRect(-2,gy,w+4,h-gy+2);x.fillStyle='rgba(255,230,120,.7)';for(let i=0;i<10;i++){const lx=(h1(i+60)*w+u*20*(i%2?1:-1))%w;x.fillRect(lx,gy+4+i*3,w*.08,2)}
  x.globalCompositeOperation='lighter';for(let i=0;i<46;i++){const ph=(u*(.25+h1(i+70)*.3)+h1(i+71))%1;x.fillStyle=`rgba(255,${150+90*h1(i)|0},60,${.9*(1-ph)})`;x.fillRect(w*h1(i+72)+Math.sin(u*2+i)*12,gy-ph*h*.9,2.4,2.4)}x.globalCompositeOperation='source-over';
  // a gép sziluettje az előtérben (balra), a hőségben
  const K=pt?w/24:Math.min(w/19,h/9.5);x.save();x.translate(pt?w*.5+K*6.1:w*.32,pt?gy+(h-gy)*.3:gy-K*2.1);FX.mach(x,K,t,{sp:t*1.5,heat:1,alarm:1});x.restore();
  x.restore();FX.flash(x,w,h,.12+.08*Math.sin(u*9),'#ff3a00')}},
 // ---- kőzetkitörés: a mennyezet kidomborodik és robban, lassítva repülnek a kövek ----
 burst:{d:5,f(x,w,h,t,o){const sl=t<1?t:t<2.6?1+(t-1)*.35:1.56+(t-2.6);/* lassítás a robbanás után */
  x.save();FX.cam(x,w,h,(t<1?1.15+t*.2:1.35-(t-1)*.05)*CUT.pz(w,h),w*.6,h*.45,t<1?0:.03*Math.sin(t*2),t<1?t*2:t<1.4?9:2.5);
  const r=FX.tunnel(x,w,h,t,{dep:o.dep||0,alarm:t>1?1:0,sp:t*9});const bx=r.hx-r.K*5,by=r.cy-r.K*2.6;
  if(t<1){const k=t;x.fillStyle='#2a1c10';x.beginPath();x.ellipse(bx,by,r.K*3*k,r.K*1.2*k,0,0,Math.PI);x.fill();x.strokeStyle='rgba(0,0,0,.8)';x.lineWidth=2;for(let i=0;i<6;i++){x.beginPath();x.moveTo(bx,by);x.lineTo(bx+(h1(i)-.5)*r.K*7*k,by-r.K*(1+h1(i+1))*k);x.stroke()}}
  else{const u=sl-1;CUT.once('boom',()=>{sfx('scr',.9,140,40,.9,1);sfx('clank',.8);sfx('alarm3')});FX.chunks(x,40,u,bx,by,r.K*9,r.K*7,i=>i%3?'#4a3220':'#6b4a2a',r.K*.7,17);
   x.fillStyle=`rgba(120,95,70,${cl(.7-u*.25,0,.7)})`;for(let i=0;i<10;i++){x.beginPath();x.arc(bx+(h1(i+5)-.5)*r.K*8*Math.min(1,u),by+r.K*(1+u*1.5*h1(i)),r.K*(1+u*1.8),0,7);x.fill()}}
  x.restore();if(t>1)FX.flash(x,w,h,cl(1-(t-1)*3,0,1));if(t>1.2)FX.flash(x,w,h,.14*(.5+.5*Math.sin(t*14)),'#ff1a00')}},
 // ---- gázgyulladás: zöldes gázfelhő, szikra, végigcsapó tűzgolyó ----
 ign:{d:5,f(x,w,h,t,o){x.save();FX.cam(x,w,h,1.2*CUT.pz(w,h),w*.55,h*.5,0,t>1?Math.max(0,6-(t-1)*2.5):.6);const r=FX.tunnel(x,w,h,t,{dep:o.dep||0,alarm:t>1?1:0,hx:w*.78});
  const K=r.K,cy=r.cy;if(t<1.1){x.fillStyle=`rgba(170,210,90,${.22+.1*Math.sin(t*5)})`;for(let i=0;i<9;i++){x.beginPath();x.arc(r.hx-K*(2+i*2.3)+Math.sin(t+i)*K,cy-K*(1-h1(i)*.8),K*(1.4+h1(i+3)),0,7);x.fill()}
   if(t>.85){x.fillStyle='#fff6c0';x.beginPath();x.arc(r.hx-K*.4,cy-K*.5,K*.35*(1+Math.sin(t*80)),0,7);x.fill()}}
  else{const u=t-1.1;CUT.once('ign',()=>{sfx('scr',.8,900,120,.8,1);sfx('hiss',.9);sfx('alarm3')});const fx=r.hx-u*K*14;x.globalCompositeOperation='lighter';
   for(let i=0;i<26;i++){const a=h1(i+80)*6.28,rr=K*(1+h1(i+81)*2.6)*(1+u*.6),px=lerp(r.hx,fx,h1(i+82))+Math.cos(a)*rr*.6,py=cy+Math.sin(a)*rr*.45;const g=x.createRadialGradient(px,py,0,px,py,rr);g.addColorStop(0,`rgba(255,240,180,${cl(.9-u*.25,0,.9)})`);g.addColorStop(.5,`rgba(255,120,20,${cl(.6-u*.15,0,.6)})`);g.addColorStop(1,'rgba(120,20,0,0)');x.fillStyle=g;x.fillRect(px-rr,py-rr,rr*2,rr*2)}
   x.globalCompositeOperation='source-over';x.fillStyle=`rgba(30,26,24,${cl((u-1.4)*.5,0,.65)})`;x.fillRect(-2,cy-K*2.6,w+4,K*5.2)}
  x.restore();if(t>1.1)FX.flash(x,w,h,cl(1-(t-1.1)*2.5,0,1),'#fff2c0')}},
 // ---- vízbetörés: a fal megreped, sugárban tör be a víz, emelkedik a vízszint ----
 water:{d:5,f(x,w,h,t,o){x.save();FX.cam(x,w,h,1.25*CUT.pz(w,h),w*.52,h*.5,0,t>.7?2.2:t*2);const r=FX.tunnel(x,w,h,t,{dep:o.dep||0,alarm:t>.7?1:0,sp:t*4});const K=r.K,cy=r.cy;
  const jx=r.hx-K*6,jy=cy-K*2.6;x.strokeStyle='rgba(0,0,0,.85)';x.lineWidth=2;for(let i=0;i<5;i++){x.beginPath();x.moveTo(jx,jy);x.lineTo(jx+(h1(i+90)-.5)*K*5*cl(t*1.5,0,1),jy-K*(.5+h1(i+91))*cl(t*1.5,0,1));x.stroke()}
  if(t>.7){const u=t-.7;CUT.once('wat',()=>{sfx('hiss',1);sfx('alarm3')});x.fillStyle='rgba(150,210,255,.85)';
   for(let j=0;j<3;j++)for(let i=0;i<34;i++){const ph=((u*1.4+i/34)%1),vx=(j-1)*K*2.2+(h1(i+j*40)-.5)*K,px=jx+K*(j-1)*1.4+vx*ph*2,py=jy+ph*K*7+ph*ph*K*4;x.fillRect(px,py,2.4,4)}
   const lv=cl(u/3.2,0,1)*K*3.4,wy=cy+K*2.6-lv;const g=x.createLinearGradient(0,wy,0,cy+K*2.6);g.addColorStop(0,'rgba(60,140,210,.75)');g.addColorStop(1,'rgba(10,40,80,.9)');const we=r.hx+K*1.2;x.save();if(r.pth){r.pth(x);x.clip()}/* a víz a járat falain belül marad */x.fillStyle=g;x.beginPath();x.moveTo(-2,wy);for(let k=0;k<=16;k++)x.lineTo(k*we/16,wy+Math.sin(k*1.3+u*5)*3);x.lineTo(we,cy+K*3);x.lineTo(-2,cy+K*3);x.closePath();x.fill();x.restore();
   x.fillStyle='rgba(220,240,255,.7)';for(let i=0;i<16;i++){const ph=(u*.7+h1(i+95))%1;x.beginPath();x.arc((r.hx+K*.6)*h1(i+96),cy+K*2.4-ph*lv,1.5+h1(i)*2,0,7);x.fill()}}
  x.restore();x.fillStyle='rgba(20,80,160,.12)';x.fillRect(0,0,w,h)}}
};
// ---- lassított felvétel fúrás közben: a fúrófej közelről, 1/8-os sebességgel – forgács, szikra, por ----
SC.slow={d:5.6,f(x,w,h,t,o){const sl=t/8,z=(1.55+Math.min(1,t/5)*.9)*CUT.pz(w,h);
 x.save();const K0=Math.min(w/19,h/9.5);FX.cam(x,w,h,z,w*.66+K0*1.2,h*.52,.012*Math.sin(t*.7),.25);
 const r=FX.tunnel(x,w,h,sl*3,{dep:o.dep||0,sp:sl*14,heat:.35});const K=r.K,hx=r.hx+K*.55,hy=r.cy;
 CUT.once('slow',()=>{sfx('scr',.35,60,25,.7,1)});
 // kőzetfal a fej előtt, repedésekkel
 x.fillStyle='rgba(0,0,0,.25)';x.fillRect(hx+K*.15,hy-K*2.6,w,K*5.2);x.strokeStyle='rgba(0,0,0,.55)';x.lineWidth=1.4;
 for(let i=0;i<7;i++){const a=(i/7-.5)*2.6+Math.sin(i*3.1)*.2,L=K*(1.2+h1(i+40)*2.2)*Math.min(1,t/2.5);x.beginPath();x.moveTo(hx+K*.2,hy+(h1(i+41)-.5)*K*2.4);x.lineTo(hx+K*.2+Math.cos(a)*L,hy+(h1(i+41)-.5)*K*2.4+Math.sin(a)*L);x.stroke()}
 // izzó érintkezési pont
 x.save();x.globalCompositeOperation='lighter';{const g=x.createRadialGradient(hx,hy,0,hx,hy,K*1.8);g.addColorStop(0,'rgba(255,210,120,.55)');g.addColorStop(1,'rgba(255,120,30,0)');x.fillStyle=g;x.fillRect(hx-K*2,hy-K*2,K*4,K*4)}
 // szikrák: hosszú, lassan úszó csíkok
 for(let i=0;i<26;i++){const u=((t*.16+h1(i+60))%1),a=Math.PI+(h1(i+61)-.5)*2.4,v=K*(3+h1(i+62)*5),px=hx+Math.cos(a)*v*u,py=hy+Math.sin(a)*v*u+K*1.2*u*u,L=K*.5;
  x.strokeStyle=`rgba(255,${190+h1(i)*60|0},90,${(1-u)*.9})`;x.lineWidth=1.6;x.beginPath();x.moveTo(px,py);x.lineTo(px-Math.cos(a)*L,py-Math.sin(a)*L);x.stroke()}
 x.restore();
 // forgács: hullámokban kiszakadó kőzetdarabok (lassan forognak, lassan hullanak)
 let rc1='#6b4a2a',rc2='#a07a4e';try{const L=layer(o.dep||0);rc1=L[4]||rc1;rc2=typeof mix==='function'?mix(rc1,'#ffffff',.35):rc2}catch(e){}
 const rc3=typeof mix==='function'?mix(rc1,'#000000',.45):'#2a1c10';for(let k=0;k<5;k++){const u=((t*.2+k/5)%1)*1.5;FX.chunks(x,24,u,hx+K*.2,hy+(h1(k+80)-.5)*K*1.6,K*2.8,K*1.1,i=>i%3===0?rc2:i%3===1?rc1:rc3,K*.13,30+k*11)}
 // por: lassan táguló felhők
 for(let i=0;i<9;i++){const u=((t*.12+h1(i+90))%1);x.fillStyle=`rgba(150,125,95,${(1-u)*.22})`;x.beginPath();x.arc(hx-K*(.4+u*2.4)*h1(i+91),hy+(h1(i+92)-.5)*K*2*u,K*(.4+u*1.6),0,7);x.fill()}
 x.restore();
 // „kamera” keret: REC, 1/8×, időkód
 const b=Math.round(h*.115);x.save();x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=2;const m=18,cl2=22;for(const[cx,cy,sx,sy]of[[m,b+m,1,1],[w-m,b+m,-1,1],[m,h-b-m,1,-1],[w-m,h-b-m,-1,-1]]){x.beginPath();x.moveTo(cx,cy+sy*cl2);x.lineTo(cx,cy);x.lineTo(cx+sx*cl2,cy);x.stroke()}
 x.font='bold 13px "JetBrains Mono",ui-monospace,monospace';x.textAlign='right';x.fillStyle=Math.sin(t*5)>0?'#ff3b2f':'rgba(255,59,47,.25)';x.beginPath();x.arc(w-m-104,b+m+22,5,0,7);x.fill();x.fillStyle='#fff';x.fillText('REC · 1/8×',w-m-8,b+m+27);
 x.textAlign='left';x.fillStyle='rgba(255,255,255,.75)';const fr=Math.floor(t*240);x.fillText('00:00:'+String(Math.floor(fr/240*8)%60).padStart(2,'0')+':'+String(fr%240).padStart(3,'0'),m+8,h-b-m-8);x.restore()}};
SC.anom=SC.cave;

/* v7.16 (tulajdonosi döntés): nincs kisfilm – barlangba érve vagy váratlan eseménynél (kőzetkitörés, gázgyulladás, anomália, Pokol) a játék
   megy tovább; a felfedezés üzenete, jutalma és hangja megmarad. A jelenetek kódja megmarad, de OFF mellett egyik sem indul. */
const CUT={OFF:true,gen:0,err:'',on:false,k:'',o:null,t0:0,el:null,cv:null,last:{},lastAny:0,snd:{},fx:FX,SC,TT,
 pz(w,h){return h>w*1.2?1.35:1},/* álló telefonon közelebbi kép az alagútban */
 enabled(){if(CUT.OFF)return false;try{return !(S.set&&S.set.cut===0)}catch(e){return true}},
 once(k,f){if(CUT.snd[k])return;CUT.snd[k]=1;try{f()}catch(e){}},
 can(k){if(!SC[k]||CUT.on||typeof document==='undefined'||!document.body||!document.createElement)return false;if(!CUT.enabled())return false;if(W.INTRO&&INTRO.on)return false;
  try{if(document.hidden||document.getElementById('mm'))return false}catch(e){return false}const n=Date.now(),cd=CUT.CD[k]||90000;if(n-(CUT.last[k]||0)<cd||n-CUT.lastAny<15000)return false;if(CUT.first[k]&&n-CUT.first[k]<cd)return false;return true},
 // jelenetenkénti várakozási idő: a vízbetörés-film ritkán (a veszély maga ettől még megtörténik), a lassított fúrás 6 percenként legfeljebb
 CD:{water:900000,ign:300000,burst:300000,slow:360000},first:{},
 // a szimuláció szüneteltetése: a sim() a kisfilm alatt csak az órát lépteti (S.t), így utána nem „pótol" időt
 hold(){try{const o=W.sim;if(typeof o!=='function'||o._cut)return;const nw=function(){if(CUT.on){try{S.t=Date.now()}catch(e){}return}return o.apply(this,arguments)};nw._cut=1;W.sim=nw}catch(e){}},
 play(k,o){if(!CUT.can(k))return false;CUT.hold();const n=Date.now();CUT.last[k]=n;if(!CUT.first[k])CUT.first[k]=n;CUT.lastAny=n;CUT.on=true;CUT.k=k;CUT.o=Object.assign({dep:(typeof S!=='undefined'?S.depth||0:0)},o||{});CUT.snd={};CUT.t0=performance.now();
  const el=document.createElement('div');el.id='cutOv';el.innerHTML='<canvas id="cutCv"></canvas><div id="cutSub"></div><button class="du-btn du-btn--secondary du-btn--compact" id="cutSkip" aria-label="Kihagyás">{i:skip}</button>';document.body.appendChild(el);CUT.el=el;CUT.cv=el.querySelector('canvas');
  el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(performance.now()-CUT.t0>400)CUT.end()});
  const sub=el.querySelector('#cutSub');if(sub){sub.textContent=L(CUT.o.txt||'');setTimeout(()=>{try{sub.classList.add('in')}catch(e){}},SC[k]===SC.cave||k==='hell'?1900:900)}
  try{if(W.FEEL)FEEL.hap([20,40,20])}catch(e){}
  const gen=++CUT.gen,loop=ts=>{if(!CUT.on||gen!==CUT.gen)return;/* egy korábbi kisfilm ciklusa nem fut tovább */try{CUT.frame(ts)}catch(e){CUT.err=String(e&&e.stack||e);try{DBG.err='cutscene: '+(e.message||e)}catch(_){}CUT.end();return}requestAnimationFrame(loop)};requestAnimationFrame(loop);return true},
 end(){if(!CUT.on)return;CUT.on=false;const el=CUT.el;CUT.el=null;CUT.cv=null;try{S.t=Date.now()}catch(e){}if(el){el.classList.add('out');setTimeout(()=>{try{el.remove()}catch(e){}},450)}},
 frame(ts){const c=CUT.cv;if(!c)return;const dp=Math.min(2,W.devicePixelRatio||1)*((W.Gov&&Gov.q<1)?.75:1),w=c.clientWidth||innerWidth,h=c.clientHeight||innerHeight;
  if(c.width!==Math.round(w*dp)||c.height!==Math.round(h*dp)){c.width=Math.round(w*dp);c.height=Math.round(h*dp)}
  const sc=SC[CUT.k],t=Math.max(0,(ts-CUT.t0)/1000);/* az első rAF időbélyeg a play() előtti is lehet */if(t>=sc.d){CUT.end();return}const x=c.getContext('2d');x.setTransform(dp,0,0,dp,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';
  x.fillStyle='#000';x.fillRect(0,0,w,h);sc.f(x,w,h,t,CUT.o);x.setTransform(dp,0,0,dp,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';
  FX.vign(x,w,h,.6);FX.grain(x,w,h,.09);
  const bk=Math.min(1,t/.35,(sc.d-t)/.35),b=FX.bars(x,w,h,bk);
  const o=CUT.o,ta=cl((t-(sc===SC.cave||CUT.k==='hell'?1.9:.8))/.5,0,1)*cl((sc.d-.6-t)/.5,0,1);
  const cv=CUT.k==='cave'||CUT.k==='anom',ttl=cv?(o.ic?o.ic+' ':'')+L(o.n||TT[CUT.k]).toUpperCase()/* v7.81: az ikonjelölő ({i:név}) nem nagybetűsödhet */:L(TT[CUT.k]);
  FX.title(x,w,h,b,ttl,(cv?L(TT[CUT.k])+' · ':'')+Math.round(o.dep||0).toLocaleString(typeof I18N!=='undefined'?I18N.loc:'hu-HU')+' m',ta,CUT.k==='hell'?'#ffb070':CUT.k==='water'?'#bfe4ff':null);
  FX.flash(x,w,h,Math.max(t<.25?1-t/.25:0,t>sc.d-.3?(t-(sc.d-.3))/.3:0),'#000')}
};
W.CUT=CUT;
// vízszintes értesítő sáv (szöveg, nem kisfilm): a képernyő teljes szélességében, minden HUD-elem fölött, ~6 mp-ig; a játék nem áll meg
const BAN={txt:'',t0:0,D:6000,tm:0,
 el(){try{let e=document.getElementById('wBan');if(!e&&document.createElement&&document.body){e=document.createElement('div');e.id='wBan';e.setAttribute('role','status');e.setAttribute('aria-live','polite');document.body.appendChild(e);
   const st=document.createElement('style');st.textContent='#wBan{position:fixed;left:0;right:0;top:22vh;z-index:9500;pointer-events:none;padding:9px 14px;text-align:center;font:700 14px/1.35 var(--hd-font);color:#e8f6ff;background:rgba(6,14,24,.9);border-top:2px solid var(--c,#4fb4ff);border-bottom:2px solid var(--c,#4fb4ff);box-shadow:0 0 18px rgba(79,180,255,.35);opacity:0;transform:scaleY(.6);transition:opacity .25s,transform .25s}#wBan.on{opacity:1;transform:none}';(document.head||document.body).appendChild(typeof LAYER==='function'?LAYER(st):st)}return e}catch(e){return null}},
 show(t,c){BAN.txt=t;BAN.t0=Date.now();const e=BAN.el();if(!e)return;try{e.textContent=W.I18N?I18N.tr(t):t;if(e.style&&e.style.setProperty)e.style.setProperty('--c',c||'#4fb4ff');e.classList.add('on');clearTimeout(BAN.tm);BAN.tm=setTimeout(()=>{try{e.classList.remove('on')}catch(_){}BAN.txt=''},BAN.D)}catch(_){}},
 // a képkocka-kampó csak a lejárt sávot takarítja (a rajz HTML, nem a vásznon)
 draw(){if(BAN.txt&&Date.now()-BAN.t0>BAN.D){BAN.txt='';try{const e=document.getElementById('wBan');if(e)e.classList.remove('on')}catch(_){}}}};
W.BAN=BAN;
// ---- események ----
if(W.on){
 on('gm.burst',()=>{try{CUT.play('burst',{txt:'Kőzetkitörés! A feszültség alatt álló kőzet berobbant a járatba – a páncél sérült.'})}catch(e){}});
 on('drv.ign',()=>{try{CUT.play('ign',{txt:'Gázgyulladás! A metán berobbant, a láng végigcsapott a járaton.'})}catch(e){}});
 {let li=-1,dt0=0;const LINES=['Lassított felvétel: a vágóélek egyenként harapnak a kőzetbe.','Ezredmásodpercek alatt: a forgács szétrepül, a szikrák kihunynak.','Közelről: a fúrófej minden fordulattal csak milliméternyit halad.','Így még sosem láttad: a kőzet porrá őrlődik a vágóélek alatt.'];let ln=0;
  on('frame',dt=>{try{if(typeof S==='undefined'||CUT.on)return;if(S.mode!=='drill'||S.st==='idle'||!(S.depth>8)){dt0=0;return}dt0+=+dt||0;let l=-1;try{l=LY.indexOf(layer(S.depth))}catch(e){}
   const nl=li>=0&&l!==li;li=l;if((nl||dt0>300)&&S.set&&S.set.slowmo===1&&CUT.can('slow')){/* v5.85: a lassított felvétel alapból KI (megállította a játékot) – csak S.set.slowmo=1 esetén */dt0=0;CUT.play('slow',{txt:LINES[ln++%LINES.length],dep:S.depth})}}catch(e){}})}
 // vízbetörés: NEM kisfilm, csak egy vízszintes értesítő sáv a játéktér tetején (a játék megy tovább)
 if(W.on)on('hud',V=>{try{BAN.draw(V)}catch(e){}});
 /* v5.93: a vízbetörés-sáv kikapcsolva (zavaróan gyakran ismétlődött); a BAN-sáv más célra megmarad */
}
})(typeof window!=='undefined'?window:globalThis);
