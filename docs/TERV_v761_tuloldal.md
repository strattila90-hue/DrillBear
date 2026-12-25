# Terv: a Föld közepe, a túloldal és az Egyetemes Oklevél

Állapot: TERV, kód nélkül. Tulajdonosi jóváhagyásra vár. A határidő lejárta a középpont, ezután kötbér nincs.

## 1. Mit él át a játékos
1. **Közeledés (utolsó 100 km):** az izzás fehér, a műszer mutatja, hogy fogy a súly. A középpontban nincs „lefelé”.
2. **Átfordulás (kb. 12 mp, szöveg nélkül, bármikor kihagyható):** a gép lebeg, a por és a kövek körülötte szállnak, a gép lassan átfordul, és az orra felfelé néz. A kép a géppel fordul, végig a gép marad középen.
3. **Felfelé fúrás:** ugyanazok a rétegek jönnek fordított sorrendben: mag, köpeny, kéreg. A mélységmérő a túloldali felszínig hátralévő utat számolja vissza.
4. **Áttörés:** a gép a meglévő oldalkarokkal kitolja magát a túloldali felszínre.
5. **Oklevél:** a gép megáll, a lemez bekúszik, végigfut rajta a fény, a játékos beírja a nevét.
6. **Szabad játék:** a két oldal között tovább lehet játszani.

## 2. A túloldal
- Depó, bázis, LIFT és a megvehető épületek, vulkán nélkül. A táj ugyanazokból a rajzokból készül, tükrözve, más napszakkal (nálunk nappal = ott éjszaka) és ellentétes évszakkal.
- A gép szintjei, a pénz és a gyűjtemény közös. A depó készlete, a járatok és a LIFT oldalanként külön.

| Funkció | Hogyan működik a túloldalon |
|---|---|
| HAZA | Mindig az aktuális oldal bázisára visz. Az átfordulás után, a túloldali áttörésig az innenső bázisra (rövid elsötétülés, mint most). |
| LIFT az innenső oldalon | A középpontig bővíthető (3185 szakasz), onnan a felfelé fúrt akna mentén tovább, így minden út ott folytatódik, ahol abbamaradt. |
| LIFT a túloldalon | Az áttörés után ingyen elkészül az első szakasza, utána ugyanúgy bővül. |
| Vonat, eladás | Mindkét depóból indul vonat, azonos árakkal. |
| Átjárás a két oldal között | A LIFT tábláján egy „Túloldal” megálló, ha az akna végig kész. |
| Kötbér | A középpont elérésével megszűnik (már most is így van). |

## 3. Mennyi idő a felfelé út
A középpontig 288 játékóra volt mérve. Ugyanilyen tempóval a felfelé út további kb. 110–140 óra lenne (becslés a mért, legmagasabb szintű szakaszból: 1300 km-től a középpontig 140 óra).

- **A) Gyorsított felfelé út (javasolt):** a kifúrt kőzet a gép mögött magától lefelé hullik, nem kell kihordani, a gép ötszörös tempóval halad: kb. 25 óra. A raktár csak ritka leletet gyűjt, ezért nem kell folyton hazamenni.
- **B) Teljes hosszúságú út:** minden pontosan úgy működik, mint lefelé, további 110–140 óra.

## 4. Az Egyetemes Oklevél
- Szálcsiszolt arany lemez, kopott rézkeret szegecsekkel és fogaskerekekkel, vésett betűk, domború Föld-metszet az izzó átfúrt úttal, dombornyomott pecsét.
- A fény lassan végigfut a lemezen; telefon döntésére is mozdul, ha a rendszer engedi. „Kevesebb mozgás” beállításnál áll.
- **Adatok:** beírt név, 12 742 km, ritka leletek száma, projektnap, dátum. Mindet a játék tölti ki a mentésből.
- **Mentés és megosztás** képként (a telefon saját megosztó ablakával). A név csak a telefonon marad.
- Később a Tudás fülön bármikor megnézhető. Mind a 10 nyelven, a név 24 karakterig, hosszú névnél kisebb betűvel.

## 5. Műszaki váz
- **Egy kapcsoló, két világ:** `S.sd` (0: innenső, 1: túloldal). A `S.depth` mindkét oldalon az adott oldal felszínétől mért mélység, ezért a rétegek, a hő, a nyomás és a fizika képletei változatlanok. A középpontban `sd` vált, a mélység folytonos (6371 km).
- **Oldalanként tárolt adat** (`S.wo`): járatok, hazaút, depókészlet, LIFT, épületek. Régi mentésben hiányzik: innenső oldal, minden a régi.
- **Új fájlok:** `data/farside.js` (idők, tempó, küszöbök), `core/game/farside.js` (átváltás, hátralévő út; tiszta, Node alatt tesztelhető), `js/farside.js` (váltás, HAZA, LIFT, depó bekötése), `render/coreflip.js` (átfordulás), `data/cert.js`, `render/cert.js` (a lemez egyszer sül, utána csak a fény mozog), `ui/screens/cert.js` és `.css`.
- **Érintett fájlok:** `index.html` (középpont, listák, verzió), `js/volcano.js` (túloldalon kikapcsol), `js/lift.js`, `js/winch.js`, `js/depot.js`, `js/tunnels.js`, `js/caves.js` és az érc-magok (oldalanként más véletlen), `sw.js`, 10 nyelvi fájl.
- **Súly a középpont körül:** a magban g(r) ≈ g · r / r_mag lineárisan nullára csökken; ez csak az átfordulás jelenetét és a zuhanást érinti az utolsó 100 km-en.

## 6. Szélső esetek
- Mentés és visszatöltés átfordulás közben: a jelenet végállapotából folytatódik.
- Kifogyó üzemanyag vagy 100%-ban kopott fej a középponton túl: a meglévő végső tartalék (porszemcse-generátor, ingyen élezés) és a HAZA ott is működik.
- Szabadesés a felfelé fúrt aknában: legfeljebb a középpontig, ott a gép megáll (a súly nulla).
- Aki már elérte a középpontot (`S.won`), a következő belépéskor onnan folytathatja.
- Sandboxban is bejárható, oklevél ott nem jár.

## 7. Lépések (mindegyik külön kiadás, csak zöld teszttel)
1. Átváltás és felfelé fúrás fizikája, tesztekkel.
2. Az átfordulás jelenete és a túloldali felszín.
3. Depó, HAZA, LIFT a túloldalon.
4. Az oklevél, névbeírás, megosztás.
