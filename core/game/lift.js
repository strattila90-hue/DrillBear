/* core/game/lift.js – a LIFT tiszta számításai (LIFTC): megállók, árak, a talapzat magassága, a menet szakaszai. Node alatt is fut; UI, DOM és S nélkül. */
(function(W){
'use strict';
const D=W.LIFTDATA,cl=(v,a,b)=>v>a?(v<b?v:b):a,num=v=>Number.isFinite(+v)?+v:0,sm=u=>u*u*(3-2*u);
const LIFTC={
 n(v){return Math.floor(cl(num(v),0,D.MAX_N))},
 depth(k){return LIFTC.n(k)*D.STEP_M},
 // ennyi megálló építhető: csak addig, ahol a gép már járt
 reach(max){return LIFTC.n(num(max)/D.STEP_M+1e-9)},
 // a k. bővítés ára (k = 1, 2, …); tops: a rétegek alja (m)
 price(k,tops){const mid=(cl(num(k),1,D.MAX_N)-.5)*D.STEP_M,P=D.PRICE;let i=0;while(i<P.length-1&&i<tops.length-1&&mid>=tops[i])i++;return P[i]},
 // hány bővítés vehető a meglévő n fölé a pénzből, legfeljebb lim megállóig; out: [darab, ár]
 plan(n,lim,cash,tops,out){n=LIFTC.n(n);lim=LIFTC.n(lim);cash=num(cash);let c=0,s=0;while(n+c<lim){const p=LIFTC.price(n+c+1,tops);if(s+p>cash)break;s+=p;c++}out[0]=c;out[1]=s;return out},
 // menetdíj (Ft): fpm: a gép üzemanyaga lefelé, kész aknában (kg/m), d: mélység (m), p: Ft/kg
 fare(fpm,d,p){const v=D.FARE_K*Math.max(0,num(fpm))*Math.max(0,num(d))*Math.max(0,num(p));return Number.isFinite(v)?Math.round(v):0},
 // a földalatti megálló sorszáma egy pont mellett (0: nincs)
 near(x,d,n){const k=Math.round(num(d)/D.STEP_M);return k>=1&&k<=LIFTC.n(n)&&Math.abs(num(d)-k*D.STEP_M)<=D.NEAR_M&&Math.abs(num(x))<=D.HALL_W?k:0},
 // a talapzat magassága (m) a talaj fölött; két oldalt rámpa
 deck(x){const a=Math.abs(+x);if(!(a<D.DECK_W+D.RAMP))return 0;return a<=D.DECK_W?D.DECK_H:D.DECK_H*(D.DECK_W+D.RAMP-a)/D.RAMP},
 // a menet t mp után; o: {dy: a kocsi eltérése (m, lefelé pozitív), a: sötétség 0..1, g: kapu 0..1, sw: megérkezett-e, end}
 ride(t,dir,o){t=Math.max(0,num(t));const a=D.T_GATE,b=a+D.T_GO,e=b+D.T_IN,s=dir<0?-1:1;o.sw=t>=b;o.end=t>=e;
  if(t<b){const u=cl((t-a)/D.T_GO,0,1);o.g=cl(t/a,0,1);o.dy=s*D.TRAVEL_M*u*u;o.a=sm(cl((u-.35)/.6,0,1))}
  else{const u=cl((t-b)/D.T_IN,0,1),q=1-u;o.g=1-cl((u-.75)/.25,0,1);o.dy=-s*D.TRAVEL_M*q*q*(u<1?1:0);o.a=1-sm(cl(u/.6,0,1))}return o}
};
W.LIFTC=LIFTC;
})(typeof window!=='undefined'?window:globalThis);
