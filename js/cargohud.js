/* DrillUp – raktár-jelző a játéktéren (v5.94): rajzolt csille, amely a raktér telítettségével együtt telik meg.
   Zöld -> sárga (≥ 70%) -> piros (≥ 90%); 90% fölött a keret lassan lüktet („kevesebb mozgás” beállításnál nem). Tele raktérnél „TELE · HAZA”.
   Koppintás: a bázison a Depó nyílik meg, máshol hazaindul a gép (ugyanaz, mint a HAZA gomb). A [eye] menüből elrejthető (PN 'cgo').
   A páncél-kijelző mellé igazodik (ha az rejtve, a bal felső sarokba). Rajzolás allokáció nélkül: a feliratok csak változáskor épülnek újra. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('cargohud');
const L=(hu,en)=>{try{return I18N.lang==='en'?en:hu}catch(e){return hu}};
const WARN=.7,FULL=.9,          // színküszöbök (a raktér telítettsége)
 PW=96,PH=40,GAP=6,             // a jelző mérete és távolsága a páncél-kijelzőtől (CSS px)
 COL=['#6fd08a','#f0b030','#ff5a3a'],EDGE=['rgba(255,255,255,.18)','rgba(240,176,48,.7)','rgba(255,90,58,.95)'];
const CG={r:{x:0,y:0,w:PW,h:PH},on:false,pct:-1,txt:'',sub:'',lang:'',
 lvl(f){return f>=FULL?2:f>=WARN?1:0},
 fill(){try{const c=cap();return c>0?Math.max(0,Math.min(1,cargoKg()/c)):0}catch(e){return 0}},
 // a feliratok csak változáskor (egész %-onként / nyelvváltáskor)
 label(f){const p=Math.round(f*100),lg=W.I18N?I18N.lang:'hu';if(p===CG.pct&&lg===CG.lang)return;CG.pct=p;CG.lang=lg;CG.txt=p+'%';
  CG.sub=f>=.999?L('TELE · HAZA','FULL · HOME'):L('RAKTÁR','CARGO')},
 draw(V){CG.on=false;if(typeof S==='undefined'||(W.CIN&&CIN.on)||(W.PN&&!PN.vis('cgo')))return;const x=V.x,f=CG.fill(),lv=CG.lvl(f);CG.label(f);
  const hr=W.PN?PN.rc('hull'):null,fr=W.PN?PN.rc('face'):null;let X=GAP,Y=fr?fr.y+fr.h+GAP:58;if(hr){X=hr.x+hr.w+GAP;Y=hr.y}
  const r=CG.r;r.x=X;r.y=Y;CG.on=true;if(W.PN)PN.reg('cgo',X,Y,PW,PH);
  const calm=!!(W.NAT&&NAT.reduced&&NAT.reduced()),pul=lv===2&&!calm?.55+.45*Math.sin((V.ts||0)/320):1;
  x.save();x.fillStyle='rgba(8,10,12,.62)';x.strokeStyle=EDGE[lv];x.lineWidth=lv===2?1.6:1;x.beginPath();x.roundRect?x.roundRect(X,Y,PW,PH,6):x.rect(X,Y,PW,PH);x.fill();x.globalAlpha=pul;x.stroke();x.globalAlpha=1;
  // csille: trapéz alakú teknő, benne a rakomány (alulról tölt), két kerék
  const cx=X+7,cy=Y+8,bw=30,bh=18,ins=5;
  x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+bw,cy);x.lineTo(cx+bw-ins,cy+bh);x.lineTo(cx+ins,cy+bh);x.closePath();x.fillStyle='rgba(255,255,255,.08)';x.fill();
  if(f>0){x.save();x.clip();const fh=bh*f;x.fillStyle=COL[lv];x.fillRect(cx,cy+bh-fh,bw,fh);
   // a rakomány teteje: kis halom, ha majdnem tele
   if(f>.85){x.beginPath();x.moveTo(cx+4,cy+1);x.quadraticCurveTo(cx+bw/2,cy-6,cx+bw-4,cy+1);x.fill()}x.restore()}
  x.strokeStyle='#c9a26a';x.lineWidth=1.6;x.lineJoin='round';x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+bw,cy);x.lineTo(cx+bw-ins,cy+bh);x.lineTo(cx+ins,cy+bh);x.closePath();x.stroke();
  x.fillStyle='#2a2118';x.strokeStyle='#c9a26a';x.lineWidth=1.3;for(let i=0;i<2;i++){x.beginPath();x.arc(cx+9+i*12,cy+bh+4,3.2,0,6.283);x.fill();x.stroke()}
  // szöveg
  x.textAlign='left';x.fillStyle=lv?COL[lv]:'#f2eadb';x.font='bold 15px "JetBrains Mono",ui-monospace,monospace';x.fillText(CG.txt,X+44,Y+19);
  x.fillStyle=lv===2?COL[2]:'#a89a84';x.font='bold 11px "JetBrains Mono",ui-monospace,monospace';x.fillText(CG.sub,X+44,Y+32);
  x.restore()},
 hit(px,py){const r=CG.r;return CG.on&&px>=r.x&&px<=r.x+PW&&py>=r.y&&py<=r.y+PH},
 tap(){try{if(typeof base==='function'&&base()){tab=3;view();return}if(S.st!=='H'&&typeof lvH==='function')lvH(null)}catch(e){}}
};
W.CG=CG;
if(W.on)on('hud',V=>{try{CG.draw(V)}catch(e){DBG.err='cargohud: '+(e.message||e)}});
// koppintás a vásznon (a panels.js mintájára: rövid, helyben maradó érintés)
if(typeof document!=='undefined'&&document.addEventListener){let dn=null;
 document.addEventListener('pointerdown',e=>{dn=e.target&&e.target.id==='cv'?{x:e.clientX,y:e.clientY,t:Date.now()}:null},true);
 document.addEventListener('pointerup',e=>{if(!dn||!e.target||e.target.id!=='cv')return;const d=dn;dn=null;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>9||Date.now()-d.t>600)return;
  const r=e.target.getBoundingClientRect(),px=W.DESK?DESK.pt(e.clientX-r.left):e.clientX-r.left,py=W.DESK?DESK.pt(e.clientY-r.top):e.clientY-r.top;
  if(W.PN&&PN.at&&PN.at(px,py))return;/* a x bezáró gomb elsőbbséget kap */if(CG.hit(px,py)){e.stopPropagation();CG.tap()}},true)}
})(typeof window!=='undefined'?window:globalThis);
