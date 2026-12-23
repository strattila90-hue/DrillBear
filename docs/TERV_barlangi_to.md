# Terv: a barlangi tó hibái (felderítés és javítási terv, kód nélkül)

Állapot: kapuőri jóváhagyásra vár. Kódot csak a terv jóváhagyása után írok.
Forrás:
- a 134-es APK-val készült mérés naplója (a kamera-korlát 1 képernyős változata; a barlangi logikát nem érinti) (+23:36 – +24:33, tó #36132, 1192–1207 m) és videója;
- **2026-12-20, 2. mérés:** 4:01-es napló és 68 mp-es videó, kristálybarlang #22268, 859–875 m (+02:32 – +03:41). Ebből a J5 oka megvan, lásd a 2.1. pontot.
Ez a terv csak a barlangi tóról szól. Az eső lejtéskövetése és a D2 próba 0 / 0 ms-os alapértéke külön kör (lásd a 6. pontot).

## 1. Mit mutatott a mérés

- +23:38 és +23:54 között a gép 0,3–0,4 mp-enként vált esés és földet érés között, 1201 és 1202 m közt, egy helyben is.
- Közben „zuhanás” sorok jönnek barlangjelzés nélkül: a játék időnként elveszíti, hogy a gép barlangban van (`CAVG.cur` üres).
- ARC-forduló alatt (+23:50 – +23:54) a fordulási 3D modell minden ciklusban be- és kikapcsol.
- A videón:
  - a gép billeg;
  - vízszintes haladás közben „Szabadesés!” figyelmeztetés jön;
  - a gép függőlegesre áll;
  - megjelenik „A barlangban a gravitáció lehúz…” üzenet.
- A mentés a barlang után 12 KB-ról 31 KB-ra nőtt.

## 2. Felderítés a tesztkörnyezetben (kódváltozás nélkül)

A szkriptek a meglévő tesztkörnyezetet (`tests/harness.js`) használják, rögzített világmaggal. Egy tavat (`lake_-15_0_0`, x = −4708 m, d = 367 m, rx = 34 m, ry = 12 m) és a régi kezdőgépet vettem alapul.

### Megerősített leletek

| # | Lelet | Mérés |
|---|---|---|
| L1 | **A visszaút-verem (`S.tr`) hízik, ha a gép a fenéken halad.** A fenék ívének követése minden képkockában egy új függőleges és egy vízszintes bejegyzést ír (`L`, `U`, `L`, `U` …), ezek nem vonódnak össze. | Kb. 20 mp haladás a tófenéken: 1 -> 1278 bejegyzés; a verem JSON-ja 25 -> 34 000 karakter. Ez magyarázza a 12 -> 31 KB-os mentést. |
| L2 | **A járható szélen az esés átlő a barlang fenekén.** A gép a szélen túl fúr, majd visszafordulva leesik. Esés közben a fenék alá kerül (> 0,3 m), a `look()` eldobja a barlangot („zuhanás” barlang nélkül). | A gép a barlang feneke alatt 2,2 m-rel ér földet (373,15 m a 370,95 m-es fenék helyett), utána a haladás visszaemeli. |
| L3 | **A barlang fenekéről nem lehet lefelé fúrni.** A `CAVG.settle()` 4 m/s-mal (`CAVE_SNAP_V_MS`) húzza vissza a gépet a fenékre, a fúrás 0,66 m/s. | 20 mp lefelé fúrás a tófenéken: 0 m előrehaladás. Kőzetben ugyanez 5 mp alatt 3,3 m. |
| L4 | **A barlangi esés jelzői (`CAVG.fall`, `CAVG.sink`) földet érés után beragadnak**, ha a gép áll, mert a `tick()` csak az esés-fizikában fut. | Álló gép a tófenéken: a jelző a földet érés után is „esik”. A napló ezért pontatlan lehet. |

### 2.1. A J5 oka megvan (2. mérés, 2026-12-20)

A kristálybarlangos mérés a helyben ismétlődő esést pontosan megmutatta, és a tesztkörnyezetben elő is állt.

**Mit mutat a napló:**
- +02:34.8 – +02:44.5: a gép a barlang fenekén áll, ARC-forduló indul. Képkockánként (33 ms) jön a „zuhanás 1,7 → barlangi esés 2 → földet ért 2,2 → barlangi esés 1,8 → barlangi esés 0” sor, és a 3D modell minden ciklusban be- és kikapcsol. A forduló 10 mp-ig tart (rendesen 2–4 mp).
- +02:56 és +03:03 – +03:12: lefelé fúrás (D) a fenékről, ugyanez a hurok, 1,6 m/s-os esésekkel (ez a `VMIN`, a legkisebb esési sebesség).
- A videón: „Szabadesés!” és „0 m a gödör aljáig” a fenéken; a gép függőleges és vízszintes között billeg.

**Az ok (L5) – három szabály húzza egymás ellen a gépet:**
1. A fúrás (D, vagy egy ARC-forduló lefelé eső szakasza) rövid lyukat fúr a barlang feneke alá.
2. A `CAVG.settle()` 4 m/s-mal visszahúzza a gépet a fenékre, mert a fenék alatt 0,3 m-ig még „barlangban” van.
3. A gép alatt ott marad a saját lyuka, ezért a `NET.physics` D-állapotban szabadesést indít (`S.st==='D' && NET.openBelow`), a gép visszaesik a lyukba.
Ez ismétlődik minden képkockában. Az ARC-forduló lefelé eső szakasza nem tud végigmenni, ezért áll a forduló.

**A 3D modell villogása** ennek a következménye, nem külön hiba. Esés közben az `ARC.hd()` nem ad ív-tájolást, földet érve igen, így a test tájolása képkockánként vált.

**A fúróerő dönti el, mi történik:**

| Fúróerő (tesztkörnyezet) | Mi történik a fenékről lefelé fúrva |
|---|---|
| gyenge (d = 2–4) | Elakad: a visszahúzás erősebb (ez az L3). Közben minden képkocka új, 1 cm-es járatdarabot ír (L6). |
| közepes (d = 5) | **A hurok:** 10 mp alatt 100 esés, 0 m haladás, az ARC áll. Ugyanaz a sorrend, mint a telefonos naplóban. |
| erős (d = 6+) | Átfúr: 0,3 m-nél mélyebbre jut, a barlang elengedi. |

**L6 – a járatlista is hízik:** gyenge fúróval a fenéken lefelé fúrva 10 mp alatt kb. 500 apró járatdarab kerül az `S.tn`-be. Ez a mentés-hízás (L1) mellett egy második forrás. A mérésben a mentés 14 KB-ról 42 KB-ra nőtt.

**A javítás iránya ellenőrizve (csak a tesztszkriptben, a repóban nincs kódváltozás):** ha a `CAVG.settle()` nem húz vissza, amíg a gép lefelé fúr (`S.st==='D'`) vagy ARC-fordulóban van (`ARC.pl`), akkor:
- a hurok megszűnik: 0 esés mindhárom fúróerőnél;
- az ARC-forduló végigmegy;
- a lefelé fúrás halad (d = 3: 6,8 m, d = 5: 65 m 10 mp alatt);
- a járatlista nem hízik (2–17 darab).

### Még nem előállított (az 1. mérésből; a 2.1. pont után valószínűleg ugyanez az ok)

A helyben ismétlődő, 0,3–0,4 mp-es esés–földet érés ciklust és a 3D modell villogását nem sikerült pontosan előállítani. Kipróbáltam:
- állást a fenéken és a fenék alatt;
- haladást mindkét irányba;
- fúrást lefelé;
- „FEL” nyomását íves fordulóval (`S.set.arc = 1`).

Két erős gyanú:
- **(a) A barlang-keresés egyetlen tárolt barlangja és a 0,4 mp-es újrakeresés (`LOOK_S`).** Ha a gép a fenék alá kerül, a barlang 0,4 mp-ig „elvész”. A ciklus ideje ezzel egyezik.
- **(b) Felfelé indított íves forduló a barlangban.** A videón a gép függőlegesre áll, és megjelenik az üzenet, hogy felfelé csak a saját úton lehet. Ilyenkor a forduló felemeli a gépet, az esés visszaejti, és ez ismétlődik.

A pontos ok megtalálásához a mérés játékának mentése kellene (a „Mentés exportálása” gombbal, a jelenlegi játékból, bármelyik APK-ról): a tó és a járatok ott pontosan megvannak. A mentés csak játékállapot, személyes adatot nem tartalmaz.

## 3. Javítási terv (jóváhagyás után)

Mindegyik pont a meglévő rétegekben marad (`js/cavegrav.js`, `js/tunnels.js`, `data/physics.js`), új fájl nem kell.

**J1 – a visszaút-verem nem hízik (L1)**
- A fenék követéséből adódó apró függőleges lépések egy gyűjtőben összeadódnak. Csak akkor kerülnek a verembe egy bejegyzésként, ha elérik a `CAVE_TRAIL_MIN_M` értéket (új állandó, 0,5 m), vagy ha a mozgás iránya megváltozik.
- A HAZA-út legfeljebb 0,5 m-rel tér el; a járat 4,4 m széles, ez belefér.
- A meglévő, már felhízott mentések betöltéskor nem változnak: a mentés formátuma ugyanaz marad.

**J2 – az esés nem lő át a fenéken (L2, gyanú a)**
- Amíg a gép esik, és a barlang oszlopában van, a barlang nem dobható el. Eséskor a `look()` a fenék alatt annyi tűrést ad, amennyit egy esés-lépés megtehet.
- A földet érés helye a barlang feneke, ha a gép a barlangban esett.

**J3 – a barlang fenekéről le lehet fúrni (L3, L5, L6)**
- **Kész (v7.19, sw v239), tulajdonos jóváhagyásával (2026-12-20).** Teszt: Z117.
- A `settle()` nem húzza vissza a gépet, ha a játékos lefelé fúr (`S.st === 'D'`), vagy ha íves forduló fut (`ARC.pl`), ugyanúgy, ahogy a meglévő `NET.settle()` sem húz íven. A fenék alá érve a gép a saját járatában fúr tovább.
- Ezzel megszűnik a 2.1. pont hurka és az apró járatdarabok írása is.
- **Tulajdonosi döntés (2026-12-20):** igen, a barlang fenekéről le lehessen fúrni.

**J4 – pontos napló (L4)**
- A barlangi esés jelzői földet éréskor nullázódnak. A napló így csak valódi esést ír.

**J5 – a helyben ismétlődő esés és a 3D villogás (L5)**
- Az ok megvan (2.1. pont), a javítása a J3 bővítése. Külön tartás (`CAVE_LAND_HOLD_S`) nem kell, nem vezetek be új állandót.
- Ha a tó #36132-es 0,3–0,4 mp-es ciklusa a J3 után is előjön, akkor jöhet a mentés. Addig mentés nem kell.

## 4. Tesztek (új csoport, `tests/v719.js`)

- **Tófenéken 20 mp haladás:** a visszaút-verem legfeljebb 20 bejegyzéssel nő, és a HAZA-út a kiindulási ponthoz visz vissza.
- **Járható szélen visszafordulás:** a gép a barlang fenekén ér földet (eltérés < 0,1 m), esés közben a barlang nem vész el.
- **Lefelé fúrás a fenékről:** 5 mp alatt legalább 1 m előrehaladás (ha J3-at jóváhagyják).
- **Álló gép a fenéken 10 mp:** legfeljebb 1 esés és 1 földet érés (nincs ciklus), a jelzők földet érés után 0-k.
- **Kristálybarlang fenekéről lefelé fúrás és ARC-forduló, gyenge, közepes és erős fúróval (d = 3, 5, 7):** 10 mp alatt 0 szabadesés, a gép halad lefelé, a forduló véget ér, az `S.tn` legfeljebb 20 darabbal nő.
- **Álló gép a saját lyuka fölött a fenéken, utána D:** egyszer esik a lyukba, utána fúr, nincs ciklus.
- **Szélső értékek:** NaN vagy Infinity mélység és x esetén a gép véges marad; a képkockánkénti barlang-ágak nem foglalnak (a meglévő noGC-teszt mintájára).
- A meglévő Z-tesztek (v713) változatlanul zöldek.

## 5. Hatás

- Teljesítmény: nincs új foglalás a fő ciklusban; a gyűjtő egy szám.
- Mentés: a formátum nem változik, visszafelé kompatibilis.
- Új látható szöveg nincs, ha a J5 nem kér új üzenetet; ha kér, magyarul és angolul.

## 6. Külön körök, nem keverve ezzel

- **Az eső lejtéskövetése:** az eső a felszínen nem követi a domb lejtését, a csapadékréteg vízszintesen vág. Külön vizuális hiba; saját tervvel jön, a K0 mérései után.
- **A D2 próba 0 / 0 ms-os alapértéke és a −1-es CVPG sor:** külön diagnosztikai kör. A próba túl korán fut, mielőtt a játékbeli Pixi-beillesztés elindul.

## 7. Sorrend

1. A terv kapuőri jóváhagyása (a J3-as tulajdonosi döntés megvan).
2. ~~A J5 okának megkeresése~~ – kész a 2. mérésből (2.1. pont), mentés nem kellett.
3. J1–J5 javítás, tesztek, `node check.js`, `node tests/par.js 2`, commit az ágra, mérő-APK.
4. A K0 összeomlás-mérés ettől függetlenül fut: 120 Hz, Grafika Auto, élethű effektek nélkül, az elején (c) méréssel és gyors teszttel.
