# v7.27 – Csuklós gép hibrid dörzspajzzsal (terv, jóváhagyásra)

A tulajdonos 2026-12-22-én a mozgó prototípusok közül a csuklós gépet választotta. A túlvágó kés helyett karon ülő hibrid dörzspajzs kerül rá. Ez a terv a CLAUDE.md 5. pontjának első lépése, kód még nincs. A v7.26 lemezkart (oldalsó láncfűrész) ez váltja ki. A közös javítások (v7.26.2: régi akna a kanyar útjában, nincs pörgés) már bent vannak.

## 1. A mechanizmus
- **Test:** két merev rész egy függőleges tengelyű csuklóval.
  - Elöl `LF_M` = 7,0 m: fúrófej és fülke.
  - Hátul `LR_M` = 7,5 m: kazán, kémény, a lánctalp nagyobbik része.
  - A teljes hossz változatlan: 14,5 m.
- **Kormányzás:** két kormányhenger hajlítja a csuklót. Kanyarban az orr, a csukló és a farok is a tervezett íven van, mindkét rész húrként áll.
- **Belső dörzspajzs:** szemcsés kopólap (`SH_L_M` = 3,4 m hosszú) kettős karon, a belső oldalon, `SH_POS_M` = 2,3 m-rel a fúrófej mögött.
  - Kanyarban a henger legfeljebb `SH_OUT_M` = 0,45 m-re nyomja ki a test síkjából. Menet közben lehordja a kőzetet, és ezzel helyet csinál mindkét rész belógásának.
- **Külső támasztópajzs:** ugyanilyen kar, sima kopólappal. Kanyarban a külső falnak támaszkodik.
  - Zuhanáskor mindkét pajzs a fék szerve. A fékfizika a `NET`-ben (`js/tunnels.js`) marad, ahogy a lemezkarnál.
- **Egyenes fúrásnál** a pajzsok behúzódnak, a csukló egyenes.

## 2. Geometria (SI, R9-es kanyar, a prototípusban mérve)
- Egy `c` hosszú húr belógása R sugarú íven: `f(c) = R − sqrt(R² − c²/4)`.
  - Elöl: `f(7)` = 0,71 m; a középvonaltól a belső él 6,14 m-re van az ív középpontjától, a belső fal 6,80 m-re. Így 0,66 m-t kell lehordani.
  - Hátul: `f(7,5)` = 0,82 m, lehordandó 0,77 m.
- Külső sarok: `sqrt((sqrt(R² − c²/4) + HALF_W)² + (c/2)²)` = 11,0 m < `R + HW` = 11,2 m. Elfér, a külső oldalon nem kell vágni.
- Csuklószög (a két rész közötti szög) R9-en: `(θf + θr)/2`, ahol `θ = 2·asin(c/2R)`. Ez 45,8° és 49,2° átlaga, ≈ 47,5°. Korlát: `JOINT_MAX_RAD` = 50°.
- A prototípus szerint a pajzs 2,3 m-rel a fej mögött, 0,45 m kitolással ütközésmentes.
  - A fizikai modul ezt nem rögzíti, hanem lépésenként kiszámolja.
  - A szükséges kitolás `e = clamp(max belógás a szabad tér mögött − HALF_W síkja + ráhagyás, 0, SH_OUT_M)`.

## 3. Fizika (csak `core/physics/`, DOM és `S.` nélkül)
- `ART.pose(P, Lc, n, s, out)`: két egymás utáni húr a pályán (a meglévő `PDLG.pose` kétszer).
  - Az orr ívhosszon `s`-nél van, a csukló `LF_M`-re mögötte, a farok `LR_M`-re a csukló mögött.
  - Kimenet: az orr, a csukló és a farok helye, a két rész iránya és a csuklószög. Előre lefoglalt `Float64Array`-be ír.
- `ART.bodyOK(...)`: a két téglalap (nem egy) elfér-e a szabad térben (régi járat + kimart cellák). A meglévő `LKP.clear` logikája két dobozra.
- **Dörzsölés.** Fajlagos dörzsölési energia `E_g = K_G · UCS` (J/m³, `UCS` Pa-ban a réteg nyomószilárdságából).
  - Térfogatáram `Q = v · h · w`: `h` a pajzs alatti lehordási mélység, `w` a sáv magassága (`SH_W_M`).
  - A pajzs teljesítménye `P_g = G_FRAC · P_motor`.
  - A kanyar sebességkorlátja `v_max = P_g / (E_g · h · w)`. Ha a szükséges `h` 0 (már szabad), nincs korlát.
  - Ez a „kanyarban lelassul és darál” kemény kőzetben: puhában alig lassul, gránitban erősen.
- **Kimart cellák:** a pajzs lapja és a test síkja közötti sáv lépésenként a meglévő `CUTP` rácsba kerül, a mentés formátuma változatlan.
- **Kilépés:** a farok kiérése után `JOINT_RATE_RAD_S` szögsebességgel egyenesedik a csukló, és a pajzsok behúzódnak.
- **Megszakítás:**
  - Más irány választásakor az új ív a tényleges irányból indul (v7.26.2).
  - Tolatáskor visszafelé a pályán.
  - Pályaelhagyáskor (`OFF_M`), zuhanáskor és barlangban a csukló egyenletesen egyenesedik, nem ugrik.
- Minden osztás védett (`PHX.div`), a kimenetek korlátozottak. NaN és végtelen nem juthat ki.

## 4. Érintett fájlok
| Fájl | Változás |
|---|---|
| `data/joint.js` **(új)** | `ARTDATA`: `LF_M`, `LR_M`, `JOINT_MAX_RAD`, `JOINT_RATE_RAD_S`, `SH_L_M`, `SH_W_M`, `SH_POS_M`, `SH_OUT_M`, `SH_T_M`, `K_G`, `G_FRAC`, `R_MIN_M`, rajzméretek. Befagyasztva. |
| `core/physics/joint.js` **(új)** | `ART.pose`, `ART.bodyOK`, `ART.shield` (szükséges kitolás), `ART.grind` (sebességkorlát), `ART.tick` (fázisok). Tiszta fizika, Node-ban tesztelhető. |
| `js/blade.js` | Az `LK` névtér megmarad (mentés, Műhely, napló, tesztek kompatibilitása), a láncfűrész-lemez helyére a csukló és a pajzs kerül. A `pose()` a két rész helyzetét és a csuklószöget is adja. |
| `core/physics/blade.js`, `core/terrain/cutprof.js` | A kimart cellák (`CUTP`) maradnak; a lemez-fázisgép (nyit–mar–kifut) helyére az `ART.tick` lép. |
| `index.html` | `lw(a, b)`: a hátsó rész pontjai (`a < −LF`) a csukló körül elfordulnak, így minden rátét (szegecs, lámpa, kémény, por) egyszerre csuklik. Verzió: `VER`. Szkriptlista: az új fájlok. |
| `js/gfxmach.js`, `data/gfxmach.js` | A Pixi géptest két tárolóra válik. Az elülső rész a fejjel és a test elejével (a meglévő kép keretezett része), a hátsó rész a kazánnal, és a csuklónál forog. A lánctalp-egységek a középpontjuk szerint tartoznak valamelyik részhez. A csukló, a kormányhengerek és a két pajzs karral rajzolódik. Képkockánként nincs allokáció. |
| `js/tunnels.js` | A fék: a pajzsok érintkezése a lemezek helyett (a fékfizika változatlan). |
| `js/arc.js` | `R_MIN_M` alatti ív (a mostani 4,5 m-es, állóhelyből indított szűk ív): lásd döntés A. |
| `audio` (a meglévő hangmodulban) | Dörzsölés hangja: sávszűrt zaj, a hangerő a dörzsölési teljesítménnyel. Rezgés rövid impulzusokkal, csak dörzsölés közben, a „kevesebb mozgás” beállítást követve. |
| `js/i18n_en.js` / `js/i18n_en2.js` | Új szövegek angolul (Műhely-kártya, üzenetek, napló). |
| `sw.js` | Az új fájlok az `A` listában, és új `V`. |
| `tests/v727.js` **(új)**, `tests/run.js` | Új tesztcsoport. A Z140–Z142 lemez-tesztek a csuklós változatra cserélődnek. |

## 5. Határesetek
- **0 sebesség, 0 fordulat:** nincs dörzsölés, nincs osztás nullával; a kanyar áll, amíg a gép áll.
- **UCS:** 0 esetén nincs korlát; végtelen vagy NaN esetén a korlátozott legkisebb sebesség (`V_MIN`), nem áll meg örökre. 3 s beragadás után a mostani szabály szerint megszakad.
- **Maximális mélység (6 371 km):** véges kimenet, a réteg-adat korlátos.
- **Mentés kanyar közben:** az `S.apl` (ív terve) és az `S.lk` (kimart cellák) visszaállnak. Régi (v7.26) mentés betöltésekor a félbemaradt lemezforduló csuklós fordulóként folytatódik vagy elvetődik, és a gép egyenesen áll be. Visszafelé kompatibilis.
- **Offline felzárkózás:** a nagy lépés legfeljebb egy fordulási lépés, mint eddig.
- **Barlang:** nincs fal, nincs dörzsölés; a régi ív fut, és a csukló a pályát követi.
- **Visszafordulás (teljes U, két negyedív):** a két negyedív között a csukló nem egyenesedik ki.

## 6. Teljesítmény
- Pózszámítás: két húr-keresés képkockánként (ugyanaz a bináris keresés, mint most).
- Kimart cellák: legfeljebb a pajzs területe / cellaterület ≈ 170 cella lépésenként, csak az új sávon.
- Rajz: egy további Pixi-tároló transzformációja. A rátétek a meglévő `lw` gyűrűpufferét használják.
- Nincs új allokáció a fő ciklusban.

## 7. Lépések (mindegyik végén megállás és jóváhagyás)
1. **v7.27-1:** `data/joint.js`, `core/physics/joint.js` és tesztek.
   - Póz folytonosság, csuklószög R9-en ≈ 47,5°, belógás 0,66 / 0,77 m, szükséges kitolás ≤ `SH_OUT_M`.
   - Dörzsölési sebesség normál, 0 és szélsőséges kőzetben, NaN-mentesség.
2. **v7.27-2:** bekötés: forduló, kimart cellák, fék, mentés, Műhely, napló. Mind a 8 irány végigér, nincs zuhanás és nincs megszakítás.
3. **v7.27-3:** rajz (Pixi kettébontás, csukló, pajzsok, szikra), hang, rezgés, HU/EN szövegek. Képernyőképek.
4. **v7.27-4:** audit, `node check.js`, teljes tesztcsomag párhuzamosan és sorban, APK telefonos próbára.

## 8. Döntések (a tulajdonos válasza kell)
- **A) A szűk, állóhelyből indított 4,5 m-es ív.** Két 7 m-es rész ekkora íven ~107°-ot csuklana, ami nem fér bele. Javaslat: minden rácsos kanyar R9, állóhelyből rövid nekifutással. Másik lehetőség: ott a régi helybenfordulás marad.
- **B) A pajzs kopása.** Javaslat: kopik (mint a fúrófej). Műhelyben cserélhető, keményebb kőzetben gyorsabban fogy.
- **C) A Műhely-kártya.** A lemezkar megvásárolt állapota átöröklődik a dörzspajzsra, nem kell újra megvenni.

---

## 2. lépés – bekötés (v7.27), a terv véglegesített eltérései

- **B döntés visszavonva (tulajdonos, 2026-12-22):** a dörzspajzs **nem kopik**, és **nincs Műhely-csere**. A kopásfüggvény és a `WEAR_*` adatok törölve; `ARTDATA.SH_NOWEAR = 1`.
- **A döntés:** minden rácsos forduló R9 — `GRIDDATA.R_TIGHT_M = 9`, állóhelyből is (4,5 m-en a csuklószög ~107° lenne).
- **C döntés:** a megvett lemezkar-szint (`S.pdl`) a dörzspajzsé; a szintek nevei „… dörzspajzs” / „… friction shield”.
- **Pajzs:** 5,8 m hosszú, középpontja 3,6 m-re az orr mögött (a csuklóig ér), legfeljebb 0,6 m-rel a test éle túl; `SH_MARGIN_M = 0,25`.
- **Csuklószög:** `JOINT_MAX_RAD = 0,96` (55°), mert a lépcsős pálya ~52°-ot kér.
- **Dörzsölési kapu:** az íven a gép addig vár, amíg a pajzs el nem éri az `ART.need(R)` kitolást.
- **Eredmény R9-en:** mindkét forduló megszakítás nélkül végigér, a lehordott mélység ~1 m (a merev lemezkarnál 3,7 m volt).
- **Rajz:**
  - Játék: kétrészes Pixi-test és lw-rátétek (`JCOMP`), harmonika, kormányhengerek.
  - Műhely: a hátsó rész −4°-kal elfordítva, harmonika, csapszeg és pajzs (`js/bpdraw.js` `BPD.art`).
  - Főoldal: a `medve_hero.jpg` hátsó része a csuklónál elhajlítva.
  - 3D-s fordulás: a modell a csuklónál kettévágva, a hátsó rész legfeljebb 26°-ot késik (`T3_BEND_RAD`).
- **Hang és rezgés:** a meglévő sivítás megmarad; dörzsöléskor rövid rezgés (`FEEL.hap`, 12–30 ms), a „kevesebb mozgás” beállításnál nincs.
