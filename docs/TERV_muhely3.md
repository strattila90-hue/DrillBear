# Terv: Műhely 3.0, ásványkeresés a térképen, odafúrás, friss 3D modell

Állapot: **jóváhagyva**. Az 1. kiadás (Műhely és Fúrófej) elkészült: v8.25. A 2. kiadás (szkenner, felderített telér, térkép): v8.27. A 3. kiadás (odafúrás): v8.29; a bázisról a legközelebbi kész aknán vagy a LIFT-tel megy le (a menetdíjat a térkép kiírja), kőzetütés-veszélynél megáll, amíg a kőzet megnyugszik. Eltérések a tervtől: a szkennerhez nem kell labor, ára 400 000 Ft; egyszerre egy telér van; a nagy térkép a pultot is fedi, mert nyitott térképnél a játék áll. Látványterv: `docs/terv_muhely3.jpg` (forrása `docs/terv_muhely3.html`). A képen az összegek és a telér távolsága minta, a wolfram képe helykitöltő (galenit). A 4. kiadás (3D modell): v8.30; a gáztartály a géptér nyílásában ül, mert a 3D modell oldalán ott van hely, és a felnyíló szárnyak megszűntek, a gép belsejét a Belső nézet mutatja.

## 1. Mi a baj most
- A Műhelyben öt fül van, alattuk a szervizsor, a nagy kártya és nyolc kis kártya. Egy képernyőn nyolc ár látszik, pirosan vagy zölden.
- Háromféle számbetű keveredik: összenyomott stencil, írógépes műszerbetű és a Zilla Slab ugráló magasságú számjegyei.
- A Fúrófej fül hosszú árlista, kép nélkül. Nem látszik, mi van meg és mi a következő.
- A lánctalp két helyen van: a Gépészetben és külön fülön.
- A hiányzó ércről csak egy réteg neve és mélysége látszik; a térkép az érceket nem mutatja.

## 2. A Műhely új felépítése
Három fül: **Gépészet, Fúrófej, Modulok**. Gépészet és Fúrófej telefonon is görgetés nélkül.

| Ami most van | Hová kerül |
|---|---|
| Szerviz fül és szervizsor | egyetlen sor a teljes gép alatt; koppintásra a tételek egy felugró lapon, külön-külön is javíthatók |
| Lánctalp fül | megszűnik; a Gépészet 7. alkatrésze, a kinézet, festés és kovácsolás a Részletek lapján |
| 3D körbejárás a Tudás fülön | a Gépészet „teljes gép” nézetébe |
| Fúrófej-döntés (Áttörő / Kímélő) a Modulokból | a fejlődési sorba, elágazásként 425 km-től |
| Nyolc áras kártya | hét kis kép szinttel; ami megvehető, zöld lámpát kap |

**Egy alkatrész:** nagy kép, két-három adat (most → következő), egy lista arról, mi kell hozzá, és egy gomb. Lapozás nyíllal, húzással vagy a kis képekkel.

**Betű és szín:** címek és gombok Zilla Slab, minden szám és szöveg IBM Plex Sans, egyforma magas számjegyekkel. Csak a Műhelyben a stencil és az írógépes betű megszűnik. Réz = a fő gomb, zöld = most megteheted, minden más csontszínű. A hiányt szöveg mondja ki („még 101 M Ft kell”), nem piros szám. A közös lüktető jelzés (`ntf`) marad.
Ez a v8.24-es döntést (nagy stencilezett, zöld és piros árak) váltja le.

## 3. Fúrófej: fejlődési sor
- Tíz fej növekvő sorban egy acélsínen, a játék meglévő képeivel (`assets/ws/f1…f10`). Húzás, csúszka vagy koppintás; a kijelölt fej középen nagy.
- Állapot: megvan, felszerelve, következő, később. A rézsáv a megszerzett rész.
- A kijelölt fej alatt: legkeményebb kőzet, melyik rétegig elég, kopás, tartalékok száma.
- Egyetlen fő gomb, a helyzethez igazodva: Fejlesztés, Javítás, Felszerelés vagy Tartalék vétele. Az eladás a Részletek lapon marad.

## 4. Ásványkeresés és odafúrás
**A mostani telérek erre nem jók.** Mérésem szerint a legközelebbi, megfelelő ércet adó telér jellemzően 1,8 km-re (vas), 40 km-re (wolfram), 100 km-re (kobalt), 620 km-re (davemaoit) van. Ezek megmaradnak véletlen leletnek; a kijelöléshez új, **felderített telér** készül.

Egyenes fúrással ennyi út kell egy meghajtás-szinthez:

| Szint | Érc | Út | 40 m/s-mal |
|---|---|---|---|
| 3–4. | Vasérc | 3–8 m | azonnal |
| 5. | Rézérc | 175 m | – |
| 6. | Wolfram | 700 m | – |
| 7. | Kobalt | 2,8 km | 1 perc |
| 8. | Gyémánt | 14 km | 6 perc |
| 9. | Davemaoit | 19 km | 8 perc |
| 10. | Ozmium | 168 km | 70 perc |

(40 m/s a látható fúrás felső határa; a korai fejek lassabbak.)

**A játékos útja**
1. A Műhelyben a hiányzó érc mellett **Keresés**.
2. Megnyílik a már meglévő minimap (`js/scimap.js`, `SMAP`), új térkép nem készül: az érc rétege színes, benne a telérek.
3. Egy telérre koppintva: távolság, idő, hozam, mire elég, és az útvonal.
4. **Odafúrás**: a gép egyenes – ív – egyenes úton odamegy és végigfúrja. Bármelyik iránygomb azonnal visszaadja az irányítást.
5. Fúrás közben a képen kívüli telért nyíl és távolság jelzi, a pulton kis számláló mutatja, mennyi van meg az ércből.

**Szabályok**
- Telér csak olyan ércből van, amely hiányzik, és ha az egyenes út fél percnél hosszabb. Vasnál a térkép csak a réteget mutatja.
- Kitérő: 30–60 másodperc valódi fúrás az aktuális fejjel, így a mélyben sem lesz több száz kilométer.
- Hozam: pontosan a kijelölt fejlesztéshez hiányzó mennyiség, fölösleg nincs, ezért pénzt nem lehet vele termelni.
- Nem kötelező: egyenesen fúrva az érc ugyanúgy összejön, mint ma.
- A kereséshez előbb meg kell venni a szkennert (tulajdonosi döntés). A gombja jól látható helyen van: a hiányzó érc sorában és a minimap helyén is.
- **A szkenner képe (a tulajdonos videója szerint):** sötét kékesszürke, szemcsés háttér; a járat fala apró pontokból áll, közel rózsaszín, távolabb szürkésfehér, majd zöld; a gép vékony fehér körben, halvány drótkerettel; belőle rózsaszín és élénkzöld lézersugarak futnak legyezőben, a végükön izzó pont; mögötte szaggatott fehér út, körülötte sárga, táguló körök. Szaggatott sárga vonal köti a kis élő térképhez: kék sáv pontozott kék felső és zöld alsó fal között, sárga jelölő a gép helyén. A `render/scanner.js` (`GSCAN`) részei újrahasználhatók.
- Nem indul, és megmondja, miért: túl kemény réteg, kevés üzemanyag, tele raktér, elkopott fej, üreg az úton. Tele raktérnél megáll, a kijelölés megmarad.
- A bázisról kijelölve a gép az aknán lemegy, onnan kanyarodik.
- Sandboxban és Tesztüzemben nincs, mert ott nem kell anyag.

**Számítás (SI):** kitérő `s = v·t`, ahol `v` a fej tempója (m/s), `t` 30–60 s; a telér hossza `l = v·15 s`; hozam méterenként `q = m_hiány / l` (kg/m). A tempót `v ≥ 0,1 m/s` és a réteg határa korlátozza, az osztás a `PHX.div`-en megy. A hely a világ magjából és egy sorszámból adódik, ezért betöltés után is ugyanott van.

**Mentés:** egy új mező, `S.ot` = {n sorszám, k alkatrész, l szint, x, d, a kifúrt rész}; oldalanként külön (`FARDATA.KEYS`). Régi mentésben hiányzik, ez rendben van.

**Játékidő:** `tools/playbot.js` két maggal, a telérekkel és nélkülük. Cél: nem lassabb a mostaninál, és a Föld közepe 60–90 óra között marad. Ha túl sokat gyorsít, a telérek ritkulnak.

**Hiányzó képek:** a vasérc, rézérc, wolfram, kobalt és davemaoit nem szerepel az ásványképek között. Öt új kép kell a meglévők stílusában.

## 5. 3D modell frissítése
A `medve/` modellje még az alapkinézet, és a páncélja két felnyíló szárny. A játékban v8.20 óta ez van:
- három egymásra csúszó hüvely, lamellás gallér a csuklónál, három keretes ablak;
- sorrend: előbb a futómű aknaajtaja zár, utána a hüvely (`MX.sh()` rendje);
- gáztartály a gép oldalába süllyesztett fülkében (a hely a `data/gastank.js` szerint);
- szintenként más anyag: a játékból nyitva a saját géped szintjét mutatja, a weboldalon választható.

A Páncél kapcsoló a hüvelyek kicsúszását mutatja. Az ajtó és a belső nézet marad. A méretek a játék adataiból jönnek (`data/machskin.js` `JKT`), nem külön másolatból. A hüvely kódból épülő test, ezért a 2,8 MB-os modellfájl nem nő érdemben.

## 6. Fájlok
- **Új:** `data/orefind.js`, `core/game/orefind.js` (`OREF`), `js/orefind.js`, `render/orefind.js`, `ui/screens/orefind.js` + `.css`; `ui/screens/bittree.js` + `.css`; `medve/js/jacket.js`; `tests/orefind.js`, `tests/muhely3.js`.
- **Módosul:** `js/blueprint.js`, `ui/screens/wsparts.js`, `wsparts.css`, `wsprice.css`, `workshop.css`, `js/bits.js`, `js/tracks.js`, `js/build.js`, `js/gridnav.js` (távoli cél), `js/veinbind.js` (hozam), `js/scimap.js`, `ui/screens/walk.js`, a Tudás fül, `medve/js/panels.js`, `app.js`, `text.js`, `data/farside.js`.
- `index.html`, `sw.js` (lista, `V`, `VER`), 12 nyelv szövegei, `CLAUDE.md`, a README Műhely-képei.
- A Tesztüzem régi nézete és a vásárlás, kopás, polc szabályai változatlanok.

## 7. Teljesítmény és ellenőrzés
- A Műhely csak változáskor épül újra; a sín húzása CSS-görgetés. Az odafúrás lépésenként egy távolságpróba, foglalás nélkül.
- Tesztek: hozam és tömegmegmaradás, nulla tempó, nulla hiány, a legmélyebb réteg, régi mentés; minden fül görgetés nélkül 360×640-en, 390×844-en és laptopon, 12 nyelven kiférő feliratokkal.

## 8. Sorrend: négy külön kiadás
1. **Műhely és Fúrófej:** új felépítés, betűk, lánctalp és szerviz áthelyezése, a 3D gomb átkerül a Gépészetbe.
2. **Keresés a minimapon:** a szkenner megvétele és képe, tiszta számítás és teszt, öt érckép, playbot-mérés.
3. **Odafúrás:** útvonal, jelzés, hozam, megszakítás.
4. **3D modell:** hüvelyek, gallér, ablakok, gáztartály, szintanyagok.

## 9. Döntések (tulajdonos)
1. **Árak:** nyugodt, csontszínű számok a stencilezett, zöld-piros helyett.
2. **Odafúrás:** a gép magától megy, bármelyik iránygomb átveszi.
3. **Hozam:** egy telér egy fejlesztésre elég; mérés után finomítható.
4. **Térkép:** a meglévő minimapot használja, de előbb szkennert kell venni; a szkenner képe a küldött videót követi.
