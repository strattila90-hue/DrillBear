/* render/depot2/rigob.js – Depó 4: a gép ferde oldalnézete (D2O3): a játék térbeli modelljéből (JTN.iso, ob mód) két réteg: a futómű mind a négy lánctalppal és a test
   a tetejével, hátfalával. Az oldallap a helyén marad, a mélység hátrafelé jobbra és felfelé látszik. Számok: data/depot2.js RIG.OB, alakok: data/jturn.js.
   Csak sütéskor fut (render/depot2/rig.js). A gép rendszere: a előre, b lefelé, z a néző felé, méter. */
(function(W){
'use strict';
const D=W.DEPOT2,K=W.D2K;let J=null;/* data/jturn.js később töltődik be */if(!D||!K||!D.RIG.OB)return;
const O=D.RIG.OB,C=O.C,TAU=Math.PI*2;
// a hossztengelyre merőleges metszet: szuperellipszis a ferde nézetben
function ring(x,a,h0,h1,z,n,li){const my=(h0+h1)/2-li,hy=(h1-h0)/2;for(let j=0;j<=40;j++){const t=j/40*TAU,c=Math.cos(t),e=Math.sin(t),Z=z*Math.sign(c)*Math.pow(Math.abs(c),2/n),Y=my+hy*Math.sign(e)*Math.pow(Math.abs(e),2/n);x[j?'lineTo':'moveTo'](a+(Z-C[2])*C[0],Y+(Z-C[2])*C[1])}x.closePath()}
// tömör belső a test mögé: a gyűrűk, illesztések közt ne lássunk át a gépen
function core(x,S,n,li,f){for(let i=0;i+1<S.length;i++){const p=S[i],q=S[i+1],m=Math.max(1,Math.ceil((q[0]-p[0])/.05));for(let k=0;k<=m;k++){const u=k/m;x.fillStyle=f;x.beginPath();ring(x,p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,p[2]+(q[2]-p[2])*u,p[3]+(q[3]-p[3])*u,n,li);x.fill()}}}
const M={
 /* a két réteg k képpont/m léptékkel, w x h méretben, a gép origója e. A shot() csak a felvételt kéri, a pass() egy-egy menetet rajzol (külön képkockában,
    hogy ne akadjon): 0 futómű, 1 test, 2 a tető tárgyai. Hamis, ha a modell nem rajzolható, vagy közben új felvétel készült.
    v8.53: egy menet is több képkocka (a világ vásznának darabjai, majd a tömör belső): 2, amíg van hátra */
 shot(T,k,w,h,e,draw,OUT){J=W.JTDATA;if(!J)return null;const t=K.mk(w,h);if(!T.iso(t,k,e,draw,OUT,true))return null;return{T,t,k,w,h,e,n:T.caps,up:K.mk(w,h),lo:K.mk(w,h),i:0/* a menet következő darabja */,li:NaN/* a belsőre váró menet emelése */}},
 pass(q,only){const{T,k,w,h,e}=q,L=q.lo.getContext('2d'),U=q.up.getContext('2d');if(Number.isFinite(q.li)){const l=q.li;q.li=NaN;M.fill(U,q,l);return true}if(T.caps!==q.n)return false;
  const at=x=>x.setTransform(k,0,0,k,e[0],e[1]),raw=x=>{x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over'};
  const r=T.iso(q.t,k,e,null,null,{c:C,only,tile:q.i,pass(i,v,cap,S,l){
   if(i===0){raw(L);L.drawImage(v,0,0,w,h,0,0,w,h);// a lánctalpak közti sötét belső
    L.globalCompositeOperation='destination-over';at(L);for(const s of[1,-1])for(const q of J.TRK){for(const v of[J.TRK_Z[1],(J.TRK_Z[0]+J.TRK_Z[1])/2,J.TRK_Z[0]]){const m=.09,b0=J.TRK_B[0]+m,b1=J.TRK_B[1]-m,r=(b1-b0)/2,z=s*v-C[2];L.fillStyle='#0d0b0a';L.beginPath();L.roundRect(q[0]+m+z*C[0],b0+z*C[1],q[1]-q[0]-2*m,2*r,r);L.fill()}}raw(L);return}
   raw(U);U.drawImage(v,0,0,w,h,0,0,w,h);if(i===2){M.post(U,cap,S,l,k,e);return}
   M.back(U,l,at);raw(U);M.roof(U,l,at);raw(U);q.li=l}});
  if(r===2){q.i++;return 2}q.i=0;return r&&Number.isFinite(q.li)?2:r},
 // tömör belső a test mögé
 fill(U,q,l){U.globalCompositeOperation='destination-over';U.setTransform(q.k,0,0,q.k,q.e[0],q.e[1]);core(U,J.GEAR,2,l,'#17120e');core(U,J.FLANGE,J.FLANGE_N,l,'#241b15');core(U,J.FRONT,J.FRONT_N,l,'#1a1613');core(U,J.BEL,J.BEL_N,l,'#14100e');core(U,J.REAR,J.REAR_N,l,'#1b1816');core(U,[[-1.3,-1.8,1.8,1.8],[-1.1,-1.95,1.95,1.95]],2,l,'#17120e');U.setTransform(1,0,0,1,0,0);U.globalCompositeOperation='source-over'},
 // a tető kész lemezképe a páncélszint színével; a hátfal
 roof(x,li,at){const i=M.ton('roof');for(const q of O.ROOF){at(x);const a=q[1],y=q[2]-li;x.transform(1,0,-C[0],-C[1],a+(q[3]-C[2])*C[0],y+(q[3]-C[2])*C[1]);x.save();x.beginPath();x.rect(q[0]-a,0,a-q[0],2*q[3]);x.clip();if(i){const s=i.width/O.ROOF_L;x.drawImage(i,q[4]*s,0,(a-q[0])*s,i.height,q[0]-a,0,a-q[0],2*q[3])}else{x.fillStyle='#4a4641';x.fillRect(q[0]-a,0,a-q[0],2*q[3])}x.restore()}},
 // a hátfal: a képe a metszet alakjára vágva, a mélység irányában
 back(x,li,at){const i=M.ton('mback','#cfc6ba'),b=O.BACK,s=J.REAR;if(!i)return;at(x);x.save();
  // a letört él: hátrafelé egyre világosabb gyűrűk, lentről árnyékban
  const rf=M.ton('roof'),p=rf&&x.createPattern?x.createPattern(rf,'repeat'):null,f=x.createLinearGradient(0,-1.9-li,0,1.6-li);if(p&&p.setTransform&&W.DOMMatrix){const z=O.ROOF_L/rf.width;p.setTransform(new W.DOMMatrix([z,0,0,z,0,0]))/* v8.54: lemezelt él a sima szürke folt helyett */;f.addColorStop(0,'rgba(190,180,165,.28)');f.addColorStop(.4,'rgba(20,16,12,.25)');f.addColorStop(1,'rgba(8,6,5,.72)')}else{f.addColorStop(0,'#5c574f');f.addColorStop(.45,'#3a3631');f.addColorStop(1,'#1a1714')}
  x.beginPath();for(let k=10;k>=0;k--){const u=k/10,e=v=>s[0][v]+(s[1][v]-s[0][v])*u;ring(x,e(0),e(1),e(2),e(3),J.REAR_N,li)}if(p&&W.DOMMatrix){x.fillStyle=p;x.fill()}x.fillStyle=f;x.fill();x.beginPath();ring(x,s[0][0],s[0][1],s[0][2],s[0][3],J.REAR_N,li);x.clip();
  x.transform(C[0],C[1],0,1,b[0]-C[2]*C[0],b[1]-li-C[2]*C[1]);x.scale(-1,1);x.drawImage(i,-b[2]*.38,-b[3]*.36,b[2]*.76,b[3]*.72);x.restore()},
 // egy lemezkép a páncélszint színével
 ton(k,f){const i=K.I[k];if(!i)return null;const c=K.mk(i.width,i.height),g=c.getContext('2d'),L=W.LVCOL&&W.LVCOL.MAT[S.u.h]||null;g.drawImage(i,0,0);g.globalCompositeOperation='multiply';g.fillStyle=f||O.TONE;g.fillRect(0,0,c.width,c.height);if(L){g.globalAlpha=D.RIG.TINT;g.fillStyle='#'+L.mul.toString(16).padStart(6,'0');g.fillRect(0,0,c.width,c.height);g.globalAlpha=1}return c},
 // kémények, árboc: a felvételből, a helyükön (z = 0)
 post(x,cap,S,li,k,e){for(const q of J.ISO_POST){const W0=q[1]*2,X=q[0]-q[1]-C[2]*C[0],Y=q[2]-li-C[2]*C[1];x.drawImage(cap,(q[0]-q[1])*S.s+S.ox,(q[2]-li)*S.s+S.oy,W0*S.s,(q[3]-q[2])*S.s,X*k+e[0],Y*k+e[1],W0*k,(q[3]-q[2])*k)}}
};
W.D2O3=M;
})(typeof window!=='undefined'?window:globalThis);
