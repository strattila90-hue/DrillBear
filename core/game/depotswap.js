/* core/game/depotswap.js – Depó 3: tartálycsere, körbuktató, gurulva töltött vonat (SWPC). Tiszta, determinisztikus számítás, Node alatt is fut; futás közben nem foglal.
   Két független menet egy állapotban: a gépé (ph) és a buktatóé (rp), ezért a gép a csere után azonnal elmehet. Készlethez, pénzhez nem nyúl. SI: m, kg, s, rad. Számok: data/depot3.js; a kiömlés: core/game/depotpour.js (előbb töltődik be).
   A két szint miatt az emelő állása lf: 0 = a felső szint a gépnél; 1 = a felső a buktatónál, az alsó a gépnél; 2 = az alsó a buktatónál (oda csúszik vissza az üres). */
(function(W){
'use strict';
const D=W.DEPOT3,S=D.SWAP,R=D.RING,Q=D.ROLL,P=W.DEPOT2.TRAIN.PITCH,O=W.PORC,fin=Number.isFinite,cl=(v,a,b)=>v>a?(v<b?v:b):a,sm=u=>{u=cl(u,0,1);return u*u*(3-2*u)};
const WAIT=0,OUT=1,LIFT=2,SET=3,IDLE=0,TURN=1,HOLD=2,RET=3,UP=4,IN=5,DOWN=6,DT=.02,N_MAX=600,HO=Q.OPEN/2;
const EV={LOCK:1,TOP:2,FREE:4,POUR:8,BACK:16,HOME:32},REV={OPEN:1,FULL:2,GOOD:4,CLIP:8,END:16};
// 0..1: mennyire nehéz a tartály (logaritmusban)
const heavy=m=>fin(m)&&m>S.M0?cl(Math.log(m/S.M0)/Math.log(S.M1/S.M0),0,1):m===Infinity?1:0;
const SWPC={WAIT,OUT,LIFT,SET,IDLE,TURN,HOLD,RET,UP,IN,DOWN,EV,REV,heavy,
 // sl: a tele tartály a gépből a felső szintre; st: mindkettő a helyére; bk: az üres vissza a buktatóból; a, w: a gyűrű szöge és szögsebessége; p: a kiömlött rész; m: a rakomány tömege; ev: a lépés eseményei
 make(){return{ph:0,rp:0,sl:0,lf:0,st:0,bk:0,a:0,w:0,p:1,t:0,v:0,m:0,ev:0}},
 reset(s){s.ph=s.rp=s.sl=s.lf=s.st=s.bk=s.a=s.w=s.t=s.v=s.m=s.ev=0;s.p=1;return s},
 busy(s){return s.ph!==WAIT||s.rp!==IDLE},
 ready(s){return s.ph===WAIT&&s.rp===IDLE},
 // m: a rakomány (kg); igaz, ha a csere elindult
 start(s,m){if(!SWPC.ready(s))return false;SWPC.reset(s);s.ph=OUT;s.m=fin(m)&&m>0?m:0;s.p=0;return true},
 // félbeszakadt (betöltés, gépvesztés): minden a helyére, a tartály tartalma a hívó dolga
 lift(m){return S.T_LIFT[0]+(S.T_LIFT[1]-S.T_LIFT[0])*heavy(m)},
 // a gép ennyi idő után mehet (s)
 wait(m){return S.T_OUT+SWPC.lift(m)+S.T_SET},
 // a kiömlött rész a gyűrű szögéből (core/game/depotpour.js): a rézsűszög alatt 0, ALL-nál 1
 poured(a){return O.out(a)},
 // egy lépés; go: a gép menete haladhat (nyomva vagy automata), vissza: a kiömlött rész 0..1
 step(s,dt,go){s.ev=0;if(!(dt>0)||!fin(dt))return s.p;if(!fix(s))return s.p;const n=Math.min(N_MAX,Math.max(1,Math.ceil(dt/DT-1e-9))),d=dt/n;for(let i=0;i<n;i++)sub(s,Math.min(d,.1),go);return s.p},
 // ---- a gurulva töltött vonat. s: k kocsi, x a siló helye a szerelvényen (m; 0: az első kocsi közepe), v, g zsilip 0..1, f a k. kocsi töltöttsége, ok pontos kocsik, ho a zsilip nyitva maradt ennyi ideje, st megállt-e
 rollMake(){return{k:0,x:-HO,v:0,g:0,f:0,ok:0,late:0,bad:false,ev:0}},
 rollReset(s){s.k=s.v=s.g=s.f=s.ok=s.late=s.ev=0;s.x=-HO;s.bad=false;return s},
 // hold: nyomva; auto: magától. n: kocsik. Igaz, ha minden kocsi tele és a zsilip zárva
 roll(s,dt,n,hold,auto){s.ev=0;n=n>0&&fin(n)?Math.floor(n):0;if(!(fin(s.x)&&fin(s.v)&&fin(s.g)&&fin(s.f)&&fin(s.k)))SWPC.rollReset(s);
  if(dt>0&&fin(dt)){const c=Math.min(N_MAX,Math.max(1,Math.ceil(dt/Q.DT-1e-9))),d=Math.min(dt/c,Q.DT*2);for(let i=0;i<c;i++)rsub(s,d,n,!!hold,!!auto)}
  return s.k>=n&&s.g<=0},
 // kocsik a rakományból: fr a vonat valódi töltöttsége (0..1)
 cars(fr){return fr>0?Math.round(cl(D.CARS[0]+(D.CARS[1]-D.CARS[0])*Math.sqrt(cl(fr,0,1)),D.CARS[0],D.CARS[1])):0},
 // a fejlesztés kinézeti fokozata; T: DEPOT3.LOOK sora
 look(T,l){let k=0;if(T&&l>0)for(let i=0;i<T.length;i++)if(l>=T[i])k=i;return k}
};
function fix(s){if(fin(s.sl)&&fin(s.lf)&&fin(s.st)&&fin(s.bk)&&fin(s.a)&&fin(s.w)&&fin(s.t)&&fin(s.v)&&s.ph>=0&&s.ph<=3&&s.rp>=0&&s.rp<=6)return true;SWPC.reset(s);return false}
function sub(s,d,go){
 if(s.ph!==WAIT){s.v=cl(s.v+(go?d:-d)/S.T_VALVE,0,1);const u=s.v*d;
  if(s.ph===OUT){s.sl=Math.min(1,s.sl+u/S.T_OUT);if(s.sl>=1){s.ph=LIFT;s.ev|=EV.LOCK}}
  else if(s.ph===LIFT){s.lf=Math.min(1,s.lf+u/SWPC.lift(s.m));if(s.lf>=1){s.ph=SET;s.ev|=EV.TOP}}
  else{s.st=Math.min(1,s.st+u/S.T_SET);if(s.st>=1){s.ph=WAIT;s.v=0;s.rp=TURN;s.ev|=EV.FREE}}
  return}
 const r=s.rp;if(r===IDLE)return;
 if(r===TURN||r===RET){const to=r===TURN?R.END:0,h=r===TURN?heavy(s.m):0,A=R.A[0]+(R.A[1]-R.A[0])*h,l=Math.abs(to-s.a),z=to>s.a?1:-1;
  // gyorsul, majd úgy fékez, hogy a végállásban álljon meg: ω² ≤ 2·A·hátralévő szög
  s.w=Math.min(s.w+A*d,R.W,Math.sqrt(2*A*l)+1e-3);s.a+=z*Math.min(l,s.w*d);
  if(r===TURN){const p=SWPC.poured(s.a);if(p>s.p){if(s.p<=0)s.ev|=EV.POUR;s.p=p}}
  if(Math.abs(to-s.a)<=1e-5){s.a=to;s.w=0;s.t=0;if(r===TURN){s.p=1;s.rp=HOLD}else{s.rp=UP;s.ev|=EV.BACK}}return}
 if(r===HOLD){s.t+=d;if(s.t>=R.T_HOLD){s.t=0;s.rp=RET}return}
 if(r===UP){s.lf=Math.min(2,s.lf+d/S.T_UP);if(s.lf>=2)s.rp=IN;return}
 if(r===IN){s.bk=Math.min(1,s.bk+d/S.T_IN);if(s.bk>=1)s.rp=DOWN;return}
 s.lf=Math.max(0,s.lf-2*d/S.T_DOWN);if(s.lf<=0){s.rp=IDLE;s.sl=s.st=s.bk=0;s.ev|=EV.HOME}}
const RATE=Q.K*Q.V/Q.OPEN;
function rsub(s,d,n,hold,auto){
 const g0=s.g;if(s.k>=n){s.g=Math.max(0,s.g-d/Q.T_GATE);s.v=Math.max(0,s.v-Q.A*d);s.x+=s.v*d;return}
 const c=s.k*P,r=s.x-c,over=r>=-HO-1e-9&&r<=HO+1e-9,full=s.f>=1;
 // a zsilip: kocsi fölött a játékosé; tele kocsinál és a résnél magától zár
 const want=over&&!full&&(auto||hold);if(full&&hold&&!auto){s.late+=d;if(s.late>Q.GRACE&&!s.bad){s.bad=true;s.ev|=REV.CLIP}}
 s.g=cl(s.g+(want?d:-d)/Q.T_GATE,0,1);if(g0<=0&&s.g>0)s.ev|=REV.OPEN;
 if(over&&!full&&s.g>0){s.f=Math.min(1,s.f+s.g*RATE*d);if(s.f>=1)s.ev|=REV.FULL}
 // a vonat lépésben gurul; félig töltött kocsinál a nyílás végén megvárja a töltést
 const run=auto||hold||s.v>0||s.f>0||s.k>0;let vm=run?Q.V:0;if(s.f<1){const l=Math.max(0,c+HO-s.x);vm=Math.min(vm,Math.sqrt(2*Q.A*l));if(l<=1e-3){vm=0;s.bad=true}}
 s.v=s.v<vm?Math.min(vm,s.v+Q.A*d):vm;s.x+=s.v*d;
 if(s.f>=1&&s.x>=c+HO){if(!s.bad){s.ok++;s.ev|=REV.GOOD}s.k++;s.f=0;s.late=0;s.bad=false;if(s.k>=n)s.ev|=REV.END}}
W.SWPC=Object.freeze(SWPC);
})(typeof window!=='undefined'?window:globalThis);
