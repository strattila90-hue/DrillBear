/* core/physics/undercarriage.js – v8.02: a behúzható futómű mozgástana (UCG). Tiszta számítás SI-ben, DOM nélkül, foglalás nélkül.
   Bemenet: L a test emelése (m, 0…LIFT), dep a süllyedés (0 felszín … 1 fúrás). Állapotot nem tárol, így a mentésben sincs nyoma.
   Sorrend lefelé: lámpák be -> test le (L) -> talp az aknába (dep 0…RISE_D) -> ajtó zár (RISE_D…1) -> csak ezután feszülhet ki a tolólap. */
(function(W){
'use strict';
const D=W.UCDATA,cl=(v,a,b)=>v<a?a:v>b?b:v,fin=v=>Number.isFinite(v)?v:0,ss=t=>{t=cl(t,0,1);return t*t*(3-2*t)};
const UCG={
 L(v){return cl(fin(v),0,D.LIFT)},
 rise(dep){return(D.CY-D.CY_IN)*ss(fin(dep)/D.RISE_D)},                       // ennyivel emelkedik a talp a helyzetéből (m)
 axle(L,dep){return D.CY+UCG.L(L)-UCG.rise(dep)},                              // a tengely a hajótest rendszerében
 door(L,dep){return ss((fin(dep)-D.RISE_D)/(1-D.RISE_D))*(1-ss(UCG.L(L)/D.DOOR_L))},// 0 nyitva … 1 zárva
 shoe(L,dep){return UCG.L(L)>D.DOOR_L?0:ss((fin(dep)-D.SHOE_D[0])/(D.SHOE_D[1]-D.SHOE_D[0]))},// a tolólap engedélye
 lamp(L){return ss((UCG.L(L)-D.LAMP.L0)/(D.LIFT-D.LAMP.L0))},                  // a felszíni fényszóró: 0 behúzva … 1 kint
 /* a felfüggesztés egy görgőnél, a tengely magasságához képest: O = [kar csapja x, y, agy x, y, rugó felső csapja x, y, alsó x, y, a rugó hossza] */
 strut(O,u,i,z){const q=D.U[u]||D.U[0],x=q.w[i]!==undefined?q.w[i]:q.w[0],hy=q.wy-cl(fin(z),-.36,.36);
  O[0]=x+D.ARM[0];O[1]=D.ARM[1];O[2]=x;O[3]=hy;O[4]=x+D.SPR_T[0];O[5]=D.SPR_T[1];O[6]=x+D.SPR_B[0];O[7]=hy+D.SPR_B[1];O[8]=Math.hypot(O[6]-O[4],O[7]-O[5]);return O},
 /* a teleszkópos oszlop: O = [köpeny alja, első fokozat alja, talp] a hajótest rendszerében */
 leg(O,L,dep){const a=UCG.axle(L,dep)+D.LEG_FOOT,h=Math.max(D.CY_IN+D.LEG_FOOT-D.LEG_TOP,1e-3),b=D.LEG_TOP+Math.max(h,D.STAGE_MIN),o=Math.max(0,a-b);
  O[0]=Math.min(b,a);O[1]=Math.min(a,b+o*.5);O[2]=a;return O},
 /* az ollós kar könyöke: O = [x eltérés, y]; a két vége (0, y0) és (0, y1) */
 knee(O,y0,y1){const h=Math.max(0,fin(y1)-fin(y0))/2;O[0]=Math.sqrt(Math.max(0,D.SCI*D.SCI-h*h));O[1]=fin(y0)+h;return O},
 // v8.41: a w mélységben (m) lévő pont eltolása a képen: O = [előre, le] (m); hibás bemenetre 0
 off(O,w){const q=D.D3;w=Math.max(0,fin(w));O[0]=q.KX*w;O[1]=-q.KY*w;return O},
 // látszik-e (> 0) a láncszem futófelülete, ha a lánc érintője th szögben áll (0: a felső szakasz)
 face(th){const q=D.D3;return Math.sin(fin(th))*q.KX+Math.cos(fin(th))*q.KY},
 // a lánc előre sütött állása (0…n−1): trk a megtett út, p egy láncszem hossza (m)
 step(trk,p,n){if(!(p>0)||!(n>0))return 0;const u=fin(trk)/p;return Math.floor((u-Math.floor(u))*n)%n},
 /* a fényszórók lencséje a hajótest rendszerében; run: fúrás közben a résfény ég */
 lens(O,k,L,dep){const M=D.LAMP,u=UCG.lamp(L);if(u<.5){O[0]=M.SLIT[0];O[1]=k?M.SLIT[1]:-M.SLIT[1];return O}
  if(k){O[0]=M.LOW[0];O[1]=UCG.axle(L,dep)+M.LOW[1]}else{O[0]=M.TOP[0]+M.R;O[1]=M.TOP[1]+(1-u)*M.SINK}return O}
};
W.UCG=UCG;
})(typeof window!=='undefined'?window:globalThis);
