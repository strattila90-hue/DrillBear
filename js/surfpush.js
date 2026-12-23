/* Drill Up – felszínre tolás (SFP, v5.98). Ha a gép felfelé fúrva bárhol (nem az indítóállásnál) eléri a felszínt:
   1. áttörés: a föld kipúposodik, megreped, rögök repülnek, por száll;
   2. két pár teleszkópos hidraulikus oldalkar kinyílik, a talpak a lyuk két oldalán a földre támaszkodnak, és kitolják a gépet;
   3. az egyik oldal karjai visszahúzódnak, a másikéi tolnak tovább: a gép a lyuk mellé dől, vízszintesen fekszik le;
   4. a karok behajlanak; a lyuk helyén kráter marad (S.ho, legfeljebb HO_MAX darab, a mentésben megmarad).
   A kinematika és az olajnyomás a core/physics/updrill.js-ből jön (UPD.surf, UPD.arms). A gép közben „H” állapotban van (a fő ciklus
   lépteti), a step() elején SFP.step() veszi át. Mentés-betöltés a jelenet közepén: a gép azonnal a végállapotba kerül.
   Koppintás a vászonra: átugorja (SFP.skip). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('surfpush');
const cl=(v,a,b)=>v<a?a:v>b?b:v,TAU=Math.PI*2;
const L=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?en:hu}catch(e){return hu}};
const HO_MAX=20;                       // ennyi krátert jegyez meg
const ARM_A=[-3.5,-9.5],ARM_B=1.75;    // a karok csuklói a gép tengelyén (m, a csúcstól hátrafelé) és oldalt
const PAD_X=[3.6,6.2],PAD_W=1.4;       // a talpak távolsága a lyuk közepétől és szélessége (m)
const CLODS=12,CLOD_V=[4,9];           // kirepülő rögök száma és kezdősebessége (m/s)
const CRACKS=9,CRACK_M=4.5;            // repedések száma és hossza (m)
const HOLE_R=2.3;                      // a kráter sugara (m)
const SURF_EPS=.01;                    // ennyire közel a felszínhez indul (m)
const O={},A={},SIDES=[-1,1];                       // újrahasznosított kimenetek (UPD.surf, UPD.arms)
const SFP={seq:null,
 on(){return !!SFP.seq},
 ground(x){try{return Math.max(0,W.TER?TER.ground(x):0)}catch(e){return 0}}, // dombon a járat nem mehet 0 fölé: ott a 0 a felszín
 // a step után: felfelé haladva elérte a felszínt, nem az indítóállásnál és nem a saját aknáján visszafelé -> indul
 check(){try{if(SFP.seq||typeof S==='undefined'||S.st!=='U')return;const tp=S.tr.at(-1);if(tp&&tp[0]==='D')return; /* a saját aknáján visszafelé (csörlő/visszaút) nem; a friss áttörés utolsó centijei „haladás” módban is lehetnek */if(W.PAD&&PAD.at(S.x))return;
  const g=SFP.ground(S.x);if(S.depth<=g+SURF_EPS)SFP.start()}catch(e){if(W.DBG)DBG.err='surfpush: '+(e.message||e)}},
 // az indítóállás „csak ott lehet kijönni” szabálya helyett: bárhol kijöhet (v5.98)
 allowed(){return true},
 // v7.32: arra dől le, amerre a gép néz (nincs tükörváltás); a bázis közelében a bázistól elfelé
 sideOf(){const X=W.PAD?PAD.X:0,away=S.x>=X?1:-1;return Math.abs(S.x-X)<2*PHYSDATA.SURF_LIFT_M||!W.HYD?away:HYD.side()},
 start(){const g=SFP.ground(S.x),side=SFP.sideOf();let mass=0;try{mass=calc().m}catch(e){}UPD.arms(A,mass);
  SFP.seq={t0:Date.now(),x0:S.x,g,side,p:A.pPa,ok:A.ok};S.sfp={x0:S.x,g,side};try{UPD.surf(O,0)}catch(e){}/* v7.12: a kimenet az első lépés előtt is véges (ang, dy) */S.depth=g;S.st='H';S.mode='';S.tr=[];
  try{if(W.ARC)ARC.pl=null}catch(e){}
  try{if(typeof hiss==='function')hiss(.4);if(typeof clank==='function')clank(.7);if(W.MX&&MX.hum)MX.hum(55,95,UPD.TOTAL_S,.12,9,.2);if(navigator.vibrate)navigator.vibrate([30,60,30,60,80])}catch(e){}
  try{toast(A.ok?L('{i:pick} Áttörés! A hidraulikus oldalkarok kitolják a gépet a felszínre…','{i:pick} Breakthrough! The hydraulic side arms push the machine out onto the surface…'):L('{i:warn} Áttörés – a gép túl nehéz a karoknak, lassan, túlterhelve tolják ki…','{i:warn} Breakthrough – the machine is too heavy for the arms, they push it out slowly, overloaded…'))}catch(e){}
  return true},
 // a step() elején: igaz = a felszínre tolás mozgatja a gépet
 step(){if(typeof S==='undefined')return false;const q=SFP.seq;
  if(!q){if(S.sfp){SFP.finish(S.sfp);return true}return false}
  if(!S.sfp||S.st!=='H'){SFP.seq=null;return false}           // új játék / betöltés közben: eldobja
  const t=(Date.now()-q.t0)/1e3*(q.ok?1:.5);UPD.surf(O,t);
  S.x=q.x0+q.side*Math.sin(O.tilt)*PHYSDATA.SURF_LIFT_M;S.depth=q.g;S.mode='';
  if(O.tilt>=Math.PI/2-.02)SFP.down(q);if(O.done)SFP.finish(S.sfp);return true},
 down(q){if(!q||q.hit)return;q.hit=1;if(W.TDN){let m=0;try{m=mass()}catch(e){}TDN.hit(q.x0+q.side*PHYSDATA.SURF_LIFT_M,q.side,m)}},
 skip(){if(SFP.seq&&S.sfp)SFP.finish(S.sfp)},
 finish(f){const x0=isFinite(f&&f.x0)?f.x0:S.x,side=f&&f.side<0?-1:1;
  S.x=x0+side*PHYSDATA.SURF_LIFT_M;S.depth=0;SFP.down(SFP.seq);S.sfp=null;SFP.seq=null;
  if(!Array.isArray(S.ho))S.ho=[];S.ho.push(+x0.toFixed(2));if(S.ho.length>HO_MAX)S.ho.splice(0,S.ho.length-HO_MAX);
  try{if(W.HILL){HILL.e0=HILL.E(S.x);S.e0=+HILL.e0.toFixed(3);HILL._fz=false}}catch(e){}
  try{if(W.HYD){HYD.pose=0;if(HYD.seq)HYD.seq=null}}catch(e){}
  if(W.WIN)WIN.trail();else S.tr=[];S.st='idle';S.mode='';
  try{if(typeof clank==='function')clank(.5);if(navigator.vibrate)navigator.vibrate(40)}catch(e){}
  try{const d=Math.abs(S.x-(W.PAD?PAD.X:0));msg(L('{i:sun} A gép a felszínen – a {i:home} innen a felszínen vezet haza (','{i:sun} The machine is on the surface – {i:home} now leads home over the surface (')+Math.round(d)+' m).')}catch(e){}},
 // a kirajzoláshoz: a gép szöge, tájolása és függőleges eltolása (m, lefelé pozitív)
 ang(){const q=SFP.seq;if(!q)return 0;return -q.side*(Math.PI/2-O.tilt)},
 fc(){const q=SFP.seq;return q?q.side:1},
 dy(){const q=SFP.seq;if(!q)return 0;const Lm=PHYSDATA.SURF_LIFT_M;return (Lm-O.lift)-Lm*Math.cos(O.tilt)},
 // rajz a gép előtt: repedések, púp, rögök, por, oldalkarok, olajnyomás
 draw(V){const q=SFP.seq;if(!q||!V.lw||!V.SX||!V.SY)return;const x=V.x,K=V.K||10,hx=V.SX(q.x0),hy=V.SY(q.g),T=(Date.now()-q.t0)/1e3*(q.ok?1:.5),T1=PHYSDATA.SURF_CRACK_S;
  let hc='#6b5a44';try{hc=layer(.5)[4]}catch(e){}
  x.save();x.lineCap='round';x.lineJoin='round';
  // púp és repedések (az áttörés alatt nő, utána halványul)
  const cr=O.crack,fade=cl(1-(T-T1-1.5)/1.5,0,1);
  if(fade>0){x.globalAlpha=fade;x.fillStyle=mix(hc,'#000000',.25);x.beginPath();x.ellipse(hx,hy,(HOLE_R+1.2*cr)*K,(.8*cr)*K,0,Math.PI,TAU);x.fill();
   x.strokeStyle='rgba(15,9,5,.85)';x.lineWidth=Math.max(1,K*.09);for(let i=0;i<CRACKS;i++){const s=i%2?1:-1,a=(i*1.7)%1,len=CRACK_M*cr*(.5+a*.6),x1=hx+s*(HOLE_R*.6+len)*K,y1=hy+(a-.3)*.6*K;
    x.beginPath();x.moveTo(hx+s*HOLE_R*.5*K,hy-.1*K);x.lineTo((hx+x1)/2+s*.3*K,hy+(a-.5)*.4*K);x.lineTo(x1,y1);x.stroke()}x.globalAlpha=1}
  // rögök: ballisztikus pálya (g), a földre érve eltűnnek
  const g=PHYSDATA.G,t0=T1*.55;if(T>t0){for(let i=0;i<CLODS;i++){const s=i%2?1:-1,u=((i*7.31)%1),v=CLOD_V[0]+(CLOD_V[1]-CLOD_V[0])*u,a=.6+.7*((i*3.7)%1),tt=T-t0-i*.04;if(tt<=0)continue;
    const px=s*Math.cos(a)*v*tt*.6,py=Math.sin(a)*v*tt-.5*g*tt*tt;if(py<-.2)continue;const r=(.18+.22*u)*K;x.fillStyle=i%3?mix(hc,'#000000',.35):mix(hc,'#ffffff',.15);x.beginPath();x.arc(hx+px*K,hy-py*K,r,0,TAU);x.fill()}}
  // por
  if(T>t0&&T<t0+4){for(let i=0;i<5;i++){const k=cl((T-t0-i*.2)/3,0,1);if(k<=0)continue;const r=(1+k*4)*K,s=i%2?1:-1;x.globalAlpha=(1-k)*.5;x.fillStyle=mix(hc,'#ece0cc',.5);x.beginPath();x.arc(hx+s*k*3*K,hy-(.5+k*2.5)*K,r,0,TAU);x.fill()}x.globalAlpha=1}
  // oldalkarok: talp a földön, külső cső (sárga) a talptól félútig, krómozott dugattyúrúd a csuklóig
  if(O.arm>.01){const far=-q.side,tl=O.tilt/(Math.PI/2);
   for(let k=0;k<2;k++)for(let si=0;si<2;si++){const sd=SIDES[si];const near=sd===q.side,al=O.arm*(near?1-tl:1);if(al<=.02)continue;
    const ja=V.lw(ARM_A[k],ARM_B),jb=V.lw(ARM_A[k],-ARM_B),j=((ja[0]-jb[0])*sd>=0)?ja:jb,/* a talppal azonos képernyő-oldali csukló (nem keresztben) */px=hx+sd*PAD_X[k]*K,py=hy,mxp=px+(j[0]-px)*.5*al,myp=py+(j[1]-py)*.5*al,ex=px+(j[0]-px)*al,ey=py+(j[1]-py)*al;
    x.globalAlpha=Math.min(1,al*1.5);
    x.fillStyle='#2a2b2f';x.fillRect(px-PAD_W*.5*K,py-.25*K,PAD_W*K,.3*K);x.fillStyle='#e0a800';x.fillRect(px-PAD_W*.5*K,py-.35*K,PAD_W*K,.12*K);
    x.strokeStyle='#1c1d20';x.lineWidth=Math.max(2,K*.5);x.beginPath();x.moveTo(px,py-.2*K);x.lineTo(mxp,myp);x.stroke();
    x.strokeStyle='#e0a800';x.lineWidth=Math.max(1.4,K*.36);x.stroke();
    x.strokeStyle='#1c1d20';x.lineWidth=Math.max(1.2,K*.24);x.beginPath();x.moveTo(mxp,myp);x.lineTo(ex,ey);x.stroke();x.strokeStyle='#dfe5ea';x.lineWidth=Math.max(.8,K*.15);x.stroke();
    x.fillStyle='#3a3c41';x.beginPath();x.arc(ex,ey,Math.max(1.5,K*.22),0,TAU);x.fill();x.beginPath();x.arc(px,py-.2*K,Math.max(1.5,K*.2),0,TAU);x.fill()}
   x.globalAlpha=1;
   // olajnyomás-címke a távolabbi oldalon
   const bar=Math.round(q.p/1e5),lx=hx+far*(PAD_X[1]+1)*K,ly=hy-2.2*K,txt=L('Olajnyomás','Oil pressure')+': '+bar+' bar';x.font='bold '+Math.max(9,Math.min(13,K*.9))+'px "IBM Plex Sans",system-ui,sans-serif';const tw=x.measureText(txt).width;
   x.globalAlpha=O.arm;x.fillStyle='rgba(10,8,6,.72)';x.fillRect(far>0?lx:lx-tw-10,ly-12,tw+10,17);x.fillStyle=q.ok?'#ffd27a':'#ff7a5a';x.textAlign='left';x.fillText(txt,(far>0?lx:lx-tw-10)+5,ly+1);x.globalAlpha=1}
  x.restore()},
 // a világ hátterében: a kráterek (lyuk + kidobott föld pereme)
 back(V){if(typeof S==='undefined'||!Array.isArray(S.ho)||!S.ho.length||!V.SX||!V.SY)return;const x=V.x,K=V.K||10,w=V.w||1e4;let hc='#6b5a44';try{hc=layer(.5)[4]}catch(e){}
  for(let i=0;i<S.ho.length;i++){const wx=S.ho[i];if(!isFinite(wx))continue;const sx=V.SX(wx);if(sx<-HOLE_R*3*K||sx>w+HOLE_R*3*K)continue;const sy=V.SY(SFP.ground(wx));
   x.fillStyle=mix(hc,'#000000',.2);x.beginPath();x.ellipse(sx,sy,(HOLE_R+1.4)*K,.7*K,0,Math.PI,TAU);x.fill();
   x.fillStyle='#120c08';x.beginPath();x.ellipse(sx,sy,HOLE_R*K,.45*K,0,0,TAU);x.fill();x.fillStyle='rgba(0,0,0,.55)';x.fillRect(sx-(HOLE_R-.3)*K,sy,(HOLE_R-.3)*2*K,1.6*K)}}};
W.SFP=SFP;
const SKIP_AFTER_MS=800; // ennyi idő után ugorható át koppintással (véletlen dupla koppintás ellen)
if(W.document&&document.addEventListener)document.addEventListener('pointerdown',e=>{try{if(SFP.seq&&e.target&&e.target.id==='cv'&&Date.now()-SFP.seq.t0>SKIP_AFTER_MS)SFP.skip()}catch(er){}});
if(W.on){on('step',()=>SFP.check());on('world.front',V=>{try{SFP.draw(V)}catch(e){if(W.DBG)DBG.err='surfpush: '+(e.message||e)}});on('world.back',V=>{try{SFP.back(V)}catch(e){if(W.DBG)DBG.err='surfpush2: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
