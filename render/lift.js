/* render/lift.js – a LIFT rajza (LIFTR): a talapzat (rakétaindító-szerű emelvény, rámpákkal), fölötte a gépet körülfogó, le-fel járó keret
   elektromágnesekkel, a kötéldobok és ellensúlyok, alatta az akna szája; a mélyben a megálló csarnoka. v7.58: a keret zárt, bordázott nyomásálló harang (a gépre ereszkedik),
   elöl kétszárnyú zsilipkapuval; az anyagfokozat (js/lift.js tier) adja a színét, falát, bordáit. Az álló részek egyszer sülnek vászonra (bake). Méterben rajzol, csak olvas (js/lift.js).
   A talapzat a js/pad.js és a js/gfxsite.js sütött képébe is ezzel az alakkal kerül. */
(function(W){
'use strict';
const D=W.LIFTDATA,C=D.C,LC=W.LIFTC,H0=D.DECK_H,cl=(v,a,b)=>v>a?(v<b?v:b):a;
const FL=2.2,CH=7.2,CW=9.5,CO=9.7,UP=6.6,SX=8.95,SR=1.55,HT=8.1,PIT=12,BUF=1.9,PX=36,SH=W.LSHDATA;// a csarnok padlója a gép tengelye alatt; a keret magassága, fél szélessége, felhúzott állása; kötéldob helye, sugara; a csarnok teteje; az akna látható mélysége; az ütközők aknája (m); a sütés képpont/m; CO: a harang külső fél szélessége
const R=(x,a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a,b,w,h)};
const FF=[-1,1],ID={b:[],g:[],h:[]};SH.COL.forEach((c,i)=>{for(const k in ID)ID[k].push(k+i)});
// a sütött részek rajzolói (egyszer futnak, a bake hívja őket)
const PT={
 rails(g,y0,h,s,x){const w=D.SHAFT_W,n=6,q=h/n;
   for(let a=-w+1.6;a<w-1.5;a+=1.62)R(g,a,y0,.05,h,'rgba(120,132,145,.16)');
   for(let i=0;i<n;i++){const y=y0+q*i;R(g,-w+1,y,2*w-2,.3,C.LO);R(g,-w+1,y,2*w-2,.06,'#3a424b');for(let a=-w+1.4;a<w-1;a+=.8)LIFTR.bolt(g,a,y+.17,.055);
    for(const f of[-1,1]){const e=f*w-(f>0?1:0);R(g,e,y,1,q,C.CON);R(g,f>0?e:e+.9,y,.1,q,C.LO);R(g,e,y,1,.34,C.STEEL);R(g,e,y,1,.07,C.HI);for(const d of[.25,.75])LIFTR.bolt(g,e+d,y+.19,.08);R(g,f*(w-.42)-.1,y+q*.45,.2,.55,C.LAMP)}}
   for(const f of[-1,1]){R(g,f*(w-1.12)-.15,y0,.3,h,C.STEEL);R(g,f*(w-1.12)-.15,y0,.09,h,C.RAIL)}
   for(let i=0;i<3;i++){const a=-w+1.75+i*.3;R(g,a,y0,.2,h,i===1?C.COIL:'#4a525b');R(g,a,y0,.06,h,i===1?C.COIL_HI:'#8b959f')}
   const L=w-2.5;for(const a of[L,L+.62])R(g,a,y0,.09,h,C.HI);for(let y=y0+.2;y<y0+h;y+=.42)R(g,L,y,.7,.07,'#77828d');
   if(g.createLinearGradient){const m=g.createLinearGradient(0,y0,0,y0+h);m.addColorStop(s>0?0:1,'#000');m.addColorStop(s>0?1:0,'rgba(0,0,0,0)');if(g.canvas&&g.canvas!==x.canvas){g.globalCompositeOperation='destination-in';g.fillStyle=m;g.fillRect(-w,y0,2*w,h);g.globalCompositeOperation='source-over'}}},
 bell(g,i){const c=SH.COL[i],w=SH.DRAW_W[i],n=SH.RIBS[i];
   // kötélbekötés: kiegyenlítő himba, merevítő háromszögek
   R(g,-CO+1,-CH-.28,2*CO-2,.34,c[2]);for(const f of[-1,1]){const a=f*(SX-SR);g.fillStyle=c[0];g.beginPath();g.moveTo(a-1.1,-CH+.05);g.lineTo(a-.5,-CH-.85);g.lineTo(a+.5,-CH-.85);g.lineTo(a+1.1,-CH+.05);g.fill();R(g,a-.55,-CH-.9,1.1,.2,c[1]);LIFTR.bolt(g,a,-CH-.42,.17)}
   LIFTR.shape(g,0);g.fillStyle=c[0];g.fill();LIFTR.shape(g,w);g.fillStyle='#191d21';g.fill();g.save();LIFTR.shape(g,w);g.clip();
   for(let k=0;k<n;k++){const a=-CO+(k+.5)*2*CO/n;R(g,a-.16,-CH,.32,CH,'#30363d');R(g,a-.16,-CH,.07,CH,'#56606b');R(g,a+.1,-CH,.06,CH,'#0e1012')}
   for(const y of[-CH+1.9,-CH+4])R(g,-CO,y,2*CO,.1,'#0f1114'),R(g,-CO,y+.1,2*CO,.04,'#4a535d');
   for(const a of[-5.6,0,5.6])LIFTR.port(g,a,-CH+2.95,.5,'#0a1420');R(g,-CO+w,-.75,2*CO,.75,'rgba(0,0,0,.4)');g.restore();
   // élek, varrat és csavarsor a vágott falon
   LIFTR.shape(g,.04);g.strokeStyle=c[1];g.lineWidth=.08;g.stroke();LIFTR.shape(g,w);g.strokeStyle=c[2];g.lineWidth=.1;g.stroke();
   for(let a=-CO+1.7;a<=CO-1.6;a+=.62)LIFTR.bolt(g,a,-CH+w*.5,.07);for(let y=-CH+1.9;y<-.2;y+=.62)for(const f of[-1,1])LIFTR.bolt(g,f*(CO-w*.5),y,.07);
   // vezetőgörgők és fékpofák a síneknél
   for(const f of[-1,1])for(const y of[-CH+1.35,-1]){R(g,f*(CO+.02)-.24,y-.42,.48,.84,c[2]);g.fillStyle='#14171a';g.beginPath();g.arc(f*(CO+.12),y,.33,0,7);g.fill();g.fillStyle=C.HI;g.beginPath();g.arc(f*(CO+.12),y,.22,0,7);g.fill();g.fillStyle=C.HAZ;g.fillRect(f*(CO+.05)-.2,y+.5,.4,.45)}
   // elektromágnesek
   for(let k=-1;k<=1;k++){const a=k*6,b=-CH+w;R(g,a-1.15,b,2.3,.22,C.LO);for(let j=0;j<4;j++){R(g,a-1,b+.22+j*.16,2,.15,C.COIL);R(g,a-1,b+.22+j*.16,2,.05,C.COIL_HI)}R(g,a-1.2,b+.86,2.4,.18,C.HI)}},
 gate(g,i){const c=SH.COL[i],n=SH.RIBS[i]/2;
   R(g,0,-CH,CO,CH,c[0]);for(let k=0;k<n;k++){const a=.75+(k+.5)*(CO-.9)/n;R(g,a-.2,-CH,.4,CH,c[3]);R(g,a-.2,-CH,.09,CH,c[1]);R(g,a+.13,-CH,.09,CH,c[2])}
   for(const y of[-CH+1.35,-1.5]){R(g,0,y,CO,.42,c[3]);R(g,0,y,CO,.08,c[1]);R(g,0,y+.34,CO,.08,c[2]);for(let a=.95;a<CO;a+=.5)LIFTR.bolt(g,a,y+.21,.075)}
   LIFTR.haz(g,0,-CH,.42,CH);R(g,.42,-CH,.1,CH,c[2]);
   // forgó reteszek
   for(const y of[-CH+2.3,-CH+3.5,-CH+4.7]){R(g,.1,y-.16,1.15,.32,c[2]);R(g,.1,y-.16,1.15,.08,C.HI);LIFTR.bolt(g,1.15,y,.24)}
   for(const a of[3.1,6.8]){LIFTR.port(g,a,-CH+3.1,.62,'#173044');g.fillStyle='rgba(255,208,120,.5)';g.beginPath();g.arc(a,-CH+3.1,.62,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=.08;g.beginPath();g.arc(a,-CH+3.1,.44,3.5,4.6);g.stroke()}},
 floor(g){LIFTR.haz(g,-CW-.35,0,2*CW+.7,.32);R(g,-CW-.35,0,2*CW+.7,.07,C.EDGE);R(g,-CW-.35,.32,2*CW+.7,.5,C.STEEL);R(g,-CW-.35,.32,2*CW+.7,.07,C.HI);R(g,-CW-.35,.74,2*CW+.7,.1,C.LO);for(let a=-CW;a<=CW;a+=.8)LIFTR.bolt(g,a,.55,.07);
   g.strokeStyle=C.STEEL;g.lineWidth=.16;g.beginPath();for(let a=-CW+.4;a<CW-1;a+=1.9){g.moveTo(a,.84);g.lineTo(a+.95,1.24);g.lineTo(a+1.9,.84)}g.stroke()},
 hall(g,i){const w=D.HALL_W,t=SH.DRAW_W[i]*1.5,c=SH.COL[i];const B=FL+BUF;R(g,-w-1.2,-HT-1,2*w+2.4,HT+B+1.6,C.CON);
   for(let a=-w-.8;a<w+1;a+=1.4){R(g,a,-HT-1,.5,.4,c[0]);R(g,a,B+.25,.5,.35,c[0])}
   R(g,-w-t,-HT-t,2*w+2*t,HT+B+2*t,c[0]);R(g,-w-t,-HT-t,2*w+2*t,.09,c[1]);R(g,-w-t,-HT-t,.09,HT+B+2*t,c[1]);R(g,-w,-HT,2*w,HT+B,'#1e2226');
   for(let a=-w+.5;a<w;a+=2.05){R(g,a,-HT,.3,HT+FL,'#363d45');R(g,a,-HT,.08,HT+FL,'#5c6671');R(g,a+.24,-HT,.06,HT+FL,'#111315')}
   for(let a=-w+.2;a<w;a+=.62)LIFTR.bolt(g,a,-HT-t*.5,.08);for(let y=-HT+.3;y<B;y+=.62)LIFTR.bolt(g,-w-t*.5,y,.08);
   R(g,-D.SHAFT_W+1,-HT-1.2,2*D.SHAFT_W-2,1.25,C.PIT);
   // ütközők aknája
   R(g,-w,FL+.75,2*w,BUF-.75,'#0d0f11');for(const a of[-6.6,-2.2,2.2,6.6]){R(g,a-.55,B-.22,1.1,.22,C.STEEL);R(g,a-.55,FL+.9,1.1,.14,C.HI);g.strokeStyle=C.COIL_HI;g.lineWidth=.11;g.beginPath();for(let k=0;k<5;k++){const y=FL+1.05+k*(BUF-1.3)/5;g.moveTo(a-.42,y);g.lineTo(a+.42,y+(BUF-1.3)/5)}g.stroke()}
   // peron a kijáratnál, lámpák
   LIFTR.haz(g,CW+.35,FL,w-CW+.85,.3);R(g,CW+.35,FL+.3,w-CW+.85,.5,C.LO);R(g,-w,FL,w-CW-.35,.3,C.STEEL);
   R(g,w,-FL,1.2,2*FL,C.PIT);R(g,w-.02,-FL-.3,1.22,.3,C.HAZ);
   for(const a of[-8.8,8.8])R(g,a-.5,-HT+.3,1,.17,C.LAMP)},
 dial(g,a,y){g.fillStyle='#8a6a2c';g.beginPath();g.arc(a,y,.86,0,7);g.fill();g.fillStyle='#efe3c4';g.beginPath();g.arc(a,y,.7,0,7);g.fill();g.strokeStyle='#c8261c';g.lineWidth=.12;g.beginPath();g.arc(a,y,.6,-.35,.72);g.stroke();g.strokeStyle='#2a2119';g.lineWidth=.05;g.beginPath();for(let k=0;k<=10;k++){const z=2.42+k*.444;g.moveTo(a+Math.cos(z)*.52,y+Math.sin(z)*.52);g.lineTo(a+Math.cos(z)*.66,y+Math.sin(z)*.66)}g.stroke()},
 // az akna sötétje; s: +1 lefelé halványul, −1 felfelé
 dark(g,y0,h,s){const w=D.SHAFT_W;if(!g.createLinearGradient)return;const m=g.createLinearGradient(0,y0,0,y0+h);m.addColorStop(s>0?0:1,'rgba(11,12,15,1)');m.addColorStop(s>0?.55:.5,'rgba(11,12,15,.96)');m.addColorStop(s>0?1:0,'rgba(11,12,15,0)');g.fillStyle=m;g.fillRect(-w,y0,2*w,h)}
};
const LIFTR={hd:0,
 // sárga-fekete csík
 haz(x,a,b,w,h){R(x,a,b,w,h,C.HAZ);x.save();x.beginPath();x.rect(a,b,w,h);x.clip();x.fillStyle=C.HAZ_D;x.beginPath();for(let p=a-h;p<a+w;p+=.9){x.moveTo(p,b+h);x.lineTo(p+.45,b+h);x.lineTo(p+.45+h,b);x.lineTo(p+h,b)}x.fill();x.restore()},
 // a talapzat elölnézete, méterben; origó: a lift közepe a talajszinten, y lefelé
 deck(x){const w=D.DECK_W,r=w+D.RAMP,h=H0;x.fillStyle=C.CON;x.beginPath();x.moveTo(-r,.05);x.lineTo(-w,-h);x.lineTo(w,-h);x.lineTo(r,.05);x.closePath();x.fill();
  x.strokeStyle='rgba(0,0,0,.28)';x.lineWidth=.06;x.beginPath();for(let i=1;i<4;i++){const a=w+D.RAMP*i/4,y=-h*(1-i/4);x.moveTo(-a,y);x.lineTo(-a,.05);x.moveTo(a,y);x.lineTo(a,.05)}x.stroke();
  R(x,-w+.5,-h+.3,2*w-1,h-.3,C.LO);for(let a=-w+.5;a<w-.4;a+=2.42){R(x,a,-h+.3,.28,h-.3,C.DECK);R(x,a,-h+.3,.08,h-.3,C.EDGE)}
  LIFTR.haz(x,-w,-h,2*w,.3);R(x,-w,-h,2*w,.07,C.EDGE);x.strokeStyle=C.EDGE;x.lineWidth=.08;x.beginPath();x.moveTo(-r,.02);x.lineTo(-w,-h);x.moveTo(r,.02);x.lineTo(w,-h);x.stroke()},
 // a két rámpa (a sütött kép mellé, minden módban)
 ramps(x){const w=D.DECK_W,r=w+D.RAMP,h=H0;for(const f of FF){x.fillStyle=C.CON;x.beginPath();x.moveTo(f*r,.05);x.lineTo(f*w,-h);x.lineTo(f*w,.05);x.closePath();x.fill();x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=.06;x.beginPath();for(let i=1;i<3;i++){const a=f*(w+D.RAMP*i/3);x.moveTo(a,-h*(1-i/3));x.lineTo(a,.05)}x.stroke();x.strokeStyle=C.EDGE;x.lineWidth=.09;x.beginPath();x.moveTo(f*r,.02);x.lineTo(f*w,-h);x.stroke()}},
 // az akna szája a talapzat alatt
 pit(x){LIFTR.bake(x,'d1',-D.SHAFT_W,.05,2*D.SHAFT_W,PIT,PT.dark,.05,PIT,1);LIFTR.rails(x,.05,PIT,1)},
 // sütött rész: egyszer rajzol, utána képként; vászon nélkül (teszt) közvetlenül
 bk:{},
 bake(x,id,a,b,w,h,fn,p,q0,r){let q=LIFTR.bk[id];if(q===undefined){q=null;try{const c=document.createElement('canvas');c.width=Math.ceil(w*PX);c.height=Math.ceil(h*PX);const g=c.getContext('2d');if(g&&g.setTransform){g.setTransform(PX,0,0,PX,-a*PX,-b*PX);fn(g,p,q0,r,x);q=c}}catch(e){q=null}LIFTR.bk[id]=q}
  if(q)x.drawImage(q,a,b,w,h);else{x.save();fn(x,p,q0,r,x);x.restore()}},
 bolt(x,a,b,r){x.fillStyle='#14171a';x.beginPath();x.arc(a+r*.25,b+r*.3,r,0,7);x.fill();x.fillStyle=C.HI;x.beginPath();x.arc(a,b,r*.85,0,7);x.fill()},
 // aknafal: csavarozott acélgyűrűk, vezetősín, létra, cső- és kábelköteg, lámpák; s: +1 lefelé halványul, −1 felfelé
 rails(x,y0,h,s){LIFTR.bake(x,s<0?'r0':'r1',-D.SHAFT_W,y0,2*D.SHAFT_W,h,PT.rails,y0,h,s)},
 // a harang alakja (alul nyitott, felül lekerekített); i: beljebb húzás
 shape(x,i){const a=CO-i,t=-CH+i,r=Math.max(.3,1.5-i);x.beginPath();x.moveTo(-a,0);x.lineTo(-a,t+r);x.quadraticCurveTo(-a,t,-a+r,t);x.lineTo(a-r,t);x.quadraticCurveTo(a,t,a,t+r);x.lineTo(a,0);x.closePath()},
 port(x,a,b,r,lit){x.fillStyle='#14171a';x.beginPath();x.arc(a,b,r*1.42,0,7);x.fill();x.fillStyle=C.HI;x.beginPath();x.arc(a,b,r*1.34,0,7);x.fill();x.fillStyle=C.STEEL;x.beginPath();x.arc(a,b,r*1.12,0,7);x.fill();
  for(let i=0;i<8;i++){const q=i*Math.PI/4+.39;x.fillStyle='#23282d';x.beginPath();x.arc(a+Math.cos(q)*r*1.23,b+Math.sin(q)*r*1.23,r*.08,0,7);x.fill()}
  if(lit){x.fillStyle=lit;x.beginPath();x.arc(a,b,r,0,7);x.fill()}},
 // hátsó fal és a metszett vastag héj; origó: a harang aljának közepe
 bell(x,i){LIFTR.bake(x,ID.b[i],-CO-.6,-CH-.95,2*CO+1.2,CH+1.05,PT.bell,i)},
 // zsilipkapu: két bordázott szárny vastag üvegű ablakokkal, reteszekkel; u: 0 nyitva … 1 zárva; origó mint a harangé
 gate(x,i,u){if(!(u>.004))return;const w=SH.DRAW_W[i];x.save();LIFTR.shape(x,w*.55);x.clip();for(const f of FF){x.save();x.translate(f*(1-u)*CO,0);x.scale(f,1);LIFTR.bake(x,ID.g[i],0,-CH,CO,CH,PT.gate,i);x.restore()}x.restore()},
 // a harang és a padló; yF: a harang alja, yP: a padló; m: a mágnesek ereje 0..1
 cage(x,yF,m,ts,yP){const i=W.LIFT.tier();x.save();x.translate(0,yF);LIFTR.bell(x,i);if(m>.02){const b=-CH+SH.DRAW_W[i];for(let k=-1;k<=1;k++){const a=k*6,p=.6+.4*Math.sin((ts||0)/70+k*2);x.globalAlpha=.75*m*p;x.strokeStyle='rgb('+C.MAG+')';x.lineWidth=.1;x.beginPath();for(let j=0;j<3;j++){const h=.5+j*.45;x.moveTo(a-.9+j*.25,b+1.06);x.quadraticCurveTo(a,b+1.06+h*1.7,a+.9-j*.25,b+1.06)}x.stroke()}}x.restore();
  x.save();x.translate(0,yP);LIFTR.bake(x,'p',-CW-.4,0,2*CW+.8,1.3,PT.floor);x.restore()},
 // párhuzamos kötelek egy irányban: a: közép, y0 → y1
 rope(x,a,y0,y1){for(let j=-1.5;j<2;j++){const b=a+j*.2;R(x,b-.065,y0,.13,y1-y0,'#22262b');R(x,b-.05,y0,.045,y1-y0,'#7d8791')}},
 // felszín: kötéldobok a gerendán, kötelek, ellensúlyok, keret
 top(x,dy,up,m,ts){const bm=-15.8,yF=-H0+dy-up,roof=yF-CH,mv=dy-up;
  for(const f of FF){const a=f*SX,y=bm-SR-.35;const cy=cl(-7-mv*.75,-13.6,-3.4);LIFTR.rope(x,a-f*SR,y,roof-.8);LIFTR.rope(x,a+f*SR,y,cy);for(let j=0;j<4;j++){R(x,a+f*SR-.42,cy+j*.66,.84,.62,C.STEEL);R(x,a+f*SR-.42,cy+j*.66,.84,.08,C.HI)}
   R(x,a-.5,bm-SR-.4,1,SR+.4,C.STEEL);R(x,a-.5,bm-SR-.4,.16,SR+.4,C.HI);x.save();x.translate(a,y);x.rotate(f*mv/SR);x.strokeStyle=C.LO;x.lineWidth=.42;x.beginPath();x.arc(0,0,SR-.15,0,7);x.stroke();x.strokeStyle=C.HI;x.lineWidth=.13;x.beginPath();x.arc(0,0,SR-.02,0,7);x.stroke();x.beginPath();for(let i=0;i<6;i++){const q=i*Math.PI/3;x.moveTo(0,0);x.lineTo(Math.cos(q)*(SR-.3),Math.sin(q)*(SR-.3))}x.stroke();x.fillStyle=C.HAZ;x.beginPath();x.arc(0,0,.32,0,7);x.fill();x.restore()}
  LIFTR.cage(x,yF,m,ts,-H0+dy)},
 // a mélybeli állomás: bordás nyomáskamra betonágyban, lent rugós ütközőkkel; origó: a megálló közepe, a gép tengelyének magasságában
 hall(x,txt,i,pr,open){const w=D.HALL_W,c=SH.COL[i];LIFTR.bake(x,'d-1',-D.SHAFT_W,-HT-PIT,2*D.SHAFT_W,PIT+.1,PT.dark,-HT-PIT,PIT+.1,-1);LIFTR.rails(x,-HT-PIT,PIT,-1);
  LIFTR.bake(x,ID.h[i],-w-1.4,-HT-1.2,2*w+2.8,HT+FL+BUF+2,PT.hall,i);
  // a kijárat nyomásajtaja: a két fél fel és le csúszik
  const q=FL*(1-open);if(q>.03)for(const f of FF){const y=f<0?-FL:FL-q;R(x,w,y,.62,q,c[3]);R(x,w,y,.14,q,c[1]);R(x,w+.5,y,.12,q,c[2]);R(x,w,f<0?y+q-.14:y,.62,.14,C.HAZ)}
  // mélységtábla és nyomásmérő
  const y=-HT+1.05;R(x,-2.4,y-.6,4.8,1.2,'#14171b');x.strokeStyle='#c9973f';x.lineWidth=.07;x.strokeRect(-2.4,y-.6,4.8,1.2);x.fillStyle='#f7ecd2';x.font='bold .78px "Zilla Slab",Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.save();x.translate(0,y+.04);const m=x.measureText(txt),wd=m&&m.width||1;if(wd>4.4)x.scale(4.4/wd,1);x.fillText(txt,0,0);x.restore();x.textAlign='left';x.textBaseline='alphabetic';
  for(const f of FF){const a=f*3.75;LIFTR.bake(x,f<0?'m0':'m1',a-.9,y-.9,1.8,1.8,PT.dial,a,y);
   const z=2.42+4.44*(f<0?pr:Math.min(1,pr*.9+.05));x.strokeStyle='#a01c14';x.lineWidth=.08;x.beginPath();x.moveTo(a-Math.cos(z)*.15,y-Math.sin(z)*.15);x.lineTo(a+Math.cos(z)*.55,y+Math.sin(z)*.55);x.stroke();x.fillStyle='#2a2119';x.beginPath();x.arc(a,y,.1,0,7);x.fill()}},
 // gőz a zsilipkapu nyílásakor: v: 0..1 a nyitás előrehaladása
 steam(x,yF,v){if(!(v>.01&&v<.99))return;x.fillStyle='#e8eef2';for(let i=0;i<10;i++){const f=i%2?1:-1,a=f*(.6+i*.82+v*1.3),r=.35+v*(1+(i%3)*.35);x.globalAlpha=.34*(1-v)*Math.min(1,v*8);x.beginPath();x.arc(a,yF-.5-(i%4)*.75-v*1.5,r,0,7);x.fill()}x.globalAlpha=1},
 // ---- képkocka
 frame(dt){const L=W.LIFT;if(!L)return;const k=L.k(),q=L.seq,on=q&&!q.pull||k>0||L.inUp()&&Math.abs(S.x-L.face()*D.NOSE)<.05&&!L.busy();LIFTR.hd+=((on?1:0)-LIFTR.hd)*Math.min(1,(dt>0?dt:0)*(q?9:4));if(on&&LIFTR.hd>.995)LIFTR.hd=1},
 txt:'',tk:-1,tl:'',
 back(V){const L=W.LIFT,n=L.n(),x=V.x,K=V.K||10,X=V.SX(0);if(X>-17*K&&X<V.w+17*K&&V.Ys>-K&&V.Ys<V.h+K){x.save();x.translate(X,V.Ys);x.scale(K,K);LIFTR.ramps(x);x.restore()}if(!n)return;const up=(1-LIFTR.hd)*UP,dy=L.dy();if(X<-20*K||X>V.w+20*K)return;
  if(V.Ys>-(PIT+1)*K&&V.Ys<V.h+20*K){x.save();x.translate(X,V.Ys);x.scale(K,K);LIFTR.pit(x);x.save();x.beginPath();x.rect(-20,-22,40,22-H0+.02);x.rect(-D.SHAFT_W,-H0,2*D.SHAFT_W,PIT);x.clip();LIFTR.top(x,dy,up,L.mag,V.ts);x.restore();x.restore();
   if(V.day!=null&&V.day<.55&&V.lit!==false&&V.lamp)for(const f of FF)V.lamp(X+f*6*K,V.Ys-7*K,60,.6);return}
  const k=Math.round(V.ry/D.STEP_M);if(!(k>=1&&k<=n))return;const Y=V.SY(LC.depth(k));if(Y<-10*K||Y>V.h+20*K)return;
  const lg=W.I18N?I18N.lang:'hu';if(LIFTR.tk!==k||LIFTR.tl!==lg){LIFTR.tk=k;LIFTR.tl=lg;LIFTR.txt=DPT.fmt(LC.depth(k))}
  x.save();x.translate(X,Y);x.scale(K,K);LIFTR.hall(x,LIFTR.txt,L.tier(),L.gauge(k),1-LIFTR.shut());x.save();x.beginPath();x.rect(-D.HALL_W,-HT,2*D.HALL_W,HT+FL+BUF);x.rect(-D.SHAFT_W+.5,-HT-PIT,2*D.SHAFT_W-1,PIT+.1);x.clip();const yF=FL+dy-up;for(const f of FF)LIFTR.rope(x,f*(SX-SR),-HT-PIT*.75,yF-CH-.8);LIFTR.cage(x,yF,L.mag,V.ts,FL+dy);x.restore();x.restore();
  if(V.lamp)for(const a of[-6,0,6])V.lamp(X+a*K,Y-2*K,85,.9)},
 // a zsilipkapu zártsága: menetben a kapu, egyébként a felhúzott harang zárva van
 shut(){const q=W.LIFT.seq;return Math.max(q&&!q.pull?LIFT.O.g:0,cl(1.15-1.3*LIFTR.hd,0,1))},
 // a gép előtt: a zsilipkapu és a gőz
 front(V){const L=W.LIFT;if(!L||!L.n())return;const x=V.x,K=V.K||10,X=V.SX(0);if(X<-20*K||X>V.w+20*K)return;const u=LIFTR.shut(),q=L.seq,v=q&&!q.pull&&L.O.sw?1-L.O.g:0;if(!(u>.004)&&!v)return;const up=(1-LIFTR.hd)*UP,dy=L.dy(),s=V.Ys>-(PIT+1)*K&&V.Ys<V.h+20*K;let Y=V.Ys,yF=-H0+dy-up;
  if(!s){const k=Math.round(V.ry/D.STEP_M);if(!(k>=1&&k<=L.n()))return;Y=V.SY(LC.depth(k));if(Y<-10*K||Y>V.h+20*K)return;yF=FL+dy-up}
  x.save();x.translate(X,Y);x.scale(K,K);x.beginPath();if(s){x.rect(-20,-22,40,22-H0+.02);x.rect(-D.SHAFT_W,-H0,2*D.SHAFT_W,PIT)}else{x.rect(-D.HALL_W,-HT,2*D.HALL_W,HT+FL+BUF);x.rect(-D.SHAFT_W+.5,-HT-PIT,2*D.SHAFT_W-1,PIT+.1)}x.clip();x.translate(0,yF);LIFTR.gate(x,L.tier(),u);LIFTR.steam(x,0,v);x.restore()},
 // elsötétülés a menet közepén: az egész képre
 hud(V){const a=W.LIFT&&LIFT.seq?LIFT.O.a:0;if(!(a>.003))return;const x=V.x;x.save();if(x.setTransform)x.setTransform(1,0,0,1,0,0);x.globalAlpha=a;x.fillStyle='#050608';const c=x.canvas;x.fillRect(0,0,c&&c.width||V.w,c&&c.height||V.h);x.restore()}
};
W.LIFTR=LIFTR;
if(W.on){W.on('world.back',V=>{try{LIFTR.frame(V.dt);LIFTR.back(V)}catch(e){if(W.DBG)DBG.err='liftr: '+(e.message||e)}});
 W.on('world.front',V=>{try{LIFTR.front(V)}catch(e){if(W.DBG)DBG.err='liftr: '+(e.message||e)}});
 W.on('hud',V=>{try{LIFTR.hud(V)}catch(e){}})}
})(typeof window!=='undefined'?window:globalThis);
