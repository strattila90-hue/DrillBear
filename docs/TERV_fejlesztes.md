# Terv: a gép fejlesztéséhez alapanyag is kell

Állapot: a terv jóváhagyva; a 2. lépés (számok, szabályok, tesztek) kész, a játékban még nem látszik. Alap: v8.17, a kiadás v8.19. Tulajdonosi döntés: az alapanyag kötelező, és a játékmenet nem lehet hosszabb.

## 1. Miért

A mérés (`tools/playbot.js`, a mai szabályokkal):

- 45 fejlesztés van (öt alkatrész, kilenc-kilenc lépés). Ebből 22–23 az első fél órában megvan, 28–30 két órán belül. Egy hazaútra akár hat vásárlás is jut.
- 4 km-ig a bevétel 80–90%-a néhány leletből jön. Egyetlen dinoszauruszcsont 18 millió Ft-ot ér, a 4. szintű fúrófej 300 ezret.
- A vásárlás csak pénzkérdés. Semmi nem köti össze azt, amit fúrsz, azzal, amit építesz.

## 2. Mi változik a játékosnak

1. **Minden szinthez a 3.-tól a mélyből hozott anyag kell**, a pénz mellé. A rakomány ettől kezdve nemcsak pénz.
2. **A műhely magától félreteszi**, ami a következő szintekhez kell, mielőtt a vonat elviszi. Új gomb nincs.
3. **A kártyán látszik, mennyi van meg**, például „Wolfram 18 / 50 kg”, és az is, hol található.
4. **Az első szintek drágábbak, a legfelsők olcsóbbak.** A korai leletek kevesebbet fizetnek.

Így nézne ki a kiválasztott alkatrész kártyája:

```
5. Fúrófej                          5/10. szint → 6/10
[kép]   Keménységhatár  300 MPa  → 500 MPa
        ─────────────────────────────────
        ✔ Pénz       20 M Ft
        ✘ Wolfram    18 / 40 kg   ▓▓▓▓░░░░░
          Gránit és gneisz, 4–20 km
        [ Fejlesztés – 20 M Ft ]   (szürke, amíg hiányzik)
```

A kis kártyákon az ár alatti vékony csík a kettő közül a rosszabbul állót mutatja. A gomb lüktetése és a menü zöld száma csak akkor jelez, ha pénz és anyag is megvan.

### Nem cél
- Nincs új nyersanyag, bolt, csere vagy piac.
- Nem kell külön visszafúrni régi rétegekbe: minden anyag ott van, ahol a játékos éppen jár.
- A gőzkazán és a lánctalp marad tisztán pénzért.
- Az anyag nem vesz el helyet, és nem romlik.

## 3. Megközelítések

| Változat | Előny | Hátrány |
|---|---|---|
| Csak drágább fejlesztés | egy táblázat átírása | ugyanaz a játék, csak lassabban |
| Anyag helyett pénz is jó (pótolható) | nem akad el senki | gazdagon mindenki kihagyja |
| **Kötelező anyag, a műhely magától félreteszi (választott)** | a fúrásnak célja lesz, nincs új gomb | kell hozzá mentésmező és új sor a kártyán |

## 4. Számok

### Alapanyag szintenként
Mindegyik elérhető az eggyel gyengébb páncéllal.

| Szint | Anyag | Hol | Meghajtás | Páncél | Raktár | Fúrófej, generátor | Tank |
|---|---|---|---|---|---|---|---|
| 2. | csak pénz | – | – | – | – | – | – |
| 3. | Vasérc | 0,4–4 km | 168 kg | 120 kg | 120 kg | 96 kg | 72 kg |
| 4. | Vasérc | 0,4–4 km | 490 kg | 350 kg | 350 kg | 280 kg | 210 kg |
| 5. | Rézérc | 0,4–4 km | 140 kg | 100 kg | 100 kg | 80 kg | 60 kg |
| 6. | Wolfram | 4–20 km | 70 kg | 50 kg | 50 kg | 40 kg | 30 kg |
| 7. | Kobalt | 20–35 km | 2800 kg | 2000 kg | 2000 kg | 1600 kg | 1200 kg |
| 8. | Gyémánt | 35–410 km | 14 kg | 10 kg | 10 kg | 8 kg | 6 kg |
| 9. | Davemaoit | 660–2700 km | 12,6 t | 9 t | 9 t | 7,2 t | 5,4 t |
| 10. | Ozmium | 2890–5150 km | 1120 kg | 800 kg | 800 kg | 640 kg | 480 kg |

### Árak (Ft; a vastag változik)

| Szint | Meghajtás | Páncél | Tank | Raktár | Fúrófej |
|---|---|---|---|---|---|
| 2. | 120 e | 60 e | 20 e | 40 e | 50 e |
| 3. | 300 e → **500 e** | 150 e → **250 e** | 50 e → **100 e** | 100 e → **250 e** | 150 e → **300 e** |
| 4. | 800 e → **2 M** | 300 e → **600 e** | 80 e → **500 e** | 300 e → **1,2 M** | 300 e → **1 M** |
| 5. | 12 M | 600 e → **1,2 M** | 1,5 M → **2,5 M** | 6 M | 400 e → **4 M** |
| 6. | 150 M | 20 M | 20 M | 90 M → **80 M** | 9 M → **20 M** |
| 7. | 2 Mrd | 400 M | 300 M | 1,5 Mrd → **1,2 Mrd** | 200 M → **250 M** |
| 8. | 50 Mrd → **30 Mrd** | 8 Mrd | 6 Mrd → **5 Mrd** | 30 Mrd → **20 Mrd** | 6 Mrd → **5 Mrd** |
| 9. | 500 Mrd → **250 Mrd** | 200 Mrd → **150 Mrd** | 80 Mrd → **50 Mrd** | 400 Mrd → **200 Mrd** | 300 Mrd → **150 Mrd** |
| 10. | 6 bill. → **3 bill.** | 4 bill. → **2 bill.** | 1,5 bill. → **800 Mrd** | 6 bill. → **3 bill.** | 6 bill. → **3 bill.** |

Generátor: a 3. szint 120 e → **200 e**, a 4. szint 250 e → **800 e**, a többi marad. A mérőprogram generátort nem vesz, ezt a két árat a 2. lépésben külön ellenőrzöm.

A fúrófej javítása és a tartalék fej **a mai áron marad** (ma az új fej árából számol, ezt külön táblázat váltja ki).

### Korai leletek

| Lelet | Most | Új |
|---|---|---|
| Dinoszaurusz-csont | 18 M | 4 M |
| K–Pg irídiumréteg | 6 M | 800 e |
| Mamutagyar | 2,5 M | 500 e |
| Permi kihalási réteg | 2 M | 800 e |
| Trilobita | 450 e | 200 e |

### Mennyit tesz félre a műhely
Minden alkatrészhez annyit, amennyi a legfejlettebb alkatrész szintje + 2-ig még kell. Így ha valaki sokáig elhanyagolja például a tankot, a kihagyott szintek anyaga akkor is meglesz, nem kell visszamennie a felső rétegekbe.

## 5. Hosszabb lesz-e a játék?

**Nem. A teljes út 91 óráról 79 órára rövidül**, benne a 60–100 órás célban. Négy teljes végigjátszás a játék saját kódjával (`tools/playbot.js` ideiglenes másolata, 7-es és 23-as kezdés), órában:

| Mélység | Ma | Új szabállyal |
|---|---|---|
| 1 km | 0,2–0,3 | 0,6–0,7 |
| 4 km (a próbaverzió vége) | 0,4–1,2 | 1,3 |
| 35 km | 2,1–2,4 | 3,1–3,2 |
| 100 km | 3,7–4,4 | 4,8–4,9 |
| 410 km | 8,7–9,3 | 9,2–9,3 |
| 1000 km | 20,7–21,2 | 20,9–21,1 |
| 2000 km | 40,4–41,0 | 31,2–31,3 |
| 4000 km | 61,5–62,0 | 49,8–49,9 |
| **6371 km, a Föld közepe** | **90,8–91,2** | **79,0–79,1** |

- **Az eleje lassabb:** az első fél órában 20–23 helyett 8–11 fejlesztés jut. A 2. óra végére 24 (ma 26–29).
- **410 és 1000 km között ugyanannyi**, onnan az új a gyorsabb, mert a 9. szint olcsóbb.
- **Beragadás vagy gépvesztés egyik futásban sem volt.**

A mérés korlátai: a program nem vesz generátort, kazánt és lánctalpat, és nem téved el; egy ember ennél lassabb. A két oszlop egymáshoz mérve megbízható, az abszolút óraszám közelítés. A félretevés a futásokban egyszerűbb volt (alkatrészenként a következő két szint); a 4. pontban leírt szabályt rövid próbában néztem, az első kilométereken ugyanolyan gyors.

**Miért olcsóbb a 9. szint:** külön futásban a mai árával is megmértem (660 km-től, a többi az új szabály szerint). Így 2000 km-ig 41,2 óra kell, 2890 km-ig 51,7: ugyanannyi, mint ma. A 12 órás gyorsulás tehát innen jön, ezért marad az olcsóbb ár.

## 6. Talált hiba: az automata tankolás elkölti a pénzt

A 7. szintű meghajtás dúsított uránnal megy: motoróránként (játékidőben) 0,46 kg fogy, egy kiló 1,2 millió Ft. Hazaérkezéskor az automata tankolás viszont mindig **teli tankra** töltene: a 7. szintű tank 250 tonna, vagyis 300 milliárd Ft. A próbában 10 milliárd Ft-ból 0 maradt egyetlen érkezés után. Az automata tankolás alapból be van kapcsolva, tehát ez ma is minden játékost érint.

**Javítás:** az automata legfeljebb 100 motoróra üzemanyagát tölti be, de mindig legalább annyit, amennyi az induláshoz kell. A 7. szinten ez 46 kg, 55 millió Ft. Szénnel és gázolajjal a teli tank is kevesebb 100 motoróránál, ott tehát semmi nem változik. A „Tankolás” gomb továbbra is telire tölt.

## 7. Különleges esetek

| Eset | Mi történik |
|---|---|
| Elveszett gép | Amit egyszer már megépítettél, azt anyag nélkül, csak pénzért építed újra. |
| Régi mentés | Minden szint megmarad. A polc megkapja, amennyit egyetlen akna az eddigi legnagyobb mélységig adott volna, legfeljebb a célig, így senki nem kényszerül vissza. |
| Túloldal | A műhely polca közös a két oldalon. |
| Sandbox, Tesztüzem | Anyag nem kell. |
| Próbaverzió (4 km-ig) | Vasérccel és rézérccel az 5. szintig lehet jutni. |
| Félretett anyag, amely már nem kell | Az 5–10. szint anyaga szintenként más; ami a legmagasabb szint megépítése után marad, visszakerül a Depó készletébe, eladható. |
| 0 Ft vásárlás után | Kipróbálva: az új üzemanyagra a régi 80%-os visszatérítéséből el tud indulni a gép. |

## 8. Megvalósítás

### 2. lépés: számok és szabályok (kész)
- [x] `data/upmat.js` (`UPMAT`): `MAT` anyag és mennyiség szintenként, `K` modulszorzók, `AHEAD` = 2, `FIX` a fejjavítás alapárai.
- [x] `core/game/upmat.js` (`UMTC`), tiszta függvények, kg-ban: `mat(l)`, `need(k,l)`, `lay(LY,n)`, `fix(q,u)`, `short(s,k,l)`, `ok(s,k,l)`, `pay(s,k,l)`, `goal(s,u)`, `sweep(s,u,dp)`, `credit(s,u,max,LY)`. A `k` a modul (`d h t c f g`), az `l` a szint sorszáma (0–9), az `s` a polc.
- [x] `tests/v819.js`: 11 teszt.

### 3. lépés: bekötés (kész)
- [x] **Polc és mentés:** `js/upmat.js` (`UMT`). Az `S.mt` = {m, b} az `init()`-be kerül; mentés-verzió 10, a `MIG[9]` hívja a `credit`-et (a verzióemelés kell, mert az új játék és a régi mentés másként nem különböztethető meg). `sanitizeSave`: `UMTC.fix`. Sandboxban és Tesztüzemben anyag nem kell.
- [x] **Vásárlás:** `buy()` az `index.html`-ben: pénz és anyag együtt; hiánynál üzenet, semmi nem vonódik le.
- [x] **Félretevés:** `js/depot.js`, a kirakodás végén és a vonat terve előtt; a két oldal polca közös, készlete külön.
- [x] **Árak:** `data/catalog.js` (fejlesztések, leletek), `js/power.js` (generátor); a javítás ára az `UPMAT.FIX`-ből (`js/bits.js`).
- [x] **Kártya:** `js/blueprint.js` (`partInfo`, `canN`), `ui/screens/wsparts.js` + `.css`: anyagsor, hol található, a kis kártya csíkja a rosszabbikat mutatja, lüktetés csak ha mindkettő megvan.
- [x] **Automata tankolás:** `js/fuelvis.js`, legfeljebb 100 motoróra (`RANGEDATA.AUTO_H`, `RANGE.full`, `FRNG.full()`, `FRNG.lvl()`). Ugyanehhez az üzemi töltethez mér a „Mindent rendbe” gomb, az üzemanyag-mérő, a kevés üzemanyag jelzése és a porszemcse-generátor is: ezek eddig a teli tankhoz mértek, ezért 46 kg uránnál 0%-ot és riasztást mutattak volna, a szerviz pedig 300 milliárd Ft-ot kért volna.
- [x] **Szövegek** 12 nyelven; `tools/playbot.js` az új szabállyal és oldalra fúrással a páncél határán.
- [x] `tests/v819.js`: további 20 teszt a játékban, benne az alábbi öt eset.

**Eltérés a tervtől:** 760 képpontnál keskenyebb kijelzőn a kártyán nem fér el külön pénz- és anyagsor görgetés nélkül. Itt csak az anyag sora látszik (vagy a pénzé, ha csak az hiányzik); az ár a gombon áll, hiány esetén pirosan.

### 4. lépés: átnézés és kiadás (kész)
- [x] Saját kód átnézve; 14 100 véletlen lépés (kirakodás, vásárlás, eladás, újratöltés, gépvesztés): az anyag tömege végig megmaradt, NaN nem volt.
- [x] Teljes végigjátszás a kész játékkal, két pályán: a Föld közepe 79,0 és 79,9 óránál (a mérőmodell 79,0–79,1-et mondott, a régi játék 90,8–91,2-t); elakadás és elveszett gép nem volt.
- [x] `sw.js` `V`, `index.html` `VER`, `CLAUDE.md`, `README.md`; kiadás v8.19-ként (a szám tulajdonosi kérés).

**Teljesítmény:** a félretevés csak kirakodáskor és vásárláskor fut, a képkockák alatt nincs új számítás.

### Amire a 3. lépésben külön teszt kell
1. Gépvesztés után az újraépítés csak pénzbe kerül, és a gomb is ezt mutatja.
2. Régi mentés a mélyben, elhanyagolt tankkal: nem kell visszamenni a felső rétegekbe.
3. Kirakodás közben bezárt játék: az anyag nem vész el és nem duplázódik.
4. A túloldalon kirakodott anyag is a közös polcra kerül.
5. Megvan az anyag, de nincs pénz (és fordítva): a gomb szürke, a kiírás a valódi hiányt mondja.

## 9. Lépések

1. Terv: jóváhagyva.
2. Számok és szabályok tesztekkel (`data/`, `core/`), a játékban még nem látszik: **kész.**
3. Bekötés: műhelykártya, félretevés, automata tankolás, 12 nyelv: **kész.**
4. Átnézés, teljes tesztfutás, új teljes végigjátszás a kész játékkal, majd kiadás: **kész** (v8.19).
