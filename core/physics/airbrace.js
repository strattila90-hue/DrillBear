/* core/physics/airbrace.js – v8.74: a Légtámasz fizikája (ABRC): az orrán álló gép fordított ingája, a két oldal sűrített levegős fúvókái és a megfogó talaj. Számok: data/airbrace.js.
   Tiszta, determinisztikus, Node alatt is fut; futás közben nem foglal. Az állapot: th dőlés (rad), w szögsebesség (rad/s), cmd: melyik irányba kell tolni (−1, 0, 1), on: ugyanez, amíg a szelep éppen nyitva van, t: a kezdet óta eltelt idő (s), n: a kifúvások száma. */
(function(W){
'use strict';
const D=W.ABRD,P=W.PHYSDATA,G=P&&P.G>0?P.G:9.81,fin=Number.isFinite,cl=(v,a,b)=>v>a?(v<b?v:b):a,mix=(a,b,k)=>a+(b-a)*k;
const AG=G*D.LC/D.K2,AT=D.THR*D.LT/D.K2,AS=G*D.SHIFT/D.K2,KS=D.HOLD_W*D.HOLD_W,CS=2*D.HOLD_W;
const ABRC={
 mk(){return{th:0,w:0,cmd:0,on:0,t:0,n:0,hold:0,k1:1,k2:1}},
 // álvéletlen −1…1 egy egész magból és egy sorszámból
 rnd(seed,i){let h=Math.imul((seed|0)^0x9e3779b9,0x85ebca6b)+Math.imul(i+1,0xc2b2ae35)|0;h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;h=Math.imul(h,0x297a2d39);h^=h>>>15;return (h>>>0)/2147483648-1},
 // a gép elszabadul: a lánctalp elválása meglöki. A dőlés onnan folytatódik, ahol tart; k: a lökés erőssége
 free(s,seed,k){const V=D.VAR;s.w-=D.KICK*(fin(k)?k:1)*(1+V[0]*ABRC.rnd(seed,0));s.k1=1+V[1]*ABRC.rnd(seed,1);s.k2=1+V[2]*ABRC.rnd(seed,2);s.t=0;s.n=0;s.on=s.cmd=0;s.hold=0;return s},
 zero(s){s.th=s.w=s.hold=0;s.on=s.cmd=0;return s},
 // a lánctalp oldalra húzó hatása a behúzás u részénél: 1 a talajnál … 0 az aknában
 gear(u){const a=D.GEAR;return fin(u)?1-cl((u-a[0])/(a[1]-a[0]),0,1):0},
 // a megfogás: a talajban lévő fej (depth, m) vagy a talajon álló lánctalp (u: a behúzás része) tartja-e a gépet; 0 semmi … 1 szilárdan
 sup(depth,u){const a=fin(depth)?cl(depth/D.DIG,0,1):0,b=fin(u)?cl(1-u/D.TOUCH,0,1):0;return a>b?a:b},
 /* egy képkocka: dt (s), sup: a megfogás (0–1), gear: a lánctalp húzása (0–1) */
 step(s,dt,sup,gear){if(!fin(s.th)||!fin(s.w))ABRC.zero(s);if(!(dt>0))return s;if(!(dt<=D.DT_MAX))return ABRC.zero(s);sup=fin(sup)?cl(sup,0,1):1;gear=fin(gear)?cl(gear,0,1):0;
  const n=Math.max(1,Math.ceil(dt/D.DT-1e-9)),h=dt/n;
  for(let i=0;i<n;i++){s.t+=h;if(s.hold>0)s.hold-=h;
   if(sup>=.5)s.on=s.cmd=0;
   else{const k=cl(s.t/D.WAKE,0,1),q=s.th+s.w*mix(D.TA[0],D.TA[1],k);
    if(!s.cmd){if(Math.abs(q)>mix(D.ON[0]*s.k1,D.ON[1],k))s.cmd=q>0?-1:1}else if(q*s.cmd>D.OV*s.k2*(1-k))s.cmd=0;
    // a szelep impulzusokban dolgozik: OPEN ideig fúj, SHUT ideig szünetel; ha közben elég volt, hamarabb zár, de MIN ideig mindig fúj
    if(s.on&&s.cmd!==s.on&&s.hold<D.OPEN-D.MIN)s.hold=0;
    if(!(s.hold>0)){if(s.on){s.on=0;s.hold=D.SHUT}else if(s.cmd){s.on=s.cmd;s.n++;s.hold=D.OPEN}}}
   s.w+=((1-sup)*(AG*Math.sin(s.th)-AS*gear)+AT*s.on-sup*(KS*s.th+CS*s.w))*h;s.th+=s.w*h;
   if(s.th>D.MAX||s.th<-D.MAX){s.th=cl(s.th,-D.MAX,D.MAX);s.w=0}}
  return s},
 // indulhat-e a fúrás
 calm(s){return Math.abs(s.th)<D.CALM[0]&&Math.abs(s.w)<D.CALM[1]}
};
W.ABRC=Object.freeze(ABRC);
})(typeof window!=='undefined'?window:globalThis);
