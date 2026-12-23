# TERV – v7.24 kör (csak terv, kód nélkül)

Állapot: A–E jóváhagyva és elkészült az ágon (A2 változat). F (Műhely): tulajdonos jóváhagyta a v7.24-be; a rajz a mintakép szerint elkészült (keret, címtábla, színes izzó körvonal, csapok, kopás/sérülés); a 3×2-es modulsor és a régi stílusú panel a mintakép szerint még hátravan. A 6. szakasz (Föld középpontja) csak rögzített terv, ebben a körben nincs kód.

## Mi készül ebben a körben, és mi nem lesz éles

**Ebben a körben, a v7.24-ben készül** (`claude/youthful-edison-bod1f3` ág, egy APK, egy telefonos próba):

- A. a pálya oldalhatárának jelzése és a megállító mechanika;
- B. a „kocka a fúrófej előtt” hiba javítása;
- C. az oldalmaró lapát, ingyenes alapszinttel;
- D. a fékbetétek izzása és szikrái;
- E. a vízjel, az A licenc, a README jelvény és a `THIRD_PARTY.md`.

**Nem lesz éles,** amíg nincs sikeres telefonos próba és tulajdonos kifejezett merge-jóváhagyása. Addig csak az ágon és az APK-ban van.

**Nem része a v7.24-nek** (külön körök, külön jóváhagyással):

- a „Zuhanás 120” további lépései (az 1a mérőbuild v7.23.2 az ágon van, a mérés tulajdonosnál fut);
- a sekély föld alatti lassulás mérőköre;
- a „Régi járatok benövése” naplózása.

A v7.24 a v7.23.2-re épül, így az 1a diagnosztikai szakaszok is benne lesznek. Ezek csak a Diagnosztika ablakból indulnak, a játékot nem érintik.

---

## A. Oldalhatár: jelzés és megállító mechanika

### A mostani állapot (kód)

- `js/volcano.js`: `EDGE=1150`. A `frame()` csak a felszínen (`S.depth<3`) korlátoz: a gépet x ±1150-re teszi vissza, megállítja, és üzenetet ad („A pálya széle – tovább nem lehet menni a felszínen”).
- A határt semmi nem jelzi. Föld alatt nincs határ: a napló szerint a gép x 6960 m-ig ment, 22 m mélyen.
- A visszarántás képkocka végén, utólag történik. Ezért a gép a határon túlra lép, majd visszaugrik.

### Döntés tulajdonosnak

**A1 (javasolt):** a határ mindenhol érvényes, a felszínen és föld alatt is.

- A „x 6960 m föld alatt” példa erre utal.
- A sekély föld alatti lassulást is a határon túl mértük.

**A2:** a határ csak a felszínen érvényes, mint most; föld alatt csak jelzés van.

A terv A1-re készül. A2-nél az A.3 föld alatti része kimarad.

**Döntés (2026-12-21, kapuőri jóváhagyással): A2.** A határ csak a felszínen él (x ±1150 m): 150 m-től borostyán, 50 m-től vörös jelzés, határoszlop és sorompó, Nyugodt képben villogás nélkül; a gép pontosan a vonalon áll meg, kár és büntetés nélkül, befelé azonnal indul. Föld alatt nincs határ és nincs megállás; a HAZA a határon túlról is működik. Az ok a 6. szakaszban.

### A.1 Jelzés (felszínen és föld alatt ugyanúgy)

- **Távolság:** d = 1150 − |x|. A küszöbök a `data/edge.js`-be kerülnek, nincs mágikus szám.

  | Fokozat | Távolság | Jelzés |
  |---|---|---|
  | 0 | d > 150 m | nincs jelzés |
  | 1 | 150 m ≥ d > 50 m | borostyán: „Pálya széle: 120 m” / “Map edge: 120 m” |
  | 2 | d ≤ 50 m | vörös kijelző |
  | 3 | d = 0, határon | vörös: „A pálya széle – fordulj vissza” / “Map edge – turn back” |

- **Kijelző:** kis HUD-címke a mélységkijelző mellett.
  - A szöveg csak fokozat- vagy 10 m-es lépésváltáskor frissül, előre összerakott szövegekből. Képkockánként nincs szövegösszefűzés.
- **A világban is látszik:**
  - a felszínen egy határoszlop és egy vörös-fehér sorompó x ±1150-nél;
  - föld alatt egy halvány vörös függőleges sáv a határvonalon.
  - Csak akkor rajzolódik, ha a vonal a képen van: egy kitöltés, illetve egy előre sütött kép.
- **Nyugodt kép:** nincs villogás és pulzálás, a színek állók. Ha mégis kerül bele `@keyframes`, a neve bekerül a `CALM` `PULSE` listába.
- **Költség:** képkockánként egy összehasonlítás és legfeljebb egy kitöltés. Nincs allokáció.

### A.2 Pontos megállás és visszafordulás

- A mozgáslépésben (`index.html`, a `step()` lépéshossza, az `ARC.cap` mellett) a vízszintes lépés legfeljebb a határig tart: `dist ≤ EDGE − |x|`, ha a gép kifelé halad. A határon a gép megáll (`idle`): pontosan a vonalon, ugrás nélkül.
- Nincs sérülés, büntetés vagy üzemanyag-veszteség, mert a lépés egyszerűen rövidebb.
- **Visszafordulás:** a határon minden befelé irányuló parancs működik (vízszintesen befelé, HAZA). Függőlegesen (U/D) a határvonalon is lehet mozogni.
- A `volcano.js` mostani visszarántása biztonsági hálóként marad. A rendes úton már nem fut le.

### A.3 Mentés és gép a határon túl (például x 6960 m, föld alatt)

- Nincs áthelyezés vagy teleport, és a mentés formátuma nem változik.
- A határon túl:
  - csak befelé lehet mozogni, vízszintesen;
  - HAZA működik, a v7.23.1 útján: a gép a nyomán visszajön, a szélen belül a csörlő veszi át;
  - a kifelé mozgás és a függőleges mozgás tiltott, üzenettel: „A pálya szélén túl vagy – menj befelé, vagy nyomd meg a HAZA-t” / “You are beyond the map edge – head inwards or press HOME”.
- A határon túli régi járatok megmaradnak és látszanak (csak megjelenítés).

### A.4 Hatás a többi mechanikára

- **Fordulás (ARC/GRID):** ha az ív a határon túlra érne, az ív nem indul, és a határ-üzenet jelenik meg. A rácsos célpont a határra korlátozódik.
- **Akna és zuhanás:** függőleges mozgás, x nem változik, ezért nem érinti.
- **HAZA:** marad a v7.23 (felszíni út kiegyenesítése) és a v7.23.1 (föld alól a nyomon vissza) logika. A határ HAZA közben sem állíthatja meg a befelé haladást.
- **Felszínre tolás (SFP), joystick, automata:** mind a `step()`-en megy át, ezért egy helyen korlátozható.

### A.5 Fájlok és tesztek

**Fájlok:**

- `data/edge.js` (új; bekerül az `index.html` és az `sw.js` listába);
- `js/edge.js` (új, < 150 sor: fokozat, HUD-címke, világjelzés);
- `index.html` (lépés-korlát, HUD-hely);
- `js/volcano.js` (az `EDGE` innen jön);
- `js/arc.js` / `js/gridnav.js` (ív- és célpont-ellenőrzés);
- `js/i18n_en*.js`.

**Tesztek (`tests/v724.js`):**

- megállás pontosan x ±1150-nél, felszínen és föld alatt, nagy sebességnél is (nincs túllépés);
- befelé indulás a határról;
- x 6960 m / 22 m mentés: csak befelé és HAZA mozog, a HAZA hazaér;
- kifelé ív nem indul;
- zuhanás és akna változatlan;
- fokozatváltások és HU/EN szövegek;
- Nyugodt képnél nincs animáció;
- zero-GC a képkocka-függvényekben.

**Telefonos mérés:** a fps nem eshet a határ közelében (a (c) mérés a határnál).

---

## B. Kocka a fúrófej előtt nagy sebességű fúrásnál

### Az ok a kódban

- `index.html` 603. sor: a gép **megjelenített** helye exponenciálisan simított:

  ```js
  rx += (S.x - rx) * (1 - exp(-18·dt))
  ```

  A kamera és a gép rajza `rx`-hez, `ry`-hoz igazodik.
- A járatrajz viszont a **szimulációs** helyre kerül:
  - a `tunLoop` (`index.html` 573–579. sor) a szakaszok végpontjait képernyőre vetíti (`t[2]·K + ox`), ahol a nyitott szakasz vége `(S.x, S.depth)`;
  - a sütött darabok (`js/wchunk.js`) ugyanezt a `tunLoop`-ot használják;
  - a Pixi falsáv (`GW.walls`) és az akna-szakasz (`HSHAFT.seg`) is ugyanígy rajzol.
- **Állandó v sebességnél a lemaradás v/18 m.** 2 m/s-nál ez 0,1 m, nem látszik. 200 m/s-nál (sandbox) kb. 11 m: a kiürült „kocka” ennyivel a fúrófej előtt van.

### Javítás (csak megjelenítés)

- **Képkockánként egy vágás:** az eltérés L = |(S.x, S.depth) − (rx, ry)|. A járat sokszögvonalát a végéről L hosszon visszavágjuk. Szakaszokon át is működik, így az ív apró lépcsőinél is helyes.
  - Az eredmény: az utolsó látható szakasz indexe és a végpontja, előre lefoglalt `Float64Array`-ben.
  - A homlokfal (`capD`) a vágott végre kerül, vagyis közvetlenül a fúrófej elé.
- Minden járatrajzoló ezt a végpontot használja: `tunLoop` (élő rajz és sütés), `WCH.track/snap` (a darab-érvénytelenítés a látható vég mozgását követi), `GW.walls`, `HSHAFT.seg`.
- **Megálláskor** a megjelenített hely kb. 0,2 s alatt utoléri a valódit, és a járat addig nyílik meg, ameddig a fej ténylegesen eljutott. Ugrás nincs.
- **60 m-nél nagyobb eltérésnél** (teleport, HAZA vége) a meglévő szabály szerint `rx = S.x`, vágás nincs.

### Ami nem változik

- A szimuláció: `S.tn`, az ütközés (`NET`), az ásvány- és zsebgyűjtés (`ORB.drill`, `VEINB`), a mentés és a fordulás.
- A vágás csak a rajzra hat.

### Tesztek (`tests/v724.js`)

- 200 m/s-os fúrás lefelé és oldalra: a rajzolt járatvég sehol sem jár a megjelenített fúrófej előtt (tűrés 0,05 m). Lassú fúrásnál a rajz azonos a mostanival.
- `S.tn` és a gyűjtött ásvány képkockánként azonos a javítással és nélküle.
- Nagy sebességű ív: egyik látható szakasz sem jár a fej előtt.
- Megállás után a látható vég eléri a valódit.
- Zero-GC.

### Telefonos ellenőrzés tulajdonosnak

1. Sandbox, legnagyobb sebesség: fúrj lefelé és oldalra. A lyuk csak a fej mögött nyílhat; a fej előtt mindig tömör kőzet legyen.
2. Állj meg hirtelen: a járat ne ugorjon előre.
3. Ívelj nagy sebességgel.
4. Ismételd meg Dioráma és sima témában, nagyítva is.

---

## C. Oldalmaró lapát (tulajdonos 2026-12-20-i döntése szerint)

- **Működés:**
  - húr-tartás: az orr és a far a pályán;
  - a maró az ív belső oldalán, a hidraulikus tolás a külsőn;
  - 0,6 s-mal az ív előtt nyit, és akkor zár, amikor a far kiért.
- **Mentés:** a kimart sáv további szakaszokként kerül az `S.tn`-be, új mentésformátum nélkül.
- **Szintek:**
  - a 0. szint mindenkinek ingyenes;
  - az 1–5. szint: 120 / 300 / 500 / 900 / 2000 MPa, ára 1,5e5 / 5e5 / 1e7 / 2,5e8 / 8e9.
- **Felépítés:** a fizika a `core/physics/`-be kerül, tesztekkel (normál eset, 0-ás bemenet, legnagyobb terhelés). A rajz eseményalapon, HU/EN szövegekkel.
- **Kapcsolódás a B ponthoz:** a kimart sáv ugyanazt a látható-vég vágást kapja, mint a B-ben leírt javítás.

## D. Fékbetét-izzás és szikrák

- **Szikrák:** minden betét érintkezési pontjából, a súrlódási teljesítménnyel arányosan.
- **Szín:** színátmenet izzással, kihűlő parázzsal.
- **Nyugodt kép:** nincs villódzás, a szikrák 30%-a.
- **Rajz:** előre lefoglalt részecskekészlet, `Float32Array`. A bekötés a `js/brakearms.js` mellé kerül.

## E. Vízjel és licenc

- **Vízjel:** halvány, kis sor a főmenüben a verziószám alatt és a Beállítások alján. HU „Fejlesztő: MedveApp Studio™ · © 2026”, EN „Developer: MedveApp Studio™ · © 2026”.
- **`LICENSE`:** A változat, „Copyright (c) 2026 MedveApp Studio™. Minden jog fenntartva / All rights reserved”.
  - Szabad: játszani és a forrást megnézni.
  - Írásos engedély kell: a másoláshoz, a módosított változat terjesztéséhez, a kereskedelmi használathoz és a vízjel eltávolításához.
  - A 7.23 előtti kiadások MIT alatt maradnak.
- **`README`:** „All rights reserved” jelvény és a „© 2026 MedveApp Studio™. All rights reserved. See LICENSE.” sor.
- **`THIRD_PARTY.md`:** a PixiJS MIT licence.

---

## Sorrend, ellenőrzés, kiadás

**Sorrend:**

1. B (kis kockázat, régi hiba);
2. A;
3. E;
4. D;
5. C (a legnagyobb, külön fizika).

Mindegyik után `node check.js` és `node tests/par.js 2`.

**Kiadás:**

- Egy APK (#144 várható), VER 7.24, sw `drillup-v246`.
- README és HANDOFF bejegyzés.
- Zárójelentés a telefonos próba lépéseivel.

Merge és élesítés csak sikeres telefonos próba után, tulajdonos kifejezett jóváhagyásával.

**Álló szabályok:**

- noGC a főhurokban;
- offline;
- HU/EN;
- Nyugodt kép;
- PixiJS-only;
- telefonos mérés dönt;
- a felszíni összeomlás nem térhet vissza.

---

## 6. Későbbi kör: a Föld középpontja és a túloldal (csak rögzített terv, nincs kód)

tulajdonos terve (2026-12-21): a játékos lefúr a Föld középpontjáig, ott a játék megfordul, és onnan felfelé fúr. A túloldali felszínen csak depó és építhető bázis van, vulkán nincs; az innenső oldal vulkánja marad. Ezért a föld alatti haladás szabad és messzire vezethet: föld alatt nincs oldalhatár (ezért lett A2).

Kötöttségek, amikor ez a kör sorra kerül (külön, jóváhagyott tervvel):

- a 120 fps zuhanás közben követelmény változatlan, a képkocka költsége iránytól független – a „Zuhanás 120” munka érvényes marad;
- a középpont után a gravitáció, a zuhanás, az akna és a HAZA iránya fordul – ez logika, nem rajzköltség;
- a túloldali felszín, depó és bázis ugyanazokból a sütött darabokból rajzolódik, tükrözve, vulkán nélkül;
- a felszínrajz okozta sekély föld alatti lassulás a túloldali felszín közelében is jelentkezne: a sekély-kör javításának mindkét oldalt le kell fednie;
- a világ iránya egyetlen kapcsoló, nem két külön játék.

---

## F. Műhely: élő, színes szerkezeti rajz (új kérés 2026-12-21 – TERV, kód nélkül)

**Cél:** a Gépészet alfül közepe a látványterv alsó, színes szerkezeti rajza legyen: izzó vonalrajz sötét rácson, a játékbeli gép körvonalával, a gép tényleges állapotával. A fejlettség-százalék és a modulszintek maradnak, a Műhely görgetés nélküli, a fejlesztés egyszerűbb.

### F.1 A rajz

- **Forma:** SVG marad (DOM, csak `view()`-nál épül újra; a fő ciklusban nincs költség; a `viewBox` miatt minden méreten éles). A geometria a játékbeli gép koordinátáiban (gépi méter, a test −14,5…+0,7 m, ugyanaz, mint a `drawF` `lw(a,b)`), a körvonalakat a játékbeli rajz pontjaiból veszem át: hátsó henger, kazándóm kéményekkel, kabinablakok, árboc, csuklós szakasz, homlokpajzs, fúrókúp, két lánctalp-egység.
- **Csoportok és színek** (egy helyen, `data/workshop.js`; a kártyák `--c` színe is innen jön, így a rajz és a kártya mindig egyezik):

  | Rajzcsoport | Modul | Szín |
  |---|---|---|
  | kazán, kémények, gőzcső | Meghajtás (d) | réz |
  | generátor | Áramfejlesztő (g) | réz |
  | kabin, ablakok | – (nem fejleszthető) | borostyán |
  | géptest, páncéllemezek, árboc | Páncél (h) | acélkék |
  | fúrókúp, vágóélek | Fúrófej (f) | narancssárga |
  | lánctalp, görgők, futómű | Lánctalp (TRK) | zöldes |
  | tank | Üzemanyagtartály (t) | **kérdés** – javaslat: réz (a kazán ellátása) |
  | raktér | Raktér (c) | **kérdés** – javaslat: acélkék (a géptest része) |

- **Kiemelés:** a kiválasztott csoport teljes fényerő, vastagabb vonal és saját színű ragyogás; a többi kb. 35%-os. Modulváltáskor (csap, kártya, gomb) a kiemelés azonnal követi. Nyugodt képben a ragyogás állandó, nincs villanás.
- **Számozott jelölések:** kerek számcsapok vezetővonallal a modulra mutatnak; a szám egyezik a kártya számával. A ~44 px-es közös találati kezelő marad.
- **Kopás és sérülés a rajzon:**
  - fúrófej (`S.hw`): a kopással sötétedő, kiégett narancs; 50% fölött hiányzó vágóélek;
  - lánctalp (`WEAR.tk()`): sötétebb zöld, ritkuló láncszemek;
  - páncél (`S.hp` < 100): vörös sérülésjelek a lemezen, és a figyelmeztető ikon a csapon;
  - tank, raktér, generátor: a töltöttségi sáv marad.
  - A „Mindent rendbe” (és minden egyes javítás) után a `view()` újrarajzol, a rajz a friss állapotot mutatja.

### F.2 Elrendezés görgetés nélkül (360×640 és 394×853, HU/EN)

Felülről lefelé: alfülek → gyorsszerviz-sáv (csak ha kell, egy sor) → **a rajz, a képernyő közepén, a maradék magasságot kitöltve** (a fejlettség-sávval a sarkában) → számozott, színjelölt modulsor (szint „3/10”, és jelzés, ha a fejlesztés megfizethető) → tömör részletpanel: név és szintpöttyök, Most → Következő minden értékkel két oszlopban, állapotsáv, és a mindig látható „Fejlesztés – ár” gomb. A betűpadló (12 px) és a 44 px-es célok maradnak; a hosszú magyarázó sor rövidül, de nem tűnik el.

**Egyszerűbb fejlesztés:** a csapra vagy a kártyára koppintás kiválaszt, egy koppintás fejleszt; a gomb a panel alján mindig ugyanott van, görgetés nélkül. Fejlesztés után a kiválasztás marad, a rajz a frissített csoportot egyszer felvillantja (Nyugodt képben nem).

**Kérdés:** a többi alfül (Szerviz, Fúrófej, Lánctalp, Modulok) is legyen görgetés nélküli? Javaslat: a Szerviz igen; a Fúrófej, Lánctalp és Modulok lista összecsukott kártyákkal fér el, és ha 360×640-en mégsem, csak a lista görgessen belül, a fülek és a szervizsáv álljanak.

**Kérdés:** a lánctalp nem a Gépészet-alkatrészek része, hanem saját alfül. Javaslat: a rajzon a lánctalp is kijelölhető (7. csap); ilyenkor a részletpanel a lánctalp kopását, javítását és fejlesztését mutatja (ugyanazok a hívások, mint a Lánctalp fülön).

### F.3 Fájlok

- `data/workshop.js` (új): színek, átlátszóságok, kopási küszöbök, méretek – nincs bűvös szám a kódban;
- `js/bpdraw.js` (új): a szerkezeti rajz SVG-je az állapotból (csoportok, kopás, csapok);
- `js/blueprint.js`: az elrendezés, a modulsor és a részletpanel; a régi rajzfüggvény kikerül;
- `index.html`, `sw.js`: a két új fájl a listákban; `js/i18n_en2.js` vagy `L(hu,en)` az új feliratokhoz.

### F.4 Tesztek

- a csoportszín = a kártya `--c` színe minden modulnál;
- kiválasztás: pontosan egy kiemelt csoport, és modulváltáskor követi;
- a kopás 0% és 80% között eltérő színt és jelölést ad; sérült páncélnál van jel, épnél nincs; a „Mindent rendbe” után a rajz az új állapotot mutatja;
- 0-ás, NaN és szélső állapot (hw 100, hp 0, üres tank) mellett nincs hiba;
- böngészős mérés 360×640 és 394×853, HU/EN: a Gépészet alfül nem görget, nincs 12 px alatti betű és 44 px alatti cél;
- a meglévő Z81 (dizájncsalád, csapválasztó) zöld marad.

### F.5 Teljesítmény

A rajz csak megnyitáskor és állapotváltáskor (vásárlás, javítás, kiválasztás) épül. A játék fő ciklusát nem érinti; a 120 fps-es zuhanás-követelményre nincs hatása.

### F.6 Melyik verzióba

- **Javaslat:** F a v7.24-be, a mostani APK helyett egy közös APK-val. Egy telefonos próba fedi az A–F-et, így ez a leggyorsabb út az élesig. Az ára, hogy a v7.24 próbája a Műhely elkészültéig vár.
- **Másik út:** a v7.24 APK most megy próbára; az F utána v7.25 lesz, külön APK-val és próbával.

