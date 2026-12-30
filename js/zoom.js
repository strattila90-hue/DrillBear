/* Drill Up – koppintás a gépre: ránagyítás (újabb koppintás: vissza). Csak a világ nagyítódik, a HUD nem. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('zoom');
const ZM={au:1,sup:false,
 // felszínen, a bázison kívül álló, kinyílt gépre a kamera magától ránagyít (koppintás: vissza; a gép elindulásáig nem nagyít újra)
 want(){try{if(W.CAM&&CAM.far())return 1;if(!W.TBM||!TBM.on()||(W.CIN&&CIN.on)||S.depth>0||S.st!=='idle'||(typeof base==='function'&&base())||(W.$&&$('#mm')))return 1;return TBM.u>.5?1.7:1}catch(e){return 1}},
 // a mélyben koppintásra nincs nagyítás: a fúrás közbeni véletlen érintés a gép végét kivitte a képből (két ujjal ott is nagyítható: js/look.js); a filmes kamera marad
 can(){return !(S.depth>0)||!!(W.CIN&&CIN.on)},
 z:1,t:1,MAX:2.4,cx:0,cy:0,w:0,h:0,
 on(px,py){const z=ZM.z;if(W.LOOK){const u=LOOK.map(px,py);px=u[0]-LOOK.px*z;py=u[1]-LOOK.py*z}return Math.abs(px-(ZM.w/2-50))<95&&Math.abs(py-ZM.h/2)<48*z},
 toggle(){if(!ZM.can()){ZM.t=1;return}if(ZM.au>1&&ZM.t<=1){ZM.sup=true;ZM.au=1;try{beep(420,.05,.04,'sine')}catch(e){}return}ZM.t=ZM.t>1?1:ZM.MAX;try{beep(ZM.t>1?620:420,.05,.04,'sine')}catch(e){}},
 apply(x,dp,cx,cy,w,h){ZM.w=w;ZM.h=h;const z=ZM.z;ZM.az=1;ZM.atx=0;ZM.aty=0;/* v6.00: az utoljára alkalmazott nagyítás számként (a Dioráma halo ebből számol, allokáció nélkül) *//* v8.34: a nagyítás rögzített pontja a gép elhúzás nélküli helye – így húzáskor a világ mozog, a nagyított rész pedig a kirajzolt képen belül marad (különben fekete volt a háttér) */const lx=W.LOOK?LOOK.px:0,ly=W.LOOK?LOOK.py:0;cx+=(ZM.ox||0)-50-lx;cy+=(ZM.oy||0)-ly;if(z>1.001){let tx=cx*(1-z);if(ZM.au>1&&ZM.t<=1&&ZM.mcx!=null){const M=ZM.mcx-lx,k=Math.min(1,(z-1)/(ZM.au-1)),S0=w*.44,Sx=M+(S0-M)*k;tx=Sx-z*M}let ty=cy*(1-z);
   // filmes kamera: a vezetőfülke kerül a kép közepére (nem a fúrófej), a nagyítással arányosan átúszva
   if(ZM.fc&&ZM.fp&&isFinite(ZM.fp[0])&&isFinite(ZM.fp[1])){const k=Math.min(1,(z-1)/.35),q=k*k*(3-2*k),sx=w/2+(ZM.dx||0),sy=cy-(W.CAM?CAM.oy:0)-(ZM.oy||0)+(ZM.dy||0);tx+=(sx-z*ZM.fp[0]-tx)*q;ty+=(sy-z*ZM.fp[1]-ty)*q}
   ZM.az=z;ZM.atx=tx;ZM.aty=ty;x.setTransform(dp*z,0,0,dp*z,dp*tx,dp*ty)}},
 reset(x,dp){x.setTransform(dp,0,0,dp,0,0)}};
W.ZM=ZM;
if(W.on)on('frame',dt=>{if(ZM.t>1&&!ZM.can())ZM.t=1;const w=ZM.want();if(w<=1)ZM.sup=false;ZM.au=ZM.sup?1:w;const tt=Math.max(ZM.t,ZM.au),d=tt-ZM.z;ZM.z=Math.abs(d)<.003?tt:ZM.z+d*Math.min(1,dt*(ZM.t>1||d<0?7:1.6))});
if(typeof document!=='undefined'){let dn=null;
 document.addEventListener('pointerdown',e=>{dn=e.target&&e.target.id==='cv'?{x:e.clientX,y:e.clientY,t:Date.now()}:null},true);
 document.addEventListener('pointerup',e=>{if(!dn||!e.target||e.target.id!=='cv')return;const d=dn;dn=null;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>9||Date.now()-d.t>600)return;if(window.LOOK&&LOOK.busy())return;
  const r=e.target.getBoundingClientRect(),px=(window.DESK?DESK.pt(e.clientX-r.left):e.clientX-r.left),py=(window.DESK?DESK.pt(e.clientY-r.top):e.clientY-r.top);if(W.CIN&&CIN.on)return;if(W.CAM&&CAM.z<.99)return;if(W.PN&&PN.at(px,py))return;if(ZM.t>1||ZM.on(px,py))ZM.toggle()},true)}
})(typeof window!=='undefined'?window:globalThis);
