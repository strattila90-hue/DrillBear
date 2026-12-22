/* DrillUp v7.31 – a depó új mozgásainak tiszta logikája (nincs DOM, Node alatt is fut; képkockánként nem foglal):
   DOCK: kirakodáskor (DEP.job) a gép a pihenőhelyéről tolatva a Műhely ürítőkapujához áll, kinyitja a hátsó ajtót és üríti a rakományt,
         a végén becsukja és visszaáll. Fázis: 0 pihen, 1 tolat, 2 a kapunál (ajtó, ürítés), 3 visszaáll.
         off(): a gép eltolása a dokkhelytől (m, +x) – pihenőben REST_DX, a kapunál 0; sima (smoothstep) gyorsulás és lassulás.
   FDRY: a vas-öntöde ciklusa a játékidőből (t, s): fázis (0 csapolás, 1 az üst megtelik, 2 a formák fölé, 3 öntés, 4 vissza),
         a fázison belüli haladás, az üst helye a futódaru mentén (s, x), és formánként az öntecs hője (1 frissen öntött … 0 kihűlt; −1 még üres). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('depotdock');
const D=W.DOCKDATA;if(!D)return;
const fin=(v,d)=>Number.isFinite(v)?v:d;
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const sm=u=>u*u*(3-2*u);
const DOCK={ph:0,u:0,door:0,hold:0,dump:0,gate:0,
 step(dt,job){dt=cl(fin(+dt,0),0,D.DT_MAX);job=!!job;const k=dt/Math.max(D.MOVE_S,1e-6),kd=dt/Math.max(D.DOOR_S,1e-6);
  if(DOCK.ph===0&&job)DOCK.ph=1;
  if(DOCK.ph===1){if(!job)DOCK.ph=3;else{DOCK.u+=k;if(DOCK.u>=1){DOCK.u=1;DOCK.ph=2;DOCK.hold=0}}}
  else if(DOCK.ph===2){DOCK.hold+=dt;const want=job||DOCK.hold<D.DUMP_MIN_S;
   if(want)DOCK.door=Math.min(1,DOCK.door+kd);else{DOCK.door=Math.max(0,DOCK.door-kd);if(DOCK.door<=0)DOCK.ph=3}}
  else if(DOCK.ph===3){if(job)DOCK.ph=1;else{DOCK.u-=k;if(DOCK.u<=0){DOCK.u=0;DOCK.ph=0}}}
  {const g=dt/Math.max(D.GATE_S,1e-6);DOCK.gate=DOCK.ph===1||DOCK.ph===2?DOCK.gate+g:DOCK.gate-g}// a Műhely redőnykapuja: tolatáskor felhúzzák, visszaálláskor leengedik
  DOCK.u=cl(fin(DOCK.u,0),0,1);DOCK.door=cl(fin(DOCK.door,0),0,1);DOCK.gate=cl(fin(DOCK.gate,0),0,1);
  DOCK.dump=DOCK.ph===2&&DOCK.door>=.95&&(job||DOCK.hold<D.DUMP_MIN_S)?1:0},
 off(){return D.REST_DX*(1-sm(cl(fin(DOCK.u,0),0,1)))},
 moving(){return DOCK.ph===1||DOCK.ph===3},
 reset(){DOCK.ph=0;DOCK.u=0;DOCK.door=0;DOCK.hold=0;DOCK.dump=0;DOCK.gate=0}
};
// az öntöde ciklusa: az eredmények ide íródnak (nincs visszaadott objektum)
const FDRY={p:0,k:0,n:0,s:0,tilt:0,full:0,pour:-1,
 // t: játékidő (s); a formák x-e a MOLD0 / MOLD_STEP adatból; a ciklus a csapolással (TAP) egy ütemben
 at(t){t=Math.max(0,fin(+t,0));const C=Math.max(D.CYCLE_S,1e-6),H=D.PH,n=Math.floor(t/C),u=t/C-n;FDRY.n=n;
  const y0=D.PARK_X,m0=FDRY.mold(n,0),m1=FDRY.mold(n,1),ya=D.MOLD0[0]+m0*D.MOLD_STEP+D.MOLD_D[0]/2,yb=D.MOLD0[0]+m1*D.MOLD_STEP+D.MOLD_D[0]/2;
  FDRY.tilt=0;FDRY.pour=-1;
  if(u<H[0]){FDRY.p=0;FDRY.k=u/H[0];FDRY.s=y0;FDRY.full=0}
  else if(u<H[1]){FDRY.p=1;FDRY.k=(u-H[0])/(H[1]-H[0]);FDRY.s=y0;FDRY.full=FDRY.k}
  else if(u<H[2]){FDRY.p=2;FDRY.k=(u-H[1])/(H[2]-H[1]);FDRY.s=y0+(ya-y0)*sm(FDRY.k);FDRY.full=1}
  else if(u<H[3]){FDRY.p=3;FDRY.k=(u-H[2])/(H[3]-H[2]);const h=FDRY.k<.5?0:1,kk=h?(FDRY.k-.5)*2:FDRY.k*2;
   FDRY.s=h?ya+(yb-ya)*sm(cl(kk*4,0,1)):ya;FDRY.tilt=Math.sin(Math.PI*cl((kk-.15)/.7,0,1));FDRY.pour=FDRY.tilt>.25?(h?m1:m0):-1;FDRY.full=1-FDRY.k}
  else{FDRY.p=4;FDRY.k=(u-H[3])/(1-H[3]);FDRY.s=yb+(y0-yb)*sm(FDRY.k);FDRY.full=0}
  FDRY.k=cl(FDRY.k,0,1);return FDRY.p},
 // az n. ciklus j. (0/1) öntésének formája
 mold(n,j){const M=Math.max(1,D.MOLDS|0),P=Math.max(1,D.POUR_PER|0);return((n*P+j)%M+M)%M},
 // a(z) i. forma öntecsének hője t-kor: 1 frissen öntött … 0 kihűlt; −1 = még nem öntöttek bele
 heat(i,t){t=Math.max(0,fin(+t,0));const C=Math.max(D.CYCLE_S,1e-6),M=Math.max(1,D.MOLDS|0),P=Math.max(1,D.POUR_PER|0),R=Math.max(1,Math.round(M/P)),H=D.PH;
  i=((i|0)%M+M)%M;const j=i%P,g=(i-j)/P;let n=Math.floor(t/C);n-=((n-g)%R+R)%R;
  const off=C*(H[2]+(H[3]-H[2])*(j+1)/P);let tp=n*C+off;if(tp>t){n-=R;tp=n*C+off}if(n<0)return -1;
  return cl(1-(t-tp)/Math.max(D.COOL_S,1e-6),0,1)}
};
W.DOCK=DOCK;W.FDRY=FDRY;
})(typeof window!=='undefined'?window:globalThis);
