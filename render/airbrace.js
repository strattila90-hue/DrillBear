/* render/airbrace.js – v8.74: a Légtámasz légsugarai (ABRR): a hátsó gyűrű fúvókáiból kilövellő, hideg pára. A kép áramlástani számítás 30 kockája (assets/scene/airjet.webp, tools/airjet/sim.py), maguk a fúvókák a gyűrű
   festett képén vannak (tools/paint/render.py nozzles). Csak olvas (ABR.side, ABR.act); számok: data/airbrace.js JET. A pamacsok a világban maradnak, a gép elbillen mellőlük. Képkockánként nincs foglalás. */
(function(W){
'use strict';
const D=W.ABRD;if(!D)return;const J=D.JET,N=J.POOL,LIFE=J.NX*J.NY/J.FPS,P=new Float64Array(N*6);// x, y (világ-m a talajvonalhoz képest), irány x, y, tükrözés, kor (s; 0: szabad)
let im=null,st=0,k=0,nx=0,sd=0,live=0;
const ABRR=W.ABRR={n(){return live},
 load(){if(st||typeof W.Image!=='function'||!W.document||!W.document.createElement)return;st=1;const i=new W.Image();i.onload=()=>{im=i;if(W.IMGB&&IMGB.ok())IMGB.get(i).then(b=>{im=b}).catch(()=>{})};i.onerror=()=>{st=0};i.src=J.SRC},
 // új pamacs mindkét fúvókából, a tolással szemközti oldalon
 emit(V,s){const lw=V.lw;let p=lw(0,0);const ox=p[0],oy=p[1];p=lw(0,1);const dx=(p[0]-ox)*s,dy=(p[1]-oy)*s,l=Math.hypot(dx,dy);if(!(l>1e-6))return;
  for(let i=0;i<D.NOZ.length;i++){p=lw(D.NOZ[i],s*D.NOZ_B);const o=k*6;k=(k+1)%N;P[o]=V.rx+(p[0]-V.cx)/V.K;P[o+1]=(p[1]-V.Ys)/V.K;P[o+2]=dx/l;P[o+3]=dy/l;P[o+4]=i?-1:1;P[o+5]=1e-6}},
 draw(V){const A=W.ABR,s=A&&A.act?A.side:0;if(!s&&!live)return;if(!V.lw||!(V.K>0))return;const dt=V.dt>0?Math.min(V.dt,.1):0;
  if(s){if(s!==sd)nx=0;nx-=dt;if(nx<=0){nx=J.GAP;ABRR.emit(V,s)}}sd=s;if(!im)return;
  const x=V.x,K=V.K,w=J.W*K,h=J.H*K,a0=x.globalAlpha;live=0;x.save();x.globalAlpha=a0*J.A*(J.NIGHT+(1-J.NIGHT)*(V.day>0?Math.min(1,V.day):0));
  for(let o=0;o<N*6;o+=6){if(!(P[o+5]>0))continue;const f=Math.floor(P[o+5]*J.FPS);P[o+5]+=dt;if(P[o+5]>=LIFE){P[o+5]=0;continue}live++;const c=P[o+2],n=P[o+3],m=P[o+4],X=V.cx+(P[o]-V.rx)*K,Y=V.Ys+P[o+1]*K;
   x.save();x.transform(c,n,-n*m,c*m,X,Y);x.drawImage(im,f%J.NX*J.FW,(f/J.NX|0)*J.FH,J.FW,J.FH,-J.X0*w,-h/2,w,h);x.restore()}
  x.restore()}
};
if(W.on)on('world.front',V=>{try{if(!(W.JTN&&JTN.baking))ABRR.draw(V)}catch(e){if(W.DBG)DBG.err='légsugár: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
