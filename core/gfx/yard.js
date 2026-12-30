/* DrillBear v8.28 – a homokos udvar távlata: tiszta számítás (YRDC), felület és rajz nélkül. Adat: data/yard.js.
   A hosszak méterben, a képernyő K képpont/m. Hibás bemenetre véges, semleges érték jön. */
(function(W){
'use strict';
const D=()=>W.YARDDATA,cl=(v,a,b)=>v>a?(v<b?v:b):a,num=(v,d)=>Number.isFinite(v)?v:d;
const YRDC={
 // y méterrel a gépek síkja mögött: a talaj képmagassága (m) és a méretarány
 z(y){const d=D(),q=Math.max(0,num(y,0));return d.H*q/(d.D+q)},
 f(y){const d=D();return d.D/(d.D+Math.max(0,num(y,0)))},
 // ugyanez a képmagasságból (a talaj egy sorának méretaránya)
 fz(z){const d=D();return Math.max(1e-3,1-num(z,0)/d.H)},
 // a képernyő x-e: m a világban, rx a kamera helye, cx a képközép, f a méretarány
 sx(m,rx,cx,K,f){return cx+(m-rx)*K*f},
 // a nyírás: az a méternél kezdődő csempe képe képpontonként ennyit csúszik el (egyetlen másolással pontos távlat)
 shear(a,rx){return(num(a,0)-num(rx,0))/D().H},
 // mennyire látszik az udvar (0..1) a kamera helye és a látott fél szélesség (m) szerint
 alpha(rx,half){const d=D(),q=d.ZONE;if(!Number.isFinite(rx))return 0;const e=Math.min(q[3],d.HILL_X-d.HILL_PAD-Math.max(0,num(half,0))),s=Math.min(q[2],e-d.FADE);
  const u=rx<q[1]?(rx-q[0])/(q[1]-q[0]):rx>s?(e-rx)/Math.max(1e-6,e-s):1,c=cl(u,0,1);return c*c*(3-2*c)},
 // az első és az utolsó látható csempe száma (a felső, legsűrűbb sor szerint)
 first(rx,cx,K){const d=D();return Math.floor((rx-cx/(K*YRDC.fz(d.ZT)))/d.TILE)},
 last(rx,cx,w,K){const d=D();return Math.floor((rx+(w-cx)/(K*YRDC.fz(d.ZT)))/d.TILE)},
 // az árnyalat lépcsője (egész): napszak és borultság
 key(day,cast){const d=D();return Math.round(cl(num(day,1),0,1)*d.DQ)*(d.CQ+1)+Math.round(cl(num(cast,0),0,1)*d.CQ)},
 // a napszak-borultság lépcsők száma: e fölött a kulcs az eső és a hó lépcsőjét is hordozza (kulcs = árnyalat + KN·wx)
 kn(){const d=D();return(d.DQ+1)*(d.CQ+1)},
 // az eső (nedvesség) és a hó lépcsője: 0 száraz, 1..WET_N nedves, fölötte a hó; a hó az erősebb
 wx(damp,snow){const x=D().WX,s=Math.round(cl(num(snow,0),0,1)*x.SNOW_N),w=Math.round(cl(num(damp,0),0,1)*x.WET_N);return s>0?x.WET_N+s:w}
};
W.YRDC=YRDC;
})(typeof window!=='undefined'?window:globalThis);
