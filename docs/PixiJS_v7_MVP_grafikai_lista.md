# DrillUp – PixiJS v7 MVP grafikai lista (24 PNG)

Ez a lista az induláshoz kell, a teljes specifikáció ([PixiJS_v7_grafikai_specifikacio.md](PixiJS_v7_grafikai_specifikacio.md)) kb. 600 képe nélkül.

Az alapelv: kevés, **semleges** kép, és ami csak lehet, azt a GPU végzi:
- **`tint`** színezés: páncélszint, fúrófej-szint, réteg- és ásványszín;
- **UV-eltolás** (`TilingSprite.tilePosition`): lánc, forgó fej, lávafolyás;
- **shader**: a hőizzás, a víz és a láva hullámzása.

Ami ebben a körben **marad Canvas2D**: a felszín, az ég, a hegyek, a bázis épületei, a depó, a vezérlőhíd és a HUD. Ezek később, külön lépésben költöznek.

---

## Közös előírások

| Szempont | Előírás |
|---|---|
| Felbontás | **Csak @2x készül** (1 m = 64 px). A @1x képet a Pixi mipmappel kicsinyíti, így nem kell külön fájl. |
| Formátum | PNG-32, sRGB, előre szorzott alfa, átlátszó szélen 2 px kifutó perem. |
| Színezhető (T) | **Középszürke** (kb. #808080), az árnyékok és a csúcsfények csak világosságban térnek el. A színt a `tint` adja. A ✱-gal jelölt kivétel saját színű marad. |
| Csempézhető (Cs) | Varrat nélkül ismétlődik a jelölt irányban (↔ vízszintes, ↕ függőleges, ✣ mindkettő). Kettő hatványa. |
| Maszk (M) | Szürkeárnyalatos kép, amelyet a shader olvas: fehér = teljes hatás, fekete = semmi. |
| Forgáspont | A képen belüli pixelben (x, y), a @2x képre értve. |
| Ideiglenes kép | Amíg a végleges kép nincs kész, a meglévő `assets/veh/*.svg` fájlokból raszterizált helyettesítő fut (a Pixi SVG-t is tud textúraként betölteni). Így a kódlépések nem várnak a grafikára. |
| Mappa | `assets/gfx/`. A PWA **nem** tölti elő (Canvas2D módban nem kell); a WebGL mód kéri, a `sw.js` futás közben eltárolja. Az APK-ba a `mobile/copy-web.js` mindet bemásolja. |

---

## A) Gép – 8 kép

| # | Fájl | Méret (px) | Típus | Mit vált ki | Mi vezérli |
|---|---|---|---|---|---|
| 1 | `mach_body.png` | 1168×288 | T | A géptest mind a 10 páncélszinten. | Szintenkénti `tint`; a test pixelkoordinátái a `THEMEDATA.MLAY` statikus rétegével egyeznek. |
| 2 | `mach_trim.png` | 1168×288 | ✱ saját szín | A sárgaréz oszlopok, szegecsek és sárga-fekete veszélycsíkok (az F szakasz anyagkontrasztja), mert ezeket nem szabad színezni. | Az 1. kép fölé kerül, ugyanabban a koordinátarendszerben. |
| 3 | `mach_dirt.png` | 1168×288 | M | Mindhárom koszfokozat egy képpel. | Az átlátszóság a gép koszossága (0…1). Szorzó keverés. |
| 4 | `track_link.png` | 64×64 | T, Cs ↔ | A lánctag. | UV-eltolás a lánc sebességével; a lánc pályája a `SUSP` görgői mentén. |
| 5 | `wheel_road.png` | 80×80 | T | Futó- és feszítőgörgő (ez utóbbi 1,1-szeres nagyítással). | Forgatás; a függőleges helyzet a `SUSP` rugóútjából. Forgáspont: (40, 40). |
| 6 | `wheel_sprocket.png` | 96×96 | T | A fogas hajtókerék. | Forgatás. Forgáspont: (48, 48). |
| 7 | `head_cone.png` | 192×192 | M (alfa) | A fúrófej oldalnézeti sziluettje, a csúcs jobbra néz. | A 8. kép maszkja. Forgáspont: a fej tövének közepe, (0, 96). |
| 8 | `head_flutes.png` | 128×64 | T, Cs ↔ | A spirális hornyok és élek egy teljes periódusa. A 16 forgásfázist és a 4 elmosott fázist egyetlen csík váltja ki. | UV-eltolás: `tilePosition.x = SPIN.ph / 2π · 128`. Nagy fordulaton elmosó szűrő (az F szakasz `DMAX` küszöbe szerint). A `tint` a fúrófej szintje szerint (`HD`, 10 szint). |

**A fej izzása** nem külön kép. A shader a 8. kép **világosságát** használja vágóél-maszknak: a fényes élek izzanak. A szín a vágóél hőmérsékletéből jön (`S.gm.ct`), ugyanazzal az ironbow skálával, mint a periszkópban.

## B) Kőzetrétegek – 11 csempézhető kép (512×512, ✣)

Mindegyik **saját színű**, nem tintázott alapkép, mert a rétegek anyaga is különbözik, nem csak a színe. A mélyebb rétegek izzását shader adja.

| # | Fájl | Réteg | Mélység | Mi legyen rajta (a szín irány, nem kötelező) |
|---|---|---|---|---|
| 9 | `layer_00_talaj.png` | Talaj | 0–3 m | Barna humusz, kavics, gyökérszálak (#7f4e1f) |
| 10 | `layer_01_uledek.png` | Üledék | 3–400 m | Rétegzett homok és agyag, vízszintes csíkokkal (#be964e) |
| 11 | `layer_02_uledekes_kozet.png` | Üledékes kőzet | 0,4–4 km | Mészkő/homokkő padok, kövületfoltok (#a9a98b) |
| 12 | `layer_03_granit.png` | Gránit, gneisz | 4–20 km | Szemcsés, földpátfoltos, gneiszsávos (#c46767) |
| 13 | `layer_04_bazalt.png` | Bazalt, gabbró | 20–35 km | Sötét, finom szemcsés, oszlopos repedések (#485165) |
| 14 | `layer_05_peridotit.png` | Felső köpeny | 35–410 km | Olivinzöld kristályszemcsék (#398231) |
| 15 | `layer_06_ringwoodit.png` | Átmeneti zóna | 410–660 km | Kékes, sűrű kristályszerkezet (#1f8da5) |
| 16 | `layer_07_bridgmanit.png` | Alsó köpeny | 0,66–2700 km | Vörösesbarna, izzó erezet (#c34c15) |
| 17 | `layer_08_d2.png` | D″ réteg | 2700–2890 km | Vörös, olvadékzsebekkel (#d42a13) |
| 18 | `layer_09_kulso_mag.png` | Külső mag | 2890–5150 km | Folyékony fém; a mozgást a 23. kép zajtextúrája adja (#ff9410) |
| 19 | `layer_10_belso_mag.png` | Belső mag | 5150–6371 km | Fehéresarany, kristályos vas (#ffde80) |

## C) Járat, barlang, effektek – 5 kép

| # | Fájl | Méret (px) | Típus | Mire való |
|---|---|---|---|---|
| 20 | `wall_cut.png` | 256×512 | T, Cs ↕ | A vágott járatfal és aknafal pereme. A réteg színére tintázva. |
| 21 | `cave_rock.png` | 512×512 | T, Cs ✣ | Barlangfal mind a 6 barlangtípushoz (art, fun, lake, cry, ali, hell), típusonként más `tint`-tel. A kristályokat egyelőre a Canvas2D rajzolja. |
| 22 | `vein_ore.png` | 256×256 | T, Cs ✣ | Az ércér erezete (`VEINS`). Az ásvány színére tintázva; az átlátszóságot a fokozat (`g`) adja. |
| 23 | `fx_noise.png` | 256×256 | M, Cs ✣ | Egy közös zajtextúra három shaderhez: a víz hullámzásához, a láva és a külső mag folyásához, valamint a hőremegéshez. Mindhárom ugyanezt torzítja UV-eltolással. |
| 24 | `fx_atlas.png` | 256×256 | atlasz + JSON | A részecskék egy atlaszban. Az atlasz tartalmát lásd lent. |

Az `fx_atlas.png` tartalma:
- **szikracsík** 16×64, additív keveréssel;
- **4 kőzetszemcse**, egyenként 16×16, tintázva;
- **porfelhő** 4 kockában, egyenként 64×64;
- **lágy füst** 128×128;
- **radiális ragyogás** 64×64.

A szemcséket és szikrákat a meglévő `DFX` pool vezérli, előre lefoglalt spritekkel.

---

## Átvett képek állapota (3–4. lépés)

| Kép | Állapot | Előfeldolgozás |
|---|---|---|
| 9–19. `layer_00…10_*.png` | ✅ beépítve | 2048² JPG → 512² PNG, körbeforduló kicsinyítés (a szél pontosan illeszkedik). |
| 20. `wall_cut.png` | ✅ beépítve | A szürke (128) háttér átlátszó lett (a két szélről összefüggő tartomány, 1 px-es lágy perem, színkifutás). A felső–alsó 24 sor átkeverve (függőleges csempézés). 256×512 RGBA. A teljes kőoszlop; a sáv a jobb felét használja (`GWDATA.WALL_HALF`). |
| 23. `fx_noise.png` | ✅ beépítve | Szürke → három csatorna: R = eredeti, G = fél periódussal eltolt, B = transzponált (független torzítás x/y irányban). Átlag 128, szórás 42. 256². |
| 21. `cave_rock.png` | ✅ beépítve | 2048² JPG → 512² szürke RGBA (tintázható, barlangtípusonként `CAVE_TINT`). |
| 22. `vein_ore.png` | ✅ beépítve | 2048² JPG → 256² RGBA. Az erek világossága adja az átlátszatlanságot (a meddő kőzet félig átlátszó), a keresztmetszet (y) széle felé elhalványul; x-ben csempézhető. |
| 1–3. `mach_body/trim/dirt.png` | ✅ beépítve | 4096×1024 → 1168×288 (64 px/m, bal felső sarok −14,6 m; −3,75 m), premultiplikált kicsinyítés. A test tint-je szorzó: fehér + 12% szintszín (a kép maga a sötét acél). |
| 4. `track_link.png` | ✅ beépítve | 2048² (2 szem, vízszintesen varratmentes) → 64². |
| 5–6. `wheel_road.png`, `wheel_sprocket.png` | ✅ beépítve | → 80², 96²; a forgáspont és a sugár a `GMDATA`-ban mérve (hajtókerék: 48; 48,2 px, R 46 px). |
| 7. `head_cone.png` | ✅ beépítve | A fehér sziluett tiszta alfa-maszk lett (RGB = fehér, alfa = sziluett), talp a bal szélen, függőlegesen középre; 192². |
| 8. `head_flutes.png` | ✅ beépítve | 1450×726 JPG: a vízszintes periódus 725 px → a teljes kép 2 periódus, varratmentes → 128×64. |
| 24. `fx_atlas.png` | ✅ beépítve | A 2048² lapból 256² atlasz; a cellák a `FXDATA.FR` táblában (a JSON helyett befagyasztott adatmodul): szikra 16×64, 4 szemcse 16², ragyogás 64², 4 porfázis 64², füst 128². |

## Ami ezzel a 24 képpel már elindítható (a specifikáció 7. pontjának 3–6. lépése)

- **3–4. lépés (kőzet és járatok):**
  - rétegenként TilingSprite (9–19. kép), a vágott fal (20.), a barlangok (21.) és az erek (22.);
  - a víz és a láva shaderrel (23.).
- **5. lépés (gép):**
  - test, díszítés és kosz (1–3.), lánc és kerekek (4–6.);
  - forgó fej UV-eltolással és izzás-shaderrel (7–8.).
- **6. lépés (részecskék):** az atlasz (24.), ParticleContainerben.

## Tudatosan kimarad (későbbi kör)

- **Felszín és háttér:** talajsáv, fűszél, hegyek, fenyők, felhők, hold.
- **Bázis épületei és járművei:** műhely, trafó, iroda, silók, szalag, daru, fúrótorony, mozdony, vagonok, munkások.
- **Gép-kiegészítők:**
  - hajtásonkénti kipufogó és kazán;
  - sérülésréteg (eddig a Canvas2D rajzolja ráhelyezve);
  - lámpatest (a fénycsóva amúgy is shader).
- **Leletikonok és a vezérlőhíd díszítőelemei.**
