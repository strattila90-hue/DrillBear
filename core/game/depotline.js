/* core/game/depotline.js – Depó, a lemezsor és a kohó köre (DLIN), v8.14. Tiszta, determinisztikus, futás közben nem foglal. SI.
   A kör: ócskavas -> kohó -> négy forma -> aljárat -> kalapács -> hűtőkapu -> emelő -> rakat. Minden lemezt számon tart: a sorban semmi nem keletkezik és nem tűnik el.
   Számok: data/depotyard.js LINE, FURN, COKE; az öntés ideje: data/depot2.js SCENE. */
(function(W){
'use strict';
const D=W.DYDATA,L=D.LINE,U=D.FURN,C=D.COKE,S=W.DEPOT2.SCENE,P=W.PHYSDATA,G=P&&P.G>0?P.G:9.81,fin=Number.isFinite,cl=(v,a,b)=>v>a?(v<b?v:b):a,sm=u=>{u=cl(u,0,1);return u*u*(3-2*u)};
const CAST0=U.TAP0+S.T_TAP+S.T_CARRY,CELL=S.T_CAST/4;
// események egy lépésben (bitek): hang és szikra ezekből indul
const EV={HIT:1,LIFT:2,SET:4,CHARGE:8,TAP:16,POUR:32,SINK:64,MOVE:128,COKE:256,HOOK:512};
const DLIN={EV,CAST0,CELL,
 make(){return{h:0,beat:0,u:0/* az aljáratban */,p0:0/* aknánál */,p1:0/* kalapácsnál */,p2:0/* hűtőkapunál */,stack:0,charge:0/* a torokban vár */,f:0/* a kohóban */,q:-1/* a kohó órája; -1: áll */,m:new Float32Array(4)/* tele formák */,rel:-1/* ebben az ütemben ürülő forma */,nx:0/* a soron következő forma */,coke:C.START,tk:0/* a targoncák órája */,ev:0}},
 total(o){return o.u+o.p0+o.p1+o.p2+o.stack+o.charge+o.f+o.m[0]+o.m[1]+o.m[2]+o.m[3]},
 // félidős állapot n lemezzel: a sorban és a kohóban munka van, a többi a rakaton
 seed(o,n){o.h=0;o.beat=0;o.u=o.p0=o.p1=o.p2=1;o.m.fill(0);o.nx=0;o.rel=-1;o.charge=0;o.f=4;o.q=U.TAP0-6;o.stack=Math.max(0,n-8);o.coke=C.START;o.ev=0;return o},
 beatOver(o){o.beat++;if(o.p2){o.p2=0;o.stack++}o.p2=o.p1;o.p1=o.p0;o.p0=o.u;o.u=0;o.rel=-1;
  if(o.m[o.nx]>=1){o.m[o.nx]=0;o.u=1;o.rel=o.nx;o.nx=(o.nx+1)%4;o.ev|=EV.SINK}},
 hit(o,a,b,t){return a<t&&b>=t},
 step(o,dt){o.ev=0;if(!(dt>0)||!fin(dt))return o;let n=Math.min(200,Math.ceil(dt/.05));const d=Math.min(.05,dt/n);for(;n>0;n--)DLIN.sub(o,d);return o},
 sub(o,d){const a=o.h;let b=a+d;
  if(o.p1)for(let i=0;i<L.BLOWS;i++)if(DLIN.hit(o,a,b,i*L.T_BLOW+L.T_FALL))o.ev|=EV.HIT;
  if((o.p0||o.p1||o.p2)&&DLIN.hit(o,a,b,L.T_WORK))o.ev|=EV.MOVE;
  if(o.p2){if(DLIN.hit(o,a,b,L.HOOK))o.ev|=EV.HOOK;if(DLIN.hit(o,a,b,L.LIFT))o.ev|=EV.LIFT;if(DLIN.hit(o,a,b,L.SET))o.ev|=EV.SET}
  if(b>=L.BEAT){b-=L.BEAT;o.h=b;DLIN.beatOver(o)}else o.h=b;
  // kohó
  if(o.q<0){if(o.charge>=U.CHARGE){o.charge-=U.CHARGE;o.f+=U.CHARGE;o.q=0}}
  else{const p=o.q,q=p+d;if(DLIN.hit(o,p,q,U.TAP0))o.ev|=EV.TAP;
   for(let i=0;i<4;i++){if(DLIN.hit(o,p,q,CAST0+(i+.25)*CELL))o.ev|=EV.POUR;if(DLIN.hit(o,p,q,CAST0+(i+.88)*CELL)&&o.f>0&&!(o.m[i]>=1)){o.f--;o.m[i]=1}}
   o.coke=Math.max(0,o.coke-C.BURN*d/U.CYC);o.q=q>=U.CYC?(o.f=0,-1):q}
  // targoncák: ha tele a koksztároló, a két állomáson megállnak
  const H=W.DYRD.HALF,k=o.tk%H;if(k>0||o.coke<=C.MAX-1){const t=o.tk+d;if(DLIN.hit(o,k,k+d,W.DEPOT2.TRUCK.T_WAIT/2)){o.coke=Math.min(C.MAX,o.coke+1);o.ev|=EV.COKE}
   o.tk=k+d>=H?Math.round((o.tk-k)/H+1)%2*H:t}},
 // ---- a sor mozgása az ütemen belül ----
 // hol tart az i. állomásról induló lemez (0 akna, 1 kalapács, 2 hűtőkapu)
 x(i,h){const u=sm((h-L.T_WORK)/L.T_MOVE);return L.X[i]+(L.X[i+1]-L.X[i])*u},
 // a kalapácsfej magassága 0..1: szabadesés + gőznyomás, majd egyenletes visszaemelés
 ram(h){if(!(h>=0)||h>=L.BLOWS*L.T_BLOW)return 1;const u=h%L.T_BLOW;if(u<L.T_FALL){const q=u/L.T_FALL;return 1-q*q}if(u<L.T_FALL+.14)return 0;return sm((u-L.T_FALL-.14)/(L.T_BLOW-L.T_FALL-.3))},
 // a becsapódás sebessége (m/s), F gőzerővel gyorsított m tömegre
 vHit(f,m,y){y=y>0&&fin(y)?y:0;const a=G+(m>0&&fin(f)&&f>0?f/m:0);return Math.sqrt(2*a*y)},
 // hány ütés érte eddig (0..BLOWS)
 blows(h){let n=0;for(let i=0;i<L.BLOWS;i++)if(h>=i*L.T_BLOW+L.T_FALL)n++;return n},
 // a tuskó magassága és hossza n ütés után (arány; a szorzatuk 1)
 flat(n){return Math.pow(L.SQUASH,cl(n,0,L.BLOWS))},
 // hőmérséklet: t mp levegőn, w mp a vízpermetben
 temp(t,w){t=t>0?Math.min(t,1e6):0;w=w>0?Math.min(w,1e6):0;return L.T_COLD+(L.T_HOT-L.T_COLD)*Math.exp(-t/L.TAU_AIR-w/L.TAU_WET)},
 // izzás 0..1; 480 °C alatt nem világít
 glow(t){return fin(t)?cl((t-480)/(L.T_HOT-480),0,1):0},
 // az i. állomásról induló lemez hőmérséklete az ütem h pillanatában
 heat(i,h){h=cl(fin(h)?h:0,0,L.BEAT);if(i<2)return DLIN.temp(i*L.BEAT+h,i===1&&h>7?h-7:0);return DLIN.temp(2*L.BEAT+h,L.BEAT-7+h)},
 // az emelt lemez magassága 0 (sor) .. 1 (gém alatt), majd oldalra a rakatra: o = [emelés, oldalra]
 lift(h,o){o[0]=sm((h-L.LIFT)/(L.TOP-L.LIFT));o[1]=sm((h-L.TOP)/(L.SET-L.TOP));return o},
 // ---- kohó: a láng ereje és színe; fázis: 0 áll, 1 beöntés, 2 olvasztás, 3 mintavétel, 4 csapolás és öntés
 phase(q){return!(q>=0)?0:q<U.T_CHARGE?1:q<U.SAMPLE[0]?2:q<U.TAP0?3:4},
 fire(q){if(!(q>=0))return U.IDLE;if(q<U.T_CHARGE)return U.IDLE+(1.25-U.IDLE)*Math.sin(cl(q/U.T_CHARGE,0,1)*Math.PI*.7);const a=U.IDLE+(1.25-U.IDLE)*Math.sin(Math.PI*.7);if(q<U.TAP0)return a+(1.12-a)*sm((q-U.T_CHARGE)/9);return 1.12-(1.12-U.IDLE)*sm((q-U.TAP0)/(U.CYC-U.TAP0))},
 white(q){return!(q>=0)?0:q<U.TAP0?sm((q-U.T_CHARGE)/(U.SAMPLE[0]-U.T_CHARGE)):1-sm((q-U.TAP0)/8)},
 // az öntés ciklusideje (render/depot2/foundry.js); csapolás előtt és álló kohónál negatív
 cast(q){return q>=U.TAP0?q-U.TAP0:-1}
};
W.DLIN=Object.freeze(DLIN);
})(typeof window!=='undefined'?window:globalThis);
