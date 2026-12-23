# v7.25.2 terv – Tesztüzem a Műhelyben (szintváltás, hőcsúszka, olvadás és robbanás), a CALM és az Élethű effektek kapcsoló törlése

Forrás: tulajdonos kérései, 2026-12-21. Alap: v7.25.1 (`029af85`, APK #148). Arra épül, nem írja újra.
Állapot: elkészült a `claude/youthful-edison-bod1f3` ágon (VER 7.25.2, `drillup-v249`, Z138), telefonos próbára és tulajdonos jóváhagyására vár; merge és élesítés csak utána.

## Mi készül el ebben a körben, melyik verzióban, mi nem lesz éles

- **Elkészül:**
  - (1) a Tesztüzem a Műhelyben, csak Sandbox módban: ingyenes szintváltás mentés nélkül, hőcsúszka 0–1300 °C, olvadás és robbanás animálva, visszaállítás;
  - (2) a Nyugodt kép (CALM) és az Élethű effektek kapcsoló törlése: minden effekt egyféleképpen működik, a teljesítményt az Auto minőség szabályozza.
- **Verzió:** VER 7.25.2, gyorsítótár `drillup-v249`, egy új APK.
- **Nem lesz éles:** semmi nem kerül a mainre a telefonos próba és tulajdonos kifejezett jóváhagyása előtt. A v7.25.1 (APK #148) próbája és a 120 fps 1a mérés ettől függetlenül nyitott.

## 1. Tesztüzem (Test mode)

### Mit lát a játékos

- **Hol érhető el:** a Műhely panelen, a fejlesztés gombok sorában jelenik meg a „Tesztüzem / Test mode” gomb, de csak Sandbox módban (`SBX.on()`). Éles játékban nincs gomb, és a modul semmit nem csinál.
- **Felső sáv:** bekapcsolva a felső sávban „TESZTÜZEM / TEST MODE” jelvény látszik, mellette „Kilépés / Exit” gomb.
- **Szintváltás:** a meglévő fejlesztés gomb ingyenes „▲ Szint fel / Level up” gombbá válik, mellé kerül egy „▼ Szint le / Level down” gomb.
  - Minden alkatrészre és a lánctalpra működik, a legalsó és a legfelső szintig.
  - Nem kerül pénzbe, nem ment.
  - A gép a játékban és a Műhely-rajzon azonnal az új szinttel látszik (szintszín, fej, páncél, lánctalp).
- **Hőcsúszka a gombok alatt:**
  - 0–1300 °C, 10 °C-os lépés, a hőfok kiírva;
  - jelölve az 525 °C-os izzáskezdet és az 1150 °C-os láva;
  - a gép azonnal úgy izzik, mintha abban a hőben lenne, a hőtehetetlenség kimarad: új `GLW.snap(T)`, minden elem rögtön a csúszka hőfokán.
- **Olvadás és robbanás:** ha a csúszkát a végére, 1300 °C-ra húzod és ott hagyod, indul az animáció (lásd lent).
- **Visszaállítás:** a robbanás után „Visszaállítás / Restore” gomb jelenik meg; a Kilépés is visszaállít mindent.

### Mentés és pénz: a mentett játékot nem érinti

- Belépéskor a Sandbox-világ egyszer elmentődik, utána a Tesztüzem alatt minden mentés tiltva van (`TST.on` esetén a `save()` kihagy).
- **Kilépés vagy Visszaállítás:** az oldal újratölt a belépés előtti Sandbox-mentésből, ugyanúgy, ahogy a `SBX.enter/exit` már most is működik. Ez kb. 2–3 s.
  - Így a szintek, a pénz, a hő és a robbanás nyoma nem marad meg; ezt külön visszaírni nem kell.
- A normál játék mentését (`drillup1_main`) a Tesztüzem soha nem írja.
- **Ha az alkalmazás Tesztüzem közben bezárul:** a belépés előtti Sandbox-mentés marad érvényben. A Tesztüzem állapota nem mentődik, újraindításkor ki van kapcsolva.
- **Sandbox-kilépés vagy -újrakezdés Tesztüzem közben:** előbb kilép a Tesztüzemből, a mentés-tiltás feloldódik.

### Olvadás és robbanás (mechanikusan rajzolva, valósághű sorrend)

**Fázisok**, idő a csúszka végére érés óta, tulajdonos „túl magas hő” kérése szerint:
1. **Fehér izzás, 0–0,8 s:** a kijelzett hőfok 1300 °C-ról tovább emelkedik az acél olvadáspontjáig (kb. 1450 °C). A csúszka skálája 0–1300 °C marad.
2. **Olvadás, 0,8–3,8 s:** minden elem a maga módján folyik le.
   - A fúrófej kúpja megroskad és lecsöppen.
   - A páncéllemezek és a test lefolynak, cseppcsíkokban.
   - A lánctalp szemei megereszkednek, a görgők lesüllyednek.
   - A futómű-váz rácsa elhajlik.
   - A gép alatt olvadt fémtócsa nő.
3. **Robbanás, 3,8 s:** villanás és lökéshullám-gyűrű. A gép elemekre esik szét, és a darabok szétrepülnek.
   - **Darabok:** 28 töredék, a gép saját képéből vágva: test 6×2, fej 2, lánctalp-egység 2×2, futómű-váz 4, gépház és kémény 6.
   - **Mozgás:** ballisztikus pálya forgással (g = 9,81 m/s²), egyszeri pattanással a talajon, utána csúszás és megállás.
   - A meglévő szikra-, füst- és törmelékkészletből szikra és füst is jön.
4. **Nyugalom, 3,8 s után:** a darabok a földön lassan kihűlnek, az izzás lecseng. Megjelenik a Visszaállítás gomb.

**Tisztán fizikai rész:** új `core/physics/meltdown.js` (`MELT`), Node alatt is fut, UI nélkül.
- Fázis-gép az időből.
- Folyás-profil elemenként: a lefolyás mértéke 0…1 a fázisidőből.
- Töredék-lépés fix `dt`-vel.
- Előre lefoglalt `Float32Array` (töredékenként: x, y, vx, vy, φ, ω, nyugszik-e), `NaN`/`Infinity`-védelem, minden kimenet korlátozva.

**Adat:** új `data/testmode.js` (`TSTDATA`):
- a csúszka határai és jelölései;
- `MELT_T_C` 1450 és a fázisidők;
- a töredékek száma és indulósebessége (12–22 m/s);
- a pattanási tényező (0,25) és a súrlódás.

**Rajz:**
- **Játék (Pixi):** egy olvadás-szűrő a gép rétegén, csak az animáció alatt.
  - Lefelé növekvő eltolás és cseppcsíkok zajból, az egyenruha-tömb előre lefoglalva.
  - A robbanáskor a gép rejtve, helyette 28 előre felépített töredék-sprite látszik.
- **Műhely-rajz (C2D):** ugyanazok a fázisok a rajz zónáiból (`data/workshop.js` ZONES), mint töredékekből. Az animáció rajzolási ciklusa csak addig fut, amíg az animáció tart.
- A Műhely-rajz a hőcsúszka szerint izzik is, zónánként a `GLW` színével.

**Hang és rezgés:**
- a meglévő robbanás- és sistergés-hangok;
- rezgés a robbanáskor egy rövid mintával, ha a rezgés be van kapcsolva.

**Nincs játékhatás:** a Tesztüzem nem sebez, nincs játék vége, nem változik a pénz, és nem ment.

### Fájlok

- **Új fájlok:**
  - `data/testmode.js`
  - `core/physics/meltdown.js`
  - `js/testmode.js` (`TST`: be- és kilépés, mentés-tiltás, szintlépés, csúszka, HU/EN)
  - `js/meltfx.js` (Pixi és C2D rajz)
- **Mindkettő felveendő** az `index.html` szkriptsorába és az `sw.js` `A` listájába.
- **Módosul:**
  - `js/blueprint.js`: gombok és csúszka;
  - `js/glow.js`: `snap`;
  - `js/gfxmach.js`: a szűrő és a töredékek helye;
  - `js/bpdraw.js`: izzás és olvadás a rajzon;
  - `js/sandbox.js`: kilépés Tesztüzemből;
  - `index.html`: `save()`-őr.

## 2. A CALM (Nyugodt kép) és az Élethű effektek kapcsoló törlése

- **Ami törlődik:**
  - a `js/calm.js` (az `index.html`-ből és az `sw.js`-ből is);
  - a Beállításokból a két kapcsoló HU és EN feliratostul (`CALM.setHTML`, az „Élethű effektek” sor, az `i18n_en.js` bejegyzése);
  - a `CLAUDE.md` `calm.js`/`PULSE` sora.
- **Mire cserélődnek a feltételek:**
  - Minden `W.CALM&&CALM.on()` ág a nem tompított viselkedésre vált, 34 fájlban.
  - A `CALM_K` jellegű adatállandók törlődnek: `data/glow.js`, `data/grindmech.js`, `data/paddle.js`, `data/gfx*.js`.
  - Az izzás, a szintszín, a darálás, a fékszikra és a menü-csillogás egyféleképpen működik.
- **Élethű effektek (tulajdonos 6. döntése: teljes törlés):** a `js/realism.js` (kőzettextúra, pára, érintkezési árnyék) és a `js/industrial.js` (anyagréteg) törlődik, a `js/cine.js` filmeffektjei (vignetta, szemcse, por) kikerülnek. A `SAFE` rajz-őr megmarad, a `js/safe.js`-be költözik. A teljesítményt az Auto minőség szabályozza.
- **A mentés nem törik el:**
  - A régi mentésben maradt `S.set.rl` mezőt a játék betölti és figyelmen kívül hagyja; a mentés-formátum nem változik.
  - A `du_calm` localStorage-kulcsot induláskor egyszer, `try/catch`-ben törli.

## Tesztek (`tests/v7252.js`, Z138) és ellenőrzés

- **`MELT`:**
  - fázishatárok;
  - a töredékek energiája csökken, és megnyugszanak a talajon;
  - 0-ás és `NaN` bemenet;
  - noGC a lépésben.
- **`TST`:**
  - csak Sandboxban kapcsolható;
  - a szintlépés nem változtat pénzt;
  - be- és kilépés után a `drillup1`, `drillup1_main` és `drillup1_sbx` kulcs bájtra azonos;
  - a csúszka hőfoka azonnal a `GLW`-ben (`snap`).
- **Törlés:**
  - nincs `CALM`, `calm.js` és `du_calm` kapcsoló a felületen;
  - nincs „Élethű effektek”;
  - régi mentés `rl:0`-val és `du_calm=1`-gyel hiba nélkül betölt;
  - az effektek az Auto minőséget követik.
- **A meglévő tesztek:** kb. 16 fájl CALM-ágait a nem tompított viselkedésre igazítom, nem kapcsolom ki őket.
- **Végellenőrzés:** `node check.js`, `npm test` és `node tests/par.js 2`.

## Teljesítmény, edge case-ek

- **Főhurok:** nincs foglalás; minden töredék, egyenruha és szövegelem előre lefoglalva. Az olvadás-szűrő csak az animáció alatt kapcsol be.
- **120 fps zuhanás:** nem érinti, a Tesztüzem csak Sandboxban és kérésre fut.
- **Hiányzó Pixi (C2D tartalék):** a játékban a töredékek C2D-ben rajzolódnak ugyanabból az adatból.

## Kérdések a kapuőrnek, ajánlással

1. **A csúszka vége:**
   - **(A, ajánlott)** a skála 0–1300 °C, ahogy kérted; a végpont indítja az olvadást, és a kijelzett hő animáció közben az acél valós olvadáspontjáig (kb. 1450 °C) nő tovább.
   - **(B)** a skála 0–1600 °C-ig nyúlik, 1450 °C-nál „olvadáspont” jelöléssel.
2. **Hol látszik az olvadás és a robbanás:**
   - **(A, ajánlott)** a Műhely-rajzon (ahol a csúszka van) és a játék nézetben is;
   - **(B)** csak a Műhely-rajzon.
3. **Szint le:**
   - **(A, ajánlott)** külön „▼ Szint le” gomb a fejlesztés gomb mellett;
   - **(B)** a legfelső szint után körbeugrik az elsőre.
4. **Visszaállítás:**
   - **(A, ajánlott)** újratöltés a belépés előtti Sandbox-mentésből, kb. 2–3 s; minden, ami a Tesztüzemben történt, eltűnik, a fúrás is;
   - **(B)** helyben visszaírt szintek, újratöltés nélkül; az olvadás közbeni állapotot nehezebb biztosan visszaállítani.
5. **A telefon saját „kevesebb mozgás” beállítása** (`prefers-reduced-motion`, nem játékbeli kapcsoló):
   - **(A, ajánlott)** a játék továbbra is követi az erős villogásnál és a rázkódásnál; ez a rendszer akadálymentességi beállítása, nem külön tompító mód;
   - **(B)** a játék teljesen figyelmen kívül hagyja.
6. **Élethű effektek:**
   - **(ajánlott)** mindig be vannak kapcsolva, ha az Auto minőség engedi (`Gov.q ≥ 1`);
   - **(más)** teljes törlés is lehetséges, ha a vignetta, a filmszemcse és a fényben szálló por sem kell.
