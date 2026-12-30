/* core/gfx/signlay.js – az épületek névtábláinak elrendezése a képernyőn (v8.20): tiszta számítás, a világvászon képpontjaiban.
   Szabályok: a tábla a kép szélén beljebb csúszik, amíg az épületből legalább KEEP rész látszik (utána elhalványul; HYST: ennyivel később tűnik el, mint ahol megjelenik, hogy a határon ne villogjon);
   a felső szél alá ereszkedik; két tábla nem fedheti egymást: amelyik messzebb van a géptől, elhalványul.
   Tömböt nem hoz létre: a hívó állandó táblarekordjaiba ír (x, y: a bal felső sarok, a: átlátszóság 0…1, t: a célja, s: látszik-e az épülete). */
(function(W){
'use strict';
const num=v=>+v===+v&&v!==Infinity&&v!==-Infinity?+v:0,cl=v=>v<0?0:v>1?1:v;
const SLAY={
 // egy tábla helye; o: a rekord, cx: a saját (épület feletti) közepe, top: a saját teteje, w, h: mérete, sw: a kép szélessége, D: SIGNDATA.LAY, z: képpont-szorzó, ins: a képszéli műszerek sávja (v8.38, elhagyható)
 place(o,cx,top,w,h,sw,D,z,ins){cx=num(cx);top=num(top);w=Math.max(1e-6,num(w));h=num(h);sw=num(sw);z=num(z)||1;const e=Math.max(D.EDGE,num(ins))*z,vis=(Math.min(sw,cx+w/2)-Math.max(0,cx-w/2))/w;
  o.w=w;o.h=h;o.cx=cx;o.x=w+2*e>sw?(sw-w)/2:Math.max(e,Math.min(sw-w-e,cx-w/2));o.y=Math.max(D.TOP*z,top);o.s=vis>=D.KEEP||!!o.s&&vis>=D.KEEP-D.HYST;o.t=o.s?1:0;return o},
 // ütközés: a géphez (gx) közelebbi tábla marad; L: a rekordok állandó tömbje, n: a darabszáma
 clash(L,n,gx,D,z){gx=num(gx);const g=D.GAP*(num(z)||1);for(let i=0;i<n;i++){const a=L[i];if(!(a.t>0))continue;const da=Math.abs(a.cx-gx);for(let j=0;j<n;j++){const b=L[j];if(j===i||!(b.t>0))continue;const db=Math.abs(b.cx-gx);if(db<da||db===da&&j<i){if(a.x<b.x+b.w+g&&b.x<a.x+a.w+g&&a.y<b.y+b.h+g&&b.y<a.y+a.h+g){a.t=0;break}}}}},
 // az átlátszóság lágyan követi a célt; az első képkockán azonnal
 ease(o,dt,D){const k=o.a==null?1:cl(num(dt)/Math.max(1e-6,D.FADE_S));o.a=o.a==null?o.t:o.a<o.t?Math.min(o.t,o.a+k):Math.max(o.t,o.a-k);return o.a}
};
W.SLAY=SLAY;if(typeof module!=='undefined'&&module.exports)module.exports=SLAY;
})(typeof window!=='undefined'?window:globalThis);
