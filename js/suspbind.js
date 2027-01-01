/* DrillUp – a független futómű bekötése (v6.15 A): SUSP (core/physics/susp.js) + rögprofil (core/terrain/rocks.js) a játékhoz.
   • tick(): képkockánként egyszer (a HILL.tilt hívása mellől, index.html): a görgők alatti talaj (HILL.E + HILL.bump + ROCKS.h) a test
     síkjához képest -> SUSP.H; a gép sebessége (S.x változása) -> a bólintás gyorsulás-bemenete; SUSP.update (fix lépések).
     Csak a felszínen, vízszintes gépnél él (fúrás, felállítás, függőleges gép: a futómű és a bólintás nyugalomba áll be).
   • A bólintás a kész kép forgatása a hátsó lánctalp-támasz körül (a statikus test gyorsítótára érintetlen marad):
     alpha() – a gép rendszerében (rad; orr-fel = negatív vászon-forgatás), rotM(x) – a gép rendszerében forgat (közvetlen rajz),
     rotS(x,m) – a végső képre képernyő-térben (OUTL / OUTLpx / MLAY), mrot(m) – a forgatott mátrix a fényekhez (HMACH.post).
     A lánctalp (trackDraw) ellenforgat, így a talajon marad – csak a test bólint fölötte.
   • z(i) / off(lx): a görgők elmozdulása a rajzhoz (js/vart.js, index.html trackDraw).
   • Kemény ütközésnél (ütköző) tompa koccanás és rövid rezgés (eseményalapon, ritkítva).
   • A kövek rajza a világ hátsó rétegén. Zero-GC: minden puffer előre lefoglalt; képkockánként nincs új objektum. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('suspbind');
const P=()=>W.PHYSDATA,T=()=>W.THEMEDATA&&W.THEMEDATA.SUSPV;
const RC=new Float32Array(3),MR={a:1,b:0,c:0,d:1,e:0,f:0},MB={a:1,b:0,c:0,d:1,e:0,f:0};
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const SUSPB={cur:0,al:0,lx:NaN,on:false,hitT:0,ok:false,
 // a görgők helye a forgóvázakból (ugyanaz a képlet, mint a vart.js rajzában) – egyszer
 init(){if(SUSPB.ok||!W.SUSP)return SUSPB.ok;const U=W.UCDATA&&UCDATA.U;if(!U)return false;const xs=SUSPB._xs;let n=0;
  for(let u=0;u<U.length;u++)for(let i=0;i<U[u].w.length;i++)xs[n++]=U[u].w[i];
  SUSP.wheels(xs.subarray(0,n));SUSPB.ok=n>0;return SUSPB.ok},
 _xs:new Float32Array(16),
 // a test síkja (a HILL.tilt szerint: a két támaszpont húrja + emelés + a rög-egyenetlenség húrja) a wx helyen
 tick(dt,sx,fc,ry,ang){if(!SUSPB.init()||typeof S==='undefined')return;const f=fc<0?-1:1,p=P();
  const on=ry<.6&&Math.abs(Math.sin(ang||0))<.02&&S.depth<.5&&!(W.HYD&&HYD.on&&HYD.on())&&!(W.SFP&&SFP.on&&SFP.on())&&!(W.WIN&&WIN.seq);SUSPB.on=on;
  let v=0;if(Number.isFinite(SUSPB.lx)&&dt>0){const dx=sx-SUSPB.lx;v=Math.abs(dx)<5?dx/dt*f:0}SUSPB.lx=sx;
  if(on&&W.HILL){const xa=sx-10.4*f,xb=sx-2.2*f,s0=Math.min(xa,xb),s1=Math.max(xa,xb),y0=HILL.V(s0),y1=HILL.V(s1),sl=(y1-y0)/Math.max(s1-s0,1e-6),bp=HILL.bump||null;
   let lift=0;for(let k=1;k<8;k++){const q=s0+(s1-s0)*k/8;lift=Math.max(lift,HILL.V(q)-(y0+sl*(q-s0)))}
   const b0=bp?bp(s0):0,b1=bp?bp(s1):0,bs=(b1-b0)/Math.max(s1-s0,1e-6);
   for(let i=0;i<SUSP.n;i++){const wx=sx+f*SUSP.X[i],base=y0+sl*(wx-s0)+lift+b0+bs*(wx-s0);
    SUSP.H[i]=cl(HILL.V(wx)+(bp?bp(wx):0)+(W.ROCKS?ROCKS.h(wx):0)-base,-1,1)}}
  SUSP.update(dt,v,on);
  // ütközés: egy görgő az ütközőre csapódott (SUSP.hitV: a legnagyobb becsapódási sebesség a legutóbbi kiolvasás óta)
  const t=T(),hv=SUSP.hitV;SUSP.hitV=0;if(t&&on&&hv>t.HIT_V){const now=typeof performance!=='undefined'&&performance.now?performance.now():Date.now();
   if(now-SUSPB.hitT>t.HIT_MS){SUSPB.hitT=now;try{if(typeof clank==='function')clank(.22)}catch(e){}try{if(W.FEEL&&FEEL.hap)FEEL.hap(18)}catch(e){}}}
  SUSPB.al=-SUSP.pitch()},
 // a gép rendszerében (rad) – csak a fő gép rajzánál (cur = 1)
 alpha(){return SUSPB.cur&&Number.isFinite(SUSPB.al)&&Math.abs(SUSPB.al)>1e-5?SUSPB.al:0},
 piv(){const p=P();return p?p.PITCH_PIV_X_M:-10.4},
 pivY(){const p=P();return p?p.PITCH_PIV_Y_M:2.1},
 rotM(x){const a=SUSPB.alpha();if(!a)return false;const px=SUSPB.piv(),py=SUSPB.pivY();x.translate(px,py);x.rotate(a);x.translate(-px,-py);return true},
 // képernyő-térben (egységmátrix mellett): a forgáspont a gép mátrixával (m) számítva; tükrözött gépnél ellentétes irány
 rotS(x,m){const a=SUSPB.alpha();if(!a||!m)return false;const px=SUSPB.piv(),py=SUSPB.pivY(),X0=m.a*px+m.c*py+m.e,Y0=m.b*px+m.d*py+m.f,ph=(m.a*m.d-m.b*m.c)<0?-a:a;
  x.translate(X0,Y0);x.rotate(ph);x.translate(-X0,-Y0);return true},
 mrot(m){const a=SUSPB.alpha();if(!a||!m)return m;const px=SUSPB.piv(),py=SUSPB.pivY(),X0=m.a*px+m.c*py+m.e,Y0=m.b*px+m.d*py+m.f,ph=(m.a*m.d-m.b*m.c)<0?-a:a,c=Math.cos(ph),s=Math.sin(ph);
  MR.a=c*m.a-s*m.b;MR.b=s*m.a+c*m.b;MR.c=c*m.c-s*m.d;MR.d=s*m.c+c*m.d;MR.e=c*(m.e-X0)-s*(m.f-Y0)+X0;MR.f=s*(m.e-X0)+c*(m.f-Y0)+Y0;return MR},
 /* v8.69: a testhez rögzített, külön rajzolt részek (gáztartály, tetőlemezek, lámpák, ajtó, füst) leképezése: m a dőlés nélküli gépmátrix, az eredmény
    ugyanúgy bólint, mint a festett test. Az index.html ebből adja a V.lw-t és a V.bm-et; a lánctalp nem ezt használja, a talajon marad */
 body(m){const a=SUSPB.al;if(!m||!Number.isFinite(a)||Math.abs(a)<=1e-5)return m;const px=SUSPB.piv(),py=SUSPB.pivY(),X0=m.a*px+m.c*py,Y0=m.b*px+m.d*py,c=Math.cos(a),s=Math.sin(a);
  MB.a=m.a*c+m.c*s;MB.b=m.b*c+m.d*s;MB.c=m.c*c-m.a*s;MB.d=m.d*c-m.b*s;MB.e=m.e+X0-MB.a*px-MB.c*py;MB.f=m.f+Y0-MB.b*px-MB.d*py;return MB},
 // a rajzhoz: az i. görgő elmozdulása (m, fel +)
 z(i){return W.SUSP&&i<SUSP.n?SUSP.Z[i]:0},
 // tetszőleges x helyen (a gép rendszerében): a görgők közt lineáris, a forgóvázak végén és a köztük lévő résben 0 (a régi rajzhoz)
 off(lx){if(!W.SUSP||!SUSP.n||!W.UCDATA)return 0;const U=UCDATA.U;let k=0;
  for(let u=0;u<U.length;u++){const xr=U[u].xr,xf=U[u].xf,nw=U[u].w.length;if(lx<xr||lx>xf){k+=nw;continue}
   let px=xr,pz=0;for(let i=0;i<=nw;i++){const qx=i<nw?SUSP.X[k+i]:xf,qz=i<nw?SUSP.Z[k+i]:0;if(lx<=qx)return qx>px?pz+(qz-pz)*(lx-px)/(qx-px):qz;px=qx;pz=qz}return 0}
  return 0},
 // a kövek a világ hátsó rétegén: a talajvonalon, a látható szakaszon
 rocks(V){const t=T(),p=P();if(!t||!p||!W.ROCKS||!V||!V.x||!(V.K>0)||!W.HILL)return;if(typeof S!=='undefined'&&S.depth>2)return;const x=V.x,K=V.K,C=p.ROCK_CELL_M,w0=V.rx-V.cx/K,w1=V.rx+(V.w-V.cx)/K,c=t.ROCK;
  for(let i=Math.floor(w0/C)-1;i<=Math.floor(w1/C)+1;i++){if(!ROCKS.cell(i,RC))continue;const wx=RC[0],h=RC[1]*K,hw=RC[2]*K,X0=V.cx+(wx-V.rx)*K,Y0=V.Ys-(HILL.E(wx)-HILL.e0)*K;
   if(Y0<-20||Y0>V.h+20||!(h>.6))continue;
   x.fillStyle=c[2];x.beginPath();x.ellipse(X0+hw*.12,Y0+1,hw*1.02,h*.42,0,Math.PI,0,true);x.fill();// árnyék a talajon
   x.fillStyle=c[0];x.beginPath();x.moveTo(X0-hw,Y0+1);x.quadraticCurveTo(X0-hw*.85,Y0-h*.9,X0-hw*.1,Y0-h);x.quadraticCurveTo(X0+hw*.75,Y0-h*.95,X0+hw,Y0+1);x.closePath();x.fill();
   x.fillStyle=c[1];x.beginPath();x.moveTo(X0-hw*.7,Y0-h*.45);x.quadraticCurveTo(X0-hw*.5,Y0-h*.92,X0-hw*.05,Y0-h*.96);x.quadraticCurveTo(X0-hw*.3,Y0-h*.6,X0-hw*.7,Y0-h*.45);x.fill();
   x.fillStyle=c[3];x.fillRect(X0-hw*.32,Y0-h*.86,Math.max(1,hw*.12),Math.max(1,h*.1))}}
};
W.SUSPB=SUSPB;
if(typeof W.on==='function')on('world.back',V=>{try{SUSPB.rocks(V)}catch(e){try{DBG.err='suspbind: '+(e.message||e)}catch(_){}}});
})(typeof window!=='undefined'?window:globalThis);
