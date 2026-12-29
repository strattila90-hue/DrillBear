/* core/physics/flap.js – a Depó billenő tartályának felső csuklójú hátsó ajtaja és a kiömlő kő (FLAP), v8.20. Tiszta, determinisztikus számítás, Node alatt is fut; nem foglal.
   Az ajtó fizikai inga: egyenletes lemez a felső élén felfüggesztve, a függőlegestől mért p szögre
     p'' = −(3·g / (2·h))·sin p − c·p' + a kő nyomásától származó szöggyorsulás.
   A tartályhoz viszonyított nyílás a = p + t (t: a tartály dőlése); a nem lehet negatív: a tartály falának ütközik (E: visszapattanás).
   Zárva a retesz a falhoz fogja; OPEN dőlésnél old. SI: m, s, rad, rad/s. Számok: data/depot2.js FLAP, SLIDE. */
(function(W){
'use strict';
const D=W.DEPOT2.FLAP,L=W.DEPOT2.LIFT,PH=W.PHYSDATA,G=PH&&PH.G>0?PH.G:9.81,fin=Number.isFinite,cl=(v,a,b)=>v>a?(v<b?v:b):a;
const BANG=1,SHUT=2;
const FLAP={BANG,SHUT,G,
 // p: szög a függőlegestől, w: szögsebesség, a: nyílás a falhoz képest, on: a retesz zárva, t0: az előző dőlés, ev: esemény ebben a lépésben (BANG kicsapódott, SHUT becsapódott), hit: a becsapódás sebessége
 make(){return{p:0,w:0,a:0,on:true,t0:0,ev:0,hit:0}},
 reset(s){s.p=s.w=s.a=s.t0=s.hit=0;s.on=true;s.ev=0;return s},
 K:3*G/(2*Math.max(1e-6,D.H)),
 // egy lépés; t: a tartály dőlése, load: a rakomány aránya (0..1), q: a kiömlés aránya (0..1)
 step(s,dt,t,load,q){s.ev=0;t=fin(t)?cl(t,0,L.TH):0;load=fin(load)?cl(load,0,1):0;q=fin(q)?cl(q,0,1):0;if(!(fin(s.p)&&fin(s.w)&&fin(s.t0)))FLAP.reset(s);
  if(!(dt>0)||!fin(dt))return s;
  if(dt>D.DT_MAX){s.on=t<D.OPEN;s.t0=t;s.w=0;s.p=s.on?-t:0;s.a=s.on?0:t;return s}// hosszú kimaradás: nyugalmi helyzet
  const n=Math.max(1,Math.ceil(dt/D.DT)),d=dt/n,vt=(t-s.t0)/dt;let u=s.t0;
  for(let i=0;i<n;i++){u+=vt*d;
   if(s.on){if(vt>=0&&u>=D.OPEN){s.on=false;s.ev|=BANG;s.w=-vt}else{s.p=-u;s.w=-vt;s.a=0;continue}}
   const a=s.p+u,push=(D.P0*load+D.PQ*q)*Math.exp(-Math.max(0,a)/D.PA);
   s.w=cl((s.w+(push-FLAP.K*Math.sin(s.p))*d)/(1+D.C*d),-D.W_MAX,D.W_MAX);s.p+=s.w*d;let r=s.p+u;
   if(r>D.A_MAX){s.p=D.A_MAX-u;if(s.w>-vt)s.w=-vt-(s.w+vt)*D.E;r=D.A_MAX}
   if(r<=0){const v=-(s.w+vt);s.p=-u;r=0;if(v>D.HIT){s.ev|=SHUT;s.hit=v;s.w=-vt+v*D.E}else{s.w=-vt;if(u<D.LATCH)s.on=true}}
   s.a=r}
  s.t0=t;return s},
 // a kő sebessége a megbillent tartály alján, az s úton lecsúszva: v = √(2·g·s·(sin α − μ·cos α)); a rézsűszög alatt 0
 speed(al,s){if(!fin(al)||!fin(s)||s<=0)return 0;al=cl(al,0,Math.PI/2);const k=Math.sin(al)-Math.tan(L.PHI)*Math.cos(al);return k>0?Math.sqrt(2*G*s*k):0},
 // esés ideje dz mélyre, lefelé vz kezdősebességgel
 fall(dz,vz){dz=fin(dz)&&dz>0?dz:0;vz=fin(vz)?vz:0;return(Math.sqrt(vz*vz+2*G*dz)-vz)/G}
};
W.FLAP=Object.freeze(FLAP);
})(typeof window!=='undefined'?window:globalThis);
