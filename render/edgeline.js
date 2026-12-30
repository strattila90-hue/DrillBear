/* render/edgeline.js – v8.41: a képen kívüli célok jele csöves (álló telefonos) elrendezésnél (EDGL): egyetlen sor – név, ◀ oldaltávolság, ▼ mélység – a HAZA gomb fölött,
   a két cső között, így se a gépet, se a műszereket nem takarja. Több jel egymás fölé kerül. Hívja: render/orefind.js, render/dayquake.js. Számok: data/tubes.js LINE. */
(function(W){
'use strict';
const D=W.TUBD&&TUBD.LINE;if(!D)return;let ts=-1,n=0;
const tri=(x,a,y,s,ux,uy)=>{x.beginPath();x.moveTo(a+ux*s,y+uy*s);x.lineTo(a-uy*s*.8-ux*s*.6,y+ux*s*.8-uy*s*.6);x.lineTo(a+uy*s*.8-ux*s*.6,y-ux*s*.8-uy*s*.6);x.closePath();x.lineWidth=4;x.stroke();x.fill()};
const EDGL={
 // a k. sor közepének magassága: a HAZA gomb, a felszíni célsáv vagy a kép alja fölött
 y(h,k){const b=W.DESK&&DESK.hb,g=W.OREGB?OREGB.low:0;let y=(b?b.y:h-D.BOT)-D.UP;if(g>0&&!(b&&g<b.y-D.H))y=g-D.UP;return y-k*D.H},
 // hány sor áll most (a „?” jel e fölé kerül); az előző képkockáé is számít
 rows(t){return t-ts<D.KEEP&&t>=ts?n:0},
 /* nm név (üres is lehet), u: -1 balra, 1 jobbra, 0 nincs oldalirány; v: -1 föl, 1 le, 0 nincs; t1, t2 a két távolság; c a jel, e a körvonal színe */
 line(V,nm,u,t1,v,t2,c,e){const x=V.x;if(V.ts!==ts){ts=V.ts;n=0}const y=EDGL.y(V.hv||V.h,n++);x.save();x.globalAlpha=1;x.lineJoin='round';x.textAlign='left';x.textBaseline='middle';x.font=D.FONT;x.strokeStyle=e;const G=D.GAP,A=D.ARROW;
  const a=nm?x.measureText(nm).width:0,b=u?x.measureText(t1).width+A:0,d=v?x.measureText(t2).width+A:0,w=a+b+d+(a&&(b||d)?G:0)+(b&&d?G:0),m=V.w-2*(D.SIDE+(W.TUB?TUB.ins():0)),k=w>m&&w>0?m/w:1;x.translate(V.w/2,y);x.scale(k,k);let q=-w/2;x.lineWidth=4;
  if(a){x.fillStyle=c;x.strokeText(nm,q,0);x.fillText(nm,q,0);q+=a+G}
  if(b){x.fillStyle=c;tri(x,q+6,0,6,u,0);x.lineWidth=4;x.fillStyle='#fff';x.strokeText(t1,q+A,0);x.fillText(t1,q+A,0);q+=b+G}
  if(d){x.fillStyle=c;tri(x,q+6,0,6,0,v);x.lineWidth=4;x.fillStyle='#fff';x.strokeText(t2,q+A,0);x.fillText(t2,q+A,0)}
  x.restore()}
};
W.EDGL=EDGL;
})(typeof window!=='undefined'?window:globalThis);
