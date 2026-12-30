# TERV – a M.E.D.V.E. 01 mérnöki pontosítása (futómű, akna, páncél, lámpák)

Állapot: **1. lépés (specifikáció), jóváhagyásra vár.** Kód még nem változott. Kiindulás: v8.01.

![Méretarányos vázlat](terv_futomu.jpg)

A mostani hibák számozva: [terv_futomu_hibak.jpg](terv_futomu_hibak.jpg).

## 1. Cél

Közelről nézve minden alkatrésznek legyen helye, bekötése és dolga; semmi ne lógjon a levegőben. Ugyanaz a javított gép álljon a játékban, a főmenüben, a filmekben, az átvezetőkben és a leíró képeken.

**Nem cél:** új játékmechanika. A fúrás, a sebesség, a fogyasztás, az árak, az ütközés és a mentés nem változik. A gép színei, a test festése, a csiga, a daráló és a fúrófej megmaradnak.

**Kudarc, ha:** idegen, új gépnek látszik; lassul a játék; a filmekben és a játékban eltérő gép áll.

**Eldöntött (tulajdonos):** az első lánctalp rövidebb, és teljes egészében az első tagon van.

## 2. Hogyan épül fel ma a rajz

A gép a Pixi-képekből áll, három rétegben (`render/machbake.js`, v7.89):

1. **test** – a Pixi egyszer előre süti (test, díszítés, kosz);
2. **fúrófej** – fázisonként előre sütve;
3. **lánctalp** – ezt minden képkockában a Canvas2D rajzolja, láncszemenként.

Fordulásnál, nagyításnál, izzó láncnál tartalékként a teljes Pixi-jelenet rajzol (`js/gfxmach.js`). A két út fölé kerülnek a Canvas2D rátétek (lábak, csukló, tolólapok, lámpák, árboc, motor).

**A lebegő görgők oka:** a lengőkarokat és rugókat csak a régi, Pixi nélküli rajz tartalmazza (`js/vart.js` `track`). A háromrétegű gépbe nem kerültek át. Ezért az új futóművet a tartalék útra és a sütött útra is be kell kötni, különben fordulásnál eltűnne.

## 3. Megoldási utak

| út | előny | hátrány |
|---|---|---|
| A. Új, festett kép a futóműről | gyors | nem mozog a rugó, nem húzódik be |
| **B. Alkatrészképek egyetlen közös leírásból (választott)** | mindkét rajzút ugyanazt mutatja; a rugó, a kar és az ajtó valóban mozog; képkockánként csak képmásolás | több bekötés |
| C. Teljes Canvas2D rajz minden képkockában | egyszerű | lassabb telefonon, és visszalépés a v7.89-hez képest |

**B működése:** a merev alkatrészek (keret, lengőkar, rugó, oszlop, ajtólap, lámpa) egyszer elkészülnek egy közös képlapra. A hely, a szög és a nyújtás egy tiszta számításból jön. A sütött út `drawImage`-dzsel, a Pixi-út sprite-tal rajzolja ugyanazt a lapot.

## 4. Méretek

Gép-méter, a hajótest rendszerében: x az orrtól hátrafelé negatív, y lefelé pozitív. A furat sugara 2,2; a test alja 1,73 (hátul), 1,68 (elöl); a csukló x = −5,15.

### 4.1 Lánctalpak

| | hátsó | első |
|---|---|---|
| hajtókerék / vezetőkerék közepe | −10,90 / −7,15 (**változatlan**) | −4,12 / −2,18 (volt: −5,75 / −1,90) |
| futógörgők száma, sugara | 3 db, 0,34 | 2 db, 0,25 |
| görgők helye | −9,90; −9,025; −8,15 | −3,36; −2,83 |
| görgő agya a tengely alatt | 0,20 | 0,29 |
| akna (x) | −11,50 … −6,58 | −4,72 … −1,61 |

- Kiszámolva: a görgők és a kerekek között mindenhol marad hézag (a legkisebb 0,01 m), és minden görgő a lánc belső felére támaszkodik.
- Az első akna a csukló pereme (−4,76) és a fúrófej hátlapja (−1,60) közé esik.
- A „forgóvázanként 3 görgő” közös szám megszűnik, helyére egységenkénti adat lép.

### 4.2 Felfüggesztés

- **Oldalkeret** a lánc belsejében: hajtókerék, vezetőkerék és a felső tartógörgő is ezen ül.
- **Lengőkar:** csapja a kereten, másik vége a görgő agyán.
- **Rugóstag** (tekercsrugó és csillapító): felül a keret fülén, alul a lengőkaron. Mindkét vég csapos.
- A hosszváltozás a meglévő futómű-fizikából jön (`SUSP.Z`, −0,18 … +0,36 m). A rajz nem nyújthat rugót a két csap távolságán túl.
- **Láncfeszítő:** a vezetőkerék villája és hengere a kereten.

### 4.3 Kiemelés és behúzás

- Az egybefüggő rácsos gerenda megszűnik. Tagonként két függőleges, kétfokozatú teleszkóp és egy **ollós kar** köti össze a testet a kerettel (a repülőgép-futómű elve: az oszlop emel, az olló megakadályozza az elfordulást).
- Oszlopok: hátul −10,10 és −7,95, elöl −3,75 és −2,60.
- A lánctalp tengelye 3,15 (kint) és 1,16 (bent) között mozog. Löket: 1,99 m; két fokozattal a zárt henger 1,25 m, ez elfér a testben.
- Bent a talp alja pontosan 1,73, vagyis egy síkban a hassal.

### 4.4 Futóműakna és ajtó

- Nyílás a test oldalán, y = 1,20 … 1,73, belül sötét fülke, peremmel és szegecsekkel. A talp felső része a fal és a csiga vályúja mögé kerül.
- **Tolóajtó**, nem kihajló: lemezes, két sínben csúszik fel a fal mögé. A kihajló ajtó nekiütközne az alsó kormányhengernek (y = 1,4).
- A kormányhenger konzolja kijjebb áll, mint az ajtó síkja, így előtte marad.

### 4.5 Sorrend

A meglévő két jelből számolva (`TBM.L` emelés, `dep` süllyesztés), új állapot és mentésmező nélkül:

| szakasz | mi történik |
|---|---|
| L: 1,6 → 0 | elsőként a fényszórók zárnak, majd a test leereszkedik; a talp a talajon marad |
| dep: 0 → 0,6 | a talp 1,55-ről 1,16-ra emelkedik az aknába |
| dep: 0,6 → 1 | az ajtó lecsúszik és reteszel |
| dep = 1 | csak most feszülhet ki az alsó tolólap |

Visszafelé ugyanez fordítva. A mostani „levágás” (a talp eltűnik egy láthatatlan vonalnál) megszűnik.

### 4.6 Tolólapok

- Az alsó lap a has **középvonalában** van, a két lánctalp között, ezért a futómű mögé kerül a rajzban.
- Kiengedett futóműnél mindig behúzva áll. A lap csúcsa legfeljebb 2,18 (a furaton belül), kivéve a kanyart és a fékezést, ahol a mai mozgás marad.

### 4.7 Lámpák

| lámpa | hely | mikor |
|---|---|---|
| fő fényszóró (kettő egymás mellett) | felhajtható kar az első vállon, lencse: −1,62; −2,28 | felszín |
| alsó fényszóró (kettő) | az első futóműkeret orrkonzolján | felszín |
| árboclámpa | a műszerárboc platformján | felszín, kinyitott árboc |
| résfény | a fúrófej mögötti gyűrű ablakaiban, −1,55; ±1,80 | fúrás |
| oldalsó munkalámpák | tető −7,40; −1,64 és a has −6,10; 1,60 | mindkettő |
| hátsó piros-fehér | a farlemezen, −13,0; −0,6 | mindkettő |

- A felső fényszóró a fúrófej széle (2,0) fölött van. A fény alsó széle 20,6°-ban, a fej palástja 39,2°-ban lejt, tehát a fej nem takarja ki.
- **A lámpatest és a fénykúp ugyanabból az adatból jön**, így nem válhat szét még egyszer.
- A fény összereje és hatósugara nem csökken: a mélyben ugyanannyi látszik, mint most.
- Az orr két sötét, oldalra néző lámpadoboza megszűnik; helyükre karbantartó fedél kerül.

### 4.8 Páncél és apró elemek

- Közös zsanér és retesz minden nyíló elemhez. Nyitva látszik a lemez vastagsága, a belső perem és a munkahenger: motortér-ajtók, árbocfedél, lámpafedél, legénységi ajtó.
- **Legénységi ajtó:** nyitva is látszanak a zsanérkarok.
- **Hátsó szellőző:** a kürtő a talplemezre ül, rés nélkül.
- **Kormányhengerek:** villás konzol mindkét végen.
- **Csúszda a csukló fölött:** két egymásba csúszó vályú, hogy kanyarban se szakadjon el.
- **Daráló fedele:** csavarozott perem, a mögötte futó tömlők bilinccsel rögzítve.

## 5. Fájlok

**Új** (mind az `index.html` és az `sw.js` listájába is):

- `data/undercarriage.js` (`UCDATA`) – a 4. pont minden száma
- `core/physics/undercarriage.js` (`UCG`) – tiszta számítás: talp helye, ajtó, lengőkar szöge, rugó hossza, teleszkóp fokozatai, lámpakar
- `render/undercarriage.js` (`UCR`) – a közös képlap és a két rajzút kiszolgálása
- `render/machlamp.js` – lámpatestek
- `tests/undercarriage.js`

**Módosul:**

- futómű: `js/tracks.js` (`UNITS`), `js/suspbind.js`, `js/tbm.js` (`legs`, `truss`), `js/vart.js` (`track`), `js/gfxmach.js`, `render/machbake.js`, `data/gfxmach.js`
- csukló, tolólap: `js/jskin.js`, `data/jskin.js` (a vágás helye)
- lámpa: `js/vlight.js`, `render/lampcone.js`, `data/theme.js`
- rétegek: `js/mlayer.js` (mozgó téglalapok)
- térbeli gép (fordulás és Depó): `js/jturn.js`, `data/jturn.js`
- Műhely: `data/workshop.js`, `js/bpdraw.js`
- apró elemek: `js/hatch.js`, `js/statgen.js`, `js/grindmech.js`

Új látható szöveg nem kell, ezért fordítás sem. A tervlapok feliratainak nyilait új helyre kell állítani.

## 6. Hol jelenik meg a gép

**A játékból magától frissül:** Fúrás, Depó, Műhely, Tesztüzem, fordulás, összeroppanás, roncs, régi kisjelenetek.

**Újra kell gyártani:**

| kép | eszköz |
|---|---|
| nyitófilm (`yd`, `p5c`, `bp`, `fa`, `fb`) | `tools/film_mach.js` → `film_mach.py` → `film_crew.py` |
| zárófilm (`fg`, `fh`) és a hangárjelenet | lásd a kockázatoknál; `tools/filmfin/head.js` |
| főmenü (`mach`, `bit`) és lámpái | `tools/menu_mach.js`, `data/mmdrill.js` |
| négy tervlap, a zárófilm tervrajzai (`fx`) | `tools/blueprint/` |
| README, poszter, itch.io | `tools/shots.js`, `tools/promo.js` |
| promóvideó, oktatóvideó | `tools/promovideo.js` |

**Kézi retus:** `hangar.webp`, `medve_hero*.jpg`, a Műhely `l` és `h` alkatrészrajzai, a tartalék `iso_mach.png`, a logó. Csak azt javítom, ami ellentmond az új gépnek (átmenő gerenda, bekötetlen rugó, rossz lámpa).

## 7. Határesetek

- Hiányzó vagy hibás érték (`NaN`): a futómű alaphelyzetben rajzolódik.
- Leesett lánc: a kerekek és a rugók maradnak, csak a lánc lóg.
- Tükrözött (balra néző) és függőleges gép: minden szög a gép saját rendszerében.
- Kanyar a felszín közelében: a hátsó futómű a hátsó taggal fordul.
- Izzó futómű: a hőfény az új kereten és oszlopokon is látszik.
- Régi mentés: a rajz adata nem kerül mentésbe, átváltás nem kell.
- „Kevesebb mozgás” beállítás: a mozgás megmarad, rázkódás nincs hozzáadva.

## 8. Ellenőrzés

**Számszerű tesztek** (`tests/undercarriage.js`):

- behúzva semmi nem nyúlik túl a 2,2 m-es furaton; a talp alja egy síkban a hassal
- a kerekek egyik állásban sem érnek össze; a rugó és a kar két vége mindig a csapon van a teljes rugóúton
- az ajtó nem érinti a talpat; a tolólap nem mozdul kint lévő futóműnél
- az első talp egyik pontja sem lóg át a csukló peremén
- a lámpa rajza és a fény kiindulópontja azonos
- 0, szélső és `NaN` bemenet

Az új elrendezéssel ellentétes régi tesztek (`susp615`, `v725`, `gfxmach705`, `v789`) várt értékeit az új számokra írom át; egyet sem kapcsolok ki.

**Képi:** a két rajzút (sütött és tartalék) ugyanazt mutatja; előtte–utána kép kint, behúzás közben, fúráskor, kanyarban, forduláskor.

**Sebesség:** `tools/perf/world.js` előtte és utána. A gép rajza legfeljebb 5%-kal lehet lassabb.

## 9. Kockázatok

- **Zárófilm:** a `tools/film_fin.py` a két eredeti festményt kéri, ezek nincsenek a tárolóban. Ezért csak a gép részét cserélem a kész képlapon, a festett hátteret nem érintem.
- **Filmképek mérete:** a nyitófilm képei együtt 1,25 MB alatt maradnak (teszt figyeli).
- **Terhelés az elülső talpon:** a fizika görgőnként egyforma terhet számol. Hatról öt görgőre váltva a bólintás nem változik, mert az külön képlet.
- **Kisebb elülső talp:** a gép eleje karcsúbb lesz. Ezért van képi megálló a filmek előtt.

## 10. Lépések és megállók

1. **Ez a terv** – jóváhagyás.
2. **Számítás és teszt:** `UCDATA`, `UCG`, tesztek. Kinézet még nem változik.
3. **A játékbeli gép:** futómű, akna, ajtó, lámpák, páncél, mindkét rajzúton; térbeli gép és Műhely. **Megálló: képek a tulajdonosnak.**
4. **Filmek, főmenü, tervlapok, retusált képek.** **Megálló: képek a tulajdonosnak.**
5. **Audit, teljes tesztfutás, README- és bolti képek, videók**, `V` és `VER` emelése, CLAUDE.md frissítése.

A 2. lépés végén a szabályzat szerint megállok, de látnivaló híján egyben is mehet a 3.-kal, ha ezt kéred.

## Kiegészítés: a fúrófej (v8.02) és az elkészült játékbeli gép

- **Domború fej.** A fej 20 előre elkészített, térben megvilágított képkockából forog (`tools/head3d.py` → `assets/gfx/head_spin.webp`): kupola, 6 csavarvonalú penge, vídiafogak, vágókoszorú. A játék képkockánként csak a megfelelő kockát mutatja, ezért nem fogyaszt többet a réginél. Nagy fordulaton a kockák átlaga (`head_cone.png`) adja az elmosódást; a térbeli forduláshoz a kiterített palást (`head_flutes.png`) tartozik.
- **Kapcsolat a testtel.** A fej előrébb került: a testen álló, csavarozott védőlemez, előtte a fejjel forgó, 30 fogú réz fogaskoszorú, majd a vágókoszorú.
- **Pontosított méretek.** Első lánctalp: kerekek −4,12 és −2,30 m-nél, két futógörgő (sugár 0,22 m) −3,42 és −2,90 m-nél. Minden méret: `data/undercarriage.js`.
- **Apró elemek.** A kormányhengerek csapjai kiálló, a falhoz csavarozott konzolon ülnek, az aknaajtó mögöttük csúszik; a daráló burkolata csavarozott, a csúszda eleje hüvely; a hátsó szellőző a talpán áll; a két orrlámpa helyett kinyíló felső és a sárvédő orrán ülő alsó fényszóró van, fúráskor két résfény a fej mögött.
- **Elkészült a 4. lépés.** A két kisfilm, a főmenü, a négy tervlap, a Műhely futómű-, fej- és testrajza, a csarnok képe és a Depó tartalék képe az új géppel. A főmenü gombjainak íve a kupolás fejhez igazodik. A forduló térbeli gépen mind a négy talp valódi, kerek oszlopokon áll.
- **Logó és poszterkép (v8.06, tulajdonosi döntés).** A logó új fúrófejet és rövid, oszlopos lánctalpakat kapott (`tools/logo.js`), a festett poszterkép új, a géptesttel egyformán koszos fúrófejet a festmény tengelyében (`tools/hero_head.py`). Az alkalmazás ikonja szándékosan a régi: kicsiben a hegyes fúró jobban felismerhető.
- **Kész.** README- és áruházi képek, promóvideók, játékbemutató, a promóoldal képei (v8.04).
- **Térbeli lánctalpak (v8.41).** A külső pár mögött látszik a belső pár, sötétebben. A kettőt kereszttartó fogja össze, a hossztartó viszi a terhet a géptest felé; a láncszalag belsejében a keret, a csapágyházak és a feszítő látszik. Rajz: `render/ucdepth.js`, méretek: `UCDATA.D3`.
