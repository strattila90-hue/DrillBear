/* data/partstory.js – v8.73: a Műhely alkatrészeinek két rövid szövege (PSTD). CLAUDE.md 2.1 data/: csak adat.
   w: hogyan működik (igaz, közérthető magyarázat; ami kitalált, azt a szöveg kimondja), s: Max és Lina kitalált története. A szövegeket a tulajdonos hagyta jóvá: docs/SZOVEG_muhely.md.
   Egy szöveg egyetlen szövegrész, így egyben fordul (lang/*.js). Megjelenítés: ui/screens/wsparts.js. */
(function(W){'use strict';
const F=Object.freeze;
W.PSTD=F({
 d:F({w:"Ez forgatja a fúrófejet, hajtja a lánctalpakat és a hidraulikát. Minél erősebb, annál gyorsabban haladsz. Az első szinteken szénnel fűtött gőzgép dolgozik, utána dízelmotor, gázturbina, majd atomreaktor, a végén pedig a Föld magjából hozott idegen acélból épült ősmag-hajtómű (ez kitalált). A hatásfok azt mutatja, mennyi munka lesz ugyanannyi üzemanyagból.",
  s:"A kazán a rozsdatemető szélén állt, egy gőzmozdony maradékában. Lina reggelre befűtötte, Max addig a csöveket foltozta. Az első próbán három szegecs repült ki a falából, de a gép megmozdult. Azóta minden új motort ugyanarra a két csavarra tesznek, amelyet akkor éjjel húztak meg."}),
 h:F({w:"Lefelé egyre nagyobb a nyomás és a hőség. Az íves lemezek úgy osztják szét a terhelést, mint egy boltív. A hőtűrés és a nyomástűrés mondja meg, milyen mélyre mehetsz: ha átléped, a lemezek sérülnek. A föld alatt tetőszeletek csúsznak ki, és bezárják a gépet.",
  s:"Az első lemez egy leszakadt garázskapu volt, még olvasni lehetett rajta a feliratot. A Depó öntödéjében a kopott lemez a kohóba kerül, és új lemezként jön vissza. Ezért a mai páncélban ott van az összes korábbi, a garázskapu is."}),
 f:F({w:"A forgó kúp fogai összeroppantják és lenyírják a kőzetet. Nyomás és forgás együtt kell hozzá: kevés nyomással csak csúszik, túl sokkal elakad. Minden fejnek van egy határa; az ennél keményebb kőben alig halad, és gyorsan kopik. A törmeléket a spirális horony viszi hátra.",
  s:"A régi fej egy bezárt bánya aknájában rekedt, csorba fogakkal. Max szerint ócskavas volt. Lina megszámolta a fogait, és azt mondta, hogy tizenegy még jó. Azzal a tizeneggyel értek le az első szénréteghez."}),
 t:F({w:"Ettől függ, meddig jutsz egy tankolással. A mélyben nincs kút, ezért a műszerfal méterben is kiírja, mennyire elég, ami a tartályban van. Ha kifogy, a gép megáll, de nem vész el: a HAZA üres tartállyal is működik.",
  s:"Az első hordó lyukas volt. Lina fadugóval tömte be, és krétával ráírta: „Ne rázd!” A gép persze egész úton rázta. A hordót nem dobták ki, a mai tartály töltőcsonkja abból maradt meg."}),
 c:F({w:"A raktér kívülről mindig ugyanakkora, 14 köbméter. A falában hajtogatott fémlemez van, amely belül több helyet nyit, mint amennyi kívülről látszik, és nagy rakománynál a súlynak is csak egy része érződik. A 7. szinten már 241 köbméter fér bele, annyi, mint egy nagyobb lakásba. A hatás alapja valódi, Casimir-effektusnak hívják, de a mérhető ereje parányi. Az ilyen lemez kitalált.",
  s:"A roncstelepi gép raktérfalában volt egy lemez, amelyen minden fűrész kicsorbult. Max mérgében áramot vezetett bele. A műhelyben elhalványultak a lámpák, és a falnak támasztott seprű beleesett a falba. Három napig keresték, mire kiderült, hogy odabent van."}),
 g:F({w:"Ez adja az áramot a lámpáknak, így a főmotornak ezzel nincs dolga: járó generátorral körülbelül 9 százalékkal gyorsabb a fúrás. Saját tartálya van. Ha leáll, a föld alatt valóban sötét lesz, csak az izzó fúrófej világít.",
  s:"Kézi dinamóval kezdték: egyikük fúrt, a másik tekert, és aki tekert, az választotta a nótát. Lina mindig ugyanazt énekelte. Max egy hét alatt megépítette az első gőzdinamót."}),
 l:F({w:"Két pár lánctalp viszi a gépet a felszínen. A föld alatt behúzódnak az aknájukba, és ajtó zárul rájuk. Felálláskor a hátsó a talajon marad: két henger erről tolja függőlegesbe a gépet, aztán maga után húzza. A láncszemek kopnak, a jobb anyag tovább bírja.",
  s:"Az első lánc egy kiszolgált kotróé volt, és négy szemmel rövidebb a kelleténél. A hiányzó szemeket ágyrugóból hajlították. Nyikorgott, de vitte őket. Azóta minden új láncba befűznek egy régi szemet, szerencsének."})
});
})(typeof window!=='undefined'?window:globalThis);
