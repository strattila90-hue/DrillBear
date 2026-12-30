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
 // mennyire látszik az udvar (0..1) a kamera helye szerint: a teljes pályán 1
 alpha(rx){const q=D().ZONE;if(!Number.isFinite(rx))return 0;const u=rx<q[1]?(rx-q[0])/(q[1]-q[0]):rx>q[2]?(q[3]-rx)/(q[3]-q[2]):1,c=cl(u,0,1);return c*c*(3-2*c)},
 /* domboldal: az a méternél kezdődő homokcsempe [m0, m1] szelete egyetlen átalakítással a terepre fektetve; e0, e1 a szelet két végének magassága a kamera szintjéhez képest (m).
    A talaj minden sora ugyanaz a domb, f méretarányban: Y = Ys − K·(z + f·e). Az f és a z a képen elsőfokú, ezért az eredmény pontosan affin.
    o = [b, c, d, e, f] a setTransform(1, b, c, d, e, f) számai; hamis, ha a szelet a szem fölött van (hátulja nem látszik). */
 slope(o,a,m0,m1,e0,e1,rx,cx,Ys,K){const d=D(),s=(num(e1,0)-num(e0,0))/Math.max(1e-6,m1-m0),ea=num(e0,0)+s*(a-m0),q=(a-rx)/d.H;o[0]=-s;o[1]=q;o[2]=1-ea/d.H;o[3]=cx+(a-rx)*K;o[4]=Ys-K*ea;return 1-(num(e0,0)+num(e1,0))/2/d.H>d.SLICE.D_MIN},
 // az első és az utolsó látható csempe száma; v8.34: a felső (legsűrűbb) és az alsó sor közül mindig a tágabb – ha a kamera közepe a képen kívül van, az alsó az
 first(rx,cx,K){const d=D(),q=-cx/K;return Math.floor((rx+Math.min(q,q/YRDC.fz(d.ZT)))/d.TILE)},
 last(rx,cx,w,K){const d=D();const q=(w-cx)/K;return Math.floor((rx+Math.max(q,q/YRDC.fz(d.ZT)))/d.TILE)},
 // az árnyalat lépcsője (egész): napszak és borultság
 key(day,cast){const d=D();return Math.round(cl(num(day,1),0,1)*d.DQ)*(d.CQ+1)+Math.round(cl(num(cast,0),0,1)*d.CQ)},
 // a napszak-borultság lépcsők száma: e fölött a kulcs az eső és a hó lépcsőjét is hordozza (kulcs = árnyalat + KN·wx)
 kn(){const d=D();return(d.DQ+1)*(d.CQ+1)},
 // az eső (nedvesség) és a hó lépcsője: 0 száraz, 1..WET_N nedves, fölötte a hó; a hó az erősebb
 wx(damp,snow){const x=D().WX,s=Math.round(cl(num(snow,0),0,1)*x.SNOW_N),w=Math.round(cl(num(damp,0),0,1)*x.WET_N);return s>0?x.WET_N+s:w}
};
W.YRDC=YRDC;
})(typeof window!=='undefined'?window:globalThis);
