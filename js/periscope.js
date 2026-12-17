/* DrillUp – páncélozott periszkóp / hőkamera-rés a vezérlőhídon (v6.15 E).
   • A rés a fúrófejet mutatja oldalról, hőkamerán át: az F szakasz forgó fejrajza (HEADFX.cone, a SPIN fázisával és
     elmosódásával) – a luminancia (sötét horony / fényes él) megmarad, a színt a vágóél hőmérséklete adja (GM: S.gm.ct)
     egy „ironbow” palettáról. A kőzetfal a kőzet hőmérsékletén (GM.tempC), a zúzott sáv a kettő között.
   • A leváló forgács a drillfx pooljából (DFX.G), a szikrák a grind-féle állapot nélküli (idő + hash) sémával,
     a SPIN.spark() intenzitásával – új részecske-állapot és foglalás nélkül.
   • A hőskála (Tlo … Thi) a kőzet és a vágóél hőmérsékletéhez igazodik; a feliratok csak változáskor épülnek újra.
   Zero-GC: előre épített színtábla (IR), izzás-sprite egyszer; képkockánként nincs objektum / tömb / closure. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('periscope');
const BD=()=>W.BRIDGEDATA,cl=(v,a,b)=>v<a?a:v>b?b:v;
const h=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
let IR=null,GL=null;
// ironbow színtábla (egyszer)
function pal(){if(IR)return IR;const b=BD();if(!b)return null;const S0=b.IRON,N=b.IRON_N;IR=[];for(let i=0;i<N;i++){const u=i/(N-1)*(S0.length-1),k=Math.min(S0.length-2,Math.floor(u)),f=u-k,A=S0[k],B=S0[k+1];
  IR.push('rgb('+Math.round(A[0]+(B[0]-A[0])*f)+','+Math.round(A[1]+(B[1]-A[1])*f)+','+Math.round(A[2]+(B[2]-A[2])*f)+')')}return IR}
// izzás-sprite (fehér, sugárirányban halványuló) – egyszer
function glow(){if(GL||typeof document==='undefined'||!document.createElement)return GL;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');if(!g)return null;
 const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.4,'rgba(255,220,150,.5)');r.addColorStop(1,'rgba(255,120,40,0)');g.fillStyle=r;g.fillRect(0,0,64,64);GL=c;return GL}
const PERI={lo:0,hi:1,ct:20,rt:15,sLo:'',sHi:'',sCt:'',vLo:NaN,vHi:NaN,vCt:NaN,
 // hőmérséklet -> paletta-szín
 col(T){const P=pal();if(!P)return '#888';const u=cl((T-PERI.lo)/Math.max(PERI.hi-PERI.lo,1e-6),0,1);return P[Math.round(u*(P.length-1))]},
 temps(){const b0=BD();let d=0,ct=20,rt=15;try{d=Math.max(0,S.depth||0)}catch(e){}try{rt=W.GM&&GM.tempC?GM.tempC(d):15}catch(e){}try{ct=S.gm&&Number.isFinite(S.gm.ct)?S.gm.ct:rt}catch(e){}
  PERI.rt=Number.isFinite(rt)?rt:15;PERI.ct=Number.isFinite(ct)?Math.max(ct,PERI.rt):PERI.rt;PERI.lo=Math.max(-40,PERI.rt-b0.PER_LO_C);PERI.hi=Math.max(PERI.rt+b0.PER_HI_C,PERI.ct+b0.PER_CT_C);
  // feliratok csak kerekített változáskor
  const a=Math.round(PERI.lo),b=Math.round(PERI.hi),c=Math.round(PERI.ct);if(a!==PERI.vLo){PERI.vLo=a;PERI.sLo=a+' °C'}if(b!==PERI.vHi){PERI.vHi=b;PERI.sHi=b+' °C'}if(c!==PERI.vCt){PERI.vCt=c;PERI.sCt=c+' °C'}},
 // a rés tartalma (x0, y0, w, h: a rés belseje, képpont); t: idő (s)
 draw(x,x0,y0,w,hh,t){const b=BD(),T=W.THEMEDATA&&THEMEDATA.HEADFX;if(!b||!T||!pal())return;PERI.temps();
  x.save();x.beginPath();x.rect(x0,y0,w,hh);x.clip();
  // háttér: a kőzet hőképe (a járat sötétebb sávja a gép mögött)
  x.fillStyle=PERI.col(PERI.lo+(PERI.rt-PERI.lo)*.15);x.fillRect(x0,y0,w,hh);x.fillStyle=PERI.col(PERI.rt-(PERI.rt-PERI.lo)*.35);x.fillRect(x0,y0,w,hh*.14);x.fillRect(x0,y0+hh*.86,w,hh*.14);
  const K=hh*b.PER_R_K/T.RB,ox=x0+w*b.PER_HEAD_X,oy=y0+hh*.5;
  x.translate(ox,oy);x.scale(K,K);
  // kőzetfal a csúcs előtt + zúzott sáv
  x.fillStyle=PERI.col(PERI.rt);x.fillRect(T.XTIP+.05,-6,40,12);x.fillStyle=PERI.col((PERI.rt+PERI.ct)*.5);x.fillRect(T.XTIP-.02,-T.RB*1.1,.22,T.RB*2.2);
  // a gép teste (pajzs + henger) a hőképen: langyos acél
  const bt=PERI.rt+b.PER_BODY_C,stl=PERI.col(PERI.lo);x.lineWidth=.08;x.strokeStyle=stl;x.fillStyle=PERI.col(bt);x.fillRect(-40,-1.72,40+T.XB-3.3,3.44);x.strokeRect(-40,-1.72,40+T.XB-3.3,3.44);
  x.fillStyle=PERI.col(bt+b.PER_SHIELD_C);x.fillRect(T.XB-3.3,-1.85,3.3,3.7);x.strokeRect(T.XB-3.3,-1.85,3.3,3.7);x.fillStyle=stl;for(let i=1;i<4;i++)x.fillRect(T.XB-3.3+i*.82,-1.85,.05,3.7);
  // a forgó fej (F szakasz) – majd hőszínezés a luminancia megtartásával
  if(W.HEADFX&&W.SPIN){const heat=typeof HEAT!=='undefined'?HEAT:0;let wr=0;try{wr=cl((S.hw||0)/100,0,1)}catch(e){}HEADFX.cone(x,SPIN.ph,SPIN.blur,SPIN.adv,heat,wr,false)}
  x.save();x.beginPath();x.moveTo(T.XB,-T.RB);x.lineTo(T.XTIP,0);x.lineTo(T.XB,T.RB);x.closePath();x.clip();x.globalCompositeOperation='color';x.globalAlpha=.85;x.fillStyle=PERI.col(PERI.ct);x.fillRect(T.XB-.1,-T.RB,T.XTIP-T.XB+.2,2*T.RB);x.restore();
  // izzás a vágóéleknél (a vágóél hőjével)
  const gu=cl((PERI.ct-PERI.rt)/Math.max(PERI.hi-PERI.rt,1),0,1),G=glow();if(G&&gu>.02){x.globalCompositeOperation='lighter';x.globalAlpha=.25+.6*gu;const R=T.RB*(.7+.5*gu);x.drawImage(G,T.XTIP-R*.6,-R,R*1.2,R*2);x.globalCompositeOperation='source-over';x.globalAlpha=1}
  // forgács a drillfx poolból (gépi méter: a, b)
  if(W.DFX&&DFX.G){const Gp=DFX.G,gs=DFX.GS,n=Gp.length/gs;x.fillStyle=PERI.col(PERI.rt+(PERI.ct-PERI.rt)*.45);for(let i=0;i<n;i++){const o=i*gs,l=Gp[o+3];if(l<=0)continue;const s=.06+Gp[o+4]*.02;x.globalAlpha=cl(l/.6,0,1);x.fillRect(Gp[o]-s,Gp[o+1]-s,2*s,2*s)}x.globalAlpha=1}
  // szikrák: állapot nélkül (idő + hash), a SPIN.spark() intenzitásával
  let sp=0;try{if(W.SPIN&&SPIN.om>0)sp=SPIN.spark(W.FACE?FACE.hard():0,typeof HEAT!=='undefined'?HEAT:0)}catch(e){}
  const N=Math.round(34*sp);if(N>0){x.globalCompositeOperation='lighter';x.lineWidth=.06;x.strokeStyle=PERI.col(PERI.hi);for(let i=0;i<N;i++){const per=.3+h(i+70)*.35,ph=(t/per+h(i+71))%1,cy=Math.floor(t/per+h(i+71)),sd=i*37+cy*13,u=h(sd)*.7,sg=h(sd+5)<.5?-1:1;
    const px=T.XTIP-(T.XTIP-T.XB)*u,py=sg*T.RB*u,vx=-(.6+h(sd+1)*1.6),vy=sg*(1.2+h(sd+2)*2.2),tt=ph*.5,x1=px+vx*tt,y1=py+vy*tt+2.2*tt*tt,x2=px+vx*Math.max(0,tt-.05),y2=py+vy*Math.max(0,tt-.05)+2.2*Math.max(0,tt-.05)*Math.max(0,tt-.05);
    x.globalAlpha=(1-ph)*(1-ph);x.beginPath();x.moveTo(x2,y2);x.lineTo(x1,y1);x.stroke()}x.globalCompositeOperation='source-over';x.globalAlpha=1}
  x.restore();
  // célkereszt a csúcson
  const cx=ox+T.XTIP*K,cyy=oy;x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=1;x.beginPath();x.moveTo(cx-14,cyy);x.lineTo(cx-5,cyy);x.moveTo(cx+5,cyy);x.lineTo(cx+14,cyy);x.moveTo(cx,cyy-14);x.lineTo(cx,cyy-5);x.moveTo(cx,cyy+5);x.lineTo(cx,cyy+14);x.stroke();
  // hőskála a jobb szélen
  const P=pal(),sw=8,sx=x0+w-sw-6,sy=y0+6,sh=hh-12,nn=P.length;for(let i=0;i<nn;i++){x.fillStyle=P[nn-1-i];x.fillRect(sx,sy+sh*i/nn,sw,sh/nn+1)}
  const ty=sy+sh*(1-cl((PERI.ct-PERI.lo)/Math.max(PERI.hi-PERI.lo,1e-6),0,1));x.fillStyle='#fff';x.beginPath();x.moveTo(sx-2,ty);x.lineTo(sx-8,ty-4);x.lineTo(sx-8,ty+4);x.closePath();x.fill();
  x.font='bold 11px "JetBrains Mono",ui-monospace,monospace';x.textAlign='right';x.textBaseline='top';x.fillStyle='rgba(255,255,255,.85)';x.fillText(PERI.sHi,sx-10,sy);x.textBaseline='bottom';x.fillText(PERI.sLo,sx-10,sy+sh);
  x.textAlign='left';x.textBaseline='top';x.font='bold 12px "JetBrains Mono",ui-monospace,monospace';x.fillStyle='#fff';x.fillText(PERI.sCt,cx+16,cyy+6);
  x.restore()}
};
W.PERI=PERI;
})(typeof window!=='undefined'?window:globalThis);
