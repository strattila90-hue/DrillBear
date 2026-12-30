# Terv: nyersanyag-kereső – egy felület, érthető lépések

Állapot: **jóváhagyva** (mindkét döntés: igen). Az 1. lépés (szabályok, tesztek) kész: `data/orecat.js` (`ORCD`), `core/game/orecat.js` (`ORCC`), `tests/orecat.js`; a játékba még nincs bekötve. Alap: v8.34. Előzmény: `docs/TERV_muhely3.md` 4.

## 1. Mi a baj ma (kipróbálva, 390×844-es képen)
- Az **Odafúrás gomb többnyire szürke**. 5. szintű géppel a bázisról és egy 2600 m-es akna aljáról is „túl messze” a wolfram, mert 240 mp-nél hosszabb friss fúrásra nem indul (`ORGD.T_MAX`).
- **Ha elég a réteget fúrni** (jellemzően a vasnál), nincs gomb, csak egy mondat. Éppen az első hiányzó ércnél marad magára a játékos.
- Letiltott gombnál a szöveg megmondja az okot, de a megoldáshoz (tankolás, javítás, kirakodás) magának kell megtalálnia az utat.
- Csak a most hiányzó ércek látszanak; az nem, hogy mi mire jó, és mi jön később.
- A BE/KI kapcsoló kikapcsolva bezárja a térképet. A jelmagyarázat állandóan helyet foglal.
- Ha a játékos átveszi az irányítást, az odafúrás elvész: újra meg kell nyitnia a térképet.

## 2. Az új felület: Nyersanyag-kereső
A mostani nagy térkép (`#sciMap`) alakul át, második térkép nem készül. Fölül a térkép, alatta:
1. **Katalógus:** a fejlesztésekhez kellő hét érc egy sorban, képpel: „megvan”, „0/50 kg” vagy „később”. Megnyitáskor a legkönnyebben elérhető hiányzó van kiválasztva. Egy koppintás választ, a térkép odaáll.
2. **Magyarázat három sorban:** *Mire* (melyik alkatrész, mit javít), *Hol* (mélység, irány, kőzet), *Út* (hossz, idő, üzemanyag). Ha egy érc több alkatrészhez kell, a Mire sorban lehet váltani.
3. **Egyetlen fő gomb, mindig a következő lépéssel** (mint a Depóban):

| Helyzet | Gomb | Mit tesz |
|---|---|---|
| nincs szkenner | Szkenner, ár | megveszi |
| kevés az üzemanyag, bázison | Tankolás | az úthoz elegendőt tölt |
| kopott a fej, bázison | Fej javítása | javít |
| kevés üzemanyag, kopott fej vagy tele raktér a mélyben | HAZA | hazaviszi |
| tele raktér a bázison | Kirakodás | a Depót nyitja |
| gyenge fej vagy páncél | Fúrófej / Páncél fejlesztése | a Műhely megfelelő lapjára visz |
| minden rendben | **Odafúrás** | elindul |
| megy | Átveszem | leáll, a cél megmarad |
| megvan az érc, a gép a mélyben | HAZA | hazaviszi |
| kirakodva, a pénz is megvan | Fejlesztés | a Műhely lapjára visz |

A pénzbe kerülő gombon ott az ár; a játék magától nem költ. „Később” ércnél gomb nincs, csak az, hogy melyik szinthez kell és milyen mélyen van.
Kikerül a nagy térképről a BE/KI kapcsoló (a kis kijelzőn marad; megnyitáskor a szkenner bekapcsol), a jelmagyarázat egy „?” gomb mögé megy.

## 3. Az automata fúrás
- **Távolsági korlát helyett valódi korlátok:** elindul, ha az üzemanyag, a fej élettartama, a páncél és a raktér elég az útra. A várható időt előre kiírja. Nem gyorsabb, mint kézzel, csak nem kell tartani az irányt.
- **Réteghez is elvisz:** ha nem kell külön telér, lemegy a rétegbe, és addig fúr, amíg a hiányzó mennyiség össze nem jön.
- **Üreg az úton:** elmegy az üreg előttig, ott megáll és szól; utána a Folytatás új utat tervez.
- **Beavatkozás:** bármelyik iránygomb, a fék és az ÁLL azonnal átadja a gépet; a terhelés és a fordulat állítása nem szakítja meg. A cél megmarad.
- **Célsáv a Fúrás lapon,** csak kiválasztott cél mellett: érc, alkatrész, mennyi van meg, és egy gomb (Folytatás / Átveszem). Saját vékony sáv a felső mérőszámok alatt; a gépet, táblákat, figyelmeztetést nem takarja. Koppintásra a kereső nyílik.

## 4. Rávezetés
Az első hiányzó ércnél, egyszer, a valódi gombokon, lépésenként egy mondattal, kihagyhatóan:
1. **Műhely, Keresés gomb:** „A jobb páncélhoz wolfram kell. Ezzel 400 helyett 900 °C-ig bírod.”
2. **Katalógus:** „Itt látod, mi hiányzik és mire való.”
3. **Odafúrás:** „A gép magától odamegy. Bármelyik iránygombbal átveheted.”
4. **Megvan az érc:** „Vidd haza: a műhely félreteszi, és fejleszthetsz.”

A lépés akkor jelenik meg, amikor a játékos odaér, a játékot nem állítja meg. Újranézhető a „?” gombbal.

## 5. Számítás (SI)
- Idő: `t = Σ s_i / v(d_i)`, ahol `s_i` a friss fúrás rétegenkénti hossza (m), `v` a `PACE.here` tempója (m/s, legalább 0,1). Hosszú úton 16 mintavételi pont.
- Üzemanyag: az úton összegzett fogyasztás × tartalék (`ORCD.FUEL_K` = 1,15).
- Ha teli tank vagy új fej sem elég az egész úthoz, akkor is indul, több fordulóban: az akna megmarad. A mélyben megszakított út mindig folytatható, amíg van üzemanyag és a fej bírja.
- Kopás: a mostani képlet, de rétegenként összegezve, nem végig a legkeményebb kőzettel. A bekötésnél a `GM.wearMul()` és a `BCH.k('w')` szorzó is kell, a `BIT.wear` ezekkel fogyaszt.
- Réteg: a szükséges friss út `l = m / q` (kg / (kg/m)), a réteg és a páncél határáig.
- Széle: nulla hiány, nulla hozam, 0 vagy végtelen tempó → nincs indulás, `NaN` nem jut ki.

## 6. Mentés
- `S.og` = {k alkatrész, l szint, o érc}: a kiválasztott cél, oldalanként külön (`FARDATA.KEYS`). Hibás vagy hiányzó érték → nincs cél.
- A rávezetés látott lépései az `S.sth` szabad bitjein. Régi mentés változatlanul betölt.
- A telér szabálya marad: pontosan a hiányt adja, egyszerre egy van, pénzt termelni nem lehet vele.

## 7. Fájlok és a párhuzamos munkaág
Egy másik ág az fps-en és hibajavításokon dolgozik; ezért a munka zöme új fájlban van.
- **Új:** `data/orecat.js`, `core/game/orecat.js` (állapotok, következő lépés, idő; Node alatt tesztelve), `ui/screens/orecat.js` + `.css`, `tests/orecat.js`.
- **Kis módosítás:** `ui/screens/orefind.js` (gombok helye), `js/scimap.js` (az ablak váza), `js/oredrive.js` (távolság, réteg, folytatás), `data/oredrive.js`, `ui/screens/wsparts.js`, `data/farside.js`, `lang/*.js` (12 nyelv).
- **Nem nyúlunk hozzá:** `js/base.js`, a fő ciklus és a `step()`, `render/`, a gép és a felszín rajza.
- Az `index.html` és `sw.js` listasorai, a verziószám és a `CLAUDE.md` a legvégén, közvetlenül kiadás előtt változnak, a friss `main` befésülése után.
- **Teljesítmény:** a célsáv legfeljebb fél mp-enként, csak változáskor ír; a térkép rajza nem változik; a `step()`-be nem kerül új számítás; képkockánként nincs foglalás.

## 8. Sorrend és ellenőrzés
1. (kész) Tiszta szabályok és tesztek (idő, kopás, következő lépés minden sora, szélső értékek, régi mentés).
2. (kész) Kereső felület és a fő gomb, 12 nyelven, görgetés nélkül 360×640-en, 390×844-en és laptopon.
3. (kész) Automata fúrás réteghez és nagyobb távolságra, célsáv, Folytatás.
4. (kész) Rávezetés.
5. (kész: 79,3 óra mindkét maggal, előtte 79,5 és 78,9) Mérés: `tools/playbot.js` két maggal előtte és utána, a cél legfeljebb ~90 óra a Föld közepéig; képkockaidő előtte és utána; teljes tesztfutás.

## 9. Döntések (tulajdonos: mindkettő igen)
1. **Távolság:** induljon-e az automata bármilyen messzire, amíg az üzemanyag, a fej, a páncél és a raktér bírja? Javaslat: igen.
2. **Célsáv:** kerülhet-e a Fúrás lapra ez az egy új sáv, csak kiválasztott cél mellett? Javaslat: igen.
