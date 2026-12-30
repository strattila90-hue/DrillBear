# TERV – Depó 3: ürítés üresjárat nélkül

Állapot: **az 1–4. lépés kész a munkaágon; az 5. lépés (ellenőrzés) után a kiadás külön jóváhagyásra vár.** Eltérés a tervtől: a buktatás nem külön gombnyomás, magától megy; teli silónál is cserélhető a tartály, a kő a garatban várja meg a vonatot. Kiindulás: v8.39.

![Látványterv és időterv](terv_depo3.jpg)

A kép vázlat: a körbuktató végleges képe Blenderben készül, a telep stílusában.

## 1. Mérnöki átvizsgálás (mérve, v8.39)

| Lépés ma | Idő | Vélemény |
|---|---|---|
| Tartály kigördül, emelkedik | 3 s | Jó alap: a konténeres ürítés valódi (görgős konténer, bányai skip). |
| Billentés a garatba | 3–16 s | **Gyenge pont:** a gép végig áll és a saját tartályára vár. |
| Üres tartály vissza | 3 s | Fölösleges út: egy második, üres tartály már várhatna. |
| Szalag, siló | közben | Jó: a siló az ütköző készlet a két ütem között. |
| Vagontöltés | ~1,2 s kocsinként | Csak az ürítés után kezdődik, és alig látszik: rendszerint egyetlen, félig töltött kocsi. |

A gép állása összesen kb. 20 s, a vonaté ugyanennyi. A három munka egymás után megy, pedig egyszerre is mehetne.

## 2. Ahogy az ipar csinálja

- **Tartálycsere:** az álló gép a legdrágább, ezért nem ürítik, hanem kicserélik a tartályát.
- **Körbuktató** (rotary dumper): a tartályt gyűrűbe fogják és átfordítják; minden egyszerre ömlik ki, ajtó és csúszda nélkül.
- **Törő a garat alatt:** a nagy tömb elakadna a szalagon.
- **Gurulva töltött vonat** (rapid loadout): a szerelvény lépésben halad a siló alatt, nem áll meg kocsinként.

## 3. Az új menet

1. **Csere, kb. 4 s.** Kétszintes emelő: az alsó szinten az üres tartály vár, a tele a felsőre gördül. Egyetlen emeléssel az üres a gép rekeszéhez, a tele a buktatóhoz ér; mindkettő egyszerre csúszik a helyére. A gép ettől kezdve mehet (számítva: 3,3–3,9 s). Ürítés után az emelő egy szinttel följebb megy, és az alsó szintre veszi vissza az üreset.
2. **Körbuktató.** A gyűrű nekilendül, a kő egyszerre zúdul le, por, dörgés; a gyűrű visszafordul, az üres tartály az emelő alsó szintjére kerül. Mindig két tartály van.
3. **Törő és szalag.** A garat alján két forgó, fogas henger; a szalagra már aprított kő kerül.
4. **Siló.** A szintje láthatóan nő és fogy egyszerre.
5. **Vonat.** Amint egy kocsira való van a silóban, a vonat gurulva tölt. A kocsik láthatóan megtelnek; annyi kocsi kerül a siló alá, amennyit a rakomány indokol (2–5).

## 3/b. A fejlesztés látszódjon (tulajdonosi kérés)

![A gép és az öt fokozat](terv_depo3_gep.jpg)

Eddig csak a mozdony (8 kép) és a vagon (2 kép) változott, a siló és a szalag soha. Az új rend:

| Fejlesztés | Mi változik a képen |
|---|---|
| Kapacitás | a siló: rozsdás, foltozott → kazánacél → abroncsozott vastag acél → titánkék, fénylő vezetékkel → izzó idegen acél (1., 3., 6., 10., 15. szint) |
| Szalag | a szalag és a körbuktató ugyanilyen fokozatokban |
| Vagonok | vagon képe, és a rakomány szerint 2–5 kocsi |
| Mozdony | nyolc mozdony, mint eddig |

Vásárláskor a kamera ráközelít az új részre, és az a szemünk előtt cserélődik ki.

## 4. A játékos dolga

- Továbbra is egyetlen fő gomb, új gomb nincs: CSERE → BUKTATÁS → TÖLTÉS → VONAT INDÍTÁSA.
- **Töltés ügyességgel:** nyomva tartva ömlik a kő, a kocsik közti résnél el kell engedni. Pontos töltésnél a kocsi csordultig telik, a mozdonyvezető füttyent, „Szép munka!” jelenik meg. Hibázni nem büntetés: a zsilip a rés fölött magától zár, a kocsi a következő körben megtelik. Pénzt nem ad és nem visz.
- Aki nem akar ügyeskedni: egy koppintás, és minden magától végigmegy (a mai Automata).
- A kamera a látványos pontot követi: csere → buktató → siló → vonat.

## 5. Ami nem változik

Árak, kapacitások, a szalag kg/s értéke, a vonat köre; pénz csak az elküldött vonatért jár; a páncél 14 lemezes köre; a gép képe a játék modelljéből sül. A régi mentések betölthetők.

## 6. Műszaki rész

- **Új mentésmező:** `S.dh` = {cg, cq, fin}: a buktatóban lévő tartály tartalma. A szalag ebből visz a depóba a megszokott `DEP.step` úton, akkor is, ha a gép már elment. A csere pillanatában a `S.cg`, `S.cq`, `S.fin` ide kerül. Oldalanként külön (`FARDATA.KEYS`).
- **Képletek (SI):** a gyűrű forgása: korlátozott gyorsulás és szögsebesség, fékezés `ω² = 2·A·Δθ` szerint, nehezebb tartállyal lassabb; a kő a rézsűszög (35°) fölött indul, 128°-nál mind kiömlött. Gurulva töltés: `v = L_kocsi / t_töltés`, a zsilip útja a rés idejéhez kötve.
- **Fájlok:** `data/depot3.js`, `core/game/depotswap.js` (csere, gyűrű), `core/game/depotyard.js` `fill` (gurulva), `js/depotlift.js`, `js/depot.js` (`step`), `render/depot2/lift.js`, `train.js`, `audio/depot2.js`, `core/game/depotzoom.js` (képkivágások), `lang/*` (12 nyelv), `index.html`, `sw.js`; képek: `tools/depot2/tippler.py`, majd `tippler_pack.py`.
- **Szélső esetek:** tele depó (a buktató megvárja a vonatot, a következő csere addig nem indul, a gomb megmondja, miért); lapváltás, bezárás menet közben; gépvesztés; túloldal; üres raktár, csak lelet; NaN és negatív tömeg.
- **Teljesítmény:** a gyűrű és a tartály 1-1 képmásolás, a kövek a mai készletből; a képkocka nem lehet drágább.
- **Tempó:** a rövidebb várakozás hatását a `tools/playbot.js` méri; a cél változatlan (60–100 óra a Föld közepéig).

## 7. Lépések (mindegyik végén megállás)

1. **Hangok – kész.** Vagontöltés: kő az acélkocsiban (üresen kongó, telve tompább), kocsinként lezúdulás és zsilipcsapódás. Zuhanás: pittyogás helyett morajlás és tompa ütések.
2. Számítás és adatok, tesztekkel; látvány még nem változik.
3. A buktató, a kétszintes emelő és a törő képei; bemutatás képen.
4. Bekötés: menet, kamera, hang, gurulva töltött vonat, ügyességi töltés, 12 nyelv.
5. Ellenőrzés: teljes teszt, telefon és laptop, képkockaidő, tempómérés.
