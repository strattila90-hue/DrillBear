# TERV – DensityCore (`MCORE`): mérés, keret, gyorsítás

**Állapot:** az 1. lépés (mérés), a 2. lépés (vékony keret) és a napló kiegészítése kiadva. A 3 (c) foglaláscsökkentés első része a v8.56-ban (lásd a dokumentum végén).

## Röviden
- **Az átlagos képkocka jó.** A telefonon 106 fps a tartós játék és 120 fps a Depó.
- **A gond az akadás:** ritka, 50–219 ms-os képkockák, főleg lapváltáskor és menüből visszatérve.
- **Javasolt sorrend a 3. lépésben:** a napló kiegészítése → lapváltások rövidítése (b) → foglalás (c). A 115 `frame`-hallgató (a) és az indulás (e) keveset ígér, a Pixi-másolás (d) kimarad.

## 1. Mérés

### Hogyan mértünk
| | Telefon | Konténer |
|---|---|---|
| Verzió | v8.46 | v8.45 (az akadások oka v8.47-en is) |
| Eszköz | 2506BPN68G, Mali-G925, Android 17, 120 Hz | fej nélküli Chromium, szoftveres WebGL, 394×853, 60 fps |
| Mire jó | valódi sebesség, valódi akadások | JS-idő modulonként, foglalás, előtte-utána összevetés |
| Mire nem | medián és 99% nincs a jelentésben; csak 868 m-ig fúrt | a videokártya terhelésére |

A konténerben jelenetenként 3 futás, futásonként 60 mp. Kétféle mód:
- **Néma:** a rajzhívások üresek, így a tiszta JS-idő látszik.
- **Valódi rajz:** a képek is elkészülnek, de a processzor rajzol a videokártya helyett.

A táblázatokban: a három futás középső értéke (legkisebb–legnagyobb), ms-ban. „Köz”: két képkocka közti idő. Eszközök: `tools/perf/mcore.js`, `tools/perf/spikes.js`; nyers adatok: `docs/perf/medvecore_v845.json`.

### Telefon (ez a mérvadó)
| Mérés | fps | Átlag | 95% | Leghosszabb | Akadás |
|---|---|---|---|---|---|
| (c) Tartós játék, zuhanás és fúrás 789 m-ig | 106,4 | 9,4 ms | 16,6 ms | 83 ms | 5 / 60 mp |
| (a) Depó | 120,4 | 8,3 ms | 8,4 ms | 9 ms | 0 / 20 mp |
| (e) GPU-bontás, 720 m körül | 82,7 | – | 24,9 ms | 108 ms | 16 / 132 mp |

- **JS képkockánként:** zuhanás közben 3,9 ms, a többi részen 5,9 ms. Legdrágább: a gép rajza 0,85–0,91, `GW.draw` 0,39–0,88, részecskék 0,36–0,65, `GRD.world` 0,37, `sim` 0,33 ms.
- **Pixi → Canvas2D másolás:** 0,1 ms JS-idő. A Pixi-világ kikapcsolva 16,65 ms-os képkockát adott, az alap 16,73 volt.
- **Az (e) mérés korlátja:** a szabályozó közben 60 fps-en tartotta a játékot, ezért a kis nyereségek nem látszanak benne.

**Akadások a naplóban** (6:18 perc; az első 10 mp, vagyis az indulás nélkül): 32 sor.

| Számítási idő (`sim` + `drawF`) | Sorok | Megnevezett munka |
|---|---|---|
| 50 ms fölött (53–212 ms) | 9 | 1: felhők, 20 ms az 59-ből |
| 10–49 ms | 5 | 1: Depó gépképe, 78 ms |
| 10 ms alatt vagy nincs kiírva | 18 | 0 |

A 18 sor oka a naplóból nem derül ki: a napló a `frame`-hallgatókat, az érintések kezelését és a böngésző saját munkáját nem méri.

### Konténer, néma mód
| Jelenet | Köz medián | Köz 95% | Köz 99% | Akadás >50 ms / 60 mp | JS medián | JS 95% | JS 99% |
|---|---|---|---|---|---|---|---|
| Felszín (haladás) | 16,7 (16,7–16,7) | 17,8 (17,6–18,0) | 18,8 (18,8–19,4) | 0 / 0 / 0 | 3,4 (3,2–3,4) | 4,5 (4,2–5,0) | 5,4 (5,2–6,3) |
| Fúrás, 690–730 m | 16,7 (16,7–16,7) | 18,3 (18,3–18,8) | 20,1 (19,7–20,2) | 0 / 0 / 0 | 4,0 (3,9–4,7) | 6,0 (5,6–6,6) | 7,6 (6,9–7,7) |
| Fúrás, 3000 km | 16,7 (16,7–16,7) | 17,9 (17,8–18,7) | 19,2 (19,2–20,5) | 0 / 0 / 0 | 4,1 (4,0–4,7) | 5,4 (5,3–6,8) | 6,4 (6,3–8,0) |
| Depó (munka közben) | 16,7 (16,7–16,7) | 17,2 (17,2–17,5) | 18,1 (17,8–18,4) | 0 / 0 / 0 | 1,3 (1,2–1,4) | 1,8 (1,8–2,1) | 2,4 (2,3–2,9) |
| Műhely (teljes gép) | 33,3 (33,3–33,3) | 35,0 (35,0–35,1) | 49,2 (37,3–49,7) | 11 / 11 / 12 | 0,5 (0,5–0,5) | 2,0 (2,0–2,1) | 2,4 (2,4–2,4) |

A Műhely nyugalmi képe szándékosan 30 fps; az ottani „akadás” egy-egy 50–55 ms-os köz, miközben a JS legfeljebb 4 ms.

### Konténer, valódi rajzzal
| Jelenet | Köz medián | Köz 95% | Köz 99% | Akadás >50 ms / 60 mp | JS medián | JS 95% | JS 99% |
|---|---|---|---|---|---|---|---|
| Felszín (haladás) | 77,9 (75,8–78,6) | 100,1 (98,6–101,4) | 108,4 (107,6–110,9) | 753 / 714 / 738 | 74,7 (72,6–75,4) | 96,1 (94,3–97,9) | 104,8 (104,0–106,4) |
| Fúrás, 690–730 m | 141,8 (124,4–165,8) | 181,3 (165,3–204,1) | 212,3 (179,1–235,7) | 359 / 411 / 460 | 113,6 (97,2–135,7) | 148,6 (137,6–169,6) | 179,5 (152,1–193,9) |
| Fúrás, 3000 km | 202,6 (185,4–219,9) | 248,6 (239,3–266,9) | 288,1 (267,5–306,4) | 310 / 289 / 268 | 167,4 (153,4–184,2) | 210,9 (201,1–229,0) | 224,6 (222,3–268,0) |
| Depó (munka közben) | 21,8 (20,3–22,3) | 31,6 (29,8–32,6) | 35,7 (35,2–36,1) | 1 / 1 / 2 | 2,7 (2,5–2,7) | 17,3 (17,3–18,3) | 24,3 (21,6–26,5) |
| Műhely (teljes gép) | 33,3 (33,3–33,3) | 35,0 (34,8–35,1) | 49,0 (48,6–49,9) | 13 / 11 / 13 | 0,5 (0,5–0,5) | 2,0 (1,9–2,1) | 2,4 (2,3–2,6) |

Ezek a számok nem a játék sebességét mutatják. Csak arra valók, hogy ugyanitt az előtte-utána állapotot összevessük.

### A 10 legdrágább fájl (néma mód, JS ms / képkocka)
A függvények saját ideje, a böngésző belső munkája nélkül.

| # | Felszín (haladás) | Fúrás, 690–730 m | Fúrás, 3000 km | Depó (munka közben) | Műhely (teljes gép) |
|---|---|---|---|---|---|
| 1 | `index.html` 0,95 | `index.html` 1,21 | `vendor/pixi.min.js` 1,08 | `render/depot2/scene.js` 0,43 | `js/drillui.js` 0,18 |
| 2 | `vendor/pixi.min.js` 0,35 | `vendor/pixi.min.js` 1,13 | `index.html` 0,99 | `index.html` 0,12 | `index.html` 0,12 |
| 3 | `js/hd2drock.js` 0,31 | `js/vart.js` 0,34 | `js/vart.js` 0,29 | `render/depot2/man.js` 0,10 | `js/layout.js` 0,09 |
| 4 | `js/vart.js` 0,19 | `js/safe.js` 0,22 | `js/safe.js` 0,19 | `render/depot2/kit.js` 0,08 | `js/vart.js` 0,05 |
| 5 | `render/machbake.js` 0,13 | `js/grind.js` 0,17 | `js/grind.js` 0,17 | `render/depot2/foundry.js` 0,07 | `js/volcano.js` 0,04 |
| 6 | `js/safe.js` 0,12 | `js/caves.js` 0,13 | `js/hd2dslab.js` 0,12 | `js/vart.js` 0,05 | `js/dashplate.js` 0,02 |
| 7 | `js/jskin.js` 0,08 | `js/hd2dmud.js` 0,12 | `js/hd2dmud.js` 0,09 | `render/depot2/lift.js` 0,05 | `js/music.js` 0,02 |
| 8 | `js/drillui.js` 0,06 | `render/chunkspr.js` 0,09 | `render/crush.js` 0,07 | `js/depotui.js` 0,04 | `js/hitchjob.js` 0,02 |
| 9 | `js/strata.js` 0,06 | `js/drillui.js` 0,07 | `render/chunkspr.js` 0,07 | `js/dashplate.js` 0,03 | `js/steam.js` 0,01 |
| 10 | `js/gfxworld.js` 0,06 | `render/crush.js` 0,07 | `js/grindmech.js` 0,06 | `js/drillui.js` 0,03 | `js/dlog.js` 0,01 |

### Eseményhallgatók együtt (néma mód, ms / képkocka)
| Jelenet | `frame` (114 hallgató) | `world.back` (26) | `world.front` (36) |
|---|---|---|---|
| Felszín (haladás) | 0,34 (0,32–0,34) | 0,11 (0,10–0,11) | 0,15 (0,14–0,15) |
| Fúrás, 690–730 m | 0,41 (0,37–0,42) | 0,20 (0,18–0,20) | 0,24 (0,23–0,26) |
| Fúrás, 3000 km | 0,31 (0,29–0,31) | 0,09 (0,09–0,09) | 0,23 (0,23–0,24) |
| Depó (munka közben) | 1,12 (1,12–1,31) | 0,00 (0,00–0,00) | 0,00 (0,00–0,00) |
| Műhely (teljes gép) | 0,63 (0,53–0,63) | 0,00 (0,00–0,00) | 0,00 (0,00–0,00) |

A Depón a `frame` idejének nagy része maga a Depó rajza (0,8 ms).

### Foglalás (néma mód)
| Jelenet | KB / képkocka | MB / mp 60 fps-nél | Legnagyobb források (KB / képkocka) |
|---|---|---|---|
| Felszín (haladás) | 94,7 (94,4–95,2) | 5,5 | `render/machbake.js trk:146` 11,3, `render/machbake.js st2:96` 7,2, `core/gfx/machbake.js seg:39` 3,6, `js/geo.js ens:8` 3,6 |
| Fúrás, 690–730 m | 136,6 (135,8–137,1) | 8,0 | `vendor/pixi.min.js normalize:13` 16,8, `js/grind.js world:38` 16,4, `index.html drawF:541` 11,5, `render/crush.js draw:27` 11,3 |
| Fúrás, 3000 km | 156,9 (155,3–158,3) | 9,2 | `vendor/pixi.min.js normalize:13` 32,2, `js/grind.js world:38` 16,7, `index.html lw:640` 11,9, `index.html drawF:541` 11,8 |
| Depó (munka közben) | 20,6 (19,4–20,9) | 1,2 | `render/depot2/lift.js belt:51` 2,8, `render/depot2/foundry.js draw:17` 2,1, `render/depot2/lift.js hopBack:47` 1,0, `render/depot2/man.js man:22` 1,0 |
| Műhely (teljes gép) | 4,5 (4,5–5,0) | 0,1 | `js/story.js check:43` 0,5, `js/volcano.js frame:79` 0,3, `js/icons.js rail:24` 0,3, `js/volcano.js tm:30` 0,2 |

A szemétgyűjtés átlagban 0,05–0,13 ms képkockánként.

### Indulás (5–5 futás)
| | A gép teljes sebességén | 4× lassított processzorral |
|---|---|---|
| A menü megjelenik | 937 (834–1260) ms | 2839 (2441–3937) ms |
| Minden induló fájl betöltve | 2811 (2441–3338) ms | 8259 (7897–11773) ms |
| A játéktér előmelegítve | 5206 (4288–5456) ms | 12160 (11794–13273) ms |
| Ebből: minden JS fordítása és első futása | 202 (165–237) ms | 739 (686–959) ms |

A film, a könyv, az átvezetők, a szkenner, az oklevél és a tervlapok kódja együtt kb. 15 ms, lassított processzorral kb. 50 ms; a Depóé 14, illetve 48 ms. A JS tehát az indulásnak csak kis része.

### Mi okozza a hosszú képkockákat
Verziónként két néma futás a telefonos napló útvonalán. A v8.47 a mérés közben jelent meg, és több előkészítést már lépésekre bontott, ezért azt is megmértük. A számok csak JS-időt mutatnak (ms, 1. / 2. futás).

| Mikor | Munka | v8.45 | v8.47 |
|---|---|---|---|
| Műhely megnyitása | a gép tervrajzának sütése (`render/bpmach.js` `bake`) | 83 / 81 | 73 / 61 |
| Menü megnyitása | elrendezés mérése (`js/layout.js` `measure`) | 42 / 40 | 61 / 55 |
| Többi lapváltás után | ugyanaz | 11–18 | 11–19 |
| Lapváltások után | képernyőméret mérése (`js/desk.js` `uis`) | 12–17 | 9–20 |
| Menü → játék | a pult első rajza (`js/drillui.js` `tick`) | 43 / 34 | 35 / 27 |
| Menü → játék | csövek (`render/tubes.js` `frame`) | 10 / 12 | 12 / 11 |
| Első indulás | hangrendszer (`aInit`) | 36 / 35 | 36 / 32 |
| Menü megnyitása | kőszilánkok (`js/mmshard.js` `add`) | 22 / 16 | 22 / 21 |
| Műhely megnyitása | menüsor állapotsora (`ui/components/nav.js` `tick`) | 15 / 18 | 15 / 14 |
| Első zuhanás | a videokártya programjainak fordítása (Pixi) | 12 / 10 | 11 / 10 |
| Depó megnyitása | a kohó zajának előállítása | 48 / 44 | **megszűnt** |

A két verzió közti kisebb különbségek a szóráson belül vannak: egyedül a kohó zajának megszűnése biztos javulás.

Valódi rajzolással, v8.45-ön ide jött még az ég hegyrétege és az épületek sütése (egy futásban 72, illetve 75 ms), és 3000 km-en a gép sütése (három futás leghosszabbjai: 390, 466, 533 ms). Ezek szoftveres rajzolás számai. Az épületek sütését a v8.47 szétosztotta; a gép sütését 3000 km-en telefonon még nem mértük.

**Feltevés, nem bizonyított:** a telefon három hosszú, 103–212 ms-os számítása 4,5–5,6 mp-cel egy megszakított mérés után jött, valószínűleg a menüből a játékba visszalépve. A 3/0. pont ezt eldönti.

## 2. lépés: vékony keret

### Fájlok
- **új:** `data/mcore.js` (`MCOREDATA`: név, verzió, a meglévő részek neve), `core/engine/mcore.js` (`MCORE`), `tests/mcore.js`
- **módosul:** `index.html` (két `<script>` sor a `js/base.js` után, és egy sor, amely az `EV`-t átadja), `sw.js` `A` lista
- **csomagolók:** a `tools/webfiles.js` és a `mobile.yml` útvonalai a `core/` és `data/` mappát már tartalmazzák; a kész csomagban ellenőrizzük
- a `CLAUDE.md` egy bekezdést kap: új kód az `MCORE`-t használja

### Felület
| `MCORE` | Mit ad | Meglévő rész |
|---|---|---|
| `NAME`, `VERSION` | „DensityCore”, `1.0.0`; a játék verziójától független | – |
| `on`, `off` | feliratkozás, leiratkozás | `on`, `off` (`HK`) |
| `emit(név, a, b)` | esemény küldése | `EV` |
| `quality()` | a szabályozó | `Gov` |
| `gfx()` | a képréteg | `GFX` |
| `save()` | a mentés kezelője | `Save` |
| `audio()` | a hangrendszer, vagy `null`, ha még nem indult | `AC` |
| `has(név)` | megvan-e az adott rész | – |

- **Másolat nincs:** minden hívás a meglévő objektumot adja vissza, a hívás pillanatában. Az `EV` és az `AC` nem a `window` tulajdonsága, ezért ezeket az `index.html` adja át.
- **Node alatt is fut:** a fájl nem nyúl DOM-hoz.
- **Hiányzó rész:** `null` vagy hatástalan hívás, kivétel nélkül.
- **Hibázó hallgató:** a többi lefut, a hiba a `DBG.err`-be kerül; ezt ma is az `EV` végzi.
- Képkockánkénti munkát, foglalást nem hoz; mentés, látvány, játékmenet nem változik.

### Tesztek
Normál eset (feliratkozás, küldés, leiratkozás; `MCORE.quality() === Gov`), minden rész hiánya, hibázó hallgató, betöltés DOM nélkül, a régi `on` / `EV` hívások változatlansága, szerepel-e a két fájl az `index.html` és az `sw.js` listájában.

## 3. lépés: gyorsítás, egyszerre egy dolog

| Sor | Mit | Miért itt | Mikor marad bent |
|---|---|---|---|
| 0 (kész) | A napló mérje a `frame`-hallgatókat és az érintéskezelést is, és nevezze meg a fenti táblázat munkáit | a 32 telefonos akadásból 30-nál nincs megnevezve az ok | a képkocka mérhetően nem drágább |
| 1 (b) | Elrendezés és képernyőméret mérése lapváltáskor: egy közös mérés a mostani többszöri helyett | a leggyakoribb ok, 11–61 ms; ezt munkasorral nem lehet szétosztani | a leghosszabb képkocka rövidül, mindhárom futásban |
| 2 (b) | Közös, időkeretes munkasor (`core/engine/jobs.js`) a `D2K.part` mintájára; tételenként: a Műhely gépképe, a pult első rajza, a kőszilánkok | a megmaradt nagy, egyszeri munkák | ugyanígy |
| 3 (c) | Foglalás: `js/grind.js`, `render/crush.js`, `lw`, a futómű lánca | 95–157 KB / képkocka, a saját kód része olcsón csökkenthető | a KB / képkocka a szóráson túl csökken |
| 4 (a) | `frame`-hallgatók | mind együtt 0,3–0,4 ms; csak a `drillui` (0,06–0,11) látszik ki | csak ha a 0. sor új adatot hoz |
| – (e) | Indulás | a ritka képernyők késleltetése kb. 15 ms-ot hozna | nem javaslom; a képek betöltését külön kellene megmérni |
| – (d) | Pixi → Canvas2D másolás | a telefonon 0,1 ms | nem javaslom |

### 0. tétel: az akadásnapló (kész)
- **Képkocka-figyelők:** az `EV('frame')` figyelőnként egy óraolvasással mér; a leghosszabbnak a modulneve kerül a naplóba (`js/hitchjob.js`, `lap`).
- **Saját idő:** az egymásba ágyazott munkák közül a tényleges okozó neve látszik. A `sim` / `drawF` neve csak akkor, ha a meg nem nevezett maradékuk 25 ms-nál hosszabb.
- **12 új megnevezett munka** (Műhely gépképe, elrendezés mérése, műszerfal, kőszilánkok, hangrendszer, menü nyitása és zárása stb.). A „Depó hangmintái” sor eddig sosem mért, mert a `D2I` le van zárva; most a `D2A.warm` méri.
- **Érintés, időzítő, a böngésző munkája:** a böngésző saját jelentéséből (Long Animation Frames, Chrome és WebView 123-tól), csak 50 ms fölötti képkockánál: `core/engine/longframe.js`, `js/longframe.js`. Régebbi böngészőben ez a rész kimarad. Az adat a telefonon marad, címből csak a fájlnév látszik.

| Mérés (néma mód) | Előtte | Utána |
|---|---|---|
| 115 üres figyelő egy körben | 0,0008 ms | 0,046 ms |
| 700 m, JS-medián, 3 futás | 6,1 / 6,4 / 6,0 ms | 6,2 / 6,2 / 6,2 ms |
| felszín, 3 futás | 4,8 / 4,5 / 4,2 ms | 4,8 / 3,8 / 4,1 ms |
| Depó, 3 futás | 1,5 / 1,7 / 1,5 ms | 1,6 / 1,7 / 1,5 ms |

A többlet a teljes képkockán a futások szórásán belül marad.

**Mit tudunk kimutatni:** a JS-idő mediánja futásonként kb. 0,8 ms-ot szór (3,9–4,7), ezért kisebb nyereséget a teljes képkockán nem lehet bizonyítani. Ilyenkor a modul saját idejét vetjük össze.

A v8.47 lépésenkénti előkészítése (`SYARD.take`, `D2I.prep`, `D2G.next`) megmarad; a munkasor nem váltja ki, csak az új tételeket kezeli. Minden tétel előtt friss `main`-en újra mérünk.

**Elfogadás minden tételnél:** ugyanaz a jelenet előtte és utána, legalább 3–3 futás; a szóráson belüli javulást visszavonjuk; kép előtte és utána, látható eltérés nélkül; `node check.js` és a teljes tesztsor zöld. Az előkészített munka közben megnyitott lap a maradékot egyszerre készíti el, hiányos kép nem jelenhet meg.

### Telefonos napló a 0. tétellel (v8.50, 2026-12-31)
18 akadássor 40 mp alatt, menü, Műhely, Depó megnyitásával; a második fele alatt képernyőfelvétel is futott.

| Ok | ms |
|---|---|
| Műhely gépképe (`BPM.bake`) | 101 |
| Depó gépképe, lépés (`D2G.step`) / felvétel (`D2G.shot`) | 90 / 33 |
| a képkocka rajza (`drawF` maradéka) | 68, 42 |
| Pixi-világ rajza (`GW.draw`) | 36, 34, 17 |
| kényszerített elrendezés | legfeljebb 4 |
| a fő szál 73 és 191 ms-ig dolgozott, ebből a kód 9 és 45 ms: a többi a böngésző saját munkája | – |
| a fő szál szabad volt (videokártya, kijelző vagy a felvétel) | 8 sor, 51–86 ms-os képkocka |

**Következmény:** a lapváltás elrendezésmérése (1. tétel) ezen a telefonon nem ok, ezért hátrébb kerül. Előre lép a 2. tétel: a Műhely és a Depó gépképének szétosztása.

### 2(b) tétel: a gépképek szétosztása (kész, v8.53)
A felvétel egyben marad, minden más munka képkockánként egy lépés. A Műhely képéhez a nem használt térbeli kép kimaradt. Mérés: ugyanaz a jelenet, 4-szeresére lassított processzor, 3–3 futás, a leghosszabb egybefüggő munka ms-ban:

| Kép | Előtte | Utána |
|---|---|---|
| Műhely gépképe | 584–744 | 201–318 |
| Depó gépképe, lépés (a felvétel nélkül) | 131–182 futásonként | 71–83 |
| Depó gépképe, felvétel (nem változott) | 230–343 | 237–300 |

A lassított, videokártya nélküli gépen mért számok csak egymáshoz viszonyítva érvényesek; a telefonos értéket a következő napló adja. A kész képek egyeznek (átlagos eltérés 0,003 / 255 alatt, ugyanannyi, mint két egyforma futás közt). A Műhely képe a felszínen állva előre elkészül, így a lap nem üresen nyílik.

## Logó
A `docs/densitycore/` készen áll, a játékba nincs bekötve. A 2. lépés után, külön jóváhagyással kerülhet be.

## Ami még hiányzik
- **telefonos napló v8.47-en:** a mostani napló v8.46-os, több akadása azóta megszűnhetett;
- telefonos (c) mérés 2000–3000 km mélyen: a gép sütése ott a legnagyobb gyanúsított;
- telefonos napló a 0. tétellel (kiadás után): ez nevezi meg a most ismeretlen akadásokat.

## 3 (c) eredménye (v8.56)
Néma mód, 26 mp bemelegítés, 3–3 futás, a régi (v8.55) és az új egymás mellett mérve.

| Jelenet | Előtte (KB / képkocka) | Utána |
|---|---|---|
| Fúrás, 700 m | 172–176 | 110–113 (−36%) |
| Fúrás, 3000 km | 193–200 | 114–115 (−41%) |

- **Törmelékrajz** (`js/grind.js`, `render/crush.js`): a helyek képkockánként egyszer kiszámolt átalakításból jönnek (`mat`), a `V.lw` pontonkénti hívása nélkül. 2,2 millió rajzművelet összevetve: a legnagyobb eltérés 10⁻¹² képpont.
- **Részecskeszínek** (`js/gfxfx.js` `prem`, `upTint`, `tintTo`): a Pixi 7.4.3 színszámítása egész számokkal, bitre azonosan. Más Pixi-kiadásnál újra ellenőrizendő (`tests/alloc856.js` jelzi).
- **Barlangmag** (`js/caves.js` `seed`): érvényes magnál nem építi újra az `S.geo`-t.
- A JS-idő a szóráson belül azonos: a nyereség a ritkább szemétgyűjtés.
- **A mérés buktatója:** a foglalás a játék indulása után kb. 35 mp-ig a duplája is lehet, amíg a V8 le nem fordítja a forró függvényeket. Rövid bemelegítéssel mért számot ne vess össze hosszúval.
- **`drawF` szétbontása: elvetve.** A bájtkódja 73,7 KB, ezért a V8 nem fordítja a legfelső fokozatra (TurboFan, 61,4 KB-os határ). Kényszerítve (`%OptimizeFunctionOnNextCall`, megemelt határ) a teljes képkocka JS-ideje 700 m-en 4,5–4,7 helyett 4,5–4,8 ms, a felszínen 5,5–5,7 helyett 5,0–5,5 ms: a szóráson belül. A bontás kockázatot hozna nyereség nélkül.

## Lapváltások újramérése (v8.56)
Két néma futás: menü → játék 48 és 61 ms (műszerfal első rajza, elrendezés), első indulás 66 és 51 ms (hangrendszer), menü megnyitása 35 ms (elrendezés), Műhely 29 és 24 ms, Depó 30 ms. A korábbi 61–83 ms-os Műhely-csúcs megszűnt. Ami maradt, nagyrészt kényszerített elrendezés, ez a telefonon legfeljebb 4 ms volt (v8.50-es napló), ezért nem nyúlunk hozzá. Új telefonos napló (v8.56) dönti el, van-e még mit gyorsítani.

## v8.59 – a v8.58-as telefonos napló (48 perc) tanulsága

- **Ok:** az üzenetsáv magasságát a játék 60 ms-mal a megjelenés után mérte, a rejtett sávnál pedig az előző üzenetét használta. Emiatt minden üzenet 2–3-szor átméretezte a `#stage`-et, és vele a vásznat, a Pixi-világot, a csöveket. A naplóban ez „Pixi-világ rajza” 30–93 ms-ként és sok új `tubes.js`-vászonként látszhatott; a telefonon ezt a következő napló igazolhatja.
- **Javítás:** mérés azonnal, majd az ikonjelek cseréje után is (`FEEL.show`), a rejtett sáv fix 20 px. Lapváltáskor a pult osztálya (`cdkon`) a váltással együtt cserélődik.
- **Mérés** (`tools/perf/resize.js`, négy üzenet 20 mp fúrás alatt, 3–3 futás): a játéktér 9 / 11 / 10 helyett 0 / 0 / 0-szor, a Pixi-vászon 11 / 12 / 11 helyett 2 / 2 / 2-szer méreteződött át. A maradék kettő az indulás után a gép rajza (`GMACH.render`).
- **Napló:** a takarékos és nyugalmi mód szándékosan ritka képkockája nem akadás (`DLOG.hitchLim`, a korlát képkockaidejének 1,6-szerese); a Pixi-világ rajzából külön nevet kapott az átméretezés, a kőzetdarab feltöltése, a szikrák rajza.
- **Még nyitott:** a zuhanásnál és hazaérkezésnél a böngésző saját munkája (60–114 ms, a játék kódja csak 7–13 ms), a bázis csempéje (112–134 ms) és az indulás első képkockája.

## v8.63 – a bázis csempéje és a zónán kívüli felszín

Mérve videokártya nélküli böngészőben, telefonméretben; a számok egymáshoz viszonyítva érvényesek.

- **Az első csempe:** a tíz épület képe az első csempével egyetlen képkockában készült: 187 / 193 / 190 ms (`tools/perf/basetile.js`). Most képkockánként egy készül, a menü mögött: a leghosszabb képkocka 57 / 55 / 49 ms, a belépés után csak csempék (7–18 ms) és a vonat képe (30–40 ms) marad. Hazafelé az épületek a mélyben készülnek el.
- **A zónán kívül** (a műhelytől balra, a depótól jobbra) minden képkockában egész képernyős WebGL-menet futott, pedig a homokos udvar mellett ott minden átlátszó volt. `GBASE.ground` képkockánként, 2–2 futás: −60…−20 m 7,1–8,1 helyett 0,06–0,11 ms; 340 m 6,0 helyett 0,03–0,05 ms.
- **Kép:** a régi és az új rajz egyezik; a különbség a csempék átméretezésének élein van (átlagosan legfeljebb 0,55 / 255), ugyanaz, mint eddig a zónán belül.
- **Még nyitott:** a műhely és a depócsarnok forrásképének első feltöltése (45–65 ms, a menü mögött; kicsomagolt képpel, `ImageBitmap`, mérve 8–11 ms volna), a vonat képei (30–40 ms), a zuhanás és hazaérkezés böngészőmunkája.

## v8.65 – lapváltás: csőműszerek és a Depó első képkockája

Kiindulás: v8.64-es telefonos napló (Mali-G925, 120 Hz). A (c) próba 104,5 fps, a bázis csempéjének 112–134 ms-os akadása a naplórészletben már nincs benne; maradt 55–93 ms-os akadás a lapváltások körül, amelyből a játék kódja csak 5–13 ms, és 84 új vászon a `tubes.js`-ből.

- **Csőműszerek:** minden visszalépéskor új doboz készült, és a nyomás üres felirata miatt a bal cső negyed másodpercig 198, majd 183 képpont magas volt, ezért kétszer sült újra. Most a doboz és a vásznai megmaradnak. Öt visszalépés új vásznai (`tools/perf/tabswitch.js`, 3–3 futás, mind azonos): 52 helyett 12.
- **Depó, első nyitás:** egyetlen képkockában 8,5 millió képpontnyi, még fel nem töltött kép rajzolódott; most képkockánként legfeljebb 2,9 (3–3 futás, mind azonos). Az összes feltöltés változatlanul 12,1 MP, a kép ugyanaz.
- **Korlát:** a feltöltés idejét videokártya nélküli gépen nem lehet hitelesen mérni, ezért itt a mennyiséget mértük; az időt a következő telefonos napló mutatja meg.
- **Még nyitott:** a hazaérkezés 104 ms-os képkockája (számítás 8 ms), a visszatérés háttérből (58 és 80 ms), a vonat képei, a műhely és a csarnok forrásképének első feltöltése.

## v8.66 – hazaérkezés: a WebGL-vászon nem méreteződik át

A v8.64-es napló 104 ms-os képkockája a felszínre érkezéskor: a számítás 8 ms volt, 50 ms-nál hosszabb munka a fő szálon nem futott, tehát a videokártya állt. Érkezéskor sül a Depó és a Műhely gépképe; a felvételük (`JTN.iso` → `GMACH.render`) négyszer méretezte át a játék WebGL-vásznát (591×1124 ↔ 962×503).

- **Most** a felvétel a világ vásznán, annak méretében, darabonként eltolva készül (`GMACH.part`): 4 helyett 0 átméretezés (`tools/perf/homebake.js`, 3–3 futás). A gép képe képpontra azonos (legnagyobb eltérés 0).
- **A gép körvonal-vászna** is négyszer váltott méretet; most csak 600 rajznyi tartós túlméret után zsugorodik: 4 helyett 1 (az első növekedés).
- **Korlát:** hogy a 104 ms-ból mennyi volt ez, azt csak a következő telefonos napló mutatja meg.
- **Még nyitott:** az épületek és a daru forrásképének első feltöltése (4,4 és 2,5 MP egy-egy képkockában, még a föld alatt), a visszatérés háttérből.

## v8.70 – az érclapok és a gép szintképei kicsomagolva várnak

**Új mérési mód** (`tools/perf/gpu.js`): a korábbi eszközök processzoros vásznat kaptak, ott a képek kibontása és feltöltése nem látszik. Ablakos Chromium Xvfb-kijelzőn, SwiftShader-Vulkannal, ugyanazt a videokártyás rajzutat járja, mint a telefon. Mérvadó a fő szál processzorideje; a kirajzolás ideje itt nem az.

- **Ok:** a böngésző a kb. 30 mp-ig nem rajzolt képet eldobja, és a következő rajznál a fő szálon bontja ki újra. Az érclapoknál (`vein_*.webp`, 1,05 MP) ez fúrás közben történt, minden felszíni kitérő után újra.
- **Most** (`ORB.keep`, `js/orebind.js`) a közeli rétegek lapjai a háttérszálról, kicsomagolva várnak. Lapkibontás a fő szálon (`tools/perf/veins.js`, 12 mp fúrás – 33 mp felszín – 12 mp fúrás; 3 500 000 m kétszer, 900 000 m egyszer), a 20 ms-nál hosszabbak: előtte 3 / 4 / 7 darab, együtt 118 / 140 / 223 ms; utána 1 / 1 / 3 darab, 41 / 40 / 113 ms. A maradék mind a fej képe, érclap nincs köztük.
- **Kép:** a videokártyás úton képpontra azonos. Videokártya nélküli böngészőben a felénél kisebbre rajzolt darab kicsit szemcsésebb (szabad szemmel alig látszik).
- **Ára:** laponként 4 MB memória, egyszerre általában egy-két lap; 20 mp-cel azután felszabadul, hogy már nem kell.
- **Mérve, de nem játék közben akaszt:** a műhely, a csarnok és az ég képeinek WebGL-feltöltése (20–135 ms) a menü takarásában fut le.
- **Szintváltás** (fejlesztés megvétele; `tools/perf/skins.js`, két szintváltás, 3–3 futás): kibontás a fő szálon 97 / 98 / 97 helyett 0 / 0 / 0 ms; a gép új képe 14 helyett 8-szor készül, mert a töltődés alatt az előző szint képe marad, a fölösleges átszínezés elmarad. Lassú letöltésnél eddig ilyenkor a régi, színezett gép villant fel: a test, a páncél, a fémszín és a motor fénye most a `MSK.hull()` szerinti, látszó szintet követi. A test, a fej, a kúp, a hornyok és a páncél képe három szinten, mindkét rajzúton képpontra azonos.
- **Az `img.decode()` nem segít:** a rajz utána is a fő szálon bontja ki a képet.
- **Még nyitott:** hazaérkezéskor az épületek és a daru forrásképének feltöltése (itt 10,6 és 8,2 ms), a Depó gépképének visszaolvasása (`getImageData`, a videokártya sorára vár), a vonat képei. A sorrendet a v8.70-es telefonos napló dönti el.

