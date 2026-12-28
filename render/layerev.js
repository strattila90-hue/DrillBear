/* render/layerev.js – a réteghelyzetek képe (LEVR, v7.99): a gép körül feltörő gőz, remegő kristályok, oldalazó áramlat.
   Csak olvas az állapotból (LEV). A gőzpamacs egyszer sül; képkockánként nincs új objektum. A kristály és az áramlat rajza: render/signs.js (SGNR). */
(function(W){
'use strict';
const D=W.LAYEREV,F=D.FX,Z=[0,0,0];
const h=n=>{const s=Math.sin(n*12.9898+4.1)*43758.5453;return s-Math.floor(s)};
let pf=null;
function puff(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(250,244,234,.9)');g.addColorStop(.5,'rgba(226,214,200,.42)');g.addColorStop(1,'rgba(200,186,170,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return c}
const still=()=>!!(W.NAT&&NAT.reduced&&NAT.reduced());
const R={
 // gőz: a fejnél és a járat falán tör ki, a járatban fölfelé száll; k: erősség, b: a kitörés hátralévő aránya
 steam(V,k,b){if(!pf)pf=puff();const x=V.x,K=V.K,T=V.ts/1000,n=Math.round(F.N*Math.min(1,.25+k+b)),sp=1+2.2*b;x.save();
  for(let i=0;i<n;i++){const L=F.LIFE*(.7+.6*h(i+40)),u=T*sp/L+h(i),f=u-Math.floor(u),q=Math.floor(u)*7+i,s=h(q+3)<.5?-1:1,r=(F.R[0]+(F.R[1]-F.R[0])*f)*(1+.8*b)*K;
   const X=V.cx+s*(F.SPR*(1-.35*f)+.5*Math.sin(f*7+i))*K,Y=V.SY(V.ry-(h(q+9)*5+F.RISE*sp*f)+1.5);
   x.globalAlpha=Math.min(1,.2+k*.75+b)*Math.sin(Math.PI*Math.min(1,f+.05));x.drawImage(pf,X-r,Y-r,2*r,2*r)}x.restore()},
 // három kristály hull a gépre
 shard(V,q){const c=SGNR.sprite(),P=c.height,K=V.K,x=V.x,f=1-q;x.save();for(let i=0;i<3;i++){const z=(2.6-.5*i)*K,X=V.cx+(i-1)*1.5*K,Y=V.SY(V.ry-3.5-F.SHARD_H*(1-f*f)*(1+.2*i));x.save();x.translate(X,Y);x.rotate(Math.PI+(i-1)*.5+f*(i-1));x.globalAlpha=Math.min(1,q*4);x.drawImage(c,P*(i%3),0,P,P,-z/2,-z,z,z);x.restore()}x.restore()},
 back(V){if(!V||!(V.K>0)||!W.LEV||!W.SGNR||!LEV.z||!LEV.live()||V.ry<1)return;const z=LEV.z,a=LEV.k==='reso'?LEV.lv():0;Z[0]=z[0]+(still()?0:.16*a*Math.sin(V.ts/1000*2*Math.PI*F.HZ));Z[1]=z[1];Z[2]=z[2];SGNR.crys(V,Z)},
 front(V){if(!V||!(V.K>0)||!W.LEV)return;if(LEV.burst>0||LEV.k==='steam'&&LEV.o.p>0)R.steam(V,LEV.k==='steam'?LEV.lv():0,LEV.burst/F.BURST_S);
  if(LEV.shard>0&&W.SGNR)R.shard(V,LEV.shard/F.SHARD_S);
  if(LEV.k==='drift'&&W.SGNR)SGNR.wind(V,F.FLOW*LEVC.flow(LEV.t,LEV.dir)/D.DRIFT.C,V.dt||0)}
};
W.LEVR=R;
if(W.on){on('world.back',V=>{try{R.back(V)}catch(e){if(W.DBG)DBG.err='réteghelyzet rajz: '+(e.message||e)}});on('world.front',V=>{try{R.front(V)}catch(e){if(W.DBG)DBG.err='réteghelyzet rajz: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
