/* Drill Up – v7.25.1: a darálás mechanikus rajza (bekötés). Kinematika: core/physics/grindmech.js (GRMP), adat: data/grindmech.js.
   Egy hajtáslánc a fej valódi szögsebességéből (SPIN.om, tehetetlenséggel – megálláskor együtt lassul):
     fej (headfx: spirálélek, fogak) -> daráló: két ellentétesen forgó fogas henger a pajzs mögötti betekintő nyílásban ->
     lejtő -> csiga a test alsó csatornájában (a menetek a csiga fázisával haladnak, a darabok a menetek között ülnek) -> farok-garat, kihullás.
   A darabok keletkezése a kifúrt térfogatárammal arányos (ROP · homlokfelület).
   Zero-GC: az állapot egy előre lefoglalt Float32Array, a pontok egy 2 elemű pufferben; képkockánként nincs objektum, tömb vagy closure. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('grindmech');
const K=W.GRMDATA,TAU=2*Math.PI,Q=new Float32Array(2);
const GRM={st:null,
 ens(){if(!GRM.st&&W.GRMP)GRM.st=GRMP.mk();return GRM.st},
 // fúr-e most a gép (a csiga csak ekkor kap új darabot)
 drilling(){try{return S.mode==='drill'&&S.st!=='idle'}catch(e){return false}},
 // képkockánként (dt s)
 upd(dt){const s=GRM.ens();if(!s)return;const P=W.GRMP,om=W.SPIN&&Number.isFinite(SPIN.om)?SPIN.om:0;
  let rop=0;try{rop=W.WOB&&WOB.last?+WOB.last.v:0}catch(e){}const A=W.PHYSDATA?PHYSDATA.FACE_AREA_M2:1.13;
  P.step(s,dt,om,P.rate(rop,A,GRM.drilling()));P.vis(s,dt,om,K.CR_DMAX)},
 // fogas henger: középpont, sugár, fogszám, szög
 cog(x,cx,cy,r,n,a){x.save();x.translate(cx,cy);x.rotate(a);x.beginPath();for(let i=0;i<n*2;i++){const t=i/(n*2)*TAU,q=i%2?r*.78:r;x.lineTo(Math.cos(t)*q,Math.sin(t)*q)}x.closePath();
  x.fillStyle='#8d969f';x.fill();x.strokeStyle='#15161a';x.lineWidth=.035;x.stroke();x.fillStyle='#3a4047';x.beginPath();x.arc(0,0,r*.32,0,TAU);x.fill();
  x.strokeStyle='#c9d0d6';x.lineWidth=.03;x.beginPath();x.moveTo(0,0);x.lineTo(r*.3,0);x.stroke();x.restore()},
 // a rajz a gép hajótest-rendszerében (TBM.post hívja, a test után, a festett Pixi-test fölött is)
 draw(x,o){const s=GRM.ens();if(!s||!o||!o.main)return;const P=W.GRMP,Wn=K.CR_WIN,R=K.CR_ROLL,ch=K.CH,pa=K.PATH;
  x.save();x.lineCap='round';x.lineJoin='round';
  /* v8.71: festett gépen a fogaskerekek és a csiga is festett kép (render/paintbody.js); a törmelék közös */if(W.GMACH&&GMACH.on&&W.PBD&&PBD.on()){PBD.gears(x,s[4]);PBD.auger(x,s[0])}else{
  // 1. daráló: betekintő nyílás, két fogas henger (ellentétes irány), elmosódás nagy fordulaton
  x.fillStyle='#101114';x.strokeStyle='#5a6068';x.lineWidth=.06;x.beginPath();if(x.roundRect)x.roundRect(Wn[0],Wn[1],Wn[2],Wn[3],.12);else x.rect(Wn[0],Wn[1],Wn[2],Wn[3]);x.fill();x.stroke();
  x.save();x.clip();const ph=s[4],bl=s[5];
  GRM.cog(x,R[0][0],R[0][1],K.CR_R,K.CR_N,ph);GRM.cog(x,R[1][0],R[1][1],K.CR_R,K.CR_N,-ph+Math.PI/K.CR_N);
  if(bl>.02){x.globalAlpha=.45*bl;x.fillStyle='#8d969f';for(let i=0;i<2;i++){x.beginPath();x.arc(R[i][0],R[i][1],K.CR_R*.92,0,TAU);x.fill()}x.globalAlpha=1}
  x.restore();
  // 2. lejtő a darálótól a csiga-csatornáig
  x.strokeStyle='#202226';x.lineWidth=.26;x.beginPath();x.moveTo(pa[1][0],pa[1][1]);x.lineTo(pa[2][0],pa[2][1]);x.stroke();
  x.strokeStyle='#3a3f46';x.lineWidth=.14;x.stroke();
  // v8.02: a lejtő eleje rövid, vastagabb hüvely (a kanyarban ebbe csúszik a hátsó vége), a daráló burkolata csavarokkal a falhoz fogva
  const hx=pa[1][0]+(pa[2][0]-pa[1][0])*K.SLEEVE,hy=pa[1][1]+(pa[2][1]-pa[1][1])*K.SLEEVE;x.lineCap='butt';x.strokeStyle='#0c0d10';x.lineWidth=.38;x.beginPath();x.moveTo(pa[1][0]+.2,pa[1][1]-.015);x.lineTo(hx,hy);x.stroke();x.strokeStyle='#4b5058';x.lineWidth=.3;x.stroke();x.strokeStyle='#8d949d';x.lineWidth=.05;x.beginPath();x.moveTo(pa[1][0]+.18,pa[1][1]-.1);x.lineTo(hx,hy-.085);x.stroke();
  for(let i=0;i<8;i++){const bx=Wn[0]+(i%4)*Wn[2]/3,by=i<4?Wn[1]:Wn[1]+Wn[3];x.fillStyle='#0c0d10';x.beginPath();x.arc(bx,by,.055,0,TAU);x.fill();x.fillStyle='#d8b060';x.beginPath();x.arc(bx,by,.035,0,TAU);x.fill()}
  // 3. csiga-csatorna: sötét vályú, tengely, a csiga fázisával hátrafelé haladó menetek
  x.globalAlpha=.86;x.fillStyle='#16171a';x.fillRect(ch[0],ch[1],ch[2],ch[3]);x.globalAlpha=1;
  x.strokeStyle='#5a4a34';x.lineWidth=.05;x.beginPath();x.moveTo(ch[0],ch[1]+ch[3]/2);x.lineTo(ch[0]+ch[2],ch[1]+ch[3]/2);x.stroke();
  const pt=K.PITCH_M,off=s[0]/TAU*pt%pt,nf=Math.ceil(ch[2]/pt)+1,x1=ch[0]+ch[2];x.strokeStyle='#b9a27a';x.lineWidth=K.FLIGHT_W;x.beginPath();
  for(let k=0;k<nf;k++){const fx=x1-(k*pt+off);if(fx<ch[0]+.24||fx>x1)continue;x.moveTo(fx,ch[1]+.02);x.lineTo(fx-.24,ch[1]+ch[3]-.02)}x.stroke();
  // 4. farok-garat
  const e=pa[pa.length-1];x.fillStyle='#2a2c30';x.beginPath();x.moveTo(e[0]+.35,ch[1]);x.lineTo(e[0]-.05,ch[1]);x.lineTo(e[0]+.1,e[1]+.12);x.lineTo(e[0]+.35,e[1]+.12);x.closePath();x.fill()}
  // 5. törmelék: a pályán (csiga) vagy kihullva; a réteg színe
  let col='#8a7558';try{if(typeof layer==='function'){const L=layer(S.depth);if(L&&L[4])col=L[4]}}catch(err){}
  const N=K.N_CHIP,H=P.HDR,LEN=P.LEN;
  for(let i=0;i<N;i++){const b=H+i*4,p=s[b];if(p<0)continue;if(p<LEN)P.at(p,Q);else{P.fall(s[b+1],Q);x.globalAlpha=Math.max(0,1-s[b+1]/K.FALL_T*.8)}
   const z=s[b+3];x.fillStyle=s[b+2]<.33?'#4a3c2c':col;x.fillRect(Q[0]-z/2,Q[1]-z*.4,z,z*.8);x.globalAlpha=1}
  x.restore()}
};
W.GRM=GRM;
if(typeof W.on==='function')W.on('frame',dt=>{try{GRM.upd(dt>0&&dt<.25?dt:0)}catch(e){if(W.DBG)DBG.err='grm: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
