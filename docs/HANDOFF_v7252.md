# v7.25.2 átadó jegyzet (félkész munka) – innen bárhol folytatható

**Ág:** `claude/youthful-edison-bod1f3`. A main ágat nem érinti.
**Alap:** v7.25.1 (`029af85`, APK #148).
**Terv:** `docs/TERV_v7252.md` (`df9b053`), kapuőri jóváhagyással, tulajdonos 7 döntésével (lásd lent).
**Állapot:** a kód félkész (WIP commit).
- Még **nincs** VER/sw-emelés.
- Nincs Z138 teszt.
- Nincs teljes par-futás.
- Nincs APK.

## tulajdonos döntései (2026-12-21, kapuőr jóváhagyta)
1. Csúszka 0–1300 °C. A végpont indítja az olvadást, a kijelzett hőfok kb. 1450 °C-ig nő.
2. Olvadás és robbanás **csak a Műhelyben**, a **valódi gépen**, nem a műszaki rajzon. Tesztüzemre váltáskor a Műhely igazi gépnézetre vált.
3. Külön „▼ Szint le” gomb.
4. Visszaállítás újratöltéssel, a belépés előtti mentésből.
5. A telefon „kevesebb mozgás” beállítása számít villogásnál és rázkódásnál.
6. Élethű effektek **teljes törlése**: vignetta, filmszemcse, por is, nem csak a kapcsoló.
7. A Fúrófej-katalógus a **jelenlegi gép fejformáját** mutassa, ne a régi verzióból maradtat.
8. Zárójelentésben válasz kell a „fordulás rajza” kérdésre (lásd lent).

## KÉSZ

### A) Nyugodt kép (CALM) és Élethű effektek – teljes törlés

**Törölt fájlok**
- `js/calm.js`
- `js/realism.js`
- `js/industrial.js`
- Az `index.html`-ből és az `sw.js`-ből is kikerültek.

**Az effektek ezután egyféleképp futnak**
- A `CALM`-ágak minden modulban a teljes effektre váltottak:
  - glow, grindmech, lvtint, paddle, gfxworld/surf/site/depot, hd2ddepot, hd2dfx, gridnav, mm2, drillui, gauges, diag, menu.
- A `CALM_*` adatállandók törlődtek.
- A `core/physics/glow.js` új szignatúrája: `amt(t)`, `shim(ts,i)`.

**Villogás és rázkódás**
- A `NAT.reduced()` követi a telefon beállítását (`js/appshell.js`, gyorsítótárazott MediaQueryList).
- Ezek használják: bpdraw, brakearms, brakefx, bridge, cargohud, gauge, hd2dweather.

**CSS**
- A villogó animációk listája átkerült: `NAT.PULSE` a `js/appshell.js`-ben (üres `@keyframes` „kevesebb mozgás” mellett).
- `html.calm` helyett `@media (prefers-reduced-motion:reduce)`:
  - `ui/tokens.css`
  - `ui/components.css`

**`js/cine.js`**
- Kikerült: vignetta, szemcse, por, `S.set.rl`.
- Maradt: a cinematic mód csíkjai és a feliratok.

**SAFE védőháló**
- A `realism.js`-ben volt, ezért kiemeltem az új `js/safe.js` fájlba.
- Benne van az `index.html` és az `sw.js` listájában.
- **Ne töröld:** a gép rajzát védi.

**Régi mentés**
- Az `S.set.rl` mezőt a játék figyelmen kívül hagyja.
- A `du_calm` kulcsot induláskor egyszer törli.

**Dokumentáció**
- A `CLAUDE.md` és a `docs/HANDOFF_PIXI_V7.md` frissítve.

**Tesztek**
- Igazítva, egyik sincs kikapcsolva.
- Érintett fájlok: gauge615, ui716, mm613, v723, gfxworld700, gfxsurf707, fall705, v718, v7251, v714, ds01, ds04, physics, bridge615, hd611, theme600, diag7b5, v724, run.js.
- A `tests/harness.js` új opciót kapott: `boot({rm:true|false})` = a telefon „kevesebb mozgás” beállítása. Futás közben `sb.__rmq.matches` állítható.
- Csoportonként zöldek: Z30–32, Z47, Z57, Z63, Z66, Z70, Z72, Z74–76, Z78, Z81, Z83, Z94, Z106, Z112, Z125, Z130–133, Z137.

### B) Tesztüzem – működik böngészőben (próba: Sandbox → Műhely → Tesztüzem)

**Új fájlok**
- `data/testmode.js` (`TSTDATA`)
  - csúszka, jelölések 525 és 1150 °C;
  - fázisidők: fehér izzás 0,8 s, robbanás 3,8 s;
  - 28 töredék (u/v arányban), 12–22 m/s;
  - pattanás 0,25, súrlódás 0,55;
  - csarnokfalak `WALL_L/R`, `CEIL` (enélkül ±80 m-re repülnének).
- `core/physics/meltdown.js` (`MELT`)
  - tiszta fizika, Node alatt is fut;
  - fázis, hő, elemenkénti roskadás (`mf`, `slump`), töredékek fix lépésben (`adv`/`step`), `NaN`-védelem.
- `js/testmode.js` (`TST`)
  - csak `SBX.on()` mellett;
  - `enter` = `save()` egyszer, utána `SAVE_LOCK`;
  - ▲/▼ szint ingyen, a lánctalpra is;
  - `heat` → `GLW.snap`;
  - a végpont 0,35 s tartás után indítja az olvadást;
  - hang `scr` + `clank`, rezgés `NAT.hap`;
  - TESZTÜZEM jelvény a felső sávban, Kilépés gombbal;
  - `exit` = `location.reload()`.
- `js/meltfx.js` (`MFX`)
  - a valódi gép a játék saját rajzolójával: `OUTL` + `mach`, Pixi-géppel, rejtett vászonra, onnan a `#tstC`-re;
  - olvadás oszlopszeletekkel;
  - tócsa;
  - robbanás: villanás, lökéshullám, 28 töredék, szikra, füst, kamera-távolodás, csarnokfalak.

**Módosított fájlok**
- `js/glow.js`
  - `GLW.snap(T)`;
  - kényszerített hőnél a vágóél hője nem adódik hozzá.
- `js/blueprint.js`
  - Tesztüzemben a Gépészet rajz helyén a `<canvas id="tstC">`;
  - a fejlesztés gomb helyén a `TST.ctl(k)` (▲/▼ + hőcsúszka);
  - a robbanás után Visszaállítás;
  - a `TST.btn()` a panel alján, csak Sandboxban.
- `js/sandbox.js`: ha Tesztüzemben lépsz ki a Sandboxból, a Tesztüzem előtti állapot (`TST.pre`) kerül a `drillup1_sbx`-be.
- `index.html`: a 4 új szkript a `core/physics/grindmech.js` után (**az adat előtt nem tölthet!**).
- `sw.js`: ugyanez az `A` listában.

**Böngészős próba eredménye**
- Fázisok: 1 → 2 → 3 → 4, hő 1300 → 1450 → hűl.
- Pénz változatlan.
- `SAVE_LOCK` = 1.
- A `drillup1_main` és a `drillup1_sbx` bájtra azonos.
- A `drillup1` a belépéskor egyszer mentődik, ez szándékos.
- Nincs `pageerror`.
- Próbaszkript: `/tmp/.../v7252/probe2.js`. A scratchpadben van, nem a repóban; szükség esetén újraírandó.

## ELKÉSZÜLT A FOLYTATÓ KÖRBEN (2026-12-21)
- 1. Olvadás képe: 5 px-es oszlopok, simított (10 oszloponként váltó) csepp-zaj, foltos hőtérkép az egyszínű narancs helyett, csepp-csíkok, foltos tócsa (`9a3dd3f`).
- 2. Sárga sáv: az oka az volt, hogy az új Sandbox-világot (`SBX.fresh`) mentés-verzió nélkül írta a játék, ezért betöltéskor a v5.88-as migráció 1. szintre ejtette a gépet, és kiírta a sávot. Most a `SBX.fresh` beírja a verziót, és Sandboxban a sáv nem jelenik meg (`da84787`).
- 3. Fúrófej-katalógus: a gép valódi feje (`head_cone` maszk és `head_flutes` csempe), a szint `LVCOL` anyagszínével (`a55b4b0`).
- 4. Z138 (`tests/v7252.js`, 18 teszt), VER 7.25.2, `drillup-v249` (`724f246`).

- 5. tulajdonos a 2,2 m-es kérdésre: egyenes fúrásban minden behúzva (így volt: a lapát csak ívben nyílik, utána 0,3 s alatt zár, zuhanáskor azonnal); kanyarban a gép lassul, a belső kar darál, a külső tol – a 2,2 m-es határ kanyarban nem köti a lapátot. Új: `PDLDATA.TURN_K` 0,6 – marás közben puha kőzetben is lassabb a kanyar (eddig csak a lapát kőzethatáránál keményebben).

## HÁTRAVAN (sorrendben) – az alábbi 1–7. pont elkészült, lásd fent

1. **Olvadás-kép finomítása**
   - Az oszlopszeletes roskadás túl egyenletesen narancs, „csíkos” hatású.
   - Gyengébb `source-atop` tint kell, hogy a gép textúrája látsszon.
   - Talán szélesebb oszlop (`COL_PX` 4–6), és csepp-csíkok a tócsába.
2. **Furcsa sárga sáv**
   - A Tesztüzemben szint le után megjelent a régi „New 10-level upgrade branches! … dropped back to level 1” sáv.
   - Ki kell deríteni, melyik modul jelzi (valószínűleg egy szint-0 ellenőrzés).
   - Tesztüzemben ne jelenjen meg.
3. **Fúrófej-katalógus (7. döntés)**
   - A Műhely „Fúrófej” fülén (`BP.sub==='f'`, `js/bits.js` `BIT.*` html, esetleg rajzolt fej-ikon) a fej alakja a jelenlegi gépé legyen.
   - Ez a TBM kúp/barázda forma, mint a Pixi `GMACH` 'cone'/'flute', `assets/gfx/head_cone.png`.
   - Előbb meg kell nézni, mi rajzolja most.
4. **`tests/v7252.js` (Z138)**, a `tests/run.js`-ben a v7251 után:
   - `MELT`: fázishatárok; a töredékek energiája csökken, és megnyugszanak a falak között; 0/`NaN` bemenet; `noGC(step/adv/slump)`.
   - `TST`:
     - csak Sandboxban (`TST.enter` éles játékban semmit nem csinál);
     - `lv` nem változtat pénzt, és a határokon megáll;
     - a kulcsok belépés után és kilépés után bájtra azonosak;
     - `GLW.snap` azonnali;
     - `SBX.exit` Tesztüzemből a `TST.pre`-t menti.
   - Törlés:
     - nincs `CALM`, `calm.js`, `du_calm`;
     - nincs „Élethű” felirat a beállításokban;
     - régi mentés `rl:0` + `du_calm=1` hiba nélkül betölt;
     - a `js/safe.js` megvan.
   - Bekötés: `index.html` és `sw.js` sorrend.
5. **Verzió**
   - `index.html` `VER '7.25.2'`, `sw.js` `V 'drillup-v249'`.
   - Verziótesztek: `hd612.js:24`, `v719.js:123`, `v725.js:47`, `v7251.js` bekötés-teszt (v248 → v249).
6. **Dokumentáció**
   - `TERV_v7252` állapot;
   - README v7.25.2 szakasz;
   - HANDOFF pont;
   - a terv 2. részében az „Élethű effektek mindig be” helyett a 6. döntés: teljes törlés.
7. **Ellenőrzés**
   - `node check.js`;
   - `node tests/par.js 2` a háttérben, kimenet a scratchpadbe;
   - a hibák javítása (valószínű: fprof lista `RZ` nélkül, diag tesztek).
8. **Commit, push, APK**
   - `gh api -X POST repos/strattila90-hue/DrillUp/actions/workflows/mobile.yml/dispatches -f ref=claude/youthful-edison-bod1f3`
   - A várható szám #149.
9. **Zárójelentés magyarul, majd megállás jóváhagyásra**
   - commit, teszteredmény, APK száma;
   - telefonos próba pontjai egy menetben, a 120 fps 1a zuhanás-méréssel együtt (Diagnosztika (e));
   - mi törlődött az Élethű effektek alatt: `realism.js` (kőzet-textúra, pára, kontakt-árnyék), `industrial.js` (anyagréteg), a cine filmeffektjei;
   - a fordulás válasza (lásd lent).

## Válasz a „fordulás rajza” kérdésre (a zárójelentésbe)

**Mi ez:** a belső mechanikus marókar és a külső, falnak toló kar a v7.24 C oldalmaró lapát.

**Elkészült**
- Commit: `3f6c605` „v7.24: pályaszél (A2), kockajavítás, oldalmaró lapát…”.
- Élesben a mainen: `5cab214`.
- Benne van az APK #147-ben és #148-ban.

**Kód:** `js/paddle.js` (`PDL.draw`, 'world.front') és `data/paddle.js`.

**Rajz**
- Belső kar: hidraulikus henger és forgó fogas marótárcsa, marás közben szikrával és porral.
- Külső kar: hidraulikus támasztótalp a falon, 0,9 feletti nyomásnál kék.

**Működés**
- 2,5 m mélység alatt íves fordulásban automatikusan nyílik.
- A 0. szint ingyenes, 60 MPa kőzethatárral.
- Keményebb kőzetben lassabb, legfeljebb 0,15-szörös sebességre, de nem áll meg.
- Zuhanáskor bezárul.

**Telefonon:** fúrj ~3 m alá, és fordulj balra vagy jobbra. A szintek a Műhely → Modulok kártyán vannak.

**Jelzendő:** fordulásban a karok 2,2 m-nél messzebb nyúlnak a tengelytől (belső ~2,7 m, külső ~2,75 m). Ez ütközhet a v7.25.1 4. döntésével. Kérdés tulajdonosnak: korlátozzuk-e?

## Álló szabályok
- Nincs foglalás a főhurokban.
- Offline működés.
- Minden új szöveg magyarul és angolul.
- Csak PixiJS.
- 120 fps zuhanás közben.
- Main merge és élesítés csak sikeres telefonos próba és tulajdonos kifejezett jóváhagyása után.
- Minden kör végén zárójelentés, utána megállás.

## F1 javító kör: 30 fps-es tartalék zuhanás közben (2026-12-21)

- **Tünet (telefonos mérés, 120 Hz, DPR 3,25):**
  - zuhanás 33,5 fps;
  - a Diagnosztika szerint „Auto – 30 fps-es tartalék aktív”;
  - tartós játék 53,3 fps, átlag 18,8 ms.
- **Ok:** az Auto mód szabályozója (`Gov.frame`, `js/base.js`) a kijelző frekvenciájához mér.
  - 120 Hz-en a cél 8,33 ms, a „lassú” küszöb 10 ms.
  - A 18,8 ms-os átlag tartósan e fölött van, ezért a szabályozó lépésenként lement: előbb a legkisebb felbontásra (1,5×), majd a takarékos szintre (`Gov.lr = 1`).
  - Ott a `MOB.half()` minden képkockát 30 fps-re korlátoz, a zuhanást is.
  - A visszalépéshez a munkaidőnek 0,75 × 8,33 ≈ 6,3 ms alá kellene esnie, ezért ezen a telefonon a tartalék a játék végéig bekapcsolva maradt.
- **Javítás (`MOB.half()` és `Gov.frame`):**
  - zuhanás közben (`NET.falling`) a 30 fps-es tartalék nem érvényes, a rajzolás a kijelző saját frekvenciáján fut;
  - zuhanás közben a szabályozó nem lép a takarékos szintre;
  - a szint megmarad, a zuhanás végén a 30 fps-es korlát visszaáll;
  - a rögzített képfrissítés (60/30/kijelző saját) változatlan.
- **Tesztek:** Z139 (4 teszt, `tests/v7252.js`).
- **Nyitott kérdés, tulajdonos döntése:** a takarékos szint zuhanáson kívül továbbra is a kijelző célidejéhez mér. 120 Hz-en egy 50–53 fps-t bíró telefon is 30 fps-re lép. Javaslat: a 30 fps-es lépés a 60 fps-es célhoz mérjen (lassú: > 20 ms; kilépés: < 12,5 ms). Ez a meglévő Z102-es tesztet is módosítja, ezért külön jóváhagyást kér.
