
## F1 – dizájnrendszer, betűk, gomb- és panelcsalád

- **Egyetlen forrás:** `ui/tokens.css` – betűcsaládok, tipográfiai skála (12/14/16/18/22/28 px; 11 px csak a HUD-műszerek apró címkéinek), sortáv (1,2 / 1,45), 4 px-es térköz-rács, fémek–bőr–pergamen paletta, szemantikus szerepek, keretek, sarkok, árnyékok, szegecsek (`--rivets`, csak `background-image`), textúrák (szálcsiszolt fém, kovácsoltvas, bőr – CSS-gradiens, képfájl nélkül). A régi `--hd-font`/`--ui-font` is innen jön, így a betűcsere már most minden képernyőn érvényes.
- **Komponensek:** `ui/components.css` – `.du-btn` (`--primary` réz, `--secondary` kovácsoltvas, `--danger` vörösréz; `--compact` 44 px, `--icon` 48×48, `--block`), állapotok: hover/fókusz (fénylés + fókuszgyűrű; Nyugodt képben statikus keret), lenyomott (`translateY(2px)` + mély belső árnyék), letiltott (vas, `.45`, `pointer-events:none`). `.du-panel` (`__head` bőr fejléc, `__body`, `__foot`, `--inset`), `.du-h1…h3`, `.du-text`, `.du-muted`, `.du-num` (JetBrains Mono, `tabular-nums`), ikonállapotok `.icn` / `.is-on` / `.is-off` / `[disabled]`. A komponens-CSS-ben nincs beégetett szín (teszt védi).
- **Betűk:** Zilla Slab 600/700, IBM Plex Sans 400/600, JetBrains Mono 500/700 – a @fontsource 5.3.1 latin + latin-ext részeiből összefésülve, a használt karakterekre szűkítve (6 fájl, összesen kb. 96 KB), `font-display: block`, az `sw.js` előtöltésében. Benne: alap latin, magyar ékezetek, `° × ± — – • · „ ” ‘ ’ … € ½ ¼ ² ³`. Nincs benne (rendszerbetű pótolja): alsó indexek (₀–₆) és `√ ≈ ≠ ≤ ≥`; a tartalomban előforduló cirill, görög és rúna betűk. Licenc: `assets/fonts/OFL-ZillaSlab-IBMPlexSans-JetBrainsMono.txt` (SIL OFL 1.1; egyik csomag sem jelöl ki védett betűnevet).
- **Mintalap:** `docs/redesign/minta.html` (`#en`, `#calm` horgonnyal angolul / Nyugodt képben); képei: `f1/minta_*.jpg`. Az app a betűcserével: `f1/app_*.jpg`.
- **Ellenőrzés:** új tesztcsoport Z78 (`tests/ds01.js`, 7 teszt); offline próba: a cache-ben mind a 6 új betűfájl és a két új CSS, offline is betöltődnek.
- **Még nem változott (F3):** a meglévő gombok és panelek osztályai; a közvetlenül hivatkozott régi betűk (`'Rajdhani'`, `'Chakra Petch'` – pl. a főmenü gombjai) és a vászonra írt szövegek betűje. A régi betűfájlok az F3 végén törlődnek.

## F2 – ikonrendszer és az emojik kivezetése

### 1. rész: ikonkészlet (kész, jóváhagyásra vár)

- **Egy forrás:** `data/icons.js` (`ICONDATA.I`) – 145 ikon, csak path-adat (`s` vonal, `f` kitöltés), 24×24 rács, 2 px vonal, kerek vég. A `js/icons.js` ebből készíti betöltéskor egyszer az SVG-t (`ICN(név[, állapot])`), és ugyanebből rajzol vászonra (`ICN.draw(ctx, név, x, y, méret, szín)`, ikononként egyszer létrehozott `Path2D`, utána zero-GC). A régi 42 ikonnév változatlanul működik.
- **Állapotok:** normál, `.is-on` (aktív, réz), `.is-off` / `[disabled]` (letiltott).
- **Ikontábla:** `docs/redesign/ikonok.html` (`#en`), képei: `f2/ikontabla_*.jpg` – csempénként normál / aktív / letiltott / gombban / vásznon, alatta a kiváltott emojik.
- **Leltár:** 162 különböző jel, 1849 előfordulás → 145 ikon (`ICONDATA.EMO`: minden jelnek van párja).
- Teszt: Z79 (`tests/ds02.js`).

### 2. rész: a csere módja (terv)

- **HTML-sablon** (`innerHTML`-be kerülő szöveg): az emoji helyére közvetlenül `${ICN('név')}` / `'+ICN('név')+'`.
- **Dinamikus szöveg** (toast, gépnapló, `title`/`aria-label`, vászonfelirat): `{i:név}` jelölő; a megjelenítők (toast, napló, `ICN.text` a vászonhoz) alakítják ikonná. Szöveges kimenetben (vágólapra másolt diagnosztika, hibanapló) szöveges címke.
- **Fordítás:** a szótárkulcsokból és -értékekből kikerül az emoji (a magyar és az angol egyszerre változik); a fordító (`js/i18n.js`) átugorja a `{i:…}` jelölőket.
- **Régi mentések:** a gépnapló (`S.log`) régi bejegyzéseiben tárolt emojit megjelenítéskor az `ICONDATA.EMO` alakítja ikonná – a mentés formátuma nem változik.
- **Kód-megjegyzések:** az emojik onnan is kikerülnek (szöveges leírásra cserélve), hogy a bizonyító keresés a teljes forrásra 0-t adjon.
- **Bizonyítás:** teszt – a felület forrásában (`index.html`, `ui.css`, `ui/`, `js/`, `data/`, `core/`) egyetlen emoji / piktogram sincs; kivétel csak az `ICONDATA.EMO` táblázat kulcsai (a régi mentések miatt).
