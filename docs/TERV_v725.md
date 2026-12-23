# v7.25 terv – Műhely: egyszerű, sík színes gép-rajz, tartószerkezet, kártyasor

Forrás: tulajdonos 2026-12-21-i végleges grafikai dizájnterve (`drillup-grafikai-dizajn-terv-2026-12-21.md`, két mintakép: sík színes és izzó változat).
Állapot: kapuőri jóváhagyás után kódolva (v7.25, sw `drillup-v247`), telefonos próbára vár. A main merge és az élesítés csak sikeres telefonos próba és tulajdonos kifejezett jóváhagyása után jön.

**Eltérések a tervtől (tulajdonos későbbi döntései):**
- Kártyasor: telefonon is **7 kártya egy sorban**, görgetés nélkül (a terv 4+3-ja helyett). A kártyán a szám, az ikon, a szint és a pöttysor látszik; a név és az állapotfelirat 600 px felett.
- Futómű: a **hibrid látványterv** szerint. Sárvédő lemez a lánctalpak felett, rajta egy darabban rácsos váz (X merevítők, függőleges rudak, két öv), a két végén takarólemez, a lábak talpbakon a felső övön; a középső láb a két egység közötti rés felett a vázon áll. A váz csak a felszíni kiemeléskor (`TBM.L`) látszik; behúzva csak a sárvédő. Rajz, foglalás nélkül; az ütközési körvonal változatlan.
- Műhely-rajz: a hibrid kép alsó fele szerint sík színekkel, a futóművet a játék saját rajzával (`TBM.legs`) teszi a rajzra. A hátsó test acélkék, a kazán és a tető réz, a generátor (6) és a tank (4) a test alsó hátsó részében. A kopás csak árnyal (`WEAR_K` 0,45), a fej narancs marad.
- A meghajtás kártyáján MW és szint látszik, kitalált % nélkül.

## Mi készül el ebben a körben, melyik verzióban, mi nem lesz éles

- **Elkészül:**
  - (1) a Műhely-rajz sík színekkel, kevés vonallal, a játékbeli gép körvonalával és arányaival;
  - (2) a futómű-váz a rajzon és a játékban: a középső láb tartóra ér;
  - (3) a generátor a gépen belül;
  - (4) az alsó modul-kártyasor egyszerű sík ikonokkal;
  - (5) csapok 1–7, mindegyik egyszer.
- **Verzió:** v7.25, sw `drillup-v247`, egy APK.
- **Nem lesz éles:** semmi, amíg tulajdonos a telefonos próba után kifejezetten jóvá nem hagyja. A main merge csak azután jön.

## 1. Kiinduló állapot (a v7.24-ben élő rajz) és az eltérések

- A rajz ma a játék festett képeiből készül élkiemeléssel (izzó drótváz).
  - A terv sík színt és kevés vonalat kér, ezért az élkiemelést színkitöltésre cseréljük.
- A futómű a rajzon 0,9 m-rel lejjebb van eresztve (`TRK_DROP`), a játékban a lábak más hosszúak.
  - Ezért hat a rajzon a gép „összenyomottnak”.
  - Megoldás: a lánctalp és a lábak a játék aktuális geometriájával kerülnek a rajzra (ugyanazokból az adatokból, mint `js/vart.js` / `js/gfxmach.js`), külön süllyesztés nélkül.
- A generátor ma külön doboz a gép mellett (`GEN`). Ez megszűnik: a generátor a hátsó alsó rekesz lesz a gépen belül.
- A játékban a középső hidraulikus láb (x ≈ −6,8 m) a két lánctalp-egység közötti résbe ér: nincs alatta tartó.
  - A hátsó lánctalp −10,9…−7,15 m, az első −5,75…−1,9 m.
  - Ezt a játékban is javítani kell (2. pont).

## 2. Futómű-váz (játék és rajz)

- **Új elem:** egy hosszanti váz-gerenda a két lánctalp-egység között, a lánctalp tengelyének magasságában (a hátsó egység elejétől az első egység végéig).
  - Mindhárom láb erre a vázra ül.
  - A középső láb alá egy talpbak kerül a vázon.
- **Erőút:** géptest → lábak (hidraulika) → váz → görgők → lánctagok.
- **Méret:** a váz a lánctalp körvonalán belül marad: magassága kisebb a lánctalp átmérőjénél, és nem lóg ki a géptest elé vagy mögé. A gép járat-körvonala (ütközés, kivágás) nem változik.
- **Játék (Pixi, `js/gfxmach.js`; 2D tartalék `js/vart.js`):**
  - egy előre lefoglalt sprite/rajz egységpáronként, acélszínben, a lánctalppal együtt rugózik;
  - nincs új objektum a fő ciklusban, a 120 fps-es zuhanás nem érintett.
- **Adat:** `data/gfxmach.js` (váz y, vastagság, talpbak méret), nincs magic number.

## 3. Rajz-stílus: sík színek, kevés vonal

A rajz továbbra is a játék saját képeiből készül, így a körvonal és az arányok pontosan a játékbeli gépéi. A feldolgozás változik:

- **Kitöltés:** a test minden átlátszatlan pontja a zóna színét kapja, 3 fokozatú, enyhe árnyalással a festett kép világosságából. Ettől a panelek elválnak, de nem lesz fotó-hatás.
- **Vonalak:**
  - csak az erős élek maradnak meg, a zóna színének sötét árnyalatában (nem fehér izzás);
  - előtte enyhe elmosás, így az apró belső részletek (szegecsek, csíkok) eltűnnek.
- **Tömör lánctalp:** a lánc, a görgők és a kerekek tömör zöld formák, a kerekek sötétebb zöld korongok.
- **Kijelölés:** a kiválasztott zóna teljes színű és körben ragyog (CSS-árnyék), a többi halvány.
- **Változatlan marad:**
  - a modulváltáskor követő kiemelés;
  - az egyszeri felvillanás fejlesztéskor (Nyugodt képben nincs);
  - a kopás (sötétebb fúrófej és lánctalp), a sérülésjelek, a frissítés „Mindent rendbe” után;
  - a sárgaréz keret és a címtábla.

Színek (csak a rajzon; a játékbeli lánctalp acélszínű marad):

| Rész | Szín |
|---|---|
| kazán, kémények, generátor, tank | réz |
| kabin | borostyán |
| géptest, páncél, raktér | acélkék (a raktér világosabb árnyalat) |
| fúrófej | világító narancs |
| lánctalp, futómű-váz, lábak | zöldes |

## 4. Zónák és csapok (mindegyik szám egyszer)

| # | Modul | Hol a rajzon |
|---|---|---|
| 1 | Meghajtás (kazán) | kazán és kémények, hátsó felső rész |
| 2 | Páncél | géptest, felül középen |
| 3 | Fúrófej | a fúrófej |
| 4 | Tank | hátsó alsó rekesz, a kazán mellett |
| 5 | Raktér | elülső blokk |
| 6 | Generátor | leghátsó alsó rekesz, a gépen belül |
| 7 | Lánctalp | lánctalp és futómű |

A mintaképen kétszer szerepel az 5 és a 7, a 4-es pedig hiányzik. A tervben minden modulnak egy csapja van.

## 5. Kártyasor (a minta alapján, egyszerűsítve)

- **Egy kártya tartalma:**
  - számozott jelölés a modul színében;
  - egyszerű, sík ikon: turbina, pajzs, fúrófej, tartály, konténer, generátor, lánctalp;
  - fő érték (pl. MW, °C, kg);
  - név;
  - „Szint 9/10” és szintsáv;
  - állapot %.
- **Az ikonok:** új, kis SVG-k, 2–3 sík színnel, kevés vonallal; adatfájl: `data/wscards.js`.
- **Állapot %:**

| # | Modul | Állapot |
|---|---|---|
| 2 | páncél | páncél % |
| 3 | fúrófej | élesség % (100 − kopás) |
| 4 | tank | töltöttség % |
| 5 | raktér | telítettség % |
| 6 | generátor | generátortank % |
| 7 | lánctalp | kopás % |
| 1 | meghajtás | nincs kopása, ezért itt a fő érték és a szint áll, kitalált % nélkül (lásd 1. kérdés) |

- A kiválasztott kártya kerete a modul színében világít, és a rajzon ugyanaz a rész világít erősebben.
- **Elrendezés:**
  - telefonon 4 + 3 kártya két sorban, görgetés nélkül;
  - széles képernyőn 7 egy sorban.
- **Fejlesztés egyszerűbben:** a kártyasor alatt egy sor:
  - „3. Fúrófej · 9/10 → 10/10” és egy „Fejlesztés – ár” gomb;
  - a Most/Következő táblázat a „Részletek” lenyitóban van.
- **Szöveg:** minden új felirat magyarul és angolul, legalább 12 px, az érintési felületek legalább 44 px.

## 6. Érintett fájlok

| Fájl | Változás |
|---|---|
| `data/workshop.js` | színek, zónák, csapok, kitöltés- és vonal-paraméterek; a `GEN` és a `TRK_DROP` megszűnik |
| `js/bpdraw.js` | sík kitöltés az élkiemelés helyett; futómű és váz a játék geometriájával |
| `js/blueprint.js` | kártyasor, fejlesztési sor, „Részletek” lenyitó, CSS |
| `data/wscards.js` | új: kártya-ikonok és kártyaadatok; bekerül az `index.html`-be és az `sw.js` listájába |
| `data/gfxmach.js`, `js/gfxmach.js`, `js/vart.js` | futómű-váz és talpbak a játékban |
| `js/i18n_en*.js` | angol szövegek |
| `tests/v725.js` | új tesztek (8. pont) |

## 7. Szélső esetek és teljesítmény

- **Nincs lánctalp-modul** (régi mentés): nincs 7. kártya és csap, a váz sem jelenik meg.
- **Hibás értékek:** 0 vagy NaN kopás és töltöttség korlátozva (0–100%), a rajz nem törik el.
- **Képbetöltési hiba:** egyszínű tartalékrajz.
- **Teljesítmény:**
  - a rajz csak a Műhely megnyitásakor és állapotváltáskor készül;
  - a játékbeli váz előre lefoglalt elem, a fő ciklusban nincs foglalás;
  - Nyugodt kép: nincs villogás.

## 8. Tesztek (`tests/v725.js`)

- színek: kártya = csap = zóna;
- pontosan egy kijelölt elem, és a kiemelés követi a váltást;
- kopott fúrófej és lánctalp sötétebb;
- sérülésjel csak sérülésnél, és „Mindent rendbe” után eltűnik;
- a generátor zónája a test körvonalán belül van;
- a váz összeköti a két egységet, mindhárom láb x-e a vázon van, a váz a körvonalon belül marad;
- minden csap szám egyszer szerepel;
- HU/EN szövegek;
- noGC a játékbeli vázrajzban;
- `node check.js`, `npm test`, teljes `node tests/par.js 2`.

## 9. Telefonos próba (tulajdonos)

1. Műhely → Gépészet: a gép hossza és arányai olyanok, mint a játékban; sík színek, kevés vonal.
2. A lánctalp tömör zöld; a lábak a vázon állnak, a középső is.
3. A generátor a gépen belül van; a 6-os csap oda mutat.
4. A kártyára vagy a csapra koppintva ugyanaz a modul világít a rajzon és a kártyasorban.
5. Kopott fúrófej és lánctalp sötétebb; „Mindent rendbe” után a rajz frissül.
6. A kártyák és a fejlesztés gomb görgetés nélkül elérhetők; a „Részletek” lenyílik.
7. A játékban a gép alatt látszik a váz, a középső láb rajta áll; zuhanás és fúrás közben nincs akadás.
8. A kártyasor 7 kártyája egy sorban fér el (álló telefonon is), nincs vízszintes görgetés.
