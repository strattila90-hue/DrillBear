/* Drill Up – a kifúrt járatok kora (TNL). v7.50: az óra a JÁTÉKIDŐ (S.pl, ms): szünetben, háttérben és bezárt játéknál áll, ezért semmi nem tűnik el
   a játékos távollétében. A szakasz 5. eleme (g[4]) az utolsó fúrás / bejárás ideje ezen az órán; hiányzó vagy jövőbeli érték = most.
   Régi mentés: az óra első indulásakor minden járat újnak számít. Az élettartam CLPDATA.LIFE_S; Sandboxban kikapcsolható (S.set.tnl = 0).
   A beomlás maga: js/collapse.js. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('aging');
const D=W.CLPDATA,C=W.CLPS;
const TNL={
 now(){if(typeof S==='undefined'||!S)return Date.now();if(!Number.isFinite(S.pl)){S.pl=Date.now();if(Array.isArray(S.tn))for(const g of S.tn)if(Array.isArray(g)&&g.length>=4)g[4]=S.pl}return S.pl},
 run(real){const t=TNL.now();if(real>0&&Number.isFinite(real))S.pl=t+real*1e3},
 life(){return W.SBX&&SBX.on()&&S.set&&S.set.tnl===0?0:D.LIFE_S*1e3},
 stamp(g){const t=TNL.now();if(typeof g[4]!=='number'||!isFinite(g[4])||g[4]>t)g[4]=t;return g[4]},
 age(g){return TNL.now()-TNL.stamp(g)}, // ms
 // repedezési lépcső (0 … CLPDATA.LV) és a rajz átlátszósága – képkockánként is hívható, nem foglal
 lv(g){return typeof g[4]==='number'&&Number.isFinite(S.pl)?C.level((S.pl-g[4])/1e3,TNL.life()/1e3,D.WARN_S,D.LV):0},
 fade(g){return 1-D.FADE*TNL.lv(g)}};
W.TNL=TNL;
if(W.on)on('sim',r=>TNL.run(r));
})(typeof window!=='undefined'?window:globalThis);
