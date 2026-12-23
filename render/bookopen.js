/* DrillBear™ – a könyv kinyitása a játékban (v7.42): csukott kötet az asztalon, átfordul a fedele, utána hajolva az első lap, és ott a rajz.
   Fekvő képen közben középről a helyére csúszik, hogy a két lap a képernyő közepére érjen. A képek nyitáskor egyszer készülnek el, a végén eldobja őket.
   A nyitott könyv rajza: render/bookdesk.js, a fedélé: render/bookcover.js, az átfordulásé: render/pageturn.js. */
(function(W){
'use strict';
const F=W.FTL,K=W.DESK2,C=W.COVER,T=W.TURN,INK=W.BOOKD.INK;
// ütemezés (mp): fedél, lap, csúszás eleje és vége, a teljes hossz
const CV0=.14,CV1=.92,LF0=.46,LF1=1.12,SL0=.1,SL1=.95,DUR=1.3;
const mk=(w,h,s)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w*s));c.height=Math.max(1,Math.ceil(h*s));const q=c.getContext('2d');q.scale(c.width/w,c.height/h);return[c,q]};
// a címlap: kettős tintakeret, középen szélrózsa és fúró – felirat nélkül
const title=(q,L)=>{const{pw,ph,k}=L,m=pw*.075,x=pw*.52,y=ph*.4,R=pw*.2;q.strokeStyle=q.fillStyle=INK;q.lineCap='round';q.globalAlpha=.8;q.lineWidth=2.4*k;q.strokeRect(m*1.3,m,pw-2.1*m,ph-2*m);q.lineWidth=.9*k;q.strokeRect(m*1.3+5*k,m+5*k,pw-2.1*m-10*k,ph-2*m-10*k);
 for(const r of[1,1.07,.52]){q.lineWidth=(r===1?1.8:.9)*k;q.beginPath();q.arc(x,y,R*r,0,7);q.stroke()}for(let i=0;i<48;i++){const a=i*Math.PI/24,s=i%4?1.02:.96;q.lineWidth=.8*k;q.beginPath();q.moveTo(x+Math.cos(a)*R*s,y+Math.sin(a)*R*s);q.lineTo(x+Math.cos(a)*R*1.07,y+Math.sin(a)*R*1.07);q.stroke()}
 for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,r=R*(i&1?.72:1.24),b=R*(i&1?.09:.13);for(const s of[-1,1]){q.beginPath();q.moveTo(x,y);q.lineTo(x+Math.cos(a+s*.785)*b*1.3,y+Math.sin(a+s*.785)*b*1.3);q.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);q.closePath();q.lineWidth=1*k;q.stroke();if(s>0)q.fill()}}
 const Y=y+R*1.75;q.lineWidth=1.6*k;q.beginPath();q.rect(x-9*k,Y,18*k,9*k);q.moveTo(x-15*k,Y+9*k);q.lineTo(x+15*k,Y+9*k);q.lineTo(x,Y+58*k);q.closePath();q.stroke();for(let i=0;i<4;i++){const w=(15-3.6*i)*k,z=Y+(12+i*11)*k;q.beginPath();q.moveTo(-w+x,z);q.lineTo(x+w*.86,z+6*k);q.stroke()}q.globalAlpha=1};
const OPEN={DUR,title,
 // SHOW: innen látszik a lap (álló kép); SND: a nyitás zörejei: [mp, hangszer, magasság, hossz, erő]
 SHOW:.55,SND:[[0,'clk',360,0,.35],[.12,'pag',0,.75,.9],[.54,'pag',0,.55,.7],[.88,'clk',300,0,.7]],
 // V: a könyv nézete, page: a jobb-bal lap rajza (átlátszó vászon, benne a könyv árnyéka)
 make(V,page){const L=V.L,{sx,y,pw,ph,c,k}=L,s=Math.min(V.dp,1.5),e=3*k,O={page,e,wood:null,front:null,in:null,a:null,b:null,n:0,W:null};let m=mk(V.w,V.h,V.dp);K.wood(m[1],V.w,V.h);O.wood=m[0];
  m=mk(pw+c,ph+2*c,s);C.front(m[1],pw+c,ph+2*c);O.front=m[0];
  m=mk(pw+c,ph+2*c,s);m[1].translate(pw+c-sx,c-y);K.board(m[1],L);m[1].setTransform(m[0].width/(pw+c),0,0,m[0].height/(ph+2*c),0,0);m[1].translate(c,c);C.inside(m[1],pw,ph);O.in=m[0];
  // a lap két oldala a köteg szélével együtt
  m=mk(pw+e,ph+e,s);m[1].translate(-sx,-y);K.pages(m[1],L);m[1].translate(sx,y);title(m[1],L);O.a=m[0];m=mk(pw+e,ph+e,s);m[1].translate(pw+e-sx,-y);K.pages(m[1],L);if(L.land)K.frame(m[1],L);O.b=m[0];O.W=[page,O.a,O.in,O.b,V.A||V.B];return O},
 // a csukott könyv alatt sorra előkészíti a takart képeket, hogy nyílás közben ne akadjon; kész: true
 warm(V,O){if(O.n>=O.W.length)return true;V.q.globalAlpha=.004;V.q.drawImage(O.W[O.n++],0,0,1,1);V.q.globalAlpha=1;return false},
 // t: a nyitás kezdete óta eltelt idő; live: a lap mozgó részeinek rajza
 draw(V,O,t,live,now,res){const q=V.q,L=V.L,w=V.w,h=V.h,{sx,y,pw,ph,c,k}=L,e=O.e,dx=L.land?-pw/2*(1-F.ss(t,SL0,SL1)):0,uc=F.ss(t,CV0,CV1),ul=F.ss(t,LF0,LF1),X=sx+dx;
  q.setTransform(V.dp,0,0,V.dp,0,0);q.drawImage(O.wood,0,0,w,h);
  if(O.n>0){q.save();q.beginPath();q.rect(X,0,w-X+1,h);q.clip();q.drawImage(O.page,dx,0,w,h);if(uc>0){q.translate(dx,0);live(V,now,res)}q.restore()}
  // a gerinc árnyéka a bal oldali deszkákon
  T.shade(q,X-c*.4,y,30*k,ph+c,-1,.7*(1-uc));
  if(uc>0&&uc<.5)T.draw(q,O.a,O.b,X,y,pw+e,ph+e,ul,.9,w/2,h/2,1,'#a58a55',1.4*k);
  T.draw(q,O.front,O.in,X,y-c,pw+c,ph+2*c,uc,0,w/2,h/2,.35,'#3a1a0b',6*k);
  if(uc>=.5)T.draw(q,O.a,O.b,X,y,pw+e,ph+e,ul,.9,w/2,h/2,1,'#a58a55',1.4*k);
  const f=F.ss(t,LF1,DUR);if(f>0){q.globalAlpha=f;q.drawImage(V.A||V.B,0,0,w,h);q.globalAlpha=1;live(V,now,res)}}
};
W.OPENBK=OPEN;
})(typeof window!=='undefined'?window:globalThis);
