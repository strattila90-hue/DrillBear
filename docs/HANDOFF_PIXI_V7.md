# Átadás – PixiJS v7 grafikai átállás (DrillUp Core Quest)

> **Legutóbbi folytatási pont:** `docs/FOLYTATAS_7b5.md` (7b-5: a diagnosztika bővítése kész, a valós mobilos mérés a tulajdonosnál). Előző: `docs/FOLYTATAS_7b4.md`.

Önálló műszaki összefoglaló a munka folytatásához. Először ezt olvasd el, utána a `CLAUDE.md`-t (projektszabályzat), a `docs/PixiJS_v7_grafikai_specifikacio.md`-t (a teljes terv) és a `docs/PixiJS_v7_MVP_grafikai_lista.md`-t (a 24 + 11 kép és állapotuk).

---

## 1. Git-állapot

| | |
|---|---|
| Aktív fejlesztői ág | `claude/pixi-v7-1797399306` |
| Alapverzió a `main` ágon | **v6.15** (`index.html` `VER='6.15'`, `sw.js` `V='drillup-v213'`) |
| Az ág commitjai a `main` fölött | 1. lépés → 3–4. lépés → 5–6. lépés → összevont rajzmenet + ez a dokumentum → lánc bronz-tint + 7. lépés MVP-lista → 7. lépés: felszín, égbolt, oldalnézeti bázis → 7b-2: izometrikus depó (`3c2bd2d`) → 7b-3: új depó-járművek, oldalnézeti sütés, ablakfény, nap (`50a151a`) → **7b-4 zárókör: tesztstabilitás, környezet-helyreállítás, offline, nyelv/CALM** |

**Szabályok:**
- Minden munka ezen az ágon folyik; pusholni csak ide szabad (`git push -u origin claude/pixi-v7-1797399306`).
- **Élesítés (merge a `main`-be, verzióemelés) csak a felhasználó külön, kifejezett jóváhagyásával** („élesítsd”). Addig a `VER` és az `sw.js` `V` értéke nem változik.
- Pull requestet csak kérésre nyiss.
- Minden szakasz végén: tesztek + előtte–utána képek (asztali és mobil), majd megállás jóváhagyásra (`CLAUDE.md` 4–5. pont).
- A felhasználóval magyarul kommunikálunk.

---

## 2. Szigorú fejlesztési szabályok (ezen a munkán)

1. **Nulla foglalás a fő ciklusban.**
   - A képkockánként futó útvonalakon (render, draw, flush, tracks, headUpd, producerek) nincs `new`, tömb- vagy objektum-literál, closure, sablonszöveg, `map`/`filter`/`slice`.
   - Minden objektum, puffer (`Float32Array`, `Uint32Array`) és sprite felépítéskor (`build`/`boot`) készül.
   - A Z66–Z74 tesztek `noGC` ellenőrzése a függvények forrásszövegét vizsgálja (`/=>|\bnew\b|\[\]|\{\s*\}|`…/`). Egy üres alapérték is foglal: `GMACH.mo||{}` helyett egy befagyasztott `E0` konstanst használunk.
2. **Kétnyelvűség.**
   - Minden látható szöveg magyarul és angolul is meglegyen: inline `L(hu,en)`, vagy a `js/i18n_en*.js` szótár.
   - A Pixi-modulok üzenetei (pl. a lassú-eszköz tartalék oka) a `js/gfx.js`-ben kétnyelvűek.
3. **„Kevesebb mozgás”** (v7.25.2-től; a „Nyugodt kép” mód és a `js/calm.js` megszűnt):
   - Villogás és rázkódás a telefon rendszerbeállítását követi (`NAT.reduced()`); minden más effekt egyféleképp fut.
4. **Offline PWA.**
   - Minden új `js`/`data` fájl kerüljön az `index.html` szkriptlistájába **és** az `sw.js` `A` listájába.
   - A `vendor/pixi.min.js` helyi fájl (CDN tilos), és csak `pixi` módban töltődik be dinamikusan.
   - Az `assets/gfx/*.png` képeket a service worker **nem tölti elő**: csak a WebGL mód kéri őket, és futás közben tárolódnak. **Kivétel (7b-5, tulajdonosi döntés): a depó 12 képe** az `sw.js` `GDEP_PRE` listáján (lásd 7b-5).
5. **Capacitor APK.** A `mobile/copy-web.js` az `assets/gfx` mappát bemásolja (`readdirSync(GX)`); ezt Z72 ellenőrzi.
6. **Motorváltó és tartalék** (`js/gfx.js`, `data/gfx.js`):
   - `localStorage` `du_gfx` = `c2d` | `pixi` (alapérték: `c2d`).
   - `GFX.state` értékei: `off`, `load`, `run`, `lost`, `fail`; `GFX.reason` a Canvas2D-tartalék oka (`nowebgl`, `load`, `version`, `init`, `lost`, `lost-repeat`, `slow: …`).
   - Elvesztett WebGL-környezetnél (Android WebView háttérben): szünet, majd visszaállás. Ha a környezet nem jön vissza, vagy túl gyakran vész el, a játék Canvas2D-re vált.
   - Minden Pixi-út hiba esetén csendben a Canvas2D-rajzra esik vissza (`try/catch` → `DBG.err`).
7. **Lassú GPU – hiszterézis** (`js/gfxworld.js` `slowAdd`/`slowTick`/`slow`, állandók a `data/gfxworld.js`-ben):
   - A WebGL-kép beillesztésének idejét (minden Pixi-blit `GW.slowAdd(ms)`-sel jelent) a következő képkocka elején értékeli ki.
   - **Bemelegítés** (`SLOW_WARM` = 90 képkocka): induláskor, átméretezéskor és textúracserénél (`GTX.ver` + `GMACH.ver` változása) nem mér.
   - **Mintavágás** (`SLOW_CLAMP_MS` = 24 ms): egy GC- vagy feltöltési tüske nem rántja fel az átlagot.
   - **Mozgóátlag** `SLOW_N` = 180 képkocka, `SLOW_K` = 0,05.
   - **Tartás:** `SLOW_HOLD` = 240 egymást követő képkocka a `SLOW_MS` (8 ms) küszöb fölött. A számláló csak a küszöb `SLOW_LO` (75%) része alatt nullázódik.
   - Rejtett lapon nem mér. Csak ezek után hívódik a `GFX.fail('slow: … ms')`.
   - Mérve: szoftveres WebGL-en kb. 480 tartósan lassú képkocka után átvált, utána a képkocka-idő javul.
8. **SI és adat.**
   - Nincs mágikus szám: minden állandó befagyasztott `data/*.js` modulban van (`GWDATA`, `GMDATA`, `FXDATA`).
   - A gép rendszere méterben van; a képek 64 px/m (@2x).

---

## 3. Elkészült PixiJS-lépések és fájlok

Felépítés: **hibrid composite** (`GFXDATA.PRESENT='composite'`).
- A Pixi a világ-puffer méretében rajzol egy saját vászonra (`GFX.view`).
- Ebből `drawImage`-dzsel a megfelelő kivágás kerül a Canvas2D világ-pufferbe, a helyes rajzolási sorrendben.
- A HUD, a műszerek és a vezérlőhíd Canvas2D/DOM maradnak.

### 1. lépés – alapmotor (`Z71`)
- `vendor/pixi.min.js` (v7, helyi, az `sw.js` `A` listájában), `data/gfx.js` (`GFXDATA`), `js/gfx.js` (`GFX`): motorváltó, betöltés, context-loss kezelés, rétegkonténerek (`sky, parallax, rock, shaft, machine, fx, overlay`).
- Beállítás: jelölőnégyzet a beállítások menüben (`GFX.setHTML()`, „🧪 PixiJS motor (WebGL)”), kétnyelvű; a `GFX.set('pixi'|'c2d')` hívás menti. *(v7.01-től: nincs jelölőnégyzet, csak állapotsor; lásd a v7.01 szakaszt.)*

### 3–4. lépés – föld alatti világ (`Z72`)
- `data/gfxworld.js` (`GWDATA`), `js/gfxtex.js` (`GTX`: textúra-betöltő + procedurális helyettesítők), `js/gfxfluid.js` (`GFL`: highp víz/láva/külső mag shader), `js/gfxworld.js` (`GW`).
- A 11 kőzetréteg rétegenként TilingSprite, közös, egész képpontos élekkel, a világhoz rögzített csempével.
- Ércerek (`VEINS`), járatfal-sáv (`wall_cut`), barlangok (`cave_rock`, tintázva).
- A víz- és lávashader a barlang alakjával maszkolva, külön menetben (`cavePass`), a `js/caves.js` díszei alatt.
- A `drawF` (`index.html`): `gwOn=GW.draw(...)`; ha a WebGL rajzolt, a Canvas2D kőzetkitöltés kimarad.

### 5. lépés – a gép (`Z73`)
- `data/gfxmach.js` (`GMDATA`), `js/gfxmach.js` (`GMACH`).
- Csak a Dioráma TBM-gépen (`GMACH.form()`), és csak ha **mind a 8 végleges kép betöltődött** (`GMACH.ready()`; QA-hoz `GMACH.force`).
- A Pixi rajzolja:
  - a testet (`mach_body`, páncélszint szerinti tint);
  - a díszítést (`mach_trim`);
  - a koszt (`mach_dirt`, szorzó keverés, alfa = `HMUD.v`);
  - a fenti hármat egy csoportban, a `SUSPB` bólintásával;
  - a lánctalpat: `SimpleMesh` zárt szalag, a `track_link` UV-görgetésével az ívhossz mentén;
  - a futógörgőket a `SUSPB.z` rugóúton, valamint a hajtó- és vezetőkereket;
  - a forgó fejet: `head_cone` alfa-maszk + `head_flutes` TilingSprite, `tilePosition.x = SPIN.ph/2π·128`, elmosódás a `SPIN.blur` szerint.
- **Izzás-shader:** a vágóél hőmérséklete (`S.gm.ct`) a `BRIDGEDATA.IRON` ironbow-skála **felső felére** (`GLOW_IR0` = 0,5: vörös → sárga → fehér) vetítve; erőssége = `heat`.
- **Canvas2D rátét-mód** (`GMACH.on`): az `OUTL` → `mach()` kihagyja a testet, a pajzsot, a lánctalpat, a fejet, a harmonika-szakaszt, a `TBM.screw`/`shield` elemeket, a `BG.hullFx`-et, az `IND.finish`-t és a `MATFX.hull`-t. Marad: kazán + ollós emelő, lábak, árboc, legénység, lámpák, jelvények, sérülés, festés, érzékelő.
- A gyökér transzformációja az `OUTL` mátrixa (`m`). A test a TBM-emelés (`TBM.L`) szerint mozog; a lánctalp nem bólint.

> **`BODY_TINT`-tanulság („sötét fátyol”):** a Pixi `tint`-je **szorzó**, nem célszín. A végleges testkép már maga a sötét acél (átlag 65/255). Ha a tint is sötét (pl. `0x625d61` ≈ ×0,38), a gép szinte fekete lesz. Ezért: fehér + 12% szintszín, csatornánként ≥ `0xd0`. Ezt Z73 teszt védi. Ugyanez érvényes minden jövőbeli tintre. A lánctagok (`LINK_TINT` `0xd9b48c`) és a kerekek (`WHEEL_TINT` `0xeee0cf`) enyhe bronz-réz szorzót kapnak; Z73 ellenőrzi, hogy meleg árnyalatúak, világosak (B ≥ 0x80), és a felépített meshekre/spritekra rákerülnek.

### 6. lépés – részecskék és közös rajzmenet (`Z73`)
- `data/gfxfx.js` (`FXDATA`: atlasz-cellák, pool-méretek), `js/gfxfx.js` (`GFXP`), atlasz: `assets/gfx/fx_atlas.png` (256²).
- Két `ParticleContainer`, előre lefoglalt spritekkel:
  - normál: porfázisok + szemcsék (`GR_MAX` 128, `PF_MAX` 8);
  - additív: szikracsíkok (`SP_MAX` 64).
- **Termelők** – csak a lapos tömbökbe írnak, ha `GFXP.want()`:
  - `js/drillfx.js` (`DFX.world`): `GFXP.grain` / `GFXP.puff`;
  - `js/grind.js` (szikrák): `GFXP.spark`.
- **Ürítés:** a `js/gfxfx.js` a `grind.js` és a `drillfx.js` **után** töltődik, így a `world.front` figyelője fut utoljára (`GFXP.flush`).
  - A spriteok képpont-térben készülnek. A `world.front` alatt a világvászon tiszta R-skálázású (`R = canvas.width / V.w`, eltolás nélkül) – ezt mértük.
- **Közös menet:** ha ebben a képkockában a Pixi-gép rajzolt (`GMACH.drew`), a részecskék nem kapnak külön rendert.
  - A **következő** képkocka `GMACH.render`-je egyetlen `renderer.render(GMACH.top)` hívással rajzolja a gépet és a részecskéket (`GMACH.top` = gépgyökér + `GFXP.stage`).
  - Egyetlen `drawImage` viszi át a két kivágás unióját.
  - Ára: a részecskék egy képkockát késnek, és a gép rétegében vannak (a C2D-rátétek alatt).
  - Elavult előkészítés (> 1 képkocka) nem rajzolódik (`GFXP.merge`).
  - Ha a gép nem Pixi-n fut, a részecskék saját menetben rajzolódnak.
- **Mérés** (szoftveres WebGL, fúrás kemény kőzetben, A/B ugyanabban a munkamenetben):

  | | Külön menetek | Közös menet |
  |---|---|---|
  | Beillesztés / képkocka | 3 | 2 |
  | Render / képkocka | 3 | 2 |
  | Beillesztés ideje | 28,0 ms | 24,6 ms |
  | Képkocka-idő | 63,4 ms | 59,2 ms |

  Valódi GPU-n az arányok mások lehetnek. A valódi mobilos mérés még hátravan (lásd a 4. részt).

### 7. lépés – felszín, égbolt, oldalnézeti bázis (`Z74`)
- **Fájlok:**
  - `data/gfxsurf.js` (`GSDATA`): fájlok, méretek, erősítés, rétegparaméterek, a bázis méterben, `PARTS` cellatábla;
  - `js/gfxsurf.js` (`GSURF`): betöltés, közös segédek, **égbolt-menet**;
  - `js/gfxbase.js` (`GBASE`): **talaj/bázis-menet** és sütés.
  - Szkriptsorrend: a `js/gfxfx.js` után; mindhárom az `sw.js` `A` listájában is.
- **Aktiválás:** a `GSURF.want()` feltételei:
  - futó Pixi + composite;
  - Dioráma téma;
  - **mind a 11 kép betöltve** (addig a régi C2D rajz marad);
  - `Gov.q ≠ 0`.
  - Az `index.html` képkockánként: `GSK = wbx && GSURF.want()`, majd `GSURF.sOn = gOn = false`.
- **Égbolt-menet** (`GSURF.sky(V)`, a `complex.js` `para()`-ban a `HSKY.para` helyén, ugyanabban a `V.Ys = Ys − sl` try-ban):
  - Rajzolja:
    - a hold (sarló-maszk);
    - 4 felhő (`sky_clouds` atlasz, sodródás `GSURF.t`-vel; Nyugodt képben áll);
    - 2 hegyréteg (`sky_ridge`);
    - 2 erdősáv (`sky_treeline`).
  - Rétegenként: alap TilingSprite + additív **emelő** TilingSprite (a 255 fölötti erősítés) + köd-sprite **SRC_ATOP** keveréssel (csak a hegy képpontjaira kerül, az égre nem).
  - Egy render, egy `drawImage` a sáv tetejétől `Ys`-ig.
  - Utána a C2D `HWX.rays`.
  - C2D marad:
    - az égbolt színátmenete, a csillagok;
    - a nap;
    - a hold derengése (`HSKY.orb(..., glowOnly)`).
- **Talaj/bázis-menet** (`GBASE.ground(x,V,hill)`):
  - Hol fut:
    - sík terepen a `HGND.turf` helyén;
    - dombon a `HGFX.surf` után.
  - Előtte `GBASE.pre` rajzolja a HSLAB-mélységdobozokat (C2D, a homlokzat mögé).
  - Sorrend:
    1. talajsáv-háló a domborzaton, a világhoz rögzített u-val;
    2. depóvágány-háló (10–700 m);
    3. sütött depócsarnok + készlet;
    4. sütött trafó, sütött műhely, sütött tartály;
    5. díszek, munkás;
    6. vonat (kocsik rakománnyal, mozdony; a `depot.js` helyein);
    7. fenyők (a C2D ciklus helyein és magasságával).
  - Egy render, egy `drawImage`.
  - `GSURF.gOn` alatt a C2D kihagyja:
    - a fűszegélyt;
    - a műhely szerkezetét (csak a lámpafények maradnak);
    - a tartályt, a munkást és a fenyőket (`index.html`);
    - a vágányt, a csarnokot, a készletet és a vonatot (`depot.js`);
    - a trafó kerítését, transzformátorait, oszlopát és kereszttartóját (`surface.js`). A szikrák a sütött szigetelőkön C2D-ben maradnak, a tábla és a fények is.
- **Sütés** (`GBASE.bake`): az épület egy `RenderTexture`-be sül.
  - A kulcs egész szám: `GSURF.ver`, sütési lépcső, lámpa, nyelv, trafószint ≥ 2.
  - Egyező kulcsnál azonnali kilépés. Kulcsváltáskor a meglévő textúra átméreteződik, az ideiglenes színpad felszabadul.
  - A sütő-függvények betöltéskor készülnek (`GBASE.fWSl` stb.), a képkocka nem hoz létre closure-t.
  - A feliratok `PIXI.Text`, `L(hu,en)`: DRILL UP MŰHELY / WORKSHOP, ÜZEMANYAG / FUEL.
- **Ami C2D marad a felszínen** (a labor, a portáldaru és a fúrótorony 7b-3 óta Pixi, lásd lent):
  - a lámpák és lámpaoszlopok, a légvezeték;
  - a kattintható területek és a címkék;
  - Pixi-módban kimarad: a műhely `HWS.draw` részletei (a sütött kép helyettesíti).
- **QA-tanulság (headless):**
  - A REPEAT-csempék szélén a túloldali sor átszűrődik. Ezért van `SKY_TILE_PAD` és `UV_EPS`.
  - Az alap tint csak sötétít; a világos C2D-színekhez az emelő réteg kell.
  - A köd normál keveréssel az egész égre fátylat tett (és eltakarta a napot); ezért SRC_ATOP.
  - A sűrű hegygerinc-kép miatt a `SKY_HMUL` 1,0.

### 7b-2 – izometrikus depó-dioráma (`Z75`, commit `3c2bd2d`)
- **Fájlok:** `data/gfxdepot.js` (`GDDATA`, fagyasztott), `js/gfxdepot.js` (`GDEP`); a C2D oldal: `js/hd2ddepot.js` (`PXM` mód, `HDEP.bakeStatic`).
- **12 kép** (`GDDATA.FILES`): `iso_ground`, `iso_belt`, `iso_pile`, `iso_mach`, `iso_loco`, `iso_wagon`, `iso_plant`, `iso_worker`, `iso_props`, `iso_crate`, `tree_pine`, `base_parts`. A depó első megnyitásakor töltődnek.
- **Vetítés:** 2:1 izometria (26,565°), mint a C2D depóban: `X=ox+(x−y)s`, `Y=oy+(x+y)s/2−zs`. Sprite-elhelyezés a talajlenyomatból (`GDEP.foot`); a kerekek az y–z síkban (`GDEP.whl`, mátrix `(−s, s/2, 0, −s)`).
- **Sütés:** a mozdulatlan réteg egy RenderTexture-be (lépcsős `BAKE_PPM`, újra csak lépték-, szint-, lámpa- vagy appváltáskor); képkockánként csak a mozgó elemek. `RELEASE_S` = 60 mp a depó bezárása után: a képek és a sütés felszabadul.
- **Ami C2D marad a depóban:** ércrögök, rakomány, lendkerekek, gőz, gém, zárjelző, napszak-színezés, fények, táblák, jelvények.

### 7b-3 – új depó-járművek, oldalnézeti sütés, ablakfény, nap (`Z75`)
- **Depó:**
  - **Acél garatos kocsi** (`iso_wagon` 0. cella) és **nagysebességű mozdony** (`iso_loco` 6. cella, `WHEELS[6]` 4 tengely). Mért élszög: kocsi 26,4° / 25,9°, mozdony 26,3° / 26,0° (cél 26,565° ± 2,5°; rácsos QA-lap).
  - Kerekek: a kocsikon is (`WAG_WHEELS`), `WHEEL_TINT`-tel a képek árnyalatához.
  - `mach3`: `MACH_K` = 0,88 (12%-kal kisebb), a lenyomat közepére igazítva – a talppont nem mozdul.
  - **Villanásmentes újranyitás** (`GDEP.hold`): a 60 mp-es felszabadítás után a depó vászna a legutóbbi képet tartja, amíg a képek újra betöltődnek (legfeljebb `HOLD_MS` = 1,5 mp); a felépítés és a sütés egy-egy külön képkockára esik. Mérőszám: `GDEP.st.hold`, `GDEP.st.fb` (C2D-tartalék képkocka újranyitás után; QA-ban 0).
  - **Lámpafény:** Pixi-módban `LAMP_GAIN` 1,3 + fejfény (`LAMP_HEAD`); Nyugodt képben `CALM_GLOW` 0,65. Nappal nincs változás.
  - A vágány a sütött területen túl TilingSprite-tal folytatódik (`GDEP.track`, `TIE_M`, `BAR_W`…).
- **Oldalnézeti sütés** (`data/gfxsite.js` `GTDATA`, `js/gfxsite.js` `GSITE`):
  - A **labor** (szintenként), a **portáldaru** és a **fúrótorony** (szintenként, a torony nevével) egyszer sül a `GBASE.bake` RenderTexture-jébe; a `bld_wood` és `bld_roof` csempe 7b-3 óta a `GSDATA`-ban (13 felszíni kép).
  - Kétnyelvű feliratok: VIZSGÁLATI KÖZPONT / RESEARCH CENTER, INDÍTÓÁLLÁS / LAUNCH PAD, `SG-3 · <név>`.
  - Mozgó részek Pixiben: a torony csigasora (`GSITE.block`), a daru futómacskája, kötelei és horga a gép előtt (`GSITE.hook`, külön gyökér, egy `blit`).
  - A C2D a `GSITE.drew(k)` alatt kihagyja a sütött részt (`surface.js lab()`, `pad.js back/front`, `rig.js RIG.world`); C2D marad: lámpák, villogó jelzőfények, forgó parabolaantenna, füst, kattintható területek.
  - A sütő-függvények betöltéskor készülnek; a torony függvénye csak névváltáskor.
- **Éjjeli ablakfény:** legfeljebb `GLOW.MAX` = 24 ADD-keverésű sprite a sütött ablakok és ajtók fölött (műhely, labor, csarnok, darufülke). Égő lámpánál meleg, leoltva halvány kék. Nyugodt képben `CALM_K` 0,55-szörös, nappal nincs. Lámpaváltáskor a labor újrasül.
- **Nap távoli kamerán:** `HSKY.lz(zo,i)` – közelről (`zo ≥ 1`) a régi `zo^(LZ−1)`. Távolításkor `FAR_ZO` [1; 0,7] között smoothstep-pel süllyednek a hegyrétegek (`FAR_DROP` [0,42; 0,5; 0,25; 0]), hogy a delelő nap kilásson. Folytonos, ugrás nélkül (teszt: lépésenként < 0,005). A C2D (`HSKY.para`) és a Pixi (`GSURF.sky`) ugyanazt használja.

### 7b-4 – zárókör (`Z75`, `surfpush`)
- **Végleges depó-vetítés: 2:1 dimetria (26,565°), 32 px/m.** A 7b-1-ben vizsgált 4:3-as változatot elvetettük. A repóban nincs 4:3-as kép: minden izometrikus elem – a 7b-3 új járművei is – ugyanarra a 2:1-es rácsra van igazítva. A talajcsempék (`iso_ground`) és a szalag (`iso_belt`) felülnézeti textúra, a 2:1-es síkra UV-vel kerül. QA-lap: minden elem egy rácson.
- **A soros `npm test` időszakos bukásának oka (megoldva):**
  - Nem időzítés és nem sorrendfüggés: minden `boot()` új vm-környezet, és a napszak sem számít (2, 8, 14 és 20 órára kényszerítve zöld).
  - Az ok a **véletlen világmag** (`GEO.ens().seed`): új játéknál `Math.random` adja, ebből jönnek a gáz- és vízzsebek (`DRV.gasAt`, `waterAt`).
  - A magok egy részénél a manőver-tesztek útvonalán (U-kanyar, ívben merülés) gázzseb van → gázgyulladás → páncélsérülés → lánc-leesés → üresjárati leállás → `idle`. Seedelt `Math.random`-mal reprodukálható: a 25-ös mag mindig elbukott.
  - Ugyanez a hibaosztály a `Z3` (íves forduló a föld alatt) és a `Z4` (merülés ívben) manőver-tesztjeiben is előfordult.
  - Javítás: a `harness` `boot({seed})` rögzített világmagot ad. `GAS_FREE_SEED = 8`: −300…600 m és 0…200 m között nincs gáz- és vízzseb; ezt egy teszt őrzi.
  - A `tests/run.js` `boot` burkolója ezt **alapértelmezésként minden tesztnek** megadja; a betöltött mentés (`o.store`) a saját magját tartja.
  - Ellenőrzés: 40 különböző `Math.random`-maggal 40/40 zöld (`surfpush`, `Z3`, `Z4`); a teljes sor 8 különböző `Math.random`-maggal 8 × 825/0; a soros `npm test` és a `par.js` zöld.
  - Reprodukáláshoz: egy `node -r` előtöltő, amely a `vm.createContext` után seedelt `Math.random`-ot tesz a környezetbe (`SEED=<n>`).
- **Játékhiba, amit ez felszínre hozott (javítva):** a `drivehaz.js` a metán-figyelmeztetést `gas300` / `gas700` kulccsal kérte, a szövegtábla viszont `g300` / `g700` kulcsot tartalmazott. Játékban 300 és 700 ppm fölött a figyelmeztetés helyett „undefined” jelent meg. A kulcsok egységesítve; teszt: minden `push('…')` kulcsnak van szövege.
- **WebGL-környezet helyreállítása (javítva):**
  - A Pixi v7 a vesztés után azonnal helyreállítja a környezetet (`ContextSystem`). A sima textúrák a forrásukból újratöltődnek, a **RenderTexture-ök tartalma viszont elvész**. A sütött épületek, a labor, a daru, a torony és a depó mozdulatlan rétege üres maradt, mert a sütési kulcs nem változott.
  - Javítás: `GFX.gen` (a helyreállítások száma, `onRestored` növeli). A `GBASE.bake` és a `GDEP.bake` a kulcs mellett ezt is összeveti, így helyreállítás után minden újrasül.
  - Böngészőben ellenőrizve (`WEBGL_lose_context`): a felszín és a depó a vesztés után teljes. `LOSS_MAX` (3) fölötti vesztés 60 mp-en belül → `fail('lost-repeat')` → Canvas2D, a játék fut tovább.
- **Offline (PWA):**
  - Az `sw.js` a pixi-képeket nem tölti elő (13,9 MB), hanem futás közben tárolja: minden sikeres GET a gyorsítótárba kerül. (A 7b-5 óta kivétel a depó 12 képe, ~4,8 MB: ezek előtöltve.)
  - Repülő módban ellenőrizve: a játék mindig elindul. A felszín Pixi-képei az első online indítás után megvannak.
  - A depó képei csak akkor, ha a depót online már megnyitották; különben a depó C2D-ben fut, hiba nélkül.
  - Az APK-ba (`mobile/copy-web.js`) mind a 47 kép bekerül. Mind hivatkozott, nincs fölösleges. A 7b-3 növekménye ~0,26 MB (mozdony +177 KB, kocsi +85 KB).
- **HU/EN és CALM:** böngészőben, éjjel, mind a négy kombinációban ellenőrizve. Az ablakfény-összeg CALM-ban pontosan 0,55-szörös (2,94 → 1,617), a depó lámpafénye is gyengébb, a feliratok a nyelvvel váltanak.
- **Valós mobil GPU-mérés: nyitott**, csak valós eszközön végezhető (lásd 4. rész, 9. pont).

### 7b-5 – diagnosztika a valós mobilos GPU-méréshez (`Z76`, `tests/diag7b5.js`)
- **Hol:** Beállítások → „📊 Diagnosztika futtatása”. A párbeszéd azonnal mutatja a jelentést, és indít egy 6 mp-es gyors mérést (a régi viselkedés). Három mérőgomb: (a) depó, (b) újranyitás, (c) tartós játék. A „📋 Másolás” a teljes szöveget a vágólapra teszi, az aktuális nyelven (HU/EN).
- **Eszköz és GPU, személyes adat nélkül:**
  - GPU: `WEBGL_debug_renderer_info` → `UNMASKED_RENDERER_WEBGL`. Ha a böngésző nem adja ki, tartalékként `gl.RENDERER`; a jelentés megmondja, melyikből jött.
  - A futó Pixi `renderer.gl`-jét olvassa. Ha nincs futó Pixi, egy próbavásznat nyit, és azonnal elengedi. Futó Pixi mellett soha nem nyit új környezetet, mert mobilon az elvehetné a Pixi környezetét.
  - Eszköz: OS + főverzió, böngésző + főverzió, és a modell (`navigator.userAgentData` magas entrópiájú `model`, vagy az Android-UA modellneve). A csökkentett UA „K”-ja nem számít modellnek. A nyers userAgent, a build- és alverziószám nem kerül a jelentésbe (teszt őrzi).
- **Becsült Pixi textúramemória (MB), „BECSLÉS / ESTIMATED” jelöléssel:**
  - Forrás: a GPU-ra feltöltött textúrák (`renderer.texture.managedTextures`). Ha ez nem érhető el, a `PIXI.utils.BaseTextureCache` plusz az ismert sütések.
  - Képlet: `realWidth × realHeight × 4 B`. Aktív mipmap esetén `× 4/3`; az aktív mipmapet a GL-textúra `mipmap` jelzője adja meg.
  - A sütött `RenderTexture`-ök (amelyeknek `framebuffer`-e van) külön összeget kapnak. Név szerint is szerepelnek: a depó és a `GBASE.B` (csarnok, trafó, műhely, tartály, labor, …).
- **WebGL-környezet:** `GFX.nl` (új, az összes vesztés száma), `GFX.gen` (helyreállítások), és az utolsó vesztés óta eltelt idő. Ha még nem volt vesztés, a jelentés ezt írja ki („még nem volt” / „none yet”).
- **Depó (`GDEP`):**
  - a sütött RenderTexture állapota: aktív (mérettel), felszabadítva 60 mp után, vagy még nem készült;
  - az utolsó sütés ideje ms-ban (új: `GDEP.bms`, `GDEP.bat` a `bake`-ben) és mennyi ideje volt;
  - számlálók: sütések, újrasütések, felszabadítások, tartott képkockák, C2D-visszaesés, és a betöltött képek száma (x/12).
- **Motor:** az aktív mód (`Pixi WebGL` vagy `Canvas2D tartalék` + a visszaváltás oka); a lassú-GPU hiszterézis (`GW.bl` átlag / `slowMs` határ, a tartás `bh/SLOW_HOLD`, a bemelegedés, a minták); a minőség (`Gov.q`, mód); a Nyugodt kép állapota.
- **Képkockaidő-mérés (átlag, p95, max, akadás > 50 ms):**
  - Mit rögzít: a képkockák számát és a mérés idejét. A depó-módokban ezen felül a Pixi-depó képkockák arányát és a sütés-, tartás- és C2D-számlálók változását a mérés alatt. Ha közben környezetvesztés történt, azt is.
  - (a) **Depó:** gombnyomás után a jelző azt kéri, „nyisd meg a depót”. A depó 30 mp-es folyamatos nyitva tartása után 20 mp-ig mér.
  - (b) **Újranyitás:** a depó zárva legyen, amíg a 60 mp-es felszabadítás (`GDEP.st.rel`) megtörténik. Canvas2D-ben, ahol nincs felszabadítás-jel, 70 mp zárva tartás számít annak. Utána a jelző azt kéri, „nyisd meg újra a depót”. A mérés az újranyitás képkockájától indul, így a tartás és az újrasütés akadása is benne van.
  - (c) **Tartós játék:** csak akkor indul, ha a fúrás nézet látszik (`#v.dr` és `#cv`, fölötte nincs főmenü és párbeszéd), 3 mp után; 60 mp-ig mér. A jelentés kiírja, a képkockák hány %-ában látszott a mért nézet (a depó-módokban a depó, a (c)-ben a fúrás nézet).
  - **Gyors mérés:** a Beállítások képernyőjén fut, ahol a világ nem rajzolódik, ezért nem játék közbeni adat. A felirat ezt jelzi, és az „Értékelés” csak a (c) mérésből készül. A v6.15-ös 6 mp-es mérés ugyanígy a menüt méri; a tulajdonos 82–84 fps-es v6.15-ös eredménye is ilyen.
  - **A hibakereső FPS-e és a jobb felső fps-jelző 20 fps-en telítődik:** az `index.html` a képkockaidőt 50 ms-ra vágja (`dt=Math.min(.05,…)`), ezért mindkettő legfeljebb 20 fps-t mutat. Ha 20 fps / 50 ms látszik, a valós sebesség 20 fps vagy annál kevesebb. Ezt a diagnosztika nem vágja le (csak az 1 mp fölötti szüneteket hagyja ki).
  - **„offline (SW)” az APK-ban:** az APK (Capacitor) szándékosan nem regisztrál service workert; minden fájl, a depó képei is, az APK-ban van. A jelentés ezt így írja ki: „az APK-ba csomagolva (SW nélkül)”.
  - A bal alsó jelző másodpercenként frissül, nem képkockánként; koppintásra megszakítja a mérést. A mérés végén a jelentés magától megnyílik.
- **Zero-GC:** a mérés csak kérésre fut, saját rAF-fel, és a fő ciklusba nem kapcsolódik be.
  - A képkockánkénti `DIAG.tick` és a `DIAG.begin` csak számokat ír az előre lefoglalt `Float32Array(8192)` gyűrűpufferbe, és a rAF-nek önmagát adja vissza.
  - A rendezés (külön előre lefoglalt `Float32Array`) és a szöveg csak a mérés végén készül.
  - A `Z76` forrásszintű noGC-teszttel őrzi.
- **Offline, HU/EN, CALM:** nincs külső szolgáltatás. Minden felirat és jelentéssor kétnyelvű; a teszt soronként párban ellenőrzi, és hogy az angol jelentésben nincs magyar szó. Nyugodt képben a mérés ugyanúgy fut, az eredmény jelzi a módot.
- **Offline előtöltés – a depó 12 képe (tulajdonosi döntés):**
  - Az `sw.js` `GDEP_PRE` listáján pontosan a `GDDATA.FILES` 12 képe szerepel (`iso_*`, `tree_pine`, `base_parts`; összesen 4 812 888 B ≈ 4,8 MB). Az alaplistán (`A`) továbbra sincs grafika.
  - A telepítés az alaplistát atomikusan tölti; a depó-listát utána, és annak hibája nem buktatja el a telepítést. Ilyenkor a kép futás közben tárolódik, mint eddig.
  - A GPU-ra feltöltés lusta maradt: a `GDEP.load()` csak a `want()` és a `hold()` ágában fut, vagyis a depó megnyitásakor.
  - Teszt (`Z75`): a lista megegyezik a `GDDATA.FILES`-szal, és minden fájl létezik. A telepítés vm-ben fut le kamu `caches`-szel, kép-hibával is. A felszínen nem jön létre depó-kép és depó-textúra. A régi „nincs előtöltve” tesztek a depó-listán kívül ugyanúgy őrzik az `assets/gfx/`-et.
  - Böngészőben ellenőrizve: telepítés után a 12 kép a tárban van, a depó a megnyitásig nem tölt fel semmit. Offline újratöltés után az első depónyitás Pixi-képpel jön (12/12, C2D-visszaesés 0).
  - Az `sw.js` tartalma változott, a `V` nem. A böngésző a bájt-eltérés miatt telepíti az új service workert ugyanabba a gyorsítótárba; a verzióemelés a kiadással jön.
- **Böngészőben ellenőrizve (headless SwiftShader, a számok NEM eszközmérések):** a valódi Pixi 7.4.3-mal a becslés a világban és a depóban is ad értéket, a depó-sütést név szerint is; az (a) mérés a 30 mp után indul, a jelző és a párbeszéd HU/EN-ben jó, oldalhiba nincs. A (b) mód teljes 70 mp-es ciklusát a Node-teszt fedi le.

### Képanyag (`assets/gfx/`, mind a 24 + 11 MVP-kép kész)
- **Kőzetrétegek:** `layer_00…10_*.png` 512², körbeforduló kicsinyítéssel.
- **Járatfal:** `wall_cut.png` 256×512 RGBA.
- **Barlangfal:** `cave_rock.png` 512², szürke, tintázható.
- **Ércér:** `vein_ore.png` 256². Az erek világossága adja az alfát; a keresztmetszet széle felé elhalványul; x-ben csempézhető.
- **Zaj:** `fx_noise.png` 256², három csatorna.
- **Géptest:** `mach_body`, `mach_trim`, `mach_dirt`: 1168×288, 64 px/m, bal felső sarok −14,6 m; −3,75 m (az OUTL-rendszerben, kinyitott lábakkal); premultiplikált kicsinyítés.
- **Lánc és kerekek:** `track_link` 64², `wheel_road` 80², `wheel_sprocket` 96² (forgáspont és sugár a `GMDATA`-ban).
- **Fej:** `head_cone` 192², tiszta alfa-maszk (fehér RGB, talp a bal szélen); `head_flutes` 128×64, 2 vízszintes periódus, varratmentes.
- **Részecskék:** `fx_atlas.png` 256², cellák a `FXDATA.FR` táblában.
- **Előfeldolgozás:** Python + Pillow, csak a munkaterületen, nem a repóban. A módszert a `docs/PixiJS_v7_MVP_grafikai_lista.md` „Előfeldolgozás” oszlopa rögzíti.

---

## 4. Hátralévő lépések (a specifikáció 7. pontja szerint)

7. ~~Felszín, égbolt, oldalnézeti bázis~~ – **kész** (fent, `Z74`).
   - **7b-2, 7b-3 kész** (fent). Nyitott: a mozgó depó-részletek (ércrögök, lendkerekek, gém) Pixibe vitele, ha a mérés indokolja.
8. **Utófeldolgozás Pixi-szűrőkkel** (HD-2D ragyogás, dőlés-élesség) – csak ha mobilon mérve tartja a 60 FPS-t.
9. **Valós mobilos GPU-mérés.**
   - Android WebView (APK) és mobil Chrome; 360×640, 412×915 és asztali nézet.
   - Mérendő: a képkocka-idő, a beillesztés ideje (`GMACH.st.ms`, `GFXP.st.ms`, `GW.bl`), a rajzhívások száma (< 60), a textúramemória (< 64 MB).
   - Ellenőrizendő, hogy a hiszterézis nem kapcsol-e le indokolatlanul. A headless szoftveres WebGL mérései **nem** reprezentatívak.
   - A 7b-4 kikötése szerinti forgatókönyv, eszközönként:
     1. a depó első megnyitása (képbetöltés + sütés): a legnagyobb képkocka-idő;
     2. a depó elhagyása, 60+ mp várakozás, újranyitás: villanás nincs (`GDEP.st.fb` = 0), a leghosszabb képkocka;
     3. 10 perc tartós játék (felszín, fúrás, depó váltogatva): FPS, és hogy a minőség-szint (`Gov.q`) visszaesik-e;
     4. a textúramemória a három helyzetben;
     5. kényszerített környezetvesztés (`WEBGL_lose_context`): helyreállás teljes képpel, ismételt vesztésnél Canvas2D.
   - Eszköz: a beépített diagnosztika (7b-5, fent) és az FPS-kijelző.
   - **Mérési protokoll a tulajdonosnak (7b-5)** – eszközönként, a `claude/pixi-v7-1797399306` ág buildjével, Pixi motorral, Dioráma témában:
     1. Indítsd a játékot. Beállítások → „📊 Diagnosztika futtatása”. Várd meg a 6 mp-es gyors mérést, majd másold ki a jelentést (alapértékek: eszköz, GPU, motor, becsült textúramemória, környezetvesztés).
     2. Nyomd meg a „🏭 (a) Depó-mérés” gombot, majd nyisd meg a depót. A jelző 30 mp-et számol vissza, utána 20 mp-ig mér. Közben ne lépj ki. A végén a jelentés megnyílik.
     3. Nyomd meg a „🔁 (b) Újranyitás-mérés” gombot. Zárva maradjon a depó, amíg a jelző azt nem írja: „most nyisd meg újra a depót” (60+ mp; a RenderTexture ekkor felszabadul). Ekkor nyisd meg; 20 mp-ig mér. Figyeld és jegyezd fel, volt-e villanás (C2D-kép átvillanása) vagy akadás. A jelentésben: `C2D-visszaesés +0` és az akadások száma.
     4. Játssz 5 percet fúrással. Ezután nyomd meg a „🎮 (c) Tartós játék” gombot, **menj vissza a fúrás nézetre** (a jelző kéri), és játssz tovább még 60 mp-ig. A jelentésben „a mért nézet látszott” közel 100% legyen.
     5. A végén másold ki a teljes jelentést (a három mérés egyben benne van), és küldd el az eszköz nevével.
     6. Ha megoldható: ugyanez a `v6.15` éles verzión, ugyanazon az eszközön, összevetésként. A v6.15 diagnosztikája csak a 6 mp-es FPS-mérést tudja: a 2–4. lépésnél nyisd meg a régi „Diagnosztika futtatása” gombot ugyanabban a helyzetben (depó, újranyitás, játék).
10. ~~**Alapértelmezett motorváltás és v7.0 élesítés**~~ – **kész** (a tulajdonos jóváhagyásával, 7b-5 után). `GFXDATA.DEF='pixi'`, `VER='7.0'`, `sw.js` `V='drillup-v214'`, README changelog, merge a `main`-be.
    - **Visszaállítási terv:**
      1. *Csak a motor:* `data/gfx.js` `DEF:'c2d'`, és a `sw.js` `V` léptetése. Az alapérték nem íródik a `du_gfx`-be, és v7.01-től a `du_gfx`-et sem olvassuk, így mindenki visszaáll Canvas2D-re. Egy megnyitásra: `?gfx=c2d` URL-paraméter.
      2. *Teljes v6.15:* a `v6.15-b106` címke (`dcd4df1`) állapota. Lépései: `git revert <v7.0 merge commit>` a `main`-en, a `sw.js` `V` **előre** léptetése (a v7.01 már a `drillup-v215`-öt használja, ezért `drillup-v216`, hogy a kliensek frissüljenek; a régi `v213` újrahasználata nem frissítene), majd deploy.
      3. *Azonnali:* a Vercelen az előző (v6.15) éles deploy visszaléptetése (Instant Rollback): `drillup` projekt, `dpl_47zDrFedovpYaW2TCdXLFwGzoDSS` (`dcd4df1`, „rollback candidate”). Ez a kód visszaállításáig áthidal; a service worker a következő online indításkor kapja meg a régi fájlokat.
    - A Canvas2D tartalék (`fail`: `nowebgl`, `load`, `version`, `init`, `lost`, `lost-repeat`, `slow`) változatlanul működik; tesztek: `Z71`.
    - **Merge utáni elsőbbségi hibák:** (a) akadás zuhanáskor – a hibakereső és az fps-jelző 20 fps-en telítődik (`dt` 50 ms-os vágás), ezért a valós értéket a diagnosztika (c) mérése adja; (b) a HUD- és hibakereső-szöveg rálóg az fps-jelzőre.
    - A `du_gfx` alapértéke `pixi` legyen; a Canvas2D WebGL nélküli eszközökön megmarad.
    - Verzióemelés: `index.html` `VER='7.0'` és `sw.js` `V`.
    - Changelog, majd merge a `main`-be.

**Ismert apróságok:**
- A lánc a végleges kép szerint szürke acél; a Canvas2D-lánc rézszínű volt (`TRK.tint`). Igény esetén egy `GMDATA` tint igazítja.
- Behúzott lábaknál a Canvas2D kazán fedi a test hátsó részét (jóváhagyott felosztás).

---

## 5. Ellenőrzés és QA

```bash
node check.js
```

```bash
npm test
```

```bash
node tests/par.js 4
```

```bash
node tests/run.js Z71
```

```bash
node tests/run.js Z72
```

```bash
node tests/run.js Z73
```

```bash
node tests/run.js Z74
```

```bash
node tests/run.js Z75
```

- `node check.js`: szintaxis-ellenőrzés (jelenleg 191 szkriptblokk).
- `npm test`: a böngésző nélküli Node-tesztek (`tests/run.js`).
- `node tests/par.js 4`: a teljes sor 4 folyamatban (~3 perc, 825 teszt; mind zöld). A korábbi időszakos soros bukás oka a véletlen világmag volt (7b-4, fent); a tesztvilág ma rögzített.
- `node tests/run.js Z7x`: egy-egy csoport (Z71 alapmotor, Z72 föld alatti világ + hiszterézis, Z73 gép + részecskék + közös menet, Z74 felszín + égbolt + bázis, Z75 7b-3: depó-járművek, újranyitás, oldalnézeti sütés, ablakfény, nap).
- **Tesztfájlok:** `tests/gfx700.js` (Z71), `tests/gfxworld700.js` (Z72), `tests/gfxmach705.js` (Z73), `tests/gfxsurf707.js` (Z74 és Z75). Ezek kamu `PIXI`-vel dolgoznak (csak állapotot tárolnak); a valódi képet a böngészős QA ellenőrzi.
- **Böngészős QA** (Playwright, headless Chromium):
  - Szerver indítása:

    ```bash
    python3 -m http.server 8766
    ```

  - WebGL-hez szükséges indítási argumentumok: `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`.
  - A QA-oldalon állítsd be: `GW.slowMs=1e9` (különben a szoftveres WebGL lassúsága miatt a hiszterézis lekapcsol).
  - A `localStorage` kulcsok: `du_gfx`, `du_theme=hd2d`, `du_intro=1`, `du_tut=1`, `du_lang`.
  - Fúrás indítása:

    ```js
    S.depth=…;S.tn=[[-30,d,0,d]];S.tr=[['R',30]];go('R')
    ```

  - Felszíni QA: napszak a `Date` felülírásával (az `index.html` a valós órából számol), távoli nézet: `LOOK.z=LOOK.minZ();LOOK.mark()`, depó: `S.x=60`.
  - Előtte–utána: ugyanaz a jelenet `c2d` és `pixi` módban (asztali 1000×620, mobil 412×915 @2x).
- **Tesztpad-buktató:** a Z72 rig `texP`-je rétegenként gyorsítótárazott csempét ad. Ha minden hívás új objektumot adna, a `GTX.ver` folyton nőne, és a hiszterézis örökké bemelegítene.

## v7.01 – automatikus motorválasztás, teljesítmény-sarok

- **Nincs Pixi-kapcsoló az appban** (tulajdonosi döntés). `GFX.mode()` mindig `GFXDATA.DEF`, a mentett `du_gfx` kulcsot nem olvassa, `GFX.set()` nem ír a tárba (belső/konzol/teszt felület maradt). A Canvas2D-tartalék automatikus marad (nowebgl, load, version, init, lost, slow).
- **Mérés kikapcsolt Pixi-vel:** csak a `?gfx=c2d` URL-paraméterrel (pl. `https://drillup-seven.vercel.app/?gfx=c2d`), arra az egy megnyitásra; nem mentődik. A Beállításokban ilyenkor „Canvas2D (URL-paraméter)” látszik.
- **Teljesítmény-sarok** (`js/perf.js` `#perfC`): a debug-szöveg (`DBG.txt`) és az fps-jelző a `#stage` bal alján, a lebegő gombsor fölött; az fps a nyers képkockaidőből (`DBG.raw`). Teszt: Z77 (`tests/perfc701.js`).
- Verzió: `VER='7.01'`, `sw.js` `V='drillup-v215'`. Teljes visszaállításnál ezért `drillup-v216` a következő.

## v7.02 – prémium újradizájn (F0–F4)

- Dizájnrendszer (`ui/tokens.css`, `ui/components.css`, `ui/screens.css`, kaszkádrétegek: `dsbase, legacy, ds, screens`; `js/csslayer.js` `LAYER()`), saját ikonkészlet (`data/icons.js`, `js/icons.js`, `{i:név}` jelölők), három saját betű; részletek: `docs/redesign/README.md`.
- A grafikus motor (Pixi / Canvas2D) nem változott; a 6. pont (zuhanáskori lag) nincs ebben a kiadásban.
- Verzió: `VER='7.02'`, `sw.js` `V='drillup-v216'`.
- **Visszaállítás:** `git revert -m 1 <v7.02 merge commit>` a `main`-en, és a `sw.js` `V` léptetése `drillup-v217`-re (különben a telepített példányok a v216-os gyorsítótárban maradnak); a `VER` maradhat `7.01`-en a revert után, a gyorsítótár-név a döntő.

## v7.03 – rétegtextúrák előtöltése

- `sw.js`: új `GLAY_PRE` lista (a 11 kőzetréteg-kép, = `GWDATA.LAYER_FILES`, ~5,4 MB), a depó `GDEP_PRE` listája után töltődik; a letöltési hiba nem bontja meg a telepítést.
- Offline továbbra sincs előtöltve: `wall_cut`, `cave_rock`, `vein_ore`, `fx_noise`, a gép-, lánctalp- és kerékképek (a helyettesítő textúra marad).
- Verzió: `VER='7.03'`, `sw.js` `V='drillup-v217'`.
- **Visszaállítás:** `git revert -m 1 <v7.03 merge commit>` a `main`-en, és a `sw.js` `V` léptetése `drillup-v218`-ra.

## v7.04 – teljes grafika előtöltve, motorválasztás képkockaidő alapján, noGC a zuhanásban

- `sw.js`: `GREST_PRE` – a maradék 24 kép; a `GDEP_PRE` + `GLAY_PRE` + `GREST_PRE` együtt pontosan a teljes `assets/gfx/` mappa (Z82 előtti teszt a `tests/gfxsurf707.js`-ben).
- **Zuhanáskori akadás – mért gyökérok** (headless, relatív): a Pixi „composite” út képkockánként 2 Pixi-rendert és WebGL→Canvas2D visszamásolást (teljes képernyő + a gép kivágása) végez; a rajzolási munka ~3,5× a Canvas2D-é, zuhanáskor nincs többletmunka (a gyors képmozgás miatt ott látszik). A régi lassú-figyelő (`GW.slow`) csak a `drawImage` hívás idejét méri, valódi GPU-n a várakozás a képkocka végén jelentkezik.
- `js/gfxauto.js` (`GA`): a világ-képkockák közti valós időt méri; ha a Pixi-ablakok (`FT_N`) átlaga `FT_HOLD`-szor a célperiódus `FT_TRIG`-szerese fölött van, `GFX.state='probe'` (a Pixi él, de minden Pixi-ág kimarad) és ugyanott Canvas2D-vel mér; ha az legalább `FT_GAIN`-nyit gyorsabb: `GFX.fail('slow: képkocka Pixi X ms / Canvas2D Y ms')`, különben vissza, `FT_COOL` várakozás, legfeljebb `FT_TRIES` összevetés. Adatok: `data/gfxworld.js` `FT_*`.
- `js/tunnels.js` noGC: `NET.eta()` előre lefoglalt `Float64Array` munkaterülettel (eredménye bitre azonos a v7.03-aséval – Z82 referencia-teszt); a járatrács kétszintű `Map` egész kulcsokkal; `NET.free` / `NET.reach` closure nélkül.
- Nyitott (külön lépés): a képkockánkénti általános foglalások (`tunV`, `cine.post`, `brakearms`, `chunk`, `strata`) – a v6.15-ben is megvoltak; a fordulás (`js/turn3d.js`) a tünet leírására vár.
- Verzió: `VER='7.04'`, `sw.js` `V='drillup-v218'`.
- **Visszaállítás:** `git revert -m 1 <v7.04 merge commit>` a `main`-en, és a `sw.js` `V` léptetése `drillup-v219`-re.

## v7.05 – zuhanáskori lagg, tulajdonosi mérés alapján

- **Tulajdonosi mérés (v7.04, Xiaomi 15T Pro, Mali-G925, DPR 3,25, Q2):** zuhanás 16 fps / 66 ms; Pixi „composite” maradt; (c) tartós játék 29,4 fps, átlag 34,1 ms.
- **Gyökérok, amiért a motorválasztás nem váltott:**
  - a `GA` küszöbe a `MOB.period()`-ot követte, az Auto mód 30 fps-es tartaléka (`MOB.half()`, `Gov.lr≥1`) ezt 33,3 ms-ra emelte, a küszöb így 40 ms lett – a tartós 34 ms soha nem indított összevetést;
  - 30 fps-es módban a `MOB.due` minden második rAF-et kihagy, ezért a két világ-képkocka közti idő a képkocka valódi költségétől függetlenül ≥ 33 ms.
- **Javítás (`js/gfxauto.js`):**
  - a cél mindig 60 fps (`FT_FPS`); csak a kézi 30 fps-beállítás emeli;
  - a minta a világ-képkockát rajzoló rAF-től a következő rAF-ig tart (`GA.raf(ts)` a `draw()` elején, a korlát előtt) – a valódi költség, korláttól függetlenül;
  - helyzet szerinti ablakok (zuhanás / egyéb); az összevető Canvas2D-mérés csak ugyanabban a helyzetben számít, és `FT_PMAX` képkocka után megszakad (próbának nem számít);
  - `FT_N` 120 → 60, hogy egy zuhanáson belül is döntsön.
- **Profil (`js/fprof.js`, `FPR`):**
  - csak a Diagnosztika (c) mérése alatt van bekötve; utána a burkolók visszacserélődnek;
  - alrendszerenként saját (exkluzív) JS-idő, zuhanás / egyéb bontásban; képkocka-köz = JS + „GPU / böngésző / várakozás”;
  - a `base.js` `on()` a regisztráló modul nevét jegyzi (`f._m`); a részecske-ciklust a `drawF` jelöli.
- **noGC a zuhanás útján (a rajzhívások sorozata bitre azonos a v7.04-gyel – Z83 hívásrögzítő teszt; 6/6 pixelkép azonos):**
  - `tunV`/`tunH` újrahasznosított pontpárokkal (`HTEX.wall` új `n` paraméter);
  - `brakearms` és `strata` closure és tömb nélkül, színtáblával;
  - a `cine` por 8 bites alfa-táblával;
  - `RZ.dp` sztringkulcs nélkül;
  - a `SAFE` a számlálót kontextusonként egyszer teszi fel.
- **Mérés (headless, fékezett zuhanás ~42 m/s, DPR 3,25):**
  - a motor 8 mp alatt Canvas2D-re vált (v7.04: 16 mp);
  - foglalás Pixi 272 → 226 KB/képkocka, Canvas2D 259 → 182 KB/képkocka.
- **Nyitott:**
  - az elfogadás (≥ 60 fps zuhanáskor a tulajdonos telefonján) csak eszközön igazolható;
  - a következő kör a (c) profil zuhanás-bontása alapján jön;
  - a `bitgfx.hullFx`, a `drawF` closure-jei, a `grind`/`face` még foglal.
- Verzió: `VER='7.05'`, `sw.js` `V='drillup-v219'` (`js/fprof.js` új fájl az `A` listán).
- **Visszaállítás:** `git revert <v7.05 squash commit>` a `main`-en, és a `sw.js` `V` léptetése `drillup-v220`-ra.

## v7.06 – Diagnosztika: játék közbeni mérőablak

- **Mérés közben:**
  - a Diagnosztika (a)/(b)/(c) mérése alatt a bal felső sarokban mérőablak látszik, élő számokkal: fps, átlag, akadás, zuhanás / egyéb;
  - **Elrejt / Mutat** gomb; a választás eszköz-szintű (`localStorage` `du_diagmin`);
  - **Megszakít** gomb.
- **A mérés végén:**
  - a párbeszéd nem ugrik fel; az ablak „kész” állapotba vált;
  - **Másolás**: vágólap-API, tartalékként rejtett szövegmező + `execCommand('copy')`;
  - **Teljes jelentés** és **Bezár** gomb.
- **Frissítés:** másodpercenként (nem képkockánként); nincs animáció (Nyugodt kép).
- **Tesztek:** Z84 (`tests/diagwin705.js`).
- Verzió: `VER='7.06'`, `sw.js` `V='drillup-v220'`.
- **Visszaállítás:** `git revert <v7.06 squash commit>` a `main`-en, és a `sw.js` `V` léptetése `drillup-v221`-re.

## v7.07 – Értesítő-szalag: felül, sárga, nagy betű

- **`ui.css`:** egyetlen `#toast#toast` szabály (a `v6.00: „Dioráma”` szakasz előtt, mert utána csak hd2d-szabály állhat):
  - minden képernyőn és a főmenüben felül (`top: safe-area + 6px`), `z-index:400`;
  - sárga háttér (`#f6c453`), sötétbarna félkövér szöveg (`#1b1208`), 26 px (a korábbi 13 px kétszerese);
  - legfeljebb 4 sor (`-webkit-line-clamp:4`), nem vág le;
  - `pointer-events:none`: az alatta lévő gombok nyomhatók, koppintásra nem tűnik el;
  - `display`-t nem állít, így a mozi- és felvételi mód rejtése marad.
- **Törölve:** a v5.97 alsó elhelyezés a nem-Fúrás füleken és a Depó egysoros, levágott változata.
- **Tesztek:** a `tests/physics.js` két értesítő-tesztje átírva.
- Verzió: `VER='7.07'`, `sw.js` `V='drillup-v221'`.
- **Visszaállítás:** `git revert <v7.07 squash commit>` a `main`-en, és a `sw.js` `V` léptetése `drillup-v222`-re.

## v7.08 – drawF / HDFX.post bontás, Dioráma puffer nélkül

- **Kiinduló tulajdonosi mérés (v7.07, Xiaomi 15T Pro, Q2, DPR 3,25, Pixi composite):**
  - zuhanás: 22,4 fps, 44,65 ms = JS 42,03 + várakozás 2,62 ms; ebből `drawF (maradék)` 39,32 ms;
  - egyéb: 22,9 fps, 43,62 ms = JS 29,44 + várakozás 14,19 ms; `HDFX.post` 13,72 ms + `drawF (maradék)` 11,08 ms;
  - Gov: felbontás-lépcső 2 (1,5× sűrűség) és 30 fps-es tartalék – a legnagyobb visszavétel mellett is lassú.
- **`js/fprof.js` szakaszjelölők:** `FPR.mark(c,k)`; 0. csatorna = a `drawF` 11 szakasza (`FPM(k)` az `index.html`-ben), 1. csatorna = a `HDFX.post` 4 lépése (`FM(k)` a `js/hd2dfx.js`-ben). A burkoló a végén a belépési mélységre állítja a vermet (kivétel, korai visszatérés). `TOP` 10-ről 14-re. Új olvasati megjegyzés a jelentésben: a vászon első olvasása a felgyűlt rajzmunkát is kivárja.
- **Dioráma puffer nélkül:** `THEME.wctx(w,h,dp,cv)` azonos méretnél a vászon kontextusát adja (a puffer felszabadul) – Dioráma módban ez a szokásos eset, így elmarad a képkockánkénti teljes képernyős 1:1 másolás. A `HDFX.post` a makett-homály forrását (`HDFX.tilt0`) a halo ELŐTT készíti, a kijelzők előtt `restore` + alapállapot; a világ köré `save` (`THEME.sv` jelző, kivétel után a következő képkocka zárja).
- **Kép:** determinisztikus rögzítés (DPR 2, Canvas2D és Pixi, fúrás / zuhanás / állás): a képpontok kb. 80%-a azonos, a többi ±1, ritkán ±2–3 színérték (kerekítés).
- **Böngésző nélküli mérés (szoftveres grafika, csak irány):** JS 73–78 → 68–70 ms/képkocka; a nagy tétel a vászon első olvasásához (makett-homály) vándorol. A telefonos szám az új bontásból jön.
- **Tesztek:** Z85 (`tests/sect708.js`).
- Verzió: `VER='7.08'`, `sw.js` `V='drillup-v222'`.
- **Visszaállítás:** `git revert <v7.08 squash commit>` a `main`-en, és a `sw.js` `V` léptetése `drillup-v223`-ra.

## v7.15 – mélyzóna sütött darabokból, célhoz igazított minőség-szabályozó, gépvesztés oka

- **Mérés és leltár (böngésző nélkül, mély zuhanás, Q2, DPR 3,25):** a mélyben képkockánként kb. 10 000 Canvas2D-útvonal-parancs rajzolta újra a mozdulatlan részeket (HROCK ~6800 `lineTo`, STRA, HGND, ORB, járatfal + `chunk` törmelék), a Pixi-kép pedig 2–3-szor másolódik a pufferbe (GW, GMACH+GFXP). A tulajdonosi feltevés (a puffer GPU-feltöltése) helyett a fő tétel a képkockánkénti útvonal-raszterezés és JS – ezért a darab-sütés jött előbb, nem a járatrajz Pixi-átírása.
- **Új: `data/wchunk.js` (`WCHDATA`), `js/wchunk.js` (`WCH`):** két, világhoz rögzített darabkészlet (`SZ` 512 puffer-képpont, legfeljebb 14 + 14 darab). A = rétegenként `STRA` + `HROCK`; B = `HSLAB.cut` + `ORB.c2d` + `HGND.decor` + `tunLoop` (a drawF sorrendjében, az izzó repedések a kettő között maradnak). A darab ugyanazokkal a rajzfüggvényekkel, saját kamerával készül; képkockánként csak a látható darabok másolódnak (egész képpontra, simítás nélkül). Feltétel: GW fut, Dioráma-puffer, nincs domb/Turbó, a felszín `SURF_PX`-szel a kép fölött, a lámpamodul (`LMP`) fut, a GPU-bontás nem.
- **Újrasütés:** lépték / K / minőség / réteglista / `THEME.lo()` -> a készlet; B-nél a járattörmelék színe (`lcc`, a kamera rétege), `ORB.ok`, a kitermelt zsebek száma, `HGND.ok`. Járat: a legutóbbi `LASTN` szakasz képkockánként (nyújtás, új szakasz -> csak a környező darab, `TUN_PAD`), a teljes lista `SCAN_MS`-onként (ellenőrzőösszeg -> B kiürül; `TNL.fade` `FADE_Q` lépcsőnként -> az érintett darab). Közös sütési keret `BUILD_MS`; hiányzó látható darabnál az adott képkockában a régi közvetlen rajz fut.
- **`index.html`:** a járatciklus a `tunLoop(x,ox,oy,K,w,h,lcc,gl,lamp,wbx)` függvénybe került (a drawF és a darab ugyanazt hívja); `wchA` / `wchB` kapuk; `HGND.decor(null,…)` csak a kristályfények helyét gyűjti (`js/hd2dground.js`, új `HGND.ok()`).
- **Kép:** a régi és az új út eltérése (átlag 4,4 színérték, az élek ≤ 1 képpont) ugyanakkora, mint két egymást követő képkockáé az animáció miatt (3,8).
- **Böngésző nélküli mérés (szoftveres grafika, csak irány):** JS 48,5 -> 35,5 ms/képkocka, a makett-homály várakozása 18,9 -> 7,7 ms. A fennmaradó nagy tételek: GW.draw és GMACH.render (Pixi-render + másolás), a gép Canvas2D-része, a fények és az utóeffektek.
- **Minőség-szabályozó (`js/base.js` `Gov`):** a küszöbök a célidőből (`Gov.per()`: `MOB.fps()`, kijelző saját frissítésénél `DLOG.P.hz`, legalább 60) × `SLOW_K` 1,2 / `FAST_K` 1,05 – 60-as célnál a régi 20 / 17,5 ms; a takarékos szint (`lr`, 30 fps-es rajzolás) csak `S.set.fps == null` mellett lép, rögzített frissítésnél lenullázódik (`Gov.lrOk()`); 0 / negatív / NaN / ≥ 1 s képkocka nem számít. Napló: „Takarékos szint (Auto képfrissítésnél 30 fps)”.
- **Gépvesztés oka:** `DMG.explode` -> `DLOG.lost(why,d,k,v,tol)` (becsapódás / hő-nyomás / láva / üzemanyag / egyéb, sebesség és tűrés), `strand` -> `DLOG.kind(why)`; `NET.lv` a becsapódás sebessége, a „földet ért” sor ezt írja (eddig a már nullázott `NET.vz`-t).
- **Tesztek:** Z99–Z101 (`tests/v715.js`).
- Verzió: `VER='7.15'`, `sw.js` `V='drillup-v229'`. Visszaállítás: revert + `V` -> `drillup-v230`; a darabok futás közben kikapcsolhatók: `WCH.off=true`.

## v7.14 – a Canvas2D játékmotor kivezetése (tulajdonosi döntés), csak PixiJS

- **Törölve:** `js/gfxauto.js` (GA), `js/gfxmem.js` (GMEM), `js/c2dmach.js` (GM2), a `js/gfxworld.js` lassúság miatti lekapcsolása (a `GW.slow` csak mér), a `data/gfxworld.js` `FT_*` állandói, `SLOW_HOLD`, `SLOW_LO`. `GFXDATA.MODES=['pixi']`; a `GFX.set()` csak újrapróbál; `GFX.active` `'pixi'` vagy `'none'`.
- **Klasszikus téma megszűnt:** `THEMEDATA.KEYS=['hd2d']`, `THEME.set()` nem ír a tárba, `setHTML()` üres. A `THEME.hd()` mindig igaz – a klasszikus ágak holt kódként maradtak (13 modulban), kivezetésük külön lépés. Canvas2D kőzet / zseb / gép rajz marad: dombzónában (a GW szándékosan ki), az ORB-zsebek Dioráma módban, és a régi gép, ha a lánctalpas gépkép ki van kapcsolva.
- **Indulási takarítás:** `GFXDATA.OLD_KEYS` (`du_gfxdec`, `du_gfxman`, `du_gfx`) és `du_theme` egyszer törlődik; `GFX.cleaned` a törölt grafikus kulcsok száma.
- **WebGL-hiány:** `GFX.fail(r)` -> `GFX.scr(true)`: `#glDlg` (z-index 500, alertdialog) HU/EN szöveggel és „Újrapróbálás” gombbal (`GFX.retry()`). A kontextusvesztés-kezelés (vár `RESTORE_MS`-ig, újraépít) változatlan.
- **Gépszín:** `GMACH.pal(hl)` (`BODY_TINT` × `T3_PAL`, szintenként gyorsítótárazva) – `front()` és `turn3d.js`; `GMACH.cur` (2 = Pixi-festett, 0 = régi rajz).
- **Legalacsonyabb minőség (Gov.q = 0):** a GMACH / GSURF / GFXP nem kapcsol le, az OUTL körvonal nélküli gyorsútja megszűnt. Látványprofil: `THEMEDATA.LOQ` (SAT 1,45, LIT 1,06, PAT 1,6, OUTL 1,7, WALL_A 1,3, WALL_DK 0,7, POCK 1,3, RIM, RIM_W). `THEME.lo()`, `THEME.ly()` telítettebb szín (`THEME.sat`, rétegenként gyorsítótárazva), GW mintalépték `GW.pf`, fal `GW.wa`/`GW.wd` (`GW.dk`), `ORB.c2d` nagyobb zseb + meleg perem.
- **Felbontás-lépcsők:** világpuffer `PIX_Q=[.75,1,1.15]` (CSS-képpontonként, q 0/1/2; Auto/natív módban a lépcső szerint, korlát `FULL_BUF_PX`); vászon `Gov.dpr`: kézi q 0/1/2 -> legfeljebb 1,5 / 1,5 / 2×, kímélő (`lr`) 1× / 0,75×; Auto: natív -> 2× -> 1,5× (`Gov.RS`).
- **Visszaút-verem (`core/terrain/trailpack.js`, TPACK):** a lépcsős futamot durvább L-lépcsővé vonja össze (eltérés ≤ `PHYSDATA.TRAIL_TOL_M` = 1,5 m, irányonkénti összhossz és végpont pontos, formátum `[irány, hossz]`). Ív végén `TPACK.tail(S.tr,0,p.t0)` csak az ív saját elemeire; a régi mentés egyszer, a 7 -> 8 migrációban (`Save.VER=8`, `MIG[7]`). Ismételt tömörítés vándorolna (mérve 2,2 m), ezért nincs minden betöltéskor.
- **Járatrajz:** a járatciklus closure nélkül; `TNCONT(t,nt)` – folytatódó szakasznál nincs homlokfal (`capD`), a rövid (< `TNJ_PX`) folytatódó lépcső `TNJ` (két korong); `capD` az előre lefoglalt `CAPP` (Float64Array 34) tömbbel.
- **Napló (DLOG):** fps-határ = `FPS_FRAC` (0,83) × cél (`MOB.fps()`, korlát nélkül a mért legjobb ablak, legalább 60); esésnél 3 mp-es FPR-bontás (`PROF`, `PROFU`), 60 mp-es szünettel, a Diagnosztika alatt nem; `LOST` (index.html `strand`), `ARRIVE` (valódi képkocka-idő `DLOG.P.dt`), fordulás közbeni állapotváltás összevonva + „Fordulások:” összesítő; `since()` javítva; `SN` 400.
- **Tesztek:** Z94–Z98 (`tests/v714.js`); a motorváltás és a klasszikus téma régi tesztjei „mindig Pixi / mindig Dioráma” tesztekre cserélve.
- Verzió: `VER='7.14'`, `sw.js` `V='drillup-v228'`, mentés `VER=8`. Visszaállítás: revert + `V` -> `drillup-v229` (a v8 mentést a régi kód is betölti: a `v` nagyobb, migráció nem fut).

## v7.13 – egységes gépkép, barlangi gravitáció, fúrási sebességkorlát, diagnosztikai napló, felszín előre-építése

- **A) Villogó páncél – gyökérok:** a Pixi (`js/gfxmach.js`) a 8 festett képből rajzolt (sötét acél, `BODY_TINT` szorzó), a Canvas2D a régi `HC` páncélszínnel (8-as szinten lila); a motorváltás (összevető mérés, tartalék) képet is váltott. **Javítás:** `js/c2dmach.js` (`GM2`) ugyanazt a geometriát (`GMDATA`) rajzolja Canvas2D-ben: a színezett test + díszítés + körvonal egy előre sütött vásznon (kulcs: páncélszint + körvonal-vastagság), kosz szorzóval, a fej kis vásznon (horony-minta görgetve, színezés, kúp-maszk, árnyalás, izzás); a lánctalp a meglévő `trackDraw0`. Az `OUTL` `PXM`/`CXM`/`PXA` ága: Pixi nélkül a `GM2.render` fut, a C2D-rátétek ugyanúgy kimaradnak (`GMACH.on`). `GM2.cur` (2 Pixi, 1 Canvas2D, 0 régi rajz) a naplóba megy.
- **Motor-emlék (`js/gfxmem.js`, `GMEM`):** `du_gfxdec` (eng, t, v, ctx = képernyő + DPR + grafikai mód, why) – 3 nap után, verzió- vagy kijelzőváltáskor érvénytelen; az első képkockán, a `GFX.frame` előtt érvényesül. Kézi felülbírálás `du_gfxman` (a / pixi / c2d; kézi Pixinél `GA.ph = 2`), újramérés gomb. Az URL `?gfx=` elsőbbséget kap.
- **B) Fordulási modell:** `js/turn3d.js` `model(hl,ht,lit,pm)` festett gépnél a `GM2.pal(hl)` acélszínt kapja (`GMDATA.T3_PAL` × `BODY_TINT`), a hossz `o.sx = GMDATA.T3_SX` (1,184 = a festett test átlátszatlan szélessége / a 3D modellé); a T3-vászon 31·K széles. `front()` is a festett színt kapja.
- **C) Barlangi gravitáció:** `core/terrain/cavefloor.js` (`CFL`: fenék, mennyezet, rés, járható szél, tó víztükre, süllyedés – tiszta, nem foglal), `js/cavegrav.js` (`CAVG`: barlang-keresés ritkítva, `should/settle/ahead/wet/water/held`). Bekötés: `NET.floor` a barlang fenekét is ismeri, `NET.physics` nem-zuhanó ágában `CAVG.should()` -> `NET.begin('cave')`, a zuhanás részlépésében a tóban `CAVG.water`, a barlang közepén a karok nem fognak (a sebesség nem esik `VMIN` alá), a `simRun` álló gépnél is lép, ha barlangban esnie kell, a `step()` `fa`-ja a fenéken a járható szélig szabad. A Pokol bejárata (lávató) kimarad. Állandók: `PHYSDATA.CAVE_*`, `LAKE_*`.
- **D) Fekete felszín:** `js/surfwarm.js` (`SWARM`) felfelé úton 160 m alatt képkockánként egy hiányzó égbolt-csempét (`HSKY.tile`) előre elkészít az aktuális napszakra, a 2D-vászon elvesztését (`isContextLost`) észleli és újraépít; minden csempe-építés, az érkezés és az utána következő leghosszabb képkocka a naplóba kerül. **Nem igazolt:** fej nélkül nem reprodukálható, csak a tulajdonosi telefonpróba igazolhatja.
- **E) Fúrási sebesség:** `core/physics/rop.js` `vlim(UCS)` (5 MPa alatt 1 m/s, 250 MPa felett `V_DRILL_MAX`, köztük log-lineáris) és lágy telítődés `sat(v,L) = v / (1 + (v/L)^4)^(1/4)` a szorzók UTÁN; `o.vRaw` a régi érték. Csúcsfej az üledékben 2,83 -> 0,93 m/s, kezdő fej változatlan.
- **F) Diagnosztikai napló (`js/dlog.js`, `DLOG`):** előre lefoglalt körkörös puffer (2048 bejegyzés, tipizált tömbök, internált szövegtábla), képkockánkénti figyelés primitív összehasonlítással; az akadások 1 mp-en belül egy sorba vonódnak; azonos hiba 2 mp-en belül számlálóval. A szöveg csak megnyitáskor / másoláskor áll össze (fejléc: verzió, kezdet, teljes időtartam, bejegyzésszám). Beállítások és a Diagnosztika ablak „Napló” gombja; vágólap + szövegmezős tartalék.
- **Tesztek:** Z89–Z93 (`tests/v713.js`, 20 teszt), Z31 (`tests/physics.js`) a `vRaw`-ra.
- Verzió: `VER='7.13'`, `sw.js` `V='drillup-v227'`. Visszaállítás: revert + `V` -> `drillup-v228`; a motor kézzel is választható.

## v7.12 – képzeletbeli rácsháló, íves fordulók, koppintásos célzás, helybenfordulás

- **Új fájlok:** `data/grid.js` (`GRIDDATA`: `CELL_M` 4,5 m, `R_TIGHT_M` 4,5, `R_HALF_M` 9, `R_U_M` 9, `PIVOT_S` 1,35 s, koppintási küszöbök, átlátszóságok), `core/terrain/grid.js` (`GRID`: tiszta, Node alatt is fut – `snap/next/appr/ci`, rétegsorok `lay/layerAt/lrow/row`, ívtervező `plan(o,x,d,cur,mv,tx,td)` újrahasznosított objektumba, `path/qarc/upath` előre lefoglalt `Float32Array`-be, `uside`), `js/gridnav.js` (`GRN`: célzás-állapotgép, `cap/after/sync` pontos megállás, `yaw` helybenfordulás, `dust`, `draw`, `tap` + pointer-figyelők a `#cv`-n). Mind az `index.html`-ben és az `sw.js` `A` listájában.
- **Ívek (`js/arc.js` `ggo/gplan`):** menet közben merőleges váltás -> nekifutás a következő csomópontig (`a1`), majd fél-U (R 9); állóhelyből szűk ív (R 4,5); menet közben visszafordulás -> teljes U (két negyedív, vízszintesen lefelé, függőlegesen a bázis felé); felszínről lefelé egyenes; állóhelyből hátra a régi viselkedés. A régi kísérleti ív (`S.set.arc = 1`) bekapcsolva elsőbbséget kap (a `UT.R()` is a régi sugarat adja).
- **Koppintás:** föld alatt (2,5 m alatt) a gép közelében (≤ 14 cella) – a cél csomópontra kerül; az út egyenes – (megállás) – ív – egyenes; a `step()` a `ARC.cap/after` horgon át pontosan a fordulópontban és a célban áll meg (`GRN.sync` az ív végét a szimuláción belül kezeli). Bármely kézi irányparancs (`go()` nem a `GRN`-től) leállítja a célzást. Elakadásnál (tele raktér, üzemanyag) 2 mp után leáll.
- **Felszíni helybenfordulás:** `GRN.yaw` smootherstep-pel `PIVOT_S` alatt fordít (közben a gép áll), a talpfázis `GRN.tp` a sebesség-profillal halad; `js/turn3d.js` a lánctalpszemeket `o.tp` szerint ellentétesen mozgatja; por és kő (`PP.du`) a két talp alól ellentétes irányba (Nyugodt kép: fele por, kő nélkül).
- **Zsebek:** `core/terrain/pockets.js` a zseb középpontját (x, d) csomópontra igazítja.
- **Beállítások:** „Rácsos irányítás …” (`S.set.grid`, alapból be), „Rácsháló megjelenítése” (`S.set.gridv`, alapból ki) – a „Gép és irányítás” fülön; angol szövegek az `i18n_en.js`-ben.
- **Javítás:** `js/surfpush.js` – a felszínre tolás kimenete (`ang`, `dy`) az első lépés előtt is véges.
- **Tesztek:** Z88 (`tests/grid712.js`, 13 teszt); a régi kamrás / ív-kikapcsolás tesztek `S.set.grid = 0`-val futnak.
- Verzió: `VER='7.12'`, `sw.js` `V='drillup-v226'`. Visszaállítás: revert + `V` -> `drillup-v227`, vagy játékon belül a „Rácsos irányítás” kikapcsolása.

## v7.11 – Dioráma kamera hátrébb

- **Tulajdonosi kérés:** az alapnézet túl közeli; legyen olyan, mint a kicsinyített kép (mérce 5,6 m helyett ~9,8 m), föld alatt is.
- `THEMEDATA.CAM_Z` 1,8 -> 1,03; `CAM_ZMAX` 2 -> 1,14. A drawF-ben Dioráma módban `zo = min(CAM.zoom()·CAM_Z, CAM_ZMAX)` – a föld alatti közeli kamera (`CAM.z` = 2) így legfeljebb 1,14×; a klasszikus nézet változatlan (`zo = CAM.zoom()`).
- Mért mérce (394×853): felszín 5,6 -> 9,7 m, föld alatt (1,5 km) 5,0 -> 8,8 m. A nagyobb látott terület miatt több kőtömb rajzolódik (kötegelve).
- Verzió: `VER='7.11'`, `sw.js` `V='drillup-v225'`. Visszaállítás: revert + `V` -> `drillup-v226`.

## v7.10 – infószalag-sor, zsebfinomítások, relikvia-sávok, kötegelt kőtömbök, (e) GPU-bontás

- **(d) tulajdonosi mérés (v7.09, Xiaomi 15T Pro, Dioráma, 704 m):** alap (8. szakasz) 25,6 ms = JS 7,6 + GPU 18 ms; nyereség: kőtömbök ~4,7 ms, makett-homály ~1,9 ms, fények / műszerfal / Pixi ~0. Az 1. és a 7. (1×) szakaszban a JS 73 / 41 ms-ra ugrott (a GPU a rajzhívásokat a JS-ben várakoztatta) – ezek nem értékelhetők. Egy későbbi (c) mérésben a Gov 1,5×-re és 30 fps-re lépett, a képkocka mégis ~26 ms maradt: a költség inkább a rajzhívások száma, mint a képpontszám.
- **Kőtömbök (`js/hd2drock.js`):** a geometria előre lefoglalt `Float32Array`-be gyűlik, majd stílusonként egy útvonal + egy kitöltés / vonal (rétegenként ~12 hívás a tömbönkénti 4–5 helyett); a tónus `THEMEDATA.HROCK.NQ` (4) alfa-fokozatra kerekítve, `CAP` tömb / réteg.
- **(e) GPU-bontás (`js/gpub.js`):** 11 elem (tilt, hrock, rock, sky, surf, emit, mach, light, dash, dpr15, dpr1), mindegyik két alapszakasz között, 23 × 4 mp = 92 mp; nyereség = a két szomszéd alap átlaga − szakasz; JS-kiugrás (> 1,8 × alap-medián + 3 ms) jelölve, a kiugró alap a viszonyításból kimarad. A drawF-szakaszok (FPM 1–9) `GPUB.cx(x,s)`-sel némíthatók: a szakasz rajzhívásai egy néma Proxy-vászonra mennek, a játéklogika fut. A kapcsolók kulcs szerint: `GPUB.off('tilt'|'hrock'|'light'|'dash')`, a felbontás `GPUB.dpr()` a `Gov.dpr`-ben.
- **Infószalag (`ui.css`):** állandó 20 px-es sor a `#top` és a `#v` között (flex), 12 px, egy sor, „…”; nyugalomban sötét, `.tshow`-ra sárga; a főmenüben kis rögzített címke.
- **Zsebek:** `ORESDATA.POCKET` W_MIN (1,5%), KG_MAX_TOP (200 kg, LY1–2), fényudvar (`ORB.glow`, `'lighter'`, távoli nézetben).
- **Relikviák (`js/relics.js`):** 12 nem átfedő mélységsáv 20 m – 6371 km, p = 1,2 / sávhossz (~70% / sáv), a Kristálytojás a belső magban, a középponttól 2 km-en belül biztos; a rajzok véletlen részletei a régi sorrendhez kötve.
- **Tesztek:** Z87 átírva az (e)-re, Z11 új relikvia-teszt, `tests/physics.js` szalag-tesztek.
- Verzió: `VER='7.10'`, `sw.js` `V='drillup-v224'`.
- **Visszaállítás:** `git revert <v7.10 squash commit>` a `main`-en, és a `sw.js` `V` léptetése `drillup-v225`-re.

## v7.09 – ásványzsebek, (d) GPU-bontás

- **Kiinduló tulajdonosi mérés (v7.08, Xiaomi 15T Pro, Q2, DPR 3,25, Pixi composite):** zuhanás 47,5 fps, 21,07 ms = JS 7,35 + GPU / böngésző / várakozás 13,72 ms; egyéb 46 fps, 21,76 ms = JS 7,7 + 14,06 ms. A JS már nem szűk keresztmetszet; a Depó (Pixi) 120 fps-sel fut, a Canvas2D-motor is ~21 ms – a költség a Canvas2D játéknézet GPU-oldalán van.
- **(d) GPU-bontás (`js/gpub.js`, `js/diag.js` 'gpu' mód):** 8 × 6 mp (alap, makett-homály ki, fények + sötétség ki, HROCK ki, műszerfal-vásznak ki, Pixi-beillesztés ki, felbontás 1×, alap újra); a kirajzolt játék-képkockák köze és JS-ideje szakaszonként (1 mp bemelegedés kihagyva), nyereség = alap − szakasz, sodródás = alap a végén − az elején. A mérés alatt `Gov.frame` és a `GA` motorválasztás áll. Kapcsolók: `GPUB.off(k)` az `index.html`-ben, a `js/hd2dfx.js`, `js/base.js`, `js/drillui.js`, `js/gauges.js`, `js/steam.js` fájlokban.
- **Ásványzsebek:** `data/ores.js` (24 ásvány, 3 atlasz `assets/ores/*.webp`, 256 px-es cellák, `tools/ores_atlas.py`), `core/terrain/pockets.js` (`PK`: 18 m-es cellák, hash, ár^−0,5 ritkaság, a réteg hozamához igazított tömeg), `js/orebind.js` (`ORB`: gyűjtés a `step()`-ben friss kőzetben, `S.pk` / `S.pkm` mentés, Canvas2D `drawImage`, Pixi-sprite-készlet a `GW.pockets`-ben; Dioráma módban a Canvas2D rajzol a HROCK fölé). 13 új ásvány 0 kg/m-rel a `data/catalog.js`-ben (csak zsebből); a `veinbind` és a `lab` csak hozamos ásványt választ.
- **Tesztek:** Z86 (`tests/ores709.js`), Z87 (`tests/gpub709.js`).
- Verzió: `VER='7.09'`, `sw.js` `V='drillup-v223'`.
- **Visszaállítás:** `git revert <v7.09 squash commit>` a `main`-en, és a `sw.js` `V` léptetése `drillup-v224`-re. A mentésben maradó `S.pk` / `S.pkm` a régi kódot nem zavarja.

## v7.16 – felszín és depó előre sütve, befagyasztott fejlesztések, festett relikviaképek

- **Ég:** `render/skybake.js` (`SKB`) – kisütött égsáv, foglalásmentes ég és domb (`hpN` Float32Array-nézet).
- **Felszíni világítás ki:** `render/surflight.js` (`SFL`).
- **Befagyasztás (K1/K4):** `data/freeze.js` (`FREEZE`) – a felszíni épületek és a depó fül elért szintje marad, csak a fúrószár fejleszthető; fix SG-3 torony, szakaszos fúrás csőcserével.
- **Bázis-csempék:** `render/surfbake.js` (`SBK`) – `TILE_M` 20 m-es csempék, kemény kulcs (`key()`), elavult csempe a cseréig rajzolódik, képkockánként legfeljebb egy sütés; daru és csigasor áll (K3).
- **Depólánc:** `render/gfxyard.js` (`GYARD`) – olajtartály és depó a `GBASE.bake` útján; `data/gfxsurf.js` `OIL`, `YARD`, `TRAIN.HOME0` 238.
- **Relikviák:** `assets/relics/<id>.webp` (12 db, 720×510) a vászonrajzok helyett; `REL.img(id)` az útvonalat adja.
- **Böngésző nélküli mérés (szoftveres grafika, csak irány):** felszín 35,4 -> 4,6 ms/képkocka. Nyitott: barlang 10,9 ms, depó fül 25 ms, 120 fps és a 0,6 ms-os keret a telefonos Diagnosztika (f) méréssel.
- **Tesztek:** Z102–Z109.
- Verzió: `VER='7.16'`, `sw.js` `V='drillup-v230'`. Visszaállítás: revert + `V` -> `drillup-v231`.

## v7.17 – festett jelenetképek (Gemini-sorozat)

- **Adat és betöltő:** `data/scene.js` (`SCNDATA`: fájlok, méretek, a műhelykép helye méterben, csillag-, járat- és útparaméterek), `render/scene.js` (`SCN`: egyszeri betöltés, `ok(k)`; amíg egy kép nincs meg, a régi rajz marad). A 8 kép `assets/scene/*.webp`, az `sw.js` alap-listáján (offline).
- **Égbolt:** `sky_mine.webp` a közeli hegy-réteg (`HSKY` 'mt', index 1) textúrája, szürkére normálva (átlag-világosság .445, a `GAIN.ridge` konvenciója); `sky_clouds.webp` 2×2-es atlasz a csíkból, lágy oldalszélekkel; a cserét `SCN.sky()` végzi új Pixi-példánynál is, a `SKB` újrasüti.
- **Csillagok:** az `index.html` égbolt-ágában `SCN.stars()` (csíkkép, `(1 − nappal)·0,9` átlátszóság, áll); kép nélkül a régi 60 pont.
- **Műhely:** `GBASE.fWS` → `SCN.ws()` (festett kép, éjjel `ws_light.webp`), a felirat a fatáblán (HU/EN); a C2D lámpafény `SCN.wsX/wsZ` helyein. A kép betöltése `GSURF.ver`-t léptet (újrasütés).
- **Járatfal:** `tunH`, `tunV`, `capD`, `TNJ` kitöltése `SCN.tun(x)` (a csempe sötétítve, 88 világ-px, `SCN.o(ox,oy)` origóhoz rögzítve; save/translate/scale/restore, foglalás nélkül); a kép betöltése `WCH.flush()`.
- **Út:** `GBASE.roadBand` – `road.webp` sáv a talajsávon, `ROAD.X` −58…12 m, 16 × 2 m-es ismétlés, felső szegély a talajszinten.
- **Panelkeret:** `ui/components.css` – `.du-panel:not(.du-panel--inset)` és a modálcsalád 9-szeletes `border-image` (`panel_frame.webp`, 2046×1246, körbevágva, nem nyújtva; szelet 320 kép-px, 22 px széles, 8 px kifelé, `fill`, `round`).
- **Varratok kicsinyítés után** (szél ↔ szomszéd oszlop aránya): sziluett 0,98×, út 0,84×, járatfal 1,06× / 1,07×, csillagok üres szél.
- **Teszt:** Z111 (`tests/scene717.js`). Verzió: `VER='7.17'`, `sw.js` `V='drillup-v231'`.
- **Visszaállítás:** `SCN.on=false` futás közben a régi rajzra vált; véglegesen `git revert` a v7.17 squash commitra és `V` léptetése.

## v7.18 – képfrissítés-zuhanás javítása (darab-kapacitás, C-készlet, rajzmunka-őr, gép-rajz vágása)

- **Ok (telefon, v7.17, 09:07–09:52):** natív felbontáson (DPR 3,25, 1281×2408-as puffer) készletenként legfeljebb 24 darab látszik, a WCH fix 14 + 14-es kapacitása kevés volt. A látható darabok egymást ürítették ki: álló gépnél 5 mp alatt 531 sütés és 531 kiürítés (~100 sütés/s), és minden képkockában közvetlen rajzra is esett. A szabályzó (Gov) 09:07:34-kor natívra lépett, és onnan nem lépett vissza, mert a `draw()` csak a 200 ms alatti képkockákat adta át a `Gov.frame`-nek (5 fps ≈ 200 ms). A v7.17-es járatfal-minta (`SCN.tun`) minden élő és sütött járatrajzot nehezebbé tett.
- **Kapacitás (`js/wchunk.js`, `data/wchunk.js`):**
  - A kapacitás a látható darabszámhoz igazodik: `nv + nc + nr + 2`, legalább `MAX_*`, legfeljebb `MEM_CH/2` (C-nél `MEM_CH`).
  - Látható darab nem ürül ki: az `alloc` null-t ad, ha csak az ebben a képkockában használt darabok maradtak.
  - `WCH.over`: ha a látható rész a memória-korlátba sem fér, a készlet nem süt, a hívó közvetlenül, mintával rajzol.
  - `MEM_CH:64` darab × 512² × 4 B ≈ 64 MB felső korlát. A tartalék-vásznakból legfeljebb `POOL_MAX` marad meg, a többi 0×0 (`trim`).
- **C-készlet (felszín közelében, `Ys ≥ SURF_PX`):**
  - Csak a járatok sülnek, a felszíni vonal alatt, ugyanazzal a vágással, mint a közvetlen rajzé. Mélyben a C, fönt az A/B szabadul fel.
  - Átmeneti egyszínű tartalék (`SCN.fb`) csak akkor, ha a készlet léptéke már állandó (`WCH.rdy`), és a darab a következő képkockákban elkészül. Kamera-mozgás (CAM/LOOK nagyítás) közben a mintás élő rajz marad.
- **3000-es járatlista:** a `push+shift` eltolást a `WCH.shift` felismeri (`SHIFT_N` előre mentett hivatkozás), így nem ürül minden új szakasznál a B/C. Ha nem tudja párosítani, üríti.
- **Falpárkányok (`js/hd2dtex.js`):** a `HTEX.wall` párkányai eddig képernyő-koordinátából és a helyi pontindex páratlanságából sorsolódtak. Ezért mozgáskor újrasorsolódtak, és a sütött darab más párkányt kapott, mint az élő rajz (levágásnak látszott a darabhatáron). Most `HTEX.o(ox,oy)` (a `tunLoop` állítja) és az 5 px-es járatrács indexe dönt.
- **Szabályzó vakfolt (`index.html` `draw()`):** a `Gov.frame` most az 1000 ms alatti képkockákat kapja (az 1 mp feletti háttér-szünetet továbbra sem).
- **Rajzmunka-őr (`js/fxguard.js`, `data/fxguard.js` `W_*`):**
  - Ha a felgyűlt világ-rajzmunka tartósan a határ fölött van (`N_OVER·wK` képkocka), sorban visszavesz egy lépést: járatfal-minta (`SCN.cut`), majd közvetlen járattörmelék (`TNLT`).
  - Mindkét lépés próbával jár. Csak akkor marad meg, ha a képkockaidő legalább `IMPROVE`-szorosára javul; különben „nem ez volt az ok”, és visszaáll (`wbad`).
  - Hiszterézis: `W_HOLD_MS` tartás, majd `W_RESTORE_MS` tartósan alacsony várakozás után visszaállít, és a következő lépés `wK`-szor (legfeljebb `W_BACK_MAX`) később jöhet.
  - Minden lépés a naplóba kerül HU/EN nyelven (`DLOG.C.RG`). A próba eredménye külön kódon (`RGT`) a két képkockaidővel.
  - Nem nyúl a játékmenethez, a Nyugodt képhez és a mentéshez; képkockánként nem foglal memóriát.
- **Gép-rajz kiugrása (09:50:25, `drawF: gép rajza` 20,7 ms):** nagyítva felnézve a gép részben vagy egészen a képen kívül esett, az `OUTL` mégis 9 teljes méretű másolatot (8 körvonal + test) és a körvonal-vásznak raszterét készítette (Q2-n 2× nagyításnál 2,78 Mpx/képkocka, a képernyő 4,2-szerese). Most a befoglaló téglalap a vászonra vágódik (+T+2 px). A képen kívüli gépnél 8×8-as láthatatlan téglalap jön, az `olC` nem zsugorodik. Bólintás (`SUSPB.alpha`) közben nincs vágás. Csak a Pixi-úton.
- **Mérés (fej nélküli Chromium, szoftveres raszter – csak arány, a telefon dönt):** `tools/perf/world.js`, `tools/perf/chunks_vs_live.js`.
  - Mélyben, 700 m, natív: v7.17 5 mp alatt 779 sütés / 779 kiürítés → v7.18: 0 / 0; kőzetrétegek JS 15,6 → 4,5 ms.
  - A tulajdonos helyzete (48 m, 2× nagyítás, a felszín a képen):
    - felgyűlt rajzmunka natív 37,0 → 27,6 ms, Q-lépcsővel 14,4 → 10,1 ms;
    - gép rajza 27,8 → 10,1 ms (natív), 11,7 → 5,0 ms (Q).
- **Képi egyezés (`docs/perf/v718_*.jpg`; élő = v7.17-es út, darab = v7.18):**
  - Felszín és felszínközel, 0,4–3× nagyítás: varrat és levágás nincs. Az eltérés 0,4×-nél ≤ 3%, 3×-nél 0%, és csak 1 px-es vonalak élsimítása. A tartalék a darab elkészülte után nem rajzol.
  - Mélyben 0,4×-nél régi (v7.15 óta) eltérés: élőben a `HROCK.draw` a `MAXR`/`MAXB` korláton kilép (nincs kőtömb-körvonal), a 512 px-es darabban rajzol. A v7.17 ezt felbontásfüggően váltogatta; nem módosítva.
- **Ismert, nem módosított:** a `drawF` réteg-kitöltésénél képkockánként `new DOMMatrix`, az `OUTL`-ban `x.getTransform()` (foglalás a fő ciklusban; régi).
- **Tesztek:** Z112 (`tests/v718.js`). A `tests/fall705.js` járatfal-ujjlenyomata frissítve (`tun`), és a párkányok nélküli sorozat továbbra is azonos a v7.04-gyel (`GOLD_TUN_NOLEDGE`). Verzió: `VER='7.18'`, `sw.js` `V='drillup-v232'`.
- **Visszaállítás:** futás közben `WCH.off=true` (élő rajz), `FXG.reset()` (őr-lépések vissza). Véglegesen `git revert` és `V` → `drillup-v233`.

## v7.19 K0 – a felszíni összeomlás mérése (folyamatban)

- **Kiindulás:** a v7.18-as telefonos teszt (sandbox, Auto, 1,5×) a 30 km-es út után a felszínen (Tűzhegy → bázis) 4–10 fps-re esett; felgyűlt rajzmunka 58–66 ms/képkocka. A rajzmunka-őr két lépése nem érte el az okot. Fej nélkül nem állítható elő (eső, sár, vulkán, 30 km-es aknák kizárva: `tools/perf/surf.js`).
- **Állapotkép-napló** (`js/dlog.js` `DLOG.snap`, kódok `ST_TN`…`ST_POS`): 60 mp-enként (`SNAP_MS`), HAZA indulásakor és a bázisra érkezéskor. Járatszakaszok száma és összhossza, darabok (A+B, C), mentés (`Save.len`, a meglévő mentés-szövegből), tartalék vászon (`WCH.pn()`), részecskék (`pr`), fények (`DBG.ltn`), időjárás, x, mélység, sandbox/normál. Az `{s}` mindig állandó szöveg (a szövegtár nem telik meg).
- **Teszt:** Z113 (`tests/v719.js`). Verzió: `VER='7.19'`, `sw.js` `V='drillup-v233'`.
- **Vászon-nyilvántartás** (`DLOG.CVR`, `DLOG.cvs`, kódok `ST_CV`, `ST_CVN`, `ST_HEAP`): a dlog.js gyenge hivatkozással (WeakRef) nyilvántartja a létrehozott vásznakat; az állapotkép kiírja az élőket, a képpontjukat, az újakat és a JS-memóriát.
- **Mérési eredmény (2026-12-19, telefon, normál mód, 64 perc):** nem halmozódik semmi (élő vászon 106–202, 11–24 MP, percenként ~8 új, JS-memória 26–30 MB) – a vászon-csere feltevés megdőlt. A lassulás egy lépésben jön és az újraindításig tart; a Pixi-depó nem lassul, csak a 2D-s játéktér (gép rajza 1 → 21–30 ms). Mindkét összeomlást (v7.18 16:54:26 → 16:56; v7.19 19:57:02 → 19:58:32) a natív felbontásra (`Gov.rs` 0, DPR 3,25) lépés előzte meg; az egészséges futásban soha nem lépett 0-ra. A szabályozó a depó gyors képkockáiból (ott nincs 2D-s játéktér) lépett felfelé.
- **Javítás (kapuőr-jóváhagyással):**
  - `Gov.rsMin()`: érintőképernyős eszközön (`Gov.tch`, a `guess()`-ből) Auto módban, `DPR_CAP` (2) fölötti DPR-nél a legkisebb lépcső 1 (2×). A `frame()` nem lép ez alá, a `dpr()` sem ad natívat. A kézi „Natív felbontás” (`natV`) és a kézi fokozatok változatlanok.
  - `Gov.tick(ms)`: a `draw()` két hívása ezen át megy. Csak akkor tanul, ha az előző rajzolásban a játéktér kirajzolódott (`Gov.wf`, a `drawF` állítja a korai kilépések után); különben a gyors szakasz számlálója nullázódik.
  - Napló: `RSCAP` – induláskor és változáskor a legkisebb lépcső és a DPR. Diagnosztika: a „Képfrissítés” sor a tényleges korlátot mutatja (`MOB.fps()`), nem mindig „60 fps”.
  - Tesztek: Z113.
- **Második telefonos napló (v7.19.129, 11 perc):** a felső határ tartott (nincs `-> 0`), 9 percig egészséges játék (érkezéskor a leghosszabb képkocka 42–56 ms). 23:02:47-kor az (f) indításával azonnal 4–6 fps lett, és az (f) vége (23:03:47) után is lassú maradt (190–225 ms, felgyűlt rajzmunka 122 ms). Az (f) minden egység határán `getImageData`-t hívott a játéktér-vásznon. Normál játékban más ilyen visszaolvasás nincs (`hd2dground`, `realism`, `hd2ddepot`: saját, egyszeri vásznak). Valószínűleg két kiváltó van ugyanazzal a tartós hatással: a natív felbontás és az (f). A korábbi naplókban az (f) időpontja nem látszott; az utasítás az volt, hogy esésnél indítsák.
- **Javítás (tulajdonosi jóváhagyással):**
  - `FPR.flush` 1×1-es segédvásznon (`FPR.sx`, `willReadFrequently`) át olvas: `drawImage(világ → 1×1)` és `getImageData` a segédvásznon. A kivárás megmarad.
  - `DLOG.diag`, kódok `DGB` / `DGE` / `DGX` / `DGR`: a mérés indulása (`DIAG.begin`), vége (`finish`, fps és képkocka) és megszakítása (`cancel`); a vászon-újraépítés.
  - `DIAG.rebuild()` (diagnosztikai gomb „Játéktér-vászon újraépítése (próba)”): `THEME.flush()` (világpuffer, HDFX-pufferek, ég- és textúra-gyorsítótár), fúrás nézetben `view()` – új `#cv`. Automatikusan nem fut; az automatikus újraépítés csak telefonos igazolás után, külön jóváhagyással.
  - **Figyelem:** fej nélkül a világ közvetlenül a `#cv`-be rajzol (`THEME.buf` null), és a `#cv` minden nézetváltáskor újra létrejön. A 19:52-es naplóban a depóból visszatérve mégis lassú maradt, tehát lehet, hogy a visszaesés nem vászonhoz kötött, hanem az egész folyamatra szól; ilyenkor a gomb nem gyógyít. Ezt dönti el a telefonos próba.
- **Harmadik telefonos napló (v7.19.130, 32:04):** 0–3:00 egészséges (58 fps, JS 6,3 ms, kőzetrétegek 0,2 ms). +03:04-kor 24 m-en 29 fps (a vásznak 19,8 MP-t foglalnak, addig 11–17 MP). +04:01.5 `lr 0 -> 1`, +04:05.3 az első rajzmunka-őr sor, utána 150–175 ms-os képkockák. A tun/deb próba nem segített. Utána végig: föld alatt 6–8 fps, felgyűlt rajzmunka 47–98 ms, kőzetrétegek 23–47 ms; a felszínen tétlenül 50–60 fps. Az újraépítő gombot +30:00.7-kor és +31:16.9-kor megnyomták, nem segített. `lr` 21:57-kor visszaállt 0-ra, gépvesztés és új játék után is maradt. WebGL környezetvesztés nem volt, heap 28–30 MB, élő vászon 105–178.
- **D-kör (tulajdonosi jóváhagyással, csak diagnosztika, javítás nincs benne)** – H1: a 2D vásznak elvesztik a GPU-gyorsítást (GPU-memóriakeret); H2: a Pixi-beillesztés drágul; H3: a sütött darabok gyorsítótára elfajul:
  - **D1:** `FPR` METH: `WCH.frame`, `WCH.draw` (a látható darabok másolása), `WCH.paint` (sütés, a draw-ból levonódik). Eddig a „kőzetrétegek” szakaszban látszottak.
  - **D2:** `DLOG.cvp(kind)` / `DLOG.cvpRun(kind)`, kódok `CVP`, `CVP0`, `CVPG`. Négy friss, eldobható vászon (forrás 256², cél 512², nyelő 1×1, WebGL-cél 512²).
    - 2D: 16 elforgatott, áttetsző `drawImage` a célra, utána a cél másolása az 1×1-es nyelőre. Forrásként használva a böngészőnek végre kell hajtania a felgyűlt munkát: rajzolási lánc, visszaolvasás nélkül.
    - WebGL→2D: a futó `GFX.view` 512²-es darabja egy friss 2D vászonra (ugyanaz a művelet, mint a `GW.draw` beillesztése), majd a nyelőre.
    - Mindkettőnél 3 kör, a legkisebb idő számít. `getImageData` / `toDataURL` / `toBlob` sehol; új WebGL-környezet nincs (vö. `DIAG.gpu()`); a végén minden vászon `width = 0`.
    - Alap 20 mp-cel (`CVP_BASE_MS`) azután, hogy a Pixi fut és a világ kirajzolódott (a `GFX.view` valódi méretű; a főmenüben 1×1-es). Utána a rajzmunka-őr jelzésére (`FXG.end`, 30 mp-enként), legfeljebb 60 mp-enként (`CVP_GAP_MS`), `setTimeout`-ban, a képkockán kívül. `DIAG.busy` alatt és háttérben nem fut.
    - A `CVPG` sor a játékbeli Pixi-beillesztés JS-idejét (`GW.bl`) és a felgyűlt rajzmunkát (`FXG.w`) írja.
  - **D3:** `DLOG.CVR.src` / `nm` / `who()`: a vászon létrehozásakor a hívási verem első, nem dlog.js-es fájlneve (beágyazott szkript: `index.html`; a próba címkéje „D2 próba/probe”; legfeljebb `CVS_MAX` = 48 forrás).
    - `DLOG.cvs()` forrásonként összegez (`an`, `ap`), `DLOG.cvtop()` a top 5-öt írja (`ST_CVS`) foglalás nélkül. Megjelenik a pillanatképben, és `CVB_MS` (2 mp) után a `lr` / `rs` / `q` változása és 25 %-nál nagyobb nagyítás után (`CVB`).
    - `DLOGDATA.N` 2048 -> 4096.
  - **D4:** `GPUB.EL` + `pix` (Pixi-világ ki: render + beillesztés; a 2D rajzol, darabok nélkül) és `wch` (sütött darabok ki), a felbontás-szakaszok előtt; 27 × 4 mp = 108 mp. A `WCH.frame` az (e) alatt is fut (eddig a teljes bontás alatt ki volt kapcsolva), csak a `wch` szakaszban nem. Ezért mélyben a régi „kőtömbök ki” szakasz nyeresége kb. 0, mert a kőtömbök a darabokba sülnek.
  - **D5:** `FXGDATA.W_STEPS` = `tun`, `deb`, `wch`, `pix`; `W_DIAG` = `wch`, `pix`. A diagnosztikai lépés `SETTLE_MS` (2,5 s) próba után mindig visszaáll (`wbad` = 1, a munkamenetben egyszer). Naplóz: JAVULT / nem javult, a két képkockaidővel. `FXG.wd(k)` a `js/wchunk.js` és az `index.html` felé.
  - Tesztek: Z114 (`tests/v719.js`), frissítve Z87 (`gpub709.js`), Z101 (`v715.js`), Z58 (`hd612.js`). `sw.js` `V='drillup-v234'`; a `VER` marad `'7.19'` (a K0 kör még nincs elfogadva, az APK a buildszámról azonosítható).
  - **Következő mérés:** összeomláskor föld alatt (c), (e) (`pix` / `wch` szakasszal), az újraépítő gomb, majd szükség esetén az app teljes bezárása és újranyitása ugyanazzal a mentéssel. (f) nem. Javítás csak a napló kiértékelése és a tulajdonos jóváhagyása után.
- **D-kör mérései (v7.19.131):** két napló „Kijelző saját (120 Hz+)” képfrissítéssel (28 és 16 perc): a takarékos szint ennél a beállításnál nem léphet (`Gov.lrOk`), összeomlás nincs, a vásznak 24,6 MP-ig nőttek (a 32:04-es fordulatkor 19,8–24 MP). Egy rövid napló (5:23) Automatikus képfrissítéssel: `lr 0 -> 1` +19,5 mp-kor, utána ~3,5 perc föld alatt (895–1152 m) összeomlás nélkül. A D2 alapmérés mindhárom futásban 0–0,2 ms (induláskor gyorsítva). Hosszabb Automatikus mérés kell.
- **v7.19 (sw v235, a játékos kérésére):** `FREEZE.DEPOT = false` – a depó fül épületei (raktártelep, szalag, vagonok, mozdony) újra fejleszthetők; a felszín (`SURF`) és a torony (`RIG`) marad befagyasztva. Ok: első szinten a raktártelep 5 t, a gép rakománya nem fért el, a fúrás megállt. A K4 végigjátszás-mérésnél ezt figyelembe kell venni. Teszt: `tests/surf716.js` (F3).
- **v7.19 (sw v236, tulajdonosi jóváhagyással, `docs/TERV_depo_kamera.md` 1. pont):** vonatindító teli depónál. `DEP.act()`: ha a gépen van rakomány és a depó tele (`stock() >= val('s')`), a fő gomb a vonatot indítja („Vonat indítása – eladás / elszállítás”, `k:'sell'`); a vonat úton: letiltott „A depó tele – a vonat úton… N mp”; nincs eladható anyag: letiltott „A depó tele – nincs eladható anyag”. Mind az 50 kitermelhető anyagnak van alapára (ellenőrizve), a `plan()` nem változott. A teljesítmény-jelvény (`#perfC.fx`) a depó fülön felülről 275 px-re, a depó-jelenet képére kerül (`html.dpon`). Tesztek: Z115. A kamera-korlát (2. pont) a hosszabb Automatikus K0-mérés után jön.
- **Hosszú Automatikus mérés (v7.19.133, 34:18):** összeomlás nincs. +8:15-kor zuhanás 0 -> 1152 m: `rs 1 -> 2` (+8:16), `lr 0 -> 1` (+8:21), induláskor 48–52 fps és 117–127 ms-os képkockák. Utána `lr` a futás végéig 1 maradt (26 perc, felszínen is 30 fps-es rajz): a visszalépés feltétele (munkaidő < 0,75 × 8,33 ms) ezen a telefonon gyakorlatilag nem teljesül. Öt mély leszállás (háromszor 1888–1976 m-ig), négy HAZA-érkezés (a felszínre érkezés leghosszabb képkockája 45–59 ms), tehát az A+B <-> C darabkészlet-váltás négyszer megtörtént. A vásznak csúcsa 24,9 MP (`wchunk` 49 db, 8,7 MP), JS-memória 18–30 MB. Nincs rajzmunka-őr sor, D5-próba, CVP-újramérés, és `lr` 1 mellett nincs fps-esés sor sem (küszöb 30 × 0,83 ≈ 25 fps; a 130-as összeomlás 6–8 fps volt, az látszott volna). A zuhanások alatt sűrűn 50–129 ms-os képkockák. A CVPG sor ismét -1 (ismert időzítés). Összesen ~84 perc a 131–133-mal összeomlás nélkül; a normál renderút a 130 óta nem változott (a 131 csak diagnosztikát hozott), így a különbség nem kódváltozásból ered. Következtetés: H1/H2 nem mérhető (nem volt kiváltó), H1 egyszerű MP-küszöbe és a takarékos szint lépése (H4) mint egyedüli kiváltó cáfolva, H3 gyengült (a készletváltás összeomlás nélkül).
- **v7.19 (sw v237, tulajdonosi jóváhagyással: „1 képernyő és 0,5×”, `docs/TERV_depo_kamera.md` 2. pont):** kamera-korlát a `js/look.js`-ben. `LOOK.PAN_K = 1`, `LOOK.ZMIN_TOT = 0,5`. A `clampP()` a húzást `PAN_K × W0 / zo` és `PAN_K × H0 / zo` határon tartja (legfeljebb `LIM`; `W0 = H0 = 0` vagy hibás `zo` esetén `LIM` / 1; nem véges érték -> 0). A `minZ()` = max(`ZMIN_TOT`, minőségi határ) / `LOOK.cz`, legfeljebb 1. A `LOOK.cz` a ténylegesen kirajzolt kameraszorzó: az `index.html` `drawF()` írja (`zo / (ds × LOOK.z)`); hibás érték esetén `CAM.zoom()`, végül 1. A tervben `CAM.zoom()` állt, de Dioráma módban föld alatt a `CAM.zoom()` 1,71, a kirajzolt kamera viszont `CAM_ZMAX` = 1,14. Ezzel 0,33-as összesített kicsinyítés (a normál terület ~9-szerese) jött volna ki; böngészőben mérve derült ki. Értékek: klasszikus normál 0,5, távoli nézet 0,91, közeli kamera 0,25, gyenge minőségen 0,6; Dioráma föld alatt 0,44, távoli nézet 0,88. A `frame()` képkockánként `clampP()`-t hív, és nem véges `z`-t 1-re állít; a `zoomAt()` nem pozitív arányt elutasít. Mellékhatás: a 160–450 m-es „?” jelek közül a távolabbiak nem érhetők el húzással (a minitérkép mutatja). Tesztek: Z116, frissítve a Z19 minőségfüggő távolítás tesztje. Böngészős próba (394×853, Dioráma, 600 m): a húzás 1 képernyőnél áll meg, az összesített kicsinyítés 0,50.
- **v7.19 (sw v238, kapuőri javítás):** a húzási határ a tulajdonos döntése szerint 1,5 képernyő (`LOOK.PAN_K = 1,5`), nem 1. A Z116 tesztjei ehhez igazítva. A kicsinyítési határ (0,5×, `LOOK.cz`) változatlan.
- **A 130-as mérés beállításai (a tulajdonos válasza):** Grafika Auto, élethű effektek ki, képfrissítés kézzel választott Automatikus (120 Hz); az összeomlás előtt (f) és (e) nem futott, csak (c) mérés és gyors teszt. Ezek egyeznek a 133-as hosszú mérés beállításaival, amelyben nem volt összeomlás. A két futás között a beállításokban nincs különbség; a 130-ban viszont az összeomlás előtt diagnosztika futott (gyors teszt és (c)), a 131–133-ban nem. A következő K0-mérés ezekkel a beállításokkal fut. Nyitott: a D2 próba 0 / 0 ms-os alapértéke és az eső lejtéskövetése.
- **Mérés a 134-es APK-val (25:01, Automatikus, videóval; korábban tévesen 135-ösnek írva):** összeomlás nincs. `rs 1 -> 2` +1:10, `lr 0 -> 1` +1:15 (első leszállás). Két egyszeri 24 fps-es esés 30-as célnál: +17:19 a felszínen, új fúrási helyen (JS 12 ms, GPU-várakozás 19 ms, felszín 4,3 ms) és +20:34 740 m-en (JS 11 ms, GPU 18 ms); rajzmunka-őr sor nincs. A vásznak csúcsa 25,2 MP. A diagnosztika (gyors teszt, (c)) most sem futott az elején. **Új hiba a barlangi tóban** (#36132, 1192–1207 m, +23:36–+23:54 és +24:13): esés és földet érés kb. 0,3–0,4 mp-enként váltakozik 1201–1202 m között, közben „zuhanás” sor is van barlang nélkül (a `CAVG.cur` elvész; az időköz a `LOOK_S` = 0,4 mp-es újrakereséssel egyezik), ARC alatt a fordulási 3D modell minden ciklusban be-ki kapcsol. A videón a gép billeg, függőlegesre áll, és „Szabadesés!” figyelmeztetés jön vízszintes haladás közben. A mentés 12 -> 31 KB-ra nőtt a barlang után (gyanú: a `settle()` minden ciklusban a visszaút-verembe ír). Javítás csak terv és jóváhagyás után.
- **Barlangi mérés, 2026-12-20 (4:01, videóval, kristálybarlang #22268, 859–875 m):** összeomlás nincs (rövid futás, K0-hoz nem számít; `lr 0 -> 1` +0:24). A helyben ismétlődő esés oka megvan (`docs/TERV_barlangi_to.md` 2.1., L5). A barlang fenekéről lefelé fúrva (D, vagy ARC-forduló lefelé eső szakasza) a gép rövid lyukat fúr. A `CAVG.settle()` 4 m/s-mal visszahúzza a fenékre (0,3 m-ig még barlangnak számít). A `NET.physics` D-ben a saját lyukába ejti (`openBelow`). Ez képkockánként ismétlődik, a 3D modell villogása ennek a következménye. A tesztkörnyezetben d = 5-ös fúróval előáll: 10 mp alatt 100 esés, 0 m haladás. Gyengébb fúróval elakad, és képkockánként 1 cm-es járatdarabot ír (L6, `S.tn` hízik). Ha a `settle()` D-ben és `ARC.pl` alatt nem húz, megszűnik (csak szkriptben ellenőrizve). Javítás: J3 bővítve, kapuőri jóváhagyás után.
- **v7.19 (sw v239, tulajdonosi jóváhagyással: „Mehet a J3 bővítés”):** `CAVG.settle()` nem húz vissza a fenékre, ha a gép lefelé fúr (`S.st==='D'`), vagy íves forduló fut (`ARC.pl`, kivéve a felfelé eső szakaszt). Megszűnik a barlangi esés-hurok (L5), az álló forduló és az apró járatdarabok írása (L6); a fenékről le lehet fúrni. Teszt: Z117 (`tests/v719.js`). A J1, J2, J4 még nincs kész.
- **Átvételi mérés, 120 Hz (46:39, sw v239, 2026-12-20):** összeomlás nincs, `lr` végig 0. A kapuőr szerint a K0 az összeomlás szempontjából elfogadható. Gyors teszt 118 fps; (c) zuhanáskor 66,6 fps, egyéb játékban 92 fps, később föld alatt 48,6 fps. A J3 a telefonon rendben: a barlangban nincs esés-hurok. A mentés 15 -> 49 KB, fordulónként kb. 1,5 KB, egyenes fúrásnál nem nő. Melegedés: állva is teljes képfrissítés (a bázison 120 fps, GPU 6,8 ms; 1151 m-en állva 75 fps, GPU 9 ms). Új terv: `docs/TERV_asvany_meleg_mentes.md` (ásványeloszlás, melegedés-mérés, mentés-kerekítés). Main merge: tulajdonos döntésére vár.
- **Main merge, 2026-12-20 (tulajdonos: „Mehet a merge”):** a main gyors előretekeréssel a 7436d92-re állt (v7.19, sw v239). A Pages-közzététel és a main Mobile build (web, android, ios) zöld.
- **Ásványzsebek, felderítés (kód nélkül):** ahol a gép útja eléri a zsebet, mindig kibányászódik (harness: 69/69). A „nem tűnik el” oka: a kép (1,15·r) és a falperem (2,9 m) nagyobb, mint a gyűjtési kör (r + 2,2 m). Rácsos fúrásnál a szomszédos rácsvonalon (4,5 m) haladva a zsebek 64%-ának képe a falba lóg, de nem bányászódik ki. Terv (szabálytalan repedés/karmolás/fészek alak, szakaszonkénti gyűjtés a falperemig, barlang/láva kizárás): `docs/TERV_asvany_meleg_mentes.md` 3.
- **v7.20 (sw v240, kapuőri jóváhagyással, tulajdonos döntéseivel):** `docs/TERV_asvany_meleg_mentes.md`.
  - Ásványzsebek (`core/terrain/pockets.js`, `data/ores.js`, `js/orebind.js`, `js/gfxworld.js`): csoport cellánként (vidék-szorzó, társulás), alak ásvány szerint (`SHAPE_OF`: repedés / karmolás / fészek), legfeljebb 8 szakasz. Kétutas cella-gyorsítótár (1024 hely). Gyűjtés szakaszonként a falperemig (`CUT_M` 2,9 m + `CUT_TK`·t). `S.pk` = [azonosító, maszk] párok, `S.pkv` = 2, régi formátumnál üres lista és újrajelölés. A sütött darabok a `ORB.mver` számlálóból frissülnek. Barlang/láva kizárás (`PK.setExcl`, a `CAVG` állapota nélkül).
  - R1 (`js/mobfit.js`): nyugalmi 30 fps 1,5 mp mozdulatlanság után. A `Gov` nyugalomban a munkaidőből tanul, a napló fps-célja 30.
  - H1–H2 (`js/heat.js`, `ThermalProbe.java`, `js/dlog.js`): az állapotképben akkumulátor-hő, töltöttség, hőállapot, rajzolt és nyugalmi képkockák. Böngészőben „nem mérhető”.
  - M1 (`js/base.js` `Save.rnd`): a mentett járatlista cm-re kerekítve (kb. fele akkora mentés), az élő állapot változatlan.
- **v7.20 telefonos próba (8:28, 2026-12-20):** az összeomlás visszajött. A gép 29–34 m-en ment a Tűzheggyel szomszédos x 955 m-ig, és +3:26-tól 5–8 fps lett (felgyűlt rajzmunka 45–103 ms). Utána is lassú maradt: a depóban 41 fps, előtte 105. Nem melegedés (32,5 °C, hőállapot nincs), nem a Pixi és nem a v7.20 új kódja: ugyanez a kép a v7.19-es naplókban x 0-nál, 24–35 m-en. Kódban talált erősítő: a `HILL.vis` mélységtől függetlenül igaz a −280…330 m-es sávon kívül, így ott minden mélységben ki vannak kapcsolva a sütött darabok (A/B/C) és a `TCH`, és a világ domb-útvonallal vágva rajzolódik (fej nélkül igazolva: x 955 / 300 m-en `WCH.on` hamis). Második hiba: a HAZA a Tűzhegy túloldaláról H <-> idle hurokba kerül (`VOL.frame` visszatolja). Terv: `docs/TERV_v721_domb_darabok.md` (P1 domb-kapu mélységgel, P2 HAZA a vulkánnál, P3 a kiváltó további mérése). A v7.21 kör megvalósította (lásd alább).
- **v7.21 (kapuőri jóváhagyással, `docs/TERV_v721_domb_darabok.md`):**
  - **P1 domb-kapu mélységgel.** `hill = HILL.vis(...) && HILL.seen(Ys, K, WCHDATA.SURF_PX)` (`js/hill.js`): a domb csak akkor számít, ha a terep legmélyebb lehetséges képhelye, `Ys + (max(0, e0) + DEEP_M)·K` (`DEEP_M` 2 m), nincs a `SURF_PX` határ fölött. Ez a WCH saját `deep` mércéje, és mivel a `w`, `h` virtuális méret, nagyítástól független. Fej nélküli képpontos összevetés (`tools/perf/hillgate.js`, megállított hurok, rögzített idő, falióra és véletlen):
    - x 955 m 0 / 2 / 25 m-en (1× és 0,4×), 600 m 12 m-en és −700 m 20 m-en (1× és 0,4×) a kapu döntése azonos, a kép 0,000%-ban tér el; 600 / 12 m-en 0,06% a „?” jelölő saját animációja.
    - x 955 / 300 m-en az új kapuval `WCH.on` igaz (A 12, B 12), a kép a bázis alatti mély képpel azonos jellegű (kőzetlap-réteg); a régi kapuval sima sávok és domb-vágás.
    - Telefon-méretű képen (394×853, 1×) a kapu ennyi mélységtől enged: kb. 74 m + `e0`. A Tűzhegynél (`e0` 180) kb. 254 m, 600 m-nél (`e0` 61) kb. 135 m. A 24–35 m-es sávban (a v7.20-as összeomlás helye) a felszín a képen van, ott P1 nem változtat semmit.
  - **P2 (a) változat.** `VOL.blockH()`: ha a gép 3 m fölött van, nincs megfelelő páncélja, és az útvonal utolsó vízszintes szakasza a forró zónán át vezet, a `go('H')` nem indul, hanem `VOL.sayH()` üzenetet ad (napló és felugró jelzés, HU/EN). Ha a HAZA útközben ér a zónába, a `VOL.frame` megállítja a gépet ugyanezzel az üzenettel, és nincs újraindulás (nincs H <-> idle hurok). A HAZA-állapotkép legfeljebb 10 mp-enként (`DLOG` `HSNAP_MS`).
  - Tesztek: Z121, Z122 (`tests/v721.js`). VER 7.21, sw `drillup-v241`. P3 (a tartós lassulás kiváltója) nyitott: telefonos próba a jelentés szerint.
- **v7.22 mérőkör (kapuőri jóváhagyással: „Mehet az M1–M3 mérőkör a blockH javítással”), csak napló + egy HAZA-javítás:**
  - **M1** (`js/dlog.js` `DLOG.CX`): `contextlost` / `contextrestored` a `createElement` / `OffscreenCanvas` horogban bekötött vásznakon (közös figyelő, forrás a `CVR.wm`-ből) és a dokumentum elfogó szakaszában (a `#cv` innerHTML-ből jön); az első `CX_LOG` (32) esemény külön sor, utána csak számláló; állapotképben `ST_CX` (vesztés, visszaállítás, a `#cv` `isContextLost()`).
  - **M2** (`DLOG.cvt`, `cvpRun`): a 2D-rajz mérése friss, kifejezett `{willReadFrequently:false}` forrás-, cél- és nyelővásznon is (`CVPW`, alap `Q.bw`). Ha ez gyors marad, a default változat lassú: a Chrome dokumentumszintű tiltása (`kDisableAccelerationThreshold`); ha mindkettő lassú: GPU-erőforrás vagy a közös 2D GPU-környezet elvesztése.
  - **M3** (`CVR.mk`, `DLOG.cvnew`): állapotképenként a legtöbb új vásznat létrehozó `CVM_TOP` (3) forrás (`ST_CVM`), utána nullázás.
  - **blockH** (`js/volcano.js`): a nyom végétől az első U/D bejegyzésig minden L/R szakasz x-tartománya számít.
  - **Külön lelet (nincs javítva):** a 2026-12-20-i napló x ≈ 1150 m-es 1 képkockás H -> idle villogása a pálya széle (`EDGE`=1150): a nyomban a szélen túli `R` szakasz (mélyben, 3 m alatt a szél nem érvényes), a HAZA arra indulna, a szél minden lépésben megállítja. Felszerelés nélkül v7.22-ben már a vulkán-üzenet jön; jó felszereléssel a villogás megmarad. A „pici D bejegyzés” feltevés téves (a `RT.home` a felszínen a vegyes nyomot összevonja).
  - Tesztek: Z123, Z124 (`tests/v722.js`). VER 7.22, sw `drillup-v242`.
- **v7.25.1 (kapuőri jóváhagyás, terv: `docs/TERV_v7251.md`; tulajdonos döntései 1–5):**
  - Izzás: `data/glow.js` (`GLOWDATA`), `core/physics/glow.js` (`GLOWP`: `lag`, `amt`, `col`, `shim` – tiszta, Node alatt is), bekötés `js/glow.js` (`GLW`: 4 elem – fej, test, lánctalp, futómű-váz; `TE/A/C` Float32Array; `GLW.force(T)` diagnosztikai horog). Rajz: Pixi test `GMACH.bgl` (ADD), fej a meglévő `GMACH.gf` szűrő (`max(heat, GLW.A[0])`), lánctalp `GMACH.tf` szűrő csak izzáskor, futómű-váz C2D `lighter` menet (`TBM.truss`).
  - Szintszínek: `data/lvcol.js` (`LVCOL.MAT[10]`, `TRK[5]`, `RECOL_A`, `MIN_DE`), `js/lvtint.js` (`LVT`: `mul/add/a/lv`, `fill`, `name`). Pixi: a festett test és a fej horony-csempéje szintváltáskor `'color'` keveréssel átfestve (`GMACH.recol`, `GMACH.lvTex`, kulcs: szintek + betöltött képek), fölötte ADD szintfény; a lánc és a kerekek szorzóval. Műhely: `BPD.col` a `LVT.fill`-ből, a panelen „Anyag: …” sor (`js/blueprint.js` `mat`).
  - Behúzás: `GMDATA.BORE_R` 2,2 m, `PUSH_EXT_MAX` 0,28 m (index.html tolólap), `js/brakearms.js` `Lm` korlát (`PAD_OUT`). A kazán 4. szint alatti gőzpamacsa füst, nem szerkezeti elem.
  - Darálás: `data/grindmech.js` (`GRMDATA`), `core/physics/grindmech.js` (`GRMP`: Float32Array állapot, egy áttétel `RATIO_CR`/`RATIO_AUG` a `SPIN.om`-ból, darab-pálya, kihullás; a `LEN` Float32-re kerekítve), bekötés `js/grindmech.js` (`GRM.draw` a `TBM.post`-ban; a régi `TBM.screw` a fő gépen kimarad). Kifutás: `PHYSDATA.BIT_SPIN_TAU_DOWN_S` 1,8 s (`core/physics/bitspin.js`).
  - Tesztek: Z137 (`tests/v7251.js`); hd612, v719, v725 verzió-sora 7.25.1 / v248. VER 7.25.1, sw `drillup-v248`.
- **v7.25 (kapuőri jóváhagyás, terv: `docs/TERV_v725.md`; tulajdonos hibrid látványterve):**
  - Futómű-váz: `TBM.truss` (`js/tbm.js`, a `TBM.legs` hívja). Paraméterek: `data/gfxmach.js` `GMDATA` (`LEG_X`, `TRK_TOP`, `BODY_BOT`, `FENDER_*`, `TRUSS_*`, `PLATE_L`, `LEG_PAD`, `FRAME_COL`). Csak C2D rajz foglalás nélkül; a lábak alsó vége a felső öv. Behúzás közben (`TRUSS_MIN` alatt) csak a sárvédő látszik.
  - Műhely-rajz: `js/bpdraw.js` sík színekkel (elmosás, 3 fokozat percentilisből, Sobel-vonal), a futómű `TBM.legs`-szel kerül a rajzra. A zónák a `data/workshop.js`-ben vannak (hátsó test `h`, generátor/tank a test hátsó alsó részén), `WEAR_K` 0,45.
  - Kártyák: `data/wscards.js` (`WSCARDS`: sík ikonok, HU/EN állapotfeliratok), 7 egy sorban; a részletek a „Részletek” lenyílóban.
  - Tesztek: Z136 (`tests/v725.js`); a Z135 és a hd611 a zónákhoz és a szkriptsorhoz igazítva. VER 7.25, sw `drillup-v247`.
- **v7.24 (kapuőri jóváhagyás, terv: `docs/TERV_v724.md`; tulajdonos döntései):**
  - A2 pályaszél csak a felszínen: `data/edge.js` (`EDGEDATA`), `js/edge.js` (`EDG`: jelzés, pontos megállás a `step`-ben `EDG.cap`, merülő ív a határ közelében nem indul – `EDG.arcOk` a `js/arc.js`-ben). A `js/volcano.js` `EDGE` az adatból jön.
  - B kocka: `js/tntrim.js` (`TNT`) – a járatrajz a megjelenített fejnél ér véget (tunLoop, `WCH.trim`, `GW.walls`). Csak megjelenítés.
  - C oldalmaró lapát: `data/paddle.js`, `core/physics/paddle.js` (`PDLG`, tiszta), `js/paddle.js` (`PDL`, fprof sáv `pdl`). Húrhelyzet: `PDL.pose()` a `_ah` előtt; tengelyirányban null (különben a tájolás π-t fordulna, és a `tl` zár lassítaná az ívet). A kimart sáv `S.tn` bejegyzés 6. elemmel (`1`), a fúrt fej-szakasz ELÉ szúrva; `TNNX` (index.html) a rajzban átlép rajta, a `TNT` is. Mentésformátum nem változott (a 6. elem opcionális).
  - D fékszikra: `js/brakefx.js` (`BFX`), `NET.bkP` súrlódási teljesítmény, `ARM.PC` betét-érintkezési pontok; Nyugodt kép: 30%, nincs villódzás, nincs ABS-villanás.
  - E: vízjel (főmenü, Menü fül, Beállítások), `LICENSE` (A változat), `THIRD_PARTY.md`, README jelvény.
  - Ismert, nem javított: az ív kijáratánál az utolsó vízszintes lépcső „haladás” módban fut (az előző függőleges szakasz ±2,2 m-es sávja szabadnak számít), így ott kis bevágás marad, és a gép a sáv széléig egy lépésben ugrik.
  - F Műhely-rajz (tulajdonos kérése és mintaképe): `data/workshop.js` (`WSDATA`: keret, színek, zónák, csapok), `js/bpdraw.js` (`BPD`: a játékbeli gép képeiből Sobel-élkiemelés egyszer, állapotváltáskor csak színezés két vászonra; csak a Műhely `view()`-jában fut, nem a fő ciklusban), `js/blueprint.js` (SVG-réteg: csapok, kopás-, sérülésjel, töltöttség; sárgaréz keret címtáblával; 7. egység a lánctalp, `BP.trk`). A modulsor és a részletpanel a régi felépítésű (a mintakép szerinti 3×2-es kártyasor még nem készült el).
  - Tesztek: Z130–Z135 (`tests/v724.js`); a v714 járatciklus-regex és a Z3 lánc-folytonosság a sávra igazítva; a Műhely régi tesztjei (hd611 raktér, run.js lapkaszám és gombfelirat, physics.js pöttysor) az új rajzhoz igazítva. VER 7.24, sw `drillup-v246`.
- **v7.23.2 – „Zuhanás 120”, 1a mérőkör (kapuőri jóváhagyás, terv: `docs/TERV_zuhanas120.md`):**
  - Az (e) GPU-bontás (`js/gpub.js`) három új eleme a `dash` és a `pix` között: `strat` (az A-készlet: `STRA` + `HROCK`, sütött darab vagy élő rajz – `index.html`: a `wchA` igaznak számít), `glow` (`HTEX.glowFill` nem vesz sorba, így a kirajzolás és a kivágás is kimarad), `deco` (a `wchB` igaznak számít: a B-készlet, a `HSLAB.cut`, az `ORB.c2d` és az élő járatrajz kimarad; a `HGND.decor` csak a fényhelyeket gyűjti). Élő tartalékrajz egyiknél sem fut.
  - 33 × 4 mp = 132 mp (`DIAG.C.DUR.gpu`, a gomb felirata HU/EN). A régi szakaszok sorszáma változatlan, a felbontás-szakaszok a 29. és a 31. szakaszba kerültek.
  - Tesztek: Z129 (`tests/v723.js`), Z87 frissítve. VER 7.23.2, sw `drillup-v245`. Játékmenet nem változott.
- **v7.23.1 (kapuőri jóváhagyás, csak a HAZA javítása):**
  - **Lelet (telefonos napló, x 2092 m / 53 m):** a föld alóli HAZA a `WIN.start()` csörlőt indította, amely a helyén húzta fel a gépet; a szélen túl a `volcano.js frame()` szél-korlátja (`depth<3 && |x|>EDGE`) ~2 m mélyen megállította és x 1150-re lökte. A `RT.home` egyenes akna-terve is a szélen túl ért volna felszínre.
  - **Javítás:** `VOL.hOut()` (`go()` csörlő-ága: föld alatt, |x|>`EDGE` -> nincs csörlő, `VOL.he=1`, a gép a nyomán jön vissza); `VOL.heTick()` a `frame()`-ben: ha |x|≤`EDGE-HE_M` (5 m) és nem zuhan, indítja a csörlőt; más parancs vagy a föld alóli kilépés törli a jelzőt. `RT.home()`: a szélen túl nincs `digPlan`.
  - Tesztek: Z128 (`tests/v723.js`). VER 7.23.1, sw `drillup-v244`.
- **v7.23 (kapuőri jóváhagyás, tulajdonos döntése, egy körben):**
  - **Lelet (v7.22 telefon, 2026-12-20):** az összeomlás után a gyorsítás-próba beállítás nélküli vászna 8,9–15,6 ms, a kifejezett `willReadFrequently:false` vászon 0–0,1 ms; 2D-környezetvesztés 0. A Chrome `HTMLCanvasElement::ShouldAccelerate()` egyetlen eltérő ága a dokumentumszintű, egyirányú `DisabledAccelerationCounterSupplement` (csak `kUndefined` esetén). Ezért tart a lassulás a lap végéig, és ezért jön felbontás-lépcső / háttér után (a háttértár újra létrejön). A kapcsoló kiváltója nyitott (a Chrome-forrás szerint ≥100, visszaolvasás miatt letiltott vászon és ≥95%).
  - **F1** `js/cv2d.js` (az index.html első külső szkriptje, sw `A` lista): a `getContext('2d')` hiányzó `willReadFrequently` helyére `false` (beállítás nélkül közös fagyasztott objektum, a hívó objektumába beírva – nincs foglalás); WebGL nem változik; `CV2D.raw(c)` az eredeti (a próba alap változata).
  - **F2** kifejezett `true`: `hd2dground` kő, `realism` csempe (`RZ.mk`), `cine` szemcse (`CIN.grain`) – ezeket olvassa vissza a `getImageData`.
  - **F3** `DLOG` `ACCD`: alap próba ≥ `CVP_SLOW_MS` (3 ms) és `willReadFrequently:false` ≤ `CVP_FAST_K` (25%) × alap -> „Chrome dokumentumszintű gyorsítás-tiltás észlelve”.
  - **(a) aknás viselkedés** (`js/tunnels.js`): `NET.dn` (a zuhanás `S.st==='D'`-ből indult), `NET.dnB()` (lefelé + bekapcsolt fék + nem barlangi levegő): nincs rögzítés (`man`), a fék sebességszabályozó (legfeljebb `VDN` 20 m/s, leszálló-pálya a legrosszabb, `EMIN` hatásfokú fék lassulásának `DN_K` hányadával, `DN_P` erősítés, `DN_LAG` előretekintés); földet érés után `S.st` `D` marad, a gép tovább fúr. A fékasszisztens beavatkozása a legrosszabb fékkel számol (az 1383 m-es gépvesztés: a fék a zuhanás végére felhevült). `NET.eta()` lefelé menetben `auto`/`dn`.
  - **HAZA a pálya szélénél** (`VOL.edgeH`, `go('H')` a `blockH` előtt): a szélen túlra vezető felszíni szakaszok egyetlen egyenes szakasszá vonódnak.
  - Tesztek: Z125–Z127 (`tests/v723.js`). VER 7.23, sw `drillup-v243`.
- **Nyitott, külön körre:** a gyári „Automatikus” képfrissítés (`S.set.fps` hiányzik) 60 fps-re korlátoz, a menüben kiválasztott „Automatikus” (`null`) viszont a kijelző frekvenciáján fut – a 120 fps-es körben rendezendő.
- **Elfogadás:** telefonos mérés (f) nélkül – 15–20 perc normál játék depóval és HAZA-val, (c) és (e) mehet; nincs összeomlás, Auto módban a `Felbontás-lépcső` sorok nem mennek 0-ra. A teljes terv: `docs/TERV_v719.md`.
