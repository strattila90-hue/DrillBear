# TERV – „Zuhanás 120” kör (csak terv, kód nélkül)

Állapot: kapuőri jóváhagyásra és tulajdonos döntésére vár. Kód csak ezek után készül, lépésenként. Minden lépés után telefonos mérés jön, és a következő lépés csak akkor indul, ha a mérés igazolta az előzőt.

## 0. Kiinduló mérés (APK #141, 120 Hz-es kijelző, zuhanás közben)

| | Érték |
|---|---|
| Képkockaszám zuhanás közben | 70 fps (v7.19: 66,6 fps) |
| JS-idő | 4,87 ms |
| GPU-idő és várakozás | 9,42 ms |
| Összesen | ≈ 14,3 ms |
| Cél (120 fps) | 8,33 ms |

Az (e) GPU-bontás zuhanás közben (alap 16,1 ms, sodródás −0,9 ms):

| Elem | Nyereség | Megjegyzés |
|---|---|---|
| kőzetrétegek (`rock`, drawF 2. szakasz) | +2,85 ms | |
| Pixi-világ (render + WebGL→2D beillesztés) | +2,3 ms | p95 24,9 → 16,7 ms |
| makett-homály | +0,8 ms | p95 → 16,8 ms |
| felbontás 1,5× | +0,2 ms | nem a kitöltés a szűk keresztmetszet |
| gép ki (JS 32 ms) és felbontás 1× (JS 58 ms) | – | nem értékelhető |

Ha mindhárom talált elem teljesen eltűnne, a képkocka ≈ 10 ms lenne (≈ 100 fps). Ezért a 120 fps-hez szerkezeti váltás kell, és a terv végén (5. pont) őszintén szerepel a maradék rés is.

A drawF 2. szakaszában a Pixi-kőzet fölött jelenleg 2D-ben rajzolódik:

- a sütött darabok, `WCH.draw`:
  - A-készlet: rétegzettség (`STRA`) és kőtömbök (`HROCK`);
  - B-készlet: párkány, zsebek, beágyazott részletek, járatok;
- az izzó repedések, `HTEX.glowFill` / `glowFlush` (rétegenként, minden képkockában);
- `HSLAB.cut`, `ORB.c2d` (Dioráma módban) és `HGND.decor`.

Zuhanás közben a kamera gyorsan halad függőlegesen. Ilyenkor a darabkészlet sok új 2D vásznat sűt (a naplóban percenként akár 414-et), és minden látható darab `drawImage`-dzsel kerül a világpufferbe.

## Mérési protokoll (minden lépés előtt és után, ugyanúgy)

1. Ugyanaz a mentés és ugyanaz az akna. Legalább 1000 m-es szabad zuhanás, 3 ismétlés. 120 Hz-es kijelző, Auto minőség, Nyugodt kép ki, majd egy ismétlés bekapcsolva.
2. Diagnosztika „play” módban a zuhanás alatt: fps, JS ms, GPU/várakozás ms, p95, akadások (≥ 50 ms).
3. (e) GPU-bontás zuhanás közben, a lépéshez tartozó új szakaszokkal (lásd lent).
4. Napló: vászon-mérleg (új vásznak forrás szerint), környezetvesztés, ACCD.
5. Elfogadás lépésenként: a várt nyereség legalább fele megvan, nincs új környezetvesztés, nincs felszíni összeomlás, és nincs képi eltérés (előtte/utána képernyőkép ugyanarról a helyről).

---

## 1. lépés – Kőzetrétegek Pixi-ben (WebGL), a 2D vászon helyett

**Cél.** A drawF 2. szakaszának zuhanás közbeni 2D munkája (a +2,85 ms) WebGL-be kerül. A 2D csak tartalékként marad: ha a Pixi nem fut, a régi út változatlanul működik.

**1a – mérőkör, kis kódváltozás.** Az (e) bontásba három új szakasz kerül, hogy kiderüljön, mi viszi a +2,85 ms-ot:

- `wchA` – az A-készlet másolása ki;
- `glow` – az izzó repedések ki;
- `deco` – a B-készlet, a `HSLAB.cut`, az `ORB.c2d` és a `HGND.decor` ki.

A javítás az 1b-ben csak a mért sorrend szerint készül (álló szabály: „a javítás csak a mérés után, a megtalált rétegre szabva”). Ha tulajdonos úgy dönt, az 1a külön APK nélkül az 1b-vel egy körben is mehet. Ekkor viszont az 1b sorrendje feltételezés marad.

**1b – átköltöztetés** (a mért sorrendben):

- **A-készlet (rétegzettség, kőtömbök):** ugyanazok a sütött darabok, de Pixi-textúraként (`BaseTexture` a darab-vászonból, rögzített méretű készlet).
  - A darab képe képpontra azonos marad: ugyanaz a 2D sütőkód, csak a megjelenítés változik.
  - Képkockánként csak a sprite-ok helye változik. A feltöltés (`texImage2D`) darabonként egyszer történik, az elkészültekor.
  - A 2D `drawImage` darabonként megszűnik.
- **Előretöltés zuhanáskor:** a zuhanás iránya és sebessége ismert. A készlet a mozgás irányában 1–2 darabnyit előre süt, a meglévő képkockánkénti keret (`BUILD`) szerint. Ez az akadásokat is csökkenti; a mérés a vászon-mérleggel igazolja.
- **Izzó repedések:** rétegenként egy `TilingSprite` a Pixi `rock` rétegében. Az animáció a meglévő képlet szerint csak `alpha`/`tint`, így nincs képkockánkénti 2D mintakitöltés.
- **B-készlet és díszek:** csak akkor költöznek, ha az 1a szerint számottevőek (≥ 0,5 ms). Egyébként maradnak 2D-ben, mert a járatok és az akna rajzsorrendje miatt kockázatosabbak.

**Érintett fájlok (várható):**

- `js/wchunk.js` (Pixi-textúrás megjelenítés, előretöltés);
- `js/gfxworld.js` (sprite-készlet a `rock` rétegben, az izzás);
- `js/hd2dtex.js` vagy a `HTEX` modul (az izzás paraméterei, közös képlet);
- `data/gfxworld.js` (készletméret, előretöltési távolság, küszöbök – nincs mágikus szám);
- `index.html` (a drawF 2. szakaszában a 2D ág kihagyása, ha a Pixi-ág rajzolt);
- `js/gpub.js` (új szakaszok, HU/EN névvel);
- tesztek: `tests/v724z.js` (új; lefedi a régi és az új utat).

Új fájl csak akkor jön létre, ha a `wchunk.js` 300 sor fölé nőne; ekkor bekerül az `index.html` és az `sw.js` listába.

**Zero-GC.** Előre lefoglalt sprite- és textúra-készlet. A darab-vásznak újrahasznosítva, `Map` helyett indexelt tömbökben, ha a mérés szerint a `Map` foglal. Képkockánként csak számok változnak.

**Edge case-ek:**

- Pixi környezetvesztés: a textúrák elvesznek. A `GFX.gen` változása újrasütést kér, addig a 2D út rajzol.
- Felbontás- vagy léptékváltás: a teljes készlet érvénytelen. Ilyenkor a régi közvetlen rajzolás fut, amíg minden látható darab elkészül; ez a mostani logika.
- Domb és Turbó mód: változatlanul a régi út.
- Felszín közelében (C-készlet): változatlan.
- Nyugodt kép: az izzás pulzálása a meglévő szabály szerint áll.

**Várható nyereség:** 1,5–2,5 ms GPU, kevesebb akadás. **Mérés:** a protokoll és az új (e) szakaszok, előtte és utána.

---

## 2. lépés – Overlay megjelenítés: a Pixi-vászon közvetlenül látszik, másolás nélkül

**Cél.** Megszűnik a WebGL→2D beillesztés: a Pixi-kép `drawImage`-dzsel a 2D világpufferbe kerül, ami GPU-oldali másolás és szinkronizálás. A p95 csúcsok forrása is ez (24,9 → 16,7 ms, ha ki van kapcsolva).

**Felépítés:**

- `data/gfx.js`: `PRESENT:'overlay'`. A `'composite'` megmarad tartaléknak és összehasonlításnak.
- A Pixi-vászon a `#cv` **alatt** van, azonos CSS-dobozban. Dioráma módban a világpuffer felbontásán renderel, és CSS-sel, `image-rendering: pixelated` beállítással nagyítódik; így a kép azonos a mostani, pixeles nagyítással.
- A 2D réteg **csak a kijelzőknek és a Pixi fölötti 2D elemeknek** marad: járatok, akna, gép, részecskék, HUD. Átlátszó vászon kell hozzá (`alpha:true`), a képkocka `clearRect`-tel indul, nem átlátszatlan kitöltéssel.
  - A 2D környezet `alpha` beállítása a vászon első `getContext` hívásakor rögzül. Ezért az overlay módhoz **új vászon-elem** kell, induláskor. Futás közbeni váltás nincs; a beállítás a következő indításkor érvényes.
- **A rajzsorrend kérdése:** ami a kőzet **alatt** volt 2D-ben (ég, parallaxis, háttér), az overlay-ben a Pixi alá nem kerülhet.
  - Föld alatt (zuhanáskor) ezek nem látszanak.
  - Felszínközelben a 2D ég csak a felszínvonal fölé rajzolódik. A felszínvonal alatt átlátszó marad, ott a Pixi-kőzet látszik.
  - Ezt teszt rögzíti: a kőzetsávban a 2D vászon átlátszó.
- **A keverési módok kérdése:** a Dioráma utófeldolgozás és a `cine`/`realism` modulok keverési módokat használnak (`soft-light` színtónus, `screen` halo, `overlay`, `lighter`). Ezek átlátszó vásznon a Pixi-képpontokat nem látják, így a kép megváltozna. Megoldás:
  - egy harmadik, kis felbontású **effekt-vászon** a `#cv` fölött;
  - CSS `mix-blend-mode`-dal (`soft-light`, illetve `screen` – rétegenként egy vászon, ha a két mód együtt kell);
  - a keverést a böngésző összeállítója végzi a GPU-n, JS-másolás és visszaolvasás nélkül;
  - a sima `source-over` elemek (vignetta, részecskék) maradnak a 2D vásznon.
  - Ez képi eltérés kockázatával jár; előtte/utána képernyőképpel ellenőrizzük.
- Ha a Pixi nem fut: a 2D rajzol mindent, mint most. Az új vászon átlátszó, alatta üres a Pixi helye, ezért a 2D ág átlátszatlan alappal indul.

**Érintett fájlok (várható):**

- `data/gfx.js`, `js/gfx.js` (a Pixi-vászon a DOM-ban, méretezés);
- `js/gfxworld.js` (nincs `drawImage` overlay módban);
- `js/theme.js` (a világpuffer és a vászon);
- `js/hd2dfx.js` (az utófeldolgozás szétválasztása);
- `js/cine.js`, `js/realism.js` (keverési módok az effekt-vászonra);
- `index.html` (vászon-elemek, CSS, drawF eleje);
- `js/gpub.js` (szakaszok);
- `js/dlog.js` (napló: megjelenítési mód);
- tesztek.

**Edge case-ek:**

- Környezetvesztés: a meglévő tartalék, a 2D átlátszatlan alappal.
- Átméretezés és tájolásváltás: mindhárom vászon egy helyen méreteződik.
- Nyugodt kép: változatlan.
- ZM koppintásos nagyítás: ugyanaz a mátrix mindhárom vásznon.
- Képernyőkép: a játéktér vásznát most semmi nem olvassa vissza (`toDataURL`/`toBlob` csak a depó ikonjainál, saját vásznon), így az overlay-ben három vászonból álló kép nem érint funkciót.

**Várható nyereség:** 1,5–2,3 ms és a p95 csúcsok, mínusz az összeállító keverésének költsége (ezt a mérés adja meg).

---

## 3. lépés – Makett-homály visszaolvasás nélkül

A mai út a 2D világpufferből kicsinyít, és előtte egy 1 képpontos `drawImage`-dzsel kivárja a böngésző rajzmunkáját. Overlay módban nincs egyetlen közös puffer, így ez az út ott **nem is működhet**. Ezért a 3. lépés a 2. lépéssel **egy buildben** jön, de az (e) bontásban külön szakaszt kap.

**Megoldás:**

- Két sáv-elem (felső és alsó) CSS `backdrop-filter: blur(...)` és `mask-image: linear-gradient(...)` beállítással.
  - A homály mindent lát alatta: Pixi, 2D és effekt-vászon. A böngésző összeállítója végzi; nincs JS, nincs visszaolvasás, nincs kicsinyítő vászon.
  - A sávok magassága és a gép körüli védett zóna (`TILT_SAFE_M`, `TILT_Q` lépcső) a mostani képlettel számolódik. Képkockánként csak a CSS-változók frissülnek, és csak `TILT_Q` lépcsőnként (ritkán).
- **Tartalék:** ha a `backdrop-filter` nem támogatott vagy a mérés szerint drága, a homály csak a Pixi-kőzetre kerül (Pixi `BlurFilter` a sávokban, csökkentett felbontáson). A járatok és a gép ilyenkor élesek maradnak – ez kis képi eltérés, tulajdonos döntése.
- Composite módban (tartalék) a mai út változatlan, de az 1 képpontos várakozás kikerül, ha a mérés szerint nem kell.

**Érintett fájlok:** `js/hd2dfx.js`, `index.html` (két elem és CSS), `data/theme.js` (paraméterek), `js/fxguard.js` (az effekt-őr ugyanúgy visszaveheti), tesztek.

**Várható nyereség:** ≈ 0,8 ms és a p95. **Mérés:** az (e) `tilt` szakasz overlay módban.

---

## 4. lépés – A felbontás 1×-es hibájának kivizsgálása

**Tünet.** Az (e) bontás „felbontás 1×” szakaszában a JS-idő 58 ms (16 fps), és a `hd2dchunk.js` 8 új vásznat hozott létre.

A `hd2dchunk` (`TCH`) csak akkor fut, ha a Pixi-világ **nem** rajzolt (`!gwOn`). Vagyis 1×-en a `GW.draw` hamisat adott, és a teljes 2D kőzetút futott darabsütéssel.

**Ki léptetheti a felbontást 1×-re:**

- Auto módban a `Gov.RS` lépcső 0/2×/1,5×, 1× nincs benne.
- Kézi fokozatoknál a takarékos szint (`Gov.lr`) 1×-re, illetve 0,75×-re lép.
- Turbó módban `lr=2`.
- Az (e) szakasz `GPUB.dpr()`.

A hiba tehát a kézi minőségű játékosokat is érintheti, nem csak a mérést.

**Vizsgálat (kód nélkül kezdődik, a böngésző nélküli harnessben):**

1. 1×-es felbontás kényszerítése, és megnézni, melyik ág ad hamisat a `GW.draw`-ban. Lehetséges okok:
   - a `present`-feltétel;
   - a vászonméret;
   - nem véges `ppm`/`ox`/`oy`;
   - `GFX.state` az átméretezés után;
   - a `THEME` világpuffer és a `#cv` méreteltérése 1×-en.
2. Megnézni, hogy a `TCH` darabsütése (512 px, `BUILD` 2/képkocka) miért 58 ms JS. Valószínűleg minden képkockában érvénytelenít (`same()`: lépték, K vagy minőség változik), ha a felbontás és a Gov oda-vissza lép.
3. Megnézni, hogy a Gov a saját lassulására lépteti-e a felbontást, és ez hurkot okoz-e: lassú → lr↑ → 1× → 2D út → még lassabb.

**Javítás csak a talált okra szabva** (álló szabály), a 4. lépés második felében, külön jóváhagyással. **Mérés:** az (e) 1× szakasz értékelhető legyen (JS ≈ alap), és kézi „Alacsony” fokozatban zuhanás közben se fusson a `TCH`.

A 4. lépés független az 1–3. lépéstől. A vizsgálat bármikor futhat; ha a kapuőr úgy dönti, elsőként is.

---

## 5. Számvetés és maradék rés (őszintén)

| Lépés | Várható GPU-nyereség |
|---|---|
| 1. lépés | 1,5–2,5 ms |
| 2. lépés | 1,5–2,3 ms |
| 3. lépés | ≈ 0,8 ms |

- Együtt optimista esetben ≈ 5,5 ms: 14,3 → ≈ 8,8 ms, azaz ≈ 113 fps.
- A 120-hoz (8,33 ms) a JS-oldalból (4,87 ms) is kell ≈ 0,5–1 ms. Valószínű forrás a darabsütés zuhanáskor, amelyet az 1b előretöltése egyenletesebbé tesz.
- A 3. lépés után a mérés megmutatja, mi maradt. Ha a 120 nincs meg, a következő kör csak a mért maradékra szabva indul, külön tervvel.

## 6. Sorrend és jóváhagyási pontok

1. **1a** – (e) alszakaszok → APK → telefonos mérés → kapuőr.
2. **1b** – kőzet Pixi-ben a mért sorrendben → APK → mérés → kapuőr.
3. **2+3** – overlay + makett-homály CSS-sel (egy build, külön (e) szakaszok) → APK → mérés + képi összevetés → kapuőr.
4. **4** – 1×-es vizsgálat (harness) → jelentés → javítás külön jóváhagyással → APK → mérés.

Merge és élesítés minden esetben csak tulajdonos kifejezett jóváhagyásával, sikeres telefonos próba után.

Álló szabályok változatlanul:

- noGC a főhurokban;
- offline;
- HU/EN szövegek;
- Nyugodt kép;
- PixiJS-only;
- 120 fps zuhanás közben;
- telefonos mérés dönt;
- a felszíni összeomlás nem térhet vissza.
