/* core/physics/liftshell.js – a teherlift nyomásálló kabinjának szilárdsága (LSH). Tiszta, determinisztikus; SI; Node alatt is fut.
     fal (vastag falú henger, külső nyomás, Lamé):  σ_max = 2·p·r_k²/(r_k² − r_b²)  a belső felületen
     szükséges külső sugár:  r_k = r_b/√(1 − 2p/σ_eng),  σ_eng = Y/SF
     kötél:  F = (m_gép + m_kabin)·g + n·q·L·g ;  n a legkisebb páros szám, amelynél F ≤ n·F_szakító/SF_kötél */
(function(W){
'use strict';
const D=W.LSHDATA,X=W.PHX,G=W.PHYSDATA.G,pos=v=>Math.max(0,X.fin(+v,0));
const LSH={
 // falvastagság (m) p nyomáson, Y folyáshatárral; Infinity helyett -1, ha az anyag nem bírja
 need(p,Y){const q=1-2*pos(p)*D.SF/Math.max(Y,1);return q>1e-6?Math.max(D.WALL_MIN,D.R_IN*(1/Math.sqrt(q)-1)):-1},
 // a leggyengébb anyagfokozat (0–3), amely a megengedett falvastagsággal elbírja a nyomást
 tier(p){const n=D.MAT.length;for(let i=0;i<n;i++){const w=LSH.need(p,D.MAT[i].Y);if(w>=0&&w<=D.WALL_MAX)return i}return n-1},
 wall(p){const w=LSH.need(p,D.MAT[LSH.tier(p)].Y);return w<0?D.WALL_MAX:Math.min(w,D.WALL_MAX)},
 // a legnagyobb feszültség (Pa) w falvastagságnál
 stress(p,w){const a=D.R_IN,b=a+Math.max(pos(w),1e-6);return 2*pos(p)*b*b/(b*b-a*a)},
 mass(w,rho){const a=D.R_IN,b=a+pos(w);return Math.PI*(b*b-a*a)*D.LEN*rho+2*Math.PI*b*b*pos(w)*rho+D.FRAME_KG},
 ropes(m,L){const q=D.ROPE_BREAK/D.ROPE_SF-D.ROPE_KGM*pos(L)*G;return Math.max(D.ROPE_MIN,D.ROPE_EVEN*Math.ceil(pos(m)*G/Math.max(q,1)/D.ROPE_EVEN))},
 // pMax: a legmélyebb megálló nyomása (erre épül a kabin), p: a választott megállóé, m: a gép tömege, L: egy kötél hossza
 eval(pMax,p,m,L,o){const i=LSH.tier(pMax),M=D.MAT[i],w=LSH.wall(pMax),mc=LSH.mass(w,M.RHO),n=LSH.ropes(pos(m)+mc,L);
  o.tier=i;o.wall=w;o.p=pos(p);o.mass=mc;o.n=n;o.load=(pos(m)+mc)*G+n*D.ROPE_KGM*pos(L)*G;o.cap=n*D.ROPE_BREAK;
  o.sfw=X.clamp(X.div(M.Y,LSH.stress(p,w)),0,999);o.sfr=X.clamp(X.div(o.cap,o.load),0,999);return o}
};
W.LSH=LSH;
})(typeof window!=='undefined'?window:globalThis);
