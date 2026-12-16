# DrillUp – PixiJS v7.0 grafikai specifikáció és hibrid átállási terv

*Állapot: v6.15 élesítve. A 7. pont **1–2. lépése kész** (PixiJS 7.4.3 helyben a `vendor/` mappában, `du_gfx` motorváltó, Canvas2D-tartalék, WebGL-környezetvesztés kezelése: `data/gfx.js`, `js/gfx.js`, Z71 tesztek). Az induláshoz elég képanyag: [PixiJS_v7_MVP_grafikai_lista.md](PixiJS_v7_MVP_grafikai_lista.md).*

---

## 0. Közös szabályok minden grafikára

| Szempont | Előírás |
|---|---|
| Alapegység | **1 m = 32 px @1x**, és **64 px @2x** (HD / DPR ≥ 1,5). Minden elemből kell @1x és @2x változat (`név.png`, `név@2x.png`). |
| Formátum | PNG-32, sRGB, **előre szorzott alfa** (premultiplied). Átlátszó szélen 2 px **extrúzió** (kifutó perem), hogy a szűrés ne hozzon be sötét csíkot. |
| Atlasz | Legfeljebb **2048×2048** (mobilos WebGL-biztos határ), PixiJS spritesheet JSON (TexturePacker „Pixi” formátum), 2 px térköz az elemek között. |
| Csempézhető textúra | Kettő hatványa (128, 256, 512), varrat nélkül csempézhető mindkét irányban, ha nincs másképp jelölve. Külön fájl, **nem** atlaszban (a TilingSprite ismétlés miatt). |
| Világítás | Lapos, semleges fény; a peremfényt, árnyékot, hőizzást a motor adja (szűrő vagy additív réteg), **nem** rajzoljuk bele. |
| Színezés | Ahol a játék színez (sisak, réteg-árnyalat, hőszín), a kép **szürkeárnyalatos / semleges**, a színt `tint` adja. |
| Elnevezés | `kategoria_nev_valtozat.png`, pl. `head_t05_ph07.png`, `layer_03_granit.png`. Csak ékezet nélküli kisbetű, szám, aláhúzás. |
| Memóriakeret | Mobilon összesen ≤ **64 MB** textúra (@2x), asztalon ≤ 128 MB. |

---

## 1. A gép (3 réteg, a meglévő `mlayer.js` felosztása szerint)

A gép a világban kb. **18,2 m hosszú** (x: −14,6 … +3,6 m) és kb. **4,5 m magas**.

### 1.1 Lánctalp-réteg

| Elem | @1x | @2x | Darab / megjegyzés |
|---|---|---|---|
| Lánctag (csempe, vízszintesen ismétlődik) | 16×16 | 32×32 | 1, a lánc mentén görgetve |
| Futógörgő | 40×40 | 80×80 | 1, forgatva |
| Hajtókerék (fogas) | 48×48 | 96×96 | 1, forgatva |
| Feszítőkerék | 44×44 | 88×88 | 1 |
| Rugós futómű-kar (SUSP) | 64×24 | 128×48 | 1, a forgáspontja a bal végén |

### 1.2 Statikus test

| Elem | @1x | @2x | Darab / megjegyzés |
|---|---|---|---|
| Géptest, páncélszintenként | 584×144 | 1168×288 | **10** (a `H` páncéllista szerint) |
| Koszréteg-maszk | 584×144 | 1168×288 | 3 fokozat (enyhe / közepes / erős), szürke, szorzó módban |
| Sérülésréteg | 584×144 | 1168×288 | 3 fokozat (karc / horpadás / szakadás) |
| Kabinablak üvegfény | 96×64 | 192×128 | 1, additív |
| Lámpatest | 24×24 | 48×48 | 2 (ki / be); a fénycsóva shader, nem kép |
| Kipufogó, kazán-kiegészítők | 64×64 | 128×128 | hajtásonként 1 (a `D` lista 10 szintje 3 vizuális fokozatba vonva) |

### 1.3 Forgó fúrófej (az F szakasz fizikájával összhangban)

- **Méret:** átmérő kb. 3 m → **96×96 @1x, 192×192 @2x**, a forgáspont a kép közepén.
- **Fázisok:** **16 forgásfázis** fejenként (22,5°-os lépés). A kirajzolt fázis: `floor(SPIN.ph / 2π · 16) mod 16`.
- **Elmosott fázisok:** nagy fordulaton a fázisok helyett **4 elmosott kép** fejenként (sugárirányú elmosás 25 / 50 / 75 / 100% erővel). Átmenet RPM szerint, ugyanazzal a küszöbbel, amely az F szakaszban a kocsikerék-hatást kiszűri.
- **Típusok:** **10 fej** (a `HD` lista szerint) × (16 + 4) = **200 képkocka**.
  - Ez @2x-ben 2 db 2048-as atlasz.
  - @1x-ben 1 db.
- **Izzásmaszk:** fejenként 1 szürkeárnyalatos kép (192×192 @2x), a vágóélek fehérek. A hőszínt a `GM` vágóél-hőmérsékletből a motor adja (ironbow LUT, ugyanaz, mint a periszkópban).

---

## 2. Csempézhető textúrák (föld alatt)

| Elem | @1x | @2x | Darab / megjegyzés |
|---|---|---|---|
| Kőzetréteg-alap | 256×256 | 512×512 | **11** (az `LY` rétegek szerint: talaj … belső mag) |
| Kőzetréteg részletmaszk (repedés, szemcse) | 256×256 | 512×512 | 3 közös változat, szorzó módban keverve |
| Vágott falfelület (akna / járat széle) | 128×256 | 256×512 | 3 (puha / kemény / üvegesedett), csak függőlegesen csempézhető |
| Akna-ácsolat, merevítő | 64×256 | 128×512 | 2 (fa / acél) |
| Barlangfal | 256×256 | 512×512 | 6 (art, fun, lake, cry, ali, hell – a `CAV` típusai) |
| Kristálycsoport (díszítő) | 64×96 | 128×192 | 6 változat |
| Földalatti tó vízfelszín | 256×64 | 512×128 | 1, vízszintesen csempézhető; a hullámzás UV-görgetés |
| Láva / magma | 256×256 | 512×512 | 2 (folyó, kérges); a mozgás UV-görgetés + hőszűrő |
| Ércér-erezet (`VEINS`) | 128×128 | 256×256 | 4, semleges, ásványszínnel tintázva |
| Lelet / relikvia ikon | 48×48 | 96×96 | a `FD` és `relics` lista hossza szerint, egy atlaszban |

## 3. Felszín és háttér

| Elem | @1x | @2x | Darab / megjegyzés |
|---|---|---|---|
| Talajsáv (felszín) | 512×128 | 1024×256 | 2 (nyár / sár), vízszintesen csempézhető |
| Fűszél | 256×32 | 512×64 | 1, vízszintesen csempézhető |
| Hegyek, parallaxréteg | 2048×512 | — | 3 réteg (távoli / közép / közeli), vízszintesen csempézhető; @2x nem kell, mert erősen nagyítva sem látszik |
| Fenyő | 64×128 | 128×256 | 6 változat |
| Hold | 128×128 | 256×256 | 1 |
| Felhő | 512×192 | — | 4 változat, lágy szél |
| Esőcsepp / hópehely | 4×16, 8×8 | 8×32, 16×16 | 1–1 |
| Égbolt | — | — | **nem kép**: színátmenet-shader (a mostani `hd2dsky` logikája) |

## 4. Bázis és épületek (felszín, depó)

| Épület / elem | @1x | @2x | Megjegyzés |
|---|---|---|---|
| Műhely | 384×256 | 768×512 | + kivilágított ablak-réteg (additív) |
| Trafóállomás | 256×192 | 512×384 | + szikra-villanás 4 kocka |
| Iroda | 256×224 | 512×448 | + ablakfény-réteg |
| Raktártelep / siló | 96×288 | 192×576 | 3 siló; töltésmaszk függőlegesen vágva (`DG.fs`) |
| Szállítószalag | 64×32 csempe + 16×16 görgő | 128×64 + 32×32 | a szalag UV-görgetés (`DG.bph`) |
| Daru talapzat | 160×128 | 320×256 | |
| Daru gémszakasz | 32×32 csempe | 64×64 | ismétlődik a gém hossza mentén |
| Daru horog + kötél | 32×64 + 4×32 csempe | 64×128 + 8×64 | |
| Kútoszlop / fúrótorony | 192×512 | 384×1024 | @2x külön fájl (nem fér jól atlaszba) |
| Mozdony | 320×160 | 640×320 | + kerék 48×48 / 96×96, forgatva |
| Vagon | 256×128 | 512×256 | 4 töltöttség (üres, ⅓, ⅔, tele) |
| Munkás | 48×64 / kocka | 96×128 | animációk: áll 4, sétál 8, dolgozik 6 kocka; sisak külön, tintázható réteg |

## 5. Részecskék és effektek (egy közös atlasz, 512×512)

| Elem | @1x | Darab / megjegyzés |
|---|---|---|
| Szikracsík | 8×32 | 1, additív, nyújtva a sebesség irányába |
| Kőzetszemcse | 8×8 | 4 változat, tintázva a réteg színével |
| Porfelhő | 64×64 | 4 kockás animáció |
| Füst / gőz | 128×128 | 2, lágy szél |
| Ragyogás (radiális) | 64×64 | 1, additív (a mostani periszkóp-glow kiváltására) |
| Buborék (víz) | 16×16 | 1 |

## 6. Vezérlőhíd és HUD – marad Canvas2D / DOM

A vezérlőhíd (szonár, periszkóp, konzol) és a HUD **első körben nem költözik**. Ezek gyorsítótárazott Canvas2D rajzok, a zero-GC ciklusban már stabilak.

Opcionális díszítő elemek egy későbbi körre:

| Elem | @1x | Megjegyzés |
|---|---|---|
| Rézkeret, 9 részre bontható | 96×96 | szelet 24 px |
| Szegecs | 12×12 | |
| Veszélycsík csempe | 32×32 | |
| Műszerlap | 256×256 | |
| Mutató | 16×128 | |
| Jelzőlámpa | 32×32 | 2 állapot: ki / be |

---

## 7. Hibrid átállási lépések (mindegyik külön, jóváhagyandó szakasz)

1. **Kapcsoló és tartalék.**
   - Eszközszintű kapcsoló: `localStorage` `du_gfx` = `c2d` | `pixi`, alapértéke `c2d`.
   - Ha nincs WebGL, vagy a Pixi indítása hibát dob, automatikusan Canvas2D-re vált, és ezt naplózza.
2. **Helyi PixiJS v7.**
   - A `pixi.min.js` kerüljön a `vendor/` mappába (CDN-t nem használunk: a PWA és az APK offline is fusson).
   - Vedd fel az `sw.js` `A` listájába.
   - Csak `pixi` módban töltődjön be, dinamikus `<script>` taggel.
3. **Megjelenítő-adapter** (`render/pixi/` – az első valódi `render/` réteg a szabályzat szerint).
   - A Pixi-vászon a mostani vászon **alá** kerül, a Canvas2D vászon átlátszó HUD-réteggé válik.
   - Konténerek: ég → parallax → kőzet → akna/járat → gép → effekt → átfedés.
   - A szimuláció **csak olvasva** adja az állapotot. A `core/physics` érintetlen marad, így a Node-tesztek változatlanok.
4. **Kőzet és járatok.**
   - Rétegenként TilingSprite.
   - A kivájt járat maszkja RenderTexture, a mostani chunk-gyorsítótár mintájára, csak változáskor frissül.
5. **Gép.**
   - Háromrétegű konténer.
   - A fej AnimatedSprite helyett közvetlen képkocka-választás a `SPIN.ph`-ból.
   - Futómű-dőlés: a `SUSP` állapotból.
6. **Részecskék.**
   - A `DFX` készletét ParticleContainer váltja ki, előre lefoglalt spritekkel.
   - Zero-GC: a fő ciklusban nincs `new Sprite`.
7. **Felszín és bázis épületei.**
8. **Utófeldolgozás.**
   - A HD-2D ragyogás és dőlés-élesség Pixi-szűrőkkel.
   - Csak akkor, ha mobilon mérve tartja a 60 FPS-t; különben marad a mostani.
9. **Mérés és tesztek.**
   - Playwright képernyőkép-összevetés `c2d` és `pixi` módban (360×640, 412×915, asztali).
   - Keretek: kevesebb mint 60 rajzolási hívás képkockánként, 64 MB textúra mobilon, 60 FPS.
10. **Alapértelmezés váltása.**
    - Csak teljes egyezés után legyen `pixi` az alapértelmezés.
    - A Canvas2D út WebGL nélküli eszközökre megmarad.

## 8. Kockázatok

- **APK WebView:** régi Android WebView-ban a WebGL-kontextus elveszhet háttérbe tételkor. Kezelni kell a `webglcontextlost` / `restored` eseményeket, és újra fel kell tölteni a textúrákat.
- **Méret:** a `pixi.min.js` kb. 450 KB. Ez nő a gyorsítótárban, és az első indulás lassabb lesz.
- **Képanyag-gyártás:** kb. 600 egyedi kép. A grafikák elkészítése az átállás szűk keresztmetszete. A kódlépések úgy készülnek, hogy ideiglenes, programmal generált helyettesítő képekkel is fussanak.
