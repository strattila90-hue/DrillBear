/* DrillUp Core Quest – a mélység hangulata: félelem ÉS kíváncsiság (csak látvány + finom hang, a játékállapothoz nem nyúl).
   Pszichológiai eszközök, mértékkel:
   • Szűkülő látómező: a mélységgel a fényszórók körén kívül egyre sűrűbb a sötét (klausztrofóbia), lassú „lélegző” lüktetéssel.
   • A sötét szélén néha egy szempár dereng fel, pislog, és eltűnik (ritka, kiszámíthatatlan – épp ezért nyugtalanító). Közelebb érve sosincs ott.
   • Kíváncsiság-horog: ha a közelben (≤ 450 m) fel nem fedezett üreg van, a gép szonárja időnként „pingel” (táguló gyűrű + halk hang),
     és a kép szélén egy lüktető „?” jelzi az irányt és a távolságot. Nem mondja meg, MI van ott – csak hogy VAN valami.
   • Rekord-pillanat: új mélységi rekord kerek határainál (50 m, 100 m, 250 m … ) nagy, aranyszínű felirat úszik be (jutalom-érzés).
   Minden a minőségváltót (Gov.q) és a csökkentett mozgás beállítást követi. */
(function(W){
'use strict';
const RULER_W=64; // a jobb oldali mélységvonalzó szélessége (háttérrel együtt), lásd js/gauge.js
const MARK_B=36,MARK_R=26; // a „?” jelző helyigénye lefelé (a távolság feliratával) és oldalra/fölfelé, képpont
W.MODS=W.MODS||[];W.MODS.push('dread');
const cl=(v,a,b)=>v<a?a:v>b?b:v,R=Math.random;
const MS=[50,100,250,500,1000,2000,3500,5000,7500,10000,12262,15000,20000,35000,50000,100000,250000,410000,660000,1e6,2e6,2890000,4e6,5150000,6e6,6371000];
const DR={eyes:null,eT:6,ping:0,pT:4,tgt:null,tT:0,ban:null,lastMax:-1,
 q(){return W.Gov?Gov.q:2},
 red(){try{return !!(W.NAT&&NAT.reduced&&NAT.reduced())}catch(e){return false}},
 // a legközelebbi, még fel nem fedezett üreg (≈ 2 mp-enként frissül)
 find(){if(!W.CAV||typeof S==='undefined'||S.depth<6)return null;const F=CAV.found(),x=S.x,d=S.depth,r=450;let best=null,bd=1e9;
  try{for(const c of CAV.near(x-r,x+r,d-r,d+r)){if(F[c.id]||c.id==='hell')continue;const dd=Math.hypot(c.x-x,c.d-d)-Math.max(c.rx,c.ry)*.6;if(dd<bd){bd=dd;best=c}}}catch(e){}
  return best?{c:best,dist:Math.max(0,bd)}:null},
 // ---- világ (a gép után, a kijelzők előtt) ----
 world(V){if(typeof S==='undefined')return;const ry=V.ry;if(ry<1.5||(W.CIN&&CIN.on&&W.CIN.lec))return;const x=V.x,w=V.w,h=V.h,t=V.ts/1000,q=DR.q(),dt=V.dt||.016;
  const deep=cl(Math.log10(1+ry/20)/2.4,0,1);/* 20 m: ~0,1 · 300 m: ~0,5 · 5 km: ~1 */
  const cx=V.cx-(W.CAM?CAM.ox:0),cy=V.cy-(W.CAM?CAM.oy:0)/* a jármű közepe */,br=DR.red()?0:Math.sin(t*.9)*.04;
  // 1) szűkülő látómező
  {const r0=Math.max(w,h)*(.62-.26*deep+br),g=x.createRadialGradient(cx,cy,r0*.32,cx,cy,r0*1.25);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.55,`rgba(2,1,1,${.28+.34*deep})`);g.addColorStop(1,`rgba(0,0,0,${.6+.32*deep})`);x.fillStyle=g;x.fillRect(0,0,w,h)}
  // 2) szempár a sötétben (ritkán)
  if(q>=1&&ry>25&&!DR.red()){DR.eT-=dt;if(!DR.eyes&&DR.eT<=0){DR.eT=14+R()*30*(1.2-deep);const a=R()*Math.PI*2,rr=Math.max(w,h)*(.4+R()*.12);const ex=cx+Math.cos(a)*rr,ey=cy+Math.sin(a)*rr*.7;if(ex>20&&ex<w-20&&ey>20&&ey<h-20)DR.eyes={x:ex-cx,y:ey-cy,t:0,d:1.6+R()*1.4,s:.7+R()*.6,c:R()<.5?'255,60,30':'190,255,120'}}
   const e=DR.eyes;if(e){e.t+=dt;const u=e.t/e.d;if(u>=1)DR.eyes=null;else{const blink=(u>.42&&u<.48)?.1:1,a=Math.sin(u*Math.PI)*blink*(.55+.4*deep),ex=cx+e.x,ey=cy+e.y,s=e.s*3;
    x.save();x.globalCompositeOperation='lighter';for(const sx of[-1,1]){const px=ex+sx*s*2.2;const g=x.createRadialGradient(px,ey,0,px,ey,s*4);g.addColorStop(0,`rgba(${e.c},${a})`);g.addColorStop(.25,`rgba(${e.c},${a*.35})`);g.addColorStop(1,`rgba(${e.c},0)`);x.fillStyle=g;x.fillRect(px-s*4,ey-s*4,s*8,s*8);x.fillStyle=`rgba(255,250,230,${a})`;x.beginPath();x.ellipse(px,ey,s*.55,s*.32*blink,0,0,7);x.fill()}x.restore()}}}
  // 3) szonár-ping az ismeretlen felé
  DR.tT-=dt;if(DR.tT<=0){DR.tT=2;DR.tgt=DR.find()}
  if(DR.tgt){DR.pT-=dt;if(DR.pT<=0){DR.pT=DR.tgt.dist<120?3.5:6.5;DR.ping=1e-3;DR.beep(DR.tgt.dist)}}
  if(DR.ping>0){DR.ping+=dt/2.2;if(DR.ping>=1)DR.ping=0;else{const u=DR.ping,rr=u*Math.max(w,h)*.55;x.save();x.strokeStyle=`rgba(120,255,210,${(1-u)*.32})`;x.lineWidth=2;x.beginPath();x.arc(cx,cy,rr,0,7);x.stroke();
   if(DR.tgt){const a=Math.atan2((DR.tgt.c.d-S.depth),(DR.tgt.c.x-S.x));x.strokeStyle=`rgba(160,255,225,${(1-u)*.8})`;x.lineWidth=4;x.beginPath();x.arc(cx,cy,rr,a-.12,a+.12);x.stroke()}x.restore()}}},
 beep(dist){try{if(typeof AC==='undefined'||!AC||AC.state!=='running')return;const o=AC.createOscillator(),g=AC.createGain(),v=(typeof S!=='undefined'&&S.set?S.set.vol:60)/100*.05;o.type='sine';const f=dist<120?1320:980;o.frequency.setValueAtTime(f,AC.currentTime);o.frequency.exponentialRampToValueAtTime(f*.82,AC.currentTime+.5);
  g.gain.setValueAtTime(0,AC.currentTime);g.gain.linearRampToValueAtTime(v,AC.currentTime+.01);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+.9);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+.95)}catch(e){}},
 // ---- kijelző: „?” a kép szélén + rekord-felirat ----
 hud(V){if(typeof S==='undefined'||(W.DMG&&DMG.busy&&DMG.busy()))return;const x=V.x,w=V.w,h=V.hv||V.h,t=V.ts/1000;
  if(DR.tgt&&S.depth>6&&!(W.NET&&NET.falling)/* v8.41: zuhanás közben nem fordulhat arra, és a sebesség kijelzésére kerülne */){const c=DR.tgt.c,dx=c.x-S.x,dd=c.d-S.depth,a=Math.atan2(dd,dx),cx=w/2,cy=h/2,mx=w/2-46,my=h/2-46,k=Math.min(mx/Math.max(1e-3,Math.abs(Math.cos(a))),my/Math.max(1e-3,Math.abs(Math.sin(a)))),D=W.DESK,hb=D&&D.hb;let py=cy+Math.sin(a)*k,px=cx+Math.cos(a)*k;
   /* a jobb szélen álló mélységvonalzó (js/gauge.js: bal széle w−64) elé – ne takarják egymást */if((V.h||h)-114>=160&&px>w-RULER_W-26)px=Math.max(46,w-RULER_W-26);
   /* az alsó irányfelirat sávja (DESK.dl) és a HAZA gomb fölött marad, a távolság feliratával együtt */py=Math.min(py,(D&&D.dl>0?D.dl:h-34)-MARK_B);if(hb&&px+MARK_R>hb.x)py=Math.min(py,hb.y-MARK_B);py=Math.max(MARK_R,py);
   if(W.TUB&&TUB.on){px=TUB.keep(px,w,MARK_R);if(hb)py=Math.min(py,hb.y-MARK_B);/* v8.41: a célok sora fölött, a felső célsáv alatt */if(W.EDGL){const n=EDGL.rows(V.ts);if(n)py=Math.min(py,EDGL.y(h,n-1)-MARK_B)}if(W.OREGB&&OREGB.top>0)py=Math.max(py,OREGB.top+MARK_R)}/* v8.38: a képszéli csövek között, a SÁV és a HAZA gomb fölött */
   const p=.55+.45*Math.sin(t*3.2),d=DR.tgt.dist;x.save();x.translate(px,py);x.globalAlpha=.55+.35*p;x.fillStyle='rgba(6,20,18,.75)';x.strokeStyle=`rgba(120,255,210,${.6+.4*p})`;x.lineWidth=2;x.beginPath();x.arc(0,0,17,0,7);x.fill();x.stroke();
   x.rotate(a);x.fillStyle='rgba(140,255,220,.9)';x.beginPath();x.moveTo(24,0);x.lineTo(17,-6);x.lineTo(17,6);x.closePath();x.fill();x.rotate(-a);
   x.fillStyle='#bfffea';x.font='bold 18px "JetBrains Mono",ui-monospace,monospace';x.textAlign='center';x.fillText('?',0,6);x.font='bold 10px "JetBrains Mono",ui-monospace,monospace';x.fillStyle='rgba(200,255,235,.9)';x.fillText('~'+(d<1000?Math.round(d/10)*10+' m':nf(d/1000,1)+' km'),0,31);x.restore()}
  // rekord-felirat
  const mx=S.max||0;if(DR.lastMax<0)DR.lastMax=mx;if(mx>DR.lastMax){const hit=MS.filter(m=>m>DR.lastMax&&m<=mx).pop();DR.lastMax=mx;if(hit&&!(W.CIN&&CIN.on))DR.ban={m:hit,t:0}}
  if(W.GMO&&GMO.on)DR.ban=null;const b=DR.ban;if(b){b.t+=V.dt||.016;const D=3.4,u=b.t/D;if(u>=1)DR.ban=null;else{const a=Math.min(1,b.t/.35,(D-b.t)/.6),sc=1+.12*Math.max(0,1-b.t/.35),y=W.TUB&&TUB.on&&W.OREGB&&OREGB.top>0?Math.max(h*.3,OREGB.top+44):h*.3;/* v8.41: a célsáv alatt */
   x.save();x.globalAlpha=a;x.textAlign='center';x.translate(w/2,y);x.scale(sc,sc);const g=x.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,'rgba(0,0,0,.62)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(-w/2,-38,w,62);
   x.font='bold 12px "JetBrains Mono",ui-monospace,monospace';x.fillStyle='#ffd98a';x.fillText('ÚJ MÉLYSÉGI REKORD',0,-16);x.font='900 34px "JetBrains Mono",ui-monospace,monospace';x.shadowColor='rgba(255,170,40,.9)';x.shadowBlur=18;x.fillStyle='#ffe2a0';
   x.fillText(typeof fd==='function'?fd(b.m).replace(/ \(.*\)$/,''):(b.m+' m'),0,16);x.restore()}}}
};
W.DREAD=DR;
if(W.on){on('world.front',V=>{try{DR.world(V)}catch(e){if(W.DBG)DBG.err='dread: '+(e.message||e)}});on('hud',V=>{try{if(!(W.CIN&&CIN.on))DR.hud(V)}catch(e){if(W.DBG)DBG.err='dread2: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
