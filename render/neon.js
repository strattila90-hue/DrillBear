/* render/neon.js – v8.73: a Műhely neonkijelölése (NEON). Terv: docs/TERV_gep_muhely.md, számok és a lap beosztása: data/neon.js (NEOND).
   A daru alatt lógó, élő gépre (render/shopbay.js) a kiválasztott alkatrész előre elkészített, derengő képe kerül: képkockánként egyetlen másolás. Ahol nincs élő jelenet
   (túloldal), ugyanez a kép a Műhely álló gépképére kerül (plate, render/bpmach.js). A lap a Műhely első megnyitásakor töltődik be, a háttérszálon kicsomagolva.
   Innen tudja a Műhely azt is, melyik alkatrészre koppintottak (hit), és hol szálljanak a szikrák fejlesztéskor (spot). Képkockánként nincs foglalás. */
(function(W){
'use strict';
const D=W.NEOND;if(!D)return;W.MODS=W.MODS||[];W.MODS.push('neon');
const Q=D.PX,cl=(v,a,b)=>v<a?a:v>b?b:v,M=new Float64Array(6);/* a gép rendszeréből (m) a vászon képpontjaiba: x tengely, y tengely, kezdőpont */
let BM=null,st=0,bad=0,k0='',t0=0,up=-1e9,live=false,dm=0;
const calm=()=>!!(W.NAT&&NAT.reduced&&NAT.reduced());
function sheet(){if(BM)return BM;if(st||bad>3||typeof W.Image!=='function')return null;st=1;const i=new W.Image();i.decoding='async';i.onerror=()=>{st=0;bad++};
 i.onload=()=>{const ok=b=>{BM=b;if(typeof tab!=='undefined'&&tab===1&&W.WBAY&&!WBAY.live()&&W.BPD)BPD.paint()};if(W.IMGB&&IMGB.ok())IMGB.get(i).then(ok,()=>ok(i));else ok(i)};i.src=D.SRC;return null}
// a motor képe a szintje szerint vált, a többi alkatrészé állandó
const DK=['d0','d1','d2','d3','d4'];function eng(){let k=0;try{k=W.PBDATA.ENG[cl(ERA('d'),0,W.PBDATA.ENG.length-1)]}catch(e){}return DK[cl(k|0,0,4)]}
const spr=k=>D.SPR[k==='d'?eng():k];
// a kiválasztott alkatrész; '' a teljes gép
const sel=()=>{const B=W.BP;return B&&!B.all&&B.sub==='g'&&spr(B.sel)?B.sel:''};
const put=(x,p)=>x.drawImage(BM,p[0],p[1],p[2],p[3],p[4],p[5],p[2]/Q,p[3]/Q);
const NEON=W.NEON={D,n:0,sel,sheet,
 ready(){return!!sheet()},
 // a derengés fényereje t (ms) pillanatban: kigyulladás, lassú lélegzés, fejlesztéskor rövid felizzás (0 … 1+UP_A)
 a(t,q){if(q)return 1;const P=D.PULSE,i=cl((t-t0)/1e3/D.IN_S,0,1),u=cl((t-up)/1e3/D.UP_S,0,1);return i*(P[0]+P[1]*Math.sin(t/1e3*6.2832/P[2]))+(u<1?(1-u)*(1-u)*D.UP_A:0)},
 // a fejlesztés pillanata
 flash(t){up=Number.isFinite(t)?t:W.performance?W.performance.now():0},
 // az élő jeleneten (world.front)
 draw(V){live=true;let p=V.lw(0,0);const ox=p[0],oy=p[1];p=V.lw(1,0);M[0]=p[0]-ox;M[1]=p[1]-oy;p=V.lw(0,1);M[2]=p[0]-ox;M[3]=p[1]-oy;M[4]=ox;M[5]=oy;
  const k=sel(),t=V.ts||0,x=V.x;if(k!==k0){k0=k;t0=t}dm=calm()?k?1:0:cl(dm+(k&&BM?1:-1)*(V.dt||0)/D.IN_S,0,1);if(dm>0){x.globalAlpha=D.DIM*dm;x.fillStyle='#06080e';x.fillRect(0,0,V.w,V.h);x.globalAlpha=1}
  if(!sheet()||!k)return;const a=NEON.a(t,calm()),s=spr(k);x.save();x.transform(M[0],M[1],M[2],M[3],M[4],M[5]);x.imageSmoothingEnabled=true;
  x.globalAlpha=cl(a,0,1);put(x,s);if(a>1){x.globalCompositeOperation='lighter';x.globalAlpha=cl(a-1,0,1);put(x,s)}x.restore();NEON.n++},
 // az álló gépképre: c a rajz vászna, x0, y0 a bal felső sarka (gép-m), P képpont/m; igaz, ha a kijelölést ez adja
 plate(c,x0,y0,P){const x=c&&c.getContext&&c.getContext('2d');if(!x)return false;live=false;const k=sel();if(k&&!sheet())return true;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);if(k){x.setTransform(P,0,0,P,-x0*P,-y0*P);put(x,spr(k));x.setTransform(1,0,0,1,0,0)}return true},
 // melyik alkatrész van a gép (a, b) pontján (m): a legkisebb ilyen; '' a gépen kívül
 part(a,b){let k='',m=1/0;const e=eng();for(const n in D.SPR){if(n[0]==='d'&&n!==e)continue;const s=D.SPR[n],d=D.PAD-D.TAP*.5,w=s[2]/Q,h=s[3]/Q;if(a>s[4]+d&&a<s[4]+w-d&&b>s[5]+d&&b<s[5]+h-d&&w*h<m){m=w*h;k=n[0]}}return k},
 // a vászon (X, Y) képpontja (az élő jelenet vetítésével) a gép melyik alkatrésze
 at(X,Y){const q=M[0]*M[3]-M[1]*M[2];if(!live||!(Math.abs(q)>1e-9))return'';const x=X-M[4],y=Y-M[5];return NEON.part((x*M[3]-y*M[2])/q,(y*M[0]-x*M[1])/q)},
 // egy alkatrész közepe a vásznon; o: [x, y]
 mid(k,o){const s=spr(k);if(!s||!live)return false;const a=s[4]+s[2]/Q/2,b=s[5]+s[3]/Q/2;o[0]=M[4]+a*M[0]+b*M[2];o[1]=M[5]+a*M[1]+b*M[3];return true}
};
if(W.on)on('world.front',V=>{if(typeof tab==='undefined'||tab!==1)return;try{if(W.WBAY&&WBAY.live()&&V.lw)NEON.draw(V)}catch(e){if(W.DBG)DBG.err='neon: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
