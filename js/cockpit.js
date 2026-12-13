/* DrillUp Core Quest – FÜLKE-NÉZET (v5.72): a kezelők a vezetőfülkében ülnek, az űrsikló pilótafülkéjének mintájára.
   Az elrendezés a NASA űrsikló-dokumentációi szerint (Shuttle Crew Operations Manual, SP-504):
    • hat elülső ablak széles sávban, felettük a mennyezeti (O) kapcsolópanel, alattuk a vakítás elleni perem a figyelmeztető lámpákkal,
    • középen (F) három zöld foszforos CRT-kijelző két billentyűzettel, bal oldalt a parancsnok (L), jobb oldalt a pilóta (R) műszerei,
    • alul a középkonzol (C) a botkormánnyal és a karokkal, két ülés: parancsnok balra, pilóta jobbra.
   Az ablakon át a valós helyzet látszik (felszín: égbolt és terep; mélyben: a kőzetfal a fúrófej előtt, szikrák, por; lávában: izzás).
   A kijelzők élő adatot mutatnak (mélység, sebesség, réteg, hő, nyomás, üzemanyag, páncél, rakomány). A kezelőpult (kar, RPM) közben is használható.
   Ki/be: a 🧑‍🚀 gomb (a bal oldali gombsorban) vagy a C billentyű. A rajz külön vásznon, ~30 fps-sel, a statikus részek gyorsítótárból. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('cockpit');
const cl=(v,a,b)=>v<a?a:v>b?b:v,TAU=Math.PI*2;
const tr=s=>{try{return W.I18N&&I18N.tr?I18N.tr(s):s}catch(e){return s}};
const h1=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const CK={on:false,cv:null,st:null,lt:0,t:0,sp:[],bg:null,bgK:'',pd:0,pdT:0,rate:0,hx:0,day:1,
 // ---- adatok a játékból (mind védetten) ----
 dat(){const o={d:0,x:0,st:'idle',hp:100,fuel:0,fmax:1,cg:0,cmax:1,L:'',Lc:'#7f4e1f',Li:0,T:15,P:0,rpm:0,en:0,lava:0,cave:0,hl:1200,surf:1};
  try{o.d=S.depth||0;o.x=S.x||0;o.st=S.st;o.hp=S.hp;o.en=S.en?1:0;o.surf=o.d<2?1:0}catch(e){}
  try{o.fuel=S.fuel;o.fmax=tank()}catch(e){}try{o.cg=Object.values(S.cg||{}).reduce((a,b)=>a+(+b||0),0);o.cmax=cap()}catch(e){}
  try{const i=LY.findIndex(l=>o.d>=l[1]&&o.d<l[2]);const k=i<0?LY.length-1:i;o.Li=k;o.L=LY[k][0];o.Lc=LY[k][4]}catch(e){}
  try{o.T=lerp(TT,o.d);o.P=lerp(PT,o.d)}catch(e){}try{o.rpm=W.ENG?cl(ENG.rpm||0,0,1.2):0}catch(e){}
  try{o.lava=W.LAVA&&LAVA.in()?1:0}catch(e){}try{o.cave=W.CAV&&CAV.edge&&o.d>3&&CAV.edge(o.x,o.d)?1:0}catch(e){}try{o.hl=H[S.u.h][1]}catch(e){}return o},
 // ---- ki/be ----
 toggle(v){const on=v==null?!CK.on:!!v;if(on===CK.on)return;CK.on=on;try{document.body.classList.toggle('ckon',on)}catch(e){}
  if(on){CK.mk();CK.t=0;try{if(typeof toast==='function'&&!CK.hinted){CK.hinted=1;toast(tr('🧑‍🚀 Fülke-nézet – a kezelőpult közben is működik · C vagy a gomb: vissza'))}}catch(e){}}
  else if(CK.cv)CK.cv.style.display='none';try{if(W.clk)clk(on?620:420)}catch(e){}},
 mk(){const st=document.getElementById('stage');if(!st)return;let c=CK.cv;if(!c){c=document.createElement('canvas');c.id='ckv';st.appendChild(c);CK.cv=c}c.style.display='block'},
 btn(){if(typeof document==='undefined'||!document.getElementById)return;const st=document.getElementById('stage');if(!st)return;let b=document.getElementById('ckBtn');
  if(!b){b=document.createElement('button');b.id='ckBtn';b.setAttribute('aria-label',tr('Fülke-nézet'));b.title=tr('Fülke-nézet (C)');b.onpointerdown=e=>{e.preventDefault();e.stopPropagation()};b.onclick=e=>{e.preventDefault();e.stopPropagation();CK.toggle()};st.appendChild(b)}
  const show=typeof tab!=='undefined'&&tab===0&&!(W.CIN&&CIN.on);b.style.display=show?'':'none';b.classList.toggle('on',CK.on)},
 // ---- rajz ----
 frame(dt){if(!CK.on||!CK.cv)return;if(typeof tab!=='undefined'&&tab!==0){CK.toggle(false);return}
  const now=performance.now();if(now-CK.lt<30)return;const ddt=Math.min(.1,(now-(CK.lt||now))/1000)||.03;CK.lt=now;CK.t+=ddt;
  const c=CK.cv,dpr=Math.min(2,W.devicePixelRatio||1),w=c.clientWidth|0,h=c.clientHeight|0;if(w<40||h<40)return;
  // a fülke a kezelőpult (dock) fölé igazodik: a pult takarja az üléseket, a kijelzők és a fejek fölötte látszanak
  const H0=h;if(now-(CK.hvT||0)>500||!CK.hv){CK.hvT=now;let hv=h;try{const dk=document.querySelector('.dock.hudB');if(dk&&dk.offsetParent!==null){const a=dk.getBoundingClientRect(),b=c.getBoundingClientRect();if(a.top>b.top+60)hv=a.top-b.top}}catch(e){}CK.hv=hv}
  const hc=Math.round(cl(CK.hv/.8,H0*.5,H0));
  if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
  const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle='#1c2026';x.fillRect(0,0,w,H0);const D=CK.dat();{const h=hc;
  // mélységváltozás → sebesség (m/s), simítva
  const pd=CK.pd;CK.pd=D.d;const hx=CK.hx;CK.hx=D.x;const r=Math.abs(D.d-pd)/ddt+Math.abs(D.x-hx)/ddt;CK.rate+=(cl(isFinite(r)?r:0,0,40)-CK.rate)*Math.min(1,ddt*3);
  const mv=D.st!=='idle'?1:0,drill=mv&&!D.surf,vib=(drill?1.6:mv?.7:.15)*(.5+D.rpm*.6);
  x.save();const sx=(Math.sin(CK.t*41)+Math.sin(CK.t*67))*vib*.6,sy=(Math.sin(CK.t*53)+Math.sin(CK.t*29))*vib*.6;x.translate(sx,sy);
  CK.outside(x,w,h,D,ddt,mv);
  if(CK.bgK!==w+'x'+h){CK.bg=CK.build(w,h);CK.bgK=w+'x'+h}if(CK.bg)x.drawImage(CK.bg,-2,-2,w+4,h+4);
  CK.annun(x,w,h,D);CK.mfd(x,w,h,D);CK.gauges(x,w,h,D);CK.crew(x,w,h,D,mv);
  // belső fény: éjjel kék, riasztásnál vörös lüktetés
  const alarm=D.hp<30||D.lava;if(alarm){x.fillStyle=`rgba(255,30,10,${(.08+.08*Math.sin(CK.t*6)).toFixed(3)})`;x.fillRect(-4,-4,w+8,h+8)}
  x.restore();}
  // fejléc
  x.save();x.font='bold 11px "Chakra Petch",system-ui,sans-serif';x.fillStyle='rgba(10,14,18,.7)';const lab='🧑‍🚀 '+tr('FÜLKE-NÉZET')+' · '+tr('C: vissza');const lw=x.measureText(lab).width+18;x.fillRect(8,8,lw,22);x.fillStyle='#9fe8b0';x.fillText(lab,17,23);x.restore()},
 // a CRT-k helye: fekvő kijelzőn három keskeny, állón három szélesebb (a szélső műszerek nélkül)
 lay(w,h){const port=w<h*.95;return port?{port,mx:[.18,.5,.82],mw:.3}:{port,mx:[.35,.5,.65],mw:.135}},
 // az ablakok (hat elülső ablak: a két középső a legnagyobb, a szélsők ferdék)
 panes(w,h){const T=h*.06,B=h*.42,tx=[.1,.215,.345,.5,.655,.785,.9],bx=[.035,.17,.33,.5,.67,.83,.965],m=w*.012,o=[];
  for(let i=0;i<6;i++){const outer=i===0||i===5,mid=i===1||i===4,t=T+(outer?h*.07:mid?h*.02:0),b=B-(outer?h*.03:0);
   o.push([[tx[i]*w+m,t],[tx[i+1]*w-m,t],[bx[i+1]*w-m,b],[bx[i]*w+m,b]])}return o},
 clipPanes(x,w,h){x.beginPath();for(const p of CK.panes(w,h)){x.moveTo(p[0][0],p[0][1]);for(let k=1;k<4;k++)x.lineTo(p[k][0],p[k][1]);x.closePath()}},
 // a kinti látvány
 outside(x,w,h,D,dt,mv){const t=CK.t,cx=w*.5,cy=h*.27;x.save();CK.clipPanes(x,w,h);x.clip();
  if(D.surf){// égbolt, hegyek, terep (a mozgással haladó vonalak)
   const day=CK.day;const g=x.createLinearGradient(0,h*.05,0,h*.42);g.addColorStop(0,day>.5?'#5f9fd8':'#0b1630');g.addColorStop(.75,day>.5?'#cfe3f0':'#23325a');g.addColorStop(1,day>.5?'#e8d8b0':'#3a2a3a');x.fillStyle=g;x.fillRect(0,0,w,h*.45);
   if(day<.5)for(let i=0;i<60;i++){x.fillStyle=`rgba(255,255,255,${(.3+.5*h1(i+3)).toFixed(2)})`;x.fillRect(h1(i)*w,h*.05+h1(i+9)*h*.22,1.3,1.3)}
   const hy=h*.33;x.fillStyle=day>.5?'#7a8696':'#1c2030';x.beginPath();x.moveTo(0,hy);for(let i=0;i<=24;i++){const px=i/24*w;x.lineTo(px,hy-(28+40*h1(i*3.1))*(h/620)*(.6+.4*Math.sin(i*1.7)))}x.lineTo(w,hy);x.closePath();x.fill();
   // a Tűzhegy, ha közel van
   const dv=1000-D.x;if(Math.abs(dv)<900){const vx=cx+dv/900*w*.5,vh=h*.2*(1-Math.abs(dv)/1100);x.fillStyle=day>.5?'#5a4a48':'#231818';x.beginPath();x.moveTo(vx-w*.2,hy);x.lineTo(vx-w*.03,hy-vh);x.lineTo(vx+w*.03,hy-vh);x.lineTo(vx+w*.2,hy);x.closePath();x.fill();
    const gl=x.createRadialGradient(vx,hy-vh,0,vx,hy-vh,w*.08);gl.addColorStop(0,'rgba(255,110,30,.6)');gl.addColorStop(1,'rgba(255,60,0,0)');x.fillStyle=gl;x.fillRect(vx-w*.1,hy-vh-w*.1,w*.2,w*.2)}
   x.fillStyle=day>.5?'#8a6a3a':'#2a2018';x.fillRect(0,hy,w,h*.2);
   x.strokeStyle=day>.5?'rgba(60,40,20,.5)':'rgba(120,100,80,.25)';x.lineWidth=1;const off=(D.x*.8)%1;for(let i=0;i<9;i++){const u=((i+off)/9),yy=hy+Math.pow(u,2.2)*h*.12;x.beginPath();x.moveTo(0,yy);x.lineTo(w,yy);x.stroke()}
   for(let i=-8;i<=8;i++){x.beginPath();x.moveTo(cx+i*w*.012,hy);x.lineTo(cx+i*w*.16,h*.45);x.stroke()}}
  else{// mélyben: a kőzetfal a fúrófej előtt, alagút-hatás mozgásnál
   const col=D.Lc,dk=CK.mix(col,'#000000',.55),lt=CK.mix(col,'#ffffff',.15);x.fillStyle=dk;x.fillRect(0,0,w,h*.45);
   const z=(t*(mv?.9:.05)+D.d*.05)%1;for(let k=7;k>=0;k--){const u=(k+z)/8,R=Math.pow(u,2.4)*w*.75+w*.02;x.fillStyle=k%2?CK.mix(col,'#000000',.35+.3*(1-u)):CK.mix(col,'#000000',.5+.3*(1-u));x.beginPath();x.ellipse(cx,cy,R,R*.62,0,0,TAU);x.fill()}
   for(let i=0;i<70;i++){const a=h1(i)*TAU,u=((h1(i+7)+t*(mv?.35:.01))%1),R=Math.pow(u,2)*w*.7;const px=cx+Math.cos(a)*R,py=cy+Math.sin(a)*R*.62;x.fillStyle=i%3?`rgba(0,0,0,${(.25*u).toFixed(3)})`:lt;x.globalAlpha=.25+.5*u;x.beginPath();x.arc(px,py,1+u*5*(h/620),0,TAU);x.fill()}x.globalAlpha=1;
   // fényszórók
   const lg=x.createRadialGradient(cx,cy,0,cx,cy,w*.36);lg.addColorStop(0,'rgba(255,240,200,.32)');lg.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=lg;x.fillRect(0,0,w,h*.45);
   // hő / láva izzás
   const hot=D.lava?1:cl((D.T-300)/1500,0,.8);if(hot>.02){const hg=x.createRadialGradient(cx,cy,0,cx,cy,w*.5);hg.addColorStop(0,`rgba(255,110,20,${(.55*hot).toFixed(3)})`);hg.addColorStop(1,`rgba(255,40,0,${(.12*hot).toFixed(3)})`);x.fillStyle=hg;x.fillRect(0,0,w,h*.45)}
   if(D.lava){for(let i=0;i<18;i++){const u=(h1(i)+t*.2)%1;x.fillStyle=`rgba(255,${150+h1(i+2)*80|0},40,${(1-u)*.7})`;x.beginPath();x.arc(h1(i+5)*w,h*.42-u*h*.36,3+h1(i)*6,0,TAU);x.fill()}}
   // a fúrófej vágókarjai az ablak alján (forognak)
   if(!D.cave){const bx=cx,by=h*.47,R=w*.2,rot=t*(D.st==='idle'?.2:3.2);x.save();x.translate(bx,by);x.scale(1,.5);for(let i=0;i<6;i++){const a=rot+i*TAU/6;x.fillStyle=i%2?'#3a3a40':'#55555c';x.beginPath();x.moveTo(0,0);x.arc(0,0,R,a,a+.32);x.closePath();x.fill();x.fillStyle='#e8c050';for(let k=1;k<5;k++){const rr=R*k/5;x.beginPath();x.arc(Math.cos(a+.16)*rr,Math.sin(a+.16)*rr,R*.03,0,TAU);x.fill()}}x.restore()}
   // szikrák és törmelék a fúrás közben
   if(mv&&D.st!=='idle'){const n=Math.round(dt*90);for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*2.6;CK.sp.push({x:cx+(Math.random()-.5)*w*.3,y:h*.4,vx:Math.cos(a)*(120+Math.random()*380),vy:Math.sin(a)*(160+Math.random()*320),l:.5+Math.random()*.5,k:Math.random()<.6?'s':'d'})}}
  }
  CK.sp=CK.sp.filter(p=>(p.l-=dt)>0).slice(-240);for(const p of CK.sp){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=400*dt;if(p.k==='s'){x.strokeStyle=`rgba(255,${180+Math.random()*70|0},90,${Math.min(1,p.l*2).toFixed(3)})`;x.lineWidth=1.6;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-p.vx*.02,p.y-p.vy*.02);x.stroke()}else{x.fillStyle=`rgba(120,100,80,${(p.l*.6).toFixed(3)})`;x.fillRect(p.x,p.y,3,3)}}
  // az üveg: enyhe tükröződés
  const gg=x.createLinearGradient(0,h*.05,w*.4,h*.45);gg.addColorStop(0,'rgba(255,255,255,.07)');gg.addColorStop(.5,'rgba(255,255,255,0)');gg.addColorStop(.52,'rgba(255,255,255,.05)');gg.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gg;x.fillRect(0,0,w,h*.45);
  x.restore()},
 mix(a,b,u){try{const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16),m=s=>Math.round(((A>>s)&255)*(1-u)+((B>>s)&255)*u);return`rgb(${m(16)},${m(8)},${m(0)})`}catch(e){return a}},
 // ---- a statikus fülke (egyszer rajzolva, méretenként) ----
 build(w,h){if(typeof document==='undefined')return null;const c=document.createElement('canvas'),dpr=Math.min(2,W.devicePixelRatio||1);c.width=Math.round((w+4)*dpr);c.height=Math.round((h+4)*dpr);const x=c.getContext('2d');if(!x)return null;x.scale(dpr,dpr);x.translate(2,2);
  const u=Math.min(w/1000,h/620),R=(a,b,cw,ch,r,f,s)=>{x.beginPath();x.roundRect?x.roundRect(a,b,cw,ch,r):x.rect(a,b,cw,ch);if(f){x.fillStyle=f;x.fill()}if(s){x.strokeStyle=s;x.lineWidth=1;x.stroke()}};
  // fülkefal (minden, ami nem ablak)
  x.save();x.beginPath();x.rect(-2,-2,w+4,h+4);for(const p of CK.panes(w,h)){x.moveTo(p[0][0],p[0][1]);for(let k=3;k>=1;k--)x.lineTo(p[k][0],p[k][1]);x.closePath()}
  const wg=x.createLinearGradient(0,0,0,h);wg.addColorStop(0,'#2b3038');wg.addColorStop(.45,'#3a4049');wg.addColorStop(1,'#1c2026');x.fillStyle=wg;x.fill('evenodd');x.restore();
  // ablakkeretek (vastag osztóbordák)
  x.lineJoin='round';for(const p of CK.panes(w,h)){x.strokeStyle='#15181c';x.lineWidth=7*u;x.beginPath();x.moveTo(p[0][0],p[0][1]);for(let k=1;k<4;k++)x.lineTo(p[k][0],p[k][1]);x.closePath();x.stroke();x.strokeStyle='#59616c';x.lineWidth=1.6*u;x.stroke()}
  // mennyezeti panel: kapcsolósorok és megszakítók
  const oy=0,oh=h*.055;R(w*.08,oy-6,w*.84,oh+6,6,'#262a31','#4b525c');for(let r=0;r<2;r++)for(let i=0;i<46;i++){const px=w*.1+i*w*.0175,py=oy+oh*(.3+r*.42);x.fillStyle='#14171b';x.beginPath();x.arc(px,py,2.6*u,0,TAU);x.fill();x.strokeStyle='#c9ced6';x.lineWidth=1.4*u;x.beginPath();x.moveTo(px,py);x.lineTo(px+(h1(i+r*50)>.5?2:-2)*u,py-5*u);x.stroke()}
  // oldalfalak kapcsolópanelekkel
  for(const s of[0,1]){const x0=s?w*.965:0,ww=w*.035;R(x0,h*.08,ww,h*.6,4,'#22262c');for(let i=0;i<14;i++){x.fillStyle=h1(i+s*20)>.7?'#d8a040':'#8a919a';x.fillRect(x0+ww*.3,h*.11+i*h*.04,ww*.4,h*.012)}}
  // vakítás elleni perem (glareshield)
  const gy=h*.42;x.fillStyle='#16191d';x.beginPath();x.moveTo(w*.02,gy);x.quadraticCurveTo(w*.5,gy-h*.015,w*.98,gy);x.lineTo(w*.97,gy+h*.06);x.quadraticCurveTo(w*.5,gy+h*.045,w*.03,gy+h*.06);x.closePath();x.fill();x.strokeStyle='#3b4049';x.lineWidth=1.5;x.stroke();
  // elülső műszerfal
  const fy=gy+h*.055,fh=h*.27;const fg=x.createLinearGradient(0,fy,0,fy+fh);fg.addColorStop(0,'#4a525d');fg.addColorStop(1,'#323840');x.fillStyle=fg;x.beginPath();x.moveTo(w*.03,fy);x.lineTo(w*.97,fy);x.lineTo(w*.92,fy+fh);x.lineTo(w*.08,fy+fh);x.closePath();x.fill();
  for(let i=0;i<40;i++){x.fillStyle='#262b31';x.beginPath();x.arc(w*.05+i*w*.023,fy+4,1.3,0,TAU);x.fill()}
  // a CRT-k foglalata + billentyűzetek
  const LA=CK.lay(w,h);for(let i=0;i<3;i++){const mx=w*LA.mx[i],mw=w*LA.mw,mh=h*.18,my=fy+h*.015;R(mx-mw/2-5*u,my-5*u,mw+10*u,mh+10*u,6*u,'#1a1d21','#5d6570');
   R(mx-mw/2,my+mh+h*.02,mw,h*.045,3*u,'#2a2e34');for(let r=0;r<3;r++)for(let k=0;k<10;k++){x.fillStyle='#646c76';x.fillRect(mx-mw/2+4*u+k*(mw-8*u)/10,my+mh+h*.024+r*h*.013,(mw-8*u)/10-2*u,h*.009)}}
  // kapcsolósorok a műszerfalon
  for(const s of[0,1])for(let r=0;r<2;r++)for(let i=0;i<7;i++){const px=(s?w*.79:w*.085)+i*w*.018,py=fy+fh*.78+r*fh*.1;x.fillStyle='#1b1e22';x.beginPath();x.arc(px,py,3*u,0,TAU);x.fill();x.strokeStyle='#d8dde2';x.lineWidth=1.6*u;x.beginPath();x.moveTo(px,py);x.lineTo(px,py-6*u);x.stroke()}
  // középkonzol (C) a két ülés között
  const ky=fy+fh-h*.01;x.fillStyle='#2a2f36';x.beginPath();x.moveTo(w*.4,ky);x.lineTo(w*.6,ky);x.lineTo(w*.64,h+4);x.lineTo(w*.36,h+4);x.closePath();x.fill();x.strokeStyle='#4b525c';x.stroke();
  for(let i=0;i<5;i++){R(w*.42+i*w*.033,ky+h*.03,w*.025,h*.03,2,'#1a1d21','#59616c');x.fillStyle=['#e04a30','#e8b040','#58c070','#58a0e0','#e8e8e8'][i];x.fillRect(w*.428+i*w*.033,ky+h*.04,w*.009,h*.01)}
  return c},
 // ---- figyelmeztető lámpák a peremen + MASTER ALARM ----
 annun(x,w,h,D){const u=Math.min(w/1000,h/620),gy=h*.423,f=D.fuel/Math.max(1,D.fmax),hr=D.T/Math.max(1,D.hl),cgr=D.cg/Math.max(1,D.cmax);
  const L=[['PÁNCÉL',D.hp<35?2:D.hp<70?1:0],['ÜZEMANYAG',f<.1?2:f<.25?1:0],['HŐTERHELÉS',hr>.95?2:hr>.8?1:0],['RAKTÉR',cgr>.97?2:cgr>.85?1:0],['LÁVA',D.lava?2:0],['BARLANG',D.cave?3:0],['MOTOR',D.en?3:0],['FÚRÁS',D.st==='D'?3:0]];
  const port=CK.lay(w,h).port,per=port?4:L.length,n=per,bw=port?w*.16:Math.min(78*u,w*.07),bh=port?11:15*u,x0=w*.5-n*(bw+4)/2,red=L.some(l=>l[1]===2),bl=Math.sin(CK.t*8)>0;
  x.save();x.font=`bold ${port?7:Math.max(7,7.5*u)}px Arial`;x.textAlign='center';x.textBaseline='middle';
  L.forEach(([t,s],j)=>{const i=j%per,gy2=gy+Math.floor(j/per)*(bh+3),on=s>0;const bx=x0+i*(bw+4);{const gy=gy2;x.fillStyle=!on?'#1d2024':s===2?(bl?'#ff3a22':'#7a1a10'):s===1?'#e8a020':'#2fbf5a';x.fillRect(bx,gy,bw,bh);if(on){x.shadowColor=x.fillStyle;x.shadowBlur=8;x.fillRect(bx,gy,bw,bh);x.shadowBlur=0}
   x.fillStyle=on?'#140a04':'#4a4f56';x.fillText(tr(t),bx+bw/2,gy+bh/2+.5)}});
  if(!port)for(const s of[0,1]){const mx=s?w*.9:w*.1,r=11*u;x.fillStyle=red&&bl?'#ff2a10':'#5a1a14';x.beginPath();x.arc(mx,gy+bh/2,r,0,TAU);x.fill();if(red&&bl){x.shadowColor='#ff2a10';x.shadowBlur=14;x.fill();x.shadowBlur=0}x.fillStyle='#fff';x.font=`bold ${Math.max(6,6*u)}px Arial`;x.fillText('MASTER',mx,gy+bh/2-3*u);x.fillText('ALARM',mx,gy+bh/2+4*u)}
  x.restore()},
 // ---- három CRT-kijelző ----
 mfd(x,w,h,D){const LA=CK.lay(w,h),u=Math.min(w/1000,h/620)*(LA.port?1.25:1),fy=h*.42+h*.055,my=fy+h*.015,mw=w*LA.mw,mh=h*.18,G='#7dff9a',G2='rgba(125,255,154,.35)',fs=Math.max(8,10*u),fl=n=>Math.round(n).toLocaleString(W.I18N&&I18N.lang==='en'?'en-US':'hu-HU');
  for(let i=0;i<3;i++){const cx=w*LA.mx[i],x0=cx-mw/2;x.save();x.beginPath();x.rect(x0,my,mw,mh);x.clip();x.fillStyle='#04140a';x.fillRect(x0,my,mw,mh);
   x.fillStyle=G;x.strokeStyle=G;x.font=`bold ${fs}px "Courier New",monospace`;x.textAlign='left';x.textBaseline='top';x.shadowColor=G;x.shadowBlur=4;
   if(i===0){x.fillText(tr('FÚRÁS'),x0+5,my+4);x.textAlign='right';x.fillText(D.st==='idle'?tr('ÁLL'):D.st==='D'?tr('▼ LE'):D.st==='U'?tr('▲ FEL'):D.st==='L'?'◀':D.st==='R'?'▶':'⌂',x0+mw-5,my+4);x.textAlign='left';
    x.font=`bold ${fs*1.9}px "Courier New",monospace`;x.fillText(D.d<1000?D.d.toFixed(1)+' m':(D.d/1000).toFixed(2)+' km',x0+5,my+mh*.22);
    x.font=`${fs}px "Courier New",monospace`;x.fillText(tr('SEB')+' '+CK.rate.toFixed(2)+' m/s',x0+5,my+mh*.52);x.fillText(tr('MAG')+' '+(D.d/6371000*100).toFixed(3)+'%',x0+5,my+mh*.66);
    const ln=tr(D.L||'');x.fillText(ln.length>18?ln.slice(0,17)+'…':ln,x0+5,my+mh*.8);
    // mélység-szalag
    x.strokeStyle=G2;x.lineWidth=1;const tx=x0+mw-12;x.beginPath();x.moveTo(tx,my+mh*.2);x.lineTo(tx,my+mh*.95);x.stroke();for(let k=0;k<8;k++){const yy=my+mh*.2+((k*10-(D.d%10)+80)%80)/80*mh*.75;x.beginPath();x.moveTo(tx-4,yy);x.lineTo(tx+4,yy);x.stroke()}}
   else if(i===1){x.fillText(tr('GÉP'),x0+5,my+4);const bars=[['RPM',D.rpm/1.2],[tr('HŐ'),cl(D.T/Math.max(1,D.hl),0,1)],[tr('NYOM'),cl(D.P/360,0,1)],[tr('ÜZEM'),cl(D.fuel/Math.max(1,D.fmax),0,1)],[tr('PÁNC'),cl(D.hp/100,0,1)],[tr('RAKT'),cl(D.cg/Math.max(1,D.cmax),0,1)]];
    bars.forEach(([l,v],k)=>{const yy=my+mh*.17+k*mh*.135,bx=x0+mw*.32,bw=mw*.6;x.font=`${fs*.9}px "Courier New",monospace`;x.fillText(l,x0+5,yy);x.strokeStyle=G2;x.strokeRect(bx,yy+1,bw,fs*.8);x.fillStyle=(k===4&&v<.35)||(k===1&&v>.9)?'#ff6a4a':G;x.fillRect(bx+1,yy+2,(bw-2)*cl(v,0,1),fs*.8-2);x.fillStyle=G});
    x.textAlign='right';x.font=`${fs*.85}px "Courier New",monospace`;x.fillText(fl(D.T)+' °C · '+(D.P||0).toFixed(1)+' GPa',x0+mw-5,my+mh*.03)}
   else{x.fillText(tr('TÉRKÉP'),x0+5,my+4);const R0=Math.min(mw*.46,mh*.78),ccx=cx,ccy=my+mh*.18;const sh=[['#c08a4a',0],['#e0663a',.1],['#b8341b',.454],['#ff9410',.808],['#ffde80',1]];
    for(let k=sh.length-1;k>=0;k--){const rr=R0*(1-[0,.005,.104,.454,.808][k]);x.fillStyle=CK.mix(sh[k][0],'#000000',.55);x.beginPath();x.arc(ccx,ccy,rr,0,Math.PI);x.fill()}
    x.strokeStyle=G;x.lineWidth=1;x.beginPath();x.arc(ccx,ccy,R0,0,Math.PI);x.stroke();const dr=cl(D.d/6371000,0,1),py=ccy+R0*dr;x.beginPath();x.moveTo(ccx,ccy);x.lineTo(ccx,py);x.stroke();
    const bl=Math.sin(CK.t*6)>0;if(bl){x.fillStyle='#fff';x.beginPath();x.arc(ccx,Math.max(ccy+2,py),2.5,0,TAU);x.fill()}x.fillStyle=G;x.textAlign='right';x.fillText((D.d/1000).toFixed(1)+' / 6371 km',x0+mw-5,my+mh-fs-3)}
   // képsorok, ív
   x.shadowBlur=0;x.fillStyle='rgba(0,0,0,.18)';for(let yy=my;yy<my+mh;yy+=3)x.fillRect(x0,yy,mw,1);const vg=x.createRadialGradient(cx,my+mh/2,mh*.2,cx,my+mh/2,mw*.7);vg.addColorStop(0,'rgba(120,255,160,.05)');vg.addColorStop(1,'rgba(0,0,0,.45)');x.fillStyle=vg;x.fillRect(x0,my,mw,mh);x.restore()}},
 // ---- analóg műszerek (parancsnok / pilóta oldal) ----
 gauges(x,w,h,D){if(CK.lay(w,h).port)return;const u=Math.min(w/1000,h/620),fy=h*.475,r=Math.min(w*.04,h*.06);
  const dial=(cx,cy,v,lab,warn)=>{x.fillStyle='#0d0f12';x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill();x.strokeStyle='#8a929c';x.lineWidth=2*u;x.stroke();x.strokeStyle='#d8dde2';x.lineWidth=1;for(let k=0;k<=10;k++){const a=Math.PI*.75+k/10*Math.PI*1.5;x.beginPath();x.moveTo(cx+Math.cos(a)*r*.78,cy+Math.sin(a)*r*.78);x.lineTo(cx+Math.cos(a)*r*.9,cy+Math.sin(a)*r*.9);x.stroke()}
   const a=Math.PI*.75+cl(v,0,1)*Math.PI*1.5;x.strokeStyle=warn?'#ff5a3a':'#ffd060';x.lineWidth=2.2*u;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*r*.75,cy+Math.sin(a)*r*.75);x.stroke();x.fillStyle='#c9ced6';x.font=`bold ${Math.max(6,7*u)}px Arial`;x.textAlign='center';x.fillText(tr(lab),cx,cy+r*.55)};
  // ADI-gömb: a gép dőlése (fúrás közben lefelé néz)
  const adi=(cx,cy)=>{x.save();x.beginPath();x.arc(cx,cy,r,0,TAU);x.clip();const pit=D.st==='D'?.5:D.st==='U'?-.5:0,ro=Math.sin(CK.t*.7)*.03;x.translate(cx,cy);x.rotate(ro);x.fillStyle='#3a7ad0';x.fillRect(-r,-r*2+pit*r,r*2,r*2);x.fillStyle='#7a4a20';x.fillRect(-r,pit*r,r*2,r*2);x.strokeStyle='#fff';x.lineWidth=1.2;x.beginPath();x.moveTo(-r,pit*r);x.lineTo(r,pit*r);x.stroke();x.restore();
   x.strokeStyle='#ffd060';x.lineWidth=2*u;x.beginPath();x.moveTo(cx-r*.6,cy);x.lineTo(cx-r*.2,cy);x.lineTo(cx,cy+r*.15);x.lineTo(cx+r*.2,cy);x.lineTo(cx+r*.6,cy);x.stroke();x.strokeStyle='#8a929c';x.beginPath();x.arc(cx,cy,r,0,TAU);x.stroke()};
  adi(w*.14,fy+r*1.3);dial(w*.23,fy+r*1.3,D.rpm/1.2,'RPM',D.rpm>1.05);adi(w*.77,fy+r*1.3);dial(w*.86,fy+r*1.3,cl(D.T/Math.max(1,D.hl),0,1),'HŐ',D.T>D.hl*.9)},
 // ---- a két kezelő hátulról: ülés, vállak, kobak, karok ----
 crew(x,w,h,D,mv){const u=Math.min(w/1000,h/620),t=CK.t,st=D.st;
  // botkormány (a középkonzolon) – a mozgás irányába dől
  const jx=w*.455,jy=h*.86,tl={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0],H:[0,-1]}[st]||[0,0],jl=34*u;const jt=[jx+tl[0]*10*u,jy-jl+tl[1]*-8*u];
  x.strokeStyle='#121417';x.lineWidth=8*u;x.lineCap='round';x.beginPath();x.moveTo(jx,jy);x.lineTo(jt[0],jt[1]);x.stroke();x.fillStyle='#1d2126';x.beginPath();x.ellipse(jt[0],jt[1]-6*u,9*u,12*u,0,0,TAU);x.fill();x.fillStyle='#e04a30';x.beginPath();x.arc(jt[0]+2*u,jt[1]-14*u,3*u,0,TAU);x.fill();
  // gázkar (pilóta oldala) – a fordulatszám szerint
  const tx=w*.56,ty=h*.9,ta=-.9+D.rpm*.8;x.strokeStyle='#2a2e34';x.lineWidth=6*u;x.beginPath();x.moveTo(tx,ty);const th=[tx+Math.cos(ta)*38*u,ty+Math.sin(ta)*38*u];x.lineTo(th[0],th[1]);x.stroke();x.fillStyle='#d8a040';x.beginPath();x.arc(th[0],th[1],6*u,0,TAU);x.fill();
  const seat=(cx,hat,suit,side,hand)=>{const sy=h*.6,sw=Math.min(w*.15,h*.3),k=sw,bob=(mv?Math.sin(t*9+side)*1.2:0)+Math.sin(t*.8+side)*.6;
   // vállak és karok (az ülés mögül kilógnak)
   x.fillStyle=suit;x.beginPath();x.ellipse(cx,sy+h*.09+bob,sw*.62,h*.075,0,Math.PI,0);x.fill();
   if(hand){x.strokeStyle=suit;x.lineWidth=14*u;x.lineCap='round';x.beginPath();x.moveTo(cx+side*sw*.5,sy+h*.1+bob);x.quadraticCurveTo(cx+side*sw*.7,sy+h*.2,hand[0],hand[1]+6*u);x.stroke();x.fillStyle='#1d1f22';x.beginPath();x.arc(hand[0],hand[1]+4*u,7*u,0,TAU);x.fill()}
   // fej (tarkó) és kobak
   const hy=sy-h*.005+bob,look=Math.sin(t*.37+side*2)*.5+(Math.sin(t*.11+side)>.85?side*-1.5:0),hx=cx+look*4*u;
   x.fillStyle='#c48a62';x.beginPath();x.ellipse(hx,hy+k*.23,sw*.17,k*.33,0,0,TAU);x.fill();x.fillStyle='#3a2a20';x.beginPath();x.ellipse(hx,hy+k*.3,sw*.165,k*.23,0,0,Math.PI);x.fill();
   x.fillStyle=hat;x.beginPath();x.ellipse(hx,hy+k*.08,sw*.26,k*.12,0,0,TAU);x.fill();x.beginPath();x.ellipse(hx,hy+k*.06,sw*.2,k*.3,0,Math.PI,0);x.fill();x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(hx-sw*.06,hy-k*.12,sw*.06,k*.08,-.3,0,TAU);x.fill();
   x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=2*u;x.beginPath();x.moveTo(hx,hy-k*.24);x.lineTo(hx,hy+k*.06);x.stroke();
   // ülés: fejtámla + háttámla (a fej alja mögött)
   const g=x.createLinearGradient(cx-sw/2,0,cx+sw/2,0);g.addColorStop(0,'#1c1f24');g.addColorStop(.5,'#3a3f47');g.addColorStop(1,'#1c1f24');x.fillStyle=g;
   x.beginPath();x.roundRect?x.roundRect(cx-sw*.24,sy+h*.055,sw*.48,h*.07,8*u):x.rect(cx-sw*.24,sy+h*.055,sw*.48,h*.07);x.fill();
   x.beginPath();x.roundRect?x.roundRect(cx-sw/2,sy+h*.12,sw,h*.4,14*u):x.rect(cx-sw/2,sy+h*.12,sw,h*.4);x.fill();x.strokeStyle='#4b525c';x.lineWidth=1.5;x.stroke();
   for(let k=0;k<4;k++){x.strokeStyle='rgba(0,0,0,.35)';x.beginPath();x.moveTo(cx-sw*.4,sy+h*(.17+k*.06));x.lineTo(cx+sw*.4,sy+h*(.17+k*.06));x.stroke()}
   // vállheveder
   x.strokeStyle='#8a6a2a';x.lineWidth=5*u;x.beginPath();x.moveTo(cx-sw*.3,sy+h*.1);x.lineTo(cx-sw*.2,sy+h*.3);x.moveTo(cx+sw*.3,sy+h*.1);x.lineTo(cx+sw*.2,sy+h*.3);x.stroke()};
  // a pilóta időnként kapcsolót billent a műszerfalon
  const reach=(Math.sin(t*.5)>.75)?1:0,ph=[lerpA(w*.6,w*.8,reach),lerpA(h*.88,h*.66,reach)];
  seat(w*.27,'#f2c21a','#e07a2a',-1,[jt[0]+4*u,jt[1]-2*u]);seat(w*.73,'#f4f4f2','#3a64b0',1,reach?ph:[th[0],th[1]])}};
function lerpA(a,b,u){return a+(b-a)*u}
W.CK=CK;
if(W.on){on('frame',dt=>{try{CK.btn();CK.frame(dt)}catch(e){if(W.DBG)DBG.err='fülke: '+(e.message||e)}});on('world.back',V=>{if(V&&V.day!=null)CK.day=V.day})}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',e=>{try{if(e.code!=='KeyC'||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName||'')))return;if(typeof tab!=='undefined'&&tab!==0)return;if(document.getElementById('mm'))return;e.preventDefault();CK.toggle()}catch(_){}});
})(typeof window!=='undefined'?window:globalThis);
