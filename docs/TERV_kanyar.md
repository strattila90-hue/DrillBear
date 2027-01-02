# TERV – folyamatos kanyarodás

Állapot: **javaslat, a tulajdonos jóváhagyására vár.** A játék kódja nem változott, verzióemelés nem történt. A kipróbált prototípus foltként itt van: `docs/kanyar_proto.patch` (a v8.78-ra illik). Mérés: `node tools/perf/turn.js`.

Kiindulás: egy tesztelő szerint „a kanyarodás még nem az igazi”.

## 1. Miért rossz érzés most

1. **Megáll és elindul.** A gép a kanyarban vagy teljes sebességgel megy, vagy áll, amíg a dörzspajzs helyet mar a törzsnek. A 4. szintű gép egy 36 m-es kanyarban 96-szor áll meg, a kanyar idejének 26%-ában áll. A marás teljesítménye alapján ez fölösleges: puha kőzetben lassítania sem kellene.
2. **A kanyar elején áll a legtovább.** Gombnyomás után a pajzs előbb teljesen kinyílik, csak utána indul az ív. A kezdő gépnél ez 3,7 mp álló helyzet.
3. **Lüktet a sebessége.** A pálya belül apró lépcsőkből áll, a rajz a legközelebbi pontra vetít. Ettől a rajzolt orr sebessége lépésről lépésre ugrál (a 4. szinten kb. 1,4 és 4,3 m/s között).
4. **A kezdő gépnek túl nagy az első ív.** Az első nyomás mindig 36 m-es ívet ad. 0,78 m/s-os gépnél ez kb. 72 mp, és az első 7–9 mp-ben semmi nem látszik belőle.
5. **Külön hiba: nem reagál a nyíl.** Ha a gép kanyar közben megáll (például megtelt a raktár), ugyanarra a nyílra koppintva nem indul el, csak az ív szűkül csendben 36-ról 18-ra, majd 9 m-re. Valódi böngészőben, valódi koppintással előáll. Oka: a `JOY.again` álló gépnél is elfogadja a nyomást kanyarszűkítésnek.

A gép szöge nem hibás: egyenletesen fordul, ezt a javaslat nem érinti.

## 2. A javaslat

**A) Nem áll meg, hanem annyira lassul, amennyire a marás és az ív kívánja.** A pajzs már az ív előtt nyílni kezd, és menet közben mar előre. A sebesség szorzója (SI):

`u = min(1, CUT_K·k / h, ω_max·R / v)`

- `k`: a kőzet marhatósága (a mostani `LKP.k`), `h`: a kimart sáv vastagsága (m), `R`: az ív sugara (m), `v`: a gép valódi sebessége (m/s)
- `ω_max` = 0,6 rad/s (34°/s): ennél gyorsabban a nagy gép sem fordul, hogy szemmel követhető legyen
- a lassulás és a gyorsulás fokozatos (8 és 3 1/s)
- ha egy lépés mégis kőzetbe érne, a gép megvárja a marást, mint eddig: a törzs soha nem megy át a kőzeten

**B) Egyenletes rajz.** A rajzolt orr a ténylegesen megtett út szerint halad a sima íven, nem a legközelebbi pontra vetítve. A lépcsőpárok hossza szerinti szorzó váltja a mostani állandó 1,27-et.

**C) A nyíl elindítja az álló gépet.** Álló gépnél a nyomás indítás, nem ívszűkítés.

**D) Külön döntés – az első ív a gép sebességéhez igazodjon.** Lassú gép (2 m/s alatt) 9 m-rel, közepes (8 m/s alatt) 18 m-rel, gyors 36 m-rel kezdjen; az újranyomás továbbra is szűkít. A kezdő gép első kanyara így kb. 72 mp helyett 17 mp. A 36 – 18 – 9 m-es fokozat tulajdonosi döntés volt (v7.95), ezért ez nincs benne a prototípusban.

Sávváltásnál (SÁV gomb, S alakú ív) és csukló nélküli régi gépnél minden marad a régiben.

## 3. Mérés: most és a prototípussal

671 m mélyen, lefelé haladásból jobbra; a kezdő gép 120 m-en. Az „áll” a kanyar idejének az a része, amikor a gép egy helyben van.

| Gép | Ív | A kanyar ideje | Áll | Megállások | A rajzolt sebesség szórása | Az első 3° fordulásig |
|---|---|---|---|---|---|---|
| kezdő, 0,78 m/s | 9 m | 21,4 → **17,0 mp** | 17 → **0%** | 2 → **0** | 55 → **13%** | 7,5 → **4,0 mp** |
| 2. szint, 0,98 m/s | 9 m | 20,9 → **15,8 mp** | 20 → **0%** | 5 → **0** | 57 → **14%** | 9,0 → **5,3 mp** |
| 4. szint, 4,4 m/s | 36 m | 23,9 → **13,5 mp** | 26 → **0%** | 96 → **0** | 46 → **15%** | 4,3 → **2,0 mp** |
| 4. szint | 18 m | 12,9 → **7,1 mp** | 30 → **0%** | 64 → **0** | 49 → **20%** | 3,3 → **1,7 mp** |
| 4. szint | 9 m | 8,1 → **3,9 mp** | 40 → **0%** | 41 → **0** | 62 → **28%** | 3,0 → **1,4 mp** |
| 6. szint, 14 m/s | 36 m | 12,9 → **4,6 mp** | 34 → **0%** | 108 → **0** | 41 → **26%** | 1,9 → **1,0 mp** |
| 9. szint, 39 m/s | 36 m | 12,4 → **3,1 mp** | 31 → **0%** | 105 → **0** | 52 → **28%** | 1,6 → **0,8 mp** |

- Gyors gépnél a megmaradt szórás nagy része a szándékos lassítás az ívhez, nem rángatás (9. szint, 9 m-es ív: 57%).
- A törzs egyik képkockában sem ér kőzetbe, a kimart rés mérete nem változott.
- Mind a nyolc irány (le, fel, balra, jobbra minden derékszögű kanyara) végigér, félbeszakadás nélkül.
- Böngészőben, telefonméretben, négyszer lassított processzorral a kép számítási ideje kanyarban 13,6 → 13,7 ms, ebből a fordulóé 2,2 → 2,4 ms: gyakorlatilag azonos.

## 4. Mentés

A mentés formátuma nem változik: a kanyar terve (`S.apl`) és a kimart rések (`S.lk`) mezői ugyanazok. Próba: v8.69-ben és v8.73-ban, kanyar közben kivitt állás a mostani játékba hiánytalanul betöltődik (mélység, hely, pénz, szintek, rakomány, járatok, üzemanyag); a v8.78-ból kivitt állás a prototípusba is.

## 5. Érintett fájlok

`data/blade.js` (új számok: `FLOW…`), `core/physics/blade.js` (`LKP.flow`), `js/blade.js`, `core/physics/viewpath.js` és `js/lkview.js` (egyenletes rajz), `js/joy.js` (C pont), D esetén `data/drive.js` és `core/game/drive.js`. Új fájl, kép, látható szöveg nincs, ezért a 12 nyelv nem érintett. Képkockánként új objektum nem jön létre.

## 6. Tesztek a bekötéskor

Új `tests/`-fájl: egyik szinten sem áll meg a gép a kanyarban; nulla sebesség, a legkeményebb kőzet és a legnagyobb sebesség; a törzs nem ér kőzetbe; álló gép a nyílra elindul; félbehagyott kanyar mentése és betöltése. Ezután a teljes tesztsor.

A prototípuson a meglévő kanyar-tesztek: v714, v719, v720, v726, v740, v753, v795 és az odafúrás zöld. Egy szövegminta-teszt (`v753b`) a pályaépítő függvényben nem enged belső függvényt; ezt a bekötéskor belső függvény nélkül kell megírni.

## 7. Ami csak telefonon dönthető el

1. Jó-e a fordulás tempója, vagy a 34°/s túl gyors, illetve lassú.
2. Természetes-e a gép lassulása a szűk, 9 m-es ívben, nagy gépnél.
3. Érthető-e a kezdő gépnél, hogy a nyíl megnyomása után fordulni készül.
4. Marad-e a 60 kép másodpercenként kanyarban, meleg telefonon is.
