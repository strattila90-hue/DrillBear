/* DrillBear – a főmenü bányászának sziluettje a szem előtt (v7.68): csak a sötét forma, arc és szín nélkül. Csak rajzol.
   Hossz a menü d egységében, az origó a rúd tetejének közepe, y lefelé nő. Fajták: 0 csákány a vállán, 1 ül, térde felhúzva, 2 lámpást emel. */
(function(W){'use strict';
const T2=Math.PI*2;
// kúposodó végtag: a (x0,y0) pontnál r0, a másik végén r1 sugarú
const limb=(x,a,b,c,d,r0,r1)=>{const t=Math.atan2(d-b,c-a);x.beginPath();x.arc(a,b,r0,t+Math.PI/2,t-Math.PI/2);x.arc(c,d,r1,t-Math.PI/2,t+Math.PI/2);x.closePath();x.fill()};
const poly=(x,...p)=>{x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fill()};
// fej oldalról, jobbra néz: koponya, orr, szakáll, sisak karimával és lámpával
const head=(x,a,b,r)=>{x.save();x.translate(a,b);x.rotate(r);x.beginPath();x.ellipse(0,0,1.75,2,0,0,T2);x.fill();poly(x,1.4,-.7,2.35,.35,1.5,.6);x.beginPath();x.moveTo(-1.1,.6);x.lineTo(1.7,.6);x.quadraticCurveTo(2.3,2.5,1.1,3);x.quadraticCurveTo(-.5,2.9,-1.1,.6);x.fill();
 x.beginPath();x.moveTo(-2.5,-.75);x.bezierCurveTo(-2.7,-3.7,2.3,-3.9,2.4,-.95);x.closePath();x.fill();poly(x,-2.7,-1.05,3.5,-1.15,3.6,-.6,-2.8,-.55);x.beginPath();x.ellipse(2.3,-2.1,.62,.62,0,0,T2);x.fill();x.restore()};
const boot=(x,a,b,r)=>{x.save();x.translate(a,b);x.rotate(r);x.beginPath();x.moveTo(-1.25,-2.4);x.lineTo(1.05,-2.4);x.lineTo(1.2,-1.25);x.quadraticCurveTo(3.1,-1.1,3.2,0);x.lineTo(-1.45,0);x.closePath();x.fill();x.restore()};
// csákány: nyél (a → b), a fej a b végnél
const pick=(x,a,b,c,d)=>{const t=Math.atan2(d-b,c-a);x.save();x.translate(c,d);x.rotate(t);x.fillRect(-Math.hypot(c-a,d-b),-.42,Math.hypot(c-a,d-b)+.7,.84);x.beginPath();x.moveTo(-1.9,-5.2);x.quadraticCurveTo(1.7,-2.6,1.5,0);x.quadraticCurveTo(1.7,2.6,-1.9,5.2);x.quadraticCurveTo(-.1,2.2,-.5,0);x.quadraticCurveTo(-.1,-2.2,-1.9,-5.2);x.fill();x.restore()};
const POSE=[
 // 0: áll, csákány a vállán, másik keze csípőn
 (x,b)=>{boot(x,-3.2,0,0);boot(x,2.9,0,0);limb(x,-1,-8.4,-3.1,-1.8,1.75,1.15);limb(x,1,-8.4,2.8,-1.8,1.75,1.15);x.translate(0,b);
  pick(x,6.6,-11.2,-6.3,-17.6);poly(x,-2.1,-7.6,2.2,-7.6,2.5,-9.4,3.2,-14.6,1.6,-16.3,-1.6,-16.3,-3.2,-14.6,-2.4,-9.4);limb(x,-2.6,-14.9,-5.6,-11.6,1.2,.85);limb(x,-5.6,-11.6,-2.2,-9.2,.9,.75);limb(x,2.5,-14.9,5.1,-12.5,1.2,.9);limb(x,5.1,-12.5,5,-12.1,.95,1);head(x,.35,-18.6,-.05)},
 // 1: oldalt ül, egyik térde felhúzva, a másik lába lelóg
 (x,b)=>{limb(x,1.6,-1.6,8.6,-1.5,1.9,1.5);limb(x,8.6,-1.5,10.6,5,1.45,1);boot(x,10.8,8.1,.12);limb(x,1.6,-1.7,6.2,-7.6,1.9,1.35);limb(x,6.2,-7.6,5.4,-1.8,1.35,1);boot(x,5.5,.2,0);x.translate(0,b);
  poly(x,-.4,.1,3.3,.1,3.2,-2.6,1.7,-10.2,.1,-11,-2.2,-10.2,-2,-5);limb(x,-1.1,-9.4,-4.6,-5.2,1.15,.85);limb(x,-4.6,-5.2,-5.6,-.4,.85,.75);limb(x,.8,-9.4,3.6,-7.4,1.1,.85);limb(x,3.6,-7.4,7.4,-8.7,.85,.7);head(x,.9,-13.3,.02)},
 // 2: áll, lámpást emel, másik kezében csákányra támaszkodik
 (x,b,lamp)=>{boot(x,-2.9,0,0);boot(x,3.4,0,0);limb(x,-1,-8.4,-2.8,-1.8,1.75,1.15);limb(x,1,-8.4,3.3,-1.8,1.75,1.15);x.translate(0,b);
  poly(x,-2.1,-7.6,2.2,-7.6,2.6,-9.4,3.3,-14.6,1.7,-16.3,-1.5,-16.3,-3.1,-14.6,-2.4,-9.4);limb(x,-2.5,-14.8,-5,-11.2,1.2,.9);limb(x,-5,-11.2,-7,-8.8,.9,.75);pick(x,-7.6,0,-6.9,-9.6);limb(x,2.4,-14.9,6,-14.4,1.2,.9);limb(x,6,-14.4,8.6,-18,.9,.75);head(x,.35,-18.6,-.12);
  x.fillRect(8.4,-18.4,.35,2);x.fillRect(7.1,-16.6,3,.7);x.fillRect(7.3,-16,.4,3);x.fillRect(9.5,-16,.4,3);x.fillRect(7,-13.2,3.2,.8);if(lamp)lamp(8.6,-14.5)}];
const SL={kind:0,
 lamp(x,a,b,t){const f=.85+.15*Math.sin(t*7);const g=x.createRadialGradient(a,b,0,a,b,3.4);g.addColorStop(0,`rgba(255,250,215,${f})`);g.addColorStop(.35,`rgba(255,190,80,${.7*f})`);g.addColorStop(1,'rgba(255,120,20,0)');x.fillStyle=g;x.fillRect(a-3.4,b-3.4,6.8,6.8)},
 draw(x,s,ox,oy,o,t,col){const c=x.canvas;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c?c.width:0,c?c.height:0);x.setTransform(s,0,0,s,ox,oy);x.fillStyle=col;x.save();POSE[SL.kind](x,o[7]*.13,(a,b)=>{x.save();SL.lamp(x,a,b,t);x.restore();x.fillStyle=col});x.restore()}
};
W.MMSL=SL;
})(typeof window!=='undefined'?window:globalThis);
