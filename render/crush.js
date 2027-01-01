/* render/crush.js – v8.10: a fúrófej előtt örvénylő zúzalék (CRSH). A régi, éles szélű, egyszínű árnyék helyett:
   • lágy szélű, szemcsés zúzalékpárna, amely a fej körvonalát követi, és a csúcstól a két oldal felé folyik;
   • kőszemek, amelyek a fej forgásával együtt keringenek körülötte, és közben hátrafelé sodródnak. A fej mögé kerülő szem eltűnik, a fej előtt átmenő
     elhalványul, így a vágóéleket semmi nem takarja.
   A képek kőzetszínenként egyszer sülnek; képkockánként nincs foglalás. Hívja: js/grind.js (GRD.world). Számok: data/crush.js. */
(function(W){
'use strict';
const D=W.CRUSH;if(!D)return;
const h=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)},cl=(v,a,b)=>v<a?a:v>b?b:v,TAU=Math.PI*2,C=new Map(),mk=(w,k)=>{const c=document.createElement('canvas');c.width=w;c.height=k;return c};
function bake(b){const Z=D.SHEET,c=mk(Z.PX*Z.ROT,Z.PX*Z.KIND),x=c.getContext('2d'),p=mk(Z.PAD,Z.PAD),y=p.getContext('2d');if(!x||!y)return null;
 for(let k=0;k<Z.KIND;k++)for(let r=0;r<Z.ROT;r++)W.GRD.stone(x,(r+.5)*Z.PX,(k+.5)*Z.PX,Z.PX*.38,k*17+3,b,r/Z.ROT*TAU);
 const R=Z.PAD/2;y.fillStyle='rgb('+(b[0]*.3|0)+','+(b[1]*.27|0)+','+(b[2]*.25|0)+')';y.fillRect(0,0,Z.PAD,Z.PAD);
 for(let i=0;i<Z.SPECK;i++){const f=.18+h(i+9)*.75,q=1+h(i+5)*3.4;y.fillStyle='rgb('+(b[0]*f|0)+','+(b[1]*f|0)+','+(b[2]*f|0)+')';y.beginPath();y.arc(h(i)*Z.PAD,h(i+.5)*Z.PAD,q,0,TAU);y.fill()}
 // a perem lágyan elfogy
 y.globalCompositeOperation='destination-in';const g=y.createRadialGradient(R,R,0,R,R,R);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.45,'rgba(0,0,0,.72)');g.addColorStop(.75,'rgba(0,0,0,.24)');g.addColorStop(1,'rgba(0,0,0,0)');y.fillStyle=g;y.fillRect(0,0,Z.PAD,Z.PAD);
 return{c,p}}
let lt=0,ph=0,om=0;
const CRSH={
 // a kőzetszínhez sütött képek; a szín lépcsőzött, mert a réteggel folyamatosan változik
 get(b){const q=D.SHEET.STEP,k=(b[0]/q|0)*4096+(b[1]/q|0)*64+(b[2]/q|0);let v=C.get(k);if(v===undefined){if(typeof document==='undefined'||!W.GRD)return null;if(C.size>=D.SHEET.CACHE)C.clear();v=bake(b);C.set(k,v)}return v},
 // az idő: az áramlás és a keringés fázisa (rt: a fúrás tempója 0..1)
 upd(ts,rt){const dt=lt?cl((ts-lt)/1e3,0,D.DT):0,G=D.GRAIN;lt=ts;if(!(dt>=0))return;ph=(ph+dt*(.6+.8*rt))%4096;om=(om+dt*(G.OM0+G.OM1*rt))%(TAU*64)},
 /* az i. szem helye: o = [s a körvonalon, távolság a felülettől, oldalirányú arány −1..1, elöl van-e (1/0), méret, átlátszóság] */
 grain(i,o){const G=D.GRAIN,u=(ph*(G.V0+G.V1*h(i))+h(i+1))%1,a=om*(1-.35*u)*(i%7?1:.8)+h(i+2)*TAU,sn=Math.sin(a),f=Math.cos(a)>0?1:0,e=Math.abs(sn);
  o[0]=u*G.S_MAX;o[1]=G.D0+h(i+3)*G.D1*(1-.5*u);o[2]=sn;o[3]=f;o[4]=G.R0+h(i+4)*h(i+5)*G.R1;o[5]=cl(u*9,0,1)*cl((1-u)*6,0,1)*(f?.2+.8*e*e*e:e*e*e*e);return o},
 O:new Float64Array(6),
 // M: a gép méteres rendszeréből a képre vivő átalakítás hat száma (js/grind.js mat)
 draw(x,M,cont,b,K,q,rt,ts){const m0=M[0],m1=M[1],m2=M[2],m3=M[3],m4=M[4],m5=M[5];CRSH.upd(ts,rt);const I=CRSH.get(b);if(!I)return false;const A=D.PAD,G=D.GRAIN,Z=D.SHEET,O=CRSH.O;
  const n=A.N[q]||A.N[1],w=ph*A.V*n%1;
  for(let sg=-1;sg<2;sg+=2)for(let i=0;i<=n;i++){const u=(i+w)/(n+1),s=u*A.S_MAX,c=cont(sg*Math.max(s,.001)),R=A.R0+(A.R1-A.R0)*Math.min(1,s),pa=c[0]+c[2]*A.OFF,pb=c[1]+c[3]*A.OFF,r=R*K;x.globalAlpha=A.A*cl(u*8+.35,0,1)*cl((1-u)*4,0,1);x.drawImage(I.p,m0+m2*pa+m4*pb-r,m1+m3*pa+m5*pb-r,r*2,r*2)}
  const m=G.N[q]||G.N[1];for(let i=0;i<m;i++){CRSH.grain(i,O);if(!(O[5]>.02))continue;const c=cont(O[2]<0?-O[0]:O[0]),e=Math.abs(O[2]),pa=c[0]+c[2]*O[1],pb=(c[1]+c[3]*O[1])*e,r=Math.max(1.1,O[4]*K*1.3);x.globalAlpha=O[5];
   x.drawImage(I.c,((i+(om*1.7+i)*2|0)%Z.ROT)*Z.PX,(i%Z.KIND)*Z.PX,Z.PX,Z.PX,m0+m2*pa+m4*pb-r,m1+m3*pa+m5*pb-r,r*2,r*2)}
  x.globalAlpha=1;return true}
};
W.CRSH=CRSH;
})(typeof window!=='undefined'?window:globalThis);
