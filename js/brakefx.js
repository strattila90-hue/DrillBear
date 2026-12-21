/* Drill Up – v7.24 D: fékbetét-szikrák (adatok: data/gfxfx.js FXDATA.BK). Csak megjelenítés; a fékerőt a js/tunnels.js számolja.
   • Forrás: minden kitámasztó betétjének érintkezési pontja (js/brakearms.js ARM.PC – a betét rajzolásakor írja), amikor a betét a falon
     van (ARM.e ≥ E_MIN) és a gép zuhan. Az erősség a súrlódási teljesítményből jön: P = m · a_fék · v (NET.bkP, W),
     k = clamp(log10(P / P0_W) / DEC, 0, 1); a kibocsátás k · RATE szikra/s, az összes betét között körben elosztva.
   • A szikrák a fal (világ) rendszerében repülnek, méterben: a zuhanási sebesség egy részét viszik lefelé (a géphez képest
     visszamaradnak), a faltól befelé és a betét mentén szóródnak, a gravitáció húzza, a légellenállás fékezi őket.
   • Szín: fehér-sárga -> narancs -> kihűlő vörös parázs (az élet EMB részétől halványul). A telefon „kevesebb mozgás” beállításánál
     nincs villódzás (v7.25.2: a Nyugodt kép megszűnt).
   • Rajz: ha a Pixi részecskeréteg fut (GFXP.want), az atlasz szikracsíkjával (GFXP.spark), egyébként Canvas2D vonalakkal.
   • Zero-GC: előre lefoglalt Float32Array pool, előre elkészített színsztringek, képkockánként nincs foglalás. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('brakefx');
const D=W.FXDATA.BK,FS=7;// x, y (m, világ), vx, vy (m/s), kor, élet (s), villódzás-mag
const cl=(v,a,b)=>v<a?a:v>b?b:v,G=(W.PHYSDATA&&W.PHYSDATA.G)||9.81;
// színlépcsők: h = 1 (friss, fehér-sárga) … 0 (kihűlt parázs) – G és B összetevő (a vörös mindig 255)
const RG=new Uint8Array(D.RAMP),RB=new Uint8Array(D.RAMP),RS=[];
for(let i=0;i<D.RAMP;i++){const h=i/(D.RAMP-1),g=h>.5?150+(h-.5)*2*95:50+h*2*100,b=h>.5?40+(h-.5)*2*170:10+h*2*30;RG[i]=Math.round(g);RB[i]=Math.round(b);RS.push('rgb(255,'+RG[i]+','+RB[i]+')')}
const BFX={P:new Float32Array(D.N*FS),n:0,head:0,acc:0,ci:0,kv:0,st:{emit:0,drawn:0},
 /* erősség a súrlódási teljesítményből (W) – tiszta függvény */
 k(P){if(!(P>D.P0_W))return 0;const v=Math.log10(P/D.P0_W)/D.DEC;return v===v?cl(v,0,1):0},
 calm(){return !!(W.NAT&&NAT.reduced&&NAT.reduced())},// v7.25.2: csak a villódzást kapcsolja (a telefon „kevesebb mozgás” beállítása)
 /* kibocsátás: dt (s), rx/ry/cx/cy/K a képernyő-leképezés (képpont -> méter) */
 emit(dt,V){const n=W.NET,A=W.ARM;BFX.kv=0;if(!n||!n.falling||!A||!(A.e>=D.E_MIN)||!(A.pn>0)||!(n.vz>D.V_MIN))return 0;
  const k=BFX.k(+n.bkP||0);BFX.kv=k;if(!(k>0))return 0;
  BFX.acc+=k*D.RATE*dt;let m=0;const K=V.K,P=BFX.P,PC=A.PC,np=A.pn;
  while(BFX.acc>=1&&m<D.N){BFX.acc-=1;m++;const c=(BFX.ci++%np)*6,i=BFX.head;BFX.head=(BFX.head+1)%D.N;if(BFX.n<D.N)BFX.n++;
   const o=i*FS,u=(Math.random()-.5)*.8,ox=PC[c+2],oy=PC[c+3],ax=PC[c+4],ay=PC[c+5],vo=D.VOUT0+Math.random()*(D.VOUT1-D.VOUT0),va=(Math.random()*2-1)*D.VAX;
   P[o]=V.rx+(PC[c]+ax*u*K-V.cx)/K;P[o+1]=V.ry+(PC[c+1]+ay*u*K-V.cy)/K;
   P[o+2]=-ox*vo+ax*va;P[o+3]=-oy*vo+ay*va+n.vz*(D.VREL0+Math.random()*(D.VREL1-D.VREL0));
   P[o+4]=0;P[o+5]=D.LIFE0+Math.random()*(D.LIFE1-D.LIFE0);P[o+6]=Math.random()}
  if(BFX.acc>1)BFX.acc=1;BFX.st.emit+=m;return m},
 /* mozgatás (a fal rendszerében) */
 step(dt){const P=BFX.P,dr=Math.exp(-D.DRAG*dt);let live=0;
  for(let i=0;i<D.N;i++){const o=i*FS;if(!(P[o+5]>0))continue;P[o+4]+=dt;if(P[o+4]>=P[o+5]){P[o+5]=0;continue}
   P[o+2]*=dr;P[o+3]=P[o+3]*dr+G*dt;P[o]+=P[o+2]*dt;P[o+1]+=P[o+3]*dt;live++}
  BFX.n=live;return live},
 /* world.front (a brakearms.js után, a gfxfx.js előtt): kibocsát, mozgat, rajzol */
 world(V){if(!V||!V.x||!(V.K>0))return;const dt=cl(+V.dt||0,0,.1);BFX.emit(dt,V);if(!BFX.n)return;BFX.step(dt);if(!BFX.n)return;
  const x=V.x,K=V.K,P=BFX.P,n=W.NET,cvz=n&&n.falling?+n.vz||0:0,calm=BFX.calm(),px=!!(W.GFXP&&GFXP.want()),w=Math.max(.8,D.W_M*K),fc=(V.fc|0)&7;let d=0;
  if(!px){x.save();x.globalCompositeOperation='lighter';x.lineCap='round';x.lineWidth=w}
  for(let i=0;i<D.N;i++){const o=i*FS,L=P[o+5];if(!(L>0))continue;const t=P[o+4]/L,h=1-t,
    X1=(P[o]-V.rx)*K+V.cx,Y1=(P[o+1]-V.ry)*K+V.cy,X0=X1-P[o+2]*D.TRAIL_S*K,Y0=Y1-(P[o+3]-cvz)*D.TRAIL_S*K;
   let a=t<D.EMB?1:cl((1-t)/(1-D.EMB),0,1);if(!calm)a*=1-D.FLK*(((P[o+6]*8+fc)&7)/7);// villódzás: a mag és a képkocka-számláló, véletlenszám nélkül
   const ri=cl(Math.round(h*(D.RAMP-1)),0,D.RAMP-1);if(!(a>.02))continue;d++;
   if(px)GFXP.spark(X0,Y0,X1,Y1,w,RG[ri],RB[ri],a);else{x.globalAlpha=a;x.strokeStyle=RS[ri];x.beginPath();x.moveTo(X0,Y0);x.lineTo(X1,Y1);x.stroke()}}
  if(!px)x.restore();BFX.st.drawn=d},
 /* v7.24 C: más forrás (az oldalmaró lapát marófeje) is adhat szikrát ugyanebbe a készletbe: világ-méterben, m/s-ban, élettartam s-ban */
 add(x,y,vx,vy,life){if(!(Number.isFinite(x)&&Number.isFinite(y)&&Number.isFinite(vx)&&Number.isFinite(vy)&&life>0))return;const i=BFX.head,o=i*FS,P=BFX.P;BFX.head=(BFX.head+1)%D.N;if(BFX.n<D.N)BFX.n++;
  P[o]=x;P[o+1]=y;P[o+2]=vx;P[o+3]=vy;P[o+4]=0;P[o+5]=life;P[o+6]=Math.random()},
 clear(){BFX.P.fill(0);BFX.n=0;BFX.acc=0}
};
W.BFX=BFX;
if(W.on)on('world.front',V=>{try{BFX.world(V)}catch(e){if(W.DBG)DBG.err='brakefx: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
