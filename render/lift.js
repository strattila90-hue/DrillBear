/* render/lift.js – a LIFT rajza (LIFTR): a talapzat (rakétaindító-szerű emelvény, rámpákkal), fölötte a gépet körülfogó, le-fel járó keret
   elektromágnesekkel, a kötéldobok és ellensúlyok, alatta az akna szája; a mélyben a megálló csarnoka. Méterben rajzol, csak olvas (js/lift.js).
   A talapzat a js/pad.js és a js/gfxsite.js sütött képébe is ezzel az alakkal kerül. */
(function(W){
'use strict';
const D=W.LIFTDATA,C=D.C,LC=W.LIFTC,H0=D.DECK_H,cl=(v,a,b)=>v>a?(v<b?v:b):a;
const FL=2.2,CH=6.6,CW=8,UP=6.9,SX=8.3,SR=1.6,HT=5,PIT=12;// a csarnok padlója a gép tengelye alatt; a keret magassága, fél szélessége, felhúzott állása; kötéldob helye, sugara; a csarnok teteje; az akna látható mélysége (m)
const R=(x,a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a,b,w,h)};
const LIFTR={hd:0,
 // sárga-fekete csík
 haz(x,a,b,w,h){R(x,a,b,w,h,C.HAZ);x.save();x.beginPath();x.rect(a,b,w,h);x.clip();x.fillStyle=C.HAZ_D;x.beginPath();for(let p=a-h;p<a+w;p+=.9){x.moveTo(p,b+h);x.lineTo(p+.45,b+h);x.lineTo(p+.45+h,b);x.lineTo(p+h,b)}x.fill();x.restore()},
 // a talapzat elölnézete, méterben; origó: a lift közepe a talajszinten, y lefelé
 deck(x){const w=D.DECK_W,r=w+D.RAMP,h=H0;x.fillStyle=C.CON;x.beginPath();x.moveTo(-r,.05);x.lineTo(-w,-h);x.lineTo(w,-h);x.lineTo(r,.05);x.closePath();x.fill();
  x.strokeStyle='rgba(0,0,0,.28)';x.lineWidth=.06;x.beginPath();for(let i=1;i<4;i++){const a=w+D.RAMP*i/4,y=-h*(1-i/4);x.moveTo(-a,y);x.lineTo(-a,.05);x.moveTo(a,y);x.lineTo(a,.05)}x.stroke();
  R(x,-w+.5,-h+.3,2*w-1,h-.3,C.LO);for(let a=-w+.5;a<w-.4;a+=2.42){R(x,a,-h+.3,.28,h-.3,C.DECK);R(x,a,-h+.3,.08,h-.3,C.EDGE)}
  LIFTR.haz(x,-w,-h,2*w,.3);R(x,-w,-h,2*w,.07,C.EDGE);x.strokeStyle=C.EDGE;x.lineWidth=.08;x.beginPath();x.moveTo(-r,.02);x.lineTo(-w,-h);x.moveTo(r,.02);x.lineTo(w,-h);x.stroke()},
 // a két rámpa (a sütött kép mellé, minden módban)
 ramps(x){const w=D.DECK_W,r=w+D.RAMP,h=H0;for(const f of[-1,1]){x.fillStyle=C.CON;x.beginPath();x.moveTo(f*r,.05);x.lineTo(f*w,-h);x.lineTo(f*w,.05);x.closePath();x.fill();x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=.06;x.beginPath();for(let i=1;i<3;i++){const a=f*(w+D.RAMP*i/3);x.moveTo(a,-h*(1-i/3));x.lineTo(a,.05)}x.stroke();x.strokeStyle=C.EDGE;x.lineWidth=.09;x.beginPath();x.moveTo(f*r,.02);x.lineTo(f*w,-h);x.stroke()}},
 // az akna szája a talapzat alatt
 pit(x){const w=D.SHAFT_W,g=x.createLinearGradient(0,0,0,PIT);g.addColorStop(0,'rgba(11,12,15,1)');g.addColorStop(.55,'rgba(11,12,15,.96)');g.addColorStop(1,'rgba(11,12,15,0)');x.fillStyle=g;x.fillRect(-w,.05,2*w,PIT);
  LIFTR.rails(x,.05,PIT,1)},
 // vezetősín, aknafal-gyűrűk, lámpasor; y0-tól h hosszan; s: +1 lefelé halványul, −1 felfelé
 rails(x,y0,h,s){const w=D.SHAFT_W,n=6;for(let i=0;i<n;i++){const q=s>0?i:n-1-i,a=1-q/n,y=y0+h*i/n;x.globalAlpha=a;for(const f of[-1,1]){R(x,f*w-(f>0?.55:0),y,.55,h/n+.02,C.CON);R(x,f*w-(f>0?.55:0),y,.55,.12,C.LO);R(x,f*(w-.95)-.14,y,.28,h/n+.02,C.STEEL);R(x,f*(w-.95)-.14,y,.09,h/n+.02,C.RAIL);R(x,f*(w-.62)-.09,y+h/n*.4,.18,.5,C.LAMP)}R(x,-w+1,y,2*w-2,.16,C.LO)}x.globalAlpha=1},
 // a keret: híd kötélbekötéssel, négy oszlop, három elektromágnes; yF: a keret alja, yP: a padló; m: a mágnesek ereje 0..1
 cage(x,yF,m,ts,yP){const y=yF-CH;for(const f of[-1,1]){R(x,f*CW-.22,y,.44,CH,C.STEEL);R(x,f*CW-.22,y,.13,CH,C.HI);R(x,f*2.7-.13,y+.8,.26,.75,C.STEEL)}
  R(x,-CW-.35,y,2*CW+.7,.75,C.STEEL);R(x,-CW-.35,y,2*CW+.7,.12,C.HI);R(x,-CW-.35,y+.63,2*CW+.7,.12,C.LO);for(let a=-CW;a<=CW+.01;a+=1){x.fillStyle=C.HI;x.fillRect(a-.05,y+.32,.1,.1)}
  LIFTR.haz(x,-CW-.35,yP,2*CW+.7,.32);R(x,-CW-.35,yP,2*CW+.7,.07,C.EDGE);R(x,-CW-.35,yP+.32,2*CW+.7,.4,C.STEEL);R(x,-CW-.35,yP+.64,2*CW+.7,.08,C.LO);
  for(let i=-1;i<=1;i++){const a=i*5.2,b=y+.75;R(x,a-1.15,b,2.3,.22,C.LO);for(let j=0;j<4;j++){R(x,a-1,b+.22+j*.16,2,.15,C.COIL);R(x,a-1,b+.22+j*.16,2,.05,C.COIL_HI)}R(x,a-1.2,b+.86,2.4,.18,C.HI);
   if(m>.02){const p=.6+.4*Math.sin((ts||0)/70+i*2);x.strokeStyle='rgba('+C.MAG+','+(.75*m*p).toFixed(3)+')';x.lineWidth=.1;x.beginPath();for(let j=0;j<3;j++){const h=.5+j*.45;x.moveTo(a-.9+j*.25,b+1.06);x.quadraticCurveTo(a,b+1.06+h*1.7,a+.9-j*.25,b+1.06)}x.stroke()}}},
 // felszín: kötéldobok a gerendán, kötelek, ellensúlyok, keret
 top(x,dy,up,m,ts){const bm=-15.8,yF=-H0+dy-up,roof=yF-CH,mv=dy-up;
  for(const f of[-1,1]){const a=f*SX,y=bm-SR-.35;x.strokeStyle='#23262b';x.lineWidth=.13;x.beginPath();x.moveTo(a-f*SR,y);x.lineTo(a-f*SR,roof);x.moveTo(a+f*SR,y);x.lineTo(a+f*SR,cl(-7-mv*.75,-13.6,-3.4));x.stroke();
   const cy=cl(-7-mv*.75,-13.6,-3.4);R(x,a+f*SR-.42,cy,.84,2.5,C.STEEL);R(x,a+f*SR-.42,cy,.84,.1,C.HI);R(x,a+f*SR-.42,cy+1.2,.84,.1,C.LO);
   R(x,a-.5,bm-SR-.4,1,SR+.4,C.STEEL);R(x,a-.5,bm-SR-.4,.16,SR+.4,C.HI);x.save();x.translate(a,y);x.rotate(f*mv/SR);x.strokeStyle=C.LO;x.lineWidth=.42;x.beginPath();x.arc(0,0,SR-.15,0,7);x.stroke();x.strokeStyle=C.HI;x.lineWidth=.13;x.beginPath();x.arc(0,0,SR-.02,0,7);x.stroke();x.beginPath();for(let i=0;i<6;i++){const q=i*Math.PI/3;x.moveTo(0,0);x.lineTo(Math.cos(q)*(SR-.3),Math.sin(q)*(SR-.3))}x.stroke();x.fillStyle=C.HAZ;x.beginPath();x.arc(0,0,.32,0,7);x.fill();x.restore()}
  LIFTR.cage(x,yF,m,ts,-H0+dy)},
 // a mélybeli csarnok; origó: a megálló közepe, a gép tengelyének magasságában
 hall(x,txt){const w=D.HALL_W;const g=x.createLinearGradient(0,-HT-PIT,0,-HT);g.addColorStop(0,'rgba(11,12,15,0)');g.addColorStop(.5,'rgba(11,12,15,.96)');g.addColorStop(1,'rgba(11,12,15,1)');x.fillStyle=g;x.fillRect(-D.SHAFT_W,-HT-PIT,2*D.SHAFT_W,PIT+.1);LIFTR.rails(x,-HT-PIT,PIT,-1);
  R(x,-w-.6,-HT-.6,2*w+1.2,HT+FL+1.4,C.CON);R(x,-w,-HT,2*w+.6,HT+FL,'#23272c');R(x,-D.SHAFT_W+.55,-HT-.65,2*D.SHAFT_W-1.1,.7,C.PIT);
  R(x,w,-HT-.1,.6,HT-FL+.1,C.CON);R(x,w,-FL-.22,.6,.22,C.HAZ);
  for(let a=-w+.3;a<w-1;a+=2.3){R(x,a,-HT+.5,2.1,HT+FL-1.1,'#2b3036');R(x,a,-HT+.5,2.1,.07,'#4a525b');R(x,a,-HT+.5,.07,HT+FL-1.1,'#3b424a')}
  LIFTR.haz(x,-w,FL,2*w+.6,.3);R(x,-w,FL,2*w+.6,.06,C.EDGE);R(x,-w,FL+.3,2*w+.6,.5,C.LO);
  for(const a of[-6.6,-2.2,2.2,6.6]){R(x,a-.6,-HT+.62,1.2,.16,C.LAMP)}
  if(txt){R(x,-2.4,-HT+1.75,4.8,1.15,'#14171b');x.strokeStyle='#c9973f';x.lineWidth=.07;x.strokeRect(-2.4,-HT+1.75,4.8,1.15);x.fillStyle='#f7ecd2';x.font='bold .78px "Zilla Slab",Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.save();x.translate(0,-HT+2.35);const q=x.measureText(txt),wd=q&&q.width||1;if(wd>4.4)x.scale(4.4/wd,1);x.fillText(txt,0,0);x.restore();x.textAlign='left';x.textBaseline='alphabetic'}},
 // ---- képkocka
 frame(dt){const L=W.LIFT;if(!L)return;const k=L.k(),q=L.seq,on=q&&!q.pull||k>0||L.inUp()&&Math.abs(S.x-L.face()*D.NOSE)<.05&&!L.busy();LIFTR.hd+=((on?1:0)-LIFTR.hd)*Math.min(1,(dt>0?dt:0)*(q?9:4));if(on&&LIFTR.hd>.995)LIFTR.hd=1},
 txt:'',tk:-1,tl:'',
 back(V){const L=W.LIFT,n=L.n(),x=V.x,K=V.K||10,X=V.SX(0);if(X>-17*K&&X<V.w+17*K&&V.Ys>-K&&V.Ys<V.h+K){x.save();x.translate(X,V.Ys);x.scale(K,K);LIFTR.ramps(x);x.restore()}if(!n)return;const up=(1-LIFTR.hd)*UP,dy=L.dy();if(X<-20*K||X>V.w+20*K)return;
  if(V.Ys>-(PIT+1)*K&&V.Ys<V.h+20*K){x.save();x.translate(X,V.Ys);x.scale(K,K);LIFTR.pit(x);x.save();x.beginPath();x.rect(-20,-22,40,22-H0+.02);x.rect(-D.SHAFT_W,-H0,2*D.SHAFT_W,PIT);x.clip();LIFTR.top(x,dy,up,L.mag,V.ts);x.restore();x.restore();
   if(V.day!=null&&V.day<.55&&V.lit!==false&&V.lamp)for(const f of[-1,1])V.lamp(X+f*6*K,V.Ys-7*K,60,.6);return}
  const k=Math.round(V.ry/D.STEP_M);if(!(k>=1&&k<=n))return;const Y=V.SY(LC.depth(k));if(Y<-10*K||Y>V.h+20*K)return;
  const lg=W.I18N?I18N.lang:'hu';if(LIFTR.tk!==k||LIFTR.tl!==lg){LIFTR.tk=k;LIFTR.tl=lg;LIFTR.txt=DPT.fmt(LC.depth(k))}
  x.save();x.translate(X,Y);x.scale(K,K);LIFTR.hall(x,LIFTR.txt);x.save();x.beginPath();x.rect(-D.HALL_W,-HT,2*D.HALL_W,HT+FL+.8);x.rect(-D.SHAFT_W+.5,-HT-PIT,2*D.SHAFT_W-1,PIT+.1);x.clip();const yF=FL+dy-up;x.strokeStyle='#23262b';x.lineWidth=.13;x.beginPath();for(const f of[-1,1]){x.moveTo(f*(SX-SR),-HT-PIT*.75);x.lineTo(f*(SX-SR),yF-CH)}x.stroke();LIFTR.cage(x,yF,L.mag,V.ts,FL+dy);x.restore();x.restore();
  if(V.lamp)for(const a of[-6,0,6])V.lamp(X+a*K,Y-2*K,85,.9)},
 // elsötétülés a menet közepén: az egész képre
 hud(V){const a=W.LIFT&&LIFT.seq?LIFT.O.a:0;if(!(a>.003))return;const x=V.x;x.save();if(x.setTransform)x.setTransform(1,0,0,1,0,0);x.globalAlpha=a;x.fillStyle='#050608';const c=x.canvas;x.fillRect(0,0,c&&c.width||V.w,c&&c.height||V.h);x.restore()}
};
W.LIFTR=LIFTR;
if(W.on){W.on('world.back',V=>{try{LIFTR.frame(V.dt);LIFTR.back(V)}catch(e){if(W.DBG)DBG.err='liftr: '+(e.message||e)}});
 W.on('hud',V=>{try{LIFTR.hud(V)}catch(e){}})}
})(typeof window!=='undefined'?window:globalThis);
