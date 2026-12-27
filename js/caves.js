/* DrillUp Core Quest – idegen, ismeretlen barlangok és a Pokol bejárata (felfedezhető földalatti helyszínek).
   • A világban rögzített helyeken (a mentés S.geo.seed értékéből) üregek vannak; mélység szerint más-más típus:
     ősi barlangrajzos üreg (20–600 m), világító gombás barlang (60–2500 m), föld alatti tó (150–3000 m),
     idegen kristálybarlang (400–12 000 m), ismeretlen fémszerkezet (15–60 km) – és egyetlen, egyedi helyszín:
     a POKOL BEJÁRATA ~6,66 km mélyen (lávató, lávazuhatagok, obszidiánkapu izzó rúnákkal, felszálló parázs).
   • Ha a gép belefúr egy üregbe: felfedezés – üzenet, jutalom (pénz, a mélységgel nő), a Tudás fülön napló.
   • Rajz: csak a képernyőn lévő, a gép közelében (≈160 m) lévő vagy már felfedezett üregek; a fények a sötétséget is áttörik.
   Állapot: S.cav = {id:1} (felfedezett), mentésbe kerül; a helyek determinisztikusak (nem kell menteni). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('caves');
const cl=(v,a,b)=>v<a?a:v>b?b:v,h1=n=>{const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s)};
const SK=W.SAKDATA,CW=320,BAND=[0,600,2500,3000,12000,60000];
const T={
 art:{n:'Ősi barlangrajzos üreg',ic:'{i:hold}',d:[20,600],rx:[16,28],ry:[7,11],p:.20,rw:2.5e4,
  t:'Kormos tenyérlenyomatok és ismeretlen állatalakok a falon – valaki már járt itt, évezredekkel ezelőtt.'},
 fun:{n:'Világító gombás barlang',ic:'{i:mushroom}',d:[60,2500],rx:[18,34],ry:[8,13],p:.17,rw:6e4,
  t:'Biolumineszcens gombák kékeszöld fénye – teljes sötétségben élő, ismeretlen ökoszisztéma.'},
 lake:{n:'Föld alatti tó',ic:'{i:drop}',d:[150,3000],rx:[24,42],ry:[9,14],p:.13,rw:9e4,
  t:'Tükörsima, jéghideg víz egy elzárt üregben – talán évmilliók óta nem látott napfényt.'},
 cry:{n:'Idegen kristálybarlang',ic:'{i:crystal}',d:[400,12000],rx:[18,36],ry:[9,16],p:.16,rw:2.5e5,
  t:'Ibolya és türkiz kristályok, amelyek maguktól derengenek – egyetlen ismert ásvánnyal sem egyeznek.'},
 ali:{n:'Ismeretlen fémszerkezet',ic:'{i:ufo}',d:[15000,60000],rx:[26,40],ry:[10,15],p:.10,rw:5e6,
  t:'Sima, varratmentes fémfal a kőzetben, ritmikusan villanó fényekkel. Ki – és mikor – építette?'},
 nuk:{n:'Felrobbant gép ürege',ic:'{i:blast}',rw:4e4,
  t:'Üvegessé olvadt falak és beomlott kőtömbök: itt robbant fel egy korábbi géped.'},
 wrk:{n:'Régi géped roncsa',ic:'{i:blast}',rw:2e4,
  t:'Összegyűrt, kormos géptest a leomlott kövek alatt: itt veszett oda egy korábbi géped.'},
 sak:{n:'Saknussemm barlangja',ic:'{i:book}',fix:SK.REWARD,
  t:'Kopott monogram a gránitlapon: A. S. Előtte, a homokban, a rozsdás spanyol tőr, amellyel Arne Saknussemm a 16. században a betűket véste. Verne regényében ez a jel mutatja a lefelé vezető utat.'},
 hell:{n:'A Pokol bejárata',ic:'{i:flame}',rw:5e7,
  t:'Óriási üreg lávatóval és izzó obszidiánkapuval – a legendák szerint innen nincs visszaút. Te mégis itt vagy.'}
};
const CAV={T,cache:new Map(),
 seed(){try{if(W.GEO&&GEO.ens){const g=GEO.ens();if(Number.isInteger(g.seed))return g.seed}return (S.geo&&Number.isInteger(S.geo.seed))?S.geo.seed:12345}catch(e){return 12345}},
 found(){try{if(!S.cav||typeof S.cav!=='object'||Array.isArray(S.cav))S.cav={};return S.cav}catch(e){return{}}},
 // a Pokol bejárata: egyetlen, rögzített hely
 hell(){const sd=CAV.seed();return{id:'hell',t:'hell',x:Math.round((h1(sd*.37+5)-.5)*700),d:6660,rx:70,ry:26}},
 // v7.82: Saknussemm barlangja – egyetlen, rögzített hely, csak az indulási oldalon (data/saknussemm.js)
 sak(){const sd=CAV.seed(),q=SK.X_M;return{id:SK.ID,t:'sak',x:(h1(sd*.53+9)<.5?-1:1)*Math.round(q[0]+(q[1]-q[0])*h1(sd*.29+3)),d:SK.D_M,rx:SK.RX,ry:SK.RY}},
 home(){return!(W.FAR&&FAR.side())},
 // a barlanghoz vezető nyom a gép mostani helyétől; üres, ha már megvan vagy nem jár érte
 clue(){if(typeof S==='undefined'||!CAV.home()||CAV.found()[SK.ID]||!(Math.max(S.depth||0,S.skc?SK.CLUE_M:0)>=SK.CLUE_M))return'';const dx=CAV.sak().x-(+S.x||0),m=Math.max(SK.STEP_M,Math.round(Math.abs(dx)/SK.STEP_M)*SK.STEP_M);
  return'{i:book} Régi vésés a falon: „A. S.” Valaki járt itt előtted. A nyom '+(dx<0?'balra':'jobbra')+' vezet: kb. '+m+' m, '+SK.D_M/1e3+' km mélyen.'},
 // egy cella (oszlop i, mélységsáv j) üregei
 cell(i,j){const sd=CAV.seed(),k=sd+'|'+i+'|'+j;let c=CAV.cache.get(k);if(c)return c;c=[];
  const d0=BAND[j],d1=BAND[j+1];if(d1===undefined){CAV.cache.set(k,c);return c}
  // sávonként több rés, hogy a mély sávok se legyenek üresek
  const slots=Math.max(1,Math.min(6,Math.round((d1-d0)/500)));
  for(let s=0;s<slots;s++){const r=h1(sd*.001+i*17.3+j*91.7+s*7.1);let best=null;
   for(const tk in T){const t=T[tk];if(!t.d)continue;const dd0=Math.max(d0,t.d[0]),dd1=Math.min(d1,t.d[1]);if(dd1<=dd0)continue;
    const z=h1(sd*.002+i*3.1+j*5.7+s*11.3+(tk.charCodeAt(0)+tk.charCodeAt(1)*7)*13.7);if(z<t.p&&(!best||z/t.p<best.z))best={tk,z:z/t.p,dd0,dd1}}
   if(!best)continue;const t=T[best.tk],u=h1(r*97+1),v=h1(r*53+2);
   const sub=(best.dd1-best.dd0)/slots,dc=best.dd0+sub*s+sub*(.2+.6*v);
   if(dc<best.dd0||dc>best.dd1)continue;
   const x=i*CW+CW*(.15+.7*u);if(Math.abs(x)<60&&dc<80)continue; // a bázis alatt közvetlenül ne
   if(W.FAR&&FAR.side()&&Math.abs(x-FARDATA.X0)<FARDATA.CLEAR_M+t.rx[1])continue; // v7.62: a felfelé akna útjában ne
   c.push({id:best.tk+'_'+i+'_'+j+'_'+s,t:best.tk,x,d:dc,rx:t.rx[0]+(t.rx[1]-t.rx[0])*h1(r*31),ry:t.ry[0]+(t.ry[1]-t.ry[0])*h1(r*71)})}
  if(CAV.cache.size>400)CAV.cache.clear();CAV.cache.set(k,c);return c},
 // a megadott téglalapba eső helyszínek
 near(x0,x1,d0,d1){const out=[],i0=Math.floor(x0/CW)-1,i1=Math.floor(x1/CW)+1;
  for(let j=0;j<BAND.length-1;j++){if(BAND[j+1]<d0-60||BAND[j]>d1+60)continue;for(let i=i0;i<=i1;i++)for(const c of CAV.cell(i,j))if(c.x+c.rx>=x0&&c.x-c.rx<=x1&&c.d+c.ry>=d0&&c.d-c.ry<=d1)out.push(c)}
  const H=CAV.hell();if(H.x+H.rx>=x0&&H.x-H.rx<=x1&&H.d+H.ry>=d0&&H.d-H.ry<=d1)out.push(H);if(d1>=SK.D_M-SK.RY&&d0<=SK.D_M+SK.RY&&CAV.home()){const A=CAV.sak();if(A.x+A.rx>=x0&&A.x-A.rx<=x1)out.push(A)}if(W.NUK)NUK.near(out,x0,x1,d0,d1);return out},
 inside(c,x,d){const a=(x-c.x)/c.rx,b=(d-c.d)/c.ry;return a*a+b*b<1},
 // felfedezés: a gép belefúrt egy üregbe
 check(){if(typeof S==='undefined'||!(S.depth>3))return;const F=CAV.found();if(!S.skc&&S.depth>=SK.CLUE_M&&S.depth<Infinity&&CAV.home()){const q=CAV.clue();S.skc=1;if(q)msg(q)}for(const c of CAV.near(S.x-2,S.x+2,S.depth-2,S.depth+2)){if(F[c.id]||!CAV.inside(c,S.x,S.depth))continue;F[c.id]=1;
   const t=T[c.t],rw=t.fix||Math.round((t.rw||0)*(1+S.depth/3000)/1000)*1000;S.cash+=rw;
   try{if(typeof ding==='function')ding();if(W.FEEL)FEEL.hap(c.t==='hell'?[30,60,30,60,90]:[18,40,18]);}catch(e){}
   try{msg((c.t==='hell'?'{i:flame}{i:flame} ':'')+t.ic+' Felfedezés: '+t.n+' ('+Math.round(c.d)+' m) – '+t.t+(rw?' Jutalom: +'+ft(rw)+'.':''),1)}catch(e){}
   try{toast(t.ic+' '+t.n+'! +'+ft(rw))}catch(e){}
   try{if(W.CUT)CUT.play(c.t==='hell'?'hell':'cave',{t:c.t,n:t.n,ic:t.ic,txt:t.t,dep:c.d})}catch(e){}}},
 count(){return Object.keys(CAV.found()).length},
 // a gép egy üreg belsejében vagy a peremén (pl. a mennyezetnél) van-e
 edge(x,d){if(!(d>3))return false;for(const c of CAV.near(x-3,x+3,d-3,d+3)){const a=(x-c.x)/c.rx,b=(d-c.d)/c.ry;if(a*a+b*b<1.12)return true}return false},
 // szabad tér az üregben a haladási irányban (m): az üregben a gép nem fúr, hanem áthalad (gyorsabb, kevesebb üzemanyag, nincs hozam)
 ahead(x,d,dx,dd){if(!(d>3))return 0;const L=CAV.near(x-3,x+3,d-3,d+3).filter(c=>CAV.inside(c,x,d));if(!L.length)return 0;const c=L[0];let s=0;
  while(s<240){const n=s+.5;if(!CAV.inside(c,x+dx*n,d+dd*n))break;s=n}return s},
 // a Pokol bejáratában a hőség sebzi a gyengébb páncélt
 heat(dt){if(typeof S==='undefined'||!(S.depth>6000)||S.sbx===1)return;const H=CAV.hell();if(!CAV.inside(H,S.x,S.depth))return;const lv=ERA('h'),k=Math.max(0,1-lv/4);if(k<=0)return;
  S.hp=Math.max(1,S.hp-dt*2.2*k);CAV.hw=(CAV.hw||0)-dt;if(CAV.hw<=0){CAV.hw=12;try{toast('{i:flame} Pokoli hőség – a páncél olvad! ('+Math.round(S.hp)+'%) Erősebb páncéllal biztonságos.')}catch(e){}}},
 // Tudás fül: napló
 html(){const F=CAV.found(),ids=Object.keys(F);let h=`<h3>{i:cave} Felfedezett barlangok (${ids.length})</h3>`;const q=CAV.clue();if(q)h+=`<div class="card"><span>${q}</span></div>`;
  if(!ids.length)return h+'<div class="mu">Még nem fúrtál bele ismeretlen üregbe. Fúrás közben a mélyben barlangok, föld alatti tavak, idegen kristályok – és a legenda szerint ~6,7 km mélyen maga a Pokol bejárata – várnak.</div>';
  const cnt={};for(const id of ids){const k=id==='hell'?'hell':id.split('_')[0];cnt[k]=(cnt[k]||0)+1}
  for(const k in T)if(cnt[k])h+=`<div class="card"><div class="stRow"><span>${T[k].ic} ${T[k].n}</span><b>×${cnt[k]}</b></div><span class="mu">${T[k].t}</span></div>`;return h},
 // ---- rajz ----
 blob(x,c,V,sc){const K=V.K,cx=V.SX(c.x),cy=V.SY(c.d),n=28;x.beginPath();for(let i=0;i<=n;i++){const a=i/n*6.2832,kk=c.t==='nuk'||c.t==='wrk'?.4:1,w=1+kk*(.13*Math.sin(a*3+c.x)+.08*Math.sin(a*7+c.d)+.05*Math.sin(a*13));
   const px=cx+Math.cos(a)*c.rx*K*w*sc,py=cy+Math.sin(a)*c.ry*K*w*sc*(Math.sin(a)>0?.82:1);i?x.lineTo(px,py):x.moveTo(px,py)}x.closePath()},
 draw(V){if(!V||!V.SX||V.ry==null)return;const x=V.x,K=V.K||10,w=V.w,h=V.h,F=CAV.found(),T0=(V.ts||0)/1e3,q=W.Gov?Gov.q:1;
  const x0=V.rx-(w/2)/K-80,x1=V.rx+(w/2)/K+80,d0=V.ry-(h/2)/K-60,d1=V.ry+(h/2)/K+60;if(d1<5)return;
  /* v7.0: PixiJS módban a barlangfalak és a tó/láva itt kerülnek a világpufferbe (js/gfxworld.js cavePass) */if(W.GW&&GW.cav)try{GW.cavePass(x)}catch(e){if(W.DBG)DBG.err='gw-cave: '+(e.message||e)}
  for(const c of CAV.near(x0,x1,d0,d1)){const near=Math.hypot(c.x-S.x,c.d-S.depth)<160+c.rx;if(!F[c.id]&&!near)continue;
   const cx=V.SX(c.x),cy=V.SY(c.d),RX=c.rx*K,RY=c.ry*K;x.save();try{
   // üreg: sötét belső, a kőzet pereme kiemelve
   /* v7.0: PixiJS módban a barlangfal és a tó/láva a WebGL-rétegből jön (js/gfxworld.js) – itt csak a perem és a díszek */const pg=!!(W.GW&&GW.cav);
   if(!pg){CAV.blob(x,c,V,1.06);x.fillStyle='rgba(0,0,0,.35)';x.fill()}
   CAV.blob(x,c,V,1);if(!pg){const g=x.createRadialGradient(cx,cy-RY*.3,RX*.1,cx,cy,Math.max(RX,RY));
   const pal={art:['#2a1d14','#0d0907'],fun:['#0f2522','#050b0a'],lake:['#0c1a24','#05090c'],cry:['#1f1430','#08050d'],ali:['#141a20','#06080a'],nuk:['#2a1a12','#080504'],wrk:['#211812','#070504'],sak:['#33261b','#0c0806'],hell:['#4a1206','#140402']}[c.t];
   g.addColorStop(0,pal[0]);g.addColorStop(1,pal[1]);x.fillStyle=g;x.fill()}x.strokeStyle='rgba(255,230,190,.16)';x.lineWidth=Math.max(1,K*.18);x.stroke();
   x.save();try{CAV.blob(x,c,V,1);x.clip();
   const fn=CAV['d_'+c.t];if(fn)fn(x,c,V,cx,cy,RX,RY,K,T0,q)}finally{x.restore()}}finally{x.restore()}}},
 // cseppkövek (közös)
 stal(x,c,cx,cy,RX,RY,K,col,n){x.fillStyle=col;for(let i=0;i<n;i++){const u=h1(c.x+i*7.7),px=cx+(u-.5)*1.7*RX,l=(.15+.35*h1(c.d+i*3.3))*RY,wd=(.25+.3*h1(i+c.x))*K;
   x.beginPath();x.moveTo(px-wd,cy-RY*1.05);x.lineTo(px+wd,cy-RY*1.05);x.lineTo(px,cy-RY*1.05+l);x.closePath();x.fill();
   if(i%2){x.beginPath();x.moveTo(px-wd*1.2,cy+RY);x.lineTo(px+wd*1.2,cy+RY);x.lineTo(px+wd*.3,cy+RY-l*.7);x.closePath();x.fill()}}},
 d_art(x,c,V,cx,cy,RX,RY,K,T0){CAV.stal(x,c,cx,cy,RX,RY,K,'#3a2a1c',9);
  // kormos tenyérlenyomatok és állatalakok
  for(let i=0;i<6;i++){const px=cx+(h1(c.x+i*5.1)-.5)*1.3*RX,py=cy+(h1(c.d+i*2.9)-.6)*.8*RY,s=K*(.5+.3*h1(i));x.fillStyle=i%2?'rgba(190,90,40,.55)':'rgba(220,150,80,.45)';
   if(i<4){x.beginPath();x.ellipse(px,py,s*.55,s*.7,0,0,7);x.fill();for(let f=0;f<5;f++){const a=-2.4+f*.42;x.beginPath();x.ellipse(px+Math.cos(a)*s*.95,py+Math.sin(a)*s*.95,s*.14,s*.36,a+1.57,0,7);x.fill()}}
   else{x.beginPath();x.ellipse(px,py,s*1.6,s*.6,0,0,7);x.fill();x.fillRect(px-s*1.2,py,s*.25,s*1.1);x.fillRect(px+s*.9,py,s*.25,s*1.1);x.beginPath();x.arc(px+s*1.7,py-s*.4,s*.45,0,7);x.fill()}}
  // a régi tűzhely parazsa
  const fx=cx+RX*.35,fy=cy+RY*.78;x.fillStyle='rgba(255,140,60,'+(.35+.15*Math.sin(T0*3))+')';x.beginPath();x.ellipse(fx,fy,K*1.2,K*.35,0,0,7);x.fill();V.lamp&&V.lamp(fx,fy,K*9,.45)},
 d_fun(x,c,V,cx,cy,RX,RY,K,T0,q){CAV.stal(x,c,cx,cy,RX,RY,K,'#1a2a27',7);const n=q>0?14:8;
  for(let i=0;i<n;i++){const px=cx+(h1(c.x+i*3.7)-.5)*1.7*RX,fl=i%3===0,py=fl?cy-RY*.85:cy+RY*.88,s=K*(.35+.6*h1(i*9+c.d)),gl=.6+.4*Math.sin(T0*1.5+i);
   x.fillStyle='#cfe8de';x.fillRect(px-s*.12,fl?py:py-s*1.1,s*.24,s*1.1);x.fillStyle=`rgba(80,255,210,${.55+.35*gl})`;x.beginPath();x.ellipse(px,fl?py+s*1.1:py-s*1.1,s*.7,s*.35,0,fl?0:3.1416,fl?3.1416:6.2832);x.fill();
   if(i%3===0&&V.GL)V.GL.push({x:px,y:fl?py+s:py-s,r:K*4,c:'80,255,210',i:.18*gl})}
  // lebegő spórák
  x.fillStyle='rgba(160,255,230,.7)';for(let i=0;i<(q>0?18:8);i++){const ph=(T0*.12+h1(i))%1,px=cx+(h1(i*7+c.x)-.5)*1.6*RX+Math.sin(T0+i)*K*.6,py=cy+RY*(.8-1.6*ph);x.globalAlpha=Math.sin(ph*3.14);x.fillRect(px,py,1.6,1.6)}x.globalAlpha=1;
  V.lamp&&V.lamp(cx,cy,Math.max(RX,RY)*1.1,.35)},
 d_lake(x,c,V,cx,cy,RX,RY,K,T0){CAV.stal(x,c,cx,cy,RX,RY,K,'#22313a',10);const wy=cy+RY*.15;
  if(!(W.GW&&GW.cav)){/* v7.0: PixiJS módban a víz shaderből (js/gfxfluid.js) */const g=x.createLinearGradient(0,wy,0,cy+RY);g.addColorStop(0,'rgba(60,140,190,.75)');g.addColorStop(1,'rgba(8,30,50,.95)');x.fillStyle=g;x.fillRect(cx-RX*1.2,wy,RX*2.4,RY*1.2);
  x.strokeStyle='rgba(190,235,255,.55)';x.lineWidth=1;for(let i=0;i<5;i++){const yy=wy+2+i*K*.5,sh=Math.sin(T0*1.3+i)*K*2;x.globalAlpha=.6-i*.1;x.beginPath();x.moveTo(cx-RX*.8+sh,yy);x.lineTo(cx+RX*.6+sh,yy);x.stroke()}x.globalAlpha=1}
  // csepegés
  const dp=(T0*.7)%1,dx=cx+RX*.2;x.fillStyle='rgba(200,240,255,.9)';x.fillRect(dx,cy-RY*.9+(wy-cy+RY*.9)*dp,1.5,3);if(dp>.92){x.strokeStyle='rgba(200,240,255,.6)';x.beginPath();x.ellipse(dx,wy+1,K*(dp-.9)*20,K*(dp-.9)*5,0,0,7);x.stroke()}},
 d_cry(x,c,V,cx,cy,RX,RY,K,T0,q){const n=q>0?16:9;
  for(let i=0;i<n;i++){const up=i%2===0,px=cx+(h1(c.x+i*4.3)-.5)*1.8*RX,base=up?cy+RY*.95:cy-RY*.95,L=RY*(.35+.6*h1(i*5+c.d)),W2=K*(.6+.8*h1(i+3)),tilt=(h1(i*11)-.5)*.6,
   col=i%3===0?[120,230,255]:[190,120,255],gl=.65+.35*Math.sin(T0*1.2+i*1.7),tip=[px+Math.sin(tilt)*L,base+(up?-1:1)*Math.cos(tilt)*L];
   const gg=x.createLinearGradient(px,base,tip[0],tip[1]);gg.addColorStop(0,`rgba(${col},.35)`);gg.addColorStop(1,`rgba(${col},${.85*gl})`);x.fillStyle=gg;
   x.beginPath();x.moveTo(px-W2,base);x.lineTo(tip[0]-W2*.25,tip[1]+(up?W2:-W2)*.6);x.lineTo(tip[0],tip[1]);x.lineTo(tip[0]+W2*.25,tip[1]+(up?W2:-W2)*.6);x.lineTo(px+W2,base);x.closePath();x.fill();
   x.strokeStyle=`rgba(255,255,255,${.35*gl})`;x.lineWidth=.8;x.beginPath();x.moveTo(px,base);x.lineTo(tip[0],tip[1]);x.stroke();
   if(i%3===0&&V.GL)V.GL.push({x:tip[0],y:tip[1],r:K*5,c:col.join(','),i:.22*gl})}
  V.lamp&&V.lamp(cx,cy,Math.max(RX,RY)*1.2,.45)},
 d_ali(x,c,V,cx,cy,RX,RY,K,T0){// sima fémtest, panelvonalak, villogó fények
  const hx=RX*.85,hy=RY*.45,g=x.createLinearGradient(0,cy-hy,0,cy+hy);g.addColorStop(0,'#9aa6b2');g.addColorStop(.45,'#3b434c');g.addColorStop(1,'#14181c');x.fillStyle=g;
  x.beginPath();x.ellipse(cx,cy+RY*.1,hx,hy,0,0,7);x.fill();x.strokeStyle='rgba(180,220,255,.25)';x.lineWidth=1;for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(cx+i*hx*.25,cy+RY*.1-hy*.9);x.lineTo(cx+i*hx*.25,cy+RY*.1+hy*.9);x.stroke()}
  for(let i=0;i<7;i++){const on=Math.sin(T0*2.2+i*.9)>.2,px=cx+(i-3)*hx*.26,py=cy+RY*.1;x.fillStyle=on?'#7cf0ff':'#1c3a44';x.beginPath();x.arc(px,py,K*.3,0,7);x.fill();if(on&&V.GL)V.GL.push({x:px,y:py,r:K*3,c:'120,240,255',i:.25})}
  V.lamp&&V.lamp(cx,cy,Math.max(RX,RY),.4)},
 // a sütött roncs a helyén (render/wreckfx.js), halvány parázzsal
 d_wrk(x,c,V,cx,cy,RX,RY,K,T0){const w=c.wk;if(!w)return;const ax=c.x+Math.cos(w.a)*6*w.s,ad=c.d+(c.t==='nuk'?RY/K*.3:0)+Math.sin(w.a)*6*w.s;WRFX.rest(x,V,w,ax,ad);V.lamp&&V.lamp(cx,cy,Math.max(RX,RY)*1.3,.5+.06*Math.sin(T0*1.3))},
 // kőlap, tőr, alagút: sütött kép (render/saknussemm.js)
 d_sak(x,c,V,cx,cy,RX,RY,K,T0){CAV.stal(x,c,cx,cy,RX,RY,K,'#2c211a',8);if(W.SAKR)SAKR.draw(x,cx,cy,K,T0);V.lamp&&V.lamp(cx,cy+RY*.2,Math.max(RX,RY)*1.2,.7)},
 d_nuk(x,c,V,cx,cy,RX,RY,K,T0){// üvegessé olvadt perem, még derengő repedések, kőhalom
  x.lineWidth=K*1.1;x.strokeStyle='rgba(58,84,64,.55)';CAV.blob(x,c,V,.97);x.stroke();x.lineWidth=K*.22;x.strokeStyle='rgba(178,226,186,.32)';CAV.blob(x,c,V,.93);x.stroke();
  const p=.6+.4*Math.sin(T0*.9);x.strokeStyle='#ff7a2c';x.lineWidth=Math.max(1,K*.09);for(let i=0;i<11;i++){const a=h1(c.x+i*3.3)*6.2832,r=.98-.3*h1(i*5.1),q=(h1(i*2.7)-.5)*.3;x.globalAlpha=.22+.4*p*h1(i*7);x.beginPath();x.moveTo(cx+Math.cos(a)*RX,cy+Math.sin(a)*RY);x.lineTo(cx+Math.cos(a+q*.5)*RX*(1+r)/2,cy+Math.sin(a+q*.5)*RY*(1+r)/2);x.lineTo(cx+Math.cos(a+q)*RX*r,cy+Math.sin(a+q)*RY*r);x.stroke()}x.globalAlpha=1;
  for(let i=0;i<18;i++){const u=(h1(i*3.9+c.d)-.5)*1.4,s=K*(.45+.9*h1(i*1.7)),px=cx+u*RX,py=cy+RY*.82*Math.sqrt(1-u*u)-s*.3-h1(i*6.1)*RY*.14;x.fillStyle=i%2?'#2b2019':'#3a2c21';x.beginPath();x.moveTo(px-s*.6,py);x.lineTo(px-s*.15,py-s*.5);x.lineTo(px+s*.5,py-s*.25);x.lineTo(px+s*.55,py+s*.35);x.lineTo(px-s*.4,py+s*.4);x.closePath();x.fill()}
  CAV.d_wrk(x,c,V,cx,cy,RX,RY,K,T0);V.lamp&&V.lamp(cx,cy+RY*.5,Math.max(RX,RY)*1.1,.3*p+.2)},
 d_hell(x,c,V,cx,cy,RX,RY,K,T0,q){// lávató, lávazuhatagok, obszidiánkapu izzó rúnákkal, felszálló parázs
  const ly=cy+RY*.45,pulse=.8+.2*Math.sin(T0*1.7);
  let g;if(!(W.GW&&GW.cav)){/* v7.0: PixiJS módban a lávató shaderből (js/gfxfluid.js) */g=x.createLinearGradient(0,ly,0,cy+RY);g.addColorStop(0,`rgba(255,190,60,${.95*pulse})`);g.addColorStop(.3,'rgba(240,80,10,.95)');g.addColorStop(1,'rgba(90,10,0,1)');x.fillStyle=g;x.fillRect(cx-RX*1.2,ly,RX*2.4,RY);
  x.strokeStyle='rgba(255,240,180,.6)';x.lineWidth=1.2;for(let i=0;i<6;i++){const sx=Math.sin(T0*.8+i)*K*3;x.beginPath();x.moveTo(cx-RX*.9+i*RX*.32+sx,ly+3+i%2*4);x.lineTo(cx-RX*.75+i*RX*.32+sx,ly+3+i%2*4);x.stroke()}}
  for(const s of[-.7,.75]){const fx=cx+RX*s,fw=K*(1.4+.4*Math.sin(T0*3+s));g=x.createLinearGradient(fx-fw,0,fx+fw,0);g.addColorStop(0,'rgba(255,90,10,0)');g.addColorStop(.5,'rgba(255,170,40,.95)');g.addColorStop(1,'rgba(255,90,10,0)');x.fillStyle=g;x.fillRect(fx-fw,cy-RY,fw*2,ly-cy+RY);if(V.GL)V.GL.push({x:fx,y:(cy-RY+ly)/2,r:K*10,c:'255,110,30',i:.3})}
  // obszidiánkapu
  const gx=cx,gy=ly,GW=RX*.42,GH=RY*1.1;x.fillStyle='#120a0c';x.fillRect(gx-GW,gy-GH,GW*.32,GH);x.fillRect(gx+GW*.68,gy-GH,GW*.32,GH);
  x.beginPath();x.moveTo(gx-GW*1.08,gy-GH);x.quadraticCurveTo(gx,gy-GH*1.45,gx+GW*1.08,gy-GH);x.lineTo(gx+GW*1.08,gy-GH*.88);x.quadraticCurveTo(gx,gy-GH*1.25,gx-GW*1.08,gy-GH*.88);x.closePath();x.fill();
  g=x.createRadialGradient(gx,gy-GH*.45,K,gx,gy-GH*.45,GW);g.addColorStop(0,`rgba(255,120,30,${.75*pulse})`);g.addColorStop(1,'rgba(80,0,0,.9)');x.fillStyle=g;x.fillRect(gx-GW*.68,gy-GH,GW*1.36,GH);
  x.fillStyle=`rgba(255,80,30,${.6+.4*Math.sin(T0*4)})`;x.font=`bold ${Math.max(8,K*1.2|0)}px "Zilla Slab",Georgia,serif`;x.textAlign='center';const R='ᚱᚢᚾᛖᛋᛏᛟᚾ';
  for(let i=0;i<5;i++){x.fillText(R[i%R.length],gx-GW*.84,gy-GH*(.85-i*.17));x.fillText(R[(i+3)%R.length],gx+GW*.84,gy-GH*(.85-i*.17))}x.textAlign='left';
  if(V.GL){V.GL.push({x:gx,y:gy-GH*.4,r:K*16,c:'255,90,20',i:.4*pulse});V.GL.push({x:cx,y:ly,r:K*24,c:'255,120,30',i:.35})}
  // felszálló parázs
  x.globalCompositeOperation='lighter';for(let i=0;i<(q>0?30:14);i++){const ph=(T0*(.18+h1(i)*.2)+h1(i*3))%1,px=cx+(h1(i*7)-.5)*2*RX+Math.sin(T0*2+i)*K,py=ly-ph*RY*1.4;x.fillStyle=`rgba(255,${150+h1(i)*80|0},60,${(1-ph)*.9})`;x.fillRect(px,py,2,2)}x.globalCompositeOperation='source-over';
  V.lamp&&V.lamp(cx,ly,RX*1.3,.8)}
};
W.CAV=CAV;
if(W.on){on('step',gd=>{try{CAV.check();CAV.heat(Math.min(gd||0,1))}catch(e){if(W.DBG)DBG.err='caves: '+(e.message||e)}});on('world.back',V=>{try{CAV.draw(V)}catch(e){if(W.DBG)DBG.err='caves: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
