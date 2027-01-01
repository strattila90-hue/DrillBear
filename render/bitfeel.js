/* DrillBear – a fúrófej fénye, izzásának színe és a véletlen szikracsomó rajza (BITFR, v8.48). Képkockánként nincs foglalás (a fénylista két eleme kivételével,
   amely a játék fényeinek közös útja). A szikra a sötétítés UTÁN rajzolódik, hogy kikapcsolt generátornál is világítson. */
(function(W){'use strict';
const D=W.BITFD,C=W.BITFC;if(!D||!C)return;
const h=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const R={
 g(){return W.VL?VL._g:1},
 hot(){let ct=0;try{ct=S.gm&&S.gm.ct}catch(e){}return C.hot(ct,typeof STALL!=='undefined'&&Date.now()-STALL<700)},
 // az izzás színe: q a régi szín (r,g,b 0…1, helyben módosul), k a túlhevülés; lépcsőzve, mert minden új szín új lapot süt
 col(q,k){k=Math.round(k*4)/4;for(let i=0;i<3;i++)q[i]=D.RED[i]+(q[i]-D.RED[i])*k;return q},
 // a fej fénye: működő generátornál a megszokott, nélküle csak halvány, közeli derengés
 light(a,b,K,heat,GL,lamp){const L=D.LIGHT,g=R.g(),k=Math.min(1,heat/.8);lamp(a,b,C.lit(L.R,g)*K,C.lit(L.A,g)*k);GL.push({x:a,y:b,r:C.lit(L.GR,g)*K,c:R.hot()>.5?L.CH:L.C,i:C.lit(L.GA,g)*k})},
 dark(a,d){return C.dark(a,R.g(),d)},
 // a felvillanás helye és ereje: a sötétítés előtt (world.front)
 flash(V){const B=W.BITF,P=D.SPARK;if(!B||!V.lw||!(B.age<P.LIFE[0]))return;const p=V.lw(.2+(W.GRD?GRD.st||0:0),0);V.lamp(p[0],p[1],P.LR*(V.K||10),P.LA*(1-B.age/P.LIFE[0]))},
 draw(x,V){const B=W.BITF,P=D.SPARK;if(!B||!V.lw||!W.GRD||!(B.age<P.LIFE[1]))return;const K=V.K||10,t=B.age,sd=B.seed,n=Math.min(P.MAX,Math.round(P.N[0]+(P.N[1]-P.N[0])*h(sd))),so=GRD.st||0,s0=(h(sd+1)-.5)*1.5;
  const c=GRD.cont(s0),ax=c[0],ay=c[1],nx=c[2],ny=c[3],p=V.lw(ax+so,ay),X=p[0],Y=p[1],q=V.lw(ax+so+nx,ay+ny),ux=(q[0]-X)/K,uy=(q[1]-Y)/K;
  x.save();x.globalCompositeOperation='lighter';x.lineCap='round';
  for(let i=0;i<n;i++){const L=P.LIFE[0]+(P.LIFE[1]-P.LIFE[0])*h(sd+i*3+2);if(t>=L)continue;const a=(h(sd+i*3+3)-.5)*2.6,v=P.V[0]+(P.V[1]-P.V[0])*h(sd+i*3+4),ca=Math.cos(a),sa=Math.sin(a),vx=(ux*ca-uy*sa)*v,vy=(ux*sa+uy*ca)*v,t0=Math.max(0,t-.03),al=1-t/L;
   const x0=X+vx*t0*K,y0=Y+(vy*t0+.5*P.G*t0*t0)*K,x1=X+vx*t*K,y1=Y+(vy*t+.5*P.G*t*t)*K;
   x.globalAlpha=.4*al;x.strokeStyle='rgb(255,90,20)';x.lineWidth=2.4;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.globalAlpha=al;x.strokeStyle=al>.55?'rgb(255,226,160)':'rgb(255,160,70)';x.lineWidth=1;x.stroke()}
  x.restore()}
};
W.BITFR=R;
if(W.on)W.on('world.front',V=>{try{R.flash(V)}catch(e){if(W.DBG)DBG.err='bitfeel: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
