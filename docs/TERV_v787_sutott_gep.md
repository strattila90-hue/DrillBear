# TERV – v7.87: sütött, háromrétegű gép (a WebGL-másolás megszüntetése)

Állapot: **4. lépés kész** (audit), VER 7.87, `drillup-v320`.

## 1. Kiindulás (mérés a v7.86-on)

`tools/perf/world.js`, fej nélküli Chromium (swiftshader), dpr 3,25, natív felbontás. Az ms-ok a szoftveres raszter miatt túlzók, az arányuk mérvadó.

| helyzet | `GMACH.render` | ebből Pixi `renderer.render` | ebből WebGL → 2D `drawImage` | `drawF: gép rajza` (C2D rátétek + körvonal) |
|---|---|---|---|---|
| 700 m mélyen | 28–32 ms | ~0,4 ms | **28–44 ms** (`GMACH.st.ms`) | ~10 ms |
| felszín | ~41 ms | ~0,5 ms | **~63 ms** | ~42 ms |

- A „~44 ms” tehát nem a rajzolás bonyolultsága, hanem a Pixi-vászon képkockánkénti átmásolása a 2D világ-pufferbe (`js/gfxmach.js` `render()` vége): a böngészőnek minden képkockában be kell várnia a WebGL-munkát.
- A régi háromrétegű út (`js/mlayer.js`, `MLAY`, v6.14) megvan, de v7.14 óta kimarad: az `OUTL()` Pixi-úton (`PXA`) `pk=1`-et ad és az `MLAY.px` hívását átugorja (mérve: `MLAY.st.frames` = 1 a teljes mérés alatt).
- A `js/hd2dchunk.js` (`TCH`) a föld alatti fal darabjait rajzolja, a géphez nincs köze.

## 2. Cél

A gép testét, lánctalpát és fejét a Canvas2D rajzolja **előre sütött képekből**, így normál játékban a gép miatt **nincs képkockánkénti WebGL → 2D másolás**. A Pixi csak sütéskor fut (állapotváltáskor), egyszeri másolással. A kinézet a mostanival egyezik; az egyetlen elfogadott eltérés (tulajdonosi döntés): a fej forgása és a kopás/izzás fokozatai lépcsőzetesek.

## 3. A három réteg és mitől függ

Minden réteg a **gép saját (méteres) rendszerében**, tengelyirányban sül, `PX = q(sc)` képpont/méter felbontásban, ahol `sc = hypot(m.a, m.b)` a képernyő-lépték és `q()` lépcsőzés (`MBKDATA.SC_STEP`, pl. 1/16 oktáv). A forgatást (dőlés, bólintás, csukló) rajzoláskor a C2D transzformáció adja, ezért ezek nem okoznak újrasütést.

| réteg | tartalom (a mostani `GMACH`-ból) | sütési kulcs | képkockánként |
|---|---|---|---|
| **1. hátsó: lánctalp** | láncszalag (`U.me`), futógörgők, hajtó- és vezetőkerék, szintfény (`U.ma`), hőizzás (`tf`) | `q(sc)`, lánctalp-szint (`LVT.lv[2]`), izzás-fok | NEM sül: a C2D rajzolja. Láncszem-képek a `GMACH.loop()` pályáján (`TRK_SEG`=72 pont, forgóvázanként ~2×22 szem), a kerekek egy-egy sütött kép elforgatva. A rugóút (`SUSPB.z`) és a fázis (`trk`) így folytonos marad. |
| **2. statikus test** | körvonal-sprite-ok (`ol`), test (`bodyL`), díszítés (`trim`), kosz (`dirt`), csukló gyűrűje (`jt`) | `q(sc)`, páncélszint (`LVT.lv[1]`), kosz `round(HMUD.v·DIRT_Q)`, körvonal `T` | 1 `drawImage` (egyenesben), csuklónál 2 vágott `drawImage` (elöl helyben, hátul a csukló körül forgatva – mint most a `JSK`), + a gyűrű. |
| **2b. hozzáadott fény a testen** | szintfény (`bad`, ADD), hőizzás (`bgl`, ADD) | színenként: a test fehér maszkja színezve; a színjátszás eleve 32 színű (`LVT` `IRI`), a hőizzás színe `HEAT_Q` fokra kerekítve; LRU | `lighter` keverés, `globalAlpha` = a pillanatnyi erősség (a lüktetés így folytonos, nem kell újrasütni). |
| **3. elülső: fej** | horony-csempe + elmosódás (`fl`), kúp-árnyék és fényél (`cs`, `gl`), szintfény (`ha`), hőizzás-szűrő (`gf`) | `q(sc)`, fúrófej-szint, `N_PH` fázis (`MBKDATA.N_PH`, pl. 16 egy horony-periódusra = 32 csempe-képpont), elmosódás-fok `BLUR_Q` | 1 `drawImage` a `stroke` eltolással; izzásnál + 1 `lighter` réteg (a szűrő súlya előre sütve fázisonként, színe `IR` 64 sorából). |

A sütés a meglévő Pixi-jelenetből történik (ugyanazok a sprite-ok és szűrők): a kért réteget egy `RenderTexture`-be rajzolja egységnyi forgatással, majd `renderer.extract`-tal egyszer 2D-vászonra teszi. Így a sütött kép képpontra a mostani Pixi-kép.

## 4. Érintett fájlok

Új:
- `data/machbake.js` – `MBKDATA` (befagyasztva): `ON`, `SC_STEP`, `N_PH`, `BLUR_Q`, `DIRT_Q`, `HEAT_Q`, `STABLE` (ennyi változatlan képkocka után süt, mint az `MLAY.STABLE`), `MAX_MB` (memóriakorlát), `BUILD` (képkockánként legfeljebb ennyi sütés).
- `core/gfx/machbake.js` – `MBKC`: a tiszta számítások (lépték-lépcső, fej-fázis, fokozatok, láncszalag-pálya és láncszem-helyek, LRU, képméret), DOM nélkül.
- `render/machbake.js` – `MBK`: kulcsok, sütés Pixiből (`bake*`), LRU-tár, képkockánkénti rajz (`MBK.draw(x,m,T,bx,by,bw,bh)` → `true`, ha vállalta). Zero-GC: vásznak, kulcstömbök (`Float64Array`) előre; ha 300 sor fölé nőne, a lánctalp külön `render/machtrack.js`.
- `tests/v787.js` – lásd 7.

Módosul:
- `index.html` – az `OUTL()` Pixi-ágában: `if(MBK.draw(...))` esetén a `GMACH.render` kimarad (különben a mostani út); szkriptlista.
- `js/gfxfx.js` – ha a gép nem rajzolt Pixiben (`GMACH.drew` hamis), a részecskék a világ menetébe olvadjanak (`mergeW`), ne saját másolással.
- `sw.js` – `A` lista; kiadáskor `V` és `VER` emelés.
- `js/diag.js` / `js/fprof.js` – `MBK.draw` és `MBK.bake` külön sor a jelentésben (`METH`), hogy telefonon látsszon a nyereség.

Nem változik: `js/gfxmach.js` jelenet és képek (a sütés ezt használja), `js/mlayer.js`, a C2D rátétek (legénység, lámpák, árboc stb.), a fények (`HM.post`), mentés.

## 5. Mikor fut a régi (Pixi-másolós) út

- Nincs Pixi / a képek nincsenek betöltve / `MBKDATA.ON` hamis / `localStorage du_mbk=0` (összevetéshez).
- Lépték-váltás közben (nagyítás-animáció): `STABLE` képkockáig a régi út, utána süt (ugyanaz a hiszterézis, mint az `MLAY`-nél).
- Sütési hiba (pl. elveszett WebGL-környezet): csendben a régi út, `DBG.err`.

## 6. Szélső esetek, teljesítmény

- **Memória:** test ~18,3 × 4,5 m; 100 px/m-nél ~1830×450 px ≈ 3,3 MB. Fej 16 fázis × 2 elmosódás-fok, ~3×4 m → ~8 MB. Lánc: néhány kis kép. Korlát `MAX_MB` (pl. 24), LRU-ürítés.
- **Sütés ideje:** egyszeri, egy `extract` (GPU-szinkron) rétegenként; képkockánként legfeljebb `BUILD`, és amíg egy kell réteg hiányzik, a régi út fut (nincs hiányos kép).
- **Folyamatos kosz / izzás:** kerekítve (`DIRT_Q`, `HEAT_Q`), így óránként néhány újrasütés.
- **Zero-GC:** a `MBK.draw` forrását a teszt `noGC` mintája ellenőrzi (mint a `tests/perf704.js`).
- **Elforgatás:** a C2D bilineáris mintavétele kis elmosódást adhat dőlt gépnél – ezt a képernyőképes összevetés mutatja meg (8. pont).

## 7. Tesztek (`tests/v787.js`, `npm test`)

1. Kulcsok: azonos állapotra azonos kulcs; páncélszint, kosz-fok, lépték-lépcső változásakor más kulcs; 0 és szélső lépték (0,05 px/m, 4000 px/m) nem ad `NaN`-t, a lépcső korlátozott.
2. Fej-fázis: `ph` → fázisindex 0…`N_PH`−1, negatív és nagyon nagy `ph`-ra is; `blur` 0 és 1 a két szélső fok.
3. Lánc: a C2D láncszem-helyek a `GMACH.loop()` pályáján vannak (a mesh pontjaival 1e-6 m-en belül egyeznek); 0 hosszú forgóváz nem dob hibát.
4. Visszaesés: Pixi nélkül / `ON=false` / hiányzó sütésnél `MBK.draw` hamis, és az `OUTL` a régi utat hívja.
5. LRU: `MAX_MB` fölött a legrégebbi réteg ürül; kulcsváltás után nincs elárvult vászon.
6. Zero-GC: `MBK.draw` forrása foglalás nélküli.

## 8. Képi összevetés és mérés (a 3. lépés végén)

- `tools/perf/world.js` kiegészítése egy `--mbk 0|1` kapcsolóval; azonos `--py` mellett képernyőkép felszínen (0 m, `--sky 1`), 700 m-en és dőlt, csuklós helyzetben, `du_mbk=0` és `1` mellett; képpont-különbségkép a gép téglalapjára.
- A `GMACH.render` / `MBK.draw` sor a két változatban; a cél, hogy a gép képkockánkénti WebGL-másolása eltűnjön (`GMACH.st.frames` nem nő normál játékban).
- A valódi nyereséget a telefonos Diagnosztika mutatja meg (a tulajdonosnál).

## 9. Lépések (CLAUDE.md 5. pont)

1. Ez a terv → jóváhagyás.
2. `data/machbake.js` + a tiszta számítások (kulcs, fázis, lánc-helyek) + tesztek → jóváhagyás.
3. Bekötés (`render/machbake.js`, `OUTL`, részecskék, Diagnosztika) + képi összevetés → jóváhagyás.
4. Audit, `node check.js`, `npm test`, `node tests/par.js 2`.

Később, külön feladatként: a C2D rátétek és a körvonal (~10 ms mélyben, ~42 ms felszínen) gyorsítótára az `MLAY` mintájára.

## 10. Eredmény (3. lépés, 2026-12-27)

Mérés: `tools/perf/world.js --dpr 3,25 --nat 1 --py 0 --ms 10000`, `--mbk 1` (új) és `--mbk 0` (régi), fej nélküli swiftshader (az ms-ok túlzók, az arány mérvadó).

| helyzet | a gép Pixi-másolása (`GMACH.render`) | sütött rajz (`MBK.draw`) | képkocka-köz régi → új |
|---|---|---|---|
| 700 m | ~30 ms | ~0,1 ms | 189 → 162 ms (−14%) |
| felszín | ~39–46 ms | ~0,3 ms | 187 → 151 ms (−19%) |

- Képi egyezés (ugyanaz az állapot, külön vásznon, 4 helyzet: egyenes, dőlt, erősen dőlt, függőleges): átlagos eltérés 1,3–8 / 255 csatornánként, 48/255-nél nagyobb eltérés a képpontok 0,1–3,6%-án (főleg a lánc íves csempéi és a szélek simítása).
- A lánc ívein (hajtó- és vezetőkerék) a csempe `NSUB` szeletben követi a pályát, különben a merev csempék kilógtak.
- A felszínen a „felgyűlt rajzmunka kivárása” sor nőtt (13 → 27 ms): a C2D-rajz munkája későbbre tolódik, de a képkocka összességében gyorsabb.
- A fennmaradó nagy tétel a világ Pixi-képének másolása (`GW.draw`), ez nem a gép része.
- Visszaesés okai a Diagnosztikában: `MBK.st` `fS` (lépték), `fJ` (csukló), `fH` (lánc-izzás), `fB` (hiányzó sütés).

## 11. Audit (4. lépés)

- Talált hiba: a színjátszó szintfény (`LVT` `IRI`, 32 szín) és a hőizzás színe a test és a fej kulcsában volt, így minden színváltás új, teljes méretű színezett képet (vagy fej-sütést) kért volna. Javítva: a hozzáadott fény a kép három színcsatornájából rajzolódik (`MBK.chan`, `MBK.add`; léptékenként egyszer sül), bármely szín és erősség újrasütés nélkül. Teszt: 60 véletlen szín, 0 új kép, 0 sütés.
- `MAX_MB` 24 → 32 (a csatornaképek miatt).
- Ismert korlát: a fej hőizzás-szűrője (`gf`) továbbra is a fej kulcsában van (`HEAT_Q` fok, szín): melegedés közben néhány képkockára a régi út fut, amíg az új fokozat fázisai elkészülnek. A lánctalp hőizzásánál a régi út fut.
- Zero-GC: `MBK.draw`, `trk`, `spr`, `st2`, `find`, `can` forrása foglalás nélküli (teszt); foglalás csak sütéskor és első színezéskor.
