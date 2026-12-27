# PROJEKT SZABÁLYZAT – FÚRÓ- ÉS FÖLDMUNKA-SZIMULÁTOR (DrillBear™)

## 1. TECH STACK ÉS KÖRNYEZET
- **Platform:** Böngészős PWA, **sima JavaScript + HTML5 Canvas, build-lépés nélkül** (nincs TypeScript, nincs Vite, nincs bundler/keretrendszer). Android APK a `mobile/` alatt (WebView-héj).
- **Célhardver:** Stabil 60 FPS asztali gépen és mobilon egyaránt.
- **Állapotkezelés / Mentés:** `localStorage` JSON, mindig `try/catch`-ben (lásd `js/sandbox.js` `ls` segédje). Mentés-formátumot csak visszafelé kompatibilisen szabad módosítani.
- **Modulbetöltés:** a `js/*.js` fájlok sima `<script>` tagekkel töltődnek az `index.html`-ben, globális névtér-objektumokon keresztül (pl. `RIG`, `JOY`, `DIAG`). Új fájlnál:
  1. vedd fel az `index.html` szkriptlistájába,
  2. vedd fel az `sw.js` `A` gyorsítótár-listájába,
  3. kiadáskor emeld az `sw.js` `V` és az `index.html` `VER` értékét.
- **Szövegek:** a játék magyarul íródott; az angol a `lang/en.js` szótárból jön (`"magyar": "English"`), a többi nyelv (`lang/de.js`, `sk`, `cs`, `uk`, `ar`, `zh`, `ja`, `hi`, `es`, `ru`) az angolból (`"English": "Deutsch"`). Csak a kiválasztott nyelv fájlja töltődik be (`js/i18n_load.js`). A választóban betűjel áll, zászló nem. Új látható szövegnél a magyar és az angol mellett **mind a 10 további nyelvet** add meg; a `tests/i18n732.js` hibát jelez, ha egy nyelvből hiányzik egy szöveg. Kódban a nyelv vizsgálata `I18N.lang!=='hu'` (nem `==='en'`). Új nyelv: egy sor a `data/langs.js`-ben + `lang/<kód>.js` + `sw.js` `LANG_PRE`.
- **Felület (v7.32):** a kinézet a `ui/` mappában van, képernyőnként külön fájlban – előbb ott keresd, ne a `js/`-ben:
  - `ui/tokens.css` – színek, betűk, méretek, szegecs és fémtextúra (itt változtatva az egész játék követi); `ui/components.css` – gomb (`.du-btn`), panel, csempe kinézete;
  - `ui/theme/` – alap, nyelvi betűk (`fonts-lang.css`), szövegillesztés a leghosszabb nyelvhez (`textfit.css`);
  - `ui/components/` – közös elemek (gombok, üzenetszalag, nyelvválasztó); `ui/screens/` – `mainmenu`, `hud` (Fúrás), `depot`, `workshop`, `knowledge`, `settings`, `topbar` stílusa, illetve a `.js` párjuk a tartalommal.
  - A `legacy` réteg fájljainak sorrendje (`index.html` `@import`) számít. Modul ne injektáljon stílust, ha van hozzá képernyőfájl.
- **Kisfilm és könyv (v7.42):** a történetet csak kép, zene és hang meséli – feliratot ne tegyél bele (tulajdonosi döntés). Ütemterv, kameraút: `data/film.js`; idő és kamera: `core/film/timeline.js`; fizika (esés, inga, dőlés, szeizmogram, hullámfront a Földben; SI): `core/film/phys.js`, léptékek (képpont/m) és a Föld adatai: `data/film.js` `PPM`, `EARTH`; jelenetek: `render/film/act_*.js` (`FSC[id](t)`, a kép csak az időtől függ), a mag köré tekeredett sárkány tónustérképe: `render/film/wyrm.js`; zene: `audio/filmnotes.js` (kotta), `audio/filminst.js` (hangszerek), `audio/filmscore.js` (lejátszó); indítás és kihagyás: `js/intro.js`. A könyv a Tudás fülön: `data/book.js`, `render/book*.js`, `ui/screens/book.js`; a kinyílása `render/bookopen.js`. A lapok és a könyv mozgásának alakja (filmben és játékban is) `core/film/leaf.js`, a filmbeli térbeli könyv `render/film/book3d.js`. A rajzolt eleje és vége (v7.72): a kéz mozgása `core/film/pencil.js`, a lap, a kéz és az elégés `render/film/page.js`, a jelenetek `render/film/act_draw.js`, húzások és időzítés `data/filmdraw.js`; a kéz képei `tools/promo/hand/tiles.py` → `tools/filmhand/atlas.py`, a nyitórajz `tools/filmhand/sketch.py`.
- **Főmenü gépe (v7.76):** a szem előtt a játék saját gépe áll: képei `assets/menu/mach.webp`, `bit.webp` (`node tools/menu_mach.js`, közben a `http.server` fut), rajza és lámpái `render/mmmach.js`, mozgása `js/mmdrill.js`, méretei `data/mmdrill.js` (`MACH`, `LAMPS`, `SCREEN`). Az almenük belső íve: `MMD.edge()` (`ARC`, `HULL`, `GAP`); ugyanezt a görbét követi a `tools/menu_eye.py` `half`-ja. Pislogás: `core/anim/blink.js` (`BLNK`), számok `BLINK`, kép `lid.webp`.
- **Kőzetdarabok a videokártyán:** mélyben a sütött darabok (`js/wchunk.js`) és a felső/alsó homály a Pixi-világgal egy rajzban készülnek (`js/wchunkgl.js`); izzó rétegnél és Pixi nélkül a 2D út fut. Az értesítés-jelek közös kinézete: `ui/tokens.css` `--lamp-*`, `--plate-note`. A beágyazott ásványképeket a `tools/ores_vein.py` állítja elő.
- **Beomlás és durranás (v7.50):** a járatok kora játékidő (`TNL.now()` = `S.pl`, `js/aging.js`) – járat időbélyegéhez ne `Date.now()`-t írj. Szabályok `core/terrain/collapse.js`, menete `js/collapse.js`, számok `data/collapse.js`, a megrajzolt durranás / puffanás `render/shock.js` (`SHK.boom`, `SHK.thud`). Szünet: `js/pause.js` (`PAU.held`).
- **Tempó (v7.53):** normál játékban nincs időgyorsítás; a fúrás látható sebességét a fej szintje adja (kezdő ~1 m/s, legjobb ~65 m/s). Számok `data/pace.js`, képlet `core/physics/pace.js`, bekötés `js/pace.js` (`PACE.scale()` = játékmp / valós mp; `S.set.sc` csak Sandboxban él). Új kód ne olvassa közvetlenül az `S.set.sc`-t. A tesztekben a valódi tempó: `boot({pace:1})`.
- **Gép rajza kanyarban (v7.53):** a rajzolt gép a forduló sima pályáján fut (`core/physics/viewpath.js`, `js/lkview.js` `LKV`), nem a fizikai lépcsőkön; a fizika (`js/blade.js`) változatlan. Rajzhoz az `LKV.pose()`-t használd, ne az `LK.pose()`-t.
- **Eladás (v7.55):** pénz csak az elküldött vonatért jár (`DEP.ship`, gombnyomásra); a kirakodás nem fizet, vonat magától nem indul. Rakodási terv és ár: `core/game/depotsale.js` (`SALE`).
- **LIFT (v7.56):** a volt indítóállás. Számok és árak `data/lift.js`, képletek `core/game/lift.js`, működés és kártya `js/lift.js` (`S.lf`), rajz `render/lift.js`. A talapzat 0,8 m-rel a talaj fölött van: a lánctalp alatti felület a `HILL.T(x)`, a terep továbbra is a `HILL.E(x)`. v7.58: a kabin szilárdsága (vastag falú cső, Lamé; kötélterhelés) `core/physics/liftshell.js`, anyagfokozatok és rajzi méretek `data/liftshell.js` – csak tájékoztató, a lift nem roppanhat össze. A régi mentések csarnokmérete: `LIFTDATA.OLD`. Sütött részek: a rajzoló a `PT` objektumba kerül, a `LIFTR.bake` hívja.
- **HAZA átmenet (v7.57):** a csörlő (`js/winch.js`, `WIN`) rövid emelés és elsötétülés után egyből a felszínre teszi a gépet; idők `data/hoist.js`, képlet `core/game/hoist.js`. A Depó gép-képe előre sül (`DRIG.warm`, `js/depotrig.js`).
- **Határidő és kötbér (v7.59):** számok `data/contract.js`, képletek `core/game/contract.js`, működés és a Depó sora `js/contract.js` (`CTR`, mentésben `S.pc`). Bevétel új forrásánál hívd a `CTR.add(Ft)`-ot. A határidő a `tools/playbot.js` (végigjátszó program) méréséből jön. v7.61: 375 nap; a 7-es szintű tartálytól egy teljes út üzemanyagának ára marad meg (`CTR.fuel`).
- **Túloldal (v7.62):** `js/farside.js` (`FAR`), számok `data/farside.js`, képletek `core/game/farside.js` (`FARC`), az átfordulás jelenete `render/coreflip.js` (`FLIP`, adat `data/coreflip.js`). Az `S.depth` mindig az adott oldal felszínétől számít; a középpontban az `S.far.sd` vált. Az oldalanként külön mentésmezők listája `FARDATA.KEYS`, a másik oldalé az `S.far.w`: új, helyhez kötött mentésmezőt ide is vegyél fel. Felfelé úton: `FAR.asc()`.
- **Oklevél (v7.62):** `ui/screens/cert.js` (`CERT`, mentésben `S.ct`), rajza `render/cert.js`, helyek és méretek `data/cert.js`; a szöveg nélküli lemez `assets/cert/`, előállítása `tools/cert_plate.js` + `.py`. Eseményt az `EV('név')` hívással küldj: az `EV` nem a `window` tulajdonsága.
- **Vissza gomb (v7.64):** `js/backnav.js` (`NAT.back()`, natív: `NAT.sysBack()` a `MainActivity`-ből). Új ablakot, kártyát vegyél fel a `STEP` listába. Füst, gőz, porfelhő rajza: `render/smoke.js` (`SMK`), mélyben a járatra vágva.
- **Pajzs (v7.65):** `js/shield.js` (`SHD`), stílus `ui/screens/shield.css`; a `render/shieldfx.js` már csak az összeroppanás gépképét adja.
- **SG-3 (v7.66):** önálló olajkeresés valós idő szerint. Számok `data/sg3.js`, képletek `core/game/sg3.js` (`SG3C`), működés és kártya `js/rig.js` (`RIG`, mentésben `S.rg`), rajz `render/sg3.js` (`SG3R`, a `js/complex2.js` után töltődik be). A torony nem fejleszthető, a gép nem ütközik a szárral. Csak az indulási oldalon áll (`RIG.here()`, a rajzolt szint `RIG.lvl()`), de a túloldalról is tovább fúr és fizet.
- **Próbaverzió (v7.71):** `js/demo.js` (`DEMO`), számok és az élesítés kapcsolója `data/demo.js` (`LIVE`, `URL`), szabályok `core/game/demo.js`, kártya `ui/screens/demo.js`. A letölthető csomag `FULLBUILD=1`, a próbacsomag `DEMOBUILD=1`; tesztben `boot({demo:1})`. Terv: `docs/TERV_demo.md`. A `LIVE`-ot csak a tulajdonos kérésére állítsd igazra.
- **Teszt és hibajelentés (v7.78-tól a levelezőből visszatérve köszönő üzenet, `TESZT.back()`; v7.74; v7.75-től a lefuttatott Diagnosztika eredménye is a jelentésben):** minden tesztfunkció egy ablakban, a főmenü üzenet-gombja alatt: `ui/screens/teszt.js` (`TESZT`), tiszta szabályok `core/game/teszt.js` (`TESZTC`), korlátok `data/teszt.js`. A Beállításokba ne kerüljön tesztgomb (tulajdonosi döntés). A játék magától semmit nem küld; a tesztelői adatküldés terve: `docs/TERV_teszt.md`.
- **itch.io-csomagok (v7.71):** az `itch/BUILD` módosítása indítja a `.github/workflows/itch.yml`-t; a csomagok a futás mellékletei (`itch-demo-web`, `itch-android`, `itch-windows`), nyilvános kiadás nem készül. Játékfájlok: `tools/webfiles.js` (közös lista), `tools/pack.js` (`demo` | `desktop`); Windows-héj (Electron) `desktop/`, önpróba `DrillBear.exe --smoke`; az APK ellenőrzése `mobile/itch-check.sh`. A `PLAYBUILD` jelző itt is azt jelenti: nincs saját frissítő. Az `app://drillbear` eredet nem változhat, mert a mentés ehhez kötődik.
- **Üzemanyag (v7.77):** a gép nem fordul vissza magától (tulajdonosi döntés); kifogyva ott megáll, nem vész el, a HAZA üres tankkal is működik. Hatótáv méterben: `js/range.js` (`FRNG`), képlet `core/physics/range.js` (`RANGE`, a `step()` fúrási fogyasztásával azonos – ha azt módosítod, ezt is), küszöbök `data/range.js`. Az ENERGIA rekesz kinézete `ui/screens/fuel.css`, a tartály rajza `js/drillui.js` `tkDraw`. Az `S.set.auto` már csak a bázison való tankolást jelenti.
- **Pusztulás jelenete (v7.79):** a gép nem tűnik el: ég, gyűrődik, a legénység mentődrónnal kirepül, villanás, utána a hang, végül omlás temeti be. Idők és méretek `data/doom.js`, képletek `core/game/doom.js` (`DOOMC`), menete `js/doom.js` (`DOOM`), hang `audio/doom.js`, rajz `render/wreckfx.js` (roncs, kövek), `render/doomfx.js` (tűz, villanás), `render/escapepod.js`. A roncs az új játékban is ott van: a sírkő (`S.tb`) `wk` mezőjéből a `NUK.list()` csinál `wrk` üreget. A villanás egyetlen csúcs (nem villog), „kevesebb mozgás” mellett tompított. A „Mi történt?” ablak csarnoka `render/hangar.js` (`HNG`), v7.80-tól egyetlen kép (`assets/scene/hangar.webp`), helyek `data/hangar.js`: nyitáskor töltődik be, záráskor felszabadul.
- **A film gépe (v7.80):** a kisfilm képein a játék pontos gépe áll (osztott lánctalp, csukló, sötét acél és réz). Előállítás: `node tools/film_mach.js <mappa>`, majd `python3 tools/film_mach.py <mappa>` (közben a `http.server` fut); a képek helye és léptéke `data/film.js` `AT`, `PPM`. Gro'Mor és a zárófilm terve, a jóváhagyott kinézettel: `docs/TERV_gromor.md`.
- **Egységes assetek (v7.80, tulajdonosi döntés):** minden képen ugyanaz a gép áll (sötét, meleg acél, réz, osztott lánctalp, csukló; a mintakép az `assets/scene/hangar.webp`), a színeket a `tools/film_mach.py` `tone()` állítja be. Sisak: a gép kezelőié barna, lámpás (`helmet()`), a szerelőké és a Depó munkásaié fehér (`tools/depot_helmet.py`). Új képet ehhez igazíts.
- **Gro'Mor (v7.81):** a lénynek EGYETLEN feje van (tulajdonosi döntés): a szarvas, fogatlan fej az `assets/story/gm.webp`-ben, amelyet csak a `render/film/gromor.js` (`G.gromor`: állkapocs, szemhéj, torokfény) rajzol; kicsiben ugyanennek a tónusrajza (`data/gromor.js` `HEAD`). Más fejet ne rajzolj. Képei a tulajdonos festményéből: `tools/gromor_art.py`. Jelenetei `render/film/act_rise.js` (`coil`: a mag körül, `rise`: sziluett a ködben, `maw`: közelről, lámpafényben), és feldereng a zuhanásban is (`act_go.js` `dive`); teste a Föld-metszeten `core/film/serpent.js`, `render/film/wyrm.js` (a folyékony külső magban, P-hullám rajzolja ki). A mag képe: `tools/gromor_coil.py`. A nyitófilm 106 mp; a filmképek együtt 1,25 MB alatt.
- **Nyitófilm rendezése (v7.82):** vörös fonal: a könyv utolsó lapja hiányzik, a föld szívverésként dobban, ezért indul le az ember. Egységes fény és tónus jelenetenként `data/filmlook.js` (`FILM.LOOK`), rajza `FSTG.look()`; új jelenetnek ide is kell sor. Szívverés: `A.thump` (lámpa), `A.beat` (rengés, város), `FPH`-beli görbe `heart()` (`core/film/phys.js`). A mélyből figyelő két fénypont: `A.eyes`. A három utazó alakja `man()` (`act_verne.js`), a sisakigazító és a háttal álló bányász képe `tools/film_crew.py` (a `tools/film_mach.py` után futtasd). A találkozás (`act_rise.js` `coil`, `rise`, `maw`) titokzatos (tulajdonosi döntés): Gro'Mor sosem látszik egészben, a szemét csak az `eye` jelenetben nyitja ki; sziluettje `G.gromorDark()`, lámpafény a sötétben `G.hole()`, csukott szemhéja a `gromor.js` `lids()`. A zene változatlan marad, a tengeri sárkányok feje a régi (tulajdonosi döntés).
- **Zárófilm (v7.83):** 48 mp, adatai `data/filmfin.js` (`FILM.FIN`; `FILM.MID` = csak az eleje, 15 mp). A középpontnál a könyvből a `MID` indul és a folytatást nem árulja el; a túloldali feljutás után a `FIN` egyszer magától, az oklevél előtt (`CERT.sim`, mentésben `S.ct.v`), utána a könyvből is a teljes. Jelenetek: `act_fin.js` (mag, szem, lap, műhely), `act_far.js` (menekülés, emelkedés; fölfelé fúrva a kőzet a képen lefelé vonul), `act_break.js` (rét, feltörés, kiszállás, ünnep), `ground.js` (repedések, talajlapok, gödör), `act_award.js` (díjátadó); a kőzetrétegek közös rajza `G.strata` (`act_go.js`). Saját képei (`assets/story/fin/`, a tulajdonos két festményéből és a játék gépéből, nyíló ajtóval: `tools/film_mach.js`, majd `tools/film_fin.py`) csak a teljes film előtt töltődnek be (`FSTG.more`). A dörrenések, reflektorok ideje a kottában a `FIRE`, `SPOT` számaiból jön. A könyv lapján is Gro'Mor szarvas feje áll (`render/bookpage.js`).
- **Max és Lina (v7.84):** a két fő kezelő (tulajdonosi döntés): Max sötét hajú, olajzöld ingben; Lina vörösesbarna lófarokkal, krémszínű ingben, türkiz hajpánttal. A zárófilmben csak ők szállnak ki és kapnak oklevelet, Lina hozza a kristályt. A zárókép csak a könyv (tulajdonosi döntés): nincs izzó falrepedés, villanás, kristály; a fény a könyvre szűkül. Gro'Mor mindenhol békés: nem üldöz, a járat omlik és a láva tör fel. Képeik: `tools/film_duo.py` → `assets/story/fin/fd.webp`, `fs.webp` (a `film_fin.py`, `ep_crew.py`, `ep_paint.py` után futtasd, mert a `film_fin.py` a régi `fs`-t írja vissza). A nagy szem pupillájában ne látszódjon alak (tulajdonosi döntés); a mag és a szem képe `P.fine` módban, sima átmenettel készül (`pix.js`). Az átvezetők (`data/scenes.js`, `render/scene/`) még nincsenek bekötve; terv: `docs/TERV_atvezetok.md`. Az arcot az `EPS.bake` előre kész képből rajzolja, szem- és szájfoltot külön ne rajzolj (remegne).
- **Egyenletes 60 fps (v7.79):** 120 Hz-es kijelzőn, Automatikus képfrissítésnél a szabályozó (`Gov`, `js/base.js`) a felbontás után előbb 60-ra vált (`Gov.c60`), és csak 60 alatt 30-ra. A repülő törmelék előre sütött (`render/chunkspr.js`, `CHSP`); a színeket lépcsőzi, mert a réteg színe a mélységgel folyamatosan változik.
- **Szemes főmenü (v7.68):** a háttér a `js/mm2.js` `build()`-ben áll össze az `assets/menu/` három képéből (`eye` sárkányszem, `rock` lávás kőzet, `ledge` a gombok sziklái); előállításuk `tools/menu_eye.py`. Ha a `data/mmdrill.js` `ROWS`, `GAP`, `ARC`, `HULL`, `EYE`, `BLINK.CLOSE` értéke változik, a képeket újra kell gyártani (a `tests/v768.js` jelzi). A bányász sötét sziluett (`SIL`, `render/mmsil.js`); a mozdulatok továbbra is a `MMRD.pose()`-ból jönnek.
- **Képek (README, poszter, itch.io, áruházi képek 12 nyelven):** `node tools/shots.js <mappa>`, majd `node tools/promo.js <mappa>` (közben a `http.server` a 8000-es porton fut). Csak a README képei: `LANGS=hu,en` az első, `README=1` a második elé; csak az itch.io képei (`itch/hu`, `itch/en`): `ITCH=1`. A bolt az itch.io (tulajdonosi döntés). Promóvideó: `tools/promovideo.js`.
- **Kiadás csak zöld tesztekkel:** a közös tesztfeladat a `.github/workflows/tests.yml`; erre vár a `mobile.yml`, az `itch.yml` és a `web.yml`. A weboldalt (Vercel) az `elo` ág adja, ezt csak a `web.yml` lépteti előre a `main`-ről: kézzel ne tegyél rá semmit. Az iOS-csomag csak kézi indításra készül.
- **Ellenőrzés:**
  - `node check.js` – szintaxis-ellenőrzés
  - `npm test` – böngésző nélküli Node-tesztek (`tests/run.js`)
  - `node tests/par.js 2` – teljes tesztfutás (~3 perc)
  - Helyi futtatás: `python3 -m http.server 8000`

---

## 2. ARCHITEKTÚRA ÉS KÓDMINŐSÉG (SZIGORÚ SZABÁLYOK)

> **Jelenlegi állapot (v5.93):** a fizikai mag és az adatok már külön vannak:
> - `data/units.js` (váltószámok), `data/physics.js` (állandók, mélységprofilok SI-ben), `data/catalog.js` (gépek, páncélok, fúrófejek, rétegek, leletek),
> - `core/physics/guard.js` (`PHX.div`, `PHX.fin`, `PHX.clamp`), `core/physics/drill.js` (`DRILL.motion` – fúrási/haladási sebesség, fogyasztás).
> - `core/physics/rop.js` (`ROP.rate` – behatolási sebesség a fúrási terheléssel, v5.92); vezérlése és kijelzése a `js/wob.js` (`WOB.last` = a legutóbbi fúrási lépés eredménye).
> - `core/physics/stickslip.js` (`SLIP.eval` – kőzetelakadás és szárfáradás, v5.93); állapota, figyelmeztetései és a szártörés a `js/slip.js` (`SSL.last`, mentésben `S.ssf`). Automata WOB mellett nincs elakadás.
> - A „Nyugodt kép” (`js/calm.js`) és az „Élethű effektek” (`js/realism.js`, `js/industrial.js`, a `js/cine.js` filmeffektjei) v7.25.2-ben megszűnt: minden effekt egyféleképp működik, a teljesítményt az Auto minőség szabályozza. Villogás és rázkódás a telefon „kevesebb mozgás” beállítását követi (`NAT.reduced()`, `js/appshell.js`).
> A régi globális nézetek (`HR` MPa-ban, `PT` GPa-ban, a katalógus MW/MJ/t egységei) a modulok és mentések kompatibilitása miatt maradnak; új fizikai kód SI-ben számoljon, és a határon váltson a `UNIT` értékeivel.
> A `calc()` új objektumot ad; a forró ciklusban `calc(o)` írjon újrahasznosított objektumba (`mkCalc()`).
>
> **PixiJS v7 átállás (folyamatban, `claude/pixi-v7-1797399306` ág):** a teljes műszaki átadás – állapot, szabályok, elkészült és hátralévő lépések, tesztparancsok – a `docs/HANDOFF_PIXI_V7.md`-ben van; folytatás előtt azt olvasd el.
>
> A meglévő kód többi része a lapos `js/` mappában él. Az alábbi rétegzés **új kódra és érdemi átírásra** kötelező; a meglévő fájlokat ne mozgasd át külön, jóváhagyott terv nélkül (lásd 4.1 és 4.2).

1. **Szétválasztás (Separation of Concerns):**
   - `core/physics/`: Tiszta, determinisztikus fizikai és geotechnikai számítások. **TILOS** ide bármilyen UI, DOM, Canvas vagy Audio függőséget tenni (Node alatt is futnia kell, tesztelhetően).
   - `core/terrain/`: Terep- és kőzetréteg-adatstruktúrák (chunk-alapú heightmap, voxel vagy rétegmodell).
   - `data/`: Statikus paraméter-táblázatok (talajtípusok, kőzetek, fúrófejek, gépek) JSON vagy konstans modulokban. **Nincs magic number a kódban.**
   - `render/` & `ui/`: Vizualizáció, analóg műszerek, HUD, kamera. Csak olvas a szimulációs állapotból.
   - `audio/` & `haptics/`: Procedurális hangok (Web Audio API) és rezgés, eseményalapon bekötve.
2. **Modularitás:** Egy fájl egyetlen felelősségi körrel rendelkezzen (ideálisan < 300 sor). Kerüld a „God Class” mintát.
3. **Fix időlépés (Fixed Timestep):** A fizikai szimuláció kizárólag fix `dt`-vel (pl. `1/60` mp) és akkumulátorral fusson, függetlenül a képernyő frissítési rátájától.
   - **DrillUp-kivétel (idle-játék):** a valós idejű ciklus fix `PHYSDATA.FIXED_DT_S` lépésekkel fut (`sim()` → `simRun()` az `index.html`-ben). Ha a kimaradás hosszabb `PHYSDATA.CATCHUP_S`-nél (háttér, alvás, offline – legfeljebb 7 nap), a felzárkóztatás nagy lépésekben történik, mert 7 napnyi 1/60 mp-es lépés nem futtatható le. Egy fix lépés játékideje az időgyorsítással (`S.set.sc`) skálázódik.
4. **Zero-GC a fő ciklusban:** Az `update()` és `render()` függvényekben **TILOS** felesleges objektumokat, tömböket, closure-öket létrehozni. Használj Object Poolingot és előre allokált `Float32Array` tömböket.

---

## 3. FIZIKAI PONTOSSÁG ÉS MÉRNÖKI INVARIÁNSOK
Minden fizikai képletnek be kell tartania az alábbi alapelveket:

- **Mértékegység-rendszer:** Belsőleg **kizárólag SI mértékegységek** (`m`, `kg`, `s`, `N`, `Pa`, `°C`, `rad/s`). Átváltás (pl. `bar`, `PSI`, `RPM`, `km/h`, `t`) csak a UI/műszerfal rétegben történhet.
- **Fúrási fizika:**
  - Előrehaladási sebesség: `ROP = f(WOB, RPM, kőzet_nyomószilárdság, fúrófej_hatékonyság, kopás)`.
  - Nyomaték és elakadás (Stick-Slip): túl nagy WOB + kemény kőzet = megugró nyomaték, motorfordulat-esés, fúrószár-törés kockázata.
  - Nyomás és hő: `P_hidrosztatikus = ρ_iszap * g * h`; ha `P_hidrosztatikus < P_pórus`, kitörésveszély („kick”). Geotermikus gradiens mélységgel növekszik.
- **Földmunka-fizika:**
  - Térfogat-megmaradás: kiásott térfogat × lazulási tényező (swell factor, `1.15–1.40`) = kanálban lévő térfogat.
  - Rézsűszög (Angle of Repose): ha két szomszédos cella magasságkülönbsége meghaladja a talajtípus természetes rézsűszögét, a többlet lecsúszik.
- **Numerikus stabilitás:** Minden osztást védj nullával való osztás ellen (`Math.max(val, 1e-6)`). Minden kimeneti változót korlátozz (clamp), `NaN` és `Infinity` érték nem juthat ki a fizikai motorból.

---

## 4. AI MUNKAFOLYAMAT-SZABÁLYOK (CLAUDE / AGENT)
1. **Előbb terv, aztán kód (Spec-First):** Ha egy feladat több mint 1 fájlt érint vagy új mechanikát vezet be, **NE írj azonnal kódot**. Először készíts rövid tervet (érintett fájlok, adatstruktúrák, képletek, edge case-ek), és várd meg a jóváhagyást.
2. **Ne rombolj működő kódot:** Soha ne írj át, ne egyszerűsíts le és ne törölj olyan létező funkciókat (pl. műszerek, hangok, mentés), amelyek nem kapcsolódnak szorosan az aktuális feladathoz.
3. **Tesztelhetőség:** Minden új fizikai képlethez írj legalább 2–3 gyors ellenőrző tesztet (normál eset, szélsőérték, 0-ás bemenet) a `tests/` alá, hogy az `npm test` futtassa.
4. **Kötelező önellenőrzés:** Kódírás után mindig ellenőrizd:
   - Van-e GC-allokáció a fő ciklusban?
   - Megmaradt-e az SI mértékegység-konzisztencia?
   - Mi történik extrém értéknél (pl. 0 RPM, maximális mélység – 6 371 km, 100%-os fúrófej-kopás)?
   - Lefut-e hibátlanul a `node check.js` és az `npm test`?

---

## 5. FUNKCIÓFEJLESZTÉSI CIKLUS (4 LÉPÉS)
Minden új mechanikánál (pl. új fúrófej, iszapnyomás-rendszer, rézsű-relaxáció) ezt a sorrendet kövesd, és **minden lépés végén állj meg jóváhagyásra**:

1. **Specifikáció és architektúra – még nincs kód.** Add meg:
   - az érintett / új fájlokat (az `index.html` és `sw.js` listákat is),
   - az adatstruktúrát és a pontos SI képleteket,
   - az edge case-eket és a teljesítményhatást.
2. **Tiszta fizika + teszt.** Csak `core/physics/` és `data/` réteg; UI-t, grafikát nem érintesz. Tesztek a `tests/` alá: normál eset, 0-ás bemenet, maximális terhelés. `npm test` zöld.
3. **Bekötés.** Megjelenítés (műszerek, HUD), hang és haptika eseményalapon. A fő ciklusban nincs allokáció. Új látható szöveg minden nyelven (`lang/*.js`).
4. **Audit (self-critique).** Nézd át a kódot a 2–4. pont szerint: rejtett `NaN`/`Infinity`, mértékegység-eltérés, GC-tüske a 60 FPS-es ciklusban, sérült meglévő funkció. Csak a talált hibákat listázd és javítsd; a végén `node check.js` és `npm test`.
