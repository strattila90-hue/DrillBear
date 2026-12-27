# Terv: Gro'Mor, a kerek zárótörténet és a pontos gép

Állapot: **az 1. lépés (állóképek) kinézetét a tulajdonos a saját javított képeivel véglegesítette (lásd 3/b); a v7.80 jóváhagyva, a v7.81 elkészült. A találkozás (6/b) még jóváhagyásra vár.** Alap: v7.79. A tulajdonos 6 képe és 6 mp-es videója minta: hasonló készül, nem ugyanaz.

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
- **Arányok (a tulajdonos adatai):** hossz 10 000 km; testvastagság kb. 400 km (1 : 25); fejmagasság csukott szájjal 350–500 km, tátott szájjal 500–700 km; fejszélesség 450–600 km; szem 70–100 km (a képeken 85 km).
- A belső mag kerülete 2π · 1221,5 km ≈ 7675 km, tehát kb. 1,3-szor éri körbe. A Föld-metszeten pontosan ennyi tekervény látszik. A 2260 km vastag külső magban elfér.
- **Méret a géphez:** a szeme kb. 6000-szer nagyobb a 14 m-es gépnél. A filmben ezért a gép a kamerához közel, az előtérben van, Gro'Mor több száz kilométerrel mögötte.
- A folyékony külső magban S-hullám nem terjed, ezért a metszeten őt a P-hullám rajzolja ki.
- Rajz: `render/film/gromor.js` (test gerincgörbe mentén, fej oldalról és szemből, állkapocs), számok `data/gromor.js`, mozgás `core/film/serpent.js` (tiszta függvény, tesztelhető). A filmben felirat továbbra sincs.

## 3/b. Végleges kinézet (a tulajdonos javított képei)
- **Egyetlen fej mindenhol** (tulajdonosi döntés): a lávatavas festmény szarvas feje. A korábbi lapos, szarvatlan fej kimarad; a torok jelenete, a Föld-metszet, a zárófilm és a találkozás is ezt használja.
- **Gro'Mornak nincs foga.** A szája nyitva egy örvénylő magmatölcsér: sárga közép, narancs és vörös körkörös sávok, a szájzugban feszülő bőr. A szem borostyánsárga, függőleges pupillával; a fejtető élén kis tüskék.
- **A felemelkedés (`rise`) új képe:** barlang lávatóval. A gép hátulról, háromnegyedes nézetben áll a sziklaperemen, reflektora a lényt éri, mellette apró emberek. Gro'Mor a lávából emelkedik ki, háttal szarvak, hasán széles lemezek, a tekervényei a tóból bukkannak fel.
- **A mag körül:** a feje elöl, szája nyitva, a farka elvékonyodva a szája elé ér.
- **Színek:** sötétebb, melegebb, kevés telített szín; finom vízszintes képsorok, erős peremsötétítés.
- **Csarnok:** rácsos, sötét acél híddaruk (nem sárgák), melegsárga ablakok, elöl félhomályban alkatrészek és egy szétszerelt keret.
- **Átadás:** a kezelőkön barna bányászsisak lámpával; mindhárom kezelő és az idős szerelő is érmet kap; a középső ember felemeli a karját.
- **Egységes assetek:** minden jelenetben ugyanaz a gép és ugyanaz a színvilág (mintakép: a csarnok); a kezelők sisakja barna, lámpás, a szerelőké és a Depó munkásaié fehér.
- **Feltörés:** naplementés, barnás rét, meleg fényű tűzijáték.

## 4. Nyitófilm: 89,4 → 106 mp
A `dive` után két új jelenet, a mostani szem és a rajzolt vég sorrendje marad, mert egymásra épülnek.

| Jelenet | Ütés | Mi történik |
|---|---|---|
| `earth` (átrajzolva) | 6 | a metszeten Gro'Mor tekeredik a belső mag köré |
| `dive` | 8 | zuhanás, a végén a gép üregbe ér |
| **`rise`** (új) | 8 | parányi gép a barlang alján; a háttér hegygerince megmozdul, és nyakká, fejjé emelkedik |
| **`maw`** (új) | 8 | szemből: a gép mögött nyílik az állkapocs, izzó láva ömlik, a láng elönti a képet, sötét |
| `eye` (pikkelyei Gro'Moréi) | 8 | a sötétben kinyílik a szem |
| `last` | 13 | a kéz rajza, elégés, mint most |

## 5. Zárófilm: 20,4 → 48 mp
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

## 6/b. Találkozás fúrás közben, 5150 km-en (a terv jóváhagyva)
A pontos, frissített számok: `TERV_talalkozas.md`; eltérésnél az az irányadó.

Alapötlet: Gro'Mor nem lát, hanem a rezgést érzi. Nem ellenség, akit le kell győzni, hanem akadály, amely mellett **csendben** kell elmenni. A számok kiinduló értékek, a `data/gromor.js`-be kerülnek, és játékpróbán pontosodnak.

| Szakasz | Mi történik |
|---|---|
| 5140 km-től | egyre erősebb, lassú szívdobbanás; a kőzet repedései vele együtt izzanak fel |
| 5150 km | a járatot pikkelyfal zárja el, a gép megáll előtte; a háttérben kinyílik az óriásszem |
| figyel (6 s) | a szem nyitva; a zajos gép (fordulat, fúrási terhelés) tölti a „figyelem” jelzőt |
| mozdul (4 s) | a szem csukva, a test csúszik; ilyenkor szabad fúrni |
| három csendes kör után | a tekervény elhúzódik, a gép továbbmehet |

- **Teendő:** figyeléskor megállni vagy visszavenni a fordulatot és a terhelést. Aki csak megáll, az is biztosan átjut, kb. 30 s alatt.
- **Ha a jelző megtelik:** farokcsapás. A pajzs sérül (kb. 15%), a vágóél melegszik, a gép kb. 200 m-t visszacsúszik, és a kör újraindul. A találkozás a gépet **nem pusztíthatja el**: 10% alá nem viszi a szerkezetet.
- **Jutalom:** első átjutáskor egy pikkely (relikvia) és bejegyzés a felfedezési naplóban.
- **Később:** a további átjutásnál egyetlen kör. A túloldalra felfelé menet ugyanitt, a másik oldal 5150 km-énél is ez a rövid változat jön.
- **HAZA és LIFT:** mindig működik, a találkozás megszakad, és legközelebb elölről indul.
- **Háttér, offline idő:** a gép kár és jutalom nélkül átjut; a találkozás ilyenkor nem számít megtörténtnek, a következő átmenetnél jön.
- **„Kevesebb mozgás”:** nincs rázkódás és lüktetés, a szakaszokat a szem és a jelző mutatja.
- **Felépítés:** képletek `core/game/gromor.js` (tiszta, tesztelhető), számok `data/gromor.js`, működés `js/gromor.js`, rajz `render/gromor.js` (előre sütött kép), jelző `ui/screens/gromor.css`, hang `audio/gromor.js`. Szöveg mind a 12 nyelven. Mentés: egy új, elhagyható mező.
- **Tesztek:** csendes átjutás, zajos gép, teljes állás, 0 fordulat, NaN, offline ugrás, túloldal, HAZA közben, régi mentés.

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
2. **v7.80** – pontos gép a filmekben és az új csarnok. *(Kész; az átfordulás, `FLIP`, eleve a játék gépét rajzolja. A szem előtti és a zárófilmbeli apró gép a v7.81–82 új jeleneteivel cserélődik.)*
3. **v7.81** – Gro'Mor és a nyitófilm. *(Elkészült.)*
4. **v7.82** – a nyitófilm átrendezése. *(Kész, jóváhagyva.)*
5. **v7.83–84** – a zárófilm eleje, közepe, vége és az oklevél. *(Elkészült, jóváhagyva.)*
6. **v7.85** – az átvezetők (`TERV_atvezetok.md`). *(Elkészült, jóváhagyva.)*
7. **v7.86** – a találkozás 5150 km-en: `TERV_talalkozas.md`.

Minden lépésről videó készül a tulajdonosnak; kiadás csak zöld tesztekkel.

## 9. Döntések
1. **A gép színe a filmekben:** a játék sötét acél + réz gépe (jóváhagyva).
2. **A teljes zárófilm** a túloldali áttöréskor egyszer magától indul, kihagyható (jóváhagyva). Ez kivétel a v7.16-os döntés alól, hogy játék közben nincs kisfilm.
3. **Gro'Mor adatlapja a könyvben:** később (jóváhagyva).
4. **Gro'Mor játék közben is megjelenik 5150 km-en** (tulajdonosi kérés); a módja a 6/b pont, jóváhagyva.
