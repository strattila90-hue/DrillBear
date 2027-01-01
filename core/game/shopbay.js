/* core/game/shopbay.js – v8.67: a műhelyállás szabályai (WBAYC): hol kell állnia a gépnek, az odagurulás és az emelés menete. Tiszta, Node alatt is fut, nem foglal. SI.
   Számok: data/shopbay.js. */
(function(W){
'use strict';
const D=W.WBAYD,fin=Number.isFinite,cl=(v,a,b)=>v>a?(v<b?v:b):a;
const WBAYC={
 // a fekvő gép közepe; x: az orra, sd: 1 jobbra, −1 balra néz
 mid(x,sd){return x-(sd<0?-1:1)*D.LEAD},
 // az egész gép a kijelölt szakaszon áll-e
 inside(x,sd){return fin(x)&&Math.abs(WBAYC.mid(x,sd)-D.X)<=(D.W-D.LEN)/2+1e-9},
 /* merre kell indulni (1, −1; 0: már a helyén van). A gép arra néz, amerre megy, ezért a cél a menetirányhoz tartozó orrhely */
 dir(x,sd){if(!fin(x)||WBAYC.inside(x,sd))return 0;return WBAYC.mid(x,sd)<D.X?1:-1},
 // az orr helye, ha a gép a d irányba nézve a szakasz közepén áll
 nose(d){return D.X+(d<0?-1:1)*D.LEAD},
 // a legnagyobb sebesség: messziről gyorsabb, hogy ne tartson sokáig
 vmax(dist){return fin(dist)&&dist>0?Math.max(D.V,dist/D.T_MAX):D.V},
 // az emelés helyzete (0 a talajon … 1 fent) dt mp múlva; up: emel vagy letesz
 lift(u,up,dt){if(!fin(u))u=0;if(!(dt>0)||!fin(dt))return cl(u,0,1);return cl(u+(up?dt/D.T_UP:-dt/D.T_DOWN),0,1)},
 // a láncok fogása (0 szabadon lógnak … 1 a fülben feszülnek) dt mp múlva
 grip(g,on,dt){if(!fin(g))g=0;if(!(dt>0)||!fin(dt))return cl(g,0,1);return cl(g+(on?dt:-dt)/D.GRIP_S,0,1)},
 // lágy indulás és megállás, méterben
 up(u){u=fin(u)?cl(u,0,1):0;return D.UP*u*u*(3-2*u)}
};
W.WBAYC=Object.freeze(WBAYC);
})(typeof window!=='undefined'?window:globalThis);
