# Depó 5 – pontos ürítés, egységes gépek

Tulajdonosi kérés: a tartály a gép testén át jön ki; az ürítőgyűrűben az anyag kiszóródása legyen pontosabb; a szalag és a siló csatlakozásánál rajzolási hibák vannak; a felület nem egységes.

## Mi a hiba most (képen ellenőrizve)
1. **Tartály:** a `D2L.box` a rekeszből az emelőig vágás nélkül, a géptest elé rajzolja, ezért 1,3 m-en át a páncélon csúszik. A gép hátfalán nincs nyílás, a letört él sima szürke folt.
2. **Anyag:** a halom a tartállyal együtt forog, 80 foknál az oldalán áll; a kő a gyűrű közepéhez kötött pontból esik, nem a tartály pereméről.
3. **Szalag és siló:** a szalag vége a siló teteje fölött a levegőben áll, a kő a dob előtt eltűnik, és csak az ablakban jelenik meg újra, csomókban.
4. **Garat:** a két törőhenger a garat külső falára van rajzolva, a szalag alja alatta lebeg.
5. **Állvány:** a hátsó görgők teteje egyenesen le van vágva (a kép kerete 5,8 m-nél véget ér).
6. **Egységesség:** a siló, a szalag és a gyűrű öt fokozatú, a garat, az emelő és a törő mindig ugyanaz a kék acél. A szalag képe 60, a gyűrűé 110 képpont/m, ezért közelről elmosódott.

## Megoldás
1. **Hátsó ajtó.** A tartály a gép belsejében gurul hátra, ott csak a rekesz nyílásán át látszik, és a hátfal keretes nyílásán lép ki. A vágás vonala a hátfal síkja a ferde nézetben: a közeli élen függőleges, a tetőn a mélység irányában (0,3; −0,268) dől. Az üres ugyanígy megy vissza. Az ajtó kinyílik, utána csukódik; a hátfal és a letört él festett lemezképet kap.
2. **Rézsűszög.** A maradék anyag a tartály keresztmetszetének (2,75 × 1,75 m) az a része, amely az alsó peremen átmenő, a vízszintessel 35 fokot bezáró vonal alatt van: `p(a) = 1 − A(a)/A(0)`. A felszín a világhoz képest áll, nem forog a tartállyal. A kő az alsó peremről indul, a perem sebességével, onnan szabadesés: `x = x0 + v·t`, `y = y0 + v·t + g·t²/2`; a sugár vastagsága a pillanatnyi kiömlés arányában. 35 fok alatt semmi, 125 foknál üres, ezért az ürítés ideje nem változik.
3. **Átadás a silóba.** Zárt átadófej burkolja a szalag végét, surrantója a siló tetejének gallérjába illeszkedik. A kő a dobig látszik, a fejben eltűnik, a siló ablakában egyenletes, szabadon eső sugárként jön elő, a szalag szállításával arányosan.
4. **Törőház.** A hengerek a garat alján, nyitott ablakú házban forognak, alatta a kő a szalag aljára esik.
5. **Állvány:** a kép kerete 6,6 m-ig ér.
6. **Egy anyag, öt fokozat.** A garat, a törő, az emelő és az átadófej is a szalag fokozatát követi, ugyanabból az anyagból, fényből, szegecsből és koszból, 80–90 képpont/m élességgel. A tartály színe a páncélszintet követi, mint eddig.

## Fájlok
- új: `core/game/depotpour.js` (a maradék anyag metszete, a perem, a sugár; tiszta SI), `render/depot2/pour.js` (rajza), `tests/depot5.js`;
- módosul: `render/depot2/lift.js`, `rig.js`, `rigob.js`, `core/game/depotswap.js` (`poured`), `data/depot3.js`, `data/depot2.js`, `index.html`, `sw.js`;
- képek: `tools/depot2/oblique.py`, `tippler.py`, `oblique_pack.py` → `assets/depot2/t0..t4.webp`, `swap.webp`, `mback.webp`. A Blender a munkakörnyezetben elérhető.

## Szélső esetek
Üres vagy hibás szög, 0 és 128 fok fölötti dőlés; teli siló (a garatban álló kő); elengedett gomb félig kijött tartálynál; tartalék gépkép videokártya nélkül; „kevesebb mozgás”.

## Teljesítmény
Képkockánként nincs új foglalás, a kövek száma nem nő. A lapok legfeljebb ~30 KB-tal nagyobbak fokozatonként; egyszerre továbbra is csak a kellő fokozat töltődik be. Előtte-utána mérés, 3–3 futás.

## Nem változik
Árak, idők, készlet, mentés, gombok, kamera, a 14 lemezes kör.

## Lépések
1. számítás és teszt; 2. képek; 3. bekötés; 4. ellenőrzés minden fokozatban, előtte-utána képekkel.

## Megvalósítva (v8.54)
Eltérések a tervtől: a sugár rajza a `render/depot2/lift.js` `pour` függvényében maradt, külön fájl nem kellett; a siló külön lapon (`t0..t4`), minden más a `w0..w4` lapon van; a hátfal új képe helyett a hátsó ajtó kerete kapott képet, a letört élt a meglévő lemezkép borítja; a galambok az átadófejre és a korlátra kerültek; a kő a mozgó perem sebességének 70%-át viszi magával, így a garatba esik.
Rajzolási műveletek egy képkockán, előtte / utána: alaphelyzet 255 / 256, ömlés 564 / 516, kigördülés 319 / 328. A képkocka ideje szoftveres rajzolással, 3–3 futásból: a különbség a futások szórásán belül van.

Tulajdonosi kiegészítés: a szerkezetek lába és a tető rajza egységes. A tető előrébb ér, a garat és a szalag lábai a közös ferde nézetben állnak, a szalag alsó vége lábat kapott, minden talp alatt sütött árnyék van, a tető képe 56 helyett 72 képpont/m.
