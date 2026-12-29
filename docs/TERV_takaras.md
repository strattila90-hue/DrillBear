# Terv: páncél fúrás közben, gáztartály a testben, feliratok, Depó-ajtó és kamera

Állapot: **jóváhagyva, elkészült (v8.20).** v8.22 (tulajdonosi kérés: a teljesen zárt páncél eltakarta a gépet): a hüvelyen három keretes, szegecselt nyílás van (`data/machskin.js` `JKT.WIN`), rajtuk át a gép látszik; kilógni továbbra sem lóg ki semmi. Rajzterv: `docs/takaras-terv.jpg` (a képek próbaváltozattal, a valódi játékból készültek).
A tulajdonos kérései (v8.19 után):

1. fúrás közben csak a páncél látsszon, semmi ne lógjon ki a nagy nyomásban és hőben;
2. a gépre került nyomásszabályozó tartály furcsán néz ki, legyen jobban eldolgozva;
3. a felszínen a szövegek takarásban vannak, „külön életet élnek” a géptől;
4. a Depóban a tartálynak legyen lengő hátsó ajtaja, amely megdőléskor kicsapódik; a kamera kövesse a folyamatot, és telefonon több látsszon a képből.

## 1. Páncélhüvely

- **Most:** a zárt burkolat (`js/bitgfx.js` `BG.shell`) csak a gép hátsó felét fedi (−12,55 … −5,35 m), és utána még rárajzolódik a motor, a gáztartály, az
  oxigénpalack, a generátor, a két fékkar, a munkahengerek, a fogaskerekes ajtó.
- **Új:** három egymásra csúszó hüvely (far, közép, orr), a csuklónál lamellás gallér, a test teljes hosszában (−14,45 … −1,62 m). A csuklós kanyarban a
  két fél a saját tengelyén áll, a gallér lamellái legyezőszerűen töltik ki a rést (a szög a `JSK` / `LKV.pose()` szöge).
- Zárás: a `MX.cl` 0–0,5 között minden kilógó rész behúzódik, 0,4–1 között a hüvelyek összecsúsznak. Zárt állapotban (`MX.sh() = 1`) a hüvely alatti rajzok
  (motor, tartály, palack, generátor, karok, hengerek, lánctalp) nem készülnek el: kevesebb rajz, gyorsabb képkocka.
- Kivétel, mert működik: fékezéskor és karokkal kapaszkodva a két fékpofa a hüvely zárható résein nyúlik ki; a fej és a fényszórók fénye marad.
- Állva is zárt marad a föld alatt (`MX.want()` most is ezt adja 5 m alatt); a bázison nyílik ki.
- A 10 szint képe: `tools/machskin.py` új `z` része (a mostani szintanyagokkal) → `assets/skin/z<szint>.webp`, `sw.js` `SKIN_PRE`.
- Fájlok: `data/machskin.js`, `render/machskin.js`, új `render/jacket.js`, `js/bitgfx.js`, `js/o2tank.js`, `js/statgen.js`, `js/brakearms.js`, `js/blade.js`,
  `render/gastank.js`, `render/undercarriage.js`. A fizika nem változik.

## 2. Gáztartály a testben

- Süllyesztett, szegecselt fülke a gép oldalán, benne a tartály a felső perem árnyékában, két bilincs, rézcső a fedélzeti szelephez; a gőz ott fúj ki.
- A fülke fémje a megvett páncélszint színét kapja (`MSK.grade()`). Koppintás, töltés, színek változatlanok.
- Fájlok: `data/gastank.js` (`AT`, a gőz helye), `render/gastank.js`. A Depó és a Műhely gépképe magától követi.

## 3. Feliratok a felszínen

- A táblák rajza a `world.front` legvégére kerül, a daru, a felállító és a LIFT után: semmi nem takarja őket.
- A kép szélén a tábla beljebb csúszik, amíg az épületből legalább a fele látszik; a LIFT táblája a képernyő teteje alá ereszkedik.
- Két tábla nem fedheti egymást: a távolabbi elhalványul. A tábla mindig a gép kéménye fölött marad.
- A falra festett műhelynév, amelyet a gép eltakart, megszűnt; helyén réz fogaskerék-címer áll. A rakodódaru „DEPÓ” felirata 13,6 m magasan marad: azt a gép nem takarja el.
- Fájlok: `render/bldsign.js`, `js/surface.js`, `data/scicenter.js` (`SIGNDATA`), tiszta elrendezés `core/gfx/signlay.js` (tesztelhető).

## 4. Depó

- **Ajtó:** felső csuklójú lemez a tartály hátulján. Mozgása fizikai inga a billenő tartályhoz képest: θ'' = −(3g / 2h)·sin θ − c·θ' + a kiömlő kő nyomása;
  h az ajtó magassága (m). A zár 20°-os dőlésnél old, ekkor kicsapódik; visszaengedve becsapódik (hang, por, rövid lengés).
- A kő nem a felső élen, hanem alul, a nyíláson át ömlik ki, rövid csúszdán a garatba; sebessége v = √(2·g·s·(sin α − μ·cos α)).
- **Kamera:** telefonon 21,5 m helyett 27 m széles alapkép (a garat rögtön látszik). Munka közben közelít, és végigköveti az anyagot:
  kiemelés → billentés → szalag → siló → vagon, a végén visszaáll. Hosszú ürítésnél (6 mp után) kihúz: a tartály, a szalag és a siló együtt látszik. Ujjal elhúzva vagy nagyítva a mostani módon a játékosé az irányítás.
  Laptopon az egész telep eleve látszik, ott csak finom közelítés van. „Kevesebb mozgás” mellett a kamera nem közelít.
- Fájlok: `core/physics/flap.js` (új), `core/game/depotzoom.js`, `data/depot2.js`, `render/depot2/lift.js`, `render/depot2/scene.js`, `render/depot2/zoom.js`,
  `audio/depot2.js`. Készlet, ár, mentés nem változik.

## Tesztek

Új `tests/takaras.js`: zárt hüvelynél egyetlen kilógó rész sem rajzolódik (10 szint × függőleges, vízszintes, kanyar); a fékpofa fékezéskor látszik;
a táblák elrendezése (szél, LIFT, átfedés, 12 nyelv); az ajtó ingája (0 dt, óriási dt, nyugalom, legnagyobb szögsebesség); a kamera útja; nincs foglalás a képkockában.

Mentésmező nincs. Új látható szöveg nincs. Sorrend: 1 → 2 → 3 → 4, a végén teljes tesztfutás.
