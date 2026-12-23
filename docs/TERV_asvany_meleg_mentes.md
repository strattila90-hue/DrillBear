# Terv: ásványeloszlás, melegedés, mentésméret (felderítés és terv, kód nélkül)

Állapot: **elkészült (v7.20, sw v240)**, kapuőri jóváhagyással (2026-12-20) és tulajdonos döntéseivel: szakaszonkénti gyűjtés, alak ásvány szerint.
A jóváhagyott kör: a 3. fejezet (ásványzsebek), a melegedésből a H1–H2 hőnapló és az R1 nyugalmi 30 fps, a mentésből az M1 kerekítés.
Tesztek: Z86 (átírva az új modellre), Z118 (ásványok), Z119 (melegedés), Z120 (mentés). A telefonos mérés még hátravan.

Eltérések a tervtől (megvalósításkor):
- A vidék-szorzó tartománya 0–2 (nem 0–2,5): kétszeres simítással is pontosan 1 a várható értéke, és sok az üres és a gazdag folt.
- A csoport a saját cellájában marad (tükrözéssel): így a rácscsomópontok cellánként egyediek, és egy csomópontra legfeljebb egy zseb jut.
- A szakasz képe nem egy nyújtott kép, hanem egymásba érő, enyhén nyújtott képek lánca: a kép kerek tárgy, nyújtva elkenődne.
- Az R1 a diagnosztikai mérés, a filmjelenet, az íves forduló és a rácsos célzás alatt sem lép életbe. Nyugalomban a minőségszabályzó a munkaidőből tanul, a napló fps-célja 30 (nincs hamis fps-esés vagy minőségvesztés).
Forrás: a 120 Hz-es átvételi mérés naplója (46:39, 2026-12-20, sw v239), tulajdonos két észrevétele és az ásványok alakjáról szóló visszajelzése.
A három pont külön is jóváhagyható.

## 1. Mentésméret: nem hízik kontrollálatlanul

**Mit mutat a napló:**

| Idő | Járatszakaszok (`S.tn`) | Mentés |
|---|---|---|
| +06:02 | 47 | 15 KB |
| +12:22 (5 ARC-forduló után) | 226 | 31 KB |
| +18:05 – +29:53 (20 perc egyenes fúrás és zuhanás) | 304–305 | 36–37 KB, **nem nő** |
| +34:00 (3 forduló után) | 363 | 41 KB |
| +45:23 (5 forduló és rácsos forduló után) | 480 | 53 KB |
| +46:35 (a bázison) | 452 | 49 KB |

- A mentés a fordulókkal nő, egyenes fúrásnál nem. Egy ARC-forduló kb. 16 járatszakaszt ír (az ív lépcsőzetes, lásd `js/arc.js`). Egy szakasz a mentésben kb. 85–100 bájt, mert a koordináták teljes pontossággal (17 jegy) és tört időbélyeggel kerülnek bele. Egy forduló így kb. 1,5 KB.
- A HAZA-út után a visszaút-verem kiürül, ezért esik vissza a mentés a bázison (46 -> 36 KB).
- A J3 óta az apró járatdarabok hízása (L6) nem látszik: a barlangban nem nőtt ugrásszerűen a szakaszszám.
- **Kockázat:** kicsi. A `localStorage` kb. 5 MB; 1,5 KB-os fordulókkal ez több ezer forduló.

**Javaslat (külön, kis kör, ha kéri):**
- M1: mentéskor a koordináták centiméterre, az időbélyeg egészre kerekítve. Kb. a felére csökkenti a mentést, a formátum ugyanaz marad, visszafelé kompatibilis.
- M2: az ív lépcsős szakaszai a járatlistában is összevonódnak, ahogy a visszaút-veremben már összevonódnak (`TPACK`). Ez nagyobb munka, csak M1 után, ha kell.

## 2. Melegedés: a fő gyanú a folyamatos teljes sebességű rajzolás állva is

**Mit mutat a napló:**
- A mérés „Automatikus” képfrissítéssel, 120 Hz-en futott. Ebben a módban a rajzolásnak nincs felső korlátja: a játék a kijelző minden frissítésénél rajzol (`js/mobfit.js` `MOB.fps()`: a menüben kiválasztott „Automatikus” értéke `null`, ez 0 = korlát nélkül).
- **Állva is teljes sebességgel rajzol:**
  - a bázison álló géppel 120 fps, JS 1,6 ms, GPU 6,8 ms képkockánként: a GPU a másodperc kb. 80%-ában dolgozik, holott semmi nem mozog;
  - 1151 m-en 5 percig állva (+20:19 – +25:23): 72–78 fps, GPU 8,5–9 ms képkockánként, a GPU kb. 65–70%-ban foglalt.
- **Fúrás közben** a JS és a GPU is telítve: 47–50 fps, JS 9–10 ms, GPU 9–10 ms képkockánként.
- **Vászon-csere:** 46 perc alatt 3439 új vászon (kb. 75 percenként), főleg a járatdarabok sütése (`wchunk.js`). Mindegyik új textúra-feltöltés a GPU-ra.
- **Élő vászon-memória:** 15–31 MP (kb. 60–120 MB képpont). A JS-memória kicsi (14–36 MB).

**A gyanúk sorrendje:**
1. Állva is teljes képfrissítés (a legnagyobb, és a legkönnyebb rajta segíteni).
2. A 120 Hz-es mód maga: fúrás közben a JS és a GPU is telítve.
3. A vászon-csere (textúra-feltöltések).
4. A vászon-memória mérete.

**Mérési terv a 120 fps-es körre (jóváhagyás után):**
- H1: percenként egy naplósor az akkumulátor hőmérsékletéről (0,1 °C pontossággal) és töltöttségéről, és az Android hőállapotáról (`PowerManager.getCurrentThermalStatus`, „nincs / enyhe / közepes / súlyos”).
  - A böngésző ezt nem látja, ezért a telefonos héjba (`mobile/android`, `MainActivity.java`) kell egy kis híd.
  - Új látható szöveg csak a naplóban lesz, magyarul és angolul.
- H2: ugyanez a napló kiírja, hány képkockát rajzolt a játék állva az utolsó percben.
- A mérés menete: 10 perc 120 Hz-en állva és fúrva, majd 10 perc ugyanúgy 60 fps-en. Az összevetés megmutatja, mennyit számít a 120 Hz.

**Javítási irány (csak a mérés után, a megtalált okra szabva):**
- R1: „nyugalmi képfrissítés”. Ha a kép nem változik (a gép áll, a kamera nem mozog, nincs zuhanás, részecske vagy menüanimáció), a játék 30 fps-sel rajzol, és az első mozdulatra azonnal visszavált.
  - A fizika a fix lépéssel fut tovább, csak a rajzolás ritkul.
  - Állva ez a GPU-terhelést kb. negyedére csökkentené.
  - A 120 fps-es elvárást nem sérti, mert mozgás közben teljes sebesség marad.
- R2: kevesebb vászon-csere (a járatdarabok újrahasznosítása). Csak ha a mérés szerint ez is számít.

## 3. Ásványzsebek: természetesebb alak és elrendezés, és ami „nem tűnik el”

tulajdonos visszajelzése (2026-12-20): „Az ásványok kinézete jó, de a formája túl szabályos, nem olyan, mint a valóságban, pl. karmolásnyom vagy repedés stb., és nem is tűnik el mindegyik.” A kép (az ásvány textúrája) marad, az alak és az eloszlás változik.

**Kompatibilitás (tulajdonos döntése):** „jelenleg csak én játszom rajta … a mentés nem baj, és a járatok sem, mert teszt az egész.” Az új mező tehát a meglévő játékokra is érvényes, régi-mentés kímélő átmenet nem kell.
- A kibányászott zsebek listája (`S.pk`) az új formátumra ürül.
- Az egyszeri átállás (`ORB.migrate`, `S.pkm`) újra lefut az új mezőre, csak jelöléssel, raktér nélkül. Így a már kifúrt járatokban nem jelenik meg új zseb.

### 3.0 Miért nem tűnik el mindegyik (felderítés, kód nélkül)

Mérés a harnessben, mozgástípusonként. Kódtól függetlenül négy útvonal: egyenes le, bal-jobb, íves fordulók, visszafordulás a saját járatban.
- **Ahol a gép útja eléri a zsebet** (a középpont r + 2,2 m-en belül): a 69 ilyen zsebből mind a 69 kibányászódott. A gyűjtés működik.
- **Barlang és láva:** a zsebmező nem zárja ki őket. 6 km × 3 km-en 27 780 zsebből 54 (0,2%) barlang levegőjében, 178 (0,6%) lávában van. Ezek sosem bányászhatók ki, de ritkák.
- **A fő ok: a kép nagyobb, mint a gyűjtési kör.** Mérve:
  - a zseb képének sugara 1,15·r (r = 1,1–1,9 m);
  - a rajzolt járat fele 2,2 m, a fal pereme 2,9 m-ig ér (`data/gfxworld.js` `TUN_HALF` 22 px, `WALL_W` 7 px, 10 px/m);
  - a gyűjtési határ viszont csak r + 2,2 m a járat tengelyétől.

  Így van egy sáv, ahol a zseb képe belelóg a járat falába vagy peremébe, de a zseb nem lesz kibányászva.
- **Rácsos fúrásnál ez rendszeres.** A zseb rácscsomóponton ül. Ha a gép a szomszédos rácsvonalon, 4,5 m-re halad el mellette:
  - a gyűjtési határ legfeljebb 4,1 m, tehát a zseb sosem bányászódik ki;
  - a kép és a falperem 4,2–5,1 m-ig ér, tehát a sugarak 64%-ánál a zseb képe a falba lóg.

  A szemnek ez úgy néz ki, mintha a gép „átment rajta, és bent maradt”.

**Javítás (A6):** a gyűjtés és a kép ugyanazt a geometriát használja (lásd lent). Ami a rajzolt járatba vagy a falperembe ér, az eltűnik. Ami megmarad, az teljes egészében a falperemen kívül van, tehát sosem lóg a járatba. A barlangi és lávás zsebek nem keletkeznek (A7).

### 3.1 Alak: repedés, karmolás, fészek (A5)

Egy zseb nem egy kerek kép, hanem **rövid, szabálytalan törött vonal** (2–8 szakasz). Minden szakaszra ugyanaz az ásványtextúra kerül, a szakasz irányába forgatva és nyújtva. Az egymásba érő, ellipszissé nyújtott képek folytonos, cikcakkos csíkot adnak. A kép tehát marad, csak a forma lesz természetes.

Alakfajták (a valóságban: telér-repedés, karcos csíkozás, üregkitöltő fészek):

| Fajta | Arány | Felépítés |
|---|---|---|
| **Repedés** | ~50% | Fő irány tetszőleges, kissé a rétegzéshez (vízszinteshez) húzva. 3–6 szakasz, egyenként 1,2–2,5 m, szakaszonként ±25° törés. 30% eséllyel egy oldalág 1–2 szakasszal. Vastagság 0,3–0,9 m, a végek felé vékonyodik. Teljes hossz kb. 4–10 m. |
| **Karmolás** | ~30% | 2–4 párhuzamos, rövid csík (2–4 m, ±8° eltérés), 0,6–1,0 m-re egymástól, kissé elcsúsztatva. Vékony (0,25–0,5 m). |
| **Fészek** | ~20% | 3–5 kisebb, egymásba csúszó folt, szabálytalan halom. Ez áll a mostani kerek zsebhez a legközelebb, de már nem kör. |

Egyéb szabályok:
- **Rácshoz igazítás (v7.12-es döntés):** a zseb horgonypontja (a középső csúcsa) rácscsomóponton ül, így a rácsos fúrással továbbra is pontosan célozható.
- **Tömeg:** a zseb teljes tömege ugyanaz, mint most (`PK` kg-képlete, r helyett a hosszal × vastagsággal arányos méretszorzó). A szakaszok a hosszuk × vastagságuk arányában osztoznak rajta.
- **Opcionális, tulajdonos kérésére:** az alakfajta függhet az ásványtól (fémek inkább repedés, drágakövek inkább fészek). Alapból ugyanaz a súlyozás minden ásványnál.

### 3.2 Gyűjtés szakaszonként (A6)

**Szabály:** egy zsebszakasz kibányászott, ha a fúrás szakaszának távolsága tőle ≤ `CUT_M` + a zsebszakasz fél vastagsága.
- `CUT_M` = a rajzolt járat falperemének távolsága a tengelytől (2,9 m). A `data/gfxworld.js` `TUN_HALF` és `WALL_W` értékéből és a `K` méretarányból számolódik, nem új szám.
- A távolság két szakasz távolsága: 0, ha metszik egymást, különben a négy pont–szakasz távolság minimuma. Új, foglalásmentes `PK.dss()` függvény.

**Csak az tűnik el, ami a járatba ér.** Ha egy 8 m-es repedést keresztben átfúr a gép, a két vége a falban marad, ahogy a valóságban is. A begyűjtött rész tömege a szakaszok arányában kerül a raktérbe. Az üzenet zsebenként egyszer szól, mint most.

**Alternatíva tulajdonos döntésére:** ha a zsebnek bármely része a járatba ér, az egész zseb eltűnik és teljes tömeggel jön. Ez egyszerűbb, de kevésbé természetes. **Ajánlott a szakaszonkénti.**

**Mentés:** `S.pk` = [zsebazonosító, szakasz-bitmaszk] párok, laposan egy egész számos tömbben.
- Ugyanúgy legfeljebb `MINED_MAX` zseb, a legrégebbi esik ki.
- A teljesen kibányászott zseb maszkja csupa 1.
- Pár zsebenként kb. 14 bájt. 6000 zseb legfeljebb kb. 84 kB, de egy szokásos játékban néhány száz zseb, néhány kB.

### 3.3 Elrendezés: vidékek és csoportok (A1–A4, változatlanul javasolva) és kizárás (A7)

**Miért egyforma most:** a zsebmező (`core/terrain/pockets.js`, `data/ores.js`) „rácsos véletlen”:
- a világ 18 m-es cellákra oszlik (`CELL_M`), cellánként legfeljebb egy zseb, 50% eséllyel (`P`);
- a zseb a cella belsejének középső 60%-ában van (0,2–0,8), majd a 4,5 m-es fúrási rácsra igazodik.

Emiatt a zsebek közt mindig nagyjából egyforma a távolság: nincs csoport és nincs üres szakasz. A szem ezt rácsnak látja.

**Új mező** (determinisztikus, a világ magjából, mentés nélkül; az átlagos gazdaság nem változik):
- **A1 – ércvidékek:** nagy léptékű, lágy zajtérkép (kb. 150 m-es cellák, simított értékzaj). A zseb-gyakoriságot 0 és kb. 2,5-szörös közt szorozza: lesznek gazdag vidékek és szinte üres szakaszok. Az átlagos sűrűség ugyanannyi marad (a szorzó várható értéke 1).
- **A2 – csoportok:** a 18 m-es cellában egy csoport-középpont van, körülötte 1–4 zseb szóródik, 4–7 m-es szórással.
  - A csoport mérete a vidék gazdagságától függ.
  - A horgonypontok rácsra igazodnak, és egy rácspontra csak egy zseb kerül.
- **A3 – ásványtársulás:** egy csoporton belül a zsebek kb. 70%-a ugyanaz az ásvány; a többi a réteg szokásos súlyozásával jön.
- **A4 – szélesebb szórás:** a csoport-középpont a cella teljes területén lehet (0–1, nem 0,2–0,8).
- **A7 – kizárás:** nem keletkezik zseb, amelynek horgonypontja barlang levegőjében (`CAVG.inAir`) vagy lávában (`LV.where`) van. A barlangfal-közeli zsebek maradnak: ott a fúrás eléri őket.
- **Változatlan marad:**
  - a rétegek és az ásványok rétegbeli súlyai;
  - a sekély határ (`DMIN_M`);
  - a fényudvar: zsebenként egy, a súlypontban, a kiterjedéshez méretezve.

### 3.4 Rajz és teljesítmény

- **`ORB.vis()`** szakaszokat gyűjt előre lefoglalt tömbökbe:
  - x, d, hossz, szög, vastagság, ásvány;
  - legfeljebb `VIS_MAX` (64) zseb × legfeljebb 8 szakasz = 512.
- **Pixi (`GW.pockets`):** a sprite-készlet egyszer 512 sprite-ra bővül. Szakaszonként egy forgatott, nyújtott sprite: `rotation`, `width` = hossz + vastagság, `height` = vastagság.
- **Canvas2D (`ORB.c2d`, tartalék és Dioráma):** `setTransform` + `drawImage` szakaszonként.
  - Az LQ-perem (`THEMEDATA.LOQ`) elforgatott ellipszis lesz.
  - A látható szakaszok száma jellemzően 50–200.
- **noGC:** a cella-generálás, a keresés és a rajz nem foglal. A szakaszok egy előre lefoglalt `Float64Array`-be kerülnek, mint most az `SG`.
- **Költség:** cellánként legfeljebb 4 zseb × 8 szakasz hash-sel és néhány trigonometriai hívással. Ha kell, egy kis LRU-gyorsítótár (előre lefoglalt) tartja a látható cellákat. A 120 fps-es követelményt a mérő-APK-val ellenőrzöm.

### 3.5 Tesztek (`tests/`, új csoport)

- **Determinisztikus:** ugyanaz a mag ugyanazt a mezőt és ugyanazokat a szakaszokat adja.
- **Sűrűség és érték:** az átlagos zsebsűrűség és az átlagos érték 1 km²-en ±10%-on belül a mostanival.
- **Alak:**
  - minden fajta előfordul nagyjából a megadott arányban;
  - a szakaszok hossza, vastagsága és a teljes kiterjedés a megadott határok közt van;
  - a horgonypont rácscsomóponton ül, egy rácspontra legfeljebb egy zseb jut.
- **Csoportosulás:** a legközelebbi szomszéd távolságának eloszlása szórtabb, mint most, és vannak 60 m-nél nagyobb üres foltok.
- **Társulás (A3):** egy csoporton belül a leggyakoribb ásvány aránya legalább 60%.
- **A6, a fő hiba ellen, véletlen útvonalakon** (egyenes, ív, rácsos, visszafordulás): fúrás után **nincs olyan meg nem bányászott szakasz**, amelynek képe a rajzolt járatba vagy a falperembe ér.
- **A6, rácsos eset:** a szomszédos rácsvonalon (4,5 m) elhaladva a járatba érő szakaszok eltűnnek, a többi megmarad, és mind a falperemen kívül van.
- **Tömeg:** a szakaszok tömegének összege = a zseb tömege. Részleges gyűjtésnél a raktérbe a kibányászott rész kerül.
- **A7:** barlang levegőjében és lávában nincs zsebhorgony.
- **Mentés:**
  - az `S.pk` párok visszatöltve ugyanazt adják;
  - hibás vagy régi formátum esetén üres lista és újrajelölés a járatok mentén.
- **Szélső értékek:** NaN vagy végtelen koordináta, 0 mélység, a Föld középpontja: nincs zseb, nincs hiba.
- **noGC:** a `cell()`, a `vis()` és a `PK.dss()` nem foglal.

### 3.6 Érintett fájlok

- `data/ores.js`: új állandók:
  - alakfajták aránya, szakaszszám, hossz, vastagság, törésszög, ág-esély;
  - vidék-cella, szorzó-tartomány, csoportméret, szórás, társulási arány.
- `core/terrain/pockets.js`: a mező, a szakaszok, a `PK.dss()`.
- `js/orebind.js`: szakaszonkénti gyűjtés, új `S.pk`, `vis()`, `c2d()`, fényudvar.
- `js/gfxworld.js`: a sprite-készlet mérete, forgatott sprite-ok.
- `index.html`: a VER-emelés.
- `sw.js`: a `V` emelése.
- Tesztek, `docs/HANDOFF_PIXI_V7.md`.

Új fájl nem kell. Új látható szöveg nem kell: az üzenetek a régiek.

## 4. Sorrend (javaslat)

1. Kapuőri és tulajdonosi jóváhagyás: melyik pont, milyen sorrendben.
2. A 3. pont (ásványok: alak, szakaszonkénti gyűjtés, elrendezés), ha tulajdonos az ásványokat kéri előbb. Döntendő: szakaszonkénti (ajánlott) vagy egész-zsebes gyűjtés, és az alakfajta függjön-e az ásványtól.
3. A H1–H2 mérés beépítése (melegedés), mérő-APK, telefonos mérés 120 és 60 fps-en.
4. A mérés alapján R1 (és ha kell, R2).
5. M1 (mentés-kerekítés), ha kéri.

Továbbra is nyitott, külön körökben:
- a D2 próba 0 / 0 ms-os alapértéke;
- az eső lejtéskövetése;
- a barlangi tó J1, J2 és J4 javítása.

Main merge: tulajdonos jóváhagyásával kész (2026-12-20, main = 7436d92, v7.19, sw v239). A Pages és a main Mobile build zöld.
A további merge-ek és élesítések is csak tulajdonos kifejezett jóváhagyásával.
