/* Drill Up – tankolás látványa és egyszerűsítése.
   Az Üzemanyag-tároló mellett kútoszlop áll (kijelző, feltekert tömlő). Tankoláskor (gomb, műszer-koppintás vagy automatikus)
   a tömlő átível a gép töltőcsonkjához, benne borostyán színű üzemanyag áramlik, a kijelző pörgeti a litereket, a pisztoly kattan.
   Egyszerűbb, gyorsabb: ha a gép hazaér a bázisra és nem teli a tank, magától tankol (ha van rá pénz és be van kapcsolva az automata tankolás). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('fuelvis');
const TAU=Math.PI*2,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const FV={t:0,D:1.6,amt:0,last:null,trav:0,
 start(add){FV.t=FV.D;FV.amt=add;try{if(W.clk)clk(520)}catch(e){}try{if(W.beep){beep(140,.25,.05,'sine');setTimeout(()=>{try{beep(110,.35,.04,'sine')}catch(_){}},260)}}catch(e){}},
 upd(dt){if(typeof S==='undefined')return;const b=typeof base==='function'&&base();
  // bármely tankolás (gomb, műszer, automatikus) felismerése: a bázison hirtelen nőtt az üzemanyag
  if(FV.last!=null&&b&&S.fuel>FV.last+Math.max(.5,(W.FRNG?FRNG.full():100)*.004))FV.start(S.fuel-FV.last);FV.last=S.fuel;
  // érkezés a bázisra: automatikus tankolás, legfeljebb az üzemi töltetig (v8.19, FRNG.full: uránból a teli tank minden pénzt elvitt)
  // csak valódi hazaútnál ([up]/[home] menet a bázison kívül) – újraindulás, betöltés, teleport nem számít érkezésnek
  if(!b&&(S.st==='H'||S.st==='U'))FV.trav=1;else if(!b&&S.st!=='idle')FV.trav=0;
  if(FV.trav&&b&&S.st==='idle'&&S.depth<2&&S.set&&S.set.auto){FV.trav=0;try{if(S.fuel<FRNG.full()*.98&&S.cash>1)FRNG.top()}catch(e){}}
  if(FV.t>0)FV.t=Math.max(0,FV.t-dt)},
 // v6.15 B: a kútoszlop a hátsó rétegen áll (a gép elhalad előtte, nem takarja el); elöl csak a tankoláskor kinyúló tömlő
 pos(V){if(typeof S==='undefined'||!V||!V.SX||S.depth>=2)return false;const Y0=V.Ys;if(!(Y0>-120&&Y0<V.h+120))return false;const px=V.SX(-21)+66;if(px<-80||px>V.w+400)return false;FV.px=px;FV.py=Y0;return true},
 px:0,py:0,_g:null,_gc:null,
 back(V0){const V=W.YBK?YBK.in(V0):V0;try{if(FV.pos(V))FV.well(V)}finally{if(W.YBK)YBK.out(V0)}},
 well(V){const x=V.x,on=FV.t>0,k=on?1-FV.t/FV.D:0;
  x.save();x.translate(FV.px,FV.py);
  // kútoszlop: betonlábazat, piros-fehér ház, kijelző, pisztolytartó (a színátmenet a saját rendszerben, egyszer készül)
  x.fillStyle='#6d6a64';x.fillRect(-3,-4,24,4);
  if(FV._gc!==x||!FV._g){const g=x.createLinearGradient(0,0,18,0);g.addColorStop(0,'#8e1c14');g.addColorStop(.5,'#d8362a');g.addColorStop(1,'#7a160f');FV._g=g;FV._gc=x}x.fillStyle=FV._g;x.fillRect(0,-34,18,30);
  x.fillStyle='#f2efe6';x.fillRect(0,-26,18,5);x.fillStyle='#2a2622';x.fillRect(-1,-36,20,3);
  x.fillStyle=on?'#0b2a12':'#11160f';x.fillRect(2,-33,14,7);x.fillStyle=on?'#7dff8a':'#3a6a40';x.font='bold 5px "JetBrains Mono",ui-monospace,monospace';x.textAlign='center';x.textBaseline='middle';
  x.fillText(on?('+'+Math.round(FV.amt*Math.min(1,k*1.15))):'{i:fuel}',9,-29.4);
  // lámpa a tetején (tankolás alatt villog)
  x.fillStyle=on&&(W.BLK?BLK(V.ts,180):Math.floor(V.ts/180)%2)?'#ffd24a':'#6a5a2a';x.beginPath();x.arc(9,-38,1.8,0,TAU);x.fill();
  // nyugalomban a tömlő feltekerve a kút oldalán
  if(!on){x.lineCap='round';x.lineJoin='round';x.strokeStyle='#121212';x.lineWidth=2.6;for(let i=0;i<3;i++){x.beginPath();x.ellipse(21,-14,3+i*.6,6+i*.8,0,-Math.PI/2,Math.PI/2);x.stroke()}
   x.fillStyle='#2b2b2b';x.fillRect(18,-24,5,5)}
  x.restore()},
 // tankoláskor a tömlő a gép töltőcsonkjáig (a gép előtt)
 draw(V){if(!(FV.t>0)||!V||!V.lw||!FV.pos(V))return;const x=V.x,k=1-FV.t/FV.D,bk=W.YBK&&YBK.on,ox=bk?YBK.X(V,-21)+84*YBK.f:FV.px+18,oy=bk?YBK.Y(V,1.8):FV.py-18;/* v8.60: a kút az épületekkel hátrébb áll */
  x.save();x.lineCap='round';x.lineJoin='round';
  {const f=V.lw(-8.2,-1.25),ext=cl(k*4,0,1),ret=cl((1-k)*5,0,1),e=Math.min(ext,ret),
     ex=ox+(f[0]-ox)*e,ey=oy+(f[1]-oy)*e,mx=(ox+ex)/2,my=Math.max(oy,ey)+18*e+6;
   x.strokeStyle='#121212';x.lineWidth=3.2;x.beginPath();x.moveTo(ox,oy);x.quadraticCurveTo(mx,my,ex,ey);x.stroke();
   x.strokeStyle='rgba(255,255,255,.18)';x.lineWidth=1;x.stroke();
   // áramló üzemanyag (szaggatott borostyán csík a tömlőben)
   if(e>.95){x.save();x.setLineDash(FV.DASH);x.lineDashOffset=-V.ts*.06;x.strokeStyle='rgba(255,176,40,.9)';x.lineWidth=1.4;x.beginPath();x.moveTo(ox,oy);x.quadraticCurveTo(mx,my,ex,ey);x.stroke();x.restore();
    x.fillStyle='rgba(255,180,60,.35)';x.beginPath();x.arc(ex,ey,5+Math.sin(V.ts/90)*1.2,0,TAU);x.fill()}
   // tankolópisztoly
   x.fillStyle='#2b2b2b';x.fillRect(ex-3,ey-2.5,7,5);x.fillStyle='#c9a046';x.fillRect(ex+3,ey-1,3,2)}
  x.restore()},
 DASH:[4,5]};
W.FV=FV;
if(W.on){on('frame',dt=>{try{FV.upd(dt)}catch(e){}});on('world.back',V=>{try{FV.back(V)}catch(e){if(W.DBG)DBG.err='fuel0: '+(e.message||e)}});on('world.front',V=>{try{FV.draw(V)}catch(e){if(W.DBG)DBG.err='fuel: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
