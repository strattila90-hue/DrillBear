/* A felderítő térkép rajza (js/scimap.js és a minitérkép, js/cam.js hívja): lézeres letapogatás képe. A felderített kőzetet, a járat falát és a
   talált helyek körvonalát apró fénypontok adják, a fel nem derített rész fekete. base() – pontfelhő, járat, jelek (vászonra sütve, csak változáskor);
   live() – a gép jele; ruler() – mélységskála. Nincs állandó mozgás. A pontok a világhoz rögzítettek (hely szerinti hash), ezért mozgás közben nem
   vibrálnak. Csak rajzol, a játékállapotot az o paraméter adja. Méretek CSS-képpontban, színek és sűrűségek: data/scimap.js (MAPDATA). */
(function(W){
'use strict';
const D=W.MAPDATA;if(!D)return;
const C=D.C,T2=6.2832,FONT='600 11px "JetBrains Mono",monospace';
// ---- segédek ----
const hash=(a,b)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return(hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v};
const rad=(x,a,b,r0,r1,c0,c1)=>{const g=x.createRadialGradient(a,b,r0,a,b,r1);if(!g||!g.addColorStop)return c1;g.addColorStop(0,c0);g.addColorStop(1,c1);return g};
// a pontok színe a képen fentről lefelé: kék – lila – narancs (előre kiszámolt sáv)
const RAMP=[];for(let i=0;i<D.RAMP_N;i++){const u=i/(D.RAMP_N-1)*(D.RAMP.length-1),k=Math.min(D.RAMP.length-2,Math.floor(u)),f=u-k,a=D.RAMP[k],b=D.RAMP[k+1];RAMP.push('rgb('+Math.round(a[0]+(b[0]-a[0])*f)+','+Math.round(a[1]+(b[1]-a[1])*f)+','+Math.round(a[2]+(b[2]-a[2])*f)+')')}
const ramp=u=>RAMP[Math.max(0,Math.min(RAMP.length-1,Math.floor(u*RAMP.length)))];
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
  for(let j=0;j<ny;j++){const J=j0+j;if(J<0)continue;const d=J*g;while(li<LY.length-1&&d>=LY[li][2])li++;const st=D.STRETCH[li%D.STRETCH.length],near=li>0&&d-LY[li][1]<g*1.5;x.fillStyle=ramp((d-d0)*s/h);
   for(let i=0;i<nx;i++){const m=M?M[(j*nx+i)*4+3]/255:1;if(m<.02)continue;const I=i0+i,q=hash(I,J);let e;if(near)e=.85;else{const f=noise(I*g/K+li*17.3,d/K*st)*1.5+noise(I*g/K*2.7,d/K*2.7+li*9)*.3,k=Math.abs((f*D.LINES)%1-.5)*2;e=Math.pow(k,D.SHARP)}
    if(q>=(e*.92+D.DUST)*m)continue;x.globalAlpha=(.4+.6*e)*(.5+.5*m);x.fillRect(((I+hash(J,I+7))*g-x0)*s,((J+hash(J+3,I))*g-d0)*s,z,z)}}
  x.globalAlpha=1},
 // a járat két fala pontokból; a belseje sötét, a szakaszok találkozása tiszta
 tunnel(x,w,h,cx,cd,s,big,o){const x0=cx-w/2/s,d0=cd-h/2/s,x1=x0+w/s,d1=d0+h/s,T=Math.max(big?4.6:3.4,2.2*s),tn=o.tn,n0=Math.max(0,tn.length-D.TN_MAX),st=big?.62:.8;
  const line=lw=>{x.lineWidth=lw;x.beginPath();for(let k=n0;k<tn.length;k++){const t=tn[k];if(ART.out(t,x0,x1,d0,d1,20/s))continue;x.moveTo((t[0]-x0)*s,(t[1]-d0)*s);x.lineTo((t[2]-x0)*s+.01,(t[3]-d0)*s)}x.stroke()};
  x.strokeStyle=C.BG;x.lineCap=x.lineJoin='round';line(T*2.9);
  for(let k=n0;k<tn.length;k++){const t=tn[k];if(ART.out(t,x0,x1,d0,d1,20/s))continue;const a=(t[0]-x0)*s,b=(t[1]-d0)*s,ex=(t[2]-t[0])*s,ey=(t[3]-t[1])*s,L=Math.hypot(ex,ey);if(!(L>.2))continue;const ux=ex/L,uy=ey/L;
   // csak a képre eső szakasz (egy járat több száz km is lehet)
   let u0=0,u1=L;if(Math.abs(ux)>1e-6){const p=(-9-a)/ux,q=(w+9-a)/ux;u0=Math.max(u0,Math.min(p,q));u1=Math.min(u1,Math.max(p,q))}if(Math.abs(uy)>1e-6){const p=(-9-b)/uy,q=(h+9-b)/uy;u0=Math.max(u0,Math.min(p,q));u1=Math.min(u1,Math.max(p,q))}
   for(let i=Math.ceil(u0/st);i*st<=u1;i++){const u=i*st;for(let e=-1;e<2;e+=2){const q=hash(i*2+e,k*7+3),v=hash(k+11,i*2+e),r=e*(T+(q-.3)*(v<.16?5:1.7)),z=v>.7?1.6:1.1;x.fillStyle=v>.5?C.TUN:C.TUN2;x.globalAlpha=.4+.6*q;x.fillRect(a+ux*u-uy*r,b+uy*u+ux*r,z,z)}}}
  x.globalAlpha=1;x.strokeStyle=C.BG;line(Math.max(1,(T-.9)*2))},
 // egy hely: pontokból álló körvonal (nagyítva a valódi méretében), középen a jele; id: állandó alakhoz
 site(x,t,a,b,rx,ry,r,ok,id,big){const c=col(t),n=Math.min(D.RING_MAX,Math.round((rx+ry)*(ok?5.2:3)));x.fillStyle=rad(x,a,b,r*1.1,r*2.3,C.BG,C.BG0);x.beginPath();x.arc(a,b,r*2.3,0,T2);x.fill();x.fillStyle=c;const f=id%7;
  for(let i=0;i<n;i++){const u=hash(id,i)*T2,q=1+.1*Math.sin(u*3+f)+.07*Math.sin(u*5+f*2.3),j=(hash(i,id+5)+hash(i+9,id)-1)*2.1;x.globalAlpha=ok?.55+.45*hash(i,id):.35+.5*hash(i,id);x.fillRect(a+Math.cos(u)*(rx*q+j),b+Math.sin(u)*(ry*q+j),1.25,1.25)}x.globalAlpha=1;ART.glyph(x,t,a,b,r*.76,ok,big?1.7:1.4)},
 surface(x,w,s,cx,ys,big){if(ys<-4)return;x.fillStyle=C.BG;x.fillRect(0,0,w,Math.max(0,ys-1));const g=Math.pow(2,Math.ceil(Math.log2(1.2/s))),i0=Math.floor((cx-w/2/s)/g),n=Math.ceil(w/s/g)+2;x.fillStyle=C.GND;for(let i=0;i<n;i++){const I=i0+i;x.globalAlpha=.35+.65*hash(I,1);x.fillRect((I*g-cx)*s+w/2,ys-1.5+(hash(I,2)+hash(I,4)-1)*3,1.3,1.3)}x.globalAlpha=1;
  const a=w/2-cx*s,u=big?1.5:1;x.strokeStyle=C.GND;x.lineWidth=1.3;x.beginPath();x.moveTo(a-7*u,ys-1);x.lineTo(a-2*u,ys-17*u);x.lineTo(a+2*u,ys-17*u);x.lineTo(a+7*u,ys-1);x.moveTo(a-5*u,ys-7*u);x.lineTo(a+5*u,ys-7*u);x.moveTo(a-3.4*u,ys-12*u);x.lineTo(a+3.4*u,ys-12*u);x.stroke()},
 // o: {tn, sens, rs, mx, md, ly, O (jelek), fog}
 base(x,w,h,cx,cd,span,big,o){const s=w/span,X=m=>w/2+(m-cx)*s,Y=m=>h/2+(m-cd)*s;x.globalAlpha=1;x.fillStyle=C.BG;x.fillRect(0,0,w,h);
  ART.cloud(x,w,h,cx,cd,s,big,o);ART.surface(x,w,s,cx,Y(0),big);ART.tunnel(x,w,h,cx,cd,s,big,o);
  const r=D.OBJ_PX[big?1:0]*Math.max(.62,Math.min(1.2,Math.pow(D.SPAN_BIG/span,.4)));
  // messziről nézve az egymásra eső jelekből egy marad (a felfedezettek elöl)
  let np=0;const q=(D.CULL*r)*(D.CULL*r);for(let k=0;k<3;k++)for(const e of o.O){if((e.k==='h'?0:e.ok?1:2)!==k||np>=D.SITE_N)continue;const a=X(e.x),b=Y(e.d);let hit=false;for(let i=0;i<np&&!hit;i++){const u=PL[i*2]-a,v=PL[i*2+1]-b;hit=u*u+v*v<q}if(hit)continue;PL[np*2]=a;PL[np*2+1]=b;np++;ART.site(x,e.t,X(e.x),Y(e.d),Math.max(r*1.85,e.a*s),Math.max(r*1.6,e.b*s),r,e.k==='h'?e.ok:true,Math.round(Math.abs(e.x)*7+e.d)&0xffff,big)}
  for(let i=0;i<o.sens.length;i++){const a=X(o.sens[i][0]),b=Y(o.sens[i][1]);ART.site(x,'sen',a,b,r*1.8,r*1.6,r,true,i+1,big);
   // a szonda hatóköre: ritka pontkör
   const R=o.rs*s,n=Math.min(D.RING_MAX,Math.round(R*.9));x.fillStyle=C.SONDE;x.globalAlpha=.5;for(let k=0;k<n;k++){const u=k/n*T2;x.fillRect(a+Math.cos(u)*R,b+Math.sin(u)*R,1.2,1.2)}x.globalAlpha=1}},
 // a gép jele, meleg fénnyel, a haladás irányába
 live(x,w,h,cx,cd,span,big,o){const s=w/span,a=w/2+(o.mx-cx)*s,b=h/2+(Math.max(0,o.md)-cd)*s,r=big?9:6.5;x.fillStyle=rad(x,a,b,0,r*4.6,C.GLOW,C.GLOW0);x.beginPath();x.arc(a,b,r*4.6,0,T2);x.fill();x.save();x.translate(a,b);x.rotate(o.a-Math.PI/2);ART.machine(x,r);x.restore()},
 // mélységskála és rétegnevek (nagy térkép)
 ruler(x,w,h,cd,span,o){const s=w/span,Y=m=>h/2+(m-cd)*s,d0=cd-h/s/2,d1=cd+h/s/2,st=o.st;x.fillStyle=C.PANEL;x.fillRect(0,0,46,h);x.strokeStyle=C.TXT;x.lineWidth=1;x.beginPath();x.moveTo(46,0);x.lineTo(46,h);for(let m=Math.max(0,Math.ceil(d0/st*5)*st/5);m<=d1;m+=st/5){x.moveTo(46,Y(m));x.lineTo(46-(Math.abs(m/st-Math.round(m/st))<.01?9:4),Y(m))}x.stroke();
  x.fillStyle=C.TXT;x.font=FONT;x.textAlign='right';x.textBaseline='middle';for(let m=Math.max(0,Math.ceil(d0/st)*st);m<=d1;m+=st)x.fillText(o.lb(m),34,Y(m));
  x.textAlign='left';x.lineJoin='round';x.font='600 12px "IBM Plex Sans",sans-serif';for(let i=0;i<o.ly.length;i++){const t=Math.max(Y(o.ly[i][1]),0),y=t+14,z=Y(o.ly[i][2]);if(y>h-4||z-t<22)continue;const n=o.nm(o.ly[i][0]);x.lineWidth=4;x.strokeStyle=C.BG;x.strokeText(n,54,y);x.fillStyle=C.TXT;x.fillText(n,54,y)}x.textBaseline='alphabetic'},
 // méretarány (kis térkép); m: hossz méterben
 bar(x,h,s,m,t){x.fillStyle=C.TXT;x.font='600 10px "JetBrains Mono",monospace';x.textAlign='left';x.textBaseline='alphabetic';x.lineWidth=3;x.strokeStyle=C.BG;x.lineJoin='round';x.strokeText(t,8,h-12);x.fillText(t,8,h-12);x.fillRect(8,h-9,m*s,2)}
};
W.MART=ART;
})(typeof window!=='undefined'?window:globalThis);
