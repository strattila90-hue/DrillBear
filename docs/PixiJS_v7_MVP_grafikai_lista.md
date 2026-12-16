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

---

# 7. lépés – felszín, égbolt és bázis: MVP-lista (11 PNG, 25–35.)

A specifikáció 3–4. pontja kb. 60 képet ír le. Ez a lista **11 képre** szűkíti. Ehhez négy dolgot a GPU, illetve a kód vállal át:
- **`tint`**: napszak, szint, generáció és anyag színezése;
- **ismétlés**: `TilingSprite`, illetve a domborzatot követő `SimpleRope`;
- **egyszerű téglalapok**: oszlop, sín, beton, kerítés, kötél, tábla. Ezek a `Texture.WHITE` tintázva, nem kép;
- **feliratok**: Pixi `Text`, mert magyar és angol is kell.

A közös előírások ugyanazok, mint fent: csak @2x, 1 m = 64 px, PNG-32, előre szorzott alfa, 2 px kifutó perem.

## Méretalap (a mostani Canvas2D rajzból mérve, K = 10 px/m)

| Elem | Forrás | Valós méret | @2x |
|---|---|---|---|
| Műhely | `index.html` (felszín) | 22 × 9 m fal + fűrészfogas tető 11 m-ig; kémény 1,4 × 6 m; 4 ablak 2,4 × 1,8 m; kapu 5,2 × 4,5 m | csempékből és alkatrészekből |
| Üzemanyag-tartály | `index.html` | 5,6 m + 2 × 0,5 m véglap, Ø 2,6 m | 424×176 |
| Lámpaoszlop | `surface.js`, `index.html` | 7,5–7,8 m, kar 1,6–1,8 m | oszlop: WHITE; lámpafej: 128×32 |
| Trafóállomás | `surface.js` | kerítés 9,2 × 2,6 m; transzformátor 3 × 2,4 m, szigetelőkkel 4,8 m magas; rácsos oszlop 9,4 m, kereszttartó 2,8 m | lásd 34–35. |
| Vizsgálati központ | `surface.js` | utánfutó 13 × 4,4 m; 2. szint modul 8 × 3 m; parabolaantenna kb. 2,6 m | csempékből és alkatrészekből |
| Indítóállás (portáldaru) | `pad.js` | 32 × 19 m; lábak ±11,5 m, 16,6 m magasak | csempékből és alkatrészekből (egy kép 2048×1216 lenne) |
| SG-3 fúróállomás | `rig.js` | csarnok 6 × 2,6 m; szivattyúház 3 × 1,5 m; torony 7,4–12+ m | csempékből |
| Depó (oldalnézet) | `depot.js` | csarnok 11 × 5,4 m, tető 7,4 m-ig; vagon 3,4 × 1,8 m; mozdony 4,4 m | lásd 33. és 35. |
| Fenyők | `index.html` | 6–12 m | 256×512 (8 m), ×0,75…1,5 |
| Ember | `index.html` | 1,8 m | 96×128 cella |
| Hegyek és erdősáv | `THEMEDATA.HSKY` | **képernyő-képpont** (parallaxis, nem méter): far 150, mt 190, wood 104, pine 78 px; csempe 1200 px; DP 2 | 512, illetve 256 magas |

## A képek

| # | Fájl | Méret (px) | Típus | Mit vált ki | Mi vezérli / mi legyen rajta |
|---|---|---|---|---|---|
| 25 | `sky_ridge.png` | 1024×512 | T, Cs ↔ | Mindkét hegyréteg (**far** és **mt**): egy kép, két léptékkel (0,59 és 0,74), két `tint`-tel és eltolással. | Hegygerinc-sziluett középszürkében, a hósapka és a sziklapárkány csak világosságban tér el. Alul a köd a kódból jön (függőleges színátmenet, nem kép). |
| 26 | `sky_treeline.png` | 1024×256 | T, Cs ↔ | Mindkét erdősáv (**wood** és **pine**), két léptékkel és `tint`-tel. A `PINES` / `WOODS` fákat egyenként ma rajzoló ciklus elmarad. | Sűrű fenyves sziluettje, fogazott felső éllel, alul tömör. |
| 27 | `sky_clouds.png` | 1024×512 | T, atlasz 2×2 | 4 felhő, egyenként 512×256. Vihar, alkony és éjszaka csak `tint` és alfa. | Lágy szélű, fehér, gomolyos felhők; háttér átlátszó. |
| 28 | `sky_moon.png` | 256×256 | ✱ saját szín | A hold. A **nap** nem kép: az `fx_atlas` ragyogás-cellája sárgára tintázva, additív keveréssel. | Kráteres telihold, átlátszó háttérrel. A fázist a kód maszkolja, ahogy most a C2D. |
| 29 | `ground_turf.png` | 512×256 | ✱, Cs ↔ | A felszíni talajsáv **és** a fűszél egy képben (8 × 4 m). `SimpleRope` mentén követi a dombokat (`HILL.E`). Az alja a `layer_00_talaj` (9.) csempéjébe fut. | Felső 64 px fűszél, átlátszó tetővel; alatta humusz és kavics. A sár és a nyár közti váltás `tint`. A **hóréteg** nem új kép: fehér `Rope` az `fx_noise` (23.) maszkjával. |
| 30 | `rail_track.png` | 128×64 | ✱, Cs ↔ | A depóvágány: egy talpfa két sínnel és ágyazattal. `SimpleRope` a terepen; a csempe 1,6 m-re nyúlik, mint most. | Oldalnézet: barna talpfa, acélsín, kavicságy. |
| 31 | `tree_pine.png` | 256×512 | T | Minden fenyő (6–12 m): léptékkel (×0,75…1,5), tükrözéssel és a 3 fenyőpaletta `tint`-jével. Forgáspont: (128, 504). | Egy fenyő középszürkében, ágszél-fogakkal, törzzsel. |
| 32 | `bld_brick.png` | 256×256 | ✱, Cs ✣ | A műhely téglafala (22 × 9 m, `TilingSprite`). Az éjszakai sötétítés a konténer `tint`-je, nem külön fátyol. | Vörösbarna tégla, sötét fuga. Egy tégla kb. 72×32 px, 8 sor. |
| 33 | `bld_panel.png` | 256×256 | T, Cs ✣ | **Minden fém burkolat**, mindig `tint`-tel: <br>– műhelytető (Graphics `beginTextureFill`); <br>– depócsarnok; <br>– trafóház; <br>– fúrócsarnok (piros) és szivattyúház (kék); <br>– labor-utánfutó és 2. szintű modul (fehér); <br>– vagonok és mozdony (generációnként). | Függőleges bordás trapézlemez középszürkében, finom kopással és szegecssorral. |
| 34 | `bld_lattice.png` | 64×128 | T, Cs ↕ (↔ elforgatva) | **Minden rácsos acélszerkezet**, 1 × 2 m-es szakaszokból: <br>– trafóoszlop (9,4 m); <br>– fúrótorony (7–12+ m), a piros-fehér sávok szakaszonként váltott `tint`-tel; <br>– a portáldaru két lába (16,6 m) és 30 m-es gerendája (90°-kal elforgatva). <br>A torony elkeskenyedését a `SimplePlane` csúcsainak összehúzása adja. | Két függőleges öv, X-merevítés, átlátszó hézagok. |
| 35 | `base_parts.png` | 1024×1024 | atlasz + adatmodul | Minden egyedi alkatrész egy lapon. Tartalmát lásd lent. | A cellák helye befagyasztott adatmodulban lesz, mint az `FXDATA.FR`. |

A `base_parts.png` atlasz cellái (@2x px, a valós méretből számolva):

| Cella | Méret | Felhasználás |
|---|---|---|
| ablak (keret + üveg) | 160×128 | műhely, labor, iroda, fúrócsarnok |
| gördülőkapu | 336×288 | műhely, depó |
| ajtó | 112×208 | labor, szivattyúház |
| kémény sapkával | 96×384 | műhely |
| üzemanyag-tartály | 432×176 | bázis (T, a „ÜZEMANYAG” felirat Pixi `Text`) |
| transzformátor szigetelőkkel | 304×312 | trafó (L ≥ 2: második példány ×0,85) |
| szigetelő | 24×40 | trafóoszlop kereszttartója (3×) |
| lámpafej | 128×32 | utcai lámpák, trafó fényszóró |
| klímaegység | 168×64 | labor teteje |
| parabolaantenna | 168×104 | labor 3. szint (forgatva) |
| napelem | 128×52 | labor 2. szint |
| figyelmeztető tábla ⚡ | 104×96 | trafó |
| mintatároló állvány | 224×168 | labor |
| kerék Ø 1,6 m | 104×104 | utánfutó, vagon, mozdony (forgatva, T) |
| vagon-alváz | 224×128 | depó vonat (T); a felépítmény a 33. kép |
| mozdony | 288×176 | depó vonat (T, generációnként tint) |
| rakomány-kupac | 208×40 | vagonok, depó készlet (ásványszínre T; töltöttség = `scale.y`) |
| darufülke | 240×192 | portáldaru |
| futómacska | 192×96 | portáldaru |
| horogblokk | 64×104 | portáldaru (kötél: WHITE) |
| ember + sisak külön | 2 × 48×128 | a felszíni munkás (1,8 m); a sisak cella T |
| 2 kő, 2 fűcsomó | 4 × 64×64 | talaj-dekor (T) |

A cellák összterülete kb. 0,5 Mpx, így bőven elfér 2 px térközzel. **Az alkatrészeket külön PNG-ként is elküldheted** a fenti méretekben: az atlaszba csomagolást és a cellatáblát én elkészítem.

## Ami nem lesz kép (0 PNG)

| Elem | Megoldás |
|---|---|
| Égbolt, napszak, köd | Színátmenet-shader (a mostani `hd2dsky` logikája); a köd 1×256-os, kódból generált textúra. |
| Nap, eső, hó, villám | `fx_atlas` (24.): ragyogás-, szikra- és porcella tintázva, ParticleContainerben. |
| Hóréteg a talajon | Fehér `Rope` az `fx_noise` (23.) maszkjával. |
| Sárga-fekete veszélycsík, beton, kerítés, oszlopok, sín a felszíni gödörben, kötél, légvezeték | `Texture.WHITE` + `tint`, illetve kódból rajzolt 64×16-os csíkcsempe (indulásnál egyszer). |
| Feliratok (DRILL UP MŰHELY, INDÍTÓÁLLÁS, VIZSGÁLATI KÖZPONT, ÜZEMANYAG) | Pixi `Text`, egyszer rajzolva, nyelvváltáskor újra (HU/EN). |
| Ablakfény éjjel, lámpák fénye | Az `fx_atlas` ragyogása additív keveréssel és meleg `tint`-tel; az ablak üvege tintázva. |

## Teljesítmény és memória

| Szempont | Érték |
|---|---|
| Textúramemória (nyers) | kb. **10,6 MB**: 25. és 27. 2–2 MB; 26. 1 MB; 35. 4 MB; a többi együtt kb. 1,6 MB |
| Textúramemória mipmappel | kb. 14 MB |
| A gép- és kőzetképekkel együtt | jóval a 64 MB-os mobilkeret alatt |

**Rajzolási hívások.** A statikus épületek egy-egy `RenderTexture`-be sülnek, és csak szint-, téma- vagy nyelvváltáskor sülnek újra. Képkockánként így:
- épületenként 1 sprite;
- egy additív fényréteg;
- a mozgó elemek: vonat, daru, csapadék, lámpák villogása.

A hegyek és az erdősáv 4 `TilingSprite`, a talaj 1–2 `Rope`.

## Ebben a lépésben nem mozdul (marad Canvas2D)

- **Az izometrikus depó-dioráma** (`hd2ddepot` / `hd2dloco` / `hd2dplant` / `hd2dbulk`, külön vászon, `DG.paint`): más vetítésű képek kellenének hozzá, és a mozdulatlan része már most gyorsítótárazott kép. Ez külön, későbbi kör (7b).
- **A munkás-animációk** (áll / sétál / dolgozik) ugyanezért: azok a depóban vannak. A felszínen egyetlen álló alak van.
- **A gép rátétjei** a mostani megosztás szerint, a vezérlőhíd és a HUD.

## Átvett képek állapota (7. lépés, 25–35.)

Mind a 11 kép az `assets/gfx/` alatt van. Az adatok (fájlnevek, méretek, erősítés, cellatábla) a `data/gfxsurf.js` befagyasztott `GSDATA` moduljában. A Z74 teszt minden PNG méretét ehhez méri.

**A tint szorzó.** A szürke képek ezért `GAIN`-t kapnak: célszín × (1 / a kép átlagos világossága).
- Ahol egy csatorna 255 fölé menne:
  - az égbolt-rétegeknél egy additív „emelő” TilingSprite viszi a túlcsorduló részt, így a színárnyalat pontosan megmarad;
  - másutt arányos csökkentés történik (`GSURF.gainH`).

| Kép | Állapot | Előfeldolgozás |
|---|---|---|
| 25. `sky_ridge.png` | ✅ beépítve | 1024×512, 2 periódus. Premultiplikált LANCZOS-kicsinyítés körbeforduló kitöltéssel, színkifutás. Átlag-világosság 0,445. A felső 4 CSS px átlátszó sávot a TilingSprite kihagyja (`SKY_TILE_PAD`), hogy a REPEAT-szűrés ne húzzon vonalat. |
| 26. `sky_treeline.png` | ✅ beépítve | 1024×256, átlag 0,361. A „wood” réteg a köd színével keverve (`SKY_HAZE_MIX`). |
| 27. `sky_clouds.png` | ✅ beépítve | 1024×512 = 2×2 cella, egyenként 512×256 (`CLOUD_CELL`). |
| 28. `sky_moon.png` | ✅ beépítve | A 2048-as forrás korongja (középpont 1024; 1024,3, R 845) 256²-re vágva. A külső derengés eltávolítva: azt a C2D `HSKY.orb` rajzolja (`glowOnly`). A sarlót egységsugarú sokszög-maszk adja (`MOON_HOLE`). |
| 29. `ground_turf.png` | ✅ beépítve | 512×256, a fű teteje a 94., a talaj a 145. sorban (`TURF_GND_V`). A háló UV-ja ±1,5/256 tartalékkal indul (`UV_EPS`), hogy a REPEAT-szűrés ne húzzon vonalat. |
| 30. `rail_track.png` | ✅ beépítve, **eltérés: 128×256** | Nem 128×64: a forrás arányát megtartottam, így a talpfa nem lapul el. A forrásban a talpfák periódusa 241 px. A vágás x = 597-től indul, a varratnál 24 px átkeveréssel. A sínfej a 3. sorban van, az alsó 35% átlátszóba fut. |
| 31. `tree_pine.png` | ✅ beépítve | 256×512, a tartalom a 9–505. sorban; a talppont `PINE_BASE_V` = 505/512. Átlag 0,327. |
| 32. `bld_brick.png` | ✅ beépítve | 256², varratmentes, 6 m-es csempe (`BRICK_M`). |
| 33. `bld_panel.png` | ✅ beépítve | 256², varratmentes, átlag 0,503, 4 m-es csempe. Ezt kapja a műhelytető (`beginTextureFill`) és a depócsarnok. |
| 34. `bld_lattice.png` | ✅ beépítve, **eltérés: 128×256** | Nem 64×128: a forrásból 3 mező, gerendától gerendáig vágva (a 9–1402. sor), így függőlegesen varratmentes. Átlag 0,416. |
| 35. `base_parts.png` | ✅ beépítve | A feltöltött 5×5-ös webp 24 elemét egyenként vágtam ki (már átlátszók). Mind valós méretre skálázva, egységesen ≈ 60 px/m-rel (0,941 × 64 px/m). Becsomagolva 1024²-be, 2 px térközzel. A cellatábla a `GSDATA.PARTS`: `[x, y, w, h px, w m, h m]`. |

**A `GSDATA.PARTS` cellái**

| Cella | Hol használja a kód |
|---|---|
| `chimney`, `win`, `door` | Műhely (sütve). Éjjel, ha a műhely be van kapcsolva, az ablak és az ajtó meleg tint-et kap. |
| `boiler` | Üzemanyag-tartály (sütve, ÜZEMANYAG / FUEL felirattal). |
| `trafo` | Trafó (sütve; L ≥ 2: második ×0,85). |
| `hopper` + `pebbles`, `loco` | Depó vonat (rakomány, ha tele). |
| `crate`, `barrel`, `worker` | Díszek és a felszíni munkás. |
| `silo`, `cab`, `ladder`, `cabinet`, `arch`, `rock1`/`rock2`, `hook`, `wheel`, `flood`, `vent`, `flatcar`, `caster` | Az atlaszban vannak, a kód még nem használja őket. A 7b körhöz (daru, labor, depó) és későbbi díszekhez valók. |

**Sütés.** A műhely, a tartály, a trafó és a depócsarnok egy-egy `RenderTexture`-be sül. A felbontás a képernyőhöz illő lépcső (`BAKE_PPM` 12/24/48/96 px/m), legfeljebb 2× kicsinyítéssel, így a felirat éles.

Újrasütés csak ezeknél történik:
- lámpaváltás (a műhely ablakai);
- trafószint (1 ↔ 2+);
- nyelvváltás (feliratok);
- sütési lépcső (nagy zoomváltás);
- új Pixi-példány.

Az újrasütés a meglévő RenderTexture-t méretezi át.

---

# 7b kör – maradék oldalnézeti építmények és az izometrikus depó: MVP-lista (12 PNG, 36–47.)

## A) Oldalnézet: labor, portáldaru, fúrótorony – **0 új kép**

Mindhárom a meglévő `bld_panel` (33.), `bld_lattice` (34.) és `base_parts` (35.) képekből rakható össze. A mozdulatlan részük a 7. lépés módján egyszer kész textúrába sül, a mozgó részek képkockánkénti spriteok.

**Labor** (`surface.js` `SRF.lab`, 26 m, 13 m-es utánfutó, 1–3. szint) – sütés kulcsa: szint, lámpa, nyelv.

| Elem | Kép |
|---|---|
| Test (fehér) | `bld_panel` (tint `#e9edf0`) |
| Kék és sárga sáv | `WHITE` + tint |
| Ablakok (4, illetve 3 a 2. szinten) | `base_parts.win` |
| Ajtó | `cabinet` |
| Kerekek | `wheel` (×0,5) |
| Kitámasztó lábak, vonórúd | `WHITE` |
| Klíma | `vent` |
| Antenna | `WHITE` |
| Napelemek (2. szint) | `bld_panel`, sötétkék tint |
| Parabolaantenna (3. szint) | Graphics-ellipszis, egyszer sütve; a lassú billegés a sprite forgatása |
| Mintatároló állvány | `WHITE` + `crate` |
| „Építés alatt” | sárga `bld_lattice`-állvány + Graphics-bóják |
| Felirat (VIZSGÁLATI KÖZPONT / RESEARCH CENTER) | `Text` |

**Portáldaru** (`pad.js`, 2 × 16,6 m-es láb, 30 m-es gerenda) – sütés kulcsa: nyelv.

| Elem | Kép |
|---|---|
| Lábak | `bld_lattice`, sárga tint |
| Gerenda | `bld_lattice`, 90°-kal elforgatva |
| Fülke | `base_parts.cab` |
| Futómacska | `caster` |
| Horog | `hook` |
| Kötél | `WHITE` |
| Veszélycsík | egyszer, kódból generált 64×16-os csempe |
| Betonlap | `bld_panel`, szürke |
| Tábla | `Text` |
| Futómacska, horog | **mozgó** sprite |
| Villogó lámpák, fülkefény | C2D (mint most) |

**Fúrótorony** (`rig.js`, 56 m, szintenként magasodik) – sütés kulcsa: szint, nyelv, lámpa.

| Elem | Kép |
|---|---|
| Fúrócsarnok | `bld_panel`, piros |
| Szivattyúház | `bld_panel`, kék |
| Ablakok | `win` |
| Torony | `bld_lattice` egy 4 csúcsú `SimplePlane`-en (felfelé keskenyedik) |
| Piros-fehér sávok | `WHITE` + tint |
| Koronablokk | `caster` |
| Mozgó horogblokk | `hook`, **mozgó** sprite |
| Gőz | `fx_atlas` füst |
| Felirat („SG-3 · típus”) | `Text` |
| Építhető állapot | szaggatott keret, Graphics |

## B) Izometrikus depó-dioráma – 12 új kép

> **Végleges vetítés (7b-4): 2:1 dimetria (26,565°), 32 px/m.** A 7b-1-ben felmerült 4:3-as változatot elvetettük; minden izometrikus kép – a 7b-3-ban átvett acél garatos kocsi és nagysebességű mozdony is – erre a rácsra van igazítva. A rácsos QA-lap minden elemet együtt mutat.

### Vetítés (minden izometrikus képre kötelező)

- **2:1 dimetrikus pixel-art izometria**, a mostani `hd2ddepot.js` vetítése.
  - A két talajtengely a vízszinteshez képest **±26,565°** (atan ½): 2 px vízszintes lépésre 1 px függőleges jut.
  - A világ **x** tengelye a képen jobbra-le, az **y** tengelye balra-le fut; a **z** függőlegesen fel.
- **Lépték @2x: s = 32 px/m.**
  - A talajtengely mentén 1 m = 32 px vízszintesen + 16 px függőlegesen.
  - Függőlegesen 1 m = 32 px.
  - Egy dx × dy × dz méteres doboz befoglaló mérete: szélesség (dx+dy)·32 px, magasság (dx+dy)·16 + dz·32 px.
- **Fény balról-felülről**, mint most:
  - a teteje a legvilágosabb;
  - a bal-elülső (y felőli) oldal középtónus;
  - a jobb-elülső (x felőli) oldal sötét.
  - Vetett árnyék ne legyen a képen: azt a kód rajzolja.
- **Háttér átlátszó.**
- **Talppont:** a kép alján, a jelzett ponton. A pontos koordinátát az előfeldolgozáskor mérem be; a vetítési szögtől való kis eltérést nyírással korrigálom.
- **Színek:** ahol „T” áll, középszürke vagy semleges legyen (a kód tintázza). A többi saját színű.

**Kép = fallap.** Az épületek falai, tetői és a konténerek nem kapnak külön izometrikus képet: dobozok, amelyek lapjaira a kód affin hálóval feszíti rá a meglévő `bld_brick`, `bld_panel` vagy egy új sík csempét, lapállásonként más tinttel. Így az izometria pontos, és a képek oldalnézetben is újra felhasználhatók.

### A képek

| # | Fájl | Méret (px) | Típus | Mit vált ki | Mi legyen rajta |
|---|---|---|---|---|---|
| 36 | `iso_ground.png` | 1024×256 | ✱, 4 cella 256², Cs ✣ | Talaj: fű, döngölt föld, betonlap (a fugákkal), zúzottkő ágyazat. A kód a gyémánt alakú telekre feszíti. | **Felülnézet, nem izometrikus**, cellánként 4 × 4 m, varratmentes. |
| 37 | `bld_wood.png` | 256×256 | T, Cs ✣ | Az iroda faburkolata, a fa kocsi oldala, a mintatároló állvány. Az oldalnézetben is használható. | Függőleges deszkaburkolat, sík (nem izometrikus), 4 m-es csempe. |
| 38 | `bld_roof.png` | 256×256 | T, Cs ✣ | A műhely (palaszürke) és az iroda (barna) nyeregteteje; a tint adja a színt. | Zsindely- vagy cseréptető, sík felülnézet, a sorok vízszintesek. 4 m-es csempe. |
| 39 | `iso_belt.png` | 256×64 | ✱, Cs ↔ | A szállítószalag gumiszalagja. A futását a kód az UV eltolásával adja (Nyugodt képben áll). | Felülnézet a szalagra, hosszirányban varratmentes: fekete gumi, V-alakú bordák, 1,6 m széles. |
| 40 | `iso_pile.png` | 256×192 | T | A szalag végén növő halom. A magasság `scale.y`, a szín az anyagé (tint). | Izometrikus, kerek kúp laza zúzottkőből, kb. 35°-os rézsűvel. Világos középszürke; a talp 2:1-es ellipszis. |
| 41 | `iso_mach.png` | 640×480 | ✱ | A betonplacc fúrógépe (13 × 6 × ~5,5 m). Ma a `machine()` rajzolja dobozokból. | A gép **hossztengelye a világ x tengelyén**: a képen balról-fentről jobbra-le fut, 26,565°-ban. A bal-elülső hosszoldala látszik, a fúrófej jobbra-lent van. Réz és sárgaréz, lánctalppal. |
| 42 | `iso_loco.png` | 2048×768 | ✱, 8 cella 512×384 | A mozdony 8 generációja (`HDEP.LOCOT` sorrendben). | Lásd lent. |
| 43 | `iso_wagon.png` | 640×256 | 2 cella 320×256 | 0: acél nyitott kocsi (**T**: piros és kék a tintből); 1: fa nyitott kocsi. | Ugyanaz az állás, mint a mozdonyé. Hossz 5,9 m, szélesség 2,6 m, magasság 2,4 m. **Kerekek nélkül**, felül nyitott, üres: a rakományt a kód tölti. |
| 44 | `iso_plant.png` | 1024×512 | ✱, 3 cella | A szalag gépei (`hd2dplant`): feladó garat (~3 × 3 × 3,5 m, 320×320), törő-osztályozó (~4 × 3 × 3 m, 384×320), hajtófej (~2,5 m³, 256×256). | Szürke acélház szegecsekkel, sárgaréz peremmel, sárga-fekete csíkkal, a szalag (x) irányában. A **lendkerék és a szíjtárcsa nélkül**: azokat a kód forgatja (`base_parts.wheel` nyírva). |
| 45 | `iso_worker.png` | 512×256 | ✱, 8 × 2 cella, 64×128 | A depó munkásai (6 ingajárat). | Lásd lent. |
| 46 | `iso_props.png` | 512×512 | ✱, atlasz | Lombos fa (192×256), lámpaoszlop 5 m (64×192), kerítéselem x- és y-irányban (2 × 128×96), markoló nyitva és zárva (2 × 96×96). | Izometrikus, a fenti vetítéssel. A fenyő a meglévő `tree_pine`. |
| 47 | `iso_crate.png` | 256×128 | ✱, 2 cella 128² | Ládarakás és hordócsoport a műhely és az iroda mellé. | Izometrikus kis díszek. |

**A mozdonyok (42.).**
- Állás: a **hossztengely a világ y tengelyén** fut. A képen balról-lentről jobbra-fel emelkedik, 26,565°-ban; az **orr jobbra-fent** van. A jobb-elülső hosszoldal látszik.
- Generációk és hosszak:

  | # | Típus | Hossz |
  |---|---|---|
  | 0 | rozsdás tolató gőzös | 7,6 m |
  | 1 | tenderes gőzös | 10,4 m |
  | 2 | expressz-gőzös | 11,6 m |
  | 3 | dízel tolató | 8,4 m |
  | 4 | fővonali dízel | 10,6 m |
  | 5 | villanymozdony (felengedett áramszedővel) | 10,2 m |
  | 6 | nagysebességű | 11,6 m |
  | 7 | fúziós lebegő | 11 m |

- Szélesség 3 m, magasság ≤ 4,6 m.
- **A hajtókerekek és a rudazat nélkül**, csak sötét kerékívekkel. Ezeket a kód forgatja, ahogy most (`base_parts.wheel` + rúd-spriteok az oldal síkjába nyírva).
- A füst és a gőz nem kell a képre: azt az `fx_atlas` adja.

**A munkások (45.).**
- Egy kb. 1,8 m-es alak (≈ 58 px + sisak), a talppont minden cellában (32, 120).
- 0. sor: **felénk** sétál (balra-le néz). 1. sor: **tőlünk** sétál (jobbra-fel néz). A másik két átló a vízszintes tükrözés.
- Oszlopok:

  | Oszlop | Tartalom |
  |---|---|
  | 0 | áll |
  | 1–4 | séta-fázisok |
  | 5 | lapátol |
  | 6 | csavarkulccsal dolgozik |
  | 7 | integet |

- Narancs munkaruha, sárga sisak. A peremfény és az árnyék a kódé.

**Ami nem lesz kép a depóban:**

| Elem | Megoldás |
|---|---|
| Műhely, iroda | dobozok `bld_brick` / `bld_wood` / `bld_roof` lapokkal |
| Konténerek | `bld_panel`, a 4 szín tint |
| Ablakok, kapuk | `base_parts.win` / `door`, nyírva; éjjel meleg tint + additív derengés |
| Toronydaru tornya | `bld_lattice` a két látható lapon |
| Gém | `bld_lattice` egy függőleges síkban. A sík az elfordulással (θ) együtt forog; a 4 csúcsát képkockánként a kód számolja, foglalás nélkül. |
| Sínek | `rail_track` a talajra feszítve |
| Fenyők | `tree_pine` |
| Lámpafény, ablakfény, gőz, füst | `fx_atlas` |
| Ércrögök a szalagon | `fx_atlas` szemcse |
| Feliratok és címkék | `Text` / C2D, mint most |

### Teljesítmény és memória

- Az új képek nyersen kb. **15 MB** (a 42. maga 6,3 MB), mipmappel kb. 20 MB.
- **A depó-képek csak a depó első megnyitásakor töltődnek be.**
- A depó mozdulatlan rétege (talaj, épületek, konténerek, fák) egy `RenderTexture`-be sül. Újrasütés csak szint-, nyelv-, lámpa- vagy méretváltáskor történik, mint most a C2D gyorsítótár.
- Képkockánként csak a mozgó elemek frissülnek: szalag, vonat és kerekek, daru, munkások, gőz, fények.
- A depó külön vászon (`DG`), ezért a Pixi-kép ide külön beillesztéssel kerül.
- Pixi nélkül, illetve amíg nincs meg mind a 12 kép, a mostani C2D-dioráma marad.

### Elfogadási feltételek (a képek átvételekor, a bekötés előtt)

**Szögtűrés.** A talajélek meredekségét képenként legalább 3 hosszú élen mérem.
- A cél 0,5 (26,565°).
- **±1°-on belül** (meredekség 0,482–0,518) nyírással korrigálok. A nyírás legfeljebb ~1,8%-os vízszintes elcsúszás, a részleteken nem látszik.
- **±1° és ±2,5° között** csak akkor fogadom el, ha a rácsos ellenőrző képen a varrat és a részletek is rendben vannak.
- **±2,5° fölött** a képet újrageneráltatom: nem nyírok.
- A felülnézeti csempéknél (36–39.) a varratmentességet 3×3-as ismétléssel ellenőrzöm.

**Rácsos ellenőrző kép.** Minden izometrikus képről készül egy QA-lap a korrekció előtt és után:
- 1 m-es, 2:1-es izometrikus rács ráfektetve;
- a mért talppont;
- a befoglaló doboz (dx, dy, dz).

A képet csak a QA-lap jóváhagyása után kötöm be.

**Munkás tükrözése (45.).** A tükrözött átlókon a fényirány és a szerszámot tartó kéz is megfordul.
- A QA-képen külön ellenőrzöm.
- Ha elüt, a tükrözött sorok helyett 2 külön sort kérek (a kép 512×512-re nő).

**Nyírt kerekek.** Az y–z síkban álló kör vetülete pontosan egy affin ellipszis. Így a nyírt `base_parts.wheel` a vetítés szerint helyes, de a kerék rajzolt mélysége (agy, peremvastagság) nem.
- Előtte–utána képen hagyandó jóvá.
- Ha nem meggyőző, egy kis `iso_wheel.png` (4 forgásfázis, 128×32) pótolja.

**Memória.**
- A depó-képek a depó bezárása után 60 mp-cel felszabadulnak.
- Gyenge GPU-n (`Gov.q` ≤ 1) a mozdonyatlasz fél felbontással töltődik (1024×384, 1,6 MB).
- A végleges döntés a v7.0 előtti valós mobilos mérésen születik.

**Éjszakai ablakfény.**
- A derengés nem villog.
- Nyugodt képben (CALM) az alfája a felére csökken, és nincs pulzálás.
- Lámpaváltáskor csak az érintett épület sül újra. Ezt teszt rögzíti.

**Nap láthatósága.**
- A gerinc alacsonyítása a kamera-nagyítás sima (smoothstep) függvénye, ugrás nélkül.
- Közeli kamerán (zoom ≥ 1) pontosan változatlan.
- Folytonosság-teszt: a nagyítást finom lépésekben végigléptetve egy lépésen belül sincs ugrás.

## Átvett képek és megvalósítás állapota (7b-2, 7b-3)

**Új depó-járművek (7b-3)** – a felhasználó két képéből, a fenti módszerrel (alfa-tisztítás, affin szögkorrekció, LANCZOS 32 px/m):

| Kép | Hely | Mért élszög a korrekció után | Korrekció |
|---|---|---|---|
| Acél garatos kocsi | `iso_wagon.png` 0. cella (`GDDATA.WAGON[0]`) | 26,4° / 25,9° | nyújtás 1,072, nyírás −0,002 |
| Nagysebességű mozdony | `iso_loco.png` 6. cella (`LOCO[6]`, `WHEELS[6]` 4 tengely) | 26,3° / 26,0° | nyújtás 1,025, nyírás −0,011; a beégett fényszóró-derengés eltávolítva |

Mindkettő ±1°-on belül van; a rácsos QA-lap a 7b-3 átadásban.

**Egyéb 7b-3 döntések:**
- `iso_mach` (mach3): 0,88-szoros méret (`GDDATA.MACH_K`), a lenyomat közepére igazítva; a talppont nem mozdul.
- Kerekek: a nyírt `base_parts.wheel` `WHEEL_TINT` (0xb4b0aa) szorzóval; a kocsikon is. Külön `iso_wheel.png` nem kellett.
- `bld_wood` és `bld_roof`: a depó nem használja őket. A felszíni listába kerültek (`GSDATA`, 13 kép), RGBA-ra alakítva; a labor lépcsőjéhez és mintatárolójához, illetve a fúrócsarnok és a szivattyúház tetejéhez.
- A depó-képek felszabadítása (60 mp) után újranyitáskor legfeljebb 1,5 mp-ig a legutóbbi kép marad (`HOLD_MS`); nincs C2D-villanás.

**Oldalnézet (A rész) eltérései a tervtől:**
- A labor és a fúrócsarnok `bld_panel` csempéje „bőr”-módszerrel kerül fel (`GSITE.skin`): alapszín + emelt csempe 0,5 alfával. A tint ugyanis csak sötétít, a fehér labor és a piros csarnok így éri el a C2D színét.
- A fúrótorony rácsát `bld_lattice` helyett `Graphics`-vonalak rajzolják: lábak, X-merevítők, 8 mező. A csempés változat foltos és keskeny volt.
- A koronablokk és a horogblokk egyszerű téglalap; a mozgó csigasor kötelekkel Pixi-sprite (`GSITE.block`).
- A futómacska Pixi-téglalapokból és 4 `wheel`-ből áll; a horog `base_parts.hook`.
- A parabolaantenna forgatása, a villogó jelzőfények és a füst C2D marad.
- Éjjeli ablakfény: külön ADD-keverésű derengés-sprite-ok (`GTDATA.GLOW`). Nyugodt képben 0,55-szörös erejű (a fenti „felére” helyett), nem villog.
