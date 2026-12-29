/* render/shieldfx.js – a gép festett oldalképe és testének alakja az összeroppanás rajzához (render/crushfx.js). v7.65: a hőkamera megszűnt. */
(function(W){
'use strict';
// a géptest fél magassága az x helyen; v8.02-től a fúrófej domború: az alakja a térbeli gépé (data/jturn.js CONE), a kép szélénél (HF) levágva
const HF=1.98,CN=W.JTDATA&&W.JTDATA.CONE||[[-1.7,1.8],[.72,.01]],N=CN.length,NX0=CN[0][0],NX1=CN[N-1][0];
function nose(x){for(let i=1;i<N;i++)if(x<=CN[i][0]){const a=CN[i-1],b=CN[i];return Math.min(HF,a[1]+(b[1]-a[1])*(x-a[0])/Math.max(1e-6,b[0]-a[0]))}return 0}
/* v8.20: ha a gépen zárva van a páncélhüvely (render/jacket.js), a jelenetek képe is azt mutatja; zs: a mostani kép ilyen-e */
let zs=false;const shut=()=>!!(W.JKT&&W.MX&&MX.cl>.5&&JKT.src());
const rad0=x=>x<-13.72?0:x<-13.1?1.2+(x+13.72)*.97:x<-5.55?1.8:x<-4.7?1.45:x<NX0?1.8:x<NX1?nose(x):0,rad=x=>!zs||x>=NX0?rad0(x):x<-14?0:Math.min(x<-4.35?1.9:HF,1.18+(x+14.45)*.95);
// a test sokszöge, majd a fejé (a festett vállgyűrűvel együtt)
function hull(x){x.beginPath();if(zs){x.moveTo(-14,-HF);x.lineTo(NX0,-HF)}else{x.moveTo(-13.68,-1.25);x.lineTo(-13.08,-1.87);x.lineTo(-1.9,-1.87);x.lineTo(-1.8,-HF);x.lineTo(NX0,-HF)}for(let i=0;i<N;i++)x.lineTo(CN[i][0]+.03,-Math.min(HF,CN[i][1]+.03));for(let i=N-1;i>=0;i--)x.lineTo(CN[i][0]+.03,Math.min(HF,CN[i][1]+.03));x.lineTo(NX0,HF);if(zs)x.lineTo(-14,HF);else{x.lineTo(-1.8,HF);x.lineTo(-1.9,1.87);x.lineTo(-13.08,1.87);x.lineTo(-13.68,1.25)}x.closePath()}
let shot=null,sk='';
// a játék festett oldalképe a gépről, a pajzson belüli rész; a szint vagy a festés változásakor készül újra
// felvétel járatban haladó gépről: nincs megemelve, a talpak behúzva, az aknaajtó zárva
function iso(J,t,k){const T=W.TBM,m0=W.mach||mach,L=T?T.LIFT:0,f=(x,o)=>{const u=T?T.u:0;if(T)T.u=0;try{m0(x,Object.assign({},o,{dep:1}))/* másolat: a futómű a rajz végén olvassa ki */}finally{if(T)T.u=u}};const Q=W.JKT,qf=Q?Q.fx:null;zs=shut();if(Q)Q.fx=zs?1:0;if(T)T.LIFT=0;try{return J.iso(t,k,[t.width/2,t.height/2],f,W.OUTL||OUTL)}finally{if(T)T.LIFT=L;if(Q)Q.fx=qf}}
function cut(J){const S=J.S,B=[-14,-2,1,2],w=Math.round((B[2]-B[0])*S.s),h=Math.round((B[3]-B[1])*S.s);if(!(w>8&&h>8))return null;const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.save();x.scale(S.s,S.s);x.translate(-B[0],-B[1]);hull(x);x.restore();x.clip();x.drawImage(J.cv,B[0]*S.s+S.ox,B[1]*S.s+S.oy,w,h,0,0,w,h);return{c,B,S}}
// ugyanez a kép a kért élességgel (képpont/m); null, ha a térbeli modell nem rajzolható. Csak jelenet elején hívd, nem képkockánként
function side(k){const J=W.JTN,q=W.JTDATA&&W.JTDATA.SRC;if(!J||!J.iso||!J.isoOk||!J.isoOk()||!q)return null;const t=document.createElement('canvas');t.width=Math.ceil((q[2]-q[0])*k)+8;t.height=Math.ceil((q[3]-q[1])*k)+8;const o=iso(J,t,k)?cut(J):null;return o&&o.c}
function snap(){const J=W.JTN,R=W.DRIG,V=W.GFX&&GFX.view;if(!J||!J.iso||!J.isoOk||!J.isoOk()||!V)return;const p=W.PNT&&PNT.st?PNT.st():null,k=(R&&R.k?R.k():0)+'|'+(p?p.c+p.s:'')+(shut()?'z':'');if(shot&&sk===k)return;
 const t=document.createElement('canvas');t.width=V.width;t.height=V.height;if(!iso(J,t,40))return;
 const o=cut(J);if(!o)return;shot=o;sk=k}
W.SHFX={rad,side:k=>{try{return side(k)}catch(e){if(W.DBG)DBG.err='shieldfx: '+(e.message||e);return null}},pic:()=>shot?shot.c:null,open(){try{snap()}catch(e){if(W.DBG)DBG.err='shieldfx: '+(e.message||e)}}};
})(typeof window!=='undefined'?window:globalThis);
