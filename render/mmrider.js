/* DrillBear – a főmenü fúrórúdjának tetején ülő kis bányász: sárga sisak égő lámpával, narancs mellény, bakancs. Szemből látszik, a lába a rúd elé lóg.
   pose(): tiszta számítás (Node alatt is fut); draw(): csak rajzol. Méretek a menü d egységében, az origó az ülőhely közepe (a rúd teteje), y lefelé nő.
   Adatok: data/mmdrill.js (MMDDATA.RIDER), vezérlés: js/mmdrill.js. */
(function(W){'use strict';
const R=W.MMDDATA&&W.MMDDATA.RIDER;if(!R)return;
const T2=Math.PI*2,INK='#1c0f06',cl=(v,a,b)=>v<a?a:v>b?b:v,fin=v=>Number.isFinite(v)?v:0,mix=(a,b,k)=>a+(b-a)*k;
const G=(x,a,b,c,d,L)=>{const g=x.createLinearGradient(a,b,c,d);for(let i=0;i<L.length;i+=2)g.addColorStop(L[i],L[i+1]);return g};
const line=(x,a,b,c,d,e,f,w,col)=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(c,d,e,f);x.stroke()};
const el=(x,a,b,r,s,col,ro)=>{x.fillStyle=col;x.beginPath();x.ellipse(a,b,r,s,ro||0,0,T2);x.fill()};
const RD={
 // o: [bal láb, jobb láb lengése (rad), fejfordulás −1…1, szem nyitva 0…1, kapaszkodás 0…1, integetés 0…1, a kéz lengése −1…1, lélegzés −1…1]
 // t: idő (s), hold: 0…1 kapaszkodik, wave: az integetésből hátralévő idő (s), calm: mozdulatlan
 pose(t,hold,wave,calm,o){t=calm?0:fin(t);const h=cl(fin(hold),0,1),w=cl(fin(wave),0,R.WAVE_S),s=1-h*.6,k=h>.02?t*4:t;
  o[0]=Math.sin(k*2.1)*R.SWING*s;o[1]=Math.sin(k*2.1+2.2)*R.SWING*s;
  const c=(t%R.LOOK_S)/R.LOOK_S;o[2]=h||w||calm?0:c>.55&&c<.7?Math.sin((c-.55)/.15*Math.PI):c>.78&&c<.93?-Math.sin((c-.78)/.15*Math.PI):0;
  const b=t%R.BLINK_S;o[3]=!calm&&b>R.BLINK_S-.16?.12:1;o[4]=h;o[5]=h>.02?0:cl(Math.min(w,R.WAVE_S-w)/.22+(calm&&w>0?1:0),0,1);o[6]=calm?0:Math.sin(w*13);o[7]=calm?0:Math.sin(t*1.7);return o},
 o:new Float32Array(8),
 leg(x,sd,a){x.save();x.translate(sd*3,.5);x.rotate(-a);
  line(x,0,0,sd*.3,3.4,0,6.6,4.5,INK);line(x,0,0,sd*.3,3.4,0,6.6,3.7,'#33506d');line(x,-.9,.2,-.7,3.2,-.9,6,.8,'rgba(170,205,235,.4)');
  // bakancs szemből
  x.fillStyle=INK;x.beginPath();x.moveTo(-2.4,5.6);x.lineTo(2.4,5.6);x.quadraticCurveTo(3.3,9,2.9,10.7);x.lineTo(-2.9,10.7);x.quadraticCurveTo(-3.3,9,-2.4,5.6);x.fill();
  x.fillStyle=G(x,-2.6,0,2.6,0,[0,'#4d2a10',.35,'#a8652c',1,'#4a270e']);x.beginPath();x.moveTo(-2,6);x.lineTo(2,6);x.quadraticCurveTo(2.8,9,2.5,9.6);x.lineTo(-2.5,9.6);x.quadraticCurveTo(-2.8,9,-2,6);x.fill();
  x.fillStyle='#2b2622';x.fillRect(-2.7,9.5,5.4,.9);x.strokeStyle='#f0cf8c';x.lineWidth=.32;x.beginPath();for(let i=0;i<3;i++){x.moveTo(-.9,6.7+i*.8);x.lineTo(.9,7+i*.8)}x.stroke();x.restore()},
 // kar: sd −1 bal, 1 jobb; (hx, hy) a kéz helye
 arm(x,sd,hx,hy){const sx=sd*4.5,sy=-9.3,ex=(sx+hx)/2+sd*1.7,ey=(sy+hy)/2+.9;line(x,sx,sy,ex,ey,hx,hy,3.5,INK);line(x,sx,sy,ex,ey,hx,hy,2.7,'#5d7d96');line(x,sx-.5,sy-.2,ex-.5,ey-.3,hx-.5,hy,.6,'rgba(215,235,250,.45)');
  el(x,hx,hy,1.95,1.8,INK);el(x,hx,hy,1.55,1.4,'#d98a3a');el(x,hx-.4,hy-.45,.7,.5,'#f7c57e')},
 // ox, oy: az ülőhely képpontban; s: képpont/egység; t: idő a lámpa pislákolásához
 draw(x,s,ox,oy,o,t){const c=x.canvas;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c?c.width:0,c?c.height:0);x.setTransform(s,0,0,s,ox,oy);x.lineCap='round';x.lineJoin='round';x.globalAlpha=1;x.globalCompositeOperation='source-over';
  const br=o[7]*.16,hd=o[4],w=o[5];
  el(x,0,.2,8,1,'rgba(0,0,0,.45)');
  // törzs: ing, narancs mellény fényvisszaverő csíkokkal
  x.save();x.translate(0,br*.3);
  const body=()=>{x.beginPath();x.moveTo(-3.2,-11.2);x.quadraticCurveTo(-5.9,-10.6,-5.6,-7.6);x.lineTo(-4.9,.2);x.quadraticCurveTo(0,1.6,4.9,.2);x.lineTo(5.6,-7.6);x.quadraticCurveTo(5.9,-10.6,3.2,-11.2);x.closePath()};
  body();x.fillStyle=G(x,-5.6,0,5.6,0,[0,'#a33d08',.3,'#ff9334',.55,'#ee6f16',1,'#8d3105']);x.fill();x.save();x.clip();x.fillStyle='#5d7d96';x.beginPath();x.moveTo(-1.9,-11.5);x.lineTo(1.9,-11.5);x.lineTo(0,-6.6);x.fill();
  x.fillStyle='#f4f0c0';x.fillRect(-6,-3.9,12,1.3);x.fillRect(-4.1,-11.5,1.2,7.7);x.fillRect(2.9,-11.5,1.2,7.7);x.fillStyle='rgba(0,0,0,.28)';x.fillRect(-6,-2.6,12,.35);x.fillStyle='rgba(60,18,0,.4)';x.fillRect(-.16,-6.8,.32,8);x.fillStyle='#2b1c10';x.fillRect(-6,-1.1,12,1.5);x.fillStyle='#ffd77a';x.fillRect(-.9,-1.05,1.8,1.35);x.restore();body();x.strokeStyle=INK;x.lineWidth=.5;x.stroke();x.restore();
  // combok (szemből rövidülnek) és a lelógó lábszárak
  for(const sd of LR){el(x,sd*3,.1,2.75,2.2,INK);el(x,sd*3,0,2.35,1.8,'#3f6080');el(x,sd*3-.6,-.6,1,.6,'rgba(190,220,245,.4)');RD.leg(x,sd,sd<0?o[0]:o[1])}
  // nyugvó kar a fej mögött, a felemelt a fej előtt
  const lx=mix(-7.2,-5.2,hd),ly=mix(-.4,-17.4,hd),rx=mix(7.2,9.6+o[6]*1.5,w),ry=mix(-.4,-17.2+Math.abs(o[6])*.3,w);if(hd<.5)RD.arm(x,-1,lx,ly);if(w<.5)RD.arm(x,1,rx,ry);
  // fej
  x.save();x.translate(o[2]*.45,br);x.rotate(o[2]*.07+w*.07);const f=o[2]*1.05;
  el(x,0,-10.6,1.9,1.4,'#b06a34');for(const sd of LR){el(x,sd*3.8-f*.4,-13.6,.95,1.15,INK);el(x,sd*3.75-f*.4,-13.6,.62,.82,'#e39a5c')}
  el(x,0,-13.6,4.05,3.95,INK);el(x,0,-13.6,3.7,3.6,G(x,-3.7,-16,3.7,-11,[0,'#ffd3a0',.5,'#f1ae72',1,'#c87a42']));
  // szakáll, bajusz, száj
  x.fillStyle='#8a4a1c';x.beginPath();x.moveTo(-3.7,-13.4);x.quadraticCurveTo(-3.8,-9.6,f*.4,-9.2);x.quadraticCurveTo(3.8,-9.6,3.7,-13.4);x.quadraticCurveTo(2.6+f*.3,-12.3,f+1.5,-12.7);x.lineTo(f-1.5,-12.7);x.quadraticCurveTo(-2.6+f*.3,-12.3,-3.7,-13.4);x.fill();
  if(hd>.4){el(x,f,-11.3,.95,.85,'#3a0f08')}else{x.fillStyle='#fff4dc';x.beginPath();x.moveTo(f-1.25,-11.75);x.quadraticCurveTo(f,-10.2-w*.4,f+1.25,-11.75);x.closePath();x.fill();x.strokeStyle='#3a0f08';x.lineWidth=.25;x.stroke()}
  line(x,f-2,-12.2,f-1,-13,f,-12.4,1,'#a85f28');line(x,f+2,-12.2,f+1,-13,f,-12.4,1,'#a85f28');
  // szem, orr
  for(const sd of LR){const ex=f+sd*1.5;el(x,ex,-14.15,.95,1.08*o[3],'#fff');if(o[3]>.5){el(x,ex+o[2]*.3,-14.05,.52,.66,'#23140a');el(x,ex+o[2]*.3-.16,-14.3,.17,.17,'#fff')}else line(x,ex-.8,-14.2,ex,-14,ex+.8,-14.2,.3,INK)}
  el(x,f*1.15,-13.2,.82,.68,'#e0834a');el(x,f*1.15-.2,-13.42,.28,.2,'#ffd3a8');
  // sisak: kupola, bordák, karima, lámpa
  const hy=-15.85-hd*.15;x.save();x.translate(0,hy);x.fillStyle=INK;x.beginPath();x.ellipse(0,0,4.75,4.9,0,Math.PI,T2);x.fill();x.fillStyle=G(x,-4.4,-3,4.4,0,[0,'#b87a08',.25,'#fff0a0',.45,'#ffc928',.8,'#e29a0c',1,'#8f5a04']);x.beginPath();x.ellipse(0,0,4.35,4.5,0,Math.PI,T2);x.fill();x.strokeStyle='rgba(120,70,0,.55)';x.lineWidth=.35;x.beginPath();x.moveTo(-2.2+f*.2,-.2);x.quadraticCurveTo(-2+f*.2,-3.2,-.9,-4.3);x.moveTo(2.2+f*.2,-.2);x.quadraticCurveTo(2+f*.2,-3.2,.9,-4.3);x.stroke();
  x.fillStyle=INK;x.beginPath();x.ellipse(0,.1,5.5,1.35,0,0,T2);x.fill();x.fillStyle=G(x,-5.2,0,5.2,0,[0,'#a86c06',.3,'#ffe682',.6,'#f5b41c',1,'#8f5a04']);x.beginPath();x.ellipse(0,0,5.15,1,0,0,T2);x.fill();
  el(x,f,-2,1.75,1.65,INK);el(x,f,-2,1.4,1.3,'#8f979c');el(x,f,-2,1.05,1,'#fff7d0');
  const fl=.82+.1*Math.sin(t*7)+.08*Math.sin(t*17.3),gr=5.5,g=x.createRadialGradient(f,-2,0,f,-2,gr);g.addColorStop(0,'rgba(255,244,190,'+(.85*fl).toFixed(3)+')');g.addColorStop(.3,'rgba(255,205,90,'+(.34*fl).toFixed(3)+')');g.addColorStop(1,'rgba(255,170,40,0)');x.globalCompositeOperation='lighter';x.fillStyle=g;x.fillRect(f-gr,-2-gr,gr*2,gr*2);x.globalCompositeOperation='source-over';x.restore();x.restore();
  if(hd>=.5)RD.arm(x,-1,lx,ly);if(w>=.5)RD.arm(x,1,rx,ry);x.setTransform(1,0,0,1,0,0)}
};
const LR=[-1,1];
W.MMRD=RD;
})(typeof window!=='undefined'?window:globalThis);
