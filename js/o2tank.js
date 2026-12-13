/* Drill Up – a személyzet légtartálya (csak látvány + hang, a játékmenetre nincs hatása).
   Kompozit (szénszálas tekercselésű) oxigénpalack a hajótest oldalára pántolva – az űrhajók nagynyomású tartályainak mintájára –,
   zöld O₂-sávval, réz szelepfejjel, kézikerékkel, kis nyomásmérővel és biztonsági lefúvószeleppel.
   Föld alatt a fülke levegője időnként cserélődik: ilyenkor a lefúvószelep rövid, sziszegő fehér felhőt ereget, a nyomásmérő mutatója
   lebillen, majd visszaáll. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('o2tank');
const TAU=Math.PI*2,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const O2={A0:-9.3,A1:-6.7,B:-.95,R:.3,   // a palack helye: tengely menti végpontok, magasság, sugár (méter)
 t:25+Math.random()*30,vent:0,p:1,
 // következő csere 40–90 mp múlva; a lefúvás ~0,7 mp
 upd(dt){if(typeof S==='undefined')return;const under=S.depth>2;
  if(O2.vent>0){O2.vent=Math.max(0,O2.vent-dt);O2.p+=(.72-O2.p)*Math.min(1,dt*6)}else O2.p+=((W.DRV?DRV.o2f():1)-O2.p)*Math.min(1,dt*.8);/* a mutató a kabinlevegőt (DRV oxygenPct) követi */
  if(!under)return;O2.t-=dt;if(O2.t<=0){O2.t=40+Math.random()*50;O2.blow()}},
 blow(){O2.vent=.7;try{if(W.hiss)hiss(.5)}catch(e){}},
 draw(V){if(!V||!V.lw||typeof S==='undefined')return;const x=V.x,lw=V.lw,K=V.K||8,px=m=>Math.max(.8,m*K);
  const p0=lw(O2.A0,O2.B),p1=lw(O2.A1,O2.B),o=lw(O2.A0,O2.B-1),dx=p1[0]-p0[0],dy=p1[1]-p0[1],len=Math.hypot(dx,dy);if(len<4)return;
  // helyi rendszer: u a palack tengelye (a farok felől az orr felé), v „felfelé” (a test teteje felé)
  const ux=dx/len,uy=dy/len,vl=Math.hypot(o[0]-p0[0],o[1]-p0[1])||1,vx=(o[0]-p0[0])/vl,vy=(o[1]-p0[1])/vl,r=px(O2.R);
  x.save();x.transform(ux,uy,vx,vy,p0[0],p0[1]);
  // árnyék + kompozit test félgömb végekkel
  x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.roundRect?x.roundRect(1,-r+2,len,r*2,r):x.rect(1,-r+2,len,r*2);x.fill();
  let g=x.createLinearGradient(0,-r,0,r);g.addColorStop(0,'#5b6067');g.addColorStop(.35,'#2f3338');g.addColorStop(1,'#141619');
  x.fillStyle=g;x.beginPath();x.roundRect?x.roundRect(0,-r,len,r*2,r):x.rect(0,-r,len,r*2);x.fill();x.strokeStyle='#0c0d0f';x.lineWidth=.8;x.stroke();
  // szénszálas tekercselés (ferde vonalak)
  x.save();x.clip();x.strokeStyle='rgba(255,255,255,.07)';x.lineWidth=Math.max(.5,r*.09);for(let i=-r*2;i<len+r*2;i+=r*.55){x.beginPath();x.moveTo(i,-r);x.lineTo(i+r*1.2,r);x.stroke()}
  x.strokeStyle='rgba(0,0,0,.25)';for(let i=-r*2;i<len+r*2;i+=r*.55){x.beginPath();x.moveTo(i+r*1.2,-r);x.lineTo(i,r);x.stroke()}
  // zöld oxigénsáv + felirat
  const bx=len*.34,bw=len*.3;x.fillStyle='#2f8a4e';x.fillRect(bx,-r,bw,r*2);x.fillStyle='rgba(255,255,255,.85)';x.fillRect(bx,-r,bw,r*.18);x.fillRect(bx,r*.82,bw,r*.18);
  x.restore();
  // csillogás
  x.fillStyle='rgba(255,255,255,.16)';x.fillRect(r*.6,-r*.72,len-r*1.2,r*.18);
  // acélpántok csavarokkal
  for(const t of[.16,.8]){const sx=len*t;x.fillStyle='#8d9299';x.fillRect(sx-r*.16,-r*1.08,r*.32,r*2.16);x.fillStyle='#d6d9dd';x.beginPath();x.arc(sx,-r*1.08,Math.max(.8,r*.12),0,TAU);x.arc(sx,r*1.08,Math.max(.8,r*.12),0,TAU);x.fill()}
  // réz nyak + szelepfej az orr felőli végén
  const nx=len;g=x.createLinearGradient(0,-r*.5,0,r*.5);g.addColorStop(0,'#ffe09a');g.addColorStop(.5,'#b07f2c');g.addColorStop(1,'#5a3e12');
  x.fillStyle=g;x.fillRect(nx-r*.1,-r*.28,r*.55,r*.56);x.fillRect(nx+r*.4,-r*.42,r*.6,r*.84);
  // kézikerék
  x.strokeStyle='#b52a1c';x.lineWidth=Math.max(.8,r*.12);x.beginPath();x.moveTo(nx+r*.7,-r*.42);x.lineTo(nx+r*.7,-r*.95);x.stroke();
  x.beginPath();x.ellipse(nx+r*.7,-r*.98,r*.42,r*.12,0,0,TAU);x.stroke();
  // biztonsági lefúvószelep (felfelé álló csonk)
  x.fillStyle='#c9ced4';x.fillRect(nx+r*.12,-r*.95,r*.2,r*.55);x.fillStyle='#e0b860';x.fillRect(nx+r*.06,-r*1.02,r*.32,r*.14);
  // kis nyomásmérő
  const gx=nx+r*1.35,gr=r*.42;x.fillStyle='#d9b456';x.beginPath();x.arc(gx,0,gr,0,TAU);x.fill();x.fillStyle='#f4ecd6';x.beginPath();x.arc(gx,0,gr*.78,0,TAU);x.fill();
  x.strokeStyle='#c8261c';x.lineWidth=Math.max(.6,gr*.16);x.beginPath();x.arc(gx,0,gr*.6,-Math.PI*.15,Math.PI*.1);x.stroke();
  const na=-Math.PI*1.15+Math.PI*1.1*cl(O2.p,0,1);x.strokeStyle='#141210';x.lineWidth=Math.max(.6,gr*.12);x.beginPath();x.moveTo(gx,0);x.lineTo(gx+Math.cos(na)*gr*.65,Math.sin(na)*gr*.65);x.stroke();
  // tápcső a fülke felé
  x.strokeStyle='#1a1b1e';x.lineWidth=Math.max(.8,r*.16);x.beginPath();x.moveTo(nx+r*1.0,r*.3);x.quadraticCurveTo(nx+r*1.3,r*1.6,nx+r*2.6,r*1.4);x.stroke();
  x.restore();
  // felirat a képernyőn mindig olvashatóan (nem tükrözve)
  if(r>4){const c=[p0[0]+ux*len*.49,p0[1]+uy*len*.49];x.save();x.translate(c[0],c[1]);x.rotate(Math.atan2(uy,ux)+(ux<0?Math.PI:0));x.fillStyle='#f4f1e6';x.font=`bold ${Math.max(5,r*.95)}px "Chakra Petch",system-ui,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText('O₂',0,0);x.restore()}
  // lefúvás: fehér, gyorsan táguló felhő a szelepcsonkból (a gép helyi „felfelé” irányában)
  if(O2.vent>0&&typeof pr!=='undefined'&&Array.isArray(pr)&&V.rx!=null){const k=O2.vent/.7,n=V.dt*60*(1.2+2*k);
   const sp=lw(O2.A1+(O2.R*.22+.1),O2.B-O2.R*1.05),up=[vx,vy];
   for(let i=0;i<n+Math.random()*.6;i++){const l0=.5+Math.random()*.4;
    pr.push({t:'du',x:V.rx+(sp[0]-V.cx)/V.K,y:V.ry+(sp[1]-V.cy)/V.K,vx:up[0]*(3+Math.random()*2)+(Math.random()-.5)*1.4,vy:up[1]*(3+Math.random()*2)+(Math.random()-.5)*1.4,l:l0,L0:l0,r0:2+Math.random()*3,col:'238,242,246'})}}}};
W.O2=O2;
if(W.on){on('frame',dt=>{try{O2.upd(dt)}catch(e){}});on('world.front',V=>{try{O2.draw(V)}catch(e){if(W.DBG)DBG.err='o2: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
