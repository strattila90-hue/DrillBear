# Öt játék adatlapja

Öt saját fejlesztésű böngészős játék összehasonlítása haladó játékosoknak és fejlesztőknek. Mind az öt HTML5 Canvas + sima (vanilla) JavaScript, build-lépés nélkül, telepíthető PWA, offline is fut, és mindegyiknek van Android APK-ja.

**Összesen:** 111 780 szövegsor · 751 commit · 46 tesztfájl · 0 build-lépés

*Mérve 2026. december 15-én; az M3 Metro füsttesztje ugyanaznap került be, a sor- és commitszám az előtte mért érték. Szövegsor: a git által követett fájlok (képek, betűk, APK, lockfile és a GEOHD partvonal-adat nélkül). A commitszám, a létrehozás és az utolsó push dátuma a GitHubról való.*

| Játék | Műfaj | Szövegsor | Commit | Tesztfájl | Fejlesztési nap | Böngészős cím |
|---|---|---:|---:|---:|---:|---|
| HOLLOW | Tech-noir survival horror: lövölde és toronyvédő | 21 913 | 178 | 3 | 20 | – |
| DrillUp Core Quest | Fúrásszimulátor és idle tycoon | 31 898 | 287 | 19 | 48 | https://drillup-seven.vercel.app |
| Családi Vakáció | Oldalnézetes autós utazás Európán át | 17 441 | 103 | 10 | 37 | https://strattila90-hue.github.io/Ede-kaland-/ |
| Gyerekjáték | Játékgyűjtemény 2–7 éveseknek | 27 846 | 148 | 13 | 17 | https://strattila90-hue.github.io/GYEREKJATEK/ |
| M3 Metro Simulator | 2D metró- és vonatvezetés | 12 682 | 35 | 1 | 54 | https://m3metro.vercel.app |

---

## Felismerés három másodperc alatt

| Játék | Színvilág | Nézőpont | Jellegzetes elem |
|---|---|---|---|
| HOLLOW | Mérgező zöld köd, sötét roncs, vér-vörös | Oldalnézet, fekvő | Pajzs alakú gombok, piros „RONCS KRITIKUS” riasztósáv |
| DrillUp | Sárgaréz, barna föld, izzó fúrófej | Függőleges, álló | Analóg műszerfal, jobbra km-es rétegsáv, zöld „HAZA” gomb |
| Családi Vakáció | Kék ég, zöld dombok, szélkerekek | Oldalnézet, fekvő | Ezüst hétüléses kisbusz, fordulatszám- és sebességóra |
| Gyerekjáték | Pasztell zöld, krém, vastag fekete körvonal | Álló, érintés | Ház ikon bal felül, érmeszámláló jobb felül |
| M3 Metro | Csempézett állomás, kék szerelvény, sötét | Oldalnézet, fekvő | Függőleges karfokozatok (4…0, T1, T2, VB), piros „112” gomb |

---

## HOLLOW
*korábban: Alone in the Corridor: 1000 Days · Forrás: https://github.com/strattila90-hue/ALONE-IN-THE-CORRIDOR-1000-DAYS*

![HOLLOW harc](https://raw.githubusercontent.com/strattila90-hue/ALONE-IN-THE-CORRIDOR-1000-DAYS/main/docs/bemutato/2-harc.jpg)

**A legjobb benne:** a szörnyek egy rajzolt, sérülő roncsot ostromolnak; ha a fal átszakad, felmásznak a fedélzetre. A lövés, a tornyok és a csapdák egyetlen harcban dőlnek el.

**Számok:** 26 fegyver · 19 szörnytípus · 1000 nap a cél · 4 ágyúhely + 6 csapda · 178 commit · 20 nap fejlesztés

**Erősségek**
- Kézzel rajzolt HD sprite-ok járás-, támadás- és képességfázissal
- Gore-rendszer: leszakadó fej, kettéhasadás, vér a roncson
- Félelem-rendszer és sötétség, a lövedékek színes fényudvarral világítanak
- Boss-belépő: a horda elhallgat, csak a Leviathan léptei hallatszanak

**Haladó játékosoknak**
- A MESTER fegyverekre 50 szintes TÚLTÖLTÉS, szintenként +4% sebzés
- Rakéta-sorozatvető: 45 mp töltés, 12 rakéta felülről (R)
- Célzás 30°-ig fel és 60°-ig le, egérrel, érintéssel vagy kontrollerrel
- Toronyeladáskor a ráköltött kredit fele visszajár

**Kódolóknak**
- Egyetlen ~13 800 soros `index.html`, a HD atlaszok beágyazva
- `tools/build_assets.py` (PIL) koncepcióképekből atlaszt épít, pytesttel
- Saját betűkészlet (HollowMary) piktogramokkal, rendszer-emoji nélkül
- Adaptív minőség: HD 75%, majd 60% belső felbontás, végül pixeles mód

---

## DrillUp Core Quest
*Forrás: https://github.com/strattila90-hue/DrillUp · Játék: https://drillup-seven.vercel.app*

![DrillUp fúrás](https://raw.githubusercontent.com/strattila90-hue/DrillUp/main/docs/screenshot-drilling-hu.png)

**A legjobb benne:** valódi méretarány: 6 371 km valós geológia, és a fúrási sebesség tényleg a fúrási terheléstől (WOB), a fordulattól, a kőzet szilárdságától és a fej kopásától függ.

**Számok:** 6371 km a magig · 6 fúrófej-szint · 20 vasút-szint · 12 film-ereklye · 287 commit · 48 nap fejlesztés

**Erősségek**
- Gőztől atommotorig fejleszthető gép, páncél, kazán, generátor
- Stick-slip: túl nagy WOB kemény kőzetben elakaszt, a fúrószár eltörhet
- Depó tehervonattal, konténerdaruval, jelzőkkel
- Láva, gáz, vízbetörés, beomló alagút a mélyben

**Haladó játékosoknak**
- Automata WOB mellett nincs kőzetelakadás: kezdésnek ezt hagyd bekapcsolva
- Kézi WOB-bal gyorsabb a behatolás, de figyeld a nyomaték- és fáradásjelzést
- A szeizmográf és a szonda mutatja az olaj- és gázmezőket
- Valódi fúrástörténeti jelentések a Wieliczka sóbányától kezdve

**Kódolóknak**
- Rétegzett architektúra: `core/physics/` DOM nélkül, Node alatt tesztelve
- `data/` SI-egységes táblák, `PHX.div` / `PHX.clamp` NaN-védelem
- Fix időlépés akkumulátorral, offline felzárkózás legfeljebb 7 napig
- 19 tesztfájl, `node tests/par.js` párhuzamos futtatás, allokációmentes fő ciklus

---

## Családi Vakáció
*Ede-kaland · Forrás: https://github.com/strattila90-hue/Ede-kaland- · Játék: https://strattila90-hue.github.io/Ede-kaland-/*

![Családi Vakáció országút](https://raw.githubusercontent.com/strattila90-hue/Ede-kaland-/main/docs/bemutato/2-orszagut.jpg)

**A legjobb benne:** valódi léptékű, kb. 9 700 km-es út 14 országon át: tényleges távolságok, országonkénti sebességhatár, 60 literes tank, forintban vezetett költségvetés és egy ötfős család hangulattal.

**Számok:** 22 szakasz · 14 ország · 50 hajtű a Vršič-hágón · 8 idősík · 103 commit · 37 nap fejlesztés

**Erősségek**
- Okos autopilóta: kátyú, baleset, előzés, féktávolság
- Törésteszt és 11 eszközös roncsoló műhely röntgennel
- Időgép: 88 km/h 5 másodpercig, a krétakortól 2126-ig
- Helyi nyelvű táblák, benzinkút-márkák, országonkénti házstílus

**Haladó játékosoknak**
- A Vršič-hágó 50 hajtűje csúszással a legnehezebb szakasz
- Korszakonként 3 időüzemanyag kell a továbbugráshoz
- 19 kiinduló város közül lehet választani
- A mentés a korszakban is megmarad

**Kódolóknak**
- Logikai 480×270 vászon, a lejtő 8 px-es csíkokban rajzolva forgatás helyett
- Betűatlasz színenként (legfeljebb 40): telefonon nincs vászon-túlcsordulás
- `sprite()` / `layerTiles()` képtár a rajzhívások csökkentésére
- Androidon háttérfrissítés, a `version.json` méretellenőrzésével

---

## Gyerekjáték
*Forrás: https://github.com/strattila90-hue/GYEREKJATEK · Játék: https://strattila90-hue.github.io/GYEREKJATEK/*

![Gyerekjáték Brekike](https://raw.githubusercontent.com/strattila90-hue/GYEREKJATEK/main/docs/bemutato/2-brekike.jpg)

**A legjobb benne:** nincs időzítő és nincs „vesztettél”: a Brekike-béka a valódi életciklus szerint nő, és nem tud elpusztulni. A szülői beállítások 3 másodperces nyomva tartás mögött vannak.

**Számok:** 26 játék a listában · 31 étel Brekikénél · 300 pálya az Ugri Békában · 7 szoba · 148 commit · 17 nap fejlesztés

*A README fejléce 21 játékot említ, a táblázata 26 sort sorol fel; itt a táblázat száma szerepel.*

**Erősségek**
- Szintetizált, valósághű hangok WebAudióval, hangfájlok nélkül
- Korosztály-beállítás: „Kicsiknek” és nagyobbaknak külön nehézség
- Napi játékidő-korlát (15/20/30 perc)
- Offline, reklám és fiók nélkül

**Haladó játékosoknak**
- Brekike: a gondozott napokkal pete → ebihal → béka
- Lepke (este szentjánosbogár) elkapva érme, naponta legfeljebb 8
- Tükörtó, Hernyókert, Cicajelmez: logikai feladványok
- Magból erdő: pixel art természetjáték angolul is

**Kódolóknak**
- Minden játék saját mappában, saját `index.html`-lel
- Közös modulok: `kit.js`, `allat.js`, `gyerekzar.js`, `matrica.js`
- Kétnyelvű manifest (`manifest-en.webmanifest`)
- 13 tesztfájl

---

## M3 Metro Simulator
*Forrás: https://github.com/strattila90-hue/M3Metro · Játék: https://m3metro.vercel.app*

![M3 Metro Deák Ferenc tér](https://raw.githubusercontent.com/strattila90-hue/M3Metro/main/docs/screenshot-1.png)

**A legjobb benne:** valódi vezetési modell: karfokozatok, EVM sebességfelügyelet, kerékcsúszás és vészfékes blokkolás; a pontos megállásért és a menetrend tartásáért pont jár.

**Számok:** 4 metróvonal · 53 állomás a maratonon · 9 felszíni útvonal · 3 második világháborús forgatókönyv · 35 commit · 54 nap fejlesztés

**Erősségek**
- Procedurális járműrajz: forgóváz, kapcsoló, forgó kerék, képfájl nélkül
- Valós napszak és évszak: hajnal, este, éjszaka, hó
- Szintetizált dízel- és vontatási hang, légfék, bemondó
- Járműnézegető és kihívás-megosztás kóddal

**Haladó játékosoknak**
- A nehezebb szerelvény lassabban gyorsul és fékez: a kocsiszám számít
- Vészfékezésnél blokkolhat a kerék: korán, fokozatosan fékezz
- A korai indulás pontlevonással jár
- Három nehézségi szint

**Kódolóknak**
- Egyetlen ~2 800 soros `index.html`, külső függőség nélkül
- `speechSynthesis` bemondó, `AudioContext` hangszintézis
- Billentyűk: ↑/↓ vagy 0–4 kar, Szóköz ajtó, H kürt, R irányváltás
- Böngészős füstteszt (`tests/smoke.js`, Playwright): mind a 18 útvonal felépül, egy metrómenet elindul, nincs NaN és JS-hiba asztalon és telefonon; a GitHub Actions minden feltöltésnél futtatja

---

## Közös technika

| Játék | Felépítés | Grafika | Hang | Tesztek | Frissítés |
|---|---|---|---|---|---|
| HOLLOW | 1 nagy index.html + Python atlaszépítő | Kézzel rajzolt HD atlasz, pixeles tartalék | Web Audio szintetizátor | 3 (füstteszt, expedíció) | Önfrissítő APK, ETag-ellenőrzés |
| DrillUp | Rétegzett: core/, data/, js/ (178 JS-fájl) | Canvas + SVG ikonok | Procedurális hang és rezgés | 19 (Node, böngésző nélkül) | Service worker verziózás, Android-héj |
| Családi Vakáció | 18 JS-modul, lusta betöltés | Képtár-csempék, betűatlasz | Motor, rádió, felolvasás (TTS) | 10 (Playwright) | version.json méretellenőrzés, háttérletöltés |
| Gyerekjáték | Mappánként önálló játék + közös modulok | Vektoros, kerek rajzok | WebAudio hangszerek | 13 | PWA + APK |
| M3 Metro | 1 index.html | Teljesen procedurális | Szintézis + speechSynthesis | 1 füstteszt (Playwright, CI) | Service worker + APK frissítésjelzés |

*Források: a repók README-jei, fejlesztői leírásai, kódja és git-adatai, valamint a GitHub API. A képek a repók saját `docs/` képernyőképei. Minősítő pontszámot szándékosan nem tartalmaz: minden szám mért, vagy a játék leírásából való.*
