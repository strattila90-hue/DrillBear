/* DrillUp – szeizmikus szonár (v6.15 E): a gép előtti kőzetrétegek, barlangok, víz, magma és érctelérek élőben.
   • Mintavétel: a gép haladási iránya körül SON_FOV_RAD széles legyező, NB nyaláb × NR távolság-cella; képkockánként
     BEAMS_PER_FRAME nyaláb frissül. Cellánként az anyag (réteg / üreg / tó / magma / ér) és az impedancia-ugrásból a vett
     amplitúdó (core/physics/seismic.js). Az ércteléreket a core/terrain/veins.js adja (ugyanaz a mező, ami a jutalmat).
   • Hullámfrontok: SEIS_PING_S időnként indul egy; ahol a front áthalad, a cella felvillan az amplitúdójával
     (utánvilágító visszhangpuffer, exp(−dt/τ) lecsengés).
   • Rajz: egy NB×NR képpontos ImageData (egyszer foglalva) -> görbített panoráma csíkokban; körök, frontok, irányjel.
   Zero-GC a képkockában: Float32Array / Uint8Array pufferek, előre foglalt ImageData; az üreglista csak ritkán
   (CAVE_MS, a szonár ablakának elmozdulásakor) frissül, akkor a CAV.near() foglal. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('sonar');
const BD=()=>W.BRIDGEDATA;
let NB=0,NR=0,AMP=null,GLOW=null,KIND=null,LI=null,ZB=null,F=null,FP=null,CV=null,ncv=0,ICV=null,IMG=null,LYC=null;
const MINK=new Float32Array(6),ACC=new Float32Array(6);
const h2=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
const SON={t:0,X:0,D:0,R:0,dx:1,dd:0,bi:0,aheadL:-1,pingT:0,seed:12345,cvT:-1e9,cvX:NaN,cvD:NaN,cvR:0,ahead:-1,li:0,vg:0,ok:false,
 MIN:MINK,
 init(){const b=BD();if(SON.ok||!b||!W.PHYSDATA||!W.SEIS)return SON.ok;NB=b.NB;NR=b.NR;const n=NB*NR;AMP=new Float32Array(n);GLOW=new Float32Array(n);KIND=new Uint8Array(n);LI=new Uint8Array(n);
  ZB=new Float32Array(NR+1);F=new Float32Array(PHYSDATA.SEIS_FRONTS);FP=new Float32Array(PHYSDATA.SEIS_FRONTS);SEIS.clear(F);CV=new Float32Array(5*64);
  LYC=new Uint8Array(33);try{for(let i=0;i<11&&i<LY.length;i++){const c=LY[i][4];for(let k=0;k<3;k++)LYC[i*3+k]=parseInt(c.substr(1+2*k,2),16)||0}}catch(e){}
  MINK.fill(-1);ACC.fill(-1);SON.ok=true;return true},
 // a buffer-méretek (teszt / rajz)
 nb(){return NB},nr(){return NR},glow(){return GLOW},kind(){return KIND},amp(){return AMP},
 // a haladási irány (S.st) – álló gépnél az utolsó
 dir(st){if(st==='R'){SON.dx=1;SON.dd=0}else if(st==='L'){SON.dx=-1;SON.dd=0}else if(st==='D'){SON.dx=0;SON.dd=1}else if(st==='U'){SON.dx=0;SON.dd=-1}},
 layer(d){let i=0;try{for(;i<LY.length-1;i++)if(d<LY[i][2])break}catch(e){}return i},
 // az üregek (és a Pokol tava) listája a szonár ablakában – ritkán
 caves(now){if(!W.CAV||!CAV.near)return;const R=SON.R,far=R>7500;if(!far&&now-SON.cvT<BD().CAVE_MS&&Math.abs(SON.X-SON.cvX)<R*.25&&Math.abs(SON.D-SON.cvD)<R*.25&&Math.abs(R-SON.cvR)<R*.1)return;
  SON.cvT=now;SON.cvX=SON.X;SON.cvD=SON.D;SON.cvR=R;ncv=0;if(far)return;try{SON.seed=CAV.seed()|0;const L=CAV.near(SON.X-R*1.1,SON.X+R*1.1,SON.D-R*1.1,SON.D+R*1.1);
   for(let i=0;i<L.length&&ncv<64;i++){const c=L[i],o=ncv*5;CV[o]=c.x;CV[o+1]=c.d;CV[o+2]=c.rx;CV[o+3]=c.ry;CV[o+4]=c.t==='lake'?2:c.t==='hell'?3:1;ncv++}}catch(e){ncv=0}},
 // egy pont anyaga (BRIDGEDATA K_*); mellékhatás: SON.li (réteg), SON.vg (érfokozat)
 cls(x,d){const b=BD();SON.vg=0;if(d<0){SON.li=0;return b.K_SKY}const li=SON.layer(d);SON.li=li;
  for(let i=0;i<ncv;i++){const o=i*5,a=(x-CV[o])/CV[o+2],c=(d-CV[o+1])/CV[o+3];if(a*a+c*c<1){const t=CV[o+4];if(t===3)return d>CV[o+1]+CV[o+3]*.45?b.K_MAGMA:b.K_CAVE;return t===2?b.K_WATER:b.K_CAVE}}
  if(li===9)return b.K_MAGMA;
  if(W.VOL&&VOL.SITES&&W.LAVA&&d<8200){const P=VOL.PIT||14,cd=LAVA.COND||6,lk=LAVA.LAKE||7.5;for(let i=0;i<VOL.SITES.length;i++){const dx=Math.abs(x-VOL.SITES[i].x);if((d<lk&&dx<P-(P-cd)*(d/lk))||(d>=lk&&dx<cd))return b.K_MAGMA}}
  if(W.VEINS){const g=VEINS.at(x,d,SON.seed);if(g>PHYSDATA.VEIN_MIN_G){SON.vg=g;return b.K_VEIN}}return b.K_ROCK},
 // a cella impedanciája
 z(k,li){const b=BD(),P=PHYSDATA;if(k===b.K_CAVE||k===b.K_SKY)return SEIS.imp(P.SEIS_AIR[0],P.SEIS_AIR[1]);if(k===b.K_WATER)return SEIS.imp(P.SEIS_WATER[0],P.SEIS_WATER[1]);
  if(k===b.K_MAGMA)return SEIS.imp(P.SEIS_MAGMA[0],P.SEIS_MAGMA[1]);const z=SEIS.zl(li);return k===b.K_VEIN?z*P.SEIS_VEIN_ZK:z},
 // egy nyaláb mintavétele
 beam(bi){const b=BD(),P=PHYSDATA,R=SON.R,fov=P.SON_FOV_RAD,a=-fov/2+(bi+.5)/NB*fov,ca=Math.cos(a),sa=Math.sin(a),lx=SON.dd!==0?1:0,ld=SON.dd!==0?0:1,
  fx=ca*SON.dx+sa*lx,fd=ca*SON.dd+sa*ld,r0=R/NR;let zp=SON.z(SON.cls(SON.X,SON.D),SON.li);const ctr=bi===(NB>>1)||bi===(NB>>1)-1;
  for(let k=0;k<NR;k++){const r=(k+.5)*r0,x=SON.X+r*fx,d=SON.D+r*fd,kd=SON.cls(x,d),li=SON.li,z=SON.z(kd,li),vp=kd===b.K_ROCK||kd===b.K_VEIN?SEIS.vp(li):P.SEIS_VP_MPS[1];
   let A=SEIS.amp(zp,z,r,r0,vp,P.SEIS_TVG);if(kd===b.K_ROCK&&A<.2)A*=.5+h2(Math.floor(x/r0),Math.floor(d/r0));if(kd===b.K_VEIN)A=Math.max(A,SON.vg);
   const o=bi*NR+k;AMP[o]=A;KIND[o]=kd;LI[o]=li;zp=z;if(kd!==b.K_ROCK&&kd!==b.K_SKY&&(ACC[kd]<0||r<ACC[kd]))ACC[kd]=r;if(ctr&&kd===b.K_VEIN&&(SON.ahead<0||r<SON.ahead))SON.ahead=r}},
 // képkockánként: mintavétel, frontok, utánvilágítás. x, d: a gép helye; st: haladási irány; dt: s
 step(dt,x,d,st,now){if(!SON.init())return;const b=BD(),P=PHYSDATA;dt=PHX.clamp(PHX.fin(dt,0),0,.25);SON.t+=dt;SON.X=PHX.fin(x,0);SON.D=PHX.fin(d,0);SON.dir(st);SON.R=SEIS.range(SON.D)*(W.BCH?BCH.k('r'):1);/* v8.00: Messzelátó */
  SON.caves(PHX.fin(now,0));
  for(let i=0;i<b.BEAMS_PER_FRAME;i++){if(SON.bi===0){for(let k=0;k<6;k++)MINK[k]=ACC[k];ACC.fill(-1);SON.aheadL=SON.ahead;SON.ahead=-1}SON.beam(SON.bi);SON.bi=(SON.bi+1)%NB}
  // hullámfrontok: indítás, haladás; ahol a front áthalad, a cella felvillan
  SON.pingT-=dt;if(SON.pingT<=0){SON.pingT=P.SEIS_PING_S;const k=SEIS.ping(F,SON.t);FP[k]=-1}
  for(let i=0;i<F.length;i++){const u=SEIS.front(F,i,SON.t,P.SEIS_SWEEP_S);if(u<0)continue;const kf=Math.min(NR-1,Math.floor(u*NR));
   for(let k=Math.max(0,FP[i]+1|0);k<=kf;k++)for(let bi=0;bi<NB;bi++){const o=bi*NR+k;if(AMP[o]>GLOW[o])GLOW[o]=AMP[o]}FP[i]=kf}
  SEIS.decay(GLOW,NB*NR,dt,P.SEIS_GLOW_TAU_S)},
 // a front sugarai (0…1) a rajzhoz: i. front, vagy −1
 front(i){return F?SEIS.front(F,i,SON.t,PHYSDATA.SEIS_SWEEP_S):-1},
 fronts(){return F?F.length:0},
 // a kép (NB×NR) a pufferekből – a gyorsítótár-vásznon
 paint(){if(!SON.ok||typeof document==='undefined'||!document.createElement)return null;const b=BD(),C=b.KC;
  if(!ICV){ICV=document.createElement('canvas');ICV.width=NB;ICV.height=NR;const g=ICV.getContext('2d');if(!g)return null;IMG=g.createImageData(NB,NR)}const px=IMG.data;
  for(let bi=0;bi<NB;bi++)for(let k=0;k<NR;k++){const o=bi*NR+k,q=((NR-1-k)*NB+bi)*4,kd=KIND[o],g=GLOW[o];let r,gg,bb,lum;
   if(kd===b.K_ROCK){const l=LI[o]*3,m=(LYC[l]+LYC[l+1]+LYC[l+2])/3;r=m+(LYC[l]-m)*b.ROCK_SAT;gg=m+(LYC[l+1]-m)*b.ROCK_SAT;bb=m+(LYC[l+2]-m)*b.ROCK_SAT;lum=b.ROCK_LUM[0]+b.ROCK_LUM[1]*g}else{r=C[kd][0];gg=C[kd][1];bb=C[kd][2];lum=kd===b.K_MAGMA?.55+.45*g:kd===b.K_VEIN?.35+.65*g:kd===b.K_CAVE?.25+1.4*g:.3+.7*g}
   px[q]=r*lum>255?255:r*lum;px[q+1]=gg*lum>255?255:gg*lum;px[q+2]=bb*lum>255?255:bb*lum;px[q+3]=255}
  ICV.getContext('2d').putImageData(IMG,0,0);return ICV},
 // görbített panoráma: a kép rajza a téglalapba (felül/alul ív, középen magasabb)
 yTop(y0,h,u){const s=BD().SAG*h,v=u*2-1;return y0+s*v*v},
 hgt(h,u){const s=BD().SAG*h,v=u*2-1;return h-2*s*v*v},
 clip(x,x0,y0,w,h){const n=BD().STRIPS;x.beginPath();for(let i=0;i<=n;i++){const u=i/n;i?x.lineTo(x0+u*w,SON.yTop(y0,h,u)):x.moveTo(x0,SON.yTop(y0,h,0))}
  for(let i=n;i>=0;i--){const u=i/n;x.lineTo(x0+u*w,SON.yTop(y0,h,u)+SON.hgt(h,u))}x.closePath()},
 // vízszintes ív a panorámán (v: 0 = a gépnél, 1 = a hatótáv vége)
 arc(x,x0,y0,w,h,v){const n=BD().STRIPS;x.beginPath();for(let i=0;i<=n;i++){const u=i/n,y=SON.yTop(y0,h,u)+(1-v)*SON.hgt(h,u);i?x.lineTo(x0+u*w,y):x.moveTo(x0,y)}},
 draw(x,x0,y0,w,h){if(!SON.ok)return;const b=BD(),n=b.STRIPS,cv=SON.paint();x.save();SON.clip(x,x0,y0,w,h);x.clip();x.fillStyle='#03080a';x.fillRect(x0,y0,w,h);
  if(cv){x.imageSmoothingEnabled=true;const sw=NB/n,dw=w/n;for(let i=0;i<n;i++){const u=(i+.5)/n;x.drawImage(cv,i*sw,0,sw,NR,x0+i*dw,SON.yTop(y0,h,u),dw+.6,SON.hgt(h,u))}}
  // távolság-körök és irányvonal
  x.lineWidth=1;x.strokeStyle='rgba(120,255,170,.18)';for(let k=1;k<4;k++){SON.arc(x,x0,y0,w,h,k/4);x.stroke()}
  x.beginPath();x.moveTo(x0+w*.5,SON.yTop(y0,h,.5));x.lineTo(x0+w*.5,SON.yTop(y0,h,.5)+SON.hgt(h,.5));x.setLineDash(b.DASH);x.stroke();x.setLineDash(b.NODASH);
  // hullámfrontok (foszfor)
  for(let i=0;i<SON.fronts();i++){const u=SON.front(i);if(u<0)continue;x.globalAlpha=.85*(1-u);x.strokeStyle=b.PHOS_C;x.lineWidth=2;SON.arc(x,x0,y0,w,h,u);x.stroke()}x.globalAlpha=1;
  // ér a fúrás vonalában
  const ah=SON.aheadL;if(ah>0&&SON.R>0){const v=ah/SON.R,yy=SON.yTop(y0,h,.5)+(1-v)*SON.hgt(h,.5),cx=x0+w*.5;x.fillStyle='#ffce40';x.beginPath();x.moveTo(cx-7,yy+6);x.lineTo(cx,yy-4);x.lineTo(cx+7,yy+6);x.closePath();x.fill()}
  // a gép (alul középen)
  const by=SON.yTop(y0,h,.5)+SON.hgt(h,.5);x.fillStyle='#e8f6ff';x.beginPath();x.moveTo(x0+w*.5-6,by);x.lineTo(x0+w*.5,by-10);x.lineTo(x0+w*.5+6,by);x.closePath();x.fill();
  // üveg-csillanás
  x.fillStyle=b.GLASS;x.fillRect(x0,y0,w,h*.35);x.restore()}
};
W.SON=SON;
})(typeof window!=='undefined'?window:globalThis);
