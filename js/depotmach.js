/* DrillUp – a fúrógép felülnézetben (v5.97), a felülnézeti depóhoz (depottop.js).
   Ugyanazokból a fejlesztési adatokból rajzol, mint az oldalnézeti mach(): páncél színe (HC[S.u.h] / festés), merevítőgyűrűk (ERA('h')),
   fúrófej (HDC/HT[S.u.f]), meghajtás (ERA('d'): gőzkazán -> dízel -> villany), lánctalp anyaga (TRK.mat), sérülés (S.hp).
   Koordináták méterben: x a hossztengely (hátul −12,2 … fúrócsúcs +0,5), y keresztben. A depóban a mozdonnyal arányos (MACH_LEN_M).
   Fő ciklus: a mozdulatlan gép egy gyorsítótárazott kép (csak fejlesztéskor / napszakváltáskor rajzolódik újra); képkockánként csak a füst és a villogó. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('depotmach');
const X0=-12.4,X1=.7,Y0=-2.85,Y1=3.4,  // a rajz befoglalója (m), az árnyékkal együtt
 NATIVE_LEN_M=12.7,                  // a gép rajzának hossza (hátsó perem -> fúrócsúcs)
 SPR_PAD=2,                          // képpont-ráhagyás a gyorsítótárazott kép szélén
 RING_MAX=6,RING_SPAN_M=2.3,         // merevítőgyűrűk: legfeljebb 6, a pajzs elején 2,3 m-en
 SMOKE_N=4,SMOKE_PERIOD_MS=2200,     // gőzkazán füstje
 BEACON_MS=120,                      // a figyelmeztető villogó üteme
 CHECK_MS=500;                       // ennyi időnként nézzük meg, változott-e a gép (fejlesztés, festés)
const R=(x,a,b,c,d,f)=>{x.fillStyle=f;x.fillRect(a,b,c,d)};
const rr=(x,a,b,c,d,r)=>{x.beginPath();if(x.roundRect)x.roundRect(a,b,c,d,r);else x.rect(a,b,c,d)};
// a játék globális (let/const) táblái nem a window-on vannak, de a klasszikus szkriptek közös névterében közvetlenül elérhetők
const st=()=>{const sv=typeof S!=='undefined'?S:null,hcT=typeof HC!=='undefined'?HC:null,hdT=typeof HDC!=='undefined'?HDC:null,htT=typeof HT!=='undefined'?HT:null;let tier=0,he=0;try{tier=typeof ERA==='function'?ERA('d'):0;he=typeof ERA==='function'?ERA('h'):0}catch(e){}
 const u=(sv&&sv.u)||{},hl=Math.max(0,Math.min(9,u.h|0)),ht=Math.max(0,Math.min(9,u.f|0));
 let hc=hcT?hcT[hl]:['#a8603c','#4a281a'];try{if(W.PNT&&PNT.hc)hc=PNT.hc(hc)}catch(e){}
 let tc='#3a3a3e';try{const m=W.TRK&&TRK.mat?TRK.mat():null;if(m&&m.col)tc=m.col}catch(e){}
 return{tier,he,hl,ht,c1:hc[0],c2:hc[1],hd:hdT?hdT[ht]:['#c08060','#6a3a24','#2a160e'],tk:htT?htT[ht]:'#8a5a3c',tc,hp:sv&&isFinite(sv.hp)?sv.hp:100}};
// hengerpalást felülről: a fény a tengely mentén csillan, a két szél sötét
function cylT(x,a,b,r,c1,c2){const g=x.createLinearGradient(0,-r,0,r);g.addColorStop(0,'#15171a');g.addColorStop(.12,c2);g.addColorStop(.38,c1);g.addColorStop(.47,'#ffffff');g.addColorStop(.56,c1);g.addColorStop(.85,c2);g.addColorStop(1,'#101114');x.fillStyle=g;x.fillRect(a,-r,b-a,2*r)}
// a teljes (mozdulatlan) gép, méterben
function body(x,o,lit){
 x.fillStyle='rgba(0,0,0,.22)';rr(x,-11.45,-1.9,12.2,4.9,.6);x.fill();
 // lánctalpak
 for(let s=0;s<2;s++){const y0=s?1.55:-2.45;R(x,-11.35,y0,9.9,.9,'#1b1b1e');x.fillStyle=o.tc;for(let q=-11.3;q<-1.5;q+=.45)x.fillRect(q,y0+.06,.26,.78);R(x,-11.35,y0+.38,9.9,.14,'rgba(0,0,0,.35)');R(x,-11.5,y0+.12,.3,.66,'#2a2c30');R(x,-1.6,y0+.12,.3,.66,'#2a2c30')}
 // tolólapok (behúzva)
 for(let s=0;s<2;s++){const yi=2.45;R(x,-8.8,s?yi:-yi-.28,2.8,.28,'#2f3136');x.fillStyle='#55585e';for(let i=0;i<12;i++)x.fillRect(-8.7+i*.23,s?yi+.08:-yi-.2,.1,.1)}
 // hátsó test: henger Ø3 m, karimák, szegecssorok
 cylT(x,-12.2,-5.6,1.5,o.c1,o.c2);x.fillStyle='#26282c';x.fillRect(-12.28,-1.55,.16,3.1);x.fillRect(-9.68,-1.55,.16,3.1);x.fillRect(-5.78,-1.55,.16,3.1);
 x.fillStyle='rgba(255,255,255,.3)';for(let i=0;i<14;i++){x.fillRect(-12+i*.46,-1.3,.07,.07);x.fillRect(-12+i*.46,1.23,.07,.07)}
 // fülketető: tetőablakok, korlát, búvónyílás
 x.strokeStyle='#d0d4d8';x.lineWidth=.05;x.strokeRect(-9.3,-1.05,3.4,2.1);
 if(!(W.HATCH&&HATCH.on()))/* az oldalajtós gépen nincs tetőablak */for(let i=0;i<3;i++){x.fillStyle=lit?'#ffd98a':'#7fb0cc';rr(x,-9.1+i*1.05,-.85,.9,.5,.08);x.fill();x.fillStyle='rgba(255,255,255,.35)';x.fillRect(-9.05+i*1.05,-.82,.4,.08)}
 x.fillStyle='#3a3d44';x.beginPath();x.arc(-7,.45,.38,0,7);x.fill();x.strokeStyle='#888';x.lineWidth=.04;x.stroke();R(x,-7.3,.42,.6,.06,'#888');
 // meghajtás a tetőn hátul
 const t=o.tier;
 if(t<2){const g=x.createLinearGradient(0,-.6,0,.6);g.addColorStop(0,'#7a4318');g.addColorStop(.45,'#f0a870');g.addColorStop(1,'#6a3510');x.fillStyle=g;rr(x,-11.8,-.6,2.4,1.2,.5);x.fill();R(x,-11.2,-.6,.12,1.2,'#e0b050');R(x,-10.2,-.6,.12,1.2,'#e0b050');
  x.fillStyle='#1c1c1c';x.beginPath();x.arc(-11.15,0,.36,0,7);x.fill();x.fillStyle='#3a3a3a';x.beginPath();x.arc(-11.15,0,.22,0,7);x.fill()}
 else if(t<4){R(x,-11.8,-.75,2.5,1.5,'#3d4a40');x.strokeStyle='#222';x.lineWidth=.05;x.beginPath();for(let i=0;i<10;i++){x.moveTo(-11.7+i*.24,-.68);x.lineTo(-11.7+i*.24,.68)}x.stroke();
  x.fillStyle='#222';x.beginPath();x.arc(-9.95,-.4,.2,0,7);x.fill();
  if(t===3){x.fillStyle='#8d949c';x.beginPath();x.arc(-10.6,.3,.42,0,7);x.fill();x.fillStyle='#222';for(let i=0;i<6;i++){const a=i*1.047;x.save();x.translate(-10.6,.3);x.rotate(a);x.fillRect(0,-.06,.38,.12);x.restore()}}}
 else{const g=x.createLinearGradient(0,-.7,0,.7);g.addColorStop(0,'#8f959c');g.addColorStop(.45,'#f6f8fa');g.addColorStop(1,'#7f858c');x.fillStyle=g;rr(x,-11.9,-.7,2.7,1.4,.65);x.fill();
  if(t>4){x.strokeStyle=t===6?'#c9a2ff':'#6fc1ff';x.lineWidth=.1;for(let i=0;i<3;i++){x.beginPath();x.ellipse(-11.3+i*.8,0,.12,.55,0,0,7);x.stroke()}}
  x.fillStyle='#f5c518';x.beginPath();x.arc(-10.55,0,.34,0,7);x.fill();x.fillStyle='#111';for(let k=0;k<3;k++){x.beginPath();x.moveTo(-10.55,0);x.arc(-10.55,0,.3,-.5+k*2.09,.5+k*2.09);x.fill()}}
 // csuklós szakasz
 R(x,-5.6,-1.4,.9,2.8,'#0b0b0d');x.fillStyle='#2a2a2e';for(let i=0;i<5;i++)x.fillRect(-5.6+i*.2,-1.4,.07,2.8);
 for(let s=0;s<2;s++){const yy=s?1.1:-1.1;R(x,-6.3,yy-.13,.8,.26,'#2b2d31');R(x,-5.6,yy-.07,.9,.14,'#dfe3e8')}
 if(W.JSK&&JSK.on()){// csuklós gép: a csap két vége oldalt, a felső kormányhenger
  for(let s=0;s<2;s++){const y=s?1.36:-1.74;R(x,-5.46,y-.03,.62,.44,'#0b0d10');R(x,-5.42,y,.54,.38,'#2f333a');R(x,-5.3,y+.05,.3,.28,'#e8842a');R(x,-5.27,y+.08,.1,.1,'#ffc070')}
  R(x,-5.7,-.1,1.6,.2,'#0b0d10');R(x,-5.7,-.07,1.6,.14,'#dfe3e8');R(x,-6.99,-.2,1.69,.4,'#0b0d10');R(x,-6.95,-.16,1.61,.32,'#8a4a28');R(x,-6.95,-.1,1.61,.1,'#e8a878')}
 // elülső pajzs: sárga-fekete sáv, merevítőgyűrűk (páncélszint)
 cylT(x,-4.7,-1.6,1.65,o.c1,o.c2);for(let i=0;i<7;i++)R(x,-4.7,-1.65+i*.47,.3,.47,i%2?'#f0b020':'#222');
 {const n=Math.min(RING_MAX,o.he+2),sp=RING_SPAN_M/Math.max(1,n);for(let k=0;k<n;k++)R(x,-1.95-k*sp,-1.65,.16,3.3,o.c1)}
 x.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<6;i++){x.fillRect(-4.2+i*.45,-1.45,.07,.07);x.fillRect(-4.2+i*.45,1.38,.07,.07)}
 if(W.JSK&&JSK.on()){// a felső hibrid dörzspajzs felülről: sima szegmensek, köztük szemcsés betétek; a henger és a két kar füle
  x.fillStyle='#0b0d10';rr(x,-4.3,-.95,2.2,1.9,.14);x.fill();x.fillStyle='#7d848c';rr(x,-4.25,-.9,2.1,1.8,.1);x.fill();
  for(let i=0;i<6;i++){const a=-4.2+i*.34;R(x,a,-.82,.28,1.64,i&1?'#9aa1a9':'#8b929b');R(x,a+.05,-.66,.18,1.32,'#2a2523');for(let k=0;k<22;k++){x.fillStyle=k%4?'#6f6156':'#e6dfd0';x.fillRect(a+.06+((k*.37+i*.21)%1)*.14,-.63+((k*.618+i*.13)%1)*1.24,.03,.03)}}
  R(x,-4.55,-.14,.3,.28,'#b8683a')}
 for(let s=0;s<2;s++){const py=s?1.6:-1.95;R(x,-2.4,py,.7,.35,'#222');x.fillStyle=lit?'#fff7c0':'#d8d4b0';x.fillRect(-1.85,py+.06,.12,.23)}
 // fúrófej: kúp, spirális vágóélek, vágófogak, csúcs
 {const hd=o.hd;x.beginPath();x.ellipse(-1.6,0,1.6,1.85,0,-Math.PI/2,Math.PI/2);x.closePath();const g=x.createLinearGradient(0,-1.85,0,1.85);g.addColorStop(0,hd[2]);g.addColorStop(.3,hd[1]);g.addColorStop(.5,hd[0]);g.addColorStop(.7,hd[1]);g.addColorStop(1,hd[2]);x.fillStyle=g;x.fill();x.strokeStyle='#1d1f22';x.lineWidth=.06;x.stroke();
  for(let k=0;k<6;k++){x.beginPath();let on=false;for(let s=0;s<=14;s++){const q=s/14*.95,r=1.85*Math.sqrt(1-q*q),a=1.1+k*Math.PI/3+q*2.6,yy=r*Math.sin(a),px=-1.6+1.6*q;if(Math.cos(a)>0){if(on)x.lineTo(px,yy);else x.moveTo(px,yy);on=true}else on=false}x.strokeStyle='#15171a';x.lineWidth=.16;x.stroke();x.strokeStyle='#e6e9ed';x.lineWidth=.05;x.stroke()}
  for(let k=0;k<6;k++)for(let j=0;j<3;j++){const q=.3+j*.24,r=1.85*Math.sqrt(1-q*q),a=1.1+k*Math.PI/3+q*2.6;if(Math.cos(a)>0){x.fillStyle=o.tk;x.strokeStyle='#222';x.lineWidth=.03;x.beginPath();x.arc(-1.6+1.6*q,r*Math.sin(a),.1+o.ht*.01,0,7);x.fill();x.stroke()}}
  x.fillStyle='#9aa0a6';x.beginPath();x.moveTo(-.1,-.35);x.lineTo(.5,0);x.lineTo(-.1,.35);x.closePath();x.fill()}
 // sérülés: repedések
 if(o.hp<75){x.strokeStyle='#111';x.lineWidth=.05;const n=Math.ceil((100-o.hp)/10);for(let i=0;i<n;i++){const b=-2-((i*.37)%1)*9,c=((i*.61)%1)*2-1;x.beginPath();x.moveTo(b,c);x.lineTo(b+.3,c+.4);x.lineTo(b-.1,c+.7);x.stroke()}}
}
const DM={c:null,key:'',err:'',chk:-1e9,pm:0,lit:false,tier:0,
 // a gépkép kulcsa: csak változáskor épül újra (fejlesztés, festés, sérülés-sáv, napszak, lépték)
 sprite(pm,lit){const o=st(),k=o.tier+'|'+o.he+'|'+o.hl+'|'+o.ht+'|'+o.c1+'|'+o.c2+'|'+o.tc+'|'+(o.hp<75?Math.ceil((100-o.hp)/10):0)+'|'+(lit?1:0)+'|'+Math.round(pm*20);
  DM.tier=o.tier;if(k===DM.key&&DM.c)return DM.c;DM.key=k;
  try{if(!W.document||!document.createElement)return null;const c=DM.c||document.createElement('canvas'),w=Math.ceil((X1-X0)*pm)+SPR_PAD*2,h=Math.ceil((Y1-Y0)*pm)+SPR_PAD*2;if(!c.getContext)return null;c.width=Math.max(1,w);c.height=Math.max(1,h);
   const x=c.getContext('2d');if(!x)return null;x.setTransform(pm,0,0,pm,SPR_PAD-X0*pm,SPR_PAD-Y0*pm);body(x,o,lit);DM.c=c;DM.tier=o.tier;return c}catch(e){DM.err=e.message;return null}},
 // rajz a vásznon: (cx, cy) a gép közepe képpontban, a hossza len képpont; ts ms
 draw(x,cx,cy,len,ts,act,lit,d){if(!(len>0)||!isFinite(cx)||!isFinite(cy))return;const pm=len/NATIVE_LEN_M,dpr=d>0?d:1,spm=pm*dpr,left=cx-(X1-X0)*pm/2,top=cy+Y0*pm;
  // a gép állapotát (fejlesztés, festés…) csak félmásodpercenként nézzük meg – a képkockánkénti útvonal nem foglal memóriát
  let c=DM.c;if(!c||spm!==DM.pm||lit!==DM.lit||ts-DM.chk>CHECK_MS||ts<DM.chk){DM.chk=ts;DM.pm=spm;DM.lit=lit;c=DM.sprite(spm,lit)}
  if(c)x.drawImage(c,left-SPR_PAD/dpr,top-SPR_PAD/dpr,c.width/dpr,c.height/dpr);
  else{x.save();x.translate(left-X0*pm,cy);x.scale(pm,pm);body(x,st(),lit);x.restore()}
  // élő részek: gőzkazán füstje, figyelmeztető villogó
  const bx=left-X0*pm;x.save();x.translate(bx,cy);x.scale(pm,pm);
  if((DM.tier|0)<2){x.fillStyle='#e1e1dc';for(let k=0;k<SMOKE_N;k++){const q=((ts/SMOKE_PERIOD_MS+k/SMOKE_N)%1);x.globalAlpha=.5*(1-q);x.beginPath();x.arc(-11.15-q*2.6,-q*1.2,.35+q*1.1,0,7);x.fill()}x.globalAlpha=1}
  x.fillStyle=act&&Math.sin(ts/BEACON_MS)>0?'#ff9a1a':'#6a3b0c';x.beginPath();x.arc(-6.6,-.95,.2,0,7);x.fill();x.restore()},
 LEN:NATIVE_LEN_M,BOX:[X0,Y0,X1,Y1]};
W.DM=DM;
})(typeof window!=='undefined'?window:globalThis);
