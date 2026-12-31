# Terv: hova húzódnak be a páncélhüvelyek, és mi mozgatja őket

Állapot: **megépült a v8.55-ben** a 3D-nézetben és a játékban (a 4. lépés, a filmek, a főmenü, a tervlapok és a Műhely képei külön döntésre vár). Kép: `docs/huvely-terv.jpg` (a valódi 3D-modellre rajzolva).

## Miért nem jó a mai mozgás
- Nyitáskor a hüvelyek a két gyűrűnél eltűnnek (`medve/js/jacket.js` `clip`, a játékban a `JKT` vágása), nincs helyük.
- Mért méretek a 3D-modellen (gép-méter, x előre): a géptest bordái R 2,27 m-ig érnek, a hüvely belseje 2,10 m, a fúrófej 2,24 m. Egész hüvely sem a gép köré, sem alá nem fér; a képen ma az árnyaló (`tuck`) húzza be a bordákat.
- A hátsó gyűrű (−10,2) a kinyíló kazán (−12,5 … −10) helyén áll. A kinyitott futómű alul −12,2 … −6,7 és −5 … −1,8 között foglal.

## Javaslat
Három álló tok, bennük egymásba tolódó, íves szeletek. Csak a tető mozog (az ablakok fölött, 94°); oldalt az ablakok, alul a zárt aknaajtók vannak.

| hüvely | tok helye | irány | szelet | lépés | út |
|---|---|---|---|---|---|
| far | −14,45 … −13,5 | előre | 4 × 0,905 m | 0,825 m | 3,30 m |
| középső | −6,68 … −5,75 | hátra | 4 × 0,97 m | 0,89 m | 3,56 m |
| orr | −4,35 … −3,60 | előre | 3 × 0,72 m | 0,67 m | 2,01 m |

- A far- és a középső hüvely a −10,2-nél ér össze; a zárógyűrű a farhüvely első szeletén utazik, ékek reteszelik.
- A csukló lamellás gallérja mindig a helyén marad.
- Vezetés: oldalanként egy C-sín az ablakok fölött, görgőkkel. Hajtás: végtelen lánc a sínben, tokonként egy hidromotor, közös tengely a két lánchoz. A lánc az első szeletet viszi, a többit a perem húzza.
- Szeletek sugara 2,10-től, 18 mm-enként (12 mm lemez + 6 mm hézag), a csomag 72 mm.

## Számítás (SI)
- Tömeg: n · hossz · 1,64 rad · 2,13 m · 0,012 m · 7850 kg/m³ = 1192, 1277, 711 kg.
- Sima indulás és megállás T = 2,4 s alatt (a tervbeli 3 s helyett, hogy a zárás ne tartsa fel az indulást): v_max = 1,5·s/T, a_max = 6·s/T². F = m·(a + g·(sin 20° + 0,05)) = 8,7; 9,6; 4,2 kN. Háromszoros tartalékkal (sár) a legnagyobb 29 kN. P = F·v_max, tartalék nélkül legfeljebb 21 kW.

## Ami a gép kinézetén változik
1. A far szűkülő kúpja helyett hengeres tok.
2. A gallér a felszínen is látszik, takarja a kormányhengerek egy részét.
3. A tető bordái 2,27 m-ről 2,08 m-re süllyednek; a tetőn a hátsó szellőző és a kapaszkodók lehajtanak.
4. A mozgás iránya: a farhüvely előre jön (ma hátra), a középső hátra megy (ma előre).

## Lépések jóváhagyás után
1. Számok és képletek: `data/machskin.js` `JKT`, `core/gfx/jacket.js` `JKTC`, tesztek (0, 1, közte, hibás bemenet; hézag nélküli takarás; tömeg, erő).
2. 3D-modell: `medve/js/jacket.js` és a hozzá tartozó szövegek 12 nyelven.
3. A játék rajza: `render/jacket.js`, ugyanazokból a számokból, képkockánként legfeljebb a mai költséggel; a nyílásokat, fékpofát, fúvókákat használó részek ellenőrzése.
4. A gép képeit használó helyek (filmek, főmenü, tervlapok, Műhely) külön döntés.

Szélső esetek: menet közbeni irányváltás; mélyben betöltött mentés (azonnal zárva); nyitott aknaajtó (nem indul); a zárás a felállítás ideje alatt lezajlik.
