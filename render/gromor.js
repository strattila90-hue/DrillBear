/* DrillBear – Gro'Mor a mélyben, a találkozás alatt (GMOR, v7.86): sötét pikkelyfal a kőzet helyén, előtte az óriásszem (assets/scene/gmeye.webp, tools/gromor_eye.js).
   A gép előtt, a még kifúratlan oldalon áll, így sem a járat, sem a gép nem takarja. Minden sütött képből, rajzolás közben nincs foglalás. */
(function(W){
'use strict';
const D=W.GROMOR.MEET,C=W.GMOC,FN=5,EW=720,EH=360,TW=52,TH=40,SRC='assets/scene/gmeye.webp';
let im=null,ok=false,tile=null,glow=null,pat=null,px=null;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const NOSE_M=1.3,OPEN_K=.6;// a fúróhegy a gép képi közepe előtt, m; a nyitott szem magassága a kép magasságához
const R={slide:0,cy:0,K:10,
 pre(){if(im||typeof Image==='undefined')return;im=new Image();im.onload=()=>{ok=true};im.src=SRC},
 bake(){if(tile)return;tile=cv(TW,TH);let q=tile.getContext('2d');q.fillStyle='#060304';q.fillRect(0,0,TW,TH);
  // félkörös pikkelyek, eltolt sorokban; a szélükön halvány parázs
  for(let r=-1;r<4;r++)for(let i=-1;i<3;i++){const X=i*26+(r&1?13:0)+13,Y=r*20-2;q.beginPath();q.arc(X,Y,15.5,0,Math.PI);q.closePath();const g=q.createLinearGradient(0,Y,0,Y+16);g.addColorStop(0,'#1d1315');g.addColorStop(.75,'#0d080a');g.addColorStop(1,'#050303');q.fillStyle=g;q.fill();q.lineWidth=1.1;q.strokeStyle='rgba(150,66,20,.34)';q.beginPath();q.arc(X,Y,15,.25,Math.PI-.25);q.stroke()}
  glow=cv(128,128);q=glow.getContext('2d');const g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,150,50,1)');g.addColorStop(.35,'rgba(255,96,24,.42)');g.addColorStop(1,'rgba(200,50,8,0)');q.fillStyle=g;q.fillRect(0,0,128,128)},
 back(V){const G=W.GMO;if(!G)return;const v=G.vis,n=G.near;if(!(v>0)&&!(n>0))return;if(n>0||v>0)R.pre();if(typeof document==='undefined')return;R.bake();
  const x=V.x,w=V.w,h=V.h,rm=!!(W.NAT&&NAT.reduced&&NAT.reduced()),b=rm?.35:G.beatK*G.beatK,k=v*v*(3-2*v);x.save();
  // közeledve a repedések a szívveréssel izzanak
  if(n>0&&v<1){x.globalCompositeOperation='lighter';x.globalAlpha=.34*n*b*(1-v);x.drawImage(glow,-w*.35,-h*.2,w*1.7,h*1.4);x.globalCompositeOperation='source-over'}
  if(k>0){const L=C.lid(G.O.t),dt=V.dt>0?Math.min(V.dt,.1):0;if(!rm&&G.on&&!(G.fall>0))R.slide=(R.slide+dt*46*L)%TW;
   if(px!==x){px=x;pat=x.createPattern(tile,'repeat')}
   x.globalAlpha=.93*k;x.translate(R.slide,0);x.fillStyle=pat;x.fillRect(-TW,0,w+TW,h);x.translate(-R.slide,0);
   R.cy=V.cy;R.K=V.K}
  x.restore()},
 // a szem a fények és a hőizzás után, a kijelzők alatt: tiszta marad. A gép orra és a kép széle (lent a HAZA gomb) közti helyre fér
 eye(V){const G=W.GMO;if(!(G.vis>0)||!(R.cy>0)||!glow)return;const v=G.vis,k=v*v*(3-2*v),x=V.x,w=V.w,z=V.cy/R.cy,d=G.dir,L=C.lid(G.O.t),b=W.NAT&&NAT.reduced&&NAT.reduced()?.35:G.beatK*G.beatK,tip=V.cy+d*NOSE_M*R.K*z,hb=W.DESK&&DESK.hb,cx=w/2-Math.min(w*.03,14);
  let ew=Math.min(w*.86,560);const lim=d<0?0:hb&&hb.x<cx+ew/2&&hb.y>tip?hb.y:V.h,room=Math.max(40,d*(lim-tip));ew=Math.min(ew,room/OPEN_K*2);const eh=ew/2,cy=tip+d*room/2;
  x.save();x.globalCompositeOperation='lighter';x.globalAlpha=k*(.08+.3*(1-L)+.2*b);x.drawImage(glow,cx-ew*.62,cy-eh*.8,ew*1.24,eh*1.6);x.globalCompositeOperation='source-over';
  if(ok){x.globalAlpha=k;x.imageSmoothingEnabled=true;x.drawImage(im,0,Math.min(FN-1,Math.round(L*(FN-1)))*EH+1,EW,EH-2,cx-ew/2,cy-eh/2,ew,eh)}x.restore()},
 // az omlás alatt a kép elsötétül: ekkor kerül feljebb a gép
 hud(V){const G=W.GMO;if(!G)return;R.eye(V);if(!(G.fall>0))return;const f=G.fall,a=PHX.clamp(Math.min((f-.35)/(D.FALL_CUT_S-.4),(D.FALL_S-f)/.9),0,1);if(!(a>0))return;const x=V.x;x.save();x.globalAlpha=a;x.fillStyle='#080504';x.fillRect(0,0,V.w,V.h);x.restore()}
};
W.GMOR=R;
if(W.on){on('world.back',V=>{try{R.back(V)}catch(e){if(W.DBG)DBG.err='gromor rajz: '+(e.message||e)}});on('hud',V=>{try{R.hud(V)}catch(e){if(W.DBG)DBG.err='gromor hud: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
