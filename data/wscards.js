/* Drill Up – v7.25: a Műhely modul-kártyáinak egyszerű, sík ikonjai és rövid állapot-feliratai (js/blueprint.js; docs/TERV_v725.md 5.).
   Az ikonok 32×32-es SVG-k, 2–3 sík színnel: a fő szín a modul színe (CSS --c, data/workshop.js COL), a részletek sötét tussal – nincs árnyékolás, nincs apró részlet. */
(function(W){
'use strict';
const F=Object.freeze,K='#10161b',P='fill="var(--c)"',S=`fill="${K}"`;
W.WSCARDS=F({
 ICON:F({
  // meghajtás: turbina (ház, lapátkerék, kipufogó)
  d:`<rect x="20" y="11" width="9" height="10" rx="2" ${P} opacity=".7"/><circle cx="13" cy="16" r="10" ${P}/><circle cx="13" cy="16" r="6.5" ${S}/><path d="M13 10.5v11M7.5 16h11M9.2 12.2l7.6 7.6M16.8 12.2l-7.6 7.6" stroke="var(--c)" stroke-width="1.8"/><circle cx="13" cy="16" r="2" ${P}/>`,
  // páncél: pajzs középvonallal
  h:`<path d="M16 3l11 4v8c0 7-5 12-11 14C10 27 5 22 5 15V7z" ${P}/><path d="M16 6v20" stroke="${K}" stroke-width="2" opacity=".45"/>`,
  // fúrófej: kúp a tartóval
  f:`<rect x="3" y="10" width="7" height="12" rx="1.5" ${P} opacity=".7"/><path d="M10 7l19 9-19 9z" ${P}/><path d="M10 12l12 4-12 4" fill="none" stroke="${K}" stroke-width="1.6" opacity=".55"/>`,
  // tank: fekvő tartály lábakon
  t:`<rect x="3" y="8" width="26" height="14" rx="7" ${P}/><rect x="14" y="8" width="3" height="14" ${S} opacity=".45"/><path d="M8 22v5M24 22v5" stroke="var(--c)" stroke-width="2.4"/><circle cx="25" cy="12" r="1.6" ${S}/>`,
  // raktér: konténer bordákkal
  c:`<rect x="3" y="7" width="26" height="18" rx="1.5" ${P}/><path d="M9 10v12M14 10v12M19 10v12M24 10v12" stroke="${K}" stroke-width="1.6" opacity=".5"/>`,
  // generátor: henger bordákkal és villám
  g:`<rect x="4" y="9" width="20" height="14" rx="3" ${P}/><rect x="24" y="13" width="5" height="6" rx="1" ${P} opacity=".7"/><path d="M15.5 11l-4 6h3.4l-2 5 5-7h-3.4z" ${S}/>`,
  // lánctalp: tömör lánc három görgővel
  l:`<rect x="2" y="11" width="28" height="12" rx="6" ${P}/><circle cx="8" cy="17" r="3.2" ${S} opacity=".55"/><circle cx="16" cy="17" r="3.2" ${S} opacity=".55"/><circle cx="24" cy="17" r="3.2" ${S} opacity=".55"/>`
 }),
 // állapot-felirat a százalék mellett (HU, EN); a meghajtásnak nincs kopása -> nincs százalék (tulajdonos döntése)
 ST:F({h:F(['áll.','cond.']),f:F(['élesség','sharp.']),t:F(['tank','tank']),c:F(['telít.','full']),g:F(['gen.','gen.']),l:F(['kopás','wear'])})
});
})(typeof window!=='undefined'?window:globalThis);
