# Terv: lopakodás Gro'Mor mellett, 5150 km-en (v7.87)

> **Új irány (tulajdonosi ötlet), ez az irányadó:** nincs külön üreg, a gép **fúrás közben** lopakodik. A kép lézerszkennerre vált, azon mozog Gro'Mor, őt kell kerülgetni. Kevés rajz kell: a fej a meglévő pontrajz (`GROMOR.HEAD`), a test pontfelhő.
> - A szkenner forgó sugara 1,5 s-onként frissíti a pontokat, közben ő tovább mozog.
> - Irányítás a mostani műszerfallal: BALRA / JOBBRA, valamint TELJES / CSENDES / ÁLLJ. Hallótávolság 185 / 60 / 0 m; ha hallja a gépet, a hang felé fordul. Álló gépet kikerül, így a magára hagyott gép biztonságban van.
> - Szonda koppintásra (3 db): kb. 4,4 s-ig elcsalja. A testéhez érve omlás, vissza az utolsó biztos pontra (250 m-enként).
> - Az út 750 m. Próbaszámítás (60 menet): végig teljes erővel 0 átjutás; végig csendesen, kerülés nélkül átlag 2,5 omlás, 87 s; ügyesen kerülgetve 0 omlás, 83 s.
> - **2. próba (tulajdonosi kérés):** a szkenner a felderítő térkép stílusát kapja (színes, pontozott szintvonalak, mélységskála, meleg fény a gépnél). A gép vonalrajza a valódi részeiből: osztott lánctalp, csukló munkahengerekkel, rácsos hátsó tag, forgó fúrófej. Gro'Mor valódi arányú: 10 000 km hosszú, 400 km vastag, a feje kb. 600 km (a játék festett fejéből pontozva); a teste pontosan a feje útját követi. A két lépték eltér (a gép jele nagyítva), ezt a kép kiírja; a megtett út méterben valódi.
> - 2. próba számai (24 menet): út 1000 m; hallótávolság 185 / 62 / 0; álló gép 0 omlás; csendesen, kerülés nélkül átlag 3,3 omlás, 80 s; végig teljes erővel 10,3 omlás, 116 s. Ezek váltják a fenti első próba számait.
> - **3. próba (tulajdonosi kérés):** a gép egészen apró, kb. 20 képpont hosszú (egyszerűsített rajz: két tag, csukló, lánctalpak, forgó fej), az ütközési mérete is ehhez igazodik.
> - **4. próba (tulajdonosi kérés), ez az érvényes:** Gro'Mor a képen kétszer nagyobb (1 egység = 3,125 km, a hossza marad 10 000 km). **Cél: a lehullott pikkelyének 10 darabja;** a tizediknél összeáll, és Gro'Mor továbbenged (nincs rögzített táv). Egyszerre egy darab látszik, mindig lejjebb; ha elhagyják, lejjebb jön helyette másik. Omlás után a darabok megmaradnak, a gép az utolsó felvett darab helyéről folytatja. A pikkely relikvia a Dicsőségfalon.
> - 4. próba számai (24 menet): hallótávolság 260 / 62 / 0; óvatosan 0,8 omlás, 110 s; csendesen, kerülés nélkül 1,9 omlás, 91 s; végig teljes erővel 4,0 omlás, 61 s; álló gép 0 omlás.
> - A lenti 2–4. és 6. pont (üreg, fénykúp, sziklák, 9 pálya, kar) ezzel elavult; az 5. pont szabályai és a promóvideó átdolgozása maradnak. A részletes fájllista a próbaváltozat jóváhagyása után készül.

Állapot: **a tulajdonos a 4. próbát jóváhagyta; v7.87-ben beépült.** Fájlok: `data/stealth.js`, `data/gmhead.js`, `core/game/stealth.js`, `render/scanner.js`, `ui/screens/scanner.js` + `.css`, `js/gromor.js`, `audio/gromor.js`, `ui/screens/gromor.js`, `tools/gromor_scale.py`, tesztek `tests/v787.js`. Eltérés a próbától: omláskor a gép 8%-ot sérül (50% alá nem megy); a megtett út valódi méter; a későbbi találkozás és a túloldali rövid (3 darab); két omlás után negyedével kisebb a hallótávolság; HAZA és szünet a fejlécből, a darabok megmaradnak; 45 mp tétlenség után szünet. A tulajdonos az A változatot választotta (fénykúp, fedezék, zaj, elterelés). A találkozás menetében a `TERV_talalkozas.md` 2–5. pontját váltja le; a jutalom (6. pont) és a szabályok (7. pont) maradnak, ahol itt nincs más. Látványkép: `terv_lopakodas.jpg`.

## 1. Mi volt a baj
A „Csendes fúrás” egyetlen megnyomása után 17 s várakozás a legjobb játék. Nincs döntés, nincs ügyesség.

## 2. A játékos szemével
1. 5148 km-től szívdobbanás (marad). 5150 km-en a gép üregbe ér, a kép kinyílik **teljes képernyőre**, lent a szem.
2. **Három szakasz**, egyenként kb. 65 m. A cél mindig a következő fedezék lent. A szakasz végén a szem lehunyódik, és lejjebb nyílik ki újra.
3. **Irányítás:** hüvelykujjas kar. Kis kitérés: lassú és csendes; teljes kitérés: gyors és hangos. Gépen: nyilak / WASD, Shift = csendes. Két gomb: **Szonda** (3 db), **Lámpa**.
4. **A tekintet** fénykúpja ide-oda pásztáz. A szikla és a test tényleg árnyékot vet: mögötte nem lát.
5. **Hang:** a gép körül szaggatott kör mutatja, meddig hallatszik. Ha a szem hallja, a hang helye felé fordul.
6. **Szonda:** koppintásra a kijelölt helyre repül és koppan; a szem 3 s-ig oda néz.
7. **Ha meglát:** a pupilla összeszűkül, az éberség gyorsan telik; fedezékbe húzódva kb. 1 s alatt még megúszható.
8. **Ha betelt:** Gro'Mor megmozdul, omlik a járat (nem támad). A gép a szakasz elejére kerül, 8% sérüléssel, 50% alá soha.

| Szakasz | Új elem |
|---|---|
| 1. | lassú pásztázás, sok szikla: a kúp és a fedezék megtanulása |
| 2. | Gro'Mor teste a fedezék, és időnként arrébb csúszik: takar, majd utat nyit |
| 3. | gyorsabb tekintet, kevés szikla: itt kell a szonda vagy a lámpa lekapcsolása |

## 3. Számok (`data/gromor.js` `LOP`, SI; a próba után hangolva)
| | |
|---|---|
| az üreg szélessége; a látott magasság | 36 m; kb. 64 m |
| a gép ütközőköre; sebesség csendesen / teljesen | 2,2 m sugár; 3 / 8 m/s |
| hallótávolság | r = 28 m · (v / 8 m/s)²: csendesen 3,9 m, teljesen 28 m |
| a kúp félszöge; hossza | 15°; 45 m, lekapcsolt lámpánál 25 m |
| pásztázás szögsebessége (1. / 2. / 3. szakasz) | 14 / 18 / 24 °/s, ±50° |
| odafordulás hangra | 70 °/s, ott marad 2 s, szondára 3 s |

## 4. Képletek (`core/game/stealth.js`, tiszta, allokáció nélkül, fix 1/60 s lépés)
- **Látja:** |szög a kúp tengelyétől| ≤ 15°, távolság d ≤ R, és a szem–gép szakasz nem metsz fedezéket (kör, illetve vastag törtvonal).
- **Éberség (A, 0–1):** látja: `dA/dt = 1/(0,9 s) · (1 − 0,6 · d/R)`; csak hallja: `+1/6 s`, legfeljebb 0,5-ig; egyébként `−1/4 s`.
- **Omlás:** A = 1. **Átjutás:** a gép a szakasz végvonala alá ér.
- **Mozgás:** gyorsulás 12 m/s², a falon és fedezéken csúszva, átfúródás nélkül.
- **Pályák:** kézzel megrajzolt, 9 szakasz (szakaszonként 3 változat) véletlenszerűen, tükrözve is. Kereső teszt bizonyítja, hogy mind teljesíthető szonda és lámpakapcsolás nélkül is.

## 5. Szabályok
- **Későbbi átkelés és a túloldal:** egyetlen szakasz, kb. 20–25 s.
- **Két omlás után ugyanott:** a pásztázás 25%-kal lassabb, 3 szonda újra jár. Senki nem akadhat el.
- **Magára hagyott gép:** a kezdő fedezékben biztonságban van; a találkozás vár. Távollétben, nagy lépésekkel átfutva továbbra is továbbengedi.
- **HAZA:** végig elérhető. **Szünet, Vissza gomb:** megáll, folytatható.
- **Mélység:** az üregben megtett út valódi mélység, a mentés csak szakaszhatáron ír (`S.gr.a` marad, új mező nem kell).
- **„Kevesebb mozgás”:** nincs rázkódás, lüktetés. A veszélyt szín, szó („Pásztáz” / „Hangot hall” / „Meglátott!”) és hang is jelzi.
- **Megmarad:** egy fej, sosem látszik egészben, békés; a pupillában nincs alak; kristály, 6. és 7. átvezető.

## 6. Fájlok
| Fájl | Feladat |
|---|---|
| `data/gromor.js`, új `data/lair.js` | számok; a 9 pályaszakasz |
| új `core/game/stealth.js` | látás, hallás, éberség, ütközés, mozgás |
| `core/game/gromor.js` | a zaj / figyelem / átjutás képletei kikerülnek; sérülés, közelség, kristály marad |
| `js/gromor.js`, új `js/lair.js` | indulás, omlás, jutalom; a szakaszok menete, irányítás |
| új `render/lair.js`, `render/lairbody.js` | üreg, fénykúp és árnyék; a test pikkelyes, előre sütött rajza |
| `ui/screens/gromor.js`, `.css` | felső jelző, kar, két gomb |
| `audio/gromor.js` | a tekintet zúgása, koppanás, „meglátott” hang |
| `js/wob.js` | a Csendes fúrás kivezetése |
| `index.html`, `sw.js`, `lang/*.js` | listák, verzió; 10 új szöveg 12 nyelven |
| `tests/v787.js` | látás fedezékkel és nélküle, 0 és NaN bemenet, éberség ideje, omlás, magára hagyott gép, régi mentés, minden pálya teljesíthető |

**Teljesítmény:** az üreg és a test szakaszonként egyszer sül ki; képkockánként a kúp, a gép és kb. 20 árnyékpont készül, foglalás nélkül. A fúrás világa közben nem rajzolódik.

## 7. Sorrend
1. **Kipróbálható próbaváltozat** (külön oldal, a játéktól független, egy szakasz): ezen dől el, jó-e a játék érzése.
2. Számítás, tesztek, 9 pálya.
3. Bekötés, végleges kép, hang, nyelvek, teljes átnézés, teszt APK.
4. **Promóvideó:** a Gro'Mor-jelenet (30–38. mp) helyére az új lopakodás kerül: kúp elől fedezékbe, szonda, „Meglátott!”, átjutás. Felirat: „Lopakodj el Gro'Mor mellett!”. Zene és hossz marad, magyarul és angolul.
5. `main` csak külön engedéllyel.
