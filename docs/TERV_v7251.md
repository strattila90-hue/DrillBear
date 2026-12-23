# v7.25.1 terv – izzás-felkészítés, szintszínek, minden kilógó rész behúzása, mechanikus forgás és darálás

Forrás: tulajdonos döntése, 2026-12-21 (`drillup-v7251-izzas-behuzas-forgas-blokk-2026-12-21.md`). Alap: APK #147 (`6d7784b`, VER 7.25, `drillup-v247`). Arra épül, nem írja újra.
Állapot: a kapuőr jóváhagyta (tulajdonos döntései 1–5), kódolva: VER 7.25.1, sw `drillup-v248`, tesztek Z137 (`tests/v7251.js`). Telefonos próbára vár; main merge és élesítés csak tulajdonos kifejezett jóváhagyásával.

## Mi készül el ebben a körben, melyik verzióban, mi nem lesz éles

- **Elkészül:**
  - (1) izzás-felkészítés a gép minden szerkezeti elemén (test és páncél, fúrófej, lánctalp, futómű-váz), a meglévő hőmérő adataiból, fokozatosan;
  - (2) szintszínek a fúrófejen, a páncélon és a lánctalpon, a játékban és a Műhely-rajzon ugyanazzal a táblával;
  - (3) fúrás közben minden kilógó rész behúzódik, és a behúzott körvonal a furatba fér;
  - (4) a forgás és a darálás mechanikus rajza: fej-bordák és fogak, daráló hengerek, csiga, törmelékút, kihordás.
- **Verzió:** VER 7.25.1, sw `drillup-v248`, egy új APK. Az APK #147 (7.25 / v247) változatlan marad, így a telefonon a kettő megkülönböztethető.
- **Nem lesz éles:** semmi, amíg tulajdonos a telefonos próba után kifejezetten jóvá nem hagyja. A main merge csak azután jön.
  - Az izzás a 3. kérdés döntésétől függően vagy élesen bekapcsol (javaslat), vagy csak kapcsolóval és teszt-horoggal érhető el.

## Megjegyzés a két blokkról

Két változat érkezett: a csatolt fájl (v7.25.1, `drillup-v248`) és egy beillesztett szöveg („a verzió marad v7.25, `drillup-v247`”). A fájl szerint csak az érvényes, és indokolja is a váltást: azonos verzióval a telefonos próbán nem különböztethető meg az #147-től, és a webes változat a régi gyorsítótárból szolgálhatna ki. Ez a terv ezért **v7.25.1 / `drillup-v248`**. Ha mégis maradjon a v7.25, az 1 sor csere a kiadáskor.

## 0. Kiinduló állapot (felmérés, az APK #147 kódja)

- **Hő:** a TEMP műszer a `calc().Tm`-et mutatja, amely a mélységi hőmérséklet (`TT` profil), lávában és vulkán közelében pedig `VOL.tm` (láva 1150 °C). A fej vágóélének hőmérséklete külön: `S.gm.ct` (`js/geomech.js`). Izzás ma csak a fejen van (`GMACH.gf` shader, ironbow-skála, `GLOW_LO_C` 150 … `GLOW_HI_C` 1100 °C).
- **Szint a játékban:** a Pixi-gép csak halvány, közel fehér szorzókat kap (`BODY_TINT`, `HEAD_TINT`; a lánc állandó `LINK_TINT`), a különbség árnyalatnyi. A C2D `js/lvskin.js` (LVS) 10 anyagot ismer (rozsdatemető … olvadt idegen acél), de a festett Pixi-testen nem fut.
- **Behúzás:** `TBM.cu`/`TBM.u` (0 = behúzva, 1 = kinyitva, simított, kb. 1,6/s) már vezérli a motoremelőt, a tetőajtókat, a lámpaárbócot és a pajzslemezeket; a lábakat és a vázat a `TBM.L`.
  - **Mélyben mért kilógás** (40 m, fúrás, képernyőkép):
    - A tetőn a gőzgép (lendkerék, hengerblokk, nyomásmérő, szelep – `js/steam.js` `mach`) a tető fölé ér, a teteje y ≈ −2,8 m. A furat sugara `BORE_R` 2,2 m, a tető −2,15.
    - Alul a lánctalp-felfüggesztés lemeze és csövei a test alól kilátszanak.
    - Vékony rudak állnak ki oldalt.
- **Forgás:** `core/physics/bitspin.js` (SPIN). ω = 2π·RPM/60, tehetetlenséggel (`BIT_SPIN_TAU_S`), így megálláskor már lassul. A kirajzolt fázis kocsikerék-hatás nélkül fut (`js/headfx.js`: spirálélek, fogak, elmosódás). Van zúzott sáv (`js/grind.js`) és szemcseáram (`js/drillfx.js`).
  - **Hiány:** a törmelékszállító csiga és a farok-garat (`TBM.screw`) Pixi módban nem rajzolódik (`!GMACH.on` feltétel), és nincs látható daráló szerkezet. A törmelék útja így nem követhető végig.
- **Ütközés:** a gépnek nincs geometriai fal-ütközése; a mozgás a járat-útvonalon fut (`NET`, `S.tn`). A „körvonal a járatba férjen” itt rajz-feltétel: a behúzott gép minden rajzolt része a furat-sugáron belül legyen.

## 1. Izzás-felkészítés

**Adat** – `data/glow.js` (`GLOWDATA`, új):
- `T_DRAPER_C:525` – a látható vörös izzás kezdete (Draper-pont);
- `T_WHITE_C:1300` – sárgásfehér izzás;
- `TAU_S:{f:2,h:25,l:12,r:12}` – hőtehetetlenség elemenként (fej gyors, test lassú);
- `GAMMA:1.5`, `AMT_MAX:.85`;
- `CALM_K:.5`, `SHIM_A:.06`, `SHIM_HZ:.7`;
- `MIN:.02` – ez alatt nincs szűrő, így nincs GPU-költség.

**Tiszta fizika** – `core/physics/glow.js` (`GLOWP`, új, DOM nélkül):
- Elem-hőmérséklet első rendű késleltetéssel, fix lépésben: `T_e ← T_e + (T_env − T_e)·dt/(τ_e + dt)`.
  - `T_env` = `calc().Tm` (a TEMP műszer értéke, benne a láva).
  - A fejnél `T_env,f = max(Tm, S.gm.ct)`.
- Izzás-erősség: `g = clamp((T_e − T_D)/(T_W − T_D), 0, 1)`, a rajzolt mennyiség `a = g^γ · AMT_MAX`; a szín az ironbow-skála felső fele g szerint (a meglévő `GMACH.IR`).
- Minden kimenet véges és korlátos: NaN → 20 °C, a felső korlát 6000 °C.

**Bekötés** – `js/glow.js` (`GLW`, új):
- Négy elem: `f` fej, `h` test/páncél, `l` lánctalp (lánc és kerekek), `r` futómű-váz.
- Az állapot előre lefoglalt `Float32Array(4)`-ben (T_e, a); a fő ciklusban nincs foglalás.
- A Pixi-test és a lánctalp-konténer a meglévő izzás-shader egy-egy előre létrehozott példányát kapja (boot-kor, mint a fej `GMACH.gf`). A szűrő csak `a > MIN` esetén kerül fel.
- A C2D futómű-váz (`TBM.truss`) `lighter` keveréssel kap izzó réteget, a betöltéskor előre kiszámolt 64 elemű színtáblából (nincs szöveg-összefűzés képkockánként).
- **Nyugodt kép:** erősség × `CALM_K`, és nincs lüktetés (shimmer). Egyébként a lüktetés ±6%, lassú, nem villog.
- **Tesztelhetőség:** `GLW.force(T)` diagnosztikai horog (nem mentődik), így az izzás bármely hőfokon kipróbálható. Diagnosztikai sor a meglévő diag-panelen.

## 2. Szintszínek (fúrófej, páncél, lánctalp)

**Adat** – `data/lvcol.js` (`LVCOL`, új). Egyetlen tábla, ebből olvas a játék (Pixi tint) és a Műhely-rajz (sík kitöltés). Anyag szerinti sor, az LVS-nevekkel összhangban:

| Szint | Fúrófej (S.u.f) és páncél (S.u.h) | Hatás |
|---|---|---|
| 1 | rozsdás, tompa barna (`#7a4a2e`) | foltos rozsda (C2D LVS), sötét |
| 2 | foltozott szürkésbarna (`#7d6a58`) | tompa |
| 3 | szegecselt sárgaréz (`#b08a3e`) | meleg fény |
| 4 | tiszta acél (`#9aa3ad`) | semleges |
| 5 | titán, kékesszürke (`#8fb0cf`) | hideg csillanás |
| 6 | volfrámkarbid, sötét grafit (`#4c525e`) | mélyebb kontraszt |
| 7 | gyémánt, jégkék (`#bfeef6`) | erős fény |
| 8 | nano szénszövet, mélyfekete-kék (`#2e3644`) | |
| 9 | irizáló ibolya (`#a57cff`) | lassú színjátszás |
| 10 | olvadt idegen acél (`#ff7a1a` erekkel) | **különleges anyaghatás:** vándorló izzó erek és fényvillanás |

- **Lánctalp** (5 szint): 1 rozsdás barna, 2 nyers acél, 3 edzett acél, 4 kék-titán, 5 „Tűzhegy-kovácsolt” (izzó ér + fényvillanás).
- **Pixi:** a tint szorzó, ezért a táblában a festett kép fölé számolt szorzó és egy külön `fill` szín áll. A test `BODY_TINT`-je, a fej `HEAD_TINT`-je és a lánc `LINK_TINT`-je ebből jön (a régi táblák tartaléknak maradnak).
- **A 10. (lánctalpnál az 5.) szint különleges hatása:** előre lefoglalt, időben vándorló fénysáv (egy sprite, a test maszkjával), és a fej meglévő shaderjének halvány, lüktető ér-izzása. Nyugodt képben álló kép.
- **Műhely-rajz:** az `f`, `h` és `l` zóna sík kitöltése a szintszín. Lásd az 1. kérdést.
- **Edge case:** ismeretlen vagy túl nagy szint → a legközelebbi érvényes; az ERA/tier-logika nem változik.

## 3. Minden kilógó rész behúzható

**Egy közös behúzás-érték:** `TBM.cu` (0…1, simított, már fokozatos). Minden elem ebből számol, a felszínen 1, fúrásnál, zuhanásnál, fordulásnál és mélyben 0.

| Elem | Ma | Terv |
|---|---|---|
| Hidraulikus lábak, rácsos váz | `TBM.L` szerint behúzódik | marad; a váz eltűnése `TRUSS_MIN` alatt fokozatos átlátszóság (ne ugorjon) |
| Sárvédő | a láb-kiemeléssel jön | behúzva a test alsó vonalába simul |
| Lánctalp és felfüggesztés lemeze | mélyben kilóg alul | a lánctalp-egység `cu` szerint a test alá húzódik (y eltolás a `CLIP_*` vágással), a lemez a test vonalán belül |
| Gőzgép a tetőn (lendkerék, henger, nyomásmérő, szelep) | mindig kint, teteje −2,8 m | süllyesztett tetőnyílásba ereszkedik (`translate (1−cu)·0,7 m`, vágás a tető síkjánál) |
| Kémények, kazáncsonkok | a motoremelővel behúzódnak | ellenőrizve; a gőzfelhő mélyben a farok felé fordul |
| Lámpaárbóc | `cu` szerint behúzódik | marad |
| Tetőajtók, pajzslemezek | `cu` szerint | marad |
| Vékony oldalsó rudak, antenna | egy része kint marad | azonosítás a mérő teszttel, majd `cu` szerint behúzva vagy a test vonalába hajtva |
| Fékkarok (zuhanás) és oldalsó támasztó hidraulika (fúrás) | a falnak feszülnek | ezek a falhoz érő szerkezetek; a furat-sugárig nyúlhatnak, azon túl nem (lásd 3. kérdés) |

**Körvonal:** `data/gfxmach.js` új `ENV` adat. A behúzott burkoló a gép tengelyéhez képest `|y| ≤ BORE_R − 0,05`, x a faroktól a fejcsúcsig.
- **Mérő teszt:** rögzítő rajzfelülettel a gép összes C2D rétege (`TBM`, `STM.mach`, lábak, lánctalp) `cu = 0`-nál, plusz a Pixi-sprite-ok határai. Ezen belül kell maradnia minden pontnak.
- A járat-útvonal szerinti mozgás (`NET`, fordulás, `S.tn`) nem változik; ez rajz-feltétel, nem új fizika.

## 4. Forgás és darálás mechanikus rajza

**Lánc:** fej-ω → daráló hengerek → csiga → kihordás, egy fogaskerék-áttétellel összekötve. Így minden mozgó rész ugyanattól a fordulatszámtól függ, és megálláskor együtt lassul (a SPIN tehetetlensége).

**Adat** – `data/grindmech.js` (`GRMDATA`, új):
- `RATIO_CR:.6` – daráló henger / fej áttétel;
- `RATIO_AUG:.35` – csiga / fej;
- `PITCH_M:.45` – csigamenet emelkedése;
- `N_CHIP:24` – előre lefoglalt törmelék-darabok;
- `CR_X`, `CR_R`, `CH_Y0`, `CH_Y1`, `HOP_X` – geometria a gép rendszerében (m);
- `CALM_K:.5`.

**Tiszta kinematika** – `core/physics/grindmech.js` (`GRMP`, új):
- Csiga-fázis: `φ_a += ω_fej·RATIO_AUG·dt`.
- Törmelék előrehaladása a csigában: `s += (φ_a lépése / 2π)·PITCH_M`. Ez csigán mért, mechanikailag kötött mozgás, nem szabad részecske.
- Daráló: `φ_c += ω_fej·RATIO_CR·dt`, a két henger ellentétes irányban.
- Új darab a daráló résnél keletkezik, a behatolási sebességgel és a homlokfelülettel arányos ütemben: `Ṅ ∝ ROP·A_face` (a `ROP.rate` eredményéből, `WOB.last`).
- A kihordásnál a darab a farok-garatból kiesik, a gép rendszerében gravitációval.
- Állapot: `Float32Array(N_CHIP·4)`; nincs foglalás, minden kimenet véges.

**Rajz** – `js/grindmech.js` (`GRM`, új; C2D réteg a festett Pixi-test fölött, a `TBM.screw` helyett, Pixi módban is):
1. **Fej:** a meglévő spirálélek és keményfém fogak a SPIN fázisával forognak (headfx). Ez ellenőrizve marad, a fogak száma és a fázis a fordulatszámhoz kötött.
2. **Daráló:** a pajzs mögötti betekintő nyílásban két fogas henger (`TBM.cog` mintára, fogszám 10/8) ellentétesen forog. A zúzott darabok a résükből indulnak.
3. **Csiga:** a test alsó csatornájában látható menetek a `φ_a` szerint haladnak hátra; a darabok a menetek között mennek.
4. **Kihordás:** a farok-garatból a darabok kihullanak, a réteg színével.
- **Megállás:** ω a SPIN tehetetlenségével csökken, ezért minden mechanikus rész együtt lassul, nem áll meg hirtelen. Új darab nem keletkezik, a meglévők a csigával kiürülnek.
- **Nyugodt kép:** a darabszám × `CALM_K`, nincs elmosódó nyomvonal, és a kirajzolt fázislépés korlátja kisebb (a headfx `DMAX` mintájára).
- **Gov (gyenge teljesítmény):** kevesebb darab, egyszerűbb henger.

## 5. Érintett fájlok

- **Új:**
  - `data/glow.js`, `core/physics/glow.js`, `js/glow.js`
  - `data/lvcol.js`
  - `data/grindmech.js`, `core/physics/grindmech.js`, `js/grindmech.js`
  - `tests/v7251.js`
- **Módosul:**
  - `js/gfxmach.js` (tint, izzás-szűrők, lánctalp-behúzás)
  - `data/gfxmach.js` (`ENV`, behúzási adatok)
  - `js/tbm.js` (váz-átlátszóság, izzó réteg, a `screw` helyett a GRM)
  - `js/steam.js` (tetőgép behúzása)
  - `index.html` (`trackDraw` behúzás, szkriptlista, VER 7.25.1)
  - `js/bpdraw.js`, `data/workshop.js` (szintszín a rajzon)
  - `js/calm.js` (ha új lüktető `@keyframes` kerül be: PULSE lista)
  - `js/i18n_en*.js` (új látható szöveg, pl. „Anyag: titán” sor a Műhely-panelen)
  - `sw.js` (`A` lista, V = `drillup-v248`)
  - `README.md`, `docs/HANDOFF_PIXI_V7.md`, `tests/run.js`

## 6. Szélső esetek és teljesítmény

- **Hő:** `Tm` NaN vagy negatív → 20 °C; 6000 °C felett korlát. Hirtelen hőugrásnál (lávába érés) a késleltetés miatt nincs kapcsolásszerű villanás.
- **0 RPM:** a fázisok állnak, nincs új darab. Maximális RPM esetén a kirajzolt lépés korlátos (kocsikerék-hatás nélkül).
- **Szint 0, 10 és ismeretlen:** clamp a táblán belülre.
- **Behúzás félúton** (gyors váltás felszín és fúrás között): minden elem a `cu`-ból számol, így nincs ugrás.
- **Teljesítmény:**
  - Az izzás-szűrő csak akkor kerül fel, ha valóban izzik, így normál játékban 0 többlet.
  - A daráló és a csiga legfeljebb 24 darab és néhány út, előre lefoglalva.
  - A 120 fps-es zuhanás nem romolhat: zuhanás közben a daráló áll, és nincs izzás-szűrő, ha nincs hő.

## 7. Tesztek (`tests/v7251.js`)

- **GLOWP:**
  - 525 °C alatt 0, 1300 °C felett a maximum;
  - a késleltetés fokozatos (egy lépés után sem ugrik);
  - NaN, negatív és 0 dt esetén véges;
  - Nyugodt kép felezi az erősséget, és nincs lüktetés;
  - noGC.
- **LVCOL:** 10 + 10 + 5 szín. A szomszédos szintek színtávolsága egy küszöb felett van (érezhető, nem árnyalatnyi). A játék és a Műhely ugyanabból a táblából olvas.
- **Behúzás:** `cu = 0`-nál a rögzítő rajzfelületen minden pont `|y| ≤ BORE_R`. `cu = 1`-nél a tetőgép, a lábak és az árboc a helyén vannak. `cu` = 0,5 között folytonos.
- **GRMP:**
  - a csiga-előrehaladás = fázislépés/2π × emelkedés;
  - az áttételek aránya;
  - 0 RPM-nél nincs új darab;
  - megálláskor fokozatos lassulás;
  - noGC.
- **Bekötés:** szkriptsor, sw-lista, VER 7.25.1, `drillup-v248`.
- **Ellenőrzés:** `node check.js`, `npm test`, `node tests/par.js 2`.

## 8. Kérdések a kapuőrnek és tulajdonosnak

1. **Műhely-rajz színe:** eddig modulszín (fej narancs, test kék, lánctalp zöld).
   - **Javaslat:** a sík kitöltés a szintszín legyen (ugyanaz, mint a játékban); a kijelölés izzása, a csapok és a kártyák maradnak modulszínűek.
   - **Alternatíva:** marad a modulszín kitöltés, és a szintszín csak egy keskeny sávban látszik.
2. **Szintszín a testen:** a festett test teljes színe a páncélszinttel változik (1-en rozsdás barna, 7-en jégkék stb.). Ez erős változás a mai acél testhez képest. **Javaslat:** így legyen, mert ezt kérted („érezhető, ne árnyalatnyi”).
3. **Izzás élesben:** **javaslat:** ebben a körben éles, 525 °C felett (lávában és nagy mélységben látszik). Alternatíva: csak kapcsoló és teszt-horog.
4. **Falhoz feszülő szerkezetek:** a fékkarok (zuhanás) és az oldalsó támasztó hidraulika (fúrás) feladata a falnak feszülés. **Javaslat:** maradnak, de a furat-sugáron túl nem nyúlhatnak.
5. **Verzió:** v7.25.1 / `drillup-v248` (a csatolt fájl szerint) – megerősítés.

## 9. Telefonos próba (tulajdonos)

1. A verziószám 7.25.1 (Menü / Beállítások alja).
2. Műhely-rajz és kártyák az APK #147 pontjai szerint.
3. Szintszínek a fúrófejen, a páncélon és a lánctalpon, a Műhelyben és a játékban ugyanazok. Egy fejlesztés után a szín érezhetően változik.
4. Fúrás, zuhanás és fordulás közben minden kilógó rész behúzódik, semmi nem lóg ki a furatból. A felszínen minden kinyílik, fokozatosan.
5. A forgás és a darálás látható: fej-fogak, daráló hengerek, csiga, kihulló törmelék. Megálláskor együtt lassulnak.
6. Izzás lávában vagy nagy mélységben (ha éles); Nyugodt képben tompább és nem lüktet.
7. Zuhanás és fúrás közben nincs akadás (120 fps zuhanás).
