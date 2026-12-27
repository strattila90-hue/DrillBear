/* Drill Up – sérülés, roncsolódás, robbanás, teljes újrakezdés és emlékhely (sírkő).
   S.dm = {t:láncleesett, c:ütés-sérülés (szikrázik; a fej rajza ép marad), m:olvadás 0..1, pend:{rec,why,t}}   S.tb = [{d:rekordmélység,t:idő,why}]
   A horpadás a páncél-állapotból (S.hp) következik, ezért javítással (hp=100) magától eltűnik.
   A robbanás: a páncél védőképessége elfogy (hő vagy ütés) -> js/doom.js jelenete -> a játék NULLÁRÓL indul, csak a sírkő és a roncs marad. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('damage');
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),R=(a,b)=>a+Math.random()*(b-a);
const TOMB_X=-50.5,HULL_PCT_R=13; // v5.96: a % jobb széle a bezáró x (r=9) előtt
const DMG={P:[],B:null,hot:0,lastHp:100,tt:0,
 st(){const d=S.dm=(S.dm&&typeof S.dm==='object')?S.dm:{};d.t=d.t?1:0;d.c=d.c?1:0;d.m=cl(+d.m||0,0,1);return d},
 dent(){return cl((100-(S.hp==null?100:S.hp))/100+(W.CRH?CRH.dent():0),0,1)},
 trk(){return !!DMG.st().t},
 spd(){return DMG.trk()?.22:1},                 // leesett lánccal csak vánszorog (vízszintesen)
 busy(){return !!DMG.B},
 gone(){return !!DMG.B&&DMG.B.t>=(DMG.B.kind==='crush'?WRECK.CR_PRE_S:DOOMDATA.TAKE_S)},
 // a hőterhelés (1 = a páncél határa)
 heatR(){try{const c=calc(),h=H[S.u.h];return S.depth>0?Math.max(c.Tm/h[1],c.P/h[2]):0}catch(e){return 0}},
 // ---- részecskék a gép saját (méteres) koordináta-rendszerében
 spawn(k,x,y,n){for(let i=0;i<(n||1);i++){if(DMG.P.length>260)DMG.P.shift();
  if(k==='smoke')DMG.P.push({k,x,y,vx:R(-.3,.5),vy:R(-1.4,-.7),l:0,L:R(1.4,2.6),r:R(.15,.3)});
  else if(k==='fire')DMG.P.push({k,x,y,vx:R(-.3,.3),vy:R(-2.2,-1.1),l:0,L:R(.35,.7),r:R(.18,.32)});
  else if(k==='spark')DMG.P.push({k,x,y,vx:R(-3.5,3.5),vy:R(-4.5,-.5),l:0,L:R(.25,.7),r:.05});
  else if(k==='drip')DMG.P.push({k,x,y,vx:R(-.1,.1),vy:R(.5,1.5),l:0,L:R(.6,1.2),r:R(.06,.1)})}},
 // ---- játéklogika
 step(dt){const D=DMG.st();DMG.tt+=dt;
  if(D.pend&&!DMG.B){DMG.finish();return}                          // újratöltés a robbanás közben: a végkifejlet azonnal lezajlik
  if(DMG.B){DMG.boom(dt);return}
  if(S.hp>=99.9){if(D.t||D.c||D.m){D.t=0;D.c=0;D.m=0}DMG.lastHp=100;DMG.P.length=0;return}
  const hp=S.hp,dh=DMG.lastHp-hp;DMG.lastHp=hp;
  // ütés / hirtelen sérülés: szikrázó sérülés, lehullott lánc
  if(dh>6){D.c=1;if(!D.t&&Math.random()<.5+dh/30){D.t=1;msg('{i:chain} Leesett a lánc! A gép lassan megy, amíg magától vissza nem teszi.')}DMG.spawn('spark',R(-9,-2),R(-1.6,1.4),14)}
  const r=DMG.heatR();DMG.hot=r;
  if(r>.88){D.m=cl(D.m+(r-.88)*dt*.06,0,1)}
  // lánc: rossz állapotban mozgás közben leesik
  if(!D.t&&hp<40&&(S.st==='L'||S.st==='R')&&Math.random()<dt*.06*(1-hp/40)){D.t=1;msg('{i:chain} Leesett a lánc! A gép lassan megy, amíg magától vissza nem teszi.');DMG.spawn('spark',-10,1.8,10)}
  // látványelemek
  const d=DMG.dent(),run=S.st!=='idle';
  if(d>.28&&Math.random()<dt*(2+d*9))DMG.spawn('smoke',R(-10.5,-3),-1.5,1);
  if(d>.45&&Math.random()<dt*(d-.35)*9)DMG.spawn('spark',R(-9.5,-3),R(-1.5,1.4),1+(Math.random()*5|0));
  if((d>.72||D.m>.35||r>1.15)&&Math.random()<dt*14)DMG.spawn('fire',R(-9,-4),-1.45,1);
  if(D.m>.25&&Math.random()<dt*D.m*8)DMG.spawn('drip',R(-11,-2),1.45,1);
  if(D.c&&run&&Math.random()<dt*5)DMG.spawn('spark',-.2,R(-.8,.8),1);
  // kritikus: figyelmeztetés
  if(hp<25&&(Math.floor(DMG.tt*1.2)!==Math.floor((DMG.tt-dt)*1.2)))try{beep(1500,.1,.1)}catch(e){}
  for(const p of DMG.P){p.l+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.k==='spark'||p.k==='drip')p.vy+=9*dt}
  DMG.P=DMG.P.filter(p=>p.l<p.L)},
 // ---- a gép rajza (a mach() végén, a gép méteres koordinátáiban)
 mach(x,o){const D=DMG.st(),d=DMG.dent(),m=D.m,ts=o.ts||0;
  const hc=(W.HC&&HC[S.u.h])||['#bbb','#777'];
  if(d>.04||m>.02||D.c||DMG.P.length){x.save();
   // horpadások: sötét mélyedés + fényes perem + gyűrődés-vonalak
   const n=Math.floor(d*8+(d>.02?1:0));
   for(let i=0;i<n;i++){const bx=-11+rnd(i*7+1)*8.6,top=rnd(i*7+2)>.5,by=top?-1.2:1.2,sz=.35+rnd(i*7+3)*.5+d*.35;
    const g=x.createRadialGradient(bx,by,.02,bx,by,sz);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(.65,'rgba(0,0,0,.22)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.ellipse(bx,by,sz,sz*.75,0,0,7);x.fill();
    x.strokeStyle='rgba(255,255,255,.45)';x.lineWidth=.04;x.beginPath();x.ellipse(bx,by,sz*.8,sz*.6,0,Math.PI*1.05,Math.PI*1.6);x.stroke();
    x.strokeStyle='rgba(0,0,0,.6)';x.lineWidth=.035;x.beginPath();for(let k=0;k<=5;k++){const px=bx-sz*.7+k*sz*.28,py=by+(k%2?-1:1)*sz*.26;k?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()}
   // meghorpadt, felgyűrődött felső lemez
   if(d>.25){x.fillStyle=hc[1];x.strokeStyle='rgba(0,0,0,.55)';x.lineWidth=.04;x.beginPath();x.moveTo(-9.4,-1.5);for(let k=0;k<=8;k++){const px=-9.4+k*.55,py=-1.5-(k%2?.07:.2)*(d-.15)*2.2*(.6+rnd(k+40)*.8);x.lineTo(px,py)}x.lineTo(-5,-1.5);x.closePath();x.fill();x.stroke()}
   // kiszakadt lemez: lyuk, benne sötét gépezet + izzás, lógó kábelek
   if(d>.5){const hx=-6.6,hy=-1.0,s=.6+(d-.5)*1.6;x.fillStyle='#0b0c0e';x.beginPath();x.moveTo(hx-s,hy+.15);x.lineTo(hx-s*.4,hy-.5);x.lineTo(hx+s*.2,hy-.35);x.lineTo(hx+s,hy-.55);x.lineTo(hx+s*.8,hy+.35);x.lineTo(hx,hy+.5);x.closePath();x.fill();
    x.strokeStyle=hc[0];x.lineWidth=.05;x.stroke();x.fillStyle='#2b2e33';x.fillRect(hx-s*.5,hy-.1,s*.5,.18);
    const fl=.5+.5*Math.sin(ts/90+1);x.save();x.globalCompositeOperation='lighter';x.fillStyle=`rgba(255,${120+fl*60|0},30,${.18+d*.3})`;x.beginPath();x.ellipse(hx,hy,s*.7,.3,0,0,7);x.fill();x.restore();
    x.strokeStyle='#14161a';x.lineWidth=.06;for(let k=0;k<3;k++){x.beginPath();x.moveTo(hx-s*.4+k*s*.35,hy+.2);x.quadraticCurveTo(hx-s*.4+k*s*.35+.2*Math.sin(ts/300+k),hy+.7,hx-s*.4+k*s*.35+.1,hy+.95+k*.12);x.stroke();x.fillStyle='#f0b020';x.beginPath();x.arc(hx-s*.4+k*s*.35+.1,hy+.95+k*.12,.04,0,7);x.fill()}}
   // égésnyomok
   if(d>.3||m>.1){const g=x.createLinearGradient(0,-1.5,0,-.3);g.addColorStop(0,`rgba(10,8,6,${.2+d*.4})`);g.addColorStop(1,'rgba(10,8,6,0)');x.fillStyle=g;x.fillRect(-10.4,-1.5,6.8,1.2)}
   // olvadás: izzó, megereszkedő burkolat, csöpögő fém
   if(m>.02){x.save();x.globalCompositeOperation='lighter';const g=x.createLinearGradient(0,-1.5,0,1.5);g.addColorStop(0,`rgba(255,90,20,${m*.55})`);g.addColorStop(.5,`rgba(255,200,90,${m*.45})`);g.addColorStop(1,`rgba(255,120,30,${m*.5})`);x.fillStyle=g;x.fillRect(-12,-1.5,10.4,3);x.restore();
    x.fillStyle=`rgba(255,150,40,${.5+.4*m})`;for(let k=0;k<Math.floor(m*7)+1;k++){const bx=-11.4+rnd(k+60)*9.2,L=.2+m*.9*(.5+.5*Math.sin(ts/700+k*1.7)),by=1.45;x.fillRect(bx-.04,by,.08,L);x.beginPath();x.arc(bx,by+L,.075,0,7);x.fill()}
    x.fillStyle='rgba(30,22,16,.75)';for(let k=0;k<Math.floor(m*9);k++){x.beginPath();x.ellipse(-11.2+rnd(k+90)*9,(rnd(k+95)-.5)*2.6,.22+rnd(k+99)*.2,.13,0,0,7);x.fill()}}
   x.restore()}
  // részecskék (füst, láng, szikra, olvadt csepp)
  if(DMG.P.length){x.save();for(const p of DMG.P){const u=p.l/p.L;
   if(p.k==='smoke'){x.fillStyle=`rgba(40,40,44,${.5*(1-u)})`;x.beginPath();x.arc(p.x,p.y,p.r+u*.7,0,7);x.fill()}
   else if(p.k==='fire'){x.globalCompositeOperation='lighter';x.fillStyle=`rgba(255,${190-u*120|0},40,${.8*(1-u)})`;x.beginPath();x.arc(p.x,p.y,p.r*(1-u*.5),0,7);x.fill();x.globalCompositeOperation='source-over'}
   else if(p.k==='spark'){x.globalCompositeOperation='lighter';x.strokeStyle=`rgba(255,${230-u*100|0},120,${1-u})`;x.lineWidth=.045;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-p.vx*.05,p.y-p.vy*.05);x.stroke();x.globalCompositeOperation='source-over'}
   else{x.fillStyle=`rgba(255,160,50,${1-u})`;x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill()}}x.restore()}},
 // ---- robbanás
 explode(why,info){if(DMG.B||DMG.st().pend)return;/* fekete doboz: a végzetes pillanat rögzítése ([tape] Mi történt?) */try{if(W.BB)BB.cap((info&&info.k)||'other',why,info)}catch(e){}try{if(W.DLOG){const k=info&&info.k;DLOG.lost(why||'A páncél elvesztette a védőképességét.',S.depth,k==='impact'||k==='heat'||k==='lava'||k==='fuel'?k:'other',info&&info.v,info&&info.tol)}}catch(e){}/* v7.15: a robbanás oka a diagnosztikai naplóba */const D=DMG.st();D.pend={rec:S.max||0,why:why||'A páncél elvesztette a védőképességét.',t:Date.now(),w:S.depth};if(info&&info.k==='core'&&info.w){D.pend.x=S.x;D.pend.r=info.r;D.pend.y=info.w}
  D.pend.wk=DOOM.mark();if(!D.pend.r)D.pend.x=S.x;/* v7.79: a roncs helye (js/doom.js) */
  DMG.B={t:0,kind:info&&info.k==='crush'?'crush':info&&info.k==='core'&&info.w&&W.NUK?'nuke':'',x:S.x,d:S.depth,podT:0};
  S.hp=0;/* v7.46: a páncél nem lehet negatív */S.st='idle';S.mode='';if(W.NET){NET.falling=false;NET.vz=0}try{alarm3()}catch(e){}msg(DMG.B.kind==='nuke'?NUK.TX.go:DMG.B.kind?CRH.TX.go:'{i:flame} A pajzs felmondta a szolgálatot – A GÉP ROBBAN!');try{save()}catch(e){}},
 boom(dt){const B=DMG.B;if(B.kind==='crush')return CRH.boom(B,dt);if(B.kind==='nuke')return NUK.boom(B,dt);DOOM.boom(B,dt)},
 // a végleges, kíméletlen újrakezdés (a sírkő kivételével MINDENT elveszít a játékos)
 finish(){const p=(S.dm&&S.dm.pend)||{rec:S.max||0,why:'Felrobbant.',t:Date.now()};
  const tb=(Array.isArray(S.tb)?S.tb:[]).concat([Object.assign({d:p.rec||0,t:p.t||Date.now(),why:p.why||'',w:p.w||0},p.r>0?{x:p.x,r:p.r,y:p.y}:null,p.wk?{x:p.x,wk:p.wk}:null)]).slice(-8);
  DMG.B=null;DOOM.done();DMG.P.length=0;DMG.lastHp=100;
  const bb=S.bb;const set=S.set;S=init();if(set)S.set=set;/* a beállítások (hang, nyelv, grafika) nem vesznek el */S.tb=tb;if(bb)S.bb=bb;/* a fekete doboz jelentése túléli az újrakezdést */S.v=window.Save?Save.VER:S.v;
  if(W.NET){NET.falling=false;NET.vz=0;NET.shake=0}try{W.BIT&&BIT.reset();W.DEP&&DEP.reset()}catch(e){}
  try{if(window.Save&&Save.fill){}}catch(e){}
  try{save()}catch(e){}try{view()}catch(e){}
  msg('{i:skull} Mindent elvesztettél. Új gép, nulla pénz-előny: kezdd elölről! Az emlékhelyet a műhely mellett találod (felszín, bal oldal).');if(p.r>0&&W.NUK)msg(NUK.TX.cav);if(W.BB&&BB.get())setTimeout(()=>{try{msg('{i:tape} A fekete doboz rögzítette, mi történt – nyomd meg a „Mi történt?” gombot.')}catch(e){}},4200)},
 // ---- rajzolás a világban
 world(V){const x=V.x,tb=S.tb;DMG.tombR=null;
  // sírkő a műhely mellett, a felszínen
  if(Array.isArray(tb)&&tb.length){const sx=V.SX(TOMB_X);if(sx>-60&&sx<V.w+60&&V.Ys>-120&&V.Ys<V.h+60){DMG.tomb(x,sx,V.Ys,V,tb);DMG.tombR={x:sx-28,y:V.Ys-62,w:104,h:68}/* koppintás: [tape] Mi történt? (blackbox.js) */}}},
 tomb(x,sx,Y0,V,tb){const last=tb[tb.length-1],best=tb.reduce((a,b)=>Math.max(a,b.d||0),0),day=V.day==null?1:V.day;x.save();x.translate(sx,Y0);
  x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.ellipse(0,1,22,4,0,0,7);x.fill();
  // föld-halom, virág, gyertya
  x.fillStyle=day>.4?'#5a4a36':'#2e2519';x.beginPath();x.ellipse(0,0,19,5,0,Math.PI,0);x.fill();
  const g=x.createLinearGradient(0,-52,0,0);g.addColorStop(0,'#aeb4ba');g.addColorStop(1,'#6e757c');x.fillStyle=g;
  x.beginPath();x.moveTo(-20,0);x.lineTo(-20,-38);x.quadraticCurveTo(-20,-58,0,-58);x.quadraticCurveTo(20,-58,20,-38);x.lineTo(20,0);x.closePath();x.fill();
  x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=1;x.stroke();x.fillStyle='rgba(255,255,255,.22)';x.fillRect(-19,-42,3,42);
  x.fillStyle='#3a3f45';x.fillRect(-1,-53,2,10);x.fillRect(-5,-50,10,2.4);   // kereszt
  x.fillStyle='#2b3036';x.font='bold 5px "Zilla Slab",Georgia,serif';x.textAlign='center';x.fillText('ITT NYUGSZIK',0,-37);x.fillText('A GÉP',0,-30);
  x.font='bold 7px "JetBrains Mono",ui-monospace,monospace';x.fillStyle='#1d2227';x.fillText(DMG.fd(best),0,-20);x.font='4px "Zilla Slab",Georgia,serif';x.fillText('rekordmélység',0,-13);
  x.fillStyle='#7a2f2f';for(const[px,c]of[[-23,'#c0463a'],[-26,'#d8b040'],[23,'#c0463a']]){x.fillStyle=c;x.beginPath();x.arc(px,-3,2.2,0,7);x.fill();x.strokeStyle='#2c6a2c';x.beginPath();x.moveTo(px,-1);x.lineTo(px,2);x.stroke()}
  const fl=.7+.3*Math.sin(V.ts/130);x.fillStyle='#e8e0d0';x.fillRect(26,-7,3,7);x.fillStyle=`rgba(255,200,80,${fl})`;x.beginPath();x.ellipse(27.5,-9,1.4,2.6,0,0,7);x.fill();
  if(day<.6){x.save();x.globalCompositeOperation='lighter';const gl=x.createRadialGradient(27.5,-9,0,27.5,-9,22);gl.addColorStop(0,'rgba(255,190,80,.35)');gl.addColorStop(1,'rgba(255,190,80,0)');x.fillStyle=gl;x.fillRect(-4,-35,50,50);x.restore()}
  // tábla az előző rekordokkal
  if(tb.length>1||true){x.fillStyle='#4a3a24';x.fillRect(34,-18,2,18);x.fillStyle='#6b5434';x.fillRect(30,-30,44,13);x.strokeStyle='#2a2013';x.lineWidth=.8;x.strokeRect(30,-30,44,13);x.fillStyle='#f0e6cc';x.font='4.4px "Zilla Slab",Georgia,serif';x.textAlign='left';
   x.fillText('Előző rekord: '+DMG.fd(last.d||0),32,-24);x.fillText('Eddig '+tb.length+'× tört össze',32,-19)}
  if(W.BB&&BB.get()){x.fillStyle='#ffe2a0';x.font='bold 5px "Zilla Slab",Georgia,serif';x.textAlign='center';x.fillText('{i:tape} Mi történt? – koppints',24,9)}
  x.restore()},
 fd:m=>DPT.fmt(m),
 gauge(V){if(W.PN&&!PN.vis('hull'))return;const x=V.x,hp=cl(S.hp==null?100:S.hp,0,100),r=DMG.heatR(),u=hp/100,bl=(hp<25||r>1)&&Math.floor(V.ts/280)%2===0;
  const fr=W.PN?PN.rc('face'):null,X=6,Y=fr?fr.y+fr.h+6:58,w=122,h=S.depth>0?40:30;if(W.PN)PN.reg('hull',X,Y,w,h);x.save();x.fillStyle='rgba(8,10,12,.62)';x.strokeStyle=bl?'#ff4a3a':'rgba(255,255,255,.18)';x.lineWidth=1;x.beginPath();x.roundRect?x.roundRect(X,Y,w,h,6):x.rect(X,Y,w,h);x.fill();x.stroke();
  // pajzs-ikon
  const col=u>.6?'#58e07c':u>.3?'#f0b83a':'#ff5a45';x.translate(X+13,Y+15);x.fillStyle=col;x.beginPath();x.moveTo(0,-9);x.lineTo(8,-6);x.lineTo(7,3);x.quadraticCurveTo(4,8,0,10);x.quadraticCurveTo(-4,8,-7,3);x.lineTo(-8,-6);x.closePath();x.globalAlpha=.9;x.fill();x.globalAlpha=1;
  x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.moveTo(0,-9);x.lineTo(8,-6);x.lineTo(7,3);x.quadraticCurveTo(4,8,0,10);x.closePath();x.fill();
  if(hp<95){x.strokeStyle='rgba(0,0,0,.8)';x.lineWidth=1.2;x.beginPath();x.moveTo(-2,-8);x.lineTo(1,-3);x.lineTo(-2,1);x.lineTo(1,6);x.stroke()}x.translate(-(X+13),-(Y+15));
  x.font='bold 9px "JetBrains Mono",ui-monospace,monospace';x.fillStyle='#cdbfa8';x.textAlign='left';x.fillText('PÁNCÉL',X+27,Y+11);x.font='bold 12px "JetBrains Mono",ui-monospace,monospace';x.fillStyle=col;x.textAlign='right';x.fillText(Math.round(hp)+'%',X+w-HULL_PCT_R,Y+12);
  // szegmentált sáv
  for(let i=0;i<10;i++){x.fillStyle=(i+.5)/10<=u?col:'rgba(255,255,255,.12)';x.fillRect(X+27+i*9,Y+17,7,6)}
  if(S.depth>0){const hr=cl(r,0,1.3),hc=hr<.7?'#58b8ff':hr<1?'#f0b83a':'#ff5a45';x.font='8px "IBM Plex Sans",system-ui,sans-serif';x.fillStyle='#9aa0a8';x.textAlign='left';x.fillText('HŐ',X+8,Y+34);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(X+27,Y+29,90,5);x.fillStyle=hc;x.fillRect(X+27,Y+29,90*Math.min(1,hr/1.3),5);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(X+27+90/1.3,Y+27,1,9)}
  x.restore()},
 hud(V){if(!DMG.B)try{DMG.gauge(V)}catch(e){}else if(DMG.B.kind==='nuke')NUKFX.hud(V);
  const t0=DMG.B&&DMG.B.kind==='nuke'?WRECK.NK_HUD_S:DMG.B&&DMG.B.kind?5.2:DOOMDATA.HUD_S;if(DMG.B&&DMG.B.t>=t0){const x=V.x,a=Math.min(1,(DMG.B.t-t0)/1.2);x.save();x.fillStyle=`rgba(0,0,0,${.3*a})`;x.fillRect(0,0,V.w,V.h);x.fillStyle=`rgba(255,120,90,${a})`;x.font='bold 22px "JetBrains Mono",ui-monospace,monospace';x.textAlign='center';x.fillText('A GÉP ELPUSZTULT',V.w/2,V.h*.2);x.font='13px "IBM Plex Sans",system-ui,sans-serif';x.fillStyle=`rgba(240,230,210,${a})`;x.fillText('Rekordmélység: '+DMG.fd(S.dm&&S.dm.pend?S.dm.pend.rec:S.max),V.w/2,V.h*.2+26);x.fillText('A legénység mentődrónnal kijutott.',V.w/2,V.h*.2+46);x.fillText('Újrakezdés nulláról…',V.w/2,V.h*.2+66);if(DMG.B.kind==='nuke')NUKFX.text(V,a);x.restore()}}
};
const clamp01=v=>cl(v,0,1);
W.DMG=DMG;
// a gombok nem működnek, amíg a robbanás zajlik
/* v7.30: a go() az index.html fő szkriptjében születik, e fájl után – a burkolás az első képkockánál történik (korábban sosem lépett életbe) */
DMG.wrap=()=>{if(DMG.wr||typeof W.go!=='function')return;const g0=W.go;W.go=function(s){if(DMG.busy())return;return g0.apply(this,arguments)};DMG.wr=1};
if(W.on){on('frame',dt=>{if(!DMG.wr)DMG.wrap();try{DMG.step(Math.min(dt,.1))}catch(e){DBG.err='damage: '+(e.message||e)}});on('world.back',V=>DMG.world(V));on('hud',V=>DMG.hud(V))}
})(window);
