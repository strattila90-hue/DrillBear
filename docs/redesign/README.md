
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

### 2. rész: az emojik cseréje (kész, jóváhagyásra vár)

- **Egy jelölő, egy megjelenítő:** a forrásban minden emoji és piktogram (▲▼▶■●✕✓→ is) helyén `{i:név}` jelölő áll; 1865 előfordulás, kb. 140 fájlban: 1516 jelölő a szövegekben, a többi kód-megjegyzés volt. A megjelenítés egy helyen, a `js/i18n.js`-ben (a szöveg-rétegben) történik, ezért a modulokat nem kellett egyenként átírni:
  - **felület (DOM):** szinkron `MutationObserver` – még a festés előtt – a szövegcsomópontot (angolul előbb lefordítja, aztán) szöveg + SVG-ikon darabokra bontja; az ikon-elem ikononként egyszer készül, utána klónozás. `option` / `textarea` / `title` alatt és a `title` / `aria-label` / `placeholder` / `alt` attribútumban szöveges címke lesz belőle (`I18N.plain`: OK, X, !, ->, vagy semmi).
  - **vászon:** a `fillText` / `strokeText` / `measureText` bővítése: a jelölő helyén `ICN.draw` rajzol, a betűmérethez és a kitöltőszínhez igazodva, az igazítás a teljes sorra számol. A darabolás és a szélességek szövegenként/betűtípusonként gyorsítótárban (Float32Array): állandó feliratnál a rajzolás nem foglal memóriát. Jelölő nélküli szövegnél egyetlen `indexOf` az ára.
  - **sima szöveg** (debug-panel hibasora, frissítési kérdés a mobil héjban): címke a jelölő helyett; a vágólapra másolt diagnosztika eleve jelölőmentes.
- **Fordítás:** a szótárak kulcsai és értékei ugyanazzal az átalakítással változtak (magyar és angol egyszerre), a fordítási minták (regex) is; a szótár betöltéskor a jelölő nélküli párokat is felveszi. Mellékhatásként megjavult az F0-ban talált hiba (a „Közeli kamera fúráskor” sor angolul): a forrásban és a szótárban eltérő láthatatlan emoji-változatjel (U+FE0F) okozta.
- **Régi mentések:** a gépnapló régi bejegyzéseiben tárolt emojit a DOM-réteg megjelenítéskor ikonná alakítja (`I18N.legacy`, az `ICONDATA.EMO` táblázattal); a mentés formátuma nem változik.
- **CSS:** a joystick lakat-jele és a Műhely lenyitható sorainak nyila maszkolt SVG-ikon (`mask: url(data:image/svg+xml…)`), a megállító felirat négyzete CSS-jel; az elforgatási kérésből a jel kimaradt.
- **Kód-megjegyzések:** a megjegyzésekben a jel helyén `[név]` vagy ASCII-nyíl (`->`).
- **Ikonfinomítás:** `bat` (denevér) és `tele` (távcső) újrarajzolva; az ikontábla képei frissítve (`f2/ikontabla_*.jpg`).
- **Bizonyítás:** `tests/ds03.js` (Z80, 9 teszt) – a felület forrásában (`index.html`, `privacy.html`, `ui.css`, `ui/`, `js/`, `data/`, `core/`, `mobile/shim/native-app.js`) 0 emoji / piktogram, kivétel csak az `ICONDATA.EMO` kulcsai; minden jelölő létező ikonra mutat (1500+ jelölő); címke, régi mentés, fordítás, vászon (ikonhely, igazítás, gyorsítótár, zero-GC rajzolási ág), DOM-réteg, CSS. Böngészős ellenőrzés: mind a 21 képernyő (és a Beállítások fülei) magyarul és angolul – a látható szövegben és a `title` / `aria-label` attribútumokban 0 nyers jelölő és 0 emoji, 0 konzolhiba.
- **Teljesítmény:** a megfigyelő most magyarul is fut. 10 s fúrás alatt (headless Chromium, asztali CPU – nem eszközös mérés) összesen 5,2 ms magyarul és 13 ms angolul, azaz képkockánként kb. 0,01–0,02 ms. A fő ciklusban nincs új foglalás; a fúróállomás változatlan tartalmat nem ír újra (`setHTML` gyorsítótár).
- **Összevetés:** `f2/osszevetes_{hu,en,hu2,en2}.jpg` – előtte (v7.01) és utána, 394×853.
- Kívül maradt (nem a felület része, nem töltődik be): a gyökérben heverő régi másolatok (`blueprint.js`, `power.js`, `tunnels.js`, `run.js`), a dokumentáció és a `fomenu/` prototípus. A tesztfájlok leíró címeiben a nyilak maradtak; csak a bukó ellenőrzések váltak jelölősre.
