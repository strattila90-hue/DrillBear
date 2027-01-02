# TERV – megállás, együtt mozgó gép, festett test, láncos megfogás, új Műhely-lap (v8.69-től)

Mind a hat tervet a tulajdonos képek alapján jóváhagyta (2027. január 1.). Kép: `docs/terv_gep_muhely.jpg`.

| # | Terv | Kiadás |
|---|---|---|
| 1 | **ÁLL gomb:** a felszínen, menet közben a szürke FEL helyén piros ÁLL; egy nyomás, rövid, látható fékezés | 1. |
| 2 | **Együtt mozgó test:** bólintáskor a gáztartály, a tetőlemezek és az orr lámpái a testtel dőlnek | 1. |
| 3 | **Festett géptest:** sík, festett oldalkép, mind a 10 szinten; nem kódrajz, nem 3D | 2. – kész (v8.71) |
| 4 | **Láncos megfogás:** rácsos gerenda, két lánc, a gép acélgyűrűire hegesztett emelőfülek; heveder nincs, a daru elülső kerete nem takar | 3. – kész (v8.72) |
| 5 | **Hátsó futómű behúzása:** a két emelőhenger végig vezeti a lánctalpat, retesz, párhuzamos felhúzás, bicskaként csukódás, ajtó, zöld lámpa | 3. – kész (v8.72) |
| 6 | **Új Műhely-lap:** mindig a lógó gép látszik, a kiválasztott rész neonfénnyel kiemelve; alatta Fejlesztés, Működése, Története | 4. |
| 7 | **Sűrített levegős fúvókák** (a tulajdonos ötlete, 2027. január 1.; a hat terv után, előtte képes terv jóváhagyásra) | 5. |

**Közös feltételek:** minden kiadás előtt és után sebességmérés (a képkocka nem lehet drágább); 360×640-en is görgetés nélkül; 12 nyelv; a történetek végleges szövegét a tulajdonos hagyja jóvá. A filmek, a főmenü és a tervlapok egyelőre a mai gépet mutatják.

### 7. terv, vázlat: stabilizáló fúvókák
- **Miért:** függőlegesen, a hátsó futómű behúzása után a fúrófej indulásáig semmi nem tartja a gépet.
- **Mi:** hideggázos (sűrített levegős) fúvókák a hátsó gyűrűbe építve, oldalanként kettő; a palackok és a vezetékek a gép belsejében. Rövid, váltakozó lökésekkel tartják egyenesen a gépet, amíg a fej bele nem kap a talajba, utána leállnak.
- **Számítás (SI):** kibillentő nyomaték `m·g·h·sin φ`; 26,3 t, 7 m-es súlypont, 1° → 32 kN·m, a gyűrű 14 m-es karján 2,3 kN. Levegőfogyasztás `F/(Isp·g)`, Isp ≈ 70 s → ~3,3 kg/s, rövid lökésekkel néhány kilogramm felállásonként.
- **Név:** a játékban saját elnevezés; a hideggázos fúvóka általános technika, a SpaceX, Starship, Starlink név nem szerepelhet (védjegy).
- A futómű 3. kiadásához illeszkedik: a behúzás alatt már működik.

---

## 1. kiadás: ÁLL gomb és együtt mozgó test

### A) ÁLL gomb
**Viselkedés**
- Felszín, a gép halad (`S.st` = L, R vagy H): a FEL gomb helyén piros ÁLL. Állva, felállításkor és a föld alatt ugyanott a FEL.
- Egy nyomás: a sebességszorzó `BRAKE.DEC` = 1,9 1/s-mal nullára csökken (3. fokozatból 0,9 s, 2.-ból 0,5 s), utána a gép áll. A test közben előrebólint (a meglévő rugózás adja).
- Ellenkező nyíl röviden: egy fokozattal lassabb, mint eddig; 260 ms-nál tovább nyomva teljes fékezés. 1. fokozatról az ellenkező nyíl is fékezve állít meg.
- Fékezés közben: ugyanaz a nyíl elengedi a féket (1. fokozat); másik irány vagy LE: megáll, és utána indul arra.
- Billentyűzet: Szóköz és X ugyanígy fékez, az ellenkező nyíl nyomva tartva is. Az odafúrást és a műhelyhez gurulást is megállítja.

**Fájlok:** `data/drive.js` (`BRAKE`), `core/game/drive.js` (`DRVC.brake(k,dt)`), `js/joy.js` (`JOY.brake()`, `JOY.stop()`), `js/keys.js`, `js/shopbay.js` (`WBAY.spd()`), `js/scipage.js`, `js/steer.js` (egyszeri tipp), `ui/screens/dash.css` (`.kpB.stp`), `lang/*.js`, teszt: `tests/v869.js`.

**Szélső esetek, mindegyikre teszt:** hosszú lépés vagy NaN (azonnal áll); álló vagy épp megforduló gép; kifogyó üzemanyag fékezés közben; szünet; két gyors nyomás; lecsúszó ujj (nem szakítja meg a fékezést).

### B) Együtt mozgó test
A bólintás (`SUSPB.al`) csak a sütött testet forgatja, a külön rajzolt részek a `V.lw` leképezésből dolgoznak. Javítás egy helyen: a `V.lw` megkapja a bólintást a hátsó támasz körül; a lánctalp marad a talajon. Teszt: a tartály és az orr lámpájának helye a testhez képest legfeljebb 0,1 képpontot tér el bármekkora bólintásnál.

---

## 2. kiadás: festett géptest (v8.71)

- **Kép:** a javított 3D-modell (v8.68) oldalnézete ortografikusan kiszámolva, majd átfestve (ecsetnyomok, sötét körvonal, kopás), szintenként a `tools/ladder.py` anyagával: `tools/paint/`.
- **Lapok:** test `b1…b10` (1258×499), páncél `z1…z10` (1319×415), közös alkatrészlap `parts.webp` (1100×428).
- **Mozog:** fúrófej, fogaskerekek, csiga, motor és kémény, árboc, felső fényszóró, oldalajtó, kormányhengerek, futómű, páncél.
- **Ugyanez a gép:** felszín, járat, páncélba zárva, ívben, a darun, a Műhely és a Depó képén, a térbeli fordulóban, a roncs- és az átfordulás-jelenetben.
- **Mérés** (szoftveres rajz, v8.70 és v8.71 felváltva): felszínen 81,6 → 69,0 ms képkockánként (−15%); 300 m mélyen 180,9 ↔ 180,3 ms, nincs mérhető különbség, mert ott a kőzet rajza a meghatározó.
- **Betöltés:** a test és az alkatrészlap megérkezéséig a régi gép látszik; a Depó és a Műhely képe a megérkezéskor magától újrasül (`DRIG.k`).
- **Még a régi gép látszik:** filmek, főmenü, tervlapok, a Műhely kis ikonjai.

---

## 3. kiadás: láncos megfogás és a hátsó futómű (v8.72)

### A) Láncos megfogás
- **Emelőfülek** a far- és az orrgyűrűn, a páncél képére festve (`tools/paint/render.py` `lugs()`), minden szinten ugyanaz a kovácsolt acél: x = −13,975 és −1,74 gép-m.
- **Himba és lánc** renderelt kép (`tools/bay/render.py` `c_bar`, `c_chain`); a láncok a fülekhez fordulnak, 0,35 s alatt feszülnek meg (`WBAYC.grip`), csak utána emel a daru.
- Teher nélkül a horog a gép mögött lóg; a Műhely élő képén a daru elülső kerete kimarad.

### B) A hátsó futómű behúzása
A test rendszerében (a = hosszirány, b = kifelé), `u` = 0…1, 2,2 s alatt (kiengedés 1,7 s):
1. **Alágurulás** emelés közben: a talp távolsága a forgásponttól 7,6 → 4 gép-m, 0,62 rad-tól lágyan.
2. **Retesz** (u = 0,3): a henger 9 gép-m hosszú, 0,3 rad-ra áll ki; a lánctalp a hengerekkel párhuzamos. Emelkedőn feljebb reteszel.
3. **Fölhúzás** (u = 0,66): a henger 3,3 gép-m-re húzódik össze, közben 0,52 rad-ig nyílik, hogy a lánctalp elférjen a nyakgyűrű mellett.
4. **Bicska** (u = 0,88): állandó sugárral a felső csap körül, az aknába.
5. **Ajtó**, utána zöld lámpa 1,2 s-ig; az alsó pajzs és tolólap csak ezután feszül ki.

**Ellenőrizve** (`tests/v872.js`): a lánctalp sosem metszi a testet és a talajt, nincs ugrás síkon és lejtőn, a henger a saját határai közt marad, félbeszakítva onnan folytatja, ahol tart.

**Mérés** (szoftveres rajz, v8.71 és v8.72 felváltva, ms képkockánként): guruló gép 67,7 → 66,6; emelés 64,3 → 63,2; behúzás 62,9 → 62,3; a Műhely élő képe 64,1 → 62,7; a daru alatt 74,8 ↔ 75,7 (a szóráson belül). A lánctalp rajzát csak akkor vágja a test vonalához, ha odaér (`ERC.free`), mert a kivágás a drága.

---

## 4. kiadás: új Műhely-lap (v8.73)

- **Mindig a lógó gép látszik** (`render/shopbay.js`): új, szorosabb kivágás, hogy telefonon is nagy legyen. Ahol nincs élő jelenet (mélyben, túloldalon), az álló gépkép.
- **Neonkijelölés** (`render/neon.js`, `data/neon.js`): a hét alkatrész derengő képe egyetlen lapon (163 KB), a javított 3D-modellből és a játék futóművéből számolva, ezért pontosan a gépre illik. A motornak öt képe van, mert a fejlesztéssel a gépen is változik. Belső résznél (raktér, tartály, generátor) a tartalma is látszik. Képkockánként egyetlen másolás.
- **Három lap:** Fejlesztés, Működése, Története. Szövegek: `docs/SZOVEG_muhely.md`, 12 nyelven. A raktérnél a hajtogatott tér két száma: kívülről 14 m³, belülről a szint szerinti.
- **Koppintás:** a gépen bármelyik részre, a kis képre, vagy húzással lapozva; a gép mellé koppintva újra a teljes gép.
- **Fejlesztéskor** a rész felizzik, és szikrák szállnak belőle.

**Ellenőrizve:** 360×640, 360×780, 375×667, 390×844, 412×892, 820×1180, 1280×620, 1366×768 méretben, minden alkatrésznél és lapnál görgetés nélkül (360×640-en mind a 12 nyelven); éjjel, balra néző gépnél, a mélyben; `tests/v873.js`.

**Mérés** (szoftveres rajz, v8.72 és v8.73 felváltva, ms képkockánként): a Műhely élő képe 66,2 → 65,6; kijelölt alkatrésszel 64,6 ↔ 65,7 (a szóráson belül).
