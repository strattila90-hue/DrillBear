/* DrillBear – átfordulás a Föld középpontjában (FLIP). A súly eltűnik, a gép és a kövek lebegnek, a gép lassan átfordul, és orral felfelé indul tovább.
   Szöveg nélkül; koppintásra kihagyható. A játék állása már az indulás előtt átváltott (js/farside.js), a jelenet csak látvány: a kép az időtől függ.
   A gép képe egyszer készül el (SHFX.side), utána csak forog. Adat: data/coreflip.js. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('coreflip');
const D=W.FLIPDATA,TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,sm=u=>{u=cl(u,0,1);return u*u*(3-2*u)},sm5=u=>{u=cl(u,0,1);return u*u*u*(u*(u*6-15)+10)};
const h1=n=>{const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s)};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(2,w|0);c.height=Math.max(2,h|0);return c};
const FLIP={on:false,el:null,cv:null,x:null,t0:0,T:0,bg:null,mc:null,rk:null,snd:0,sd:false,tr:0,
 // a gép szöge t-kor (0: orral lefelé, 1: orral felfelé), lebegés közben alig észrevehető billegéssel
 turn(t){return FLIP.long?sm5((t-D.TURN[0])/(D.TURN[1]-D.TURN[0])):1},
 can(){return typeof document!=='undefined'&&!!document.body&&!!document.createElement&&!!mk(4,4).getContext},
 start(long){if(FLIP.on||!FLIP.can())return FLIP.end();try{const w=innerWidth,h=innerHeight,q=Math.min(2,W.devicePixelRatio||1)*(Math.max(w,h)>1300?.75:1);
   const el=FLIP.el=document.createElement('div');el.id='flipOv';const c=FLIP.cv=mk(w*q,h*q);el.appendChild(c);FLIP.x=c.getContext('2d');if(!FLIP.x)return FLIP.end();
   FLIP.long=!!long&&!(W.NAT&&NAT.reduced&&NAT.reduced());FLIP.T=FLIP.long?D.T:D.T_SHORT;FLIP.snd=0;FLIP.mc=null;FLIP.bake(c.width,c.height);el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();FLIP.skip()});
   document.body.appendChild(el);FLIP.t0=performance.now();FLIP.on=true;requestAnimationFrame(FLIP.loop)}catch(e){if(W.DBG)DBG.err='coreflip: '+(e.message||e);FLIP.end()}},
 skip(){const t=(performance.now()-FLIP.t0)/1e3;if(t>D.IN&&t<FLIP.T-D.OUT)FLIP.t0-=(FLIP.T-D.OUT-t)*1e3},
 loop(){if(!FLIP.on)return;const t=(performance.now()-FLIP.t0)/1e3;if(t>=FLIP.T)return FLIP.end();try{FLIP.draw(FLIP.x,FLIP.cv.width,FLIP.cv.height,t);FLIP.sound(t)}catch(e){if(W.DBG)DBG.err='coreflip: '+(e.message||e);return FLIP.end()}requestAnimationFrame(FLIP.loop)},
 end(){const was=FLIP.on;FLIP.on=false;if(FLIP.el)FLIP.el.remove();FLIP.el=FLIP.cv=FLIP.x=FLIP.bg=FLIP.mc=FLIP.rk=null;if(was)try{S.t=Date.now()}catch(e){}/* a gép magától indul tovább felfelé */try{if(typeof go==='function'&&S.st==='idle'&&W.FAR&&FAR.asc())go('U')}catch(e){}},
 sound(t){const L=FLIP.long,once=(b,f)=>{if(FLIP.snd&b)return;FLIP.snd|=b;try{f()}catch(e){}};if(!W.MX)return;
  if(L){if(t>.2)once(1,()=>{MX.hum(110,28,3.2,.12,3)});if(t>3)once(2,()=>{MX.hum(55,82,5.6,.1,.6);MX.hum(82.5,123,5.6,.05,.4,.4)});if(t>5.9)once(4,()=>MX.thud(.18,42))}
  if(t>(L?D.GO:.6))once(8,()=>{clank(.7);MX.hum(60,210,1.8,.12,9)});if(t>FLIP.T-D.OUT-.15)once(16,()=>MX.thud(.5,58))},
 // ---- előre elkészített képek: a kristályos vasmag, a gép, a kövek
 bake(w,h){const R=Math.hypot(w,h)*.56,n=Math.min(1500,Math.ceil(R*2)),k=n/(R*2),b=FLIP.bg=mk(n,n),x=b.getContext('2d'),c=n/2;b.R=R;
  let g=x.createRadialGradient(c,c,0,c,c,c);g.addColorStop(0,D.GOLD);g.addColorStop(.28,D.FIRE);g.addColorStop(.62,D.DEEP);g.addColorStop(1,D.EDGE);x.fillStyle=g;x.fillRect(0,0,n,n);
  // hosszú, hatszögű vaskristályok a középpont felé: a hegyüket a mag fénye éri, a tövük sötétbe vész
  const M4=D.IRON;for(let i=0;i<D.FACETS;i++){const u=1-i/D.FACETS,r0=c*(.09+.84*Math.pow(u,1.5)+.1*h1(i+3)),a=h1(i)*TAU,wd=c*(.012+.05*h1(i+9)*h1(i+13))*(.45+u),ln=c*(.16+.42*h1(i+5))*(.4+u),ti=.5*(h1(i+7)-.5),tp=wd*(1.2+1.6*h1(i+15)),sh=h1(i+11);
   x.save();x.translate(c+Math.cos(a)*r0,c+Math.sin(a)*r0);x.rotate(a+ti);
   const face=(y0,y1,yt,k0,al)=>{const q=x.createLinearGradient(0,0,ln,0),m=cl(k0+(1-u)*.2,0,3.99)|0;q.addColorStop(0,M4[m]);q.addColorStop(.25,M4[Math.min(4,m+1)]);q.addColorStop(1,D.EDGE);x.globalAlpha=al;x.fillStyle=q;x.beginPath();x.moveTo(0,yt);x.lineTo(tp,y0);x.lineTo(ln,y0*.9);x.lineTo(ln,y1*.9);x.lineTo(tp,y1);x.closePath();x.fill()};
   face(-wd*.5,-wd*.17,0,1.6+sh,1);face(-wd*.17,wd*.2,0,sh*1.2,1);face(wd*.2,wd*.5,0,2.4+sh,1);
   x.globalAlpha=.7;x.strokeStyle='rgba(255,240,205,.5)';x.lineWidth=Math.max(.7,1.1*k);x.beginPath();x.moveTo(ln*.5,-wd*.16);x.lineTo(tp,-wd*.17);x.lineTo(0,0);x.lineTo(tp,wd*.2);x.stroke();x.restore()}
  // mélység: a szélek sötétbe, a közép fénybe vész
  g=x.createRadialGradient(c,c,0,c,c,c);g.addColorStop(0,'rgba(255,244,214,1)');g.addColorStop(.13,'rgba(255,226,160,.85)');g.addColorStop(.34,'rgba(255,160,70,.32)');g.addColorStop(.6,'rgba(60,16,4,.35)');g.addColorStop(1,'rgba(10,3,1,.94)');x.fillStyle=g;x.fillRect(0,0,n,n);
  // a gép: orra jobbra, a kép közepe a test közepe
  FLIP.K=Math.min(w/6.2,h/21);FLIP.rig();
  // kövek: törött lapokkal határolt testek, képpontonként árnyalva; a fény (a mag) balról fentről jön, a túloldalon izzó perem
  FLIP.rk=[];for(let j=0;j<6;j++){const s=128,q=mk(s,s),z=q.getContext('2d'),I=z.createImageData(s,s),P=I.data,N=15,V=[];
   for(let i=0;i<N;i++){const zc=1-1.55*(i+.5)/N,a=i*2.4+j*1.7+h1(i+j*17)*1.1,r=Math.sqrt(Math.max(0,1-zc*zc));V.push(Math.cos(a)*r,Math.sin(a)*r,zc,.62+.34*h1(i*3+j*7))}
   for(let y=0;y<s;y++)for(let X=0;X<s;X++){const u=(X+.5)/s*2-1,v=(y+.5)/s*2-1;let zt=9,zn=-9,f=0;/* a lapok síkjai közrefogta test elülső felülete */
     let ok=1;for(let i=0;i<N;i++){const nx=V[i*4],ny=V[i*4+1],nz=V[i*4+2],e=V[i*4+3]-nx*u-ny*v;if(nz>.02){const g=e/nz;if(g<zt){zt=g;f=i}}else if(nz<-.02){const g=e/nz;if(g>zn)zn=g}else if(e<0)ok=0}
     if(!ok||zt<zn)continue;const nx=V[f*4],ny=V[f*4+1],nz=V[f*4+2],gr=h1(X*1.31+y*57.7+j)*.16+h1((X>>2)*3.1+(y>>2)*17.3+j)*.16,l=Math.max(0,-nx*.55-ny*.6+nz*.5),rim=Math.max(0,nx*.7+ny*.6-nz*.25),ed=cl((zt-zn)*3,0,1),o=(y*s+X)*4,k=(.16+.95*l)*(.78+gr);
     P[o]=cl(150*k+210*rim+10,0,255);P[o+1]=cl(86*k+92*rim+5,0,255);P[o+2]=cl(52*k+26*rim+4,0,255);P[o+3]=255*ed}
   z.putImageData(I,0,0);FLIP.rk.push(q)}},
 /* v8.04: a játék mai gépe (SHFX.side, kerete −14…1 × ±2 m). Ha a térbeli modell a jelenet elején még nem kész, a régi rajz látszik, és az átfordulás előtt néhányszor újra próbálja */
 rig(){const K=FLIP.K,mw=16.4*K,mh=6.4*K,sd=W.SHFX&&SHFX.side?SHFX.side(K):null;FLIP.sd=!!sd;FLIP.tr=(sd||!FLIP.mc)?0:FLIP.tr;if(!sd&&FLIP.mc)return;
  const M=FLIP.mc=mk(mw,mh),y=M.getContext('2d');y.save();y.translate(15*K,mh*.5);if(sd)y.drawImage(sd,-14*K,-2*K,15*K,4*K);else if(W.CUT&&CUT.fx)CUT.fx.mach(y,K,1.2,{dr:false,sp:0,hyd:0});y.restore();FLIP.lit=mk(mw,mh)},
 draw(x,w,h,t){if(!FLIP.sd&&t<D.RETRY_S&&t*4>FLIP.tr){FLIP.tr=(t*4|0)+1;FLIP.rig()}
  const L=FLIP.long,m=Math.min(w,h),cx=w/2,cy=h/2,f=FLIP.turn(t),K=FLIP.K,B=FLIP.bg,go=sm((t-(L?D.GO:.6))/1.6);
  x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';
  // a néző lassan ellenkező irányba fordul: ettől érezni, hogy nincs fent és lent
  const cr=L?-.55*sm5((t-1.2)/8.4):-.55,z=1.02+(L?.16*Math.sin(Math.PI*cl((t-.5)/9.5,0,1)):.04)+.5*go*go*(t-(L?D.GO:.6))*.12;
  x.save();x.translate(cx,cy);x.rotate(cr);x.scale(z,z);x.drawImage(B,-B.R,-B.R,B.R*2,B.R*2);
  // lüktető mag
  x.globalCompositeOperation='lighter';const pu=.5+.5*Math.sin(t*1.7),R0=m*(.42+.05*pu);let g=x.createRadialGradient(0,0,0,0,0,R0);g.addColorStop(0,'rgba(255,240,200,.75)');g.addColorStop(.35,'rgba(255,180,80,.3)');g.addColorStop(1,'rgba(255,110,20,0)');x.fillStyle=g;x.fillRect(-R0,-R0,R0*2,R0*2);x.restore();
  const T=L?t:t+9;FLIP.rocks(x,cx,cy,m,T,go,0);
  // lökéshullám az átfordulás közepén
  if(L){const u=(t-(D.TURN[0]+D.TURN[1])/2)/2.2;if(u>0&&u<1){x.globalCompositeOperation='lighter';x.strokeStyle='rgba(255,226,170,'+(.5*(1-u)*(1-u)).toFixed(3)+')';x.lineWidth=m*.03*(1-u)+1;x.beginPath();x.arc(cx,cy,m*(.12+1.1*u),0,TAU);x.stroke();x.globalCompositeOperation='source-over'}}
  FLIP.mach(x,cx,cy+(L?Math.sin(t*.9)*m*.012*(1-go):0)+h*.02*(1-go),t,f,go);
  FLIP.rocks(x,cx,cy,m,T,go,1);
  // izzó porszemek
  x.globalCompositeOperation='lighter';for(let i=0;i<D.MOTES;i++){const d=.4+h1(i+31)*1.6,a=h1(i+17)*TAU+T*.05*(i%2?1:-1)/d,r=m*(.12+.95*h1(i+23)),px=cx+Math.cos(a)*r+Math.sin(T*.6+i)*m*.012,py=cy+Math.sin(a)*r*1.25+go*go*m*1.3*d*Math.max(0,t-(L?D.GO:.6)),s=m*.0022*d*(1+.5*Math.sin(T*3+i*1.7));x.fillStyle=i%3?'rgba(255,196,96,.8)':'rgba(255,244,214,.9)';x.fillRect(px-s,py-s,s*2,s*2*(1+go*6))}
  x.globalCompositeOperation='source-over';
  // képszél és áttűnések
  g=x.createRadialGradient(cx,cy,m*.45,cx,cy,Math.hypot(w,h)*.55);g.addColorStop(0,'rgba(8,2,1,0)');g.addColorStop(1,'rgba(8,2,1,.72)');x.fillStyle=g;x.fillRect(0,0,w,h);
  const a=Math.max(1-sm(t/D.IN),sm((t-FLIP.T+D.OUT)/(D.OUT*.7)));if(a>0){x.globalAlpha=a;x.fillStyle=D.HOT;x.fillRect(0,0,w,h);x.globalAlpha=1}
  if(FLIP.el){const o=1-sm((t-FLIP.T+D.OUT*.3)/(D.OUT*.3));FLIP.el.style.opacity=(t<.25?t/.25:o).toFixed(3)}},
 // lebegő kövek; ly 0: a gép mögött, 1: előtte. Induláskor lefelé maradnak el
 rocks(x,cx,cy,m,t,go,ly){for(let i=0;i<D.ROCKS;i++){const front=i%5===0?1:0;if(front!==ly)continue;const d=front?1.5+h1(i+41):.35+.75*h1(i+41),a=h1(i+43)*TAU+t*.045*(i%2?1:-1)/d,r=m*(front?.52+.4*h1(i+47):.24+.72*h1(i+47)),s=m*(front?.075:.04)*d*(.5+h1(i+53));
   const px=cx+Math.cos(a)*r,py=cy+Math.sin(a)*r*1.3+Math.sin(t*.5+i)*m*.02+go*go*m*2.2*d;if(px<-s||px>cx*2+s||py<-s||py>cy*2+s)continue;x.save();x.translate(px,py);x.rotate(h1(i)*TAU+t*(.12+.3*h1(i+59))*(i%2?1:-1));if(front)x.globalAlpha=.94;x.drawImage(FLIP.rk[i%6],-s,-s,s*2,s*2);x.restore()}},
 mach(x,cx,cy,t,f,go){const M=FLIP.mc,K=FLIP.K,L=FLIP.long,an=Math.PI/2-Math.PI*f+(L?.05*Math.sin(t*.8)*(1-go):0),w=M.width,h=M.height,s=1-(1-Math.min(1,cx*2/(K*15.6)))*Math.sin(Math.PI*f)**2;/* keresztben is elfér álló telefonon */
  x.save();x.translate(cx,cy-go*go*K*1.6);x.rotate(an);x.scale(s,s);
  // a forró mag fénye a gép körvonalán
  x.save();x.globalCompositeOperation='lighter';const g=x.createRadialGradient(0,0,K*.5,0,0,K*8);g.addColorStop(0,'rgba(255,214,140,.5)');g.addColorStop(1,'rgba(255,140,40,0)');x.fillStyle=g;x.fillRect(-K*8,-K*8,K*16,K*16);x.restore();
  x.drawImage(M,-w*.5+K*.4,-h*.5);
  // a megvilágítás a kép középpontjához kötött, ezért a gépen végigvándorol
  const c=FLIP.lit.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,w,h);c.drawImage(M,0,0);c.globalCompositeOperation='source-in';c.translate(w/2-K*.4,h/2);c.rotate(-an);const q=c.createLinearGradient(-K*7,-K*7,K*7,K*7);q.addColorStop(0,'rgba(255,232,180,.42)');q.addColorStop(.5,'rgba(255,150,60,.1)');q.addColorStop(1,'rgba(40,8,2,.6)');c.fillStyle=q;c.fillRect(-w,-w,w*2,w*2);x.drawImage(FLIP.lit,-w*.5+K*.4,-h*.5);
  // a fúrófej újra dolgozik: izzás és szikrák
  if(go>0){const nx=w*.5+K*.4-K*1.2;x.globalCompositeOperation='lighter';const r=K*2.6*go,b=x.createRadialGradient(nx,0,0,nx,0,r);b.addColorStop(0,'rgba(255,250,225,'+(.85*go).toFixed(3)+')');b.addColorStop(1,'rgba(255,130,30,0)');x.fillStyle=b;x.fillRect(nx-r,-r,r*2,r*2);
   x.strokeStyle='rgba(255,220,140,.9)';x.lineWidth=Math.max(1,K*.06);x.beginPath();for(let i=0;i<22;i++){const u=(t*2.2+h1(i+61))%1,a=(h1(i+67)-.5)*2.2,v=K*(1+5*u)*go;x.moveTo(nx-Math.cos(a)*v*.4,Math.sin(a)*v);x.lineTo(nx-Math.cos(a)*v*.4-K*.5*u,Math.sin(a)*v*1.18)}x.stroke()}
  x.restore()}
};
W.FLIP=FLIP;
})(typeof window!=='undefined'?window:globalThis);
