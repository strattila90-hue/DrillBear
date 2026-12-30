/* A szkenner térképének rajza (js/scimap.js és a minitérkép, js/cam.js hívja): lézeres letapogatás képe (v8.27, a tulajdonos videója szerint). A felderített
   kőzetet, a járat falát és a talált helyek körvonalát apró fénypontok adják: a gép közelében rózsaszín, távolabb fehér, messze zöld; a járat belseje kék sáv,
   közepén szaggatott úttal, a fel nem derített rész szemcsés sötétkék. base() – pontfelhő, járat, jelek (vászonra sütve, csak változáskor); live() – a gép fehér
   körben, lézersugarakkal és táguló sárga körökkel (o.t: idő, 0 = áll), és a sárga vonal a telérhez (o.ore); ruler() – mélységskála. A pontok a világhoz rögzítettek (hely szerinti hash), ezért mozgás közben nem
   vibrálnak. Csak rajzol, a játékállapotot az o paraméter adja. Méretek CSS-képpontban, színek és sűrűségek: data/scimap.js (MAPDATA). */
(function(W){
'use strict';
const D=W.MAPDATA;if(!D)return;
const C=D.C,T2=6.2832,NODASH=[],FONT='600 11px "JetBrains Mono",monospace';
// ---- segédek ----
const hash=(a,b)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return(hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v};
const rad=(x,a,b,r0,r1,c0,c1)=>{const g=x.createRadialGradient(a,b,r0,a,b,r1);if(!g||!g.addColorStop)return c1;g.addColorStop(0,c0);g.addColorStop(1,c1);return g};
let msk=null,mq=null;const PL=new Float32Array(D.SITE_N*2);
// ---- jelek: egyszerű vonalrajzok, r sugárral, a színt és a vonalvastagságot a hívó állítja ----
const GL={
 art(x,r){for(let i=0;i<=26;i++){const a=i/26*T2*1.9,q=r*(.12+.88*i/26),X=Math.cos(a)*q,Y=Math.sin(a)*q;if(i)x.lineTo(X,Y);else x.moveTo(X,Y)}},
 fun(x,r){x.moveTo(-r,r*.75);x.lineTo(-r,0);x.arc(0,0,r,Math.PI,T2);x.lineTo(r,r*.75);x.closePath()},
 lake(x,r){for(let i=-1;i<2;i++){const y=(i*.6+.1)*r;x.moveTo(-r,y);x.bezierCurveTo(-r*.5,y-r*.55,-r*.2,y+r*.5,r*.1,y);x.bezierCurveTo(r*.4,y-r*.45,r*.7,y+r*.35,r,y)}},
 cry(x,r){x.moveTo(0,-r*1.15);x.lineTo(r*.6,-r*.2);x.lineTo(0,r);x.lineTo(-r*.6,-r*.2);x.closePath();x.moveTo(-r*.6,-r*.2);x.lineTo(r*.6,-r*.2)},
 ali(x,r){x.moveTo(r*1.1,r*.3);x.ellipse(0,r*.3,r*1.1,r*.36,0,0,T2);x.moveTo(-r*.55,0);x.arc(0,0,r*.55,Math.PI,T2)},
 hell(x,r){x.moveTo(0,-r*1.1);x.bezierCurveTo(r*.3,-r*.4,r*.95,-r*.1,r*.7,r*.6);x.bezierCurveTo(r*.5,r*1.1,-r*.5,r*1.1,-r*.7,r*.6);x.bezierCurveTo(-r*.85,r*.1,-r*.3,0,0,-r*1.1)},
 oil(x,r){x.moveTo(0,-r);x.bezierCurveTo(r*1.25,r*.35,r*.6,r,0,r);x.bezierCurveTo(-r*.6,r,-r*1.25,r*.35,0,-r)},
 gas(x,r){x.moveTo(r*.05,r*.3);x.arc(-r*.45,r*.3,r*.5,0,T2);x.moveTo(r*.83,r*.45);x.arc(r*.45,r*.45,r*.38,0,T2);x.moveTo(r*.57,-r*.5);x.arc(r*.15,-r*.5,r*.42,0,T2)},
 sen(x,r){x.moveTo(0,r);x.lineTo(0,-r*.1);for(let i=0;i<2;i++){const q=(i?.95:.45)*r;x.moveTo(q*Math.cos(3.83),-r*.1+q*Math.sin(3.83));x.arc(0,-r*.1,q,3.83,5.59)}},
 tun(x,r){x.moveTo(-r*.45,-r);x.lineTo(-r*.45,r);x.moveTo(r*.45,-r);x.lineTo(r*.45,r)},
 sus(x,r){x.moveTo(r*.8,0);x.arc(0,0,r*.8,0,T2)}
};
const col=t=>t==='oil'?C.OIL:t==='gas'?C.GAS:t==='sen'?C.SONDE:t==='tun'?C.TUN:D.CAVE[t]||C.TXT;
const ART={
 GL,hash,
 // egy jel vonalrajza; ok=false: szaggatott (még nincs megerősítve)
 glyph(x,t,a,b,r,ok,lw){const f=GL[t];if(!f)return;x.save();x.translate(a,b);x.strokeStyle=col(t);x.lineWidth=lw;x.lineCap=x.lineJoin='round';if(!ok&&x.setLineDash){x.lineCap='butt';x.setLineDash(D.DASH)}x.beginPath();f(x,r);x.stroke();x.restore()},
 // jelmagyarázat egy ikonja (egyszer rajzolódik, a nagy térkép nyitásakor)
 icon(c,t){const x=c&&c.getContext&&c.getContext('2d');if(!x)return;const k=c.width/24;x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,24,24);if(t==='me'){x.translate(12,10);ART.machine(x,6)}else ART.glyph(x,t,12,12,t==='gas'?8:7.5,t!=='sus',1.7)},
 // a gép: fehér fúrótest, lefelé néz; a hívó forgatja
 machine(x,r){x.fillStyle=C.ME;x.strokeStyle=C.BG;x.lineWidth=1.6;x.lineJoin='round';x.beginPath();x.rect(-r*.6,-r*1.35,r*1.2,r*1.45);x.moveTo(-r*.85,r*.15);x.lineTo(r*.85,r*.15);x.lineTo(0,r*1.6);x.closePath();x.stroke();x.fill()},
 // felderítettség cellánként (0–1): kis felbontású maszk; null, ha minden látszik
 cover(o,nx,ny,x0,d0,g){if(!o.fog)return null;if(!msk){msk=document.createElement('canvas');mq=msk.getContext&&msk.getContext('2d',{willReadFrequently:true})}if(!mq)return null;
  if(msk.width!==nx||msk.height!==ny){msk.width=nx;msk.height=ny}const q=mq,R=D.R_MACH/g,x1=x0+nx*g,d1=d0+ny*g;q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.clearRect(0,0,nx,ny);q.strokeStyle='#000';q.lineCap=q.lineJoin='round';
  for(let i=0;i<3;i++){q.globalAlpha=D.EDGE_A[i];q.lineWidth=Math.max(1,2*R*D.EDGE_R[i]);q.beginPath();for(let k=Math.max(0,o.tn.length-D.TN_MAX);k<o.tn.length;k++){const t=o.tn[k];if(ART.out(t,x0,x1,d0,d1,D.R_MACH))continue;q.moveTo((t[0]-x0)/g,(t[1]-d0)/g);q.lineTo((t[2]-x0)/g+.01,(t[3]-d0)/g)}q.stroke()}q.globalAlpha=1;
  if(o.md>0)ART.disc(q,(o.mx-x0)/g,(o.md-d0)/g,R);for(let i=0;i<o.sens.length;i++)ART.disc(q,(o.sens[i][0]-x0)/g,(o.sens[i][1]-d0)/g,o.rs/g);
  const I=q.getImageData&&q.getImageData(0,0,nx,ny);return I&&I.data||null},
 disc(q,a,b,r){q.fillStyle=rad(q,a,b,r*.8,r,'#000','rgba(0,0,0,0)');q.beginPath();q.arc(a,b,r,0,T2);q.fill()},
 out(t,x0,x1,d0,d1,p){return Math.max(t[0],t[2])<x0-p||Math.min(t[0],t[2])>x1+p||Math.max(t[1],t[3])<d0-p||Math.min(t[1],t[3])>d1+p},
 // a kőzet pontfelhője: a pontok a zajmező szintvonalain sűrűsödnek; rétegenként más a rajzolat iránya
 cloud(x,w,h,cx,cd,s,big,o){const px=big?D.CELL_PX[1]:D.CELL_PX[0],g=Math.pow(2,Math.ceil(Math.log2(px/s))),x0=cx-w/2/s,d0=cd-h/2/s,i0=Math.floor(x0/g),j0=Math.floor(d0/g),nx=Math.ceil(w/s/g)+2,ny=Math.ceil(h/s/g)+2,M=ART.cover(o,nx,ny,i0*g,j0*g,g),K=D.NOISE_PX/px*g,z=big?1.2:1,LY=o.ly;let li=0;
  x.fillStyle='#fff';for(let j=0;j<ny;j++){const J=j0+j;if(J<0)continue;const d=J*g;while(li<LY.length-1&&d>=LY[li][2])li++;const st=D.STRETCH[li%D.STRETCH.length],near=li>0&&d-LY[li][1]<g*1.5;
   for(let i=0;i<nx;i++){const m=M?M[(j*nx+i)*4+3]/255:1;if(m<.02)continue;const I=i0+i,q=hash(I,J);let e;if(near)e=.85;else{const f=noise(I*g/K+li*17.3,d/K*st)*1.5+noise(I*g/K*2.7,d/K*2.7+li*9)*.3,k=Math.abs((f*D.LINES)%1-.5)*2;e=Math.pow(k,D.SHARP)}
    if(q>=(e*.92+D.DUST)*m)continue;x.globalAlpha=(.4+.6*e)*(.5+.5*m)*D.CLOUD_A;x.fillRect(((I+hash(J,I+7))*g-x0)*s,((J+hash(J+3,I))*g-d0)*s,z,z)}}
  x.globalAlpha=1},
 // a járat két fala pontokból (fehéren: a színt a tint adja); a belseje üres, a szakaszok találkozása tiszta
 tunnel(x,w,h,cx,cd,s,big,o){const x0=cx-w/2/s,d0=cd-h/2/s,x1=x0+w/s,d1=d0+h/s,T=Math.max(D.TUN_PX[big?1:0],2.2*s),tn=o.tn,n0=Math.max(0,tn.length-D.TN_MAX),st=big?.62:.8;
  const line=lw=>{x.lineWidth=lw;x.beginPath();for(let k=n0;k<tn.length;k++){const t=tn[k];if(ART.out(t,x0,x1,d0,d1,20/s))continue;x.moveTo((t[0]-x0)*s,(t[1]-d0)*s);x.lineTo((t[2]-x0)*s+.01,(t[3]-d0)*s)}x.stroke()};
  x.strokeStyle='#000';x.lineCap=x.lineJoin='round';x.globalCompositeOperation='destination-out';line(T*2.9);x.globalCompositeOperation='source-over';x.fillStyle='#fff';
  for(let k=n0;k<tn.length;k++){const t=tn[k];if(ART.out(t,x0,x1,d0,d1,20/s))continue;const a=(t[0]-x0)*s,b=(t[1]-d0)*s,ex=(t[2]-t[0])*s,ey=(t[3]-t[1])*s,L=Math.hypot(ex,ey);if(!(L>.2))continue;const ux=ex/L,uy=ey/L;
   // csak a képre eső szakasz (egy járat több száz km is lehet)
   let u0=0,u1=L;if(Math.abs(ux)>1e-6){const p=(-9-a)/ux,q=(w+9-a)/ux;u0=Math.max(u0,Math.min(p,q));u1=Math.min(u1,Math.max(p,q))}if(Math.abs(uy)>1e-6){const p=(-9-b)/uy,q=(h+9-b)/uy;u0=Math.max(u0,Math.min(p,q));u1=Math.min(u1,Math.max(p,q))}
   for(let i=Math.ceil(u0/st);i*st<=u1;i++){const u=i*st;for(let e=-1;e<2;e+=2){const q=hash(i*2+e,k*7+3),v=hash(k+11,i*2+e),r=e*(T+(q-.3)*(v<.16?5:1.7)),z=v>.7?1.9:1.3;x.globalAlpha=.5+.5*q;x.fillRect(a+ux*u-uy*r,b+uy*u+ux*r,z,z)}}}
  // a belseje: kék sáv a pontok alatt; középen a megtett út szaggatott vonala
  x.globalAlpha=1;x.globalCompositeOperation='destination-out';line(Math.max(1,(T-1.2)*2));ART.tint(x,w,h,(o.mx-cx)*s+w/2,(Math.max(0,o.md)-cd)*s+h/2);x.globalCompositeOperation='destination-over';x.strokeStyle=C.LUMEN;line(Math.max(1,(T-1)*2));x.globalCompositeOperation='source-over';
  if(x.setLineDash){x.strokeStyle=C.PATH;x.lineCap='butt';x.setLineDash(D.DASH_PATH);line(big?1.1:.8);x.setLineDash(NODASH)}},
 // a pontok színe a géptől mért távolság szerint (a kép már kész pontjaira): rózsaszín – fehér – zöld
 tint(x,w,h,a,b){const r=Math.hypot(w,h)*D.TINT_R,g=x.createRadialGradient(a,b,0,a,b,r);if(g&&g.addColorStop)for(let i=0;i<D.TINT.length;i++)g.addColorStop(D.TINT[i][0],D.TINT[i][1]);x.globalCompositeOperation='source-atop';x.fillStyle=g||'#fff';x.fillRect(0,0,w,h)},
 // szemcsés, sötétkék háttér a kész kép alá
 ground(x,w,h){x.globalCompositeOperation='destination-over';x.fillStyle=C.GRAIN;for(let i=0,n=Math.min(D.GRAIN_N,w*h/60);i<n;i++){x.globalAlpha=.25+.6*hash(i,3);const r=.8+2.4*hash(i,4);x.fillRect(hash(i,1)*w,hash(i,2)*h,r,r)}x.globalAlpha=1;x.fillStyle=rad(x,w/2,h/2,0,Math.hypot(w,h)*.6,C.BG2,C.BG);x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over'},
 // egy hely: pontokból álló körvonal (nagyítva a valódi méretében), középen a jele; id: állandó alakhoz
 site(x,t,a,b,rx,ry,r,ok,id,big){const c=col(t),n=Math.min(D.RING_MAX,Math.round((rx+ry)*(ok?5.2:3)));x.fillStyle=rad(x,a,b,r*1.1,r*2.3,C.BG,C.BG0);x.beginPath();x.arc(a,b,r*2.3,0,T2);x.fill();x.fillStyle=c;const f=id%7;
  for(let i=0;i<n;i++){const u=hash(id,i)*T2,q=1+.1*Math.sin(u*3+f)+.07*Math.sin(u*5+f*2.3),j=(hash(i,id+5)+hash(i+9,id)-1)*2.1;x.globalAlpha=ok?.55+.45*hash(i,id):.35+.5*hash(i,id);x.fillRect(a+Math.cos(u)*(rx*q+j),b+Math.sin(u)*(ry*q+j),1.25,1.25)}x.globalAlpha=1;ART.glyph(x,t,a,b,r*.76,ok,big?1.7:1.4)},
 surface(x,w,s,cx,ys,big){if(ys<-4)return;x.fillStyle=C.BG;x.fillRect(0,0,w,Math.max(0,ys-1));const g=Math.pow(2,Math.ceil(Math.log2(1.2/s))),i0=Math.floor((cx-w/2/s)/g),n=Math.ceil(w/s/g)+2;x.fillStyle=C.GND;for(let i=0;i<n;i++){const I=i0+i;x.globalAlpha=.35+.65*hash(I,1);x.fillRect((I*g-cx)*s+w/2,ys-1.5+(hash(I,2)+hash(I,4)-1)*3,1.3,1.3)}x.globalAlpha=1;
  const a=w/2-cx*s,u=big?1.5:1;x.strokeStyle=C.GND;x.lineWidth=1.3;x.beginPath();x.moveTo(a-7*u,ys-1);x.lineTo(a-2*u,ys-17*u);x.lineTo(a+2*u,ys-17*u);x.lineTo(a+7*u,ys-1);x.moveTo(a-5*u,ys-7*u);x.lineTo(a+5*u,ys-7*u);x.moveTo(a-3.4*u,ys-12*u);x.lineTo(a+3.4*u,ys-12*u);x.stroke()},
 // o: {tn, sens, rs, mx, md, ly, O (jelek), fog}
 base(x,w,h,cx,cd,span,big,o){const s=w/span,X=m=>w/2+(m-cx)*s,Y=m=>h/2+(m-cd)*s;x.globalAlpha=1;x.clearRect(0,0,w,h);
  ART.cloud(x,w,h,cx,cd,s,big,o);ART.tunnel(x,w,h,cx,cd,s,big,o);ART.ground(x,w,h);if(o.band)ART.band(x,w,h,Y(o.band.d0),Y(o.band.d1),W.ORFD.COL[o.band.o]||C.PIN);ART.surface(x,w,s,cx,Y(0),big);if(o.ore)ART.ore(x,X,Y,s,o.ore,big);
  const r=D.OBJ_PX[big?1:0]*Math.max(.62,Math.min(1.2,Math.pow(D.SPAN_BIG/span,.4)));
  // messziről nézve az egymásra eső jelekből egy marad (a felfedezettek elöl)
  let np=0;const q=(D.CULL*r)*(D.CULL*r);for(let k=0;k<3;k++)for(const e of o.O){if(e.k==='o'||(e.k==='h'?0:e.ok?1:2)!==k||np>=D.SITE_N)continue;const a=X(e.x),b=Y(e.d);let hit=false;for(let i=0;i<np&&!hit;i++){const u=PL[i*2]-a,v=PL[i*2+1]-b;hit=u*u+v*v<q}if(hit)continue;PL[np*2]=a;PL[np*2+1]=b;np++;ART.site(x,e.t,X(e.x),Y(e.d),Math.max(r*1.85,e.a*s),Math.max(r*1.6,e.b*s),r,e.k==='h'?e.ok:true,Math.round(Math.abs(e.x)*7+e.d)&0xffff,big)}
  for(let i=0;i<o.sens.length;i++){const a=X(o.sens[i][0]),b=Y(o.sens[i][1]);ART.site(x,'sen',a,b,r*1.8,r*1.6,r,true,i+1,big);
   // a szonda hatóköre: ritka pontkör
   const R=o.rs*s,n=Math.min(D.RING_MAX,Math.round(R*.9));x.fillStyle=C.SONDE;x.globalAlpha=.5;for(let k=0;k<n;k++){const u=k/n*T2;x.fillRect(a+Math.cos(u)*R,b+Math.sin(u)*R,1.2,1.2)}x.globalAlpha=1}},
 // a keresett érc rétege: áttetsző sáv, szaggatott szélekkel
 band(x,w,h,y0,y1,c){const a=Math.max(0,y0),b=Math.min(h,y1);if(!(b>a))return;x.fillStyle=c;x.globalAlpha=.09;x.fillRect(0,a,w,b-a);x.globalAlpha=.8;x.strokeStyle=c;x.lineWidth=1.4;if(x.setLineDash)x.setLineDash(D.DASH_BAND);x.beginPath();if(y0>=0&&y0<=h){x.moveTo(0,y0);x.lineTo(w,y0)}if(y1>=0&&y1<=h){x.moveTo(0,y1);x.lineTo(w,y1)}x.stroke();if(x.setLineDash)x.setLineDash(NODASH);x.globalAlpha=1},
 // a felderített telér: lencse alakú, izzó pontfelhő az érc színében
 ore(x,X,Y,s,q,big){const c=W.ORFD.COL[q.o]||C.PIN,L=Math.max(q.s*s,big?34:16),H=Math.max(q.w*s,big?7:4),a=X(q.x+q.e*q.s/2),b=Y(q.d),n=Math.min(D.RING_MAX,Math.round(L*(big?9:7)));x.fillStyle=rad(x,a,b,0,L*.75,c,C.BG0);x.globalAlpha=.22;x.beginPath();x.ellipse(a,b,L*.7,H*2.2,0,0,T2);x.fill();x.fillStyle=c;
  for(let i=0;i<n;i++){const u=hash(i,q.n+1),v=(hash(i,q.n+2)+hash(i,q.n+3)-1)*Math.sin(Math.PI*(.06+.88*u));x.globalAlpha=.45+.55*hash(i,9);const z=hash(i,8)>.75?2:1.3;x.fillRect(a+(u-.5)*L,b+v*H*1.15,z,z)}x.globalAlpha=1},
 // sárga gombostű körökkel (a telér helye)
 pin(x,a,b,big,t){const r=big?5:3.2,p=t%1.6/1.6;x.strokeStyle=C.PIN;x.lineWidth=1.3;for(let i=0;i<2;i++){const q=(p+i*.5)%1;x.globalAlpha=t?.75*(1-q):.5;x.beginPath();x.ellipse(a,b,r*(1.4+2.4*q),r*(.6+1.1*q),0,0,T2);x.stroke()}x.globalAlpha=1;x.lineWidth=big?2:1.5;x.beginPath();x.moveTo(a,b);x.lineTo(a,b-r*3);x.stroke();x.fillStyle=C.PIN;x.beginPath();x.arc(a,b-r*3.4,r,0,T2);x.fill()},
 /* lézersugarak: nyalábok a gépből, rövid (oldalt, rózsaszín), közepes (fehér), hosszú (előre-hátra, zöld), a végükön izzó folttal.
    A nyalábok BEAM.PER másodpercenként, eltolva váltanak irányt; o.t=0 mellett állnak */
 beams(x,a,b,r,t,ang,big){const E=D.BEAM,n=big?E.N:E.N0;for(let i=0;i<n;i++){const f=t/E.PER+i/n,k=Math.floor(f),u=f-k,A=t?Math.min(1,Math.min(u,1-u)*5):.9,q=E.KIND[i%E.KIND.length],sd=hash(k,i*5+1)<.5?-1:1,bk=hash(k,i*5+2)<.35?Math.PI:0,th=ang+bk+sd*(q[0]+(q[1]-q[0])*hash(k,i*5+3)),L=r*(q[2]+(q[3]-q[2])*hash(k,i*5+4)),c=q[4];
   x.strokeStyle=x.fillStyle=c;x.lineWidth=big?1:.7;x.globalAlpha=A*.6;x.beginPath();for(let j=0;j<E.RAYS;j++){const z=th+(j/(E.RAYS-1)-.5)*E.FAN+.02*Math.sin(t*7+j),l=L*(.94+.12*hash(j,k+i));x.moveTo(a+Math.cos(z)*r*2,b+Math.sin(z)*r*2);x.lineTo(a+Math.cos(z)*l,b+Math.sin(z)*l)}x.stroke();
   for(let j=0;j<E.RAYS*2;j++){const z=th+(hash(j,k)-.5)*E.FAN*1.5,l=L*(.94+.14*hash(k,j+7)),d=(big?1.6:1)*(.6+hash(j,i));x.globalAlpha=A*.8;x.beginPath();x.arc(a+Math.cos(z)*l,b+Math.sin(z)*l,d,0,T2);x.fill()}
   const X=a+Math.cos(th)*L,Y=b+Math.sin(th)*L,g=r*1.1;x.globalAlpha=A*.35;x.beginPath();x.arc(X,Y,g*.8,0,T2);x.fill()}x.globalAlpha=1},
 // a gép: meleg fény, sugarak, táguló sárga körök, fehér kör drótkerettel; a sárga szaggatott vonal a telérhez vezet
 live(x,w,h,cx,cd,span,big,o){const s=w/span,a=w/2+(o.mx-cx)*s,b=h/2+(Math.max(0,o.md)-cd)*s,r=big?9:5,t=o.t||0;x.fillStyle=rad(x,a,b,0,r*7,C.GLOW,C.GLOW0);x.beginPath();x.arc(a,b,r*7,0,T2);x.fill();
  // az odafúrás útja ugyanazzal az izzó vonallal, mint a kőzetben (data/oreline.js); réteges ércnél is
  if(big&&o.rt){const P=o.rt,E=W.ORLD.MAP;x.lineJoin=x.lineCap='round';x.beginPath();for(let i=0;i<P.length;i+=2)x[i?'lineTo':'moveTo'](w/2+(P[i]-cx)*s,h/2+(P[i+1]-cd)*s);for(let i=0;i<E.length;i++){x.lineWidth=E[i][0];x.strokeStyle=E[i][1];x.stroke()}x.lineCap='butt';x.lineJoin='miter'}
  if(o.ore){const q=o.ore,ex=w/2+(q.x+q.e*q.s/2-cx)*s,ey=h/2+(q.d-cd)*s;x.strokeStyle=C.PIN;x.lineWidth=1.2;x.globalAlpha=.8;if(x.setLineDash)x.setLineDash(D.DASH_PIN);if(!(big&&o.rt)){x.beginPath();x.moveTo(a,b);x.lineTo(ex,ey);x.stroke()}if(x.setLineDash)x.setLineDash(NODASH);x.globalAlpha=1;if(ex>-20&&ex<w+20&&ey>-20&&ey<h+40)ART.pin(x,ex,ey,big,t)}
  if(o.md>0)ART.beams(x,a,b,r,t,o.a,big);x.strokeStyle=C.PIN;x.lineWidth=big?1.4:1;for(let i=0;i<2;i++){const p=(t/D.RING_PER+i*.5)%1;x.globalAlpha=t?.7*(1-p):.35;x.beginPath();x.arc(a,b,r*(2.2+2.6*p),0,T2);x.stroke()}
  x.globalAlpha=.8;x.fillStyle=C.DISC;x.strokeStyle='#fff';x.lineWidth=big?1.3:1;x.beginPath();x.arc(a,b,r*2.1,0,T2);x.fill();x.globalAlpha=1;x.stroke();x.globalAlpha=.32;x.lineWidth=.7;x.beginPath();for(let i=0;i<7;i++){const u=i/7*T2,v=u+T2*2/7;x.moveTo(a+Math.cos(u)*r*2.1,b+Math.sin(u)*r*2.1);x.lineTo(a+Math.cos(v)*r*2.1,b+Math.sin(v)*r*2.1)}x.stroke();x.globalAlpha=1;
  x.save();x.translate(a,b);x.rotate(o.a-Math.PI/2);ART.machine(x,r*.8);x.restore()},
 // mélységskála és rétegnevek (nagy térkép)
 ruler(x,w,h,cd,span,o){const s=w/span,Y=m=>h/2+(m-cd)*s,d0=cd-h/s/2,d1=cd+h/s/2,st=o.st;x.fillStyle=C.PANEL;x.fillRect(0,0,62,h);x.strokeStyle=C.TXT;x.lineWidth=1;x.beginPath();x.moveTo(62,0);x.lineTo(62,h);for(let m=Math.max(0,Math.ceil(d0/st*5)*st/5);m<=d1;m+=st/5){x.moveTo(62,Y(m));x.lineTo(62-(Math.abs(m/st-Math.round(m/st))<.01?9:4),Y(m))}x.stroke();
  x.fillStyle=C.TXT;x.font=FONT;x.textAlign='right';x.textBaseline='middle';for(let m=Math.max(0,Math.ceil(d0/st)*st);m<=d1;m+=st)x.fillText(o.lb(m),50,Y(m));
  x.textAlign='left';x.lineJoin='round';x.font='600 12px "IBM Plex Sans",sans-serif';for(let i=0;i<o.ly.length;i++){const t=Math.max(Y(o.ly[i][1]),0),y=t+14,z=Y(o.ly[i][2]);if(y>h-4||z-t<22)continue;const n=o.nm(o.ly[i][0]);x.lineWidth=4;x.strokeStyle=C.BG;x.strokeText(n,70,y);x.fillStyle=C.TXT;x.fillText(n,70,y)}x.textBaseline='alphabetic'},
 // méretarány (kis térkép); m: hossz méterben
 bar(x,h,s,m,t){x.fillStyle=C.TXT;x.font='600 10px "JetBrains Mono",monospace';x.textAlign='left';x.textBaseline='alphabetic';x.lineWidth=3;x.strokeStyle=C.BG;x.lineJoin='round';x.strokeText(t,8,h-12);x.fillText(t,8,h-12);x.fillRect(8,h-9,m*s,2)}
};
W.MART=ART;
})(typeof window!=='undefined'?window:globalThis);
