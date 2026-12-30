/* render/dayquake.js – a napi rengés leletének jele (DQKR, v8.00): fénylő kristálygóc a kőzetben, és nyíl távolsággal, amíg a képen kívül van. Csak olvas; képkockánként nincs új objektum. */
(function(W){
'use strict';
const M=W.DAYQ.MARK;let gl=null,ta=-1,tb=-1,t1='',t2='',dn=false,off=false;
function glow(){const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d'),g=x.createRadialGradient(48,48,2,48,48,48);g.addColorStop(0,'rgba(255,240,190,.95)');g.addColorStop(.35,'rgba(255,190,80,.55)');g.addColorStop(1,'rgba(255,140,30,0)');x.fillStyle=g;x.fillRect(0,0,96,96);
 x.translate(48,48);for(let i=0;i<5;i++){x.rotate(Math.PI*2/5+.13);x.fillStyle=i&1?'#fff4cc':'#ffd070';x.strokeStyle='#5a2a06';x.lineWidth=1.2;x.beginPath();x.moveTo(-5,2);x.lineTo(-3,-15-3*(i&1));x.lineTo(1,-21-4*(i%3));x.lineTo(5,-13);x.lineTo(4,3);x.closePath();x.fill();x.stroke()}return c}
W.DQKR={draw(V){if(!V||!(V.K>0)||!W.DQK||!DQK.live())return;const q=DQK.mark();if(!q)return;const x=V.x,K=V.K,X=V.SX(q.x),Y=V.SY(q.d),p=.5+.5*Math.sin(V.ts/1000*2*Math.PI/M.PER),E=M.EDGE,h=V.h-(W.HUDB||0)/(V.zo||1);off=X<E||X>V.w-E||Y<E||Y>h-E;
  x.save();if(X>-40&&X<V.w+40&&Y>-40&&Y<h+40){if(!gl)gl=glow();const r=M.R*K*(1.7+.2*p);x.drawImage(gl,X-r,Y-r,2*r,2*r);x.globalAlpha=.9-.5*p;x.lineWidth=Math.max(1.5,.12*K);x.strokeStyle='#ffe9a8';x.beginPath();x.arc(X,Y,M.R*K*(1.1+.7*p),0,6.2832);x.stroke()}
  x.restore()},
 // a kijelzők rétegében (a homály fölött, valódi képpontokban; V.h a látható magasság)
 hud(V){if(!off||!W.DQK||!DQK.live())return;const q=DQK.mark();if(!q)return;const x=V.x,I=W.TUB?TUB.ins():0/* a képszéli csövek (v8.38) */,E=M.EDGE+I,h=V.h,p=.5+.5*Math.sin(V.ts/1000*2*Math.PI/M.PER);x.save();{const dx=q.x-S.x,dy=q.d-S.depth,sd=Math.abs(dx)>=W.DAYQ.R_M,r=sd?dx>0:true,ax=r?V.w-E:E,ay=h*M.AT,z=10+2*p,a=Math.round(Math.abs(dx)),b=Math.round(Math.abs(dy)/10)*10;
   if(a!==ta){ta=a;t1=DPT.fmt(a)}if(b!==tb||(dy>0)!==dn){tb=b;dn=dy>0;t2=DPT.fmt(b)}
   if(W.TUB&&TUB.on&&W.EDGL){x.restore();EDGL.line(V,'',sd?r?1:-1:0,t1,dn?1:-1,t2,'#ffd070','#2a1604');return}
   x.globalAlpha=1;x.lineJoin='round';x.textAlign=r?'right':'left';x.textBaseline='middle';x.font='bold 13px sans-serif';x.strokeStyle='#2a1604';const tx=r?V.w-10-I:10+I;
   if(sd){const u=dx>0?1:-1;x.beginPath();x.moveTo(ax+u*z*1.5,ay);x.lineTo(ax-u*z*.6,ay-z);x.lineTo(ax-u*z*.6,ay+z);x.closePath();x.lineWidth=4;x.stroke();x.fillStyle='#ffd070';x.fill();x.lineWidth=4;x.strokeText(t1,tx,ay+24);x.fillStyle='#fff3d0';x.fillText(t1,tx,ay+24)}
   // a mélység előtt kis rajzolt nyíl: le vagy fel
   const t=tx+(r?-6:6),u=dn?5:-5,y=ay+42;x.beginPath();x.moveTo(t,y+u);x.lineTo(t-6,y-u*.8);x.lineTo(t+6,y-u*.8);x.closePath();x.lineWidth=4;x.stroke();x.fillStyle='#fff3d0';x.fill();x.strokeText(t2,tx+(r?-18:18),y);x.fillText(t2,tx+(r?-18:18),y)}
  x.restore()}};
const safe=f=>V=>{try{f(V)}catch(e){if(W.DBG)DBG.err='napi rengés rajz: '+(e.message||e)}};
if(W.on){on('world.front',safe(W.DQKR.draw));on('hud',safe(W.DQKR.hud))}
})(typeof window!=='undefined'?window:globalThis);
