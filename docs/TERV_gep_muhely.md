# TERV – megállás, együtt mozgó gép, festett test, láncos megfogás, új Műhely-lap (v8.69-től)

Mind a hat tervet a tulajdonos képek alapján jóváhagyta (2027. január 1.). Kép: `docs/terv_gep_muhely.jpg`.

| # | Terv | Kiadás |
|---|---|---|
| 1 | **ÁLL gomb:** a felszínen, menet közben a szürke FEL helyén piros ÁLL; egy nyomás, rövid, látható fékezés | 1. |
| 2 | **Együtt mozgó test:** bólintáskor a gáztartály, a tetőlemezek és az orr lámpái a testtel dőlnek | 1. |
| 3 | **Festett géptest:** sík, festett oldalkép, mind a 10 szinten; nem kódrajz, nem 3D | 2. |
| 4 | **Láncos megfogás:** rácsos gerenda, két lánc, a gép acélgyűrűire hegesztett emelőfülek; heveder nincs, a daru elülső kerete nem takar | 3. |
| 5 | **Hátsó futómű behúzása:** a két emelőhenger végig vezeti a lánctalpat, retesz, párhuzamos felhúzás, bicskaként csukódás, ajtó, zöld lámpa | 3. |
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
