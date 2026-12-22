# Átadás – DrillUp v7.31 (2026-12-22)

## Állapot
- **Élesben:** v7.31, build **b165** (`main` = `94f6c20`). Vercel: drillup-seven.vercel.app; GitHub-kiadás `v7.31-b165` (APK, AAB, IPA, web-b165.zip).
- Fejlesztési ág: `claude/determined-cray-jhhotf` = `main` (nincs eltérés).
- `VER='7.31'` (index.html), `sw.js` `V='drillup-v257'`.
- Teljes tesztcsomag zöld: `node tests/par.js 4` és `npm test` – 1287 / 0.

## Mi készült a v7.31-ben
- Depó: felülnézet törölve (`js/depottop.js`, `js/depotmach.js` nincs), csak izometrikus nézet, csak nagyítás (Alapnézet = legtávolabbi).
- Éjszakai hiba javítva (Pixi-lámpafény `cg` → `lg`), rajzhibánál C2D-izometrikus tartalék (`GDEP.bad`).
- A gép tolatva áll a Műhely ürítőkapujához: `data/depotdock.js`, `js/depotdock.js` (DOCK, FDRY), `js/hd2dshed.js`.
- Telep: két vágány, út, járdák, szalaghíd: `data/depotground.js`, `js/hd2dyard.js`.
- Vasöntöde: `js/hd2dfoundry.js` (futódaru és formasor a csarnok előtt, x mentén).
- **Csapolás:** `data/tapping.js` (TAPDATA), `core/physics/tapping.js` (TAP – ciklus, Newton-hűlés, kéreg, salak, szintek, szikra/füst), `js/hd2dtap.js` (C2D rajz + éjjeli `lit`), `js/gfxtap.js` (Pixi-készlet: 48 szikra, 12 füst, 3 ADD fény, egyszer létrehozva). Ciklus 24 s, az öntés (FDRY) ezzel egy ütemben. Fokozatok a raktártelep szintjével (`S.bd.s`: 0 / 2 / 4+).
- Tesztek: `tests/v731.js` (Z148), `tests/v731tap.js` (Z149).
- App-frissítés (mobile/shim/native-app.js, .github/workflows/mobile.yml):
  - letöltési hibánál a valódi ok + „Letöltés böngészőben” gomb;
  - APK-t csak akkor ajánl, ha a natív app változott: a CI `native-<hash>-b<K>.txt` jelölést tesz a kiadásba (kiindulás `mobile/update-policy.json` `nativeSince: 164`).
- README (HU/EN) friss képekkel: `docs/tapping*.jpg`, `docs/depot-unload*.jpg`, `docs/screenshot-depot*.png`.

## Nyitott teendők
1. **Play-bolti képek elavultak** (`play/screens/s1–s6.png`, `play/screens-en/`): régi felület, s3–s4-en a régi oldalnézetes Depó. Újra kell készíteni a mostani játékból, minden nyelven (a „nagy nyelvi csomaghoz” is).
2. **Play Áruház-változat** (ha Straszi kéri): a Play-csomagból ki kell venni az APK-önfrissítőt (`ApkUpdater`, REQUEST_INSTALL_PACKAGES) – a Play szabályzata tiltja; a játékcsomag háttérfrissítése maradhat. Útmutató: `play/CHECKLIST.md`. Fiók, 12 tesztelő / 14 nap: Straszi dolga.
3. A csapolás telefonos próbája Straszinál (élesben van, visszajelzés még nincs).

## Szabályok (Straszi)
- noGC a fő ciklusban; offline-first; minden látható szöveg HU + EN (`js/i18n_en*.js`); PixiJS; részecskék/fények előre létrehozott készletből.
- Terv előbb, ha több fájlt érint (CLAUDE.md 4.1, 5.). Egy lépés = egy commit.
- Teljes tesztcsomag párhuzamosan **és** sorban is zöld a kiadás előtt.
- Merge `main`-be és élesítés **csak** telefonos próba és Straszi kifejezett jóváhagyása után; force push nélkül (a `main`-t eddig fast-forwarddal léptettük).
- Verziót csak kérésre emelni (`VER` + `sw.js` `V`, és a verziótesztek: hd612, v719, v725, v7251, v7252, v726, v7262, v727, v728, v730, v731).
- Új fájl: `index.html` szkriptlista + `sw.js` `A` lista.

## Hasznos parancsok
- `node check.js` · `node tests/run.js Z149` (egy csoport) · `node tests/par.js 4` (~10 perc) · `npm test` (sorban, ~25 perc)
- Helyi futtatás: `python3 -m http.server 8790`; képernyőképek Playwrighttal (Pixel 7, `HCAM.uz/ufx/ufy` a kamera, `DG.t` a depó-idő, `S.bd.s` a szint, `GDEP.bad='test'` = C2D-mód).
