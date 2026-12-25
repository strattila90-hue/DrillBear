/* DrillBear – a főmenü bányászának sziluettje a szem előtt (v7.68): csákánnyal a vállán áll a fúrórúd tetején; csak a sötét forma, arc és szín nélkül. Csak rajzol.
   Hossz a menü d egységében, az origó a rúd tetejének közepe, y lefelé nő. A mozdulatok a MMRD.pose() kimenetéből jönnek (o[4] kapaszkodás, o[5] integetés, o[6] a kéz lengése, o[7] lélegzés). */
(function(W){'use strict';
const T2=Math.PI*2,mix=(a,b,k)=>a+(b-a)*k;
// kúposodó végtag: az (a,b) pontnál r0, a másik végén r1 sugarú
const limb=(x,a,b,c,d,r0,r1)=>{const t=Math.atan2(d-b,c-a);x.beginPath();x.arc(a,b,r0,t+Math.PI/2,t-Math.PI/2);x.arc(c,d,r1,t-Math.PI/2,t+Math.PI/2);x.closePath();x.fill()};
const SL={
 // fej oldalról, jobbra néz: koponya, orr, szakáll, sisak karimával és lámpával
 head(x,a,b,r){x.save();x.translate(a,b);x.rotate(r);x.beginPath();x.ellipse(0,0,1.75,2,0,0,T2);x.fill();x.beginPath();x.moveTo(1.4,-.7);x.lineTo(2.35,.35);x.lineTo(1.5,.6);x.closePath();x.fill();x.beginPath();x.moveTo(-1.1,.6);x.lineTo(1.7,.6);x.quadraticCurveTo(2.3,2.5,1.1,3);x.quadraticCurveTo(-.5,2.9,-1.1,.6);x.fill();
  x.beginPath();x.moveTo(-2.5,-.75);x.bezierCurveTo(-2.7,-3.7,2.3,-3.9,2.4,-.95);x.closePath();x.fill();x.beginPath();x.moveTo(-2.7,-1.05);x.lineTo(3.5,-1.15);x.lineTo(3.6,-.6);x.lineTo(-2.8,-.55);x.closePath();x.fill();x.beginPath();x.ellipse(2.3,-2.1,.62,.62,0,0,T2);x.fill();x.restore()},
 boot(x,a){x.save();x.translate(a,0);x.beginPath();x.moveTo(-1.25,-2.4);x.lineTo(1.05,-2.4);x.lineTo(1.2,-1.25);x.quadraticCurveTo(3.1,-1.1,3.2,0);x.lineTo(-1.45,0);x.closePath();x.fill();x.restore()},
 // csákány: nyél az (a,b) ponttól a (c,d) pontig, a fej a (c,d) végén
 pick(x,a,b,c,d){const l=Math.hypot(c-a,d-b);x.save();x.translate(c,d);x.rotate(Math.atan2(d-b,c-a));x.fillRect(-l,-.42,l+.7,.84);x.beginPath();x.moveTo(-1.9,-5.2);x.quadraticCurveTo(1.7,-2.6,1.5,0);x.quadraticCurveTo(1.7,2.6,-1.9,5.2);x.quadraticCurveTo(-.1,2.2,-.5,0);x.quadraticCurveTo(-.1,-2.2,-1.9,-5.2);x.fill();x.restore()},
 // ox, oy: a rúd teteje képpontban; s: képpont/egység; induláskor berogyasztja a térdét és a sisakját fogja, integetéskor a jobb karját emeli, a bal átveszi a csákányt
 draw(x,s,ox,oy,o,col){const c=x.canvas,h=o[4],w=o[5],q=h*2.2,kn=h*1.5;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c?c.width:0,c?c.height:0);x.setTransform(s,0,0,s,ox,oy);x.fillStyle=col;
  SL.boot(x,-3.2-h);SL.boot(x,2.9+h);
  for(const k of LR){const fx=k<0?-3.1-h:2.8+h,mx=(k+fx)/2+k*kn,my=(-10.2+q)/2;limb(x,k,-8.4+q,mx,my,1.75,1.45);limb(x,mx,my,fx,-1.8,1.45,1.15)}
  x.translate(0,o[7]*.13+q);SL.pick(x,6.6,-11.2,-6.3,-17.6);
  x.beginPath();x.moveTo(-2.1,-7.6);x.lineTo(2.2,-7.6);x.lineTo(2.5,-9.4);x.lineTo(3.2,-14.6);x.lineTo(1.6,-16.3);x.lineTo(-1.6,-16.3);x.lineTo(-3.2,-14.6);x.lineTo(-2.4,-9.4);x.closePath();x.fill();
  // bal kar: csípőn, integetéskor a nyélen, induláskor a sisakon
  const g=Math.max(h,w),ex=mix(-5.6,mix(-5,-5.4,h),g),ey=mix(-11.6,mix(-12.6,-17.4,h),g),hx=mix(-2.2,mix(-2.6,-1.6,h),g),hy=mix(-9.2,mix(-15.6,-20.8,h),g);limb(x,-2.6,-14.9,ex,ey,1.2,.85);limb(x,ex,ey,hx,hy,.9,.75);
  // jobb kar: a nyelet fogja, integetéskor magasban leng
  const fx=mix(5.1,7.2,w),fy=mix(-12.5,-13.6,w),jx=mix(5,8.6+o[6]*1.5,w),jy=mix(-12.1,-18.6+Math.abs(o[6])*.3,w);limb(x,2.5,-14.9,fx,fy,1.2,.9);limb(x,fx,fy,jx,jy,.95,1);
  SL.head(x,.35,-18.6,-.05+h*.12-w*.05);x.setTransform(1,0,0,1,0,0)}
};
const LR=[-1,1];
W.MMSL=SL;
})(typeof window!=='undefined'?window:globalThis);
