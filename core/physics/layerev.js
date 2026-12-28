/* core/physics/layerev.js – a három réteghelyzet tiszta, determinisztikus képletei (LEVC, v7.99). SI; nincs DOM, hang, játékállapot; a lépések a hívó objektumába írnak.
   r = terhelés / optimális terhelés (automata: 1; álló gép: 0)

   Gőz:        dp/dt = (P0·r·q − p)/τ        dq/dt = −p/(PK·T_B)            T_B álló gépnél rövid (nyitott szelep); p túlnyomás [Pa], q a zseb maradéka 0..1; p ≥ PK: kitörés
   Rezonancia: H(r) = 1/√((1−r²)² + (2ζr)²)  da/dt = (A_s·H(r) − a)/τ        a kitérés [m]; a ≥ AK: törés (álló gépnél nincs gerjesztés)
   Sodrás:     c(t) = ±k·C·sin(2πt/T)        dy/dt = c + u,  du/dt = −u/τ    y kitérés [m], |y| ≤ Y
               út-szorzó: 1 + LOSS·(y/Y)²    haladás szorzója: ennek reciproka */
(function(W){
'use strict';
const X=W.PHX,D=W.LAYEREV,A=D.STEAM,B=D.RESO,G=D.DRIFT;
const R_MAX=2,rat=r=>X.clamp(X.fin(r,0),0,R_MAX);
const C={
 // a terhelés aránya az optimumhoz; hibás bemenetnél automata
 ratio(w,o){return w>=0&&o>0?rat(X.div(w,o)):1},
 steam(o,r,h){const p=Math.max(0,X.fin(o.p,0)),q=X.clamp(X.fin(o.q,0),0,1);h=X.clamp(X.fin(h,0),0,1);
  o.p=Math.max(0,p+(A.P0*rat(r)*q-p)/A.TAU*h);o.q=X.clamp(q-p/(A.PK*(r>0?A.TB:A.TB_ST))*h,0,1);return o},
 steamDone(o){return o.q<=A.Q_SAFE&&o.p<=A.P_SAFE*A.PK||!(A.P0*o.q>A.P_SAFE*A.PK)},
 H(r){r=rat(r);const a=1-r*r,b=2*B.ZETA*r;return 1/Math.sqrt(Math.max(1e-6,a*a+b*b))},
 // tartós kitérés a terhelésnél, AK arányában
 level(r){return r>0?B.AS*C.H(r)/B.AK:0},
 reso(o,r,h){const a=Math.max(0,X.fin(o.a,0));h=X.clamp(X.fin(h,0),0,1);o.a=Math.max(0,a+((r>0?B.AS*C.H(r):0)-a)/B.TAU*h);return o},
 passLen(v){return X.clamp(X.fin(v,0)*B.PASS_S,B.LEN[0],B.LEN[1])},
 flow(t,dir,k){return t>0&&t<G.LEN?(dir<0?-1:1)*G.C*(k>=0&&k<=1?k:1)*Math.sin(2*Math.PI*t/G.LEN):0},
 drift(o,t,dir,h,k){const u=X.fin(o.u,0);h=X.clamp(X.fin(h,0),0,1);o.y=X.clamp(X.fin(o.y,0)+(C.flow(t,dir,k)+u)*h,-G.Y,G.Y);o.u=X.fin(u*(1-Math.min(1,h/G.TAU)),0);return o},
 way(y){const q=X.clamp(X.fin(y,0)/G.Y,-1,1);return 1+G.LOSS*q*q},
 // az épség sérülés után, %: HP_MIN alá nem visz, és ami már alatta van, nem sérül
 hurt(hp,n){hp=X.fin(hp,0);return hp<=D.HP_MIN?hp:Math.max(D.HP_MIN,hp-Math.max(0,X.fin(n,0)))},
 // az esedékes hely sorszáma (a legmélyebb a le és d között), vagy −1
 due(le,d){let r=-1;for(let i=0;i<D.LIST.length;i++){const a=D.LIST[i].at;if(a>le&&a<=d)r=i}return r},
 // a mentett mező (a legmélyebb, már elintézett mélység) javítása; hiányzó mezőnél az eddigi legnagyobb mélység
 fix(v,max){return typeof v==='number'&&isFinite(v)&&v>=0?v:Math.max(0,X.fin(max,0))}
};
W.LEVC=C;if(typeof module!=='undefined')module.exports=C;
})(typeof window!=='undefined'?window:globalThis);
