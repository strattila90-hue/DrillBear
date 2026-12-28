/* core/game/depotlift.js – Depó 2.0: az ürítés hidraulikája és fázisai (DLFC). Tiszta, determinisztikus számítás, Node alatt is fut;
   futás közben nem foglal. SI: kg, m, s, N, Pa, rad. A készletet nem mozgatja: a step() csak a kifolyás arányát (0..1) adja vissza,
   ezzel szorzódik a szalag kg/s értéke. Számok: data/depot2.js LIFT. */
(function(W){
'use strict';
const D=W.DEPOT2.LIFT,P=W.PHYSDATA,G=P&&P.G>0?P.G:9.81,fin=Number.isFinite,cl=(v,a,b)=>v>a?(v<b?v:b):a;
const mass=m=>D.TARE+(fin(m)&&m>0?Math.min(m,1e13):0),grav=g=>g>0&&fin(g)?g:G,ang=a=>fin(a)?cl(a,0,D.TH):0;
const WAIT=0,ROLL=1,LIFT=2,TILT=3,BACK=4;
const DLFC={WAIT,ROLL,LIFT,TILT,BACK,
 // ---- hidraulika (m: a rakomány tömege; a tartály saját tömege hozzáadódik) ----
 area(m,a0){return(a0||D.A0)*Math.pow(mass(m)/D.M0,D.A_EXP)},
 // egy emelőhenger ereje és nyomása
 force(m,g){return mass(m)*grav(g)/D.N_CYL},
 press(m,g){return cl(DLFC.force(m,g)/DLFC.area(m),0,D.P_MAX)},
 // az emelés ideje: emelési munka / szivattyú-teljesítmény, két korlát közt
 time(m,g){const M=mass(m);return cl(M*grav(g)*D.H/(D.POWER*Math.pow(M/D.M0,D.PW_EXP)*D.ETA),D.T_MIN,D.T_MAX)},
 // billentés: a súlypont vízszintes távolsága a csaptól, a henger erőkarja és hossza
 cg(a){a=ang(a);return Math.max(0,D.W/2*Math.cos(a)-D.HT/2*Math.sin(a))},
 arm(a){a=ang(a);const c=Math.cos(a),s=Math.sin(a),fx=D.FOOT[0],fz=D.FOOT[1],px=D.PIN[0]*c+D.PIN[1]*s,pz=-D.PIN[0]*s+D.PIN[1]*c,dx=px-fx,dz=pz-fz;return Math.abs(fx*dz-fz*dx)/Math.max(1e-6,Math.hypot(dx,dz))},
 len(a){a=ang(a);const c=Math.cos(a),s=Math.sin(a);return Math.hypot(D.PIN[0]*c+D.PIN[1]*s-D.FOOT[0],-D.PIN[0]*s+D.PIN[1]*c-D.FOOT[1])},
 // F·r = m·g·x
 tiltForce(m,a,g){return mass(m)*grav(g)*DLFC.cg(a)/Math.max(.1,DLFC.arm(a))},
 tiltPress(m,a,g){return cl(DLFC.tiltForce(m,a,g)/DLFC.area(m,D.AT0),0,D.P_MAX)},
 // ---- kifolyás: a rézsűszög alatt semmi, a végállásban a szalag teljes sebessége ----
 flow(a){return fin(a)?cl((a-D.PHI)/(D.TH-D.PHI),0,1):0},
 // ---- fázisok. s: {ph, sl kigördülés 0..1, lf emelés 0..1, ti szög, v szelep 0..1, lk új lenyomásra vár} ----
 make(){return{ph:WAIT,sl:0,lf:0,ti:0,v:0,lk:false}},
 reset(s){s.ph=WAIT;s.sl=s.lf=s.ti=s.v=0;s.lk=false;return s},
 // megszakítás (lapváltás, indulás): a tartály a maradékkal visszatér
 cancel(s){if(s.ph!==WAIT){s.ph=BACK;s.lk=true}return s},
 // hibás állapot helyreállítása
 fix(s){for(const k of KEYS)s[k]=fin(s[k])?cl(s[k],0,k==='ti'?D.TH:1):0;if(!(s.ph>=WAIT&&s.ph<=BACK&&Number.isInteger(s.ph)))DLFC.reset(s);return s},
 // egy lépés. hold: a gomb nyomva; auto: Automata; kg: rakomány; full: a siló tele. Vissza: a kifolyás átlagos aránya a lépésben (0..1)
 step(s,dt,hold,auto,kg,full){if(!(dt>0)||!fin(dt))return 0;
  if(!(s.sl>=0&&s.lf>=0&&s.ti>=0&&s.v>=0))DLFC.fix(s);
  const n=Math.min(D.N_MAX,Math.max(1,Math.ceil(dt/D.DT))),d=Math.min(dt/n,D.DT);let q=0;
  if(!hold)s.lk=false;
  for(let i=0;i<n;i++)q+=sub(s,d,!!(auto||hold&&!s.lk),kg,full);
  return cl(q/n,0,1)},
 // a haladás (0..1) a fő gombhoz; kg0: a rakomány a billentés kezdetén
 prog(s,kg,kg0){return s.ph===ROLL?s.sl*.4:s.ph===LIFT?.4+s.lf*.6:s.ph===TILT?(kg0>0&&fin(kg)?cl(1-kg/kg0,0,1):0):s.ph===BACK?1:0}
};
const KEYS=['sl','lf','ti','v'];
function sub(s,d,go,kg,full){
 if(s.ph===WAIT){if(!go){s.v=0;return 0}s.ph=ROLL}
 const back=s.ph===BACK,dv=d/D.T_VALVE;s.v=cl(s.v+(go||back?dv:-dv),0,1);
 const u=s.v*d;
 if(back){const b=u*D.BACK;if(s.ti>0)s.ti=Math.max(0,s.ti-b*D.TH/D.T_TILT);else if(s.lf>0)s.lf=Math.max(0,s.lf-b/D.T_MIN);else if(s.sl>0)s.sl=Math.max(0,s.sl-b/D.T_ROLL);else{s.ph=WAIT;s.v=0}return DLFC.flow(s.ti)*0}
 if(s.ph===ROLL){s.sl=Math.min(1,s.sl+u/D.T_ROLL);if(s.sl>=1)s.ph=LIFT;return 0}
 if(s.ph===LIFT){s.lf=Math.min(1,s.lf+u/DLFC.time(kg));if(s.lf>=1){s.ph=TILT;s.v=0;s.lk=true}return 0}
 // billentés: teli silónál vagy üres tartálynál visszatér (a csak leletet vivő tartály is a rézsűszögig billen)
 if(full){s.ph=BACK;s.lk=true;return 0}
 s.ti=Math.min(D.TH,s.ti+u*D.TH/D.T_TILT);const q=DLFC.flow(s.ti);
 if(q>0&&!(kg>1e-6)){s.ph=BACK;s.lk=true;return q}
 return q}
W.DLFC=Object.freeze(DLFC);
})(typeof window!=='undefined'?window:globalThis);
