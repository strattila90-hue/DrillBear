/* render/machlamp.js – v8.02: a gép lámpateste (MLAMP): kerek, védőrácsos fényszóró a kinyíló karon, résfény a fúrófej mögött, lapos munkalámpa,
   piros-fehér hátsó lámpa. A hely a js/vlight.js VL.P pontjaiból jön, így a rajz és a fény ugyanott van. A képek egyszer sülnek. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('machlamp');
const D=W.UCDATA,Q=96,TAU=Math.PI*2;if(!D)return;let S=null;
const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w*Q;c.height=h*Q;const x=c.getContext('2d');if(!x||!x.setTransform)return null;x.setTransform(Q,0,0,Q,0,0);x.lineJoin='round';f(x,w,h);c.mw=w;c.mh=h;return c};
const rr=(x,a,b,w,h,r,f,l)=>{x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h);x.fillStyle=f;x.fill();if(l){x.strokeStyle='#0c0d10';x.lineWidth=l;x.stroke()}};
function bake(){if(S||typeof document==='undefined')return S;const ln='#0c0d10';
 // fényszóró oldalról: hátul bordás ház, elöl (jobbra) domború lencse; a lencse közepe a kép (0,66; 0,3) pontja
 const head=on=>mk(.8,.6,x=>{const g=x.createLinearGradient(0,.06,0,.54);g.addColorStop(0,'#e2a276');g.addColorStop(.4,'#a8623a');g.addColorStop(1,'#4a2614');rr(x,.1,.12,.36,.36,.1,g,.035);x.fillStyle='rgba(0,0,0,.4)';for(let i=0;i<4;i++)x.fillRect(.15+i*.07,.14,.025,.32);
  rr(x,.42,.06,.14,.48,.04,'#4b5058',.035);x.beginPath();x.ellipse(.56,.3,.13,.2,0,-Math.PI/2,Math.PI/2);x.closePath();const q=x.createRadialGradient(.62,.24,.01,.58,.3,.2);if(on){q.addColorStop(0,'#ffffff');q.addColorStop(.5,'#fff3c0');q.addColorStop(1,'#f0b850')}else{q.addColorStop(0,'#dfe8ee');q.addColorStop(.5,'#8d979f');q.addColorStop(1,'#4a5158')}x.fillStyle=q;x.fill();x.strokeStyle=ln;x.lineWidth=.03;x.stroke();
  rr(x,.4,.03,.34,.05,.02,'#2a2d33',.02)});
 S={h1:head(true),h0:head(false),
  slit1:mk(.2,.36,(x,w,h)=>{rr(x,.02,.02,w-.04,h-.04,.06,'#2a2d33',.03);rr(x,.07,.07,w-.12,h-.14,.03,'#fff0b0')}),slit0:mk(.2,.36,(x,w,h)=>{rr(x,.02,.02,w-.04,h-.04,.06,'#2a2d33',.03);rr(x,.07,.07,w-.12,h-.14,.03,'#7d868d')}),
  bar1:mk(.7,.24,(x,w,h)=>{rr(x,.02,.02,w-.04,h-.04,.05,'#2a2d33',.03);rr(x,.08,.07,w-.16,h-.14,.03,'#ffeeb0')}),bar0:mk(.7,.24,(x,w,h)=>{rr(x,.02,.02,w-.04,h-.04,.05,'#2a2d33',.03);rr(x,.08,.07,w-.16,h-.14,.03,'#8d949a')}),
  rear:mk(.3,.5,(x,w,h)=>{rr(x,.03,.03,w-.06,h-.06,.06,'#2a2d33',.03);rr(x,.08,.08,w-.16,.19,.03,'#ff4c3c');rr(x,.08,.3,w-.16,.11,.02,'#f4efe2')})};
 return S}
const put=(x,s,a,b)=>x.drawImage(s,a,b,s.mw,s.mh);
W.MLAMP={bake,
 // k: 0 felső fényszóró (a tetőből kiemelkedő karon), 1 alsó (a sárvédő orrán); p a lencse helye, u a kinyitottság (0…1)
 front(x,k,p,on,u){if(!bake())return false;if(u<.5){put(x,on?S.slit1:S.slit0,p[0]-.1,p[1]-.18);if(u<=0||k)return true}
  if(k){put(x,on?S.h1:S.h0,p[0]-.62,p[1]-.3);return true}
  const M=D.LAMP,ly=M.TOP[1]+(1-u)*M.SINK,lx=M.TOP[0]+M.R;x.save();x.beginPath();x.rect(lx-1.2,M.TOP[1]-1,2.4,M.ROOF-M.TOP[1]+1);x.clip();
  x.fillStyle='#0c0d10';x.fillRect(lx-.46,ly+.1,.2,1.2);x.fillStyle='#8d949d';x.fillRect(lx-.42,ly+.1,.12,1.2);x.fillStyle='#e9edf1';x.fillRect(lx-.4,ly+.1,.04,1.2);put(x,u>=.5&&on?S.h1:S.h0,lx-.62,ly-.3);x.restore();
  // a lámpa fedele a tetőn: kinyitva hátrahajtva fekszik
  x.fillStyle='#0c0d10';x.fillRect(lx-.72,M.ROOF-.05,.98,.09);x.fillStyle='#4b5058';x.fillRect(lx-.69,M.ROOF-.03,.92,.045);return true},
 bar(x,p,on){if(!bake())return false;put(x,on?S.bar1:S.bar0,p[0]-.35,p[1]-.12);return true},
 rear(x,p){if(!bake())return false;put(x,S.rear,p[0]-.15,p[1]-.25);return true}};
})(typeof window!=='undefined'?window:globalThis);
