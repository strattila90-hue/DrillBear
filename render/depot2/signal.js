/* render/depot2/signal.js – vasúti jelző és vonatlámpák (D2Q), v8.14. Vízszintes kar, piros fény: tilos; emelt kar, zöld fény: szabad. A kart a jelzőőr állítja (DLV.pull, DLV.arm).
   Helyek: data/depotyard.js POST, SIGNAL. Nem foglal. */
(function(W){
'use strict';
const K=W.D2K,D=W.DYDATA,Y=W.DYRD,M=W.D2P;if(!K||!D||!Y||!M)return;
const O=D.POST,G=W.DEPOT2.VIEW.RAIL_Y,B=G+.75/* a jelző talpa */,AX=O.SIGNAL,{sm}=K;
function lens(a,b,on,c0,c1,g){const x=K.x;x.fillStyle=on?c1:c0;x.beginPath();x.arc(a,b,.155,0,K.TAU);x.fill();if(on)K.glow(a,b,1.15,1,g)}
W.D2Q={
 draw(){if(!K.on(AX-1,2.4))return;const L=W.DLV,a=sm(L.arm),p=sm(L.pull),x=K.x;K.shade(AX-1,B-.25,2,.5,.6);K.pic('mast',AX,B);x.save();x.translate(AX,B-6.0);x.rotate(D.SIGNAL.UP*a);K.pic2('arm');x.restore();
  lens(AX,B-4.52,L.arm<.5,'#2a0806','#ff3a24',K.RD);lens(AX,B-4.04,L.arm>=.5,'#062a12','#5cff8a',K.GR);
  // a jelzőőr és a kar a talpánál: előbb ő húz
  const X=O.SIGNALMAN,y=B+.28,lx=X+.62,r=-.42+.84*p,s=Math.sin(r),c=Math.cos(r),t=K.I.tools,q=D.TOOL.lever;if(t){x.save();x.translate(lx,y+.02);x.rotate(r);x.scale(1/q[5],1/q[5]);x.drawImage(t,0,q[0],q[1],q[2],-q[3],-q[4],q[1],q[2]);x.restore()}
  const m=L.pull>0&&L.pull<1;M.man(X,y,1,0,0,0,m?.1:0,lx-X+.86*s,.86*c+.04,lx-X+.86*s-.05,.8*c,W.DLV.arm>0&&W.DLV.arm<1?-.22:.03*Math.sin(K.T*.7),0,'',0)},
 // zárólámpa az utolsó kocsin; a: a kocsi bal vége
 tail(a){K.rect(a-.32,G-2.1,.2,.3,'#2b0d08');K.rect(a-.29,G-2.06,.14,.2,'#ff5a3c');K.glow(a-.22,G-1.96,.55,.9,K.RD)},
 // fényszóró: a a lámpa helye, b a magassága, k fényerő (éjjel erősebb)
 beam(a,b,k){if(!K.on(a+5,6))return;const x=K.x;x.save();x.globalCompositeOperation='lighter';x.globalAlpha=k;x.translate(a,b);x.rotate(.07);x.drawImage(K.BEAM,-.1,-2,11,4);x.restore();K.glow(a,b,1.1,.85)}
};
})(typeof window!=='undefined'?window:globalThis);
