/* DrillBear – v7.38: a kezelőpanel lapjának rajza: szálcsiszolt, kopott acél, benne süllyesztett, sárgaréz peremű rekeszek,
   névtáblák, csavarok, karcok, olajfoltok, por. Csak rajzol: a méréseket a js/dashplate.js adja, az adatokat a data/dashplate.js.
   Nem hívódik képkockánként. */
(function(W){
'use strict';
const D=()=>W.DASHDATA,TAU=Math.PI*2,T={};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
// determinisztikus véletlen: ugyanaz a méret mindig ugyanazt a lapot adja
function rng(s){let a=(s>>>0)||1;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// ismétlődő zajmező n×n képpontra, cx×cy cellával (0..1)
function field(n,cx,cy,r){const g=new Float32Array(cx*cy);for(let i=0;i<g.length;i++)g[i]=r();const o=new Float32Array(n*n);
 for(let y=0;y<n;y++){const v=y/n*cy,y0=v|0,fy=v-y0,sy=fy*fy*(3-2*fy),a=y0%cy*cx,b=(y0+1)%cy*cx;
  for(let x=0;x<n;x++){const u=x/n*cx,x0=u|0,fx=u-x0,sx=fx*fx*(3-2*fx),p=x0%cx,q=(x0+1)%cx;
   o[y*n+x]=(g[a+p]*(1-sx)+g[a+q]*sx)*(1-sy)+(g[b+p]*(1-sx)+g[b+q]*sx)*sy}}return o}
// átlátszó csempe: a képpontfüggvény [világosság 0..255, átlátszóság 0..1] értéket ír
function tile(fn){const n=D().TILE,c=mk(n,n),x=c.getContext('2d'),im=x.createImageData(n,n),d=im.data,o=[0,0,0,0];
 for(let y=0,k=0;y<n;y++)for(let i=0;i<n;i++,k+=4){fn(y*n+i,o);d[k]=o[0];d[k+1]=o[1];d[k+2]=o[2];d[k+3]=o[3]*255}x.putImageData(im,0,0);return c}
function tiles(){if(T.brush)return T;const n=D().TILE,r=rng(D().SEED);
 const st=field(n,6,n,r),st2=field(n,18,n>>1,r),gr=field(n,n,n,r),m1=field(n,4,4,r),m2=field(n,11,11,r),m3=field(n,34,34,r);
 // szálcsiszolás: vízszintes, vékony csíkok
 T.brush=tile((i,o)=>{const v=(st[i]-.5)*.6+(st2[i]-.5)*.35+(gr[i]-.5)*.28;o[0]=o[1]=o[2]=v>0?255:0;o[3]=Math.min(.34,Math.abs(v)*.52)});
 // kosz: barna, foltos réteg
 T.grime=tile((i,o)=>{const v=m1[i]*.5+m2[i]*.32+m3[i]*.18;o[0]=26;o[1]=17;o[2]=8;o[3]=Math.max(0,Math.min(.62,(v-.47)*2.3))});
 // szemcse: por és apró pont
 T.grain=tile((i,o)=>{const v=gr[i];const b=v>.5;o[0]=b?236:0;o[1]=b?214:0;o[2]=b?176:0;o[3]=Math.abs(v-.5)*.26+(v>.985?.3:0)});
 // öntött sárgaréz gombfelület (nem átlátszó)
 T.brass=tile((i,o)=>{const p=m1[i]*.45+m2[i]*.35+m3[i]*.2,s=(st[i]-.5)*26+(gr[i]-.5)*24,k=(p-.5)*92;o[0]=186+k*.9+s;o[1]=139+k*.95+s;o[2]=69+k*.8+s*.8;
  const g=Math.max(0,p-.58)*3.1;o[0]-=g*86;o[1]-=g*58;o[2]-=g*16;o[3]=1});
 // lemezacél (nem átlátszó): billenőkapcsolók, szonda gomb
 T.steel=tile((i,o)=>{const p=m1[i]*.45+m2[i]*.35+m3[i]*.2,s=(st[i]-.5)*22+(gr[i]-.5)*20,k=(p-.5)*60;const v=86+k+s;o[0]=v+4;o[1]=v-3;o[2]=v-14;
  const g=Math.max(0,p-.6)*3;o[0]+=g*30;o[1]-=g*8;o[2]-=g*28;o[3]=1});
 return T}
function rr(x,X,Y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
function lin(x,x0,y0,x1,y1,c){const g=x.createLinearGradient(x0,y0,x1,y1);for(let i=0;i<c.length;i++)g.addColorStop(i/(c.length-1),c[i]);return g}
function cover(x,c,X,Y,w,h,a,op){x.save();x.globalAlpha=a;if(op)x.globalCompositeOperation=op;x.fillStyle=x.createPattern(c,'repeat');x.fillRect(X,Y,w,h);x.restore()}
// süllyesztett csavar, elfordult horonnyal és alatta rozsdás lecsorgással
function screw(x,X,Y,r,R){const d=D();if(R()<.55){const l=r*(3+R()*4);x.fillStyle=lin(x,0,Y,0,Y+l,['rgba(96,48,14,.5)','rgba(96,48,14,0)']);x.fillRect(X-r*.55,Y,r*1.1,l)}
 x.fillStyle='rgba(0,0,0,.62)';x.beginPath();x.arc(X,Y+.7,r+1.5,0,TAU);x.fill();x.strokeStyle='rgba(255,236,200,.16)';x.lineWidth=.8;x.beginPath();x.arc(X,Y+.7,r+1.7,.15,Math.PI-.15);x.stroke();
 const g=x.createRadialGradient(X-r*.4,Y-r*.5,0,X,Y,r*1.15);g.addColorStop(0,d.SCREW_C[0]);g.addColorStop(.45,d.SCREW_C[1]);g.addColorStop(1,d.SCREW_C[2]);x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill();
 const a=R()*Math.PI,c=Math.cos(a)*r*.8,s=Math.sin(a)*r*.8;x.lineCap='round';x.strokeStyle='rgba(255,240,205,.5)';x.lineWidth=1;x.beginPath();x.moveTo(X-c,Y-s+.7);x.lineTo(X+c,Y+s+.7);x.stroke();x.strokeStyle='#170e05';x.lineWidth=1.15;x.beginPath();x.moveTo(X-c,Y-s);x.lineTo(X+c,Y+s);x.stroke()}
function scratch(x,X,Y,l,a,b,R){const c=Math.cos(a)*l,s=Math.sin(a)*l,k=(R()-.5)*l*.12;for(let i=0;i<2;i++){x.strokeStyle=i?D().STEEL+b+')':'rgba(0,0,0,'+b*.9+')';x.lineWidth=i?.55:.7;const o=i?0:.8;x.beginPath();x.moveTo(X,Y+o);x.quadraticCurveTo(X+c/2-s/l*k,Y+s/2+c/l*k+o,X+c,Y+s+o);x.stroke()}}
// szabálytalan folt útvonala
function blob(x,X,Y,rx,ry,R){const n=9;let px,py;x.beginPath();const P=[];for(let i=0;i<n;i++){const a=i/n*TAU,k=.7+R()*.55;P.push([X+Math.cos(a)*rx*k,Y+Math.sin(a)*ry*k])}
 for(let i=0;i<=n;i++){const p=P[i%n],q=P[(i+1)%n],mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;if(!i)x.moveTo(mx,my);else x.quadraticCurveTo(p[0],p[1],mx,my);px=mx;py=my}x.closePath()}
function oil(x,X,Y,r,R){x.save();blob(x,X,Y,r,r*.62,R);x.fillStyle='rgba(10,6,2,.34)';x.fill();blob(x,X+r*.1,Y+r*.05,r*.62,r*.4,R);x.fillStyle='rgba(6,4,2,.38)';x.fill();
 x.strokeStyle='rgba(255,226,170,.1)';x.lineWidth=1;x.beginPath();x.ellipse(X-r*.15,Y-r*.14,r*.42,r*.2,-.3,Math.PI*1.05,Math.PI*1.8);x.stroke();x.restore()}
// süllyesztett rekesz: a lap pereme, sárgaréz szegély, árnyékos mélyedés, alul összegyűlt por
function well(x,b,R){const d=D(),X=b.x,Y=b.y,w=b.w,h=b.h,r=d.WELL_R,q=d.RIM;
 x.save();x.shadowColor='rgba(0,0,0,.75)';x.shadowBlur=7*(x._k||1);x.shadowOffsetY=2.5*(x._k||1);x.fillStyle=lin(x,X,Y,X+w*.35,Y+h,d.RIM_C);rr(x,X,Y,w,h,r);x.fill();x.restore();
 x.save();rr(x,X,Y,w,h,r);x.clip();cover(x,T.brush,X,Y,w,h,.9);cover(x,T.grime,X,Y,w,h,.75);x.restore();
 x.strokeStyle='rgba(255,244,214,.7)';x.lineWidth=.9;rr(x,X+.6,Y+.6,w-1.2,h-1.2,r-.6);x.save();x.beginPath();x.rect(X,Y,w,h*.5);x.clip();rr(x,X+.6,Y+.6,w-1.2,h-1.2,r-.6);x.stroke();x.restore();
 // lepattogzott, kifényesedett helyek a peremen
 for(let i=0;i<d.CHIPS;i++){const s=R()*4|0,u=R(),l=2+R()*7,H=s<2;const cx=H?X+r+u*(w-2*r):s===2?X+q/2:X+w-q/2,cy=H?(s?Y+h-q/2:Y+q/2):Y+r+u*(h-2*r);x.fillStyle=R()<.5?'rgba(255,240,200,.55)':'rgba(24,14,5,.6)';x.beginPath();x.ellipse(cx,cy,H?l/2:q*.42,H?q*.42:l/2,0,0,TAU);x.fill()}
 // a mélyedés
 const iX=X+q,iY=Y+q,iw=w-2*q,ih=h-2*q,ir=r-q*.6;x.save();rr(x,iX,iY,iw,ih,ir);x.clip();x.fillStyle=lin(x,0,iY,0,iY+ih,d.WELL);x.fillRect(iX,iY,iw,ih);cover(x,T.brush,iX,iY,iw,ih,.5);cover(x,T.grime,iX,iY,iw,ih,.8);cover(x,T.grain,iX,iY,iw,ih,.55);
 x.fillStyle=lin(x,0,iY,0,iY+d.WELL_SH,['rgba(0,0,0,.88)','rgba(0,0,0,.35)','rgba(0,0,0,0)']);x.fillRect(iX,iY,iw,d.WELL_SH);
 x.fillStyle=lin(x,iX,0,iX+7,0,['rgba(0,0,0,.62)','rgba(0,0,0,0)']);x.fillRect(iX,iY,7,ih);x.fillStyle=lin(x,iX+iw,0,iX+iw-5,0,['rgba(0,0,0,.4)','rgba(0,0,0,0)']);x.fillRect(iX+iw-5,iY,5,ih);
 // por az alsó sarkokban
 x.fillStyle=lin(x,0,iY+ih,0,iY+ih-9,[d.DUST+'.3)',d.DUST+'.08)',d.DUST+'0)']);x.fillRect(iX,iY+ih-9,iw,9);
 for(let s=0;s<2;s++){const g=x.createRadialGradient(s?iX+iw:iX,iY+ih,0,s?iX+iw:iX,iY+ih,20);g.addColorStop(0,d.DUST+'.34)');g.addColorStop(1,d.DUST+'0)');x.fillStyle=g;x.fillRect(iX,iY+ih-20,iw,20)}
 x.restore();x.strokeStyle='rgba(255,226,170,.22)';x.lineWidth=.9;x.save();x.beginPath();x.rect(X,Y+h*.55,w,h*.45);x.clip();rr(x,iX+.4,iY+.4,iw-.8,ih-.8,ir);x.stroke();x.restore();
 x.strokeStyle='rgba(0,0,0,.75)';x.lineWidth=.8;rr(x,X-.2,Y-.2,w+.4,h+.4,r);x.stroke()}
// vésett névtábla a rekesz peremén
function tag(x,b,R){const d=D(),h=d.TAG_H,X=b.x-d.TAG_PX,Y=b.y+(b.h-h)/2,w=b.w+d.TAG_PX*2;x.save();x.shadowColor='rgba(0,0,0,.8)';x.shadowBlur=3*(x._k||1);x.shadowOffsetY=1.5*(x._k||1);x.fillStyle=lin(x,0,Y,0,Y+h,d.TAG);rr(x,X,Y,w,h,2.5);x.fill();x.restore();
 x.save();rr(x,X,Y,w,h,2.5);x.clip();cover(x,T.brush,X,Y,w,h,1);cover(x,T.grime,X,Y,w,h,.7);x.fillStyle=lin(x,X,0,X+w,0,['rgba(40,22,6,.35)','rgba(40,22,6,0)','rgba(40,22,6,0)','rgba(40,22,6,.35)']);x.fillRect(X,Y,w,h);x.restore();
 x.strokeStyle='rgba(255,246,214,.75)';x.lineWidth=.8;x.beginPath();x.moveTo(X+2.5,Y+.6);x.lineTo(X+w-2.5,Y+.6);x.stroke();x.strokeStyle='rgba(30,16,4,.8)';rr(x,X,Y,w,h,2.5);x.stroke()}
// a teljes lap: o={w,h,g:[rekeszek],t:[névtáblák]} (CSS px), k = képpontarány
function paint(x,o,k){const d=D(),R=rng(d.SEED+Math.round(o.w)*7+Math.round(o.h)),w=o.w,h=o.h;tiles();x.setTransform(k,0,0,k,0,0);x._k=k;x.clearRect(0,0,w,h);
 x.fillStyle=lin(x,0,0,0,h,d.PLATE);x.fillRect(0,0,w,h);cover(x,T.brush,0,0,w,h,1);
 // felső fény: középen világosabb
 let g=x.createRadialGradient(w*.46,-h*.1,0,w*.46,-h*.1,Math.max(w*.7,h));g.addColorStop(0,'rgba(255,232,190,.26)');g.addColorStop(.5,'rgba(255,232,190,.06)');g.addColorStop(1,'rgba(0,0,0,.3)');x.fillStyle=g;x.fillRect(0,0,w,h);
 cover(x,T.grime,0,0,w,h,1);cover(x,T.grain,0,0,w,h,.7);
 for(let i=0;i<d.OIL;i++)oil(x,R()*w,h*(.12+R()*.86),12+R()*24,R);
 for(let i=0;i<d.SCRATCH;i++)scratch(x,R()*w,R()*h,5+R()*R()*60,(R()-.5)*.9+(R()<.2?1.2:0),.07+R()*.2,R);
 // lecsorgott olaj
 for(let i=0;i<d.DRIPS;i++){const X=R()*w,Y=h*.1+R()*h*.4,l=22+R()*46;x.strokeStyle='rgba(8,5,2,.4)';x.lineCap='round';x.lineWidth=1.6+R()*1.6;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+R()*4-2,Y+l*.5,X+R()*3-1.5,Y+l);x.stroke();x.fillStyle='rgba(8,5,2,.42)';x.beginPath();x.ellipse(X,Y+l,2,2.8,0,0,TAU);x.fill()}
 for(const b of o.g)well(x,b,R);
 // csavarok: a lap sarkai és a sorok közti hézagok
 const s=d.SCREW;for(const p of o.s||[])screw(x,p[0],p[1],s*(p[2]||1),R);
 // felső sárgaréz léc, ütődésekkel
 const th=d.TRIM_H;x.fillStyle='rgba(0,0,0,.5)';x.fillRect(0,th,w,2.5);x.fillStyle=lin(x,0,th+2,0,th+8,['rgba(0,0,0,.45)','rgba(0,0,0,0)']);x.fillRect(0,th+2,w,6);x.fillStyle=lin(x,0,0,0,th,d.TRIM);x.fillRect(0,0,w,th);cover(x,T.brush,0,0,w,th,1);cover(x,T.grime,0,0,w,th,.8);
 x.fillStyle='rgba(255,248,222,.8)';x.fillRect(0,.4,w,.9);for(let i=0;i<14;i++){const X=R()*w,l=3+R()*14;x.fillStyle=R()<.5?'rgba(30,16,4,.5)':'rgba(255,240,200,.4)';x.fillRect(X,R()*(th-2)+.6,l,.8+R())}
 for(const b of o.t)tag(x,b,R);
 // alul összegyűlt por, sötétebb szélek
 x.fillStyle=lin(x,0,h,0,h-14,[d.DUST+'.26)',d.DUST+'0)']);x.fillRect(0,h-14,w,14);x.fillStyle=lin(x,0,0,9,0,['rgba(0,0,0,.45)','rgba(0,0,0,0)']);x.fillRect(0,0,9,h);x.fillStyle=lin(x,w,0,w-9,0,['rgba(0,0,0,.45)','rgba(0,0,0,0)']);x.fillRect(w-9,0,9,h);x.setTransform(1,0,0,1,0,0)}
// kész rajzra (műszer, számláló) ráülő kosz és szálcsiszolás; a hívó egyszer, gyorsítótárba rajzol
function soil(x,X,Y,w,h,a){if(!D())return;tiles();cover(x,T.brush,X,Y,w,h,.8*a);cover(x,T.grime,X,Y,w,h,.8*a);cover(x,T.grain,X,Y,w,h,.6*a)}
W.DPLR={paint,tiles,soil,rng};
})(typeof window!=='undefined'?window:globalThis);
