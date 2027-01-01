# Átadás: a DensityCore motor gyorsítása

Állapot: 2027. január 1.; a motor utolsó kiadása v8.66, az élő verzió v8.67. Új beszélgetés ezzel kezdje, utána: `CLAUDE.md` (szabályok) és `docs/TERV_medvecore.md` (mérések, napló).

## Hol tart
- Élő verzió a weben és az appban: **v8.67** (`v8.67-b322`), gyorsítótár `drillup-v403`, commit `c40adadf`. Ezt egy másik beszélgetés adta ki, a v8.66 benne van. A következő szabad szám: v8.68 / `drillup-v404` (kiadás előtt ellenőrizni).
- A motorgyorsítás utolsó kiadása: **v8.66** (`v8.66-b321`), commit `44e61157`; teljes tesztsora 2469 sikeres, 0 hiba, `node check.js` rendben.
- A munkaágon (`claude/festive-cannon-hogt39`) a v8.66 és ez a jegyzet van, a v8.67 még nincs: folytatás előtt a `main`-t be kell fésülni.
- A v8.67 érinti a nyitott pontokat: új a háttérből való visszatérés (`js/revive.js`), a rögzített daru, a műhelyállás és az önálló felállás. Ezek teljesítményét a motor oldaláról még senki nem mérte, a lenti számok mind régebbi verzióból valók.

## Az utolsó kiadások

| Verzió | Mi változott | Mért eredmény (számítógépes böngésző) |
|---|---|---|
| v8.61 | Szabad út a gépnek, a telep épületei hátrébb állnak | látványjavítás |
| v8.63 | A bázis épületei képkockánként egyesével készülnek | leghosszabb képkocka kb. 190 → 50–57 ms |
| v8.65 | A csőműszerek lapváltáskor megmaradnak | öt visszalépésnél 52 → 12 új vászon |
| v8.65 | A Depó háttere részletekben készül | egy képkockában 8,5 → 2,9 millió képpont |
| v8.66 | Hazaérkezéskor nem méreteződik át a fő rajzvászon | 4 → 0 átméretezés, a gép képe képpontra azonos |

## Telefonos kiindulás (v8.64, Mali-G925, 120 Hz)
- Tartós játék: 104,5 kép/mp, 1 akadás 60 mp alatt.
- Megmaradt akadások: lapváltás környékén 55–93 ms, hazaérkezéskor 104 ms, háttérből visszatérve 58 és 80 ms.
- A v8.65 és a v8.66 hatása telefonon még nincs mérve. Hogy a 104 ms-ot az átméretezés okozta, valószínű, de nem bizonyított.

## Következő lépések
1. Telefonos napló a v8.67-ről: lapváltások, Depó nyitása, 2–3 HAZA legalább 20 m mélyről, háttérbe tétel és visszatérés.
2. Ha a hazaérkezés még akad: az épületek (4,4 millió képpont) és a daru (2,5 millió) forrásképének első feltöltését kell szétbontani.
3. Ha már sima: a háttérből való visszatérés, a v8.67 változása után újramérve.
4. Később: a vonat képei (30–40 ms), a műhely és a csarnok forrásképének első feltöltése (45–65 ms), a `render/yardback.js` „Depó” táblája (0,75 millió képpont).

## Kész, kiadásra vár (`claude/elegant-noether-n7mx4x` ág, a v8.67-re épül)
- Az érclapok kicsomagolva várnak (`ORB.keep`): a fő szálon fúrás közben kibontott képek ideje 118 / 140 / 223 helyett 41 / 40 / 113 ms (3–3 futás), a maradék a fej képe. Részletek: `docs/TERV_medvecore.md` vége.
- Jóváhagyásra vár: ugyanez a gép szintképeire (`render/machskin.js`, `js/gfxmach.js`, `render/jacket.js`).

## Mérőeszközök (`tools/perf/`, közben helyi `http.server` fut)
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
