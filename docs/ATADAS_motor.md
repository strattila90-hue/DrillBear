# Átadás: a DensityCore motor gyorsítása

Állapot: 2027. január 1.; a motor utolsó kiadása v8.70 (`drillup-v406`). Új beszélgetés ezzel kezdje, utána: `CLAUDE.md` (szabályok) és `docs/TERV_medvecore.md` (mérések, napló).

## Hol tart
- A `main`-en a **v8.70** van (`f24ec3b4`, `drillup-v406`), teljes tesztsora 2521 sikeres, 0 hiba. **Kiadva 2027. január 1-jén még nem volt:** a GitHub Actions el sem indult („account is locked due to a billing issue”), ezért a weben és az appban a v8.69 (`v8.69-b325`) maradt. A zárolás feloldása után a két futást újra kell indítani: Web release `53172710712`, Mobile build `53172710680` (`gh api -X POST repos/strattila90-hue/drillbear/actions/runs/<szám>/rerun-failed-jobs`). Ha közben újabb commit kerül a `main`-re, annak a kiadása ezt is viszi.
- A következő szabad szám: v8.71 / `drillup-v407` (kiadás előtt ellenőrizni; más beszélgetés is adhat ki).
- A v8.67 érinti a nyitott pontokat: új a háttérből való visszatérés (`js/revive.js`), a rögzített daru, a műhelyállás és az önálló felállás. Ezek teljesítményét a motor oldaláról még senki nem mérte, a lenti számok mind régebbi verzióból valók.

## Az utolsó kiadások

| Verzió | Mi változott | Mért eredmény (számítógépes böngésző) |
|---|---|---|
| v8.61 | Szabad út a gépnek, a telep épületei hátrébb állnak | látványjavítás |
| v8.63 | A bázis épületei képkockánként egyesével készülnek | leghosszabb képkocka kb. 190 → 50–57 ms |
| v8.65 | A csőműszerek lapváltáskor megmaradnak | öt visszalépésnél 52 → 12 új vászon |
| v8.65 | A Depó háttere részletekben készül | egy képkockában 8,5 → 2,9 millió képpont |
| v8.66 | Hazaérkezéskor nem méreteződik át a fő rajzvászon | 4 → 0 átméretezés, a gép képe képpontra azonos |
| v8.70 | Az érclapokat és a gép szintképeit a háttérszál bontja ki | fúrás közben 118 / 140 / 223 → 41 / 40 / 113 ms, szintváltáskor 97–98 → 0 ms a fő szálon |

## Telefonos kiindulás (v8.64, Mali-G925, 120 Hz)
- Tartós játék: 104,5 kép/mp, 1 akadás 60 mp alatt.
- Megmaradt akadások: lapváltás környékén 55–93 ms, hazaérkezéskor 104 ms, háttérből visszatérve 58 és 80 ms.
- A v8.65 és a v8.66 hatása telefonon még nincs mérve. Hogy a 104 ms-ot az átméretezés okozta, valószínű, de nem bizonyított.

## Következő lépések
1. Telefonos napló a v8.70-ről: lapváltások, Depó nyitása, 2–3 HAZA legalább 20 m mélyről, háttérbe tétel és visszatérés.
2. Ha a hazaérkezés még akad: az épületek (4,4 millió képpont) és a daru (2,5 millió) forrásképének első feltöltését kell szétbontani.
3. Ha már sima: a háttérből való visszatérés, a v8.67 változása után újramérve.
4. Később: a vonat képei (30–40 ms), a műhely és a csarnok forrásképének első feltöltése (45–65 ms), a `render/yardback.js` „Depó” táblája (0,75 millió képpont).

## v8.70 (munkaág: `claude/elegant-noether-n7mx4x`, benne a v8.69, az ÁLL gomb)
- Az érclapok kicsomagolva várnak (`ORB.keep`): a fő szálon fúrás közben kibontott képek ideje 118 / 140 / 223 helyett 41 / 40 / 113 ms (3–3 futás), a maradék a fej képe. Részletek: `docs/TERV_medvecore.md` vége.
- Ugyanez a gép szintképeire (`MSK.px`, `MSK.wait`): szintváltáskor 97–98 helyett 0 ms, 14 helyett 8 új gépkép (3–3 futás).

## Mérőeszközök (`tools/perf/`, közben helyi `http.server` fut)
- `skins.js`: szintváltás (fejlesztés megvétele), ugyanígy
- `veins.js`: képek kibontása a fő szálon fúrás közben, a videokártyás rajzúton (`gpu.js`, Xvfb kell hozzá)
- `tabswitch.js`: lapváltás, a Depó nyitása
- `homebake.js`: hazaérkezés
- `basetile.js`: a bázis képei
- `resize.js`: a játékkép átméretezése üzenet közben

## Megállapodás szerinti szabályok
- Nincs újraírás, TypeScript, bundler, keretrendszer, tömeges fájlmozgatás; globális név nem nevezhető át.
- Gyorsításnál a látvány, a játékmenet és a mentés nem változhat.
- Gyorsítás csak méréssel fogadható el: ugyanaz a jelenet előtte-utána, legalább 3 futás. A szóráson belüli javulást vissza kell vonni.
- Tesztet kikapcsolni vagy gyengíteni tilos.
- Kiadás csak a tulajdonos jóváhagyásával és zöld teljes tesztsorral (`node tests/par.js 4`, kb. 10 perc).
- Kiadás előtt a `main`-t be kell fésülni, és a rajta lévő utáni számot használni. A szám három helyen van: `index.html` `VER`, `sw.js` `V`, **és a tesztek mintái** (`drillup-vNNN`, `8\.NN`).
- Egyszerre egy kiadás fusson; az `elo` ághoz kézzel nem nyúlunk; pull request csak külön kérésre készül.
