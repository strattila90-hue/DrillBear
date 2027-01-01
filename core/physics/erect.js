/* core/physics/erect.js – v7.95: a hidraulikus felállító fizikája (ERC): a teleszkópos munkahenger hossza, erőkarja, ereje, nyomása
   a gép szögéből és tömegéből, az emelés ideje és mozgása. Tiszta, determinisztikus; Node alatt is fut; futás közben nem foglal.
   Szög: 0 fekvő, π/2 függőleges gép. Hosszak gép-méterben (data/erect.js SC-vel szorozva világ-m), erő N, nyomás Pa.
   Erőegyensúly a forgáspontra: N·F·r = m·g·x, ahol r a henger, x a súlypont erőkarja. */
(function(W){
'use strict';
const D=W.ERECTDATA,P=W.PHYSDATA,Q=Math.PI/2,fin=Number.isFinite,cl=(v,a,b)=>v>a?(v<b?v:b):a,N=D.TAB_N,G=P&&P.G>0?P.G:9.81;
const pin=new Float64Array(2),TL=new Float64Array(N+1);
const ang=a=>fin(a)?cl(a,0,Q):0,ss=v=>v<=0?0:v>=1?1:v*v*(3-2*v);
// a behúzott lánctalp talpa a felső csaphoz képest: távolság, szög
const BD=D.BOG,SW=D.STOW,BX=D.FOOT[0]-D.PIN[0],BY=BD.IN+BD.R-D.FOOT[1]-D.PIN[1],RS=Math.hypot(BX,BY),AE=Math.atan2(BY,BX);
const ERC={
 // a forgáspont magassága: a gép orra a felálláskor a talajra ereszkedik
 h(a){a=ang(a);const c=Math.cos(a);return D.H0*(1-Math.sin(a))+D.AX*c*c},
 // egy géphez kötött pont helye: o[0] a forgáspont mögött (m), o[1] a talaj fölött (m)
 at(q,a,o){a=ang(a);const c=Math.cos(a),s=Math.sin(a);o[0]=-q[0]*c+q[1]*s-D.AX*c*s;o[1]=ERC.h(a)-q[0]*s-q[1]*c;return o},
 // a lánctalp gurulása emelés közben: 0 a fekvő gép alatti helyén … 1 az álló gép mellett; a talp távolsága a forgásponttól
 roll(a){return ss((ang(a)-D.ROLL_A)/(Q-D.ROLL_A))},
 foot(a){return -D.FOOT[0]+(D.NEAR+D.FOOT[0])*ERC.roll(a)},
 // a munkahenger hossza (csaptól csapig)
 len(a){ERC.at(D.PIN,a,pin);return Math.hypot(pin[0]-ERC.foot(a),pin[1]-D.FOOT[1])},
 // a henger erőkarja a forgáspontra
 arm(a){ERC.at(D.PIN,a,pin);const fx=ERC.foot(a),fy=D.FOOT[1],dx=pin[0]-fx,dy=pin[1]-fy,l=Math.max(1e-6,Math.hypot(dx,dy));return Math.abs(fx*dy-(fy-ERC.h(a))*dx)/l},
 // a súlypont vízszintes távolsága a forgásponttól
 cg(a){ERC.at(D.CG,a,pin);return Math.max(0,pin[0])},
 // a teljesen kitolt henger hossza: nem lehet ennél hosszabb
 max(){return D.BARREL*(1+D.STAGES*D.STAGE_K)},
 // az i. fokozat (0-tól) kitolása: előbb a vastagabb megy ki
 stage(L,i){const s=D.BARREL*D.STAGE_K;return cl((fin(L)?L:0)-D.BARREL-i*s,0,s)},
 // egy henger ereje, N (g: helyi nehézségi gyorsulás)
 force(m,a,g){if(!(m>0)||!fin(m))return 0;return m*(g>0&&fin(g)?g:G)*ERC.cg(a)/Math.max(.2,ERC.arm(a))/D.N_CYL},
 area(m){return D.A0*Math.pow(cl(fin(m)?m/D.M0:1,.05,1e5),D.A_EXP)},
 press(m,a,g){const p=ERC.force(m,a,g)/ERC.area(m);return fin(p)?cl(p,0,D.P_MAX):0},
 // az emelés ideje, s: emelési munka / szivattyú-teljesítmény, két korlát közt
 time(m,g){if(!(m>0)||!fin(m))return D.T_MIN;const h=(-D.CG[0]-D.H0-D.AX)*D.SC,p=D.POWER*Math.pow(m/D.M0,D.PW_EXP)*D.ETA;return cl(m*(g>0&&fin(g)?g:G)*h/p,D.T_MIN,D.T_MAX)},
 // a dugattyú útja (0..1) az emelés idejének u részénél: gyorsul, egyenletes, lassul (a sebesség folytonos)
 stroke(u){u=fin(u)?cl(u,0,1):0;const r=D.RAMP,v=1/(1-r);return u<r?v*u*u/(2*r):u>1-r?1-v*(1-u)*(1-u)/(2*r):v*(u-r/2)},
 // a hosszhoz tartozó szög (táblázatból, egyenes közelítéssel)
 angle(L){if(!fin(L)||L<=TL[0])return 0;if(L>=TL[N])return Q;let a=0,b=N;while(b-a>1){const c=(a+b)>>1;if(TL[c]<=L)a=c;else b=c}return Q*(a+(L-TL[a])/Math.max(1e-9,TL[b]-TL[a]))/N},
 // a gép szöge: a0-ból a1-be, az emelés u részénél (a henger egyenletesen tolja, a szög ebből adódik)
 move(a0,a1,u){a0=ang(a0);a1=ang(a1);if(!(u>0))return a0;if(u>=1)return a1;const l0=ERC.len(a0),l1=ERC.len(a1);return ERC.angle(l0+(l1-l0)*ERC.stroke(u))},
 // a művelet szakaszai p (0..1) szerint: talpak, bölcső, emelés
 // dir < 0: lefekvés, a szakaszok fordított sorrendben
 lift(p,dir){if(dir<0)return 1-ERC.lift(1-p);const H=D.PH,a=H.LEG+H.CLAMP,b=1-H.LOCK-H.OUT;return cl((p-a)/(b-a),0,1)},
 // a hátsó lánctalp helyzete: 0 a talajon … 1 az aknájában (felálláskor a végén húzódik be, lefekvéskor az elején ereszkedik le)
 bay(p,dir){if(dir<0)p=1-p;return cl((p-1+D.PH.OUT)/D.PH.OUT,0,1)},
 /* v8.72: a henger talpa (a lánctalp kereszttartóján) a test rendszerében a behúzás u részénél: o = [a, b, a lánctalp szöge a testhez képest (rad)]; a0, b0, t0: a talajon álló helye és szöge.
    Retesz: a lánctalp a hengerekkel párhuzamosan; fölhúzás a henger mentén; végül a felső csap körül, állandó sugárral csukódik az aknába */
 bog(u,a0,b0,t0,o){u=fin(u)?cl(u,0,1):0;const T=SW.T,P=D.PIN,S0=cl(SW.S0+(a0+D.FOOT[1])*SW.UPH,SW.S_MIN,SW.S0);/* emelkedőn a talaj magasabban van: a lánctalp is feljebb reteszel */
  if(u<T[0]){const v=u/T[0],s=ss(v);o[0]=a0+(P[0]+S0*Math.cos(SW.A0)-a0)*s;o[1]=b0+(P[1]+S0*Math.sin(SW.A0)-b0)*s;o[2]=t0+(SW.A0-AE-t0)*ss((v-SW.TILT)/(1-SW.TILT));return o}
  const v=ss((u-T[0])/(T[1]-T[0])),w=ss((u-T[1])/(T[2]-T[1])),r=S0+(RS-S0)*v,h=SW.A0+(SW.A1-SW.A0)*v+(AE-SW.A1)*w;o[0]=P[0]+r*Math.cos(h);o[1]=P[1]+r*Math.sin(h);o[2]=h-AE;return o},
 /* igaz, ha a lánctalp és a hengerek a has vonala alatt vannak (a hengerek csak az akna nyílásán, n0…n1 közt lépnek ki): ilyenkor a rajzot nem kell a testhez vágni. o: bog() eredménye; hl, hh: a lánctalp rajzának fél hossza, fél magassága */
 free(o,n0,n1,belly,hl,hh){const s=Math.sin(o[2]),c=Math.cos(o[2]),hx=D.FOOT[0]-BD.A,hy=BD.R-D.FOOT[1],P=D.PIN,x=P[0]+(o[0]-P[0])*(belly-P[1])/Math.max(1e-6,o[1]-P[1]),g=D.GAP;return o[1]-hx*s-hy*c-Math.abs(s)*hl-Math.abs(c)*hh>belly+g&&x>n0+g&&x<n1-g},
 // a hátsó akna ajtaja a behúzás u részénél: 0 nyitva … 1 zárva
 door(u){return ss((fin(u)?u:0)-SW.T[2]>0?(u-SW.T[2])/(1-SW.T[2]):0)},
 /* a művelet állása az idő x részénél; k: a lánctalp mozgásának (ki- vagy behúzás) része az időből. A többi szakasz arányosan osztozik a maradékon */
 prog(x,k,dir){x=fin(x)?cl(x,0,1):0;if(dir<0)return 1-ERC.prog(1-x,k,1);k=fin(k)?cl(k,1e-3,.999):D.PH.OUT;const b=1-D.PH.OUT;return x>=1?1:Math.min(1,x<1-k?b*x/(1-k):b+D.PH.OUT*(x-1+k)/k)},
 // ugyanez fordítva: az időnek hányad részénél tart a p állás
 when(p,k,dir){p=fin(p)?cl(p,0,1):0;if(dir<0)return 1-ERC.when(1-p,k,1);k=fin(k)?cl(k,1e-3,.999):D.PH.OUT;const b=1-D.PH.OUT;return p<b?p/b*(1-k):1-k+(p-b)/D.PH.OUT*k},
 legs(p){return Math.min(cl(p/D.PH.LEG,0,1),cl((1-p)/D.PH.OUT,0,1))},
 clamp(p){const H=D.PH;return Math.min(cl((p-H.LEG)/H.CLAMP,0,1),cl((1-H.OUT-p)/H.LOCK,0,1))}
};
for(let i=0;i<=N;i++)TL[i]=ERC.len(Q*i/N);
W.ERC=Object.freeze(ERC);
})(typeof window!=='undefined'?window:globalThis);
