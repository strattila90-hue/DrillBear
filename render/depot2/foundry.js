/* render/depot2/foundry.js – Depó 2.0: az öntöde a rakodó alatt (D2F). Látványelem, a játékmenetre nincs hatása.
   Ciklus (DLIN.q): beöntés -> olvasztás -> mintavétel -> csapolás -> futódaru viszi az üstöt -> négy formába önt -> vissza. Egy ütemenként egy öntecs süllyed az aljáratba (render/depot2/line.js).
   A folyékony acél képletei: core/physics/melt.js (STEELC), számok: data/depot2.js MELT, SCENE. */
(function(W){
'use strict';
const D=W.DEPOT2,K=W.D2K,E=W.STEELC;if(!D||!K||!E)return;
const C=D.SCENE,M=D.MELT,N=M.N,HF=new Float32Array(N),HV=new Float32Array(N),MT=new Float32Array(4).fill(99)/* az öntés óta eltelt idő */,MO=C.MOLD,LW=M.A,LH=M.H,Y0=C.LADLE_Y;
const HOT=['#3b3a3a','#5a2a20','#b5300e','#ff7a1c','#ffd060'],JC=['#e8480c','#ff9a22','#fff0b0'],JW=[1.5,1,.5],F0=.12,F1=.92,CAST0=C.T_TAP+C.T_CARRY,CAST1=CAST0+C.T_CAST;
let px=C.TAP_X,pv=0;const {cl,sm}=K;
// öntősugár: szabadesés, a szélesség a kontinuitásból; visszaadja, hol ér le
function jet(x0,y0,vx,vz,y1,b){const x=K.x,h=Math.max(.01,y1-y0),t1=E.fall(h,vz),v0=Math.hypot(vx,vz);
 for(let k=0;k<3;k++){x.fillStyle=JC[k];x.beginPath();for(let s=0;s<2;s++)for(let j=0;j<=14;j++){const i=s?14-j:j,t=t1*i/14,y=vz*t+4.905*t*t,w=E.width(b*JW[k],v0,y)*.5*(1+.16*Math.sin(i*1.9-K.T*31)+.08*Math.sin(i*3.1-K.T*47)),a=x0+vx*t+(s?w:-w);if(s||j)x.lineTo(a,y0+y);else x.moveTo(a,y0+y)}x.fill()}return x0+vx*t1}
// a formák mélyén izzó hő: az öntecs 1050 °C körül marad, amíg sorra kerül
const soak=t=>.5+.5*Math.exp(-t/9);
function surf(b){const x=K.x;for(let i=0;i<N;i++)x.lineTo(-1.5+3*i/(N-1),b+HF[i])}
W.D2F={
 draw(dt){const x=K.x,T=K.T,S=W.DLV.L,N=W.DLIN,q0=S.q,u=N.cast(q0),tap=u>=0&&u<C.T_TAP,fr=N.fire(q0),wh=N.white(q0);let tx=C.TAP_X,f=F0,tilt=0,pour=-1;
  if(u<0);else if(tap)f=F0+(F1-F0)*u/C.T_TAP;
  else if(u<CAST0){f=F1;tx+=(MO[0]-1.55-tx)*sm((u-C.T_TAP)/C.T_CARRY)}
  else if(u<CAST1){const q=(u-CAST0)/C.T_CAST*4,i=Math.min(3,q|0),w=q-i;f=F1-(F1-F0)*(i+cl((w-.25)/.63,0,1))/4;tx=MO[i]-1.55-(i?(1-sm(w/.25))*1.45:0);if(w>.25&&w<.88)pour=i;tilt=E.tilt(f)*sm((w-.06)/.19)*sm((.99-w)/.1);tx+=(LW-LW*Math.cos(tilt)-.35*Math.sin(tilt))*.9}
  else tx=MO[3]-1.55+(C.TAP_X-MO[3]+1.55)*sm((u-CAST1)/2.6);
  const v=(tx-px)/Math.max(dt,.004),ax=cl((v-pv)/Math.max(dt,.004),-9,9);pv+=(v-pv)*.3;px=tx;E.wave(HF,HV,dt,ax*3.5,tap&&u>.7?.45:-1,9+7*Math.sin(T*23));
  // csapolónyílás: láng a kohóban
  const fl=(K.calm?.85:.85+.1*Math.sin(T*9)+.05*Math.sin(T*23))*Math.min(1.15,.45+.62*fr);K.glow(-5.45,7.8,4.4+.8*fr,.45*fl);K.glow(1.2,9.2,7,.17*fl);x.save();x.beginPath();x.arc(-5.45,8.02,.66,0,K.TAU);x.clip();x.drawImage(K.FIRE,-6.2,7.3,1.5,1.5);
  x.globalAlpha=.8;K.flame(-5.45,8.72,1.3,.72+.5*fr,T);x.globalAlpha=1;x.restore();if(wh>.05){K.glow(-5.45,8,1.35,.5*wh*fl,K.BL);if(Math.random()<dt*14*wh)K.emit(-5.3+Math.random()*.3,8.2,.6+Math.random()*2.2,-1.5-Math.random()*2,.6,.1,1)}
  // a kohó torka: beöntéskor láng csap ki, olvasztás közben folyamatosan ég
  {const g=N.phase(q0)===1?sm(q0/.5)*sm((4.5-q0)/2.2):0,k=.25+.4*fr+.6*g;K.glow(-5.15,2.6,2+1.3*g,k*(K.calm?.9:.86+.14*Math.sin(T*13)));if(Math.random()<dt*(3*fr+26*g))K.emit(-5.15+(Math.random()-.5)*1.5,2.75,(Math.random()-.5)*3.4,-.4-Math.random()*1.6,.8,.1,1)}
  // csatorna: a folyó acél fénycsíkjai, majd a sugár az üstbe
  if(tap){const k=sm(u/.6)*sm((C.T_TAP-u)/.5);K.line(-3.6,3.62,-1.15,4,.3*k,'#ff7a1c');for(let q=0;q<2;q++){x.strokeStyle=q?'#fff6c8':'#ffc04a';x.lineWidth=(q?.05:.13)*k;x.beginPath();for(let j=0;j<=20;j++){const e=j/20;x.lineTo(-3.6+2.45*e,3.62+.38*e+(.035+.02*q)*Math.sin(e*17-T*9+q)+.02*Math.sin(e*41-T*15))}x.stroke()}
   if(u>.25){const y=Y0+LH*(1-f);jet(-1.15,4,1.25,.35,y-.05,.3*k);K.glow(-.3,Y0+.5,2.1,.75*fl);if(Math.random()<dt*26)K.emit(-.3+Math.random()*.3,y-.2,(Math.random()-.5)*4,-2.5-Math.random()*3,.7,.1,1)}K.glow(-2.5,3.8,1.6,.5)}
  // futómacska, kötelek, üst
  const cx=tx+.1;for(let q=-1;q<2;q+=2){K.line(cx+q*.42,2.5,cx+q*(LW+.12),Y0+.35,.09,'#0d0e10');K.line(cx+q*.42,2.5,cx+q*(LW+.12),Y0+.35,.035,'#8f98a0')}K.im('trol',cx-1.05,1.8,2.1,1);
  // a felszín a döntött üstben is vízszintes; öntéskor éppen a peremig ér
  const ap=E.tilt(f),r=cl(tilt/Math.max(1e-3,ap),0,1),base=f>=.5?(1-f)*LH*Math.cos(tilt):(1-f)*LH*(1-r)+(LW*Math.sin(tilt)-.04)*r;
  x.save();x.translate(cx,Y0+.35);x.rotate(tilt);x.translate(0,-.35);K.im('ladle',-1.35,-.2,2.7,2.15);x.beginPath();x.moveTo(-LW,0);x.lineTo(LW,0);x.lineTo(LW-.16,LH);x.lineTo(-LW+.16,LH);x.closePath();x.clip();x.translate(0,.35);x.rotate(-tilt);x.translate(0,-.35);
  x.save();x.beginPath();x.moveTo(-2,3.6);surf(base);x.lineTo(2,3.6);x.clip();x.drawImage(K.STEEL,-2,base-.2,4,3.8);x.fillStyle='rgba(150,40,8,.35)';for(let i=0;i<7;i++){const a=((K.hs(i)*3+T*.12*(i%2?1:-1))%3+3)%3-1.5;x.beginPath();x.ellipse(a,base+.3+K.hs(i+9),.26,.07,.2*Math.sin(T+i),0,K.TAU);x.fill()}x.restore();
  x.strokeStyle='#fffbe0';x.lineWidth=.07;x.beginPath();surf(base);x.stroke();x.restore();K.glow(cx,Y0+Math.min(LH,base)*.6+.2,2,(.15+.32*f)*fl);
  // formák: ütemenként egy izzó öntecs süllyed a padló alá, az aljáratba
  for(let i=0;i<4;i++){const m=MO[i];let v=S.m[i];if(i===pour){v=cl(((u-CAST0)/C.T_CAST*4-i-.25)/.63,0,1);MT[i]=0;const lx=cx+LW*Math.cos(tilt)+.35*Math.sin(tilt),ly=Y0+.35+LW*Math.sin(tilt)-.35*Math.cos(tilt),e=jet(lx,ly,.75,.35,7.28+.62*(1-v),.24);K.glow(e,7.2,1.7,.85*fl);if(Math.random()<dt*34)K.emit(e,7.1,(Math.random()-.5)*5,-2-Math.random()*3.5,.75,.1,1)}else MT[i]=Math.min(99,MT[i]+dt);
   const sk=S.rel===i?cl(S.h/W.DYDATA.LINE.SINK,0,1):1;if(sk<1)v=1;if(v>0){const g=soak(MT[i]),h=g*4,j=Math.min(3,h|0),y=7.98-.6*v+.6*sm(sk)*(S.rel===i&&sk<1?1:0),H=7.98-y;K.rect(m-.48,y,.96,H,HOT[j]);x.globalAlpha=h-j;K.rect(m-.48,y,.96,H,HOT[j+1]);x.globalAlpha=1;K.glow(m,7.5,1.1,(g-.2)*.6*v)}}
  W.D2M.wash();W.D2M.smelter(dt);W.D2M.crane()}
};
})(typeof window!=='undefined'?window:globalThis);
