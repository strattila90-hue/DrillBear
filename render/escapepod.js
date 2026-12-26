/* render/escapepod.js – a menekülő legénység: két ember az oldalajtótól a farhoz mászik, beszáll a mentődrónba, az pedig a megtett járaton át a
   felszín felé repül. t: a menekülés órája (js/doom.js DOOM.pod). Az út: core/game/doom.js back(). Képkockánként nincs foglalás. */
(function(W){
'use strict';
const D=W.DOOMDATA,P=D.POD,C=W.DOOMC,TAU=Math.PI*2,Q={x:0,y:0,dx:0,dy:0};
const POD={
 draw(x,V,t,X,Y,m,k){const s=Math.hypot(m[0],m[1])||1;if(t>P.CREW0&&t<P.CREW1+.1)POD.crew(x,t,X,Y,m,k);
  const g=Math.max(0,t-P.GO),dist=C.pod(g);if(dist>140)return;/* a gép orra előrébb áll az S.x, S.depth pontnál */const nose=((m[4]-S.x)*m[0]+(m[5]-S.depth)*m[1])/s;C.back(Q,S.tr,S.x,S.depth,Math.max(0,-D.TAIL*s+P.GAP-nose)+dist);const px=V.SX(Q.x),py=V.SY(Q.y);if(px<-90||px>V.w+90||py<-90||py>V.h+90)return;
  const a=Math.atan2(Q.dy,Q.dx),sw=g>0?Math.sin(t*9)*.05:0;x.save();x.translate(px,py);x.rotate(a+sw);if(Q.dx<-.5)x.scale(1,-1);x.scale(k,k);POD.body(x,t,g);x.restore();
  if(V.lamp){V.lamp(px,py,6*k,.9);V.lamp(px+Q.dx*7*k,py+Q.dy*7*k,8*k,.7)}},
 // hajtómű, test, kabin a két emberrel; +x az út iránya
 body(x,t,g){const L=P.L/2,H=P.H/2,run=C.ss(g/.5),F=W.NUKFX;
  if(run>0&&F&&F.glow){x.globalCompositeOperation='lighter';const f=1+.2*Math.sin(t*61);for(let e=-1;e<=1;e+=2){F.glow(x,2,-L-1.1*run,e*.42,1.7*run*f,.36,.9);F.glow(x,0,-L-.35,e*.42,.75*run*f,.2,1)}x.globalAlpha=1;x.globalCompositeOperation='source-over'}
  x.lineJoin='round';x.lineWidth=.07;x.strokeStyle='#140d08';
  x.fillStyle='#5d3a22';x.fillRect(-L-.12,-.66,.5,.44);x.strokeRect(-L-.12,-.66,.5,.44);x.fillRect(-L-.12,.22,.5,.44);x.strokeRect(-L-.12,.22,.5,.44);
  x.fillStyle='#b4712f';x.beginPath();x.moveTo(-L+.2,-H*.8);x.quadraticCurveTo(L*.6,-H*1.25,L,0);x.quadraticCurveTo(L*.6,H*1.25,-L+.2,H*.8);x.closePath();x.fill();x.stroke();
  x.fillStyle='#e0a35a';x.beginPath();x.moveTo(-L+.25,-H*.72);x.quadraticCurveTo(L*.5,-H*1.1,L*.86,-.12);x.lineTo(-L+.25,-.3);x.closePath();x.fill();
  // üvegkabin, két sisak
  x.fillStyle='#10212b';x.beginPath();x.ellipse(.22,-.02,.78,.46,0,0,TAU);x.fill();x.stroke();if(t>P.CREW1-.3)for(let i=0;i<2;i++){const a=-.1+i*.62;x.fillStyle='#3b4a50';x.fillRect(a-.17,.1,.34,.26);x.fillStyle='#d8a878';x.beginPath();x.arc(a,.02,.15,0,TAU);x.fill();x.fillStyle='#f0b52a';x.beginPath();x.arc(a,-.03,.18,Math.PI,TAU);x.closePath();x.fill()}
  x.fillStyle='rgba(170,220,240,.28)';x.beginPath();x.ellipse(.1,-.2,.5,.13,-.12,0,TAU);x.fill();
  // rotorgyűrűk, reflektor, villogó
  for(let e=-1;e<=1;e+=2){x.fillStyle='#2b2320';x.fillRect(-.75,e*H-.09,.9,.18);x.fillStyle='rgba(230,220,200,.75)';const r=.42*Math.abs(Math.cos(t*(9+34*run)));x.fillRect(-.3-r,e*(H+.1)-.03,r*2,.06)}
  x.fillStyle='#fff4c8';x.beginPath();x.arc(L-.06,0,.13,0,TAU);x.fill();if(W.NUKFX&&NUKFX.glow){x.globalCompositeOperation='lighter';NUKFX.glow(x,1,L+.1,0,1,1,.7);x.globalAlpha=1;x.globalCompositeOperation='source-over'}
  x.fillStyle='#ff4a2a';x.fillRect(-L+.35,-H-.02,.16,.16)},
 crew(x,t,X,Y,m,k){x.save();x.transform(m[0]*k,m[1]*k,m[2]*k,m[3]*k,X,Y);x.lineCap='round';
  // nyitott ajtó, mögötte égő belső
  const o=C.ss((t-P.CREW0)/.2);x.fillStyle='#1a0905';x.globalAlpha=o;x.beginPath();x.ellipse(P.DOOR,-.47,.52,.76,0,0,TAU);x.fill();x.fillStyle='#ff6a1c';x.globalAlpha=o*.55;x.beginPath();x.ellipse(P.DOOR+.08,-.2,.36,.42,0,0,TAU);x.fill();x.globalAlpha=1;
  for(let i=0;i<2;i++){const u=(t-P.CREW0-i*.24)/(P.CREW1-P.CREW0-.24);if(u<=0||u>=1)continue;const a=P.DOOR+(D.TAIL-.5-P.DOOR)*C.ss(u),b=-.55+i*.75*Math.min(1,u*3),w=Math.sin(t*19+i*2)*.32;x.save();x.translate(a,b);
   x.strokeStyle='#120d0a';x.lineWidth=.3;x.beginPath();x.moveTo(.75,.12+w);x.lineTo(.3,.02);x.lineTo(.75,.02-w);x.moveTo(-.25,0);x.lineTo(-.72,-.1-w);x.moveTo(-.25,.05);x.lineTo(-.66,.2+w);x.stroke();
   x.strokeStyle='#8a6a42';x.lineWidth=.17;x.stroke();x.fillStyle='#120d0a';x.beginPath();x.ellipse(0,.02,.46,.27,0,0,TAU);x.fill();x.fillStyle='#a8763c';x.beginPath();x.ellipse(0,0,.4,.21,0,0,TAU);x.fill();
   x.fillStyle='#120d0a';x.beginPath();x.arc(-.56,-.02,.25,0,TAU);x.fill();x.fillStyle='#f6bd2c';x.beginPath();x.arc(-.57,-.03,.2,0,TAU);x.fill();x.fillStyle='#fffbe0';x.fillRect(-.82,-.08,.1,.1);x.restore()}x.restore()}
};
W.POD=POD;
})(typeof window!=='undefined'?window:globalThis);
