/* render/wreckfx.js – a gyűrődő gép és a megmaradó roncs képe. A gép festett oldalképéből (SHFX.pic) szeletenként torzítva készül; a kész
   roncs a kövekkel együtt egyetlen sütött kép, amelyet a jelenet vége és az új játék ürege (js/caves.js) is ugyanúgy rajzol. */
(function(W){
'use strict';
const D=W.DOOMDATA,C=W.DOOMC,N=D.N,LN=D.X1-D.X0,PI2=Math.PI*2,h=C.h01;
const T=new Float32Array(N*3),TF=new Float32Array(N*3);C.crumple(TF,N,1,7);
let pic=null,rocks=null,rk='',tick=0;const R=[];
const cv=(w,q)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(q));return c};
// tartalék: a játék saját géprajza, ha a festett oldalkép nem érhető el (Pixi nélkül)
function live(){const k=D.PPM,c=cv(LN*k,2*D.HALF*k),x=c.getContext('2d');if(!x)return null;x.translate(-D.X0*k,D.HALF*k);x.scale(k,k);try{mach(x,{glow:0,ts:0,ph:0,sp:0,sk:0,dr:false,act:false,lit2:false,lw:(a,b)=>[a,b],GL:[],lamp(){},dep:0,heat:0,ht:S.u.f,stroke:0,trk:0,pv:0,grip:1,hyd:0,alarm:false,brk:0,bkT:0})}catch(e){return null}return c}
const WR={T,
 prep(){pic=null;try{SHFX.open();pic=SHFX.pic()}catch(e){}if(!pic)pic=live()},
 // a gép szeletekben, a gép méteres rendszerében; u: gyűrődés 0..1, soot: a végső roncs kormossága 0..1
 body(x,u,soot){const o=u>=1?TF:C.crumple(T,N,u,7),sw=LN/N,L=C.len(u),hh=D.HALF;
  for(let i=0;i<N;i++){const q=o[i*3],dy=o[i*3+1]*(1-soot*.2),c=o[i*3+2],xa=(D.X0+i*sw-D.X1)*L+D.X1,w=sw*L+.03,H=hh*q*(1+(h(i,6)-.5)*c*.25);
   if(pic)x.drawImage(pic,i*pic.width/N,0,pic.width/N,pic.height,xa-.015,dy-H,w,H*2);else{const r=(W.SHFX?SHFX.rad(D.X0+(i+.5)*sw):1.8)*H/hh;x.fillStyle=i%2?'#7a4a2c':'#8d5a36';x.fillRect(xa-.015,dy-r,w,2*r)}}
  return o},
 // ráncok és korom az aktuális kép fölé; csak a gép képpontjait színezi, ha külön vásznon fut (atop)
 folds(x,o,u,k){const sw=LN/N,L=C.len(u);for(let i=0;i<N;i++){const c=o[i*3+2],r=(W.SHFX?SHFX.rad(D.X0+(i+.5)*sw):1.8)*o[i*3],xa=(D.X0+i*sw-D.X1)*L+D.X1,dy=o[i*3+1];if(!(r>.05)||c<.05)continue;
   x.globalAlpha=Math.min(.82,c*k*(.35+.6*h(i,7)));x.fillStyle='#050302';x.fillRect(xa,dy-r,sw*L+.02,2*r);if(h(i,8)>.62){x.globalAlpha=c*.5;x.fillStyle='#e8c9a4';x.fillRect(xa,dy-r*.96,.05,1.9*r)}}x.globalAlpha=1},
 // hat különböző kőtömb a réteg színével
 rocks(d){let k='';try{k=layer(Math.max(0,d))[4]}catch(e){}if(rocks&&rk===k)return rocks;rk=k;rocks=[];if(!W.SHK)return rocks;SHK.cols(d);for(let i=0;i<D.RK_IMG;i++){const c=cv(96,96),x=c.getContext('2d');if(!x)continue;SHK.rock(x,48,48,44,h(i,2)*6,i*13.7+3,1);rocks.push(c)}return rocks},
 // a kövek végső helye a roncs körül; o: a tömb (x, y a gép orrához, méret, szög, esés kezdete, esési út, kép), w = {a,g,s}
 LAY:8,layout(o,w,sd){const c=Math.cos(w.a),s=Math.sin(w.a),v=Math.abs(s)>.7;/* függőleges gépnél a kövek zöme a felső vége fölött torlódik */
  for(let i=0;i<D.ROCKS;i++){const q=i*WR.LAY,b=h(i,sd+11),r2=h(i,sd+12),z=D.RK[0]+(D.RK[1]-D.RK[0])*h(i,sd+13)*(i%3?.75:1);let a,l;
   if(v){if(i%5<2){a=s>0?-9.6-3.4*b:.2+3*b;l=(r2-.5)*3.2}else{a=-1.5-9*b;l=(i&1?1:-1)*(1+.9*r2)}}else{a=-.4-11.6*(i+b)/D.ROCKS;l=0}
   o[q]=c*a*w.s-s*l*w.s;o[q+1]=v?s*a*w.s+c*l*w.s:s*a*w.s+(i%3===0?1.45+.3*r2:i%3===1?-1.95+.7*r2:-1.5+2.2*r2)*w.s;
   o[q+2]=z*w.s*(v?i%5>=2?.72:1:i%3===2?.55:.8);o[q+3]=h(i,sd+14)*PI2;o[q+4]=D.FALL_S+h(i,sd+15)*2.3+(i%3)*.12;o[q+5]=v?D.DROP[0]+(D.DROP[1]-D.DROP[0])*h(i,sd+16):.8+1.6*h(i,sd+16);o[q+6]=i%D.RK_IMG;o[q+7]=0}return o},
 // a gép kész roncsa egy képen, a gép rendszerében
 _w:null,wreck(){if(WR._w)return WR._w;if(!pic)WR.prep();const k=D.PPM,c=cv(LN*k,(2*D.HALF+1.4)*k),x=c.getContext('2d');if(!x)return null;x.translate(-D.X0*k,(D.HALF+.7)*k);x.scale(k,k);const o=WR.body(x,1,1);x.globalCompositeOperation='source-atop';x.globalAlpha=.42;x.fillStyle='#0a0604';x.fillRect(D.X0,-3,LN,6);WR.folds(x,o,1,1);
  // kiszakadt lemezek: sötét lyukak világos, tépett éllel
  for(let i=0;i<6;i++){const a=-11.8+i*1.75+h(i,21),b=(h(i,22)-.5)*1.5,r=.3+.5*h(i,23);x.beginPath();for(let j=0;j<9;j++){const g=j/9*PI2,m=r*(.6+.6*h(i*9+j,24));j?x.lineTo(a+Math.cos(g)*m*1.3,b+Math.sin(g)*m):x.moveTo(a+Math.cos(g)*m*1.3,b+Math.sin(g)*m)}x.closePath();x.globalAlpha=.95;x.fillStyle='#030202';x.fill();x.globalAlpha=.5;x.lineWidth=.06;x.strokeStyle='#c98a55';x.stroke()}
  x.globalAlpha=1;x.globalCompositeOperation='source-over';return WR._w=c},
 drop(){WR._w=null;R.length=0;pic=null},
 // parázsló rések (élő, kevés fényfolt): t mp a jelenetben vagy a játékidő
 ember(x,t,k){if(!W.NUKFX||!NUKFX.glow)return;x.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const f=.55+.45*Math.sin(t*(.9+h(i,31))+i*2.1);NUKFX.glow(x,i%3?2:3,-10.4+i*1.5,(h(i,32)-.5)*1.3,.9+.5*h(i,33),.35+.3*h(i,34),k*f)}x.globalAlpha=1;x.globalCompositeOperation='source-over'},
 // a megmaradt roncs az üregében: egyetlen kép (roncs + kövek). Minden roncsnak saját képe van a tárban (R), a sírkő adata (w) szerint:
 // több látható roncsnál is csak egyszer sül. A tár KEEP képnél nagyobbra nem nő, a legrégebben rajzolt esik ki.
 kept:()=>R.length,
 bake(w,wx,wd){const b=WR.wreck(),r=13*w.s,p=D.PPM,c=b&&cv(2*r*p,2*r*p),y=c&&c.getContext('2d');if(!y)return null;
  const ox=Math.cos(w.a)*6*w.s,oy=Math.sin(w.a)*6*w.s;y.translate(r*p,r*p);y.scale(p,p);y.save();y.transform(Math.cos(w.a)*w.s,Math.sin(w.a)*w.s,-Math.sin(w.a)*w.s*w.g,Math.cos(w.a)*w.s*w.g,ox,oy);y.drawImage(b,D.X0,-D.HALF-.7,LN,2*D.HALF+1.4);y.restore();
  y.translate(ox,oy);const o=WR.layout(new Float32Array(D.ROCKS*WR.LAY),w,WR.seed(wx,wd)),I=WR.rocks(wd);for(let i=0;i<D.ROCKS&&I.length;i++)WR.stone(y,I,o,i*WR.LAY,0,0,1,1);return c},
 rest(x,V,w,wx,wd){let e=null;for(let i=0;i<R.length;i++)if(R[i].w===w){e=R[i];break}
  if(!e){if(R.length<D.KEEP)R.push(e={w,c:null,n:0});else{e=R[0];for(let i=1;i<R.length;i++)if(R[i].n<e.n)e=R[i];e.w=w}e.c=WR.bake(w,wx,wd)}
  e.n=++tick;if(e.c){const k=V.K,r=13*w.s,X=V.SX(wx-Math.cos(w.a)*6*w.s),Y=V.SY(wd-Math.sin(w.a)*6*w.s);x.drawImage(e.c,X-r*k,Y-r*k,2*r*k,2*r*k)}},
 seed:(x,d)=>Math.abs(Math.round(x)*7+Math.round(d))%97,
 stone(x,I,o,q,X,Y,k,u){const z=o[q+2]*k*.62,g=o[q+3]+(1-u)*2.4,c=Math.cos(g),s=Math.sin(g),px=X+o[q]*k,py=Y+(o[q+1]-(1-u)*o[q+5])*k;x.transform(c,s,-s,c,px,py);x.drawImage(I[o[q+6]],-z,-z,z*2,z*2);/* vissza, mentés-veremmel nem terhelve */x.transform(c,-s,s,c,-(c*px+s*py),s*px-c*py)}
};
W.WRFX=WR;
})(typeof window!=='undefined'?window:globalThis);
