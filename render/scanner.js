/* DrillBear – a lézerszkenner képe (GSCAN, v7.87): térképszerű kőzet, körbejáró sugár, Gro'Mor pontfelhője, az apró gép, a pikkelydarabok. Számok: data/stealth.js, szabályok: core/game/stealth.js.
   Csak olvas a szimulációból. Egy pont képe akkor frissül, amikor a sugár elér hozzá. A fények, a sugár és a kőzet egyszer sülnek ki; képkockánként nincs foglalás. */
(function(W){
'use strict';
const D=W.STEALTH,TAU=Math.PI*2,TL=640,cl=(v,a,b)=>v<a?a:v>b?b:v;
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// a pikkely: tíz darabra tört, pajzs alakú lemez; a törésvonalak közösek
const SV=[[0,0],[20,-7],[40,0],[3,18],[22,14],[37,19],[1,36],[17,33],[39,34],[5,52],[24,50],[35,51],[20,68]],PC=[[0,1,4,3],[1,2,5,4],[3,4,7],[3,7,6],[4,5,8],[4,8,7],[6,7,10,9],[7,8,11,10],[9,10,12],[10,11,12]],MX=new Float32Array(10),MY=new Float32Array(10);
for(let n=0;n<10;n++){for(const i of PC[n]){MX[n]+=SV[i][0]/PC[n].length;MY[n]+=SV[i][1]/PC[n].length}}
let P=null,tile=null,glow=null,teal=null,beam=null,dc=null,dx=null,di=null,db=null,cv=null,x=null,w=0,h=0,K=1,Q=1,cam=0,camx=0,sw=0,spin=0,dir=1,had=0,shown=0,fly=9,fx=0,fy=0,first=true;
// a pontok: hegyes kristálylapok és perem a testen, a fej a mintaképből (data/gmhead.js)
function points(){const A=[],N=D.N,TH=W.STLC.TH,add=(i,f,o,b,e)=>A.push(i,f,o,b,e);
 for(let i=2;i<N;i++){const t=TH[i];for(const e of[-1,1])for(let j=0;j<14;j++)add(i,j/14,e*t*(.985+Math.random()*.03),1,0);
  const m=t>30?6:t>14?4:t>7?2:1;for(let r=0;r<2;r++)for(let q=0;q<m;q++)for(let j=0;j<11;j++){const u=(j+.5)/11,c=((q+u+(r?.5:0))/m*2-1);if(Math.abs(c)<=.96)add(i,r*.5+.46*(1-Math.abs(u*2-1)),Math.sin(c*1.45)*t,.85-.4*Math.abs(c),0)}
  if(t>4)for(const e of[-1,1])for(let j=0;j<9;j++)add(i,j/9,e*t*(1+.28*j/9),.9,0)}
 const H=W.GMHEAD,k=1.12,T=H.P,z=i=>T.charCodeAt(i)-48;for(let i=0;i+4<T.length;i+=5){const b=z(i+4);add(0,(z(i)*10+z(i+1)-H.CX)*k,(z(i+2)*10+z(i+3)-H.CY)*k,Math.min(1,.38+b*.08),1)}
 const n=A.length/5;P={n,i:new Uint8Array(n),f:new Float32Array(n),o:new Float32Array(n),b:new Float32Array(n),e:new Uint8Array(n),x:new Float32Array(n),y:new Float32Array(n),t:new Float32Array(n)};
 for(let k=0;k<n;k++){P.i[k]=A[k*5];P.f[k]=A[k*5+1];P.o[k]=A[k*5+2];P.b[k]=A[k*5+3];P.e[k]=A[k*5+4]}}
function radial(a,b){const c=mkc(128,128),q=c.getContext('2d'),g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,a);g.addColorStop(1,b);q.fillStyle=g;q.fillRect(0,0,128,128);return c}
// a kőzet színes, pontozott szintvonalai, mint a felderítő térképen (js/scimap.js); önmagát ismétlő lap
function rock(){const c=mkc(TL*2,TL*2),q=c.getContext('2d'),A=[];q.scale(2,2);for(let i=0;i<9;i++)A.push([1+i%4,(i*7)%5-2,Math.random()*TAU,1/(1+i*.35)]);
 for(let n=0;n<110000;n++){const a=Math.random()*TL,b=Math.random()*TL;let v=0;for(const c of A)v+=c[3]*Math.sin(TAU*(c[0]*a+c[1]*b)/TL+c[2]);v*=2.4;const g=Math.abs(v-Math.round(v)),s=n%90===0;if(g>.035&&!s)continue;q.globalAlpha=s?.3:.35+Math.random()*.4;q.fillStyle='hsl('+(285+55*Math.sin(TAU*b/TL)+25*Math.sin(TAU*a/TL)|0)+' 75% 62%)';q.fillRect(a,b,1.1,1.1)}return c}
// a sugár mögött elhalványuló cikk, fölfelé álló sugárnál
function wedge(){const c=mkc(512,512),q=c.getContext('2d'),n=48,a=.75;for(let i=0;i<n;i++){q.beginPath();q.moveTo(256,256);q.arc(256,256,256,-Math.PI/2-a*(i+1)/n,-Math.PI/2-a*i/n+.01);q.closePath();q.fillStyle='rgba(90,220,255,'+(.24*(1-i/n)).toFixed(3)+')';q.fill()}return c}
const shape=(q,n,k)=>{const p=PC[n];q.beginPath();for(let j=0;j<p.length;j++){const v=SV[p[j]];if(j)q.lineTo(v[0]*k,v[1]*k);else q.moveTo(v[0]*k,v[1]*k)}q.closePath()};
const X=a=>w/2+(a-camx)*K,Y=b=>dir>0?(b-cam)*K:h-(b-cam)*K;
const line=(a,b,c,d)=>{x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()};
// a sugár a0 → a1 szög közt frissíti a pontokat (0: hátrafelé, az óra járásával)
function scan(s,a0,a1){const sa=Math.sin(s.ga),ca=Math.cos(s.ga);let li=-1,ax=0,ay=0,ex=0,ey=0,nx=0,ny=0;
 for(let k=0;k<P.n;k++){let a,b;if(P.e[k]){a=s.gx+P.f[k]*ca+P.o[k]*sa;b=s.gy-P.f[k]*sa+P.o[k]*ca}else{const i=P.i[k];if(i!==li){li=i;ax=s.bx[i-1];ay=s.by[i-1];ex=s.bx[i]-ax;ey=s.by[i]-ay;const l=Math.sqrt(ex*ex+ey*ey)||1;nx=-ey/l;ny=ex/l}a=ax+ex*P.f[k]+nx*P.o[k];b=ay+ey*P.f[k]+ny*P.o[k]}
  let g=Math.atan2(a-s.x,s.y-b);if(g<0)g+=TAU;if(a0<a1?g>=a0&&g<a1:g>=a0||g<a1){P.x[k]=a;P.y[k]=b;P.t[k]=s.t}}}
// a pontok közvetlenül képpontként: sok ezer rajzhívás helyett egyetlen másolás
function cloud(s){const c0=s.mood===1?0x3a6aff:s.mood===2?0xffe48f:0x47b3ff,cw=dc.width,ch=dc.height;db.fill(0);
 for(let k=0;k<P.n;k++){const u=s.t-P.t[k];if(u>D.FADE_S)continue;const e=P.e[k],a=X(P.x[k])*Q|0,b=Y(P.y[k])*Q|0,z=Math.max(1,Math.round((e===2?1.7:u<.1?2:e?1.25:1.4)*Q));if(a<0||b<0||a+z>=cw||b+z>=ch)continue;
  const v=((Math.min(255,Math.max(.5,1.1-u/D.SWEEP_S*.5)*P.b[k]*255)<<24)|(e===2?0xc8f6ff:u<.1?0xffffff:c0))>>>0;for(let j=0;j<z;j++){const o=(b+j)*cw+a;for(let i=0;i<z;i++)db[o+i]=v}}
 dx.putImageData(di,0,0);x.drawImage(dc,0,0,w,h)}
// az apró gép felülről, orra a haladás irányában: két tag a csuklóval, lánctalpak, forgó fúrófej
function body(y0,y1,b){x.fillStyle='#b8602a';x.fillRect(-b-5,y0+2,5,y1-y0-4);x.fillRect(b,y0+2,5,y1-y0-4);x.fillStyle='#120a06';for(let v=y0+3+spin%6;v<y1-3;v+=6){x.fillRect(-b-5,v,5,2);x.fillRect(b,v,5,2)}x.fillStyle='#3a2616';x.strokeStyle='#ffd98f';x.lineWidth=2.6;x.beginPath();x.rect(-b,y0,2*b,y1-y0);x.fill();x.stroke()}
function machine(s,mx,my){const T=W.STLC.TR,z=K*.28,k=Math.max(Math.max(0,s.tn-T),s.tn-4)%T,b=Math.atan2(s.x-s.tx[k],s.y-s.ty[k]);x.save();x.translate(mx,my);x.scale(z,z*dir);x.rotate(-s.h);x.lineJoin='round';
 x.save();x.translate(0,-38);x.rotate(cl(s.h-b,-.45,.45));body(-34,-3,8);x.fillStyle='#ff9d52';x.fillRect(-4,-28,8,12);x.restore();
 x.fillStyle='#8fe4ff';x.fillRect(-5,-42,10,7);body(-35,-15,9);x.fillStyle='#ffc93c';x.fillRect(-7,-32,14,4);x.fillStyle='#fff6d0';x.fillRect(-8.6,-20.6,5.2,5.2);x.fillRect(3.4,-20.6,5.2,5.2);
 x.fillStyle='#f4f4ee';x.beginPath();x.moveTo(-11,-14);x.lineTo(11,-14);x.lineTo(0,4);x.closePath();x.fill();x.save();x.clip();x.strokeStyle='#55585e';x.lineWidth=2;for(let i=-1;i<4;i++){const v=-15+i*7+(spin*1.5)%7;line(-12,v-3,12,v+4)}x.restore();x.restore()}
const lit=s=>Math.floor(s.got*10/s.need);
// a soron következő darab: izzó töredék; ha nem látszik, nyíl mutat felé
function piece(s,rm){let a=X(s.sx),b=Y(s.sy);const u=rm?.5:(s.t*.9)%1,n=Math.min(9,lit(s));
 if(a<56||a>w-18||b>h-18||b<18){const A=cl(a,62,w-24),B=cl(b,24,h-24);x.save();x.translate(A,B);x.rotate(Math.atan2(b-B,a-A));x.fillStyle='#7dffe8';x.beginPath();x.moveTo(12,0);x.lineTo(-7,-8);x.lineTo(-7,8);x.closePath();x.fill();x.restore();return}
 x.drawImage(teal,a-34,b-34,68,68);x.globalAlpha=1-u;x.strokeStyle='#5ff0dc';x.lineWidth=2;x.beginPath();x.arc(a,b,10+u*20,0,TAU);x.stroke();x.globalAlpha=1;x.save();x.translate(a,b);if(!rm)x.rotate(Math.sin(s.t*1.4)*.35);x.translate(-MX[n],-MY[n]);shape(x,n,1);x.fillStyle='#2fb8a6';x.fill();x.strokeStyle='#eafffa';x.lineWidth=1.6;x.stroke();x.restore()}
const R={
 // új találkozás: vászon, irány (1 lefelé, −1 fölfelé), üres kép
 open(c,d){cv=c;x=c.getContext('2d');dir=d<0?-1:1;if(!P)points();if(!tile){tile=rock();glow=radial('rgba(255,190,100,.42)','rgba(255,150,60,0)');teal=radial('rgba(80,255,225,.6)','rgba(80,255,225,0)');beam=wedge()}P.t.fill(-99);sw=0;had=shown=-1;fly=9;first=true;w=0},
 close(){cv=x=dc=dx=di=db=null;w=0},
 size(){const a=cv.clientWidth,b=cv.clientHeight;if(!(a>0&&b>0))return false;if(a===w&&b===h&&di)return true;w=a;h=b;Q=Math.min(W.devicePixelRatio||1,2,Math.sqrt(D.PX_MAX/(w*h)));cv.width=Math.max(1,Math.round(w*Q));cv.height=Math.max(1,Math.round(h*Q));K=Math.min(w/(2*D.VIEW_W),h/D.VIEW_H);if(!dc){dc=mkc(1,1);dx=dc.getContext('2d')}dc.width=cv.width;dc.height=cv.height;di=dx.createImageData(dc.width,dc.height);db=new Uint32Array(di.data.buffer);return true},
 // képpont → helyi koordináta (a szondához)
 wx(px){return(px-w/2)/K+camx},wy(py){return(dir>0?py:h-py)/K+cam},
 barPx(){return 500/D.KM*K},
 // vissza: 1, ha a sugár most ért körbe (csippanás)
 frame(s,dt,run,rm){if(!R.size())return 0;let r=0;if(run){const a=(sw+dt/D.SWEEP_S*TAU)%TAU;scan(s,sw,a);if(a<sw)r=1;sw=a;spin+=dt*D.MODE[s.fall>0?0:s.mode].v*.35}
  const c=s.y-h/K*D.TOP,u=first?1:Math.min(1,dt*(s.fall>0?9:5));first=false;cam+=(c-cam)*u;camx+=(s.x-camx)*u;R.draw(s,rm);return r},
 draw(s,rm){x.setTransform(Q,0,0,Q,0,0);x.fillStyle='#03040f';x.fillRect(0,0,w,h);const mx=X(s.x),my=Y(s.y),t=TL*K;
  for(let a=((X(0)%t)-t)%t;a<w;a+=t)for(let b=((Y(0)%t)-t)%t;b<h;b+=t)x.drawImage(tile,a,b,t,t);
  x.drawImage(glow,mx-46*K,my-dir*6*K-46*K,92*K,92*K);
  // járat: sötét sáv barna peremmel
  const T=W.STLC.TR,i0=Math.max(0,s.tn-T);x.lineJoin='round';x.beginPath();for(let i=i0;i<s.tn;i++){const a=X(s.tx[i%T]),b=Y(s.ty[i%T]);if(i===i0)x.moveTo(a,b);else x.lineTo(a,b)}x.lineTo(mx,my);x.strokeStyle='#3a2415';x.lineWidth=9.5*K;x.stroke();x.strokeStyle='#0c0a12';x.lineWidth=7.5*K;x.stroke();
  const L=Math.hypot(w,h);x.save();x.translate(mx,my);x.scale(1,dir);x.rotate(sw);x.drawImage(beam,-L,-L,2*L,2*L);x.strokeStyle='#b8f4ff';x.lineWidth=1.5;line(0,0,0,-L);x.restore();
  cloud(s);
  const r=W.STLC.hearR(s);if(r&&!(s.fall>0)){x.setLineDash(DASH);x.strokeStyle=s.hear>0?'#ff9a5a':'#7fd8ff';x.globalAlpha=.8;x.lineWidth=2;x.beginPath();x.arc(mx,my-dir*6*K,r*K,0,TAU);x.stroke();x.setLineDash(NODASH);x.globalAlpha=1}
  const p=s.pr;if(p.on){const f=Math.min(1,p.t/D.PROBE_FLY_S),a=X(p.sx+(p.x-p.sx)*f),b=Y(p.sy+(p.y-p.sy)*f);x.fillStyle=x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.arc(a,b,4,0,TAU);x.fill();if(f===1)for(let i=0;i<3;i++){const u=rm?(i+1)/4:(p.t*.9+i/3)%1;x.globalAlpha=1-u;x.beginPath();x.arc(a,b,6+u*46,0,TAU);x.stroke()}x.globalAlpha=1}
  if(!s.won&&!(s.fall>0))piece(s,rm);machine(s,mx,my);
  // mélységskála bal oldalt
  x.fillStyle='rgba(3,4,15,.8)';x.fillRect(0,0,42,h);x.strokeStyle=x.fillStyle='#a9cbe8';x.lineWidth=1.5;line(42,0,42,h);x.font='600 12px ui-monospace,Menlo,monospace';x.textAlign='right';const top=cam+h/K;for(let d=Math.ceil(cam/20)*20;d<top;d+=20){const y=Y(d),m=d%100===0;line(m?34:38,y,42,y);if(m&&d>=0)x.fillText(LBL(d),31,y+4)}x.textAlign='left'},
 // a jobb felső pikkely; a felvett darab odarepül
 plate(c,s,dt){if(had<0)had=shown=lit(s),R.panel(c,s);const n=lit(s);if(n>had){had=n;fly=0;fx=X(s.x);fy=Y(s.y)}if(shown===had)return;fly=Math.min(1,fly+dt/.65);
  const f=fly,e=f*f*(3-2*f),i=had-1,tx=w-68+MX[i]*.925,ty=21+MY[i]*.925,k=1.6-e*.65;x.save();x.translate(fx+(tx-fx)*e,fy+(ty-fy)*e);x.rotate((1-e)*5);x.scale(k,k);x.translate(-MX[i],-MY[i]);shape(x,i,1);x.fillStyle='#7dffe8';x.fill();x.restore();if(fly>=1){shown=had;R.panel(c,s)}},
 panel(c,s){const q=c.getContext('2d');q.clearRect(0,0,168,208);q.fillStyle='rgba(3,4,15,.82)';q.strokeStyle='#8a5f2b';q.lineWidth=3;q.beginPath();if(q.roundRect)q.roundRect(2,2,164,204,14);else q.rect(2,2,164,204);q.fill();q.stroke();q.save();q.translate(48,26);const k=1.85,g=q.createLinearGradient(0,0,40*k,68*k);g.addColorStop(0,'#c8fff4');g.addColorStop(.5,'#2fb8a6');g.addColorStop(1,'#0c5a5c');
  for(let n=0;n<10;n++){shape(q,n,k);if(n<shown){q.fillStyle=g;q.fill();q.strokeStyle='#eafffa';q.lineWidth=shown>=10?1:2}else{q.strokeStyle='#4d7f86';q.lineWidth=1.6}q.stroke()}q.restore();q.fillStyle='#ffe3a6';q.font='700 32px "Zilla Slab",Georgia,serif';q.textAlign='center';q.fillText(s.got+' / '+s.need,84,192)}
};
const DASH=[9,8],NODASH=[],LB={},LBL=d=>LB[d]||(LB[d]='+'+d);
W.GSCAN=R;
})(typeof window!=='undefined'?window:globalThis);
