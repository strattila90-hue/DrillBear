# DrillUp v7.19 – terv (kód csak jóváhagyás után)

Kör célja: a felszíni összeomlás megszüntetése (elfogadási feltétel), teljesítmény-spórolás a járatrendszeren, HAZA darus kisfilmmel, jelentés táblaírón, napszámláló, határidő és kötbér, mentések a főmenüben.
Álló szabályok: noGC a főhurokban, offline, HU/EN, Nyugodt kép, PixiJS-only, 120 fps zuhanás közben, a telefonos mérés dönt. Main merge és élesítés csak kifejezett tulajdonosi jóváhagyással.

---

## 0. Kiindulás: amit a v7.18 teszt és a kód mutat

**A teszt sandboxban futott.** A négy videó minden képkockáján ott a SANDBOX jelvény. Az összeomlás tehát sandboxban is előjön, nem kizárólag a normál mentés felhalmozódott állapota okozza. A sandbox–normál összevetés ettől még kell (lásd K0), de ez a lelet szűkíti a gyanút.

**Hol jött az összeomlás.** A 30 km-es út végén a csörlő ott húzta fel a gépet, ahol volt: x ≈ 1106 m, közvetlenül a Tűzhegy (x = 1000) mellett. Innen a HAZA a felszínen, a vulkánon át vezetett vissza a bázisra. Ezen a felszíni úton esett 40 → 27 → 10 → 4 fps-re, és a bázison is 6–9 fps maradt. A felgyűlt rajzmunka 58–66 ms/képkocka, a felbontás a legalsó lépcsőn (1,5×). A rajzmunka-őr két lépése (járatfal-minta, törmelék) nem érte el az okot.

**Válasz a csörlős gyanúra.** A gyanú nem igazolódott:
- A csörlő **nem ír szakaszt a járatlistába** (`js/winch.js`: csak a visszaút-vermet állítja `[['U', mélység]]`-re).
- Egyetlen hosszú függőleges szakaszt csak akkor kerül a listába, amikor egy járat domboldalon ér ki a felszínre (`js/terrain.js` 16. sor).
- A fúrás amúgy is összevonja az egy vonalba eső lépéseket (`index.html` 177. sor, `js/route.js` 46. sor). Egy egyenes 8,6 km-es akna tehát mindig egyetlen szakasz. Ez szándékos és olcsó: egy téglalap.
- Mérés, fej nélküli böngészőben: a telefonéval azonos aknarendszer (9 szakasz, 30 km-ig) a bázison **nem növelte** a rajzmunkát (13,2 ms, alapérték 14,8 ms).

**Amit fej nélkül még kizártam** (`tools/perf/surf.js`): eső és vihar, teljesen sáros gép, a vulkán (x = 996). A fej nélküli böngésző szoftveresen rajzol, a telefon GPU-jának viselkedését nem mutatja. A felelős réteget a telefonos (e) és (f) mérés adja meg.

**Meglévő rendszerek, amelyekre építünk:**
- **Járat-öregedés:** `js/aging.js`, `S.set.tnl`, alapból 120 perc, csak a bázison töröl.
- **Csörlő:** `js/winch.js`.
- **Indítóállás portáldaruval:** `js/pad.js`, `js/gfxsite.js`, Pixi.
- **Kisfilm-keret:** `js/cutscene.js`.
- **Mentés:** `js/base.js`, egy hely (`drillup1`) + 2 tartalék, `VER = 8`, migrációs lánc.
- **Főmenü:** `js/mm2.js`.
- **Napszak:** a telefon órája (`getHours`), csak látvány.
- **Időgyorsítás:** `S.set.sc`, alapból ×60, legfeljebb ×3600; felszíni haladásnál legfeljebb ×3.
- **Offline felzárkóztatás:** legfeljebb 7 nap.
- **Minitérkép:** `js/cam.js`.

---

## Ütemezés (CLAUDE.md 4 lépéses ciklus, minden kör végén megállok jóváhagyásra)

| Kör | Tartalom | Változat |
|---|---|---|
| K0 | Mérés és diagnózis, a felszíni összeomlás javítása (elfogadási feltétel) | v7.19 |
| K1 | Járatbeomlás, támaszték, liftállomás, szakasz-összevonás, felszíni rajzmunka-őr | v7.19 |
| K2 | HAZA darus kisfilmmel | v7.20 |
| K3 | Jelentés táblaírón + jelentésnapló | v7.20 |
| K4 | Végigjátszás-mérés (bot) → a határidő kalibrálása | – (mérés) |
| K5 | Projektóra, napszámláló, határidő, kötbér | v7.21 |
| K6 | Mentések a főmenüben + migráció | v7.21 |

A K0 megelőz mindent, mert elfogadási feltétel. A K4 a K5 előtt fut, mert a határidő számát a mérés adja.

---

## K0 – Mérés és a felszíni összeomlás

**Telefonos mérés (a v7.18-as APK-val, új build nélkül):** képernyőfelvétel nélkül, Grafika Auto, Élethű ki. Mély út → HAZA → felszíni haladás. A zuhanásban (e) GPU-bontás (92 mp), utána (f) Öblítő bontás (60 mp). Ugyanez az útvonal normál módban és sandboxban is.

**Új naplósorok (v7.19, HU/EN, `js/dlog.js` új kód: `ST`)** – 60 mp-enként és minden HAZA-nál egy állapotkép:
- járatszakaszok száma és összhossza;
- WCH-darabok száma készletenként (A/B/C) és a tartalék;
- a mentés mérete (KB);
- időjárás, sandbox 0/1, a gép x helye;
- a részecskék és a fények száma.

Ebből a sandbox–normál különbség és a felhalmozódás menete közvetlenül olvasható.

**Javítás:** csak a mérés után, a megtalált rétegre szabva. A felszíni rajzmunka-őr kiterjesztése (lásd K1) általános biztosíték, nem helyettesíti a célzott javítást.

**Elfogadás:** a telefonos mérés dönt. A felszíni úton és a bázison nincs összeomlás, zuhanás közben 120 fps.

---

## K1 – Járatbeomlás és teljesítmény

**Szabály.** Egy kifúrt szakasz 10 perc után beomlik, ha a gép közben nem lépett bele újra. Újrabelépéskor az időzítő újraindul.
- A gép saját szakasza és a támasztékkal megerősített szakasz nem omlik be.
- A beomlás bárhol történhet, nem csak bázison. Ez az új HAZA miatt biztonságos: a hazaúthoz már nem kell a járat.

**A beomlás ténylegesen töröl.** A szakasz kikerül az `S.tn`-ből, az érintett sütött darabok újrasülnek. A lista helyben szűrődik, foglalás nélkül, nem képkockánként, hanem 1 mp-es ütemre.

**Jelzés:**
- **Az utolsó 2 percben:** repedések a járatfalon. Ezek a meglévő öregedési lépcsőkkel sülnek újra, nem képkockánként.
- **Beomláskor, ha a beomló szakasz a képen van vagy 300 m-en belül:** porfelhő és moraj (procedurális hang).
- **Minitérkép:** a beomlott szakasz 60 mp-ig áthúzott jellel látszik, a megtámasztott szakasz más színnel.
- **Nyugodt kép mellett:** nincs villogás, a por halványabb.

**Támaszték:**
- A Műhelyben vásárolható, méterár szerint.
- „Járat megtámasztása” gomb, amikor a gép a szakaszban áll. Ez megjelöli a szakaszt (`g[5] = 1`).
- A megtámasztható összhossz felső korlátos (javaslat: 2000 m), hogy a spórolás megmaradjon.

**Liftállomás (ellenőrzőpont):**
- Minden új mélységi rekordnál, 1 km-es lépcsőkben, liftállomás jön létre: `S.cp = [[x, mélység, idő], …]`, legfeljebb 16 darab.
- A bázisról „Indulás liftállomásról”: a daru leengedi a gépet az állomás mélységébe, a HAZA kisfilm párjaként és ugyanolyan időköltséggel.
- Így az elért mélység nem vész el, de a járatrendszer nem nő.

**Technikai spórolás:**
- **Szakasz-összevonás:** az egy vonalba eső, egymáshoz érő szakaszok összeolvadnak, a betöltéskor egyszer és a beomlás-ütemben.
- **Távoli járatok egyszerűsítése:** a képen kívüli, nem sütött járatokat a minitérkép és a fizika nem bejárja végig.
- **A sütött darabok maradnak.**
- **Felszíni rajzmunka-őr:** új lépések a felszíni rétegekre (`data/fxguard.js` `W_STEPS`):
  - csapadék sűrűsége felezve;
  - vulkáni részecskék és hamu;
  - az ég távoli rétegei;
  - fények.
  
  Hiszterézissel, minden lépés HU/EN naplóval, és a teljesítmény-sarokban kis jelzés, amíg valami vissza van véve. Így nincs néma minőségromlás. A végleges lépéslistát a K0 mérése adja.

**Edge case-ek:**
- a gép egy beomló szakasz végén áll;
- zuhanás közben a gép alatti szakasz (zuhanás alatt nincs beomlás a gép 50 m-es körzetében);
- 3000-es lista;
- üres lista;
- régi mentés `g[4]` nélkül (most = türelmi idő).

**Mérés:** előtte és utána, 3000 szakaszos hálózattal: rajzmunka, sütés/kiürítés, mentésméret. Fej nélkül és telefonon is.

**Kérdés a tulajdonosnak:** a régi „Járatok benövése” beállítás (`S.set.tnl`: 30 perc … 24 óra, „soha”) megszűnjön, és legyen fix a 10 perc? Javaslat: igen. A „soha” kikapcsolná a spórolást. Sandboxban maradhat választható.

---

## K2 – HAZA darus kisfilmmel

**Viselkedés:** a föld alatt a HAZA megnyomására nincs visszautazás:
1. elsötétül a kép (0,4 s);
2. egy pillantásnyi átmenet (aknaperem, felfelé futó kötél);
3. a felszíni jelenet az indítóállásnál folytatódik, ahol a portáldaru lerakja a gépet.

**Feltételek:**
- Csak álló gépnél működik: nem fúr, nem halad, nem zuhan, nincs barlangi esés.
- Aktív veszélyhelyzetben (kitörés, gázgyulladás, vízbetörés, lávában, elakadt szár) nem indítható; HU/EN üzenet mondja meg, miért.
- Így nincs ingyen menekülés.

**Idő:** a felhúzás ideje `T = mélység / V_CSÖRLŐ + felszíni távolság / V_DARU` (`data/crane.js`, javaslat: 10 m/s, egy mélybányai szállítógép tartománya).
- Ez a játékidő; a projektórán az időgyorsítással osztva telik, ugyanúgy, mint a fúrás.
- Üzemanyag nem fogy (a bázis hajtja, mint ma).

**A daru munkája, fizikailag** (`core/physics/crane.js`, SI, Node-tesztelt):
- A kötél rugalmas inga: a gép tömege `m`, a kötél hossza `L(t)`, a merevség `k`, a csillapítás `c`.
- A kötélerő `F = m·(g + ẍ)`. A daru kijelzőjén a pillanatnyi terhelés kN-ban és a névleges teherbírás %-ában látszik. Lassításkor túllendül, majd beáll.
- A gép lengése kis szögű inga: `θ'' = −(g/L)·sin θ − c·θ'`. Induláskor és fékezéskor ráng.
- Talajra érkezés: amikor az ütközési sebesség meghaladja a küszöböt, porfelhő, a futómacska megemelkedik, a kötél ellazul.
- A daru gerendája a terheléssel arányosan hajlik (kis kitérés). A kötél feszülését vastagság és szín jelzi.

**Megjelenítés:** a meglévő Pixi indítóállás-darut mozgatja; új rajzoló réteg nem kell, csak a futómacska, a horog, a kötél és a lengés állapota. Nyugodt képnél nincs rázkódás. Koppintással kihagyható.

**A felszíni HAZA:** a mostani felszíni hazaút (a v7.18-as összeomlás útvonala) helyett a felszínről is a darus változat? Javaslat: igen, ugyanazzal az időköltséggel. A kézi hazavezetés megmarad.

---

## K3 – Jelentés táblaírón

**Mikor:** a darus kisfilm alatt jobb oldalt egy csíptetős táblaírón jelenik meg a jelentés. Alul aláírás-mező: az ujj áthúzása aláírás, ez leokézza a felszínre húzást, és a kisfilm ezzel zárul. Kihagyáskor a jelentés aláíratlanul kerül a naplóba.

**Tartalom (HU/EN):**
- legnagyobb mélység az úton;
- eltöltött idő a bázistól a HAZA-ig;
- elfogyott üzemanyag;
- rakomány (kg és várható érték);
- sérülés (%);
- kereset (várható bevétel a Depó árain);
- hátralévő idő a határidőig;
- kötbér (ha van).

**Út-követés:** `S.trip = {t0, f0, hp0, dmax, c0}`, a bázis elhagyásakor nullázódik.

**Jelentésnapló:** `S.rep`, gyűrűs tömb, legfeljebb 100 jelentés, tömör tömbökben. A főmenü Profil fülén „Jelentések” lista: nap, telefonos dátum és idő, mélység, kereset; koppintásra a teljes táblaírós lap.

---

## K4 – Végigjátszás-mérés

**Módszer:** `tools/play/bot.js`, Playwright. A játék szimulációját közvetlenül hajtja (`simRun`), rajz nélkül.
- Egy „átlagos játékos” döntési szabályait követi: mikor fejleszt, mikor tankol, mikor fordul haza, mennyit fúr egy úton.
- Három profilt mér:
  - **alkalmi:** napi 2 × 15 perc, köztük offline fúrás;
  - **rendszeres:** napi 1 óra;
  - **elszánt:** napi 3 óra.
- Az alapértelmezett időgyorsításon (×60) fut.

**Kimenet:**
- valós napok a föld magjáig (6371 km) profilonként;
- a hosszabb utak száma, a fejlesztések sorrendje;
- a feltételezések listája.

**Elméleti alsó korlát** (ez becslés, nem mérés): folyamatos fúrás a legnagyobb behatolási sebességgel (3 m/s):
- ×60-nal 6371 km ≈ 9,8 óra valós idő;
- ×1-gyel ≈ 24,6 nap.

A valós végigjátszást az üzemanyag, a fejlesztések ára, a kemény kőzet és a hő uralja; ezt a bot méri. **A mért idő ebben a tervben még nincs benne**, a K4 eredményeként jön, a határidő ebből lesz.

---

## K5 – Projektóra, napszámláló, határidő, kötbér

**Mi egy nap.** Javaslat: a projektóra 24 órája. A projektóra a telefon órájából számol: a játék futása alatt a valós idővel együtt telik.

**Távollét, A változat (javasolt).** Egy távollétből legfeljebb 48 óra számít („a befektetők türelme”), a többi befagy.
- Indoklás: a kötbér ne büntesse aránytalanul azt, aki napokig nem lép be; az offline felzárkóztatás is csak korlátosan dolgozik.
- 48 óra egy hétvégét még lefed, de a hosszú szünetet nem bünteti.

**Távollét, B változat.** Tiszta naptár: minden eltelt nap számít.
- Kemény, de tudatos döntés lehet („a projekt fut, akár játszol, akár nem”). Ha ez a választás, a határidőt hosszabbra kell szabni.

**Napszámláló:**
- Bal felső sarokban: „12. nap”, mellette a visszaszámlálás: „⏳ 18 nap 4 óra”.
- Lejárat után pirosan: „Kötbér: −X Ft/nap”.
- Nyugodt képnél nem pulzál.

**Határidő:** `S.pc.dl` = a K4 alkalmi profiljának mért ideje × 1,3, napra kerekítve. A tartalék a rossz szerencsére és a tanulásra jut. A határidő a mentésben rögzül, utólagos adatváltozás nem írja át.

**Kötbér** (javaslat, `data/contract.js`):
- Napi összeg: `K_n = min(0,6; 0,2 + 0,05·(n − 1)) × B`.
  - `n` = a lejárat óta eltelt napok;
  - `B` = az utolsó 7 nap átlagos napi bevétele, a jelentésnaplóból.
- Az első napon a napi bevétel 20%-a, naponta +5 százalékpont, legfeljebb 60%.
- Alsó korlát: a levonás után a pénz nem mehet egy teli tank és egy teljes javítás ára alá. Így a befejezés mindig lehetséges marad.
- Indoklás: a bevételhez kötve minden szakaszban érezhető, de soha nem viszi el a teljes bevételt.

**Az időgyorsítás és a valós idejű határidő ütközik.** ×3600 mellett egy valós idejű határidő értelmetlen.
- Javaslat: normál módban az időgyorsítás legfeljebb ×60 (a mostani alapérték), a ×600 és a ×3600 csak sandboxban.
- Ez meglévő beállítást szűkít, ezért **tulajdonosi döntés**.

**A beomlási időzítő:** javaslat a valós idő, a telefon órája szerint, a távollétet is beleszámítva.
- Indoklás: az időgyorsítástól független, a játékos számára kiszámítható („10 perc”), és a spórolás így a legnagyobb.
- Játékidőben ×3600 mellett 0,17 mp alatt omlana be minden.
- Mivel a liftállomás megőrzi a mélységet, a beomlás nem bünteti a haladást.

**Sandbox:** a napszámláló látszik, határidő és kötbér nincs.

**Tiszta logika:** `core/game/contract.js`: napszámítás, távollét-korlát, kötbér, alsó korlát; NaN és Infinity ellen védve, Node alatt tesztelve.

---

## K6 – Mentések a főmenüben

**Képernyő:** a főmenüben „Mentések” gomb nyit egy panelt.
- **Sorok:** név, N. nap, legnagyobb mélység, dátum és idő a telefon órája szerint. Legfelül mindig az „Automatikus mentés” (a futó játék).
- **Gombok:**
  - „Mentés új helyre” (a név alapból „12. nap – 8,7 km”);
  - soronként „Betöltés” és „Törlés”.
- A törlés csak megerősítéssel (`NAT.ask`) működik. Betöltéskor a futó játék előbb automatikusan mentődik.
- Legfeljebb 5 kézi mentőhely; a tárhely-hibát HU/EN üzenet jelzi.

**Adatmodell:**
- `drillup1_slots`: index, `[{id, név, nap, mélység, idő, ver}]`;
- `drillup1_s<id>`: a mentés maga.
- A `drillup1` (futó játék) és a tartalékok változatlanok. A sandbox kulcsai (`drillup1_main`, `drillup1_sbx`) nem kerülnek a listába; sandboxban a panel csak olvasható, indoklással.

**Migráció (`VER` 8 → 9, `MIG[8]`, idempotens):**
- `S.pc` = {indulás = a migráció pillanata (a meglévő játékos az 1. napon kezd), projektóra, utolsó látás, határidő, kötbér};
- `S.rep = []`, `S.cp` = egy liftállomás a mostani rekordmélységnél, `S.trip`;
- a régi `S.set.tnl` értéke megmarad, de nem használt.
- A régi (v8 és korábbi) mentés betöltődik, a hiányzó mezőket a `fill` pótolja. Ezt teszt is ellenőrzi.

---

## Érintett fájlok

**Új:**
- `core/physics/crane.js`, `data/crane.js`;
- `core/terrain/collapse.js`, `data/collapse.js`;
- `core/game/contract.js`, `data/contract.js`;
- `js/collapse.js`, `js/homecut.js`, `js/report.js`, `js/dayhud.js`, `js/saves.js`;
- `tools/play/bot.js`.

**Módosul:**
- `index.html`: szkriptlista, HAZA-elágazás, HUD;
- `sw.js`: `A` lista, `V` = drillup-v233 / v234 / v235;
- `js/winch.js`, `js/aging.js`: a beomlás átveszi;
- `js/pad.js`, `js/gfxsite.js`: a daru állapota;
- `js/cam.js`: minitérkép-jelek;
- `js/fxguard.js`, `data/fxguard.js`, `js/dlog.js`;
- `js/mm2.js`, `js/base.js`: `MIG[8]`;
- `js/i18n_en*.js`, `README.md`, `docs/HANDOFF_PIXI_V7.md`.

## Tesztek (`tests/v719.js` …, `npm test`)

- **Beomlás:** 10 perc, újrabelépés, támaszték, a gép saját szakasza, zuhanás közben, üres lista, 3000-es lista, régi mentés, összevonás.
- **Daru:** energia és csillapítás, `L = 0`, túlterhelés, NaN-bemenet, véges kimenet.
- **Projektóra:** napszámítás, távollét-korlát, órák visszaállítása, a kötbér növekedése, alsó korlátja, 0 bevétel mellett.
- **HAZA feltételei:** mozgó gép, zuhanás, veszélyhelyzet → elutasítva, HU/EN üzenettel.
- **Mentések:** létrehozás, betöltés, törlés, sérült mentőhely, migráció v8 → v9.
- **Jelentés:** szöveg HU/EN, gyűrűs tömb.
- **Felszíni rajzmunka-őr:** lépések, hiszterézis, naplósorok.
- **Változatszámok.**
- **noGC:** a beomlás és a daru képkockánként nem foglal; ellenőrzés a meglévő mintára.

## Teljesítmény-mérési terv

- **Fej nélkül, előtte és utána:** `tools/perf/world.js` és `surf.js` 3000 szakaszos hálózattal és beomlás után; sütés, kiürítés, rajzmunka, mentésméret.
- **Telefon:** (e) és (f) bontás felvétel nélkül, Auto, Élethű ki; ugyanaz az útvonal normál módban és sandboxban; az új állapotkép-naplósorokkal.
- **Elfogadás:** a felszíni összeomlás megszűnik, zuhanás közben 120 fps. A telefon dönt.

## Döntések, amelyeket a tulajdonostól kérek

1. **Távollét a projektórán:** A (legfeljebb 48 óra számít, javasolt) vagy B (tiszta naptár).
2. **Időgyorsítás:** normál módban legfeljebb ×60, ×600 és ×3600 csak sandboxban (javasolt)?
3. **Beomlás:** a „Járatok benövése” beállítás megszűnik, a 10 perc fix (javasolt)? A beomlási időzítő valós időben teljen (javasolt)?
4. **Felszíni HAZA:** a felszínről is darus HAZA legyen (javasolt)?
5. **Kötbér:** a javasolt képlet (20% → +5 pp/nap → legfeljebb 60% a napi bevételből, alsó korláttal) megfelel?
