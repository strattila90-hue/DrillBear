/* Drill Up – v7.25.1: a gép szerkezeti elemeinek hőizzása (bekötés). A képletek: core/physics/glow.js (GLOWP), az adatok: data/glow.js.
   • Hőforrás: a TEMP műszer értéke (calc().Tm – mélységi hő, lávában és vulkán mellett VOL.tm), a fejnél a vágóél hőmérséklete (S.gm.ct) is.
   • Elemek: 0 fej, 1 test és páncél, 2 lánctalp, 3 futómű-váz – mind saját hőtehetetlenséggel, fokozatosan izzik (525 °C felett).
   • GLW.snap(T) (v7.25.2, Tesztüzem): azonnal T °C minden elemen. GLW.force(T) diagnosztikai horog (nem mentődik): bármely hőfok kipróbálható; NaN = ki.
   • Zero-GC: az állapot előre lefoglalt Float32Array; a színek (Pixi-szám és CSS-szöveg) egyszer, betöltéskor készülnek.
   Kimenet: GLW.A[i] erősség (0…AMT_MAX), GLW.hex(i) / GLW.css(i) szín; a rajzolók (js/gfxmach.js, js/tbm.js) olvassák. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('glow');
const K=W.GLOWDATA,N=4,NC=64;
// színskála (data/bridge.js IRON, ha nincs: vörös -> sárga -> fehér)
const IR=(W.BRIDGEDATA&&W.BRIDGEDATA.IRON)||[[120,0,0],[240,110,20],[255,190,40],[255,250,200]];
const HEX=new Uint32Array(NC),CSS=new Array(NC);
for(let i=0;i<NC;i++){const q=i/(NC-1)*(IR.length-1),j=Math.min(IR.length-2,Math.floor(q)),f=q-j,c=[0,0,0];for(let k=0;k<3;k++)c[k]=Math.round(IR[j][k]+(IR[j+1][k]-IR[j][k])*f);
 HEX[i]=(c[0]<<16)|(c[1]<<8)|c[2];CSS[i]='rgb('+c[0]+','+c[1]+','+c[2]+')'}
const GLW={TE:new Float32Array(N).fill(K.T_AMB_C),A:new Float32Array(N),C:new Float32Array(N),fT:NaN,tm:K.T_AMB_C,co:null,on:false,
 // diagnosztika: kényszerített környezeti hőmérséklet (°C); NaN / null = a valódi érték
 force(t){GLW.fT=t==null?NaN:+t;return GLW.fT},
 /* v7.25.2 Tesztüzem: azonnali hőfok – a környezet kényszerítve, és minden elem rögtön ezen a hőn (a hőtehetetlenség kimarad); NaN / null = ki */
 snap(t){const P=W.GLOWP,v=GLW.force(t);if(!P||!Number.isFinite(v))return v;let any=false;for(let i=0;i<N;i++){GLW.TE[i]=P.T(v);const a=P.amt(GLW.TE[i]);GLW.A[i]=a>K.MIN?a:0;GLW.C[i]=P.col(GLW.TE[i]);if(GLW.A[i]>0)any=true}GLW.on=any;GLW.tm=v;return v},
 // a környezeti hőmérséklet (°C) a TEMP műszer forrásából
 env(){if(Number.isFinite(GLW.fT))return GLW.fT;let t=K.T_AMB_C;try{if(typeof calc==='function'&&typeof mkCalc==='function'){if(!GLW.co)GLW.co=mkCalc();const c=calc(GLW.co);if(c&&Number.isFinite(c.Tm))t=c.Tm}}catch(e){}return t},
 // képkockánként: dt (s), ts (s)
 upd(dt,ts){const P=W.GLOWP;if(!P)return;const te=GLW.env();GLW.tm=te;let ct=te;try{if(!Number.isFinite(GLW.fT)&&S.gm&&Number.isFinite(S.gm.ct)&&S.gm.ct>ct)ct=S.gm.ct}catch(e){}
  let any=false;for(let i=0;i<N;i++){GLW.TE[i]=P.lag(GLW.TE[i],i===0?ct:te,dt,K.TAU_S[i]);const a=P.amt(GLW.TE[i])*P.shim(ts,i);GLW.A[i]=a>K.MIN?a:0;GLW.C[i]=P.col(GLW.TE[i]);if(GLW.A[i]>0)any=true}
  GLW.on=any},
 // a betöltött / új játékban azonnal a környezet hőmérséklete (nincs „felmelegedés” induláskor)
 reset(){const t=GLW.env();for(let i=0;i<N;i++){GLW.TE[i]=t;GLW.A[i]=0}},
 ix(i){const c=GLW.C[i|0];return Math.max(0,Math.min(NC-1,Math.round((Number.isFinite(c)?c:0)*(NC-1))))},
 hex(i){return HEX[GLW.ix(i)]},
 css(i){return CSS[GLW.ix(i)]}
};
W.GLW=GLW;
if(typeof W.on==='function'){let t0=0;W.on('frame',dt=>{try{t0+=dt>0&&dt<1?dt:0;GLW.upd(dt,t0)}catch(e){if(W.DBG)DBG.err='glow: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
