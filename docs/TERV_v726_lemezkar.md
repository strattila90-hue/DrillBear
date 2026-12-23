# v7.26 terv – multifunkciós lemezkar (vedersor-lánccal maró, toló és fékező oldallemez)

Állapot: **jóváhagyva (2026-12-21), a négy kérdésre „igen”, az 11. pont feltételeivel.** Sorrend: előbb a zuhanáskori 30 fps-es tartalék javítása (v7.25.2 F1, külön jelentés), utána a lemezkar 2. lépése (tiszta fizika és tesztek). Merge és élesítés csak sikeres telefonos próba és tulajdonos kifejezett jóváhagyása után.
Alap: tulajdonos jóváhagyott látványterve (2026-12-21) – a gép mindkét oldalán, a test teljes hosszában futó lemezkar, a külső élén vedersor-lánccal.
Kiváltja: a v7.24 C oldalmaró lapátot (kis marótárcsa és támasztótalp, előre kiszámolt kimart sáv).

---

## 0. Mit jelent a „két oldal” a játék 2D nézetében

A játék függőleges metszetben mutatja a gépet (x vízszintes, mélység lefelé). A fordulás ebben a síkban történik, ezért a gép két **oldala** ebben a síkban:
- a **talpoldal** (a lánctalpak felőli hosszanti él),
- a **tetőoldal** (a kazán, az árboc felőli hosszanti él).

Forduláskor a kanyar irányától függ, melyik a belső (maró) és melyik a külső (toló) lemez. Lefelé haladva jobbra fordulva például a talpoldal kerül belülre, balra fordulva a tetőoldal.
A látványterv felülnézete (bal alsó kép) 3D-s szemléltetés. A játékban a két lemez a gép két hosszanti élén jelenik meg, mint a fő képen és a jobb alsó képen. → **1. kérdés a kapuőrnek.**

---

## 1. Geometria (mérve, a meglévő húrmodellel)

A számításhoz a meglévő `core/physics/paddle.js` húrmodelljét használtam, nem becslést:
- az orr és a farok is a fúrt pályán van, a test merev, egyenes;
- L = 14,5 m, a test félszélessége 2,15 m, a furat félszélessége 2,2 m;
- a pálya valódi körív, egyenes nekifutással és kifutással;
- a lépés legfeljebb 0,25 m orr-előrehaladás vagy 2° elfordulás, a kettő közül a kisebb.

| Forduló | Ívhossz | Legnagyobb benyomulás a belső falba (kimarandó mélység) | A belső lemez szükséges kinyúlása lépésenként (+5 cm szabad tér) | A külső falig mért legnagyobb rés (toló kinyúlás) | Kimart sarló területe | Lépésszám (nekifutással, kifutással) |
|---|---|---|---|---|---|---|
| R9 (fél-U, menet közben) | 14,14 m | **3,47 m** (az ív kezdete után ~15 m-rel) | **0,22 m** | **0,68 m** | ~42 m² | 123 |
| R4,5 (szűk, állóhelyből) | 7,07 m | **4,44 m** | **0,27 m** (itt a 2°-os határ köt: ~0,16 m orr-lépés) | **0,05 m** | ~46 m² | 97 |
| U-forduló (2 × R9 negyedív) | 28,27 m | **3,62 m** | **0,22 m** | **0,78 m** | ~71 m² | 180 |

**Következtetések:**
- A **sarló 3,5–4,4 m mély**. A lemez ennyire nem nyúlhat ki, és nem is kell. A belső lemez a test oldalához képest csak **0,22–0,27 m-rel** jár előrébb. A mélység lépésről lépésre gyűlik össze: a gép oldalra „bemarja magát”, ahogy a vedersor-lánc egy kis szelettel a test előtt halad.
- **Kinyúlási határok (javaslat):**
  - belső lemez: **0,6 m**, ami 2× tartalék, így gyorsabban is lehet marni;
  - külső lemez: **1,0 m**, ami az U-forduló 0,78 m-ét fedi.
- Egyenes fúrásban mindkét lemez a test körvonalán belül van: a külső felülete a 2,15 m-es félszélességen, ez 5 cm-rel a 2,2 m-es furaton belül van.

**A lemezkar szerkezete** (adat a `data/blade.js`-ben):
- **lemez:** 12,0 m hosszú (a hátsó rekesztől a pajzs mögéig), 0,35 m vastag;
- **vedersor-lánc:** a külső élen fut végtelenítve, 0,4 m-es osztással, 0,8 m-enként kanál fogakkal, a két végén görgővel;
- **hidraulika:** oldalanként 5 hidraulikus henger, mindegyik a futómű vázának egy csomópontjához csatlakozik (FRAME/LEG_X), a lemezt párhuzamos csuklós rúd tartja;
- **törmelék:** a lemez csatornáján a daráló és a csiga felé halad (a meglévő GRM daráló és csiga, `js/grindmech.js`).

---

## 2. Működés forduláskor (állapotgép, `LK.ph`)

| Fázis | Mi történik | Vége |
|---|---|---|
| 0 Behúzva | egyenes fúrás: a lemezek a körvonalon belül, nincs lassítás | az ív terve elkészül (ARC.pl) |
| 1 Közelítés | a gép az ív előtt `APPR_M` (2 m) alatt `V_APPR` (0,6×) sebességre lassul; a lemezek `OPEN_S` (0,6 s) alatt kinyílnak | az első lépés, amelynél a szabad tér 5 cm alá menne (érintkezés) |
| 2 Fordulás | lépésenként: (a) a következő lépés pózának kiszámítása (≤0,25 m, ≤2°); (b) **szabad-tér ellenőrzés**: a következő póz test-körvonala ≥5 cm-rel a szabad téren belül van-e (járat ∪ kimart sarló); (c) ha **nem**, a gép **áll**, a belső lemez tolódik a fal felé (legfeljebb 0,6 m), a lánc mar; (d) ha **igen**, a gép a lépést megteszi | a farok kiér az ívből, plusz `TAIL_M` (1 m) |
| 3 Kifutás | nyomásleengedés (0,3 s) → a lánc lepörög (1,2 s) → behúzás (0,6 s) → a sebesség fokozatosan visszaáll (1,5 s) | behúzva, 1,0× sebesség |

**Belső lemez (maró):**
- **Előtolás:** a fal felé `v_f = A' / ℓ_érintkezés`. Itt `A'` a lánc 2D-s marási teljesítménye (m²/s), `ℓ_érintkezés` a lemez kőzettel érintkező hossza.
- **Marási sebesség:** `A' = A0[szint] · clamp(határ / σ_kőzet, MIN_K, 1)`. `σ` a réteg nyomószilárdsága (HR, MPa), a határ a lemezkar szintjének kőzethatára. A MIN_K = 0,15 alsó határ miatt kemény kőzetben is mar, csak lassan: **lassul, de nem áll meg végleg**.
- **Haladás:** a gép csak akkor lép tovább, ha a szabad tér már megvan. A sebességet tehát a kimart mennyiség és a keménység együtt adja.
- **Kalibrálás:** az `A0` táblát úgy hangolom, hogy a 0. szinten, puha kőzetben (5 MPa) egy R9-es forduló ideje az ugyanilyen hosszú egyenes fúrás ~1,6-szorosa legyen (a mostani 0,6-os kanyar-tényezőnek megfelelően).

**Külső lemez (toló):**
- A falig kinyúlik (R9: ≤0,68 m, U: ≤0,78 m), utána `p_ki` nyomással tol.
- Az erő 5 hengeren oszlik el: `F = p · π·d²/4 · 5`, ahol d = 0,12 m (PDLDATA.PISTON_D_M).
- A nyomás `NOM_P[szint]`-ig fut fel (12–40 MPa, a mostani szinttábla).
- A diagnosztika hengerenkénti erőt is mutat.

**Belső nyomás:** `p_be = NOM_P · clamp(σ / határ, 0,2, 1)`. Kemény kőzetben a lemez teljes nyomással nyomódik a falnak.

---

## 3. A kimart járat írása érintkezés alapján (`core/terrain/cutprof.js`, CUTP)

Új adatszerkezet: **sarló-profil fordulónként.** Nincs előre kiszámolt, érintkezés nélkül megjelenő járatrész.

**Felépítés:**
- Egy rekord adatai: az ív középpontja `(cx, cy)`, a sugár `R`, a kezdőszög és a forgásirány, valamint `NB = 64` szögtartomány-cella. A szögtartomány az ívnél szélesebb (−30° … 120°), mert a test farka a nekifutó egyenesen is benyomul.
- Cellánként egy érték: **`rb[k]` – a kimart határ sugara** (Float32Array). Alapértéke „nincs kimarva”.

**Szabad tér:**
- Szabad a pont, ha a meglévő járatban (S.tn kapszulák) van, **vagy** ha valamelyik rekord szögtartományában `rb(φ) ≤ r ≤ R`.
- Ez a középpont körüli polárkoordinátás próba olcsó: 1 atan2, 1 gyök, 1 tömbolvasás.

**Írás:**
- Minden fordulási lépésben a belső lemez vágóéle egy szakasz.
- Cellánként a középpontból induló sugár metszi a vágóélt, ott `rb[k] = min(rb[k], r_metszés)`.
- **Csak ott tűnik el kőzet, ahol a lánc ténylegesen végigment:** a vágóél aktuális helyén, a lánc szélességével (0,3 m).

**Teszt-invariánsok:**
- a kimart terület minden pontja ≤0,3 m-re van a lánc valamelyik rögzített helyzetétől;
- a közelítés alatt nincs kimart cella.

**Összefésülés a járathálózattal:**
- `NET.free/hit/reach/floor/ahead` a CUTP rekordjait is nézi.
- A rekord befoglaló téglalapja a meglévő NET.idx rácsba kerül, így a lekérdezés csak a közeli rekordokat vizsgálja.

**Rajz (PixiJS):**
- Rekordonként egy előre lefoglalt SimpleMesh-sáv: 2·(NB+1) csúcs, a rb-határtól a belső falig.
- A csúcsok helye Float32Array-ben frissül, csak ha a profil változott: forduláskor legfeljebb 10 Hz-cel, utána soha.
- A járat textúrája ugyanaz, mint a járatoké (SCN.tun).

**Régi mentések:**
- A v7.24 C lapát kimart sávjai (S.tn 6. eleme = 1) változatlanul betöltődnek és rajzolódnak. Új ilyen sáv nem keletkezik.
- A régi `S.pdl` szint a lemezkar szintje lesz (ugyanaz a 6 szint, ár és kőzethatár; a név „Lemezkar” lesz).

---

## 4. Fordulás, zuhanási fékezés, behúzás – egy rendszerben

**Zuhanás – egy fékrendszer, nincs két egymással versengő:**
- A fékerő, a hő és a blokkolásgátló **marad a NET-ben** (tunnels.js: `NET.bk`, `AB`, `bkT`, fékasszisztens), változatlan számokkal.
- A lemezkar a fék **szerve**: a négy teleszkópos fékkar rajza helyett a két hosszú lemez nyomódik kifelé az akna falához. A kinyúlás a fal távolságáig tart, legfeljebb 1,0 m.
- A fékező élek a fék hőjétől (`NET.bkT`) izzanak, a súrlódási teljesítménytől (`NET.bkP`) szikráznak. A meglévő GLW-izzás és fékszikra marad, csak a lemezek élén jelenik meg.
- A rácsszárnyak (1. fokozat) maradnak. → **2. kérdés a kapuőrnek.**
- Barlangban, ha a fal 1,0 m-nél messzebb van, a lemez nem ér falat, nincs fékerő. A mostani szabály is ez („a barlang közepén a karok nem foghatnak falat”).

**Zuhanás forduló közben:** a marás azonnal leáll, a fázisgép 0-ba lép, a lemezek fékként kifelé nyomódnak. A kimart profil megmarad.

**Behúzás egyenesben:** a test és a lemez körvonala ≤2,2 m a tengelytől. Ez a v7.25.1 4. döntése, teszt is méri.

---

## 5. Mentés, megszakítás, meglévő járat, kemény kőzet

**Mentés kanyar közben:**
- Ma az ív terve (ARC.pl) nem mentődik: visszatöltés után a gép a lépcsős ív aktuális szakaszán egyenesen megy tovább.
- Új mentett mezők:
  - **`S.apl`:** az ív terve (lábak, index, maradék, cél, nekifutás, R, következő);
  - **`S.lka`:** a lemezkar fázisa, a kinyúlások és a nyomások;
  - **`S.lk`:** a sarló-profilok.
- Profil-tárolás: `[cx, cy, R, φ0, irány, „rb” cm-ben, base36-ban]`, fordulónként ~130–200 B. A mostani mentés 51 kB.
- Betöltéskor, ha a gép 1,2 m-nél messzebb van a terv pályájától (sérült vagy régi mentés), a terv elvetődik, a lemezek behúzódnak, és a régi viselkedés marad.
- Visszafelé kompatibilis: a hiányzó mezők üresek.

**Megszakítás:**
- **Megállás:** a gép áll, a lemezek kint maradnak, a nyomás tart.
- **Új irány vagy HAZA:** az ív terve megszűnik. A lemezek akkor húzódnak be, amikor a test a szabad térben elfér; visszafelé, a megtett úton ez mindig teljesül.
- **Zuhanás:** lásd a 4. pontot.

**Meglévő járat vagy kimart sarló:**
- A szabad-tér ellenőrzés a meglévőt szabadnak látja. Nincs új marás, a lánc üresen jár.
- Csak a közelítési lassítás marad.

**Kemény kőzet:**
- A lassulás a fenti képlet szerint, MIN_K = 0,15 alsó határral.
- Ha a kőzet a lemezkar határánál keményebb, a diagnosztika és egy egyszeri üzenet jelzi (HU/EN), de a gép nem áll le.

---

## 6. Fájlok

| Fájl | Szerep |
|---|---|
| `data/blade.js` (új, `LKDATA`) | lemez- és láncméret, kinyúlási határok, lépéshatárok, `A0`, szintek (a PDLDATA LV-ből), időzítések |
| `core/physics/blade.js` (új, `LKP`) | tiszta: lépésméret, szabad-tér ellenőrzés, belső előtolás, nyomások, erőeloszlás, sebességtényező |
| `core/terrain/cutprof.js` (új, `CUTP`) | sarló-profil rekordok: írás, szabad-tér próba, mentés-kódolás |
| `js/blade.js` (új, `LK`) | bekötés: állapotgép, ARC, NET, fék, mentés, Műhely-kártya, HU/EN |
| `render/bladegfx.js` (új) | PixiJS: két lemez, lánc, kanalak, 5+5 henger a vázig, szikra és izzás; a sarló-mesh |
| `core/physics/paddle.js` | marad: a húrgeometriát (`pose`, `at`, `tail`, `dseg`) a lemezkar is használja; a `need/cover` (előre kiszámolt sáv) kikerül |
| `js/paddle.js`, `data/paddle.js` | kiváltja a `js/blade.js` és a `data/blade.js`; a régi sávok rajza és az `S.pdl` olvasása marad |
| `js/brakearms.js` | a 4 teleszkóp rajza a lemezekre cserélődik (2. kérdés), a rácsszárnyak maradnak |
| `js/tunnels.js` | a `free/hit/reach/floor/ahead` a CUTP-t is nézi; a fékfizika változatlan |
| `js/arc.js` | az ív terve mentődik (`S.apl`); a lépés a lemezkar engedélyéig vár |
| `index.html` | `step()`: a lemezkar-engedély és a sebességtényező; mentés és betöltés |
| `js/diag.js` | új blokk (7. pont) |
| `js/i18n_en2.js` | új szövegek angolul |
| `index.html` és `sw.js` listák | az új fájlok a `core/physics/paddle.js` után, a sorrendben; VER és V emelése kiadáskor |

---

## 7. Diagnosztika (Menü → Diagnosztika, új „Lemezkar” blokk és naplósor)

Mért értékek (élőben és az utolsó fordulóra):
- ívsugár (m);
- legnagyobb benyomulás (m, tervezett és kimart);
- lemezkinyúlás befelé és kifelé (m);
- kimart mélység (m) és terület (m²);
- hidraulikus nyomás befelé és kifelé (MPa), hengerenkénti erő (kN);
- sebességtényező (0,15–1), várakozási idő marásra (s), lépésszám.

A naplóba (dlog) fordulónként egy összesítő sor kerül.

---

## 8. Teljesítmény

- **Fordulási lépés:** a következő póz körülbelül 24 mintapontja × szabad-tér próba (a közeli kapszulák a NET.idx rácsból, plusz 1–2 polárpróba), és a profil 64 cellájának sugár–szakasz metszése. Lépésenként néhány ezer művelet, ≪0,1 ms.
- **Foglalás:** a fő ciklusban nincs, minden puffer (Float32Array) előre lefoglalt.
  - A rekordkészlet induláskor 256 rekordnyi, betöltéskor bővülhet, ciklus közben soha.
  - A mesh-pufferek rekordonként egyszer készülnek.
- **Rajz:** a 2 lemez, a 2 lánc és a 10 henger egy-egy PixiJS konténer, előre elkészítve. A lánc mozgása textúra-eltolás (TilingSprite), mint a lánctalpnál. A sarló-mesh-ek a képernyőn kívül kimaradnak.
- **Motor:** csak PixiJS, Canvas2D tartalék-rajz nincs.
- **Szövegek:** minden új szöveg HU és EN.

---

## 9. Tesztek (Z139, `tests/v726.js`)

1. **Geometria** R9, R4,5, U esetén:
   - legnagyobb benyomulás 3,47 / 4,44 / 3,62 m (±5 cm);
   - a szükséges belső kinyúlás ≤0,6 m;
   - a külső rés ≤1,0 m.
2. **Mind a négy fordulási irány:**
   - lefelé haladva balra és jobbra;
   - vízszintesen haladva lefelé és felfelé (felfelé csak, ha van hely);
   - mindkét haladási irányban, tükrözve.
   - A test körvonala minden elfogadott pózban ≥5 cm-rel a szabad téren belül van.
3. **U-forduló:** két negyedív, folyamatos marás, a kimart profil két rekordban.
4. **Lépéshatár:** minden elfogadott lépés ≤0,25 m és ≤2°.
5. **Csak érintkezésre mar:**
   - a közelítés alatt nincs kimart cella;
   - minden kimart pont ≤0,3 m-re van a lánc egy rögzített helyzetétől;
   - lemezkar nélkül (kinyúlás 0) nincs kimart cella.
6. **Sebesség:**
   - keményebb kőzetben hosszabb forduló;
   - 10× határon is véges idő (nem áll meg);
   - puha kőzetben a fordulási idő a kalibrált sávban van.
7. **Kifutás:** a behúzás csak a farok + 1 m után indul; a fázisok sorrendje: nyomásleengedés → lepörgés → behúzás → sebesség-visszaállás.
8. **Behúzott állapot:** egyenes fúrásban kinyúlás 0, a rajz ≤2,2 m a tengelytől, nincs lassítás.
9. **Zuhanási fékezés:**
   - a lemezek kifelé nyomódnak;
   - a fékerő és a hő azonos a mostani NET-modellel (egy rendszer);
   - forduló közbeni zuhanásnál a marás leáll;
   - barlangban 1 m-nél messzebbi falnál nincs fék.
10. **Mentés kanyar közben:**
    - mentés → visszatöltés → a forduló ugyanott folytatódik (póz, profil, fázis);
    - sérült terv esetén biztonságos visszaesés;
    - régi mentés (v7.24 C sávok, `S.pdl`) betöltődik.
11. **Megszakítás:** megállás, HAZA, új irány.
12. **Meglévő járat:** nincs új marás, nincs lassítás a közelítésen túl.
13. **Zero-GC** a lépés-, képkocka- és rajzfüggvényekben.
14. **Szélsőértékek:** 0/NaN/∞ bemenetekre véges kimenet.
15. **HU/EN szövegek; bekötés** (index.html és sw.js sorrend).

---

## 10. Kérdések a kapuőrnek, ajánlással

1. **A két oldal 2D-ben:** a lemezek a talp- és a tetőoldalon (a gép két hosszanti élén) legyenek, mint a látványterv fő képén? *Ajánlás: igen. A tetőoldali lemez a kazán és az árboc mögött (alatta) fut, azokat nem takarja.*
2. **Fékezés:** a négy teleszkópos fékkar rajza helyett a két lemez fékezzen, a rácsszárnyak maradjanak? *Ajánlás: igen – egy fékrendszer, a fizika változatlan.*
3. **Verzió és ág:** v7.26, `drillup-v250`, külön ágon a v7.25.2 tetején. Így a v7.25.2 (Tesztüzem, sárga sáv, katalógus) a lemezkartól függetlenül beolvasztható. *Ajánlás: igen.* A v7.25.2-ben a kanyar 0,6-os lassítása a lemezkar megérkezéséig marad.
4. **Kalibrálás:** a 0. szinten, puha kőzetben egy R9-es forduló az egyenes fúrás ~1,6-szorosáig tartson? *Ajánlás: igen, a végső értéket a telefonos próba után hangoljuk.*
5. **Külön észrevétel, nem része ennek a tervnek:**
   - A beküldött diagnosztikában a zuhanás 33,5 fps, a mérés közbeni képkockán „30 fps-es tartalék aktív” látszik. Az Auto minőség zuhanás közben 30 fps-re váltott, ami ütközik a 120 fps-es zuhanás szabállyal.
   - *Ajánlás: külön, kis javító körben vizsgáljam meg a lemezkar előtt.*

---

## 11. A kapuőri feltételek (beépítve, 2026-12-21)

Döntések: 1–4. kérdés „igen”. A lemezek a talp- és tetőoldalon vannak. A két lemez fékez, a rácsszárnyak maradnak. A verzió v7.26 (`drillup-v250`), a v7.25.2 tetején. Puha kőzetben az R9-es forduló ~1,6× idejű, a végső hangolás a telefonos próba után.

**F1 – Szabad tér a lemez teljes körvonalára.**
- A lépés-engedély próbapontjai: a test körvonala (24 pont) **és** mindkét lemez külső körvonala a kinyúlással együtt (lemezenként 2 hosszanti él × 8 pont + a 4 sarok).
- Minden pont ≥ 5 cm-rel a szabad téren belül van.
- A belső lemez külső élét, ahol a lánc fut, a mart tér határa adja; a lemez végei a lánc görgőin túl sem lóghatnak kőzetbe.
- A külső lemez csak a falig nyúlik: a kinyúlását a falig mért rés korlátozza, ≥ 5 cm-es tartalékkal. A tolóerő ezen a tartalékon át, érintkezési nyomásként hat; a lemez nem hatol be a kőzetbe.
- Teszt: minden elfogadott pózban a 24 + 2×20 próbapont szabad.

**F2 – R4,5-ös indulás állóhelyből, nekifutás nélkül.**
- Ott nincs 2 m-es lassító közelítés: a gép áll, a lemezek **helyben** nyílnak ki (`OPEN_S`). A 2. fázis az első lépéstől a nulla sebességről indul.
- Az első lépések a 2°-os határon futnak (~0,16 m orr-előrehaladás lépésenként).
- A belső lemez a 0. lépésben már érintkezik: a sarló a farok felőli oldalon a gép mellől indul.
- A külső rés itt csak 0,05 m, ezért a toló lemez szinte azonnal falat fog. Ha a rés a 2 cm-es kinyúlási minimum alatt van, a lemez nem nyúlik ki: csak a nyomása épül fel, a fal felé nem mozdul.
- Teszt: álló gépből indított R4,5 mind a négy irányban. Ellenőrzi, hogy a közelítési fázis kimarad, az első lépés ≤2°, nincs ütközés, és a forduló véges időben befejeződik.

**F3 – A kimart profilok korlátja és öregedése.**
- Legfeljebb `CUT_MAX = 64` rekord. Ha betelik, a legrégebbi esik ki, de sosem az, amelyikben vagy amelyik mellett (≤ 20 m) a gép éppen áll.
- Minden rekordnak időbélyege van (mint a járatoknál a `g[4]`), az utolsó marás idejével. A rekord a járatokkal együtt, ugyanazzal a szabállyal öregszik (`TNL.life()`, `S.set.tnl`):
  - halványul;
  - törlődni csak a bázison törlődik (`TNL.step`), így a gép sosem reked egy eltűnt kimart rész miatt.
- A mentés felső korlátja így ~64 × 200 B ≈ 13 kB, és nem nő tovább.
- Teszt:
  - 65. rekord → a legrégebbi kiesik, a közeli nem;
  - öregedés: a bázison eltűnik, a mélyben nem;
  - `tnl = 0` (soha) → marad, de a darabszám-korlát érvényes.

**F4 – A kimart ásvány begyűjtése: duplázás és ingyen termelés nélkül.**
- A lemezkar **nem termel rétegbevételt.** A fúrási jövedelem (réteg-ásvány, érctelér) csak a fúrófej útjából jön, mint eddig. A sarló kőzete törmelék, a darálón és a csigán át a meddőbe megy.
- **Ásványzsebek:** ha a vedersor-lánc ténylegesen keresztülmegy egy zsebe, az a meglévő nyilvántartáson át gyűlik be (`ORB`: `S.pk` szakasz-maszk). Ugyanaz a szabály érvényes, mint a fúrásnál: csak friss kőzetben, a raktér szabad helyéig, és egy zseb egy szakasza csak egyszer.
- Ami már kimart vagy fúrt térben van, abból nincs újabb bevétel. Üresen járó láncból sincs.
- Teszt:
  - egy R9-es forduló rétegbevétele 0;
  - a lánc útjába eső zseb begyűjtődik;
  - ugyanabban a sarlóban kétszer fordulva másodszorra nincs bevétel;
  - a lánc mellett (> 0,3 m) lévő zseb nem gyűlik be.

**F5 – A tetőoldali lemez nem takarja a felépítményt.**
- A tetőoldali lemez a kazán, a kémények és az árboc **mögött** (rajzsorrendben alattuk) fut, a hossza mentén megszakítás nélkül.
- A felépítmény kivágásaiban a lemez és a lánc nem látszik. A lemez nem rajzolódik a felépítmény kontúrja fölé: a kivágást a `WSDATA` felépítmény-mérete adja, amit a teszt is használ.
- Behúzva a lemez külső éle a 2,2 m-es furaton belül van; a meglévő 2,15 m-es testkörvonal is ennyi.
- Teszt (mérve, nem csak szövegben):
  - behúzva minden lemez- és láncpont ≤ 2,2 m a tengelytől, mind a 6 szinten;
  - a kazán, a kémények és az árboc befoglalója és a látható lemezdarabok metszete üres;
  - a rajzsorrend: a lemez réteg-indexe kisebb a felépítményénél.

---

## 12. A 2. lépés eredménye (tiszta fizika és tesztek, 2026-12-21)

**Fájlok** (még nincsenek bekötve, az `index.html` és az `sw.js` listája a 3. lépésben bővül):
- `data/blade.js` (`LKDATA`);
- `core/terrain/cutprof.js` (`CUTP`);
- `core/physics/blade.js` (`LKP`);
- tesztek: `tests/v726.js` (Z140, 14 teszt).

**Eltérések a tervtől, méréssel indokolva:**

1. **A lemez hossza a teljes test, 14,5 m (nem 12 m).** A húrmodellben a test belső éle a két vég közelében is benyomul a falba: R4,5-nél már 0,5 m-re az orrtól ~0,8 m-t. A 12 m-es lemez ott nem mart volna, és a gép megakadt volna.
2. **Szög szerinti sarló-profil helyett 10 cm-es bitrács fordulónként.**
   - A középpont körüli szögprofil R4,5-nél nem működik: a benyomulás (4,44 m + 2,2 m) túlnyúlik az ív középpontján, és a nekifutó egyenes mellett is benyomul.
   - A rácsban egy cella csak akkor kimart, ha a lemez téglalapja egy pillanatban teljesen lefedte. Így teljesül a „csak ahol a lánc végigment” szabály, ezt teszt méri.
   - A belső lemez pontjai legfeljebb `CUT_TOL_M = 0,15 m`-re lehetnek a szabad tér mögött: ez a lánc fogmélysége, és nagyobb a cella átlójánál.
3. **A rekordok száma `CUT_MAX = 24` (nem 64).** Egy R9-es forduló mentése 1,25 kB, egy U-fordulóé 2,2 kB (futamhossz-kódolás), így a felső korlát ~50 kB. A tervbeli 13 kB-os becslés a szögprofilra szólt.
4. **A belső oldal a fordulás irányából adódik**, és a teljes forduló alatt állandó. A test közepének helyzetéből számolva R4,5-nél átfordult volna.

**Mért értékek** (valódi körív-pályán, fix 1/60 s-os lépéssel, puha kőzet 5 MPa, 0. szint):

| Forduló | Idő / egyenes | Lépések | Belső kinyúlás | Külső kinyúlás | Kimart mélység | Ütközés |
|---|---|---|---|---|---|---|
| R9 menet közben | 1,63× | 119 | 0,33 m | 0,84 m | 3,69 m | 0 |
| R4,5 állóhelyből | 1,93× | 96 | 0,35 m | 0,89 m | 4,55 m | 0 |
| U (2 × R9) | 1,44× | 176 | 0,34 m | 1,00 m (korlát) | 3,90 m | 0 |

- A külső rés nagyobb a tervbeli 0,68 / 0,05 / 0,78 m-nél: az a mérés csak a kör középpontjától kifelé eső pontokat nézte, ez a mérés a teljes lemezt. A külső lemez a falig nyúlik 5 cm tartalékkal, legfeljebb 1 m-ig.
- Kemény kőzetben (120 MPa) lassabb; a határ tízszeresén (600 MPa) is véges idő alatt végigér.
- A hat irány mindegyikén (lefelé jobbra és balra, vízszintesen jobbra és balra, lefelé és felfelé) ütközés nélkül végigér: R9 menet közben, R4,5 állóhelyből.

---

## 13. A 3. lépés eredménye (bekötés a játékba, 2026-12-21)

**Új és módosított fájlok:**
- `js/blade.js` (új, `LK`): állapotgép a játékciklusban, mentés, rajz, fék, Műhely-kártya, diagnosztika;
- `index.html`: `step()`-ben `LK.cap(dist, dt, back)` (a régi `PDL.kv` helyett), a gép tájolása `LK.pose()`; szkriptsor: a `js/paddle.js` helyett `data/blade.js`, `core/terrain/cutprof.js`, `core/physics/blade.js`, `js/blade.js`; `VER` 7.26;
- `sw.js`: ugyanez a lista, `drillup-v250`;
- `js/brakearms.js`: `ARM.tele` kapcsoló – lemezkarral a négy teleszkóp nem rajzolódik, a rácsszárnyak és a fékfizika változatlan;
- `js/orebind.js`: `ORB.chain()` – a lánc 0,3 m-es sávja, ugyanazzal a nyilvántartással (F4);
- `js/dlog.js`: három naplósor fordulónként; `js/diag.js`: „Lemezkar” blokk;
- `data/blade.js`: a bekötés állandói (`EXT_M`, `OFF_M`, `MIN_D_M`, `R_STILL_M`, `STUCK_S`, `ORE_REACH_M`, rajz-állandók, `ROOF_CUT`);
- tesztek: `tests/v726.js` Z141 (10 teszt); a v7.24 C játékbeli lapát-tesztjei és a v7.25.2 lapát-tesztje kiváltva (a régi sávok rajza, a PDLG és a PDLDATA tesztje marad).

**Mért értékek a valódi játékciklusban** (legjobb fúrófej, 61 m, puha kőzet, 0. szint):

| Forduló | Lépések | Belső kinyúlás | Kimart mélység | Ütközés |
|---|---|---|---|---|
| R9 lefelé, jobbra | 138 | 0,36 m | 3,75 m | 0 |
| R9 lefelé, balra | 139 | 0,37 m | 3,76 m | 0 |
| R9 felfelé menetből | 232 | 0,40 m | 3,92 m | 0 |
| Régi ív (R12) | 164 | 0,37 m | 2,68 m | 0 |
| R4,5 állóhelyből | – | – | > 4 m | 0 |

**Eltérések a tervtől, indokkal:**
1. **A lánc a lemez végein fogmélységnyit (0,15 m) túlmar.** A lépcsős (valódi) pályán a merev lemez farok felőli vége a kőzetbe ért, és az a cella sosem maródott ki, mert a vég átlógott rajta – a forduló beragadt. A lánc a lánckerekek körül fordul, így ez a valóságnak is megfelel. A Z140 téglalap-ellenőrzése ezzel a tűréssel mér.
2. **Beragadás-őr:** ha a gép vár, és a belső lemez 3 s-ig sem nem nyúlik, sem nem mar, a forduló megszakad, és a gép a régi módon szabadon halad tovább. Így a gép soha nem reked be.
3. **A CUTP nem kerül a globális `NET.free`-be.** A kimart sarló csak a forduló szabad tere és rajza. A szabad haladás és a zuhanás a régi járathálózaton marad (különben a szabad haladás a kimart részeken ki-be kapcsolna).
4. **Rajz:** a lemezek és a kimart cellák a világ 2D rétegében rajzolódnak (`world.back` / `world.front`), ugyanott, ahol a régi fékkarok és a lapát; a kimart cellák a járatbelső kitöltésével (`SCN.tun`). Külön `render/bladegfx.js` Pixi-réteg nem készült.
5. **Mentés kanyar közben:** az ív terve (`S.apl`) és a kimart rekordok (`S.lk`) mentődnek. Betöltéskor a terv csak érvényes mezőkkel és meglévő járatban kezdődő ívvel áll vissza, különben elvetődik. A fázisgép elölről indul (nyitás, majd a szabad tér ellenőrzése), a kimart profil megmarad. Az állapot (`S.lka`) külön nem mentődik.
6. **Offline felzárkózás:** egy fix lépés legfeljebb egy fordulási lépés (≤ 0,25 m), ezért a kanyarban töltött offline idő kevesebb utat ad; a kanyar után a szokásos.
7. **Barlangban (`CAV.edge`) nincs lemezkar-forduló.** A barlang üregében nincs fal, amit a lánc marhatna, és amelynek a külső lemez nekitámaszkodhatna. Ott a régi ív fut (a v7.19 „íves forduló a fenékről” viselkedése változatlan).
8. **A fékező lemez érintkezése a fékfizikából jön, nem a rajz tapogatásából.** Egy fékrendszer van (`NET`, `js/tunnels.js`). Aknában a lemez a furat faláig nyúlik (`HW − HALF_W`), ott izzik és szikrázik. A barlang üregében (`CAVG.cur`) a lemez teljesen kinyúlik, de nem ér falat. A lemez addig marad kint, amíg a fékkar (`ARM.e`), mint a régi teleszkópoknál. Oldalanként két szikrapont (`ARM.PC`), összesen négy.
9. **Audit:** a sebesség számítása `dt = 0` mellett nem oszt (a `LK.v` 0). Szélsőértékek (6371 km mélység, `S.pdl` a tartományon kívül, 0-s és végtelen kőzetszilárdság) véges eredményt adnak. A fő ciklusban nincs foglalás (Z141 noGC-teszt).

## 14. Ellenőrzés (2026-12-21)
- `node check.js`: OK.
- `node tests/par.js 4`: 1216 sikeres, 0 sikertelen.
- Soros `npm test`: 1216 sikeres, 0 sikertelen.

## 15. v7.26.1 – javítás a telefonos próba után (2026-12-21)
A tulajdonos videója szerint a fordulók előtt kilengés volt, és a gép nem maradt a járatban. A lemez kinézete sem hasonlított a referenciaképre.
1. **Kilengés – két tájolás-forrás váltakozott.** A kanyar elején és végén a rajz hol a régi ív orr-irányát (`ARC.hd`), hol a lemezkar húrját kapta. A húr tengelyirányú helyzetben null volt, és a kettő között rugós simítás (`sm2`) lendült. Most a forduló elejétől addig, amíg a farok is ki nem ér az ívből, egyetlen forrás van: a merev test húrja a pályán (`PDLG.pose`, `LK.pose`). A szög simítás nélkül, pontosan érvényesül (`index.html`: `if(_lk){ang=angT}`). Az arc (tükrözés) hiszterézissel vált (`FC_HYS`).
2. **A gép kiesett a járatból – szabadesés a lépcsős íven.** Vízszintesből lefelé fordulva a lépcsős ív egy lefelé lépésénél a `NET.physics` nyitott aljat látott, mert a vízszintes járat alsó fele 2,2 m. A gép a járat aljára zuhant, és lecsúszott a forduló pályájáról (a videóban a „Szabadesés!” felirat a „LE · fordul” közben). Íves terv mellett (`NET.arcHeld`) a lefelé lépés nem indít szabadesést; barlangban a régi szabály marad.
3. **Holtpont a forduló végén.** Ha a behúzott lemez síkja egy kőzetzugba ért, a kinyúlás mindig 0-ra vágódott, így a lánc sosem mart, és 3 s után beragadás-megszakítás jött. A lánc fogai behúzva is fogmélységig (`CUT_TOL_M`) helyben marnak.
4. **Láncfűrész-penge rajz (referenciakép).** Sötét acél penge lekerekített végekkel (`BAR_W_M` 1,0 m), a két végén forgó lánckerék, középen rézvezeték, szegecsek. A külső élen a lánc fogai mozognak; maráskor izzó narancs él, fékezéskor a fékhő színe. A hengerek rézcsövesek, krómrúddal. Csak a rajz változott, a fizikai lemez (`PLATE_T_M`) nem.
5. Ellenőrzés: mind a 8 fordulóirány végigér; vízszintesből lefelé nincs szabadesés, nincs megszakítás, a gép a pályán marad. Új tesztcsoport: Z142.

## 16. v7.26.2 – közös javítások a csuklós gép előtt (2026-12-22)
A tulajdonos második videója szerint a gép kanyar után kilépett, és össze-vissza forgott. Ezeket a javításokat jóváhagyta; a következő mechanizmustól (csuklós gép dörzspajzzsal) függetlenek.
1. **Régi akna a kanyar útjában (`js/arc.js`).** Tervezés előtt az ív útját `ARC_SMP_M` lépésenként mintavételezzük, a középvonalon és a test két oldalán (`ARC_SIDE_M`). Az első `ARC_SKIP_M` (a gép saját, friss vége) nem számít. Ha meglévő üregen menne át, a forduló nem indul: a gép egyenesen továbbhalad, és `ARC_RECHK_M` méterenként újratervez. Az akna üregében/fölött nem tervez újra; legfeljebb `ARC_DEFER_M` méter után a régi, ív nélküli fordulás jön. Minden új parancs törli a halasztást. Egyszeri üzenet magyarul és angolul.
2. **Ferde testtel nincs beesés (`NET.arcHeld`).** A lemezkar húrja alatt (a gép még ferde) a nyitott alj sem indít szabadesést. Amint a húr véget ér, a régi szabály érvényes.
3. **Nincs tükörváltás függőlegesen (`index.html`).** Ha a cél iránya a függőlegestől ~20°-on belül van (`FACE_V_COS`), a gép a jelenlegi oldalán marad, és a cél szöge az azonos orr-irányú megfelelője. Ez szüntette meg a kanyar utáni és zuhanás közbeni 180°-os pörgést.
4. **Tükörváltás közben nem leng ki az orr.** Ha a cél nem visszafordulás, a rajzolt szög mindig a gép jelenlegi oldalához tartozó megfelelő felé simul. A húr-tájolás indulásakor a maradék eltérés egyenletesen fogy el (`POSE_CATCH_RAD_S`).
5. **Kanyar közbeni irányváltás.** Az új ív a gép tényleges irányából indul (a kanyar első felében az eredeti, utána az új irányból), nem a lépcső pillanatnyi szakaszából. Az eredeti irányba visszaváltva az ív megszűnik, és a gép egyenesen halad tovább.
6. **A „még fordul” jelző (`tl`) az orr-irányokat hasonlítja össze**, nem a nyers szögeket, így az azonos irányú megfelelő szög nem tartja vissza a gépet. A teljes U-forduló tesztje (`tests/grid712.js`) ezért az ív végpontját méri: a gép már nem vár a 180°-os átfordulásra, és ugyanabban a képkockában továbbhalad.
7. Ellenőrzés böngészőben: le, kanyar közben vissza, közben jobbra, teljes D>L és L>D kanyar, régi akna mellett, zuhanás aknába. Képkockánként legfeljebb 0,06 rad orr-irány-változás (zuhanáskor 0,12), függőlegesen nincs tükörváltás. Új tesztcsoport: Z143.
