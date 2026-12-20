# Terv: vonatindító teli depónál és kamera-korlát (v7.19, külön kör)

Állapot: **terv, kód nincs**. Jóváhagyásra vár (CLAUDE.md 4.1 és 5.1).
Kiindulás: a v7.19.131/132-es mérések, a videó (a depó 5000/5000 kg, a gép 30/30 t, a vonat otthon), a játékos kérései.

---

## 1. Vonatindító teli depónál

### A hiba (a kódból)

`DEP.act()` (`js/depot.js`) sorrendje: ha a gépen van rakomány (`has`), a fő gomb mindig **„Kirakodás”**.
Teli depónál ezt megnyomva a `DEP.start()` csak ennyit mond: „A raktártelep tele van – adj el vonattal vagy fejleszd.”

Az „Eladás” gomb csak akkor jelenik meg, ha a gép üres. Teli depóból, rakománnyal a gépen, egyetlen út vezet ki: a másodlagos „Kirakodás és eladás” gomb (`DEP.all`).

A videón ennek a gombnak csak a „Kirakodás” része látszik, a „és eladás” részét eltakarja a teljesítmény-jelvény (`js/perf.js`, „30 fps · Q2 (auto) · 1.5×”). A játékos így nem talál kiutat.

### Változás

1. **`DEP.act()`**: új ág a `has` ág **elé**. Feltétele: a gépen van rakomány, és a depó tele van (`DEP.stock() >= val('s') - 1e-6`, ugyanaz a feltétel, mint a `start()`-ban).
   - A vonat otthon van, és van mit elvinni (`plan().out.length`): fő gomb „{loco} Vonat indítása – eladás X Ft (Y t)”, `k:'sell'`, `fn: DEP.ship`. Ez a kényszerített indítás.
   - A vonat úton van: letiltott gomb „{loco} A depó tele – a vonat úton… N mp”, `k:'away'`.
   - Nincs mit elvinni (lásd az 1.4 határesetet): letiltott gomb „A depó tele – nincs eladható anyag”, `k:'none'`.
2. **A második gomb** („Kirakodás és eladás”) változatlan marad.
3. **A vonat elindulása után** a depóban hely lesz, és az `act()` magától visszavált „Kirakodás”-ra. Új állapot nem kell.
4. **Határeset:** a `plan()` csak az alapárral rendelkező ásványokat és a leleteket viszi (`bp(n) != null`). Ha a depót csupa ár nélküli anyag tölti meg, a vonat semmit sem vihet, és a játék elakad.
   - A 2. lépésben egy teszt megnézi, hogy kerülhet-e egyáltalán ár nélküli anyag a depóba.
   - Ha igen, a `plan()` 0 Ft-ért elszállítja („Elszállítás”).
5. **A teljesítmény-jelvény ne takarja a depó gombsorát.** A depó fülön a gombsor fölé kerül. Ez csak CSS-helyzet, a jelvény tartalma nem változik.

### Érintett fájlok

| Fájl | Változás |
|---|---|
| `js/depot.js` | `act()` új ága, `plan()` határesete, ha kell |
| `js/perf.js` vagy a hozzá tartozó CSS | a jelvény helye a depó fülön |
| `js/i18n_en2.js` | az új szövegek angolul |
| `tests/` | új teszt (a `tests/run.js` `depG` mintájára) |
| `sw.js` | `V` +1 |

Új fájl nincs, ezért az `index.html` és az `sw.js` `A` listája nem változik.

### Új szövegek (HU / EN)

| Magyar | Angol |
|---|---|
| Vonat indítása – eladás | Start the train – sell |
| A depó tele – a vonat úton… | Depot full – the train is away… |
| A depó tele – nincs eladható anyag | Depot full – nothing to sell |

### Tesztek

- Teli depó, rakomány a gépen, a vonat otthon: `act().k === 'sell'`. Az `fn()` elindítja a vonatot, a depó készlete csökken, a pénz nő.
- Ugyanez, a vonat úton: letiltott, `k === 'away'`.
- Nem teli depó, rakomány a gépen: `k === 'start'`, a régi viselkedés.
- Üres gép, készlet a depóban: `k === 'sell'`, a régi viselkedés.
- Nincs eladható anyag: letiltott, nincs kivétel.
- 0 kg-os és `NaN` készlet: nincs kivétel, az `act()` mindig ad szöveget.

### Hatás

Csak a felület változik, a fő ciklust nem érinti (az `act()` a gombsor frissítésekor fut, mint eddig). A mentés formátuma nem változik. A renderelést nem érinti, így a K0-mérést sem zavarja.

---

## 2. Kamera-korlát

### Ami most van (a kódból)

`js/look.js`:

- **Húzás:** a kép a gép mellől vízszintesen és függőlegesen is `LIM = 6000` rajzegységnyire mozdítható. Mélyről így fel lehet húzni a képet a felszínig.
- **Kicsinyítés** a minőség szerint: teljes 0,4×, közepes 0,5×, alap 0,6×.
- **A távoli nézettel együtt:** a távoli nézet (`CAM.far`, 0,55×) erre még rászorzódik. Teljes minőségen a kirajzolt terület így a normál nézet kb. 20-szorosa lehet (1/(0,55 × 0,4))². A játéknak ezt is 120 fps-sel kellene bírnia.
- **K0-kapcsolat:** ha mélyről a felszínre húzod a képet, a rajzolás a mély darabkészletről (A+B) a felszíni készletre (C) vált. Ez a darab-gyorsítótár elfajulásának (H3) lehetséges kiváltója.

### Változás

1. **Húzás a gép körül.** A `clampP()` a mostani `LIM` helyett a látható képhez méri a határt:
   - vízszintesen legfeljebb `PAN_K × W0 / zo`, függőlegesen legfeljebb `PAN_K × H0 / zo`;
   - `PAN_K = 1` (egy képernyőnyi), a `LIM` felső korlátként megmarad;
   - ha `W0` vagy `H0` még 0 (az első képkocka előtt), a `LIM` érvényes.
   - A `frame()` képkockánként egyszer meghívja a `clampP()`-t, hogy forgatás vagy átméretezés után is érvényes legyen. Ez két összehasonlítás, foglalás nélkül.
2. **Összesített kicsinyítési alsó határ.** A `minZ()` olyan értéket ad, amellyel `CAM.zoom() × LOOK.z >= ZMIN_TOT` teljesül:
   - `ZMIN_TOT = 0,5`, vagyis a kirajzolt terület legfeljebb a normál nézet 4-szerese;
   - a régi, minőség szerinti határ megmarad, ha az a szigorúbb;
   - távoli nézetben (0,55×) a nézelődéssel már alig lehet tovább kicsinyíteni (kb. 0,91×);
   - közeli kamerában (2×) a nézelődés 0,25×-ig mehet, mert az összesített érték így is 0,5.
3. **Ami változatlan marad:**
   - a nagyítás (`MAX = 3`);
   - a dupla koppintásos és az 5 mp utáni visszaállás;
   - a minitérkép, amely a teljes áttekintést adja, olcsón.

### Mellékhatás, amit a tulajdonosnak látnia kell

A felfedező-jelölés („?” a 160–450 m-re lévő, még fel nem fedezett üregeknél) csak a látható képen jelenik meg. Egy képernyőnyi húzással a távolabbi üregek jele nem érhető el. Ezeket a minitérkép továbbra is mutatja.

Ha ez fontos, a `PAN_K` lehet 1,5.

### Érintett fájlok

| Fájl | Változás |
|---|---|
| `js/look.js` | `clampP()`, `minZ()`, `frame()`; új állandók `PAN_K` és `ZMIN_TOT` a `LOOK` objektumban, a `LIM` és a `MAX` mellett |
| `js/look.js` fejléce | a leírás frissítése |
| `tests/` | új tesztek |
| `sw.js` | `V` +1 |

Új látható szöveg nincs. Az első nézelődéskor megjelenő tipp szövege marad.

### Tesztek

- Egy képernyőnél tovább húzva a `px` és a `py` a határon áll meg, mindkét irányban.
- Kicsinyítve a határ világegységben nő, de képernyőben mérve egy marad.
- `W0 = H0 = 0`: a `LIM` érvényes, nincs `NaN`.
- `CAM.zoom() = 0,55`: a `LOOK.z` nem megy `0,5 / 0,55` alá.
- `CAM.zoom() = 2`: a `LOOK.z` 0,25-ig mehet.
- Gyenge minőségen (`Gov.q = 0`) a 0,6-os régi határ marad, mert az a szigorúbb.
- `NaN` vagy `Infinity` bemenet a `pan()`-ban és a `zoomAt()`-ban: a kamera véges marad.
- A `clampP()`, a `minZ()` és a `frame()` forrásában nincs foglalás (`=>`, `new`, `[]`, `{}`), a meglévő noGC-tesztek mintájára.

### Hatás

A legrosszabb esetben kirajzolt terület kb. 20-szorosról 4-szeresre csökken. Mélyről a felszín nem húzható be, így a C-készlet nem töltődik fel a mélyben. A fő ciklusban nincs új foglalás.

---

## 3. Sorrend (javaslat)

1. **A vonatindító most mehet** (APK 133), mert a renderelést nem érinti, és a mérést sem zavarja. Feloldja az elakadást.
2. **A kamera-korlát a hosszabb, Automatikus K0-mérés után jöjjön.** A renderelés feltételeit változtatja, és ha a mérés közben jönne be, nem tudnánk szétválasztani a hatásait.
3. Mindkettőnél ugyanaz a menet: a terv jóváhagyása, tesztek, `node check.js`, `node tests/par.js 2`, commit az ágra, APK. Main merge csak a tulajdonos jóváhagyásával.

## 4. A tulajdonos döntései

1. Mehet-e a vonatindító a fenti formában (fő gomb teli depónál, a jelvény áthelyezése)?
2. Húzási határ: 1 képernyő (javasolt) vagy 1,5?
3. Kicsinyítési alsó határ: összesítve 0,5× (javasolt), vagy maradjon a mostani, minőség szerinti?
4. Sorrend: a vonatindító most, a kamera-korlát a K0-mérés után (javasolt)?
