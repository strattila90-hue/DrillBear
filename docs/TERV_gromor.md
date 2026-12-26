# Terv: Gro'Mor, a kerek zárótörténet és a pontos gép

Állapot: **jóváhagyásra vár, kód még nincs.** Alap: v7.79. A tulajdonos 6 képe és 6 mp-es videója minta: hasonló készül, nem ugyanaz.

## 1. Mi van most
- **Nyitófilm** (89,4 mp): a mélyben csak egy szem nyílik ki, a lény nem látszik. A Föld-metszeten tekeredő sárkány (`render/film/wyrm.js`) nem ugyanaz a lény.
- **Zárófilm** (20,4 mp): a könyvből indul, a középpont elérésekor. Áttörés, ünneplés nincs benne.
- **Oklevél**: a túloldali áttörés után 2,6 mp-cel nyílik (`ui/screens/cert.js`), film nélkül.
- **Csarnok** (`render/hangar.js`): sok egyforma, egy irányba álló gép, összemosódó tömeg.
- **A gép eltér**: a játékban két merev rész van csuklóval, oldalanként két külön lánctalppal. A filmekben (`yd`, `bp`, `p5c`, `fa`, `fb` kép) egytagú a test, és egyetlen hosszú lánctalp van alatta.

## 2. A gép pontos mintája (minden jelenetben ez)
Forrás: a játék saját térbeli modellje (`js/jturn.js`, amelyből a Depó gépe is sül), méretek `data/gfxmach.js`.
- hátsó test: kazán, nagy és kis kémények, periszkóp, kerek ajtó, sárga abroncsok
- csukló: réz harmonika, négy hidraulikus munkahenger, sárga-fekete sáv, középen a forgócsap
- első test: hűtőrács, fúrófej csavart hornyokkal
- **osztott lánctalp**: oldalanként hátsó és első egység, köztük rés a csukló alatt; saját hajtókerék, futógörgők, rugók, lábak
- fúrás közben a futómű behúzva; a felszínen kiengedve

Új eszköz: `tools/film_mach.js` a modellből süti a nézeteket: oldalnézet, háromnegyedes nézet jobbra és balra, felülnézet, és hat készültségi fok (alváz és lánctalpak → hátsó váz → hátsó test → csukló → első test → fúrófejjel kész).
Cserélendő jelenetek: tervrajz, építés, leleplezés, hajnal, indulás, zuhanás, a zárófilm gépe, az átfordulás (`FLIP`) ellenőrzése.

## 3. Gro'Mor
- Obszidiánfekete, kőpikkelyes óriáskígyó; a pikkelyek közt izzó repedések, borostyánsárga, függőleges pupillájú szem, szabálytalan fogak, tüskés tarkó.
- Eltérés a mintától: saját koponyaforma, törött bal tarkótüske, a repedések fénye a szívveréssel együtt lüktet.
- Hossza 12 742 km: ez a Föld **átmérője** (az adatlap kerületet ír, az 40 075 km). A belső mag kerülete 2π · 1221,5 km ≈ 7675 km, tehát kb. 1,66-szor éri körbe. A Föld-metszeten pontosan ennyi tekervény látszik.
- A folyékony külső magban S-hullám nem terjed, ezért a metszeten őt a P-hullám rajzolja ki.
- Rajz: `render/film/gromor.js` (test gerincgörbe mentén, fej oldalról és szemből, állkapocs), számok `data/gromor.js`, mozgás `core/film/serpent.js` (tiszta függvény, tesztelhető). A filmben felirat továbbra sincs.

## 4. Nyitófilm: 89,4 → 99 mp
A `dive` után két új jelenet, a mostani szem és a rajzolt vég sorrendje marad, mert egymásra épülnek.

| Jelenet | Ütés | Mi történik |
|---|---|---|
| `earth` (átrajzolva) | 6 | a metszeten Gro'Mor tekeredik a belső mag köré |
| `dive` | 8 | zuhanás, a végén a gép üregbe ér |
| **`rise`** (új) | 8 | parányi gép a barlang alján; a háttér hegygerince megmozdul, és nyakká, fejjé emelkedik |
| **`maw`** (új) | 8 | szemből: a gép mögött nyílik az állkapocs, izzó láva ömlik, a láng elönti a képet, sötét |
| `eye` (pikkelyei Gro'Moréi) | 8 | a sötétben kinyílik a szem |
| `last` | 13 | a kéz rajza, elégés, mint most |

## 5. Zárófilm: 20,4 → 45,6 mp
| Rész | Jelenet | Ütés | Mi történik |
|---|---|---|---|
| Eleje | `core` | 8 | vaskristály-hó hull a belső magra; a gép súlytalanul megáll |
| | `wake` | 9 | a szem ránéz, a pupillában az ember tükörképe |
| | `chase` (új) | 8 | Gro'Mor letekeredik a magról, a gép orral felfelé indul, a láva a nyomában |
| Közepe | `climb` (új) | 6 | emelkedés a rétegeken át, fordított sorrendben |
| | `meadow` (új) | 4 | a túloldali rét: zászlófüzérek, színpad, tömeg; megremeg a föld, mindenki elhallgat |
| Vége | `burst` (új) | 8 | a talaj felpúposodik, a gép ferdén feltör, kövek, gőz, izzó fúrófej |
| | `cheer` (új) | 6 | ünneplő tömeg, konfetti, tűzijáték, operatőrök |
| | `award` (új) | 10 | nyílik az ajtó, a kezelők a színpadra mennek; oklevél, érem |
| | `page` | 8 | a könyv utolsó lapja elkészül |
| | `shut` | 9 | a lámpa kialszik, a repedésben Gro'Mor szíve dobban |

- **Középpont elérésekor** (a könyvből, mint most): csak az Eleje, 15 mp, elsötétüléssel. A folytatást nem árulja el.
- **Túloldali áttöréskor**: a teljes film egyszer magától, kihagyható; utána nyílik a névre szóló oklevél.
- Újranézés a könyvből: mindig annyi, amennyit a játékos már elért. Aki már áttört, annál nem indul el magától.
- Tömeg: kb. 24 alapfigura (munkás, család, idős, operatőr) ruhaszín-változatokkal, három sorban, eltérő ütemű mozgással. Valós személy és ország jelképe nem szerepel.

## 6. Csarnok a „Mi történt?” ablakban
- Téglafal, acéloszlopok, tetőablakok, két sárga híddaru, redőnykapuk, polcok, sárga padlójelölés, ládák, szerszámok.
- 9–10 jól kivehető gép a mostani tömeg helyett, hat készültségi fokban, jobbra és balra fordulva, osztott lánctalppal.
- Munkások feladattal: hegesztés, tervrajz, létra, állvány; a daru gerendát emel.
- Állókép kis mozgással: hegesztőszikra, lámpafény, daruhorog. „Kevesebb mozgás” mellett áll. Nyitáskor készül, záráskor felszabadul.
- Álló telefonon a felső harmad látszik: a kompozíció erre készül, fekvőn kiegészül.

## 7. Műszaki keret
- **Új fájlok:** `data/gromor.js`, `core/film/serpent.js`, `render/film/gromor.js`, `act_rise.js`, `act_far.js`, `act_award.js`, `tools/film_mach.js`, képek `assets/story/fin/` és `assets/hangar/`.
- **Módosul:** `data/film.js`, `audio/filmnotes.js`, `js/intro.js`, `render/film/wyrm.js`, `act_quake.js`, `act_idea.js`, `act_go.js`, `act_eye.js`, `act_fin.js`, `render/hangar.js`, `ui/screens/book.js`, `ui/screens/cert.js`, `index.html`, `sw.js`.
- **Méret:** a filmképek most 925 KB, a teszt határa 1 MB. A zárófilm képei külön csomagba kerülnek (cél: 600 KB alatt), és csak a zárófilm előtt töltődnek be.
- **Mentés:** egy új, elhagyható jelző (látta-e a teljes zárófilmet). Régi mentés változatlanul betöltődik.
- **Fő ciklus:** a filmek és a csarnok alatt a játék áll, a fúrás sebességét nem érinti; rajzolás közben nincs új objektum.
- **Hiba esetén:** ha egy kép nem töltődik be, a film kimarad, és az oklevél ugyanúgy megnyílik.
- **Tesztek:** a kígyó görbéje (normál, 0, NaN), tekervényszám, ütemterv és kotta, filmhossz-határok (60–90 → 60–105, illetve 12–30 → 12–50 mp), rész- és teljes film indítása, régi mentés, a csarnok gépszáma, képméretek.

## 8. Lépések, mindegyik végén jóváhagyás
1. **Állóképek**: a pontos gép nézetei, Gro'Mor oldalról és szemből, a csarnok, az ünneplés. Itt dől el a kinézet, a játékba még semmi nem kerül.
2. **v7.80** – pontos gép a filmekben és az új csarnok.
3. **v7.81** – Gro'Mor és a nyitófilm.
4. **v7.82** – a zárófilm eleje, közepe, vége és az oklevél.

Minden lépésről videó készül a tulajdonosnak; kiadás csak zöld tesztekkel.

## 9. Eldöntendő
1. **A gép színe a filmekben:** a játék sötét acél + réz gépe (javaslat), vagy a mostani filmek és a minták teljesen réz színe, a pontos felépítéssel.
2. **A teljes zárófilm magától induljon-e áttöréskor:** igen, egyszer (javaslat). Ez kivétel a v7.16-os döntés alól, hogy játék közben nincs kisfilm.
3. **Gro'Mor adatlapja a könyvben:** most csak a filmekben szerepel (javaslat); a könyvbe külön lapként, 12 nyelven később kerülhet.
