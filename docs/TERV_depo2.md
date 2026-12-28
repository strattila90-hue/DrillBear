# TERV – Depó 2.0 (oldalnézet, hidraulikus ürítés)

Állapot: **1. lépés (specifikáció), 4. változat, jóváhagyva; a 2. lépés (fizika és adatok) és a 3. lépés (bekötés, v8.06) kész; a 4. lépés (audit) jóváhagyásra vár.** Eltérés a tervtől: az olvadt acél modulja `STEELC` (a `MELT` név foglalt), és a kijelző minden eszközön azonos kivágású (tulajdonosi kérés). A képek sorrendje: `tools/depot2/*.py`, végül `webp.py`. Kiindulás: v8.02.

![Látványterv](terv_depo2.jpg)

**Mozgó, kipróbálható minta:** [terv_depo2.html](terv_depo2.html) (egy fájl, böngészőben nyílik; csak minta, a mentést nem érinti).

A képek forrása: lásd a 2.3 pontot. Az arányok és a felület tervezettek, a számok példák.

## 1. Cél

A Depó oldalnézetben mutatja az anyag teljes útját, balról jobbra: **gép → garat → szalag → siló → vonat.** Az ürítést a játékos végzi, valódi hidraulikával. A gombok sorrendje megegyezik az anyag útjával.

**Nem változik:** árak, kapacitások, fejlesztések ára, minőségromlás, a vonat köre, a mentés mezői. Pénz továbbra is csak az elküldött vonatért jár (v7.55).

## 2. A jelenet

- **Felső szint (rakodó, téglafal ívekkel):** a gép orral balra, farral a garat felé áll. A Depó megnyitásakor betolat, és ott vár.
- **Középen:** emelőbölcső, tölcséres garat, ferde bordás szalag.
- **Alsó szint:** a vágány. A siló a vágány fölött áll, a kocsik alatta haladnak el, a mozdony jobbra viszi el őket.
- Állóban a kamera a garat körüli részt mutatja nagyban (a gép eleje kilóghat), fekvőben az egész telep látszik.
- A nap szaka a valós órát követi, mint most.

### 2.1 Öntöde (látványelem, a tulajdonos kérése)

A rakodó alatti nagy csarnokban, a vonat mögött működik. A játékmenetre nincs hatása. Egy ciklus 24 s: csapolás → csatorna → üst megtelik → futódaru viszi → négy formába önt → az öntecsek kihűlnek → vissza.

Az olvadt acél folyadékként viselkedik:

- **Felszín az üstben:** 28 pontos, csillapított hullámegyenlet; a beleömlő sugár és a daru gyorsulása lökdösi. A térfogat megmarad (a felszín átlaga 0). Döntött üstben a felszín vízszintes marad, és a peremig ér.
- **Sugár:** szabadesés, a vastagsága a sebességgel csökken (`w = w0·√(v0/v)`, folytonosság).
- **Öntecs:** sárgától vörösön át szürkéig hűl. Szikrák ballisztikusan, izzó fény a környezeten.
- Fény: nincs villogás; „kevesebb mozgás” mellett a szikra és a lobogás tompított.

### 2.2 Élő ipartelep

- **Két targonca:** gyorsít, fékez, megemeli a villát, öntecset és ládát hord. Munkások járnak közöttük.
- **A gép pihen:** megérkezés után a rugóin lejjebb ereszkedik, lassan „lélegzik”: emelkedik-süllyed, a kéménye ütemre pöfög, oldalt gőzt sóhajt, a motorfény vele lüktet.
- **A két kezelő** (Max és Lina, a meglévő `js/hatch.js` figuráival) kiszáll, a gép farához sétál, és nézi az ürítést; indulás előtt visszaszáll.
- Füstölő gyárkémény, kivilágított csarnokok a háttérben.

### 2.3 Képek: nem kódból rajzolt formák (tulajdonosi döntés)

A háttér, az épületek és az eszközök kész képek; a kód csak mozgatja és egymásra rakja őket.

- **A játék meglévő festett képei:** gép, mozdony, kocsi, garat, munkás (a targonca vezetője is), kéményes torony, trafó, kazán, kapcsolószekrény, hordó, láda, kövek, hegyek, felhők, fenyő.
- **3D-ben készült képek** (`tools/depot2/`, Blender, a játék tégla-, lemez- és famintáival, valódi fényekkel, a festett képekhez igazított tónussal és sötét kontúrral): téglacsarnok a kohóval, gyártelep, siló, szalaghíd, emelőbölcső és hengerek, tartály, a gép üres rekesze, öntőüst, futómacska, targonca, vágány, udvar.
- **Kódból csak az rajzolódik, ami folyamatosan változik:** az olvadt acél felszíne és sugara, láng, szikra, füst, fény, az üst kötelei, a műszerek mutatója, az égbolt színe a napszak szerint.
- Ha a tulajdonos saját festményt ad valamelyik tárgyhoz, az a kép egy az egyben cserélhető.
- A képek mérete a mintában együtt kb. 1 MB; a Depó első megnyitásakor töltődnek be.

### 2.4 Közös tér (vonat, sín, járművek)

Minden új kép ugyanazzal a kamerával készül: párhuzamos vetítés, 15°-kal föntről. Egy pont helye a képen: `Y = −(z + y · tan 15°)`, ahol `y` a távolság a sín tengelyétől (+ hátrafelé, − felénk). Az oldalnézeti méret így valódi marad, a játék oldalnézeti gépe pontosan beleillik, és a mélységből egyértelmű, mi áll mi előtt.

| Sáv | y (m) | Mi van ott |
|---|---|---|
| Gyártelep | +14 | épületek, kémény |
| Rakodó | +3,4 … +12 | csarnok, rajta a gép, az emelő és a garat |
| Siló hátsó lábai | +2,3 | a vonat mögött |
| Vágány | ±0,6 | két sínszál, talpfák, zúzottkő; a közeli kerék a közeli sínen gördül |
| Siló első lábai | −2,3 | a vonat előtt |
| Hátsó targoncasáv | −4,9 | balra; a bal görgősorról veszi fel az öntecset |
| Első targoncasáv | −8,2 | jobbra; a jobb görgősorra rakja le |
| Járda | −10,3-tól | ládák, hordók, munkások |

- **Vonat:** 8 mozdony és 2 vagon (acél, fa). A kerekek fordulata a megtett útból jön (`szög = út / sugár`), a gőzösök hajtórúdja a kerékkel együtt jár. Az érc a vagon ládájában, az első perem mögött ül. A vonat csak zárt silókitöltőnél mozdul. Minden mozdony elfér a siló alatt (legfeljebb 3,2 m magas, a kiömlő alja 3,6 m).
- **Targoncák:** zárt körön járnak: felvétel, tolatás, fordulás, lerakás, tolatás, fordulás. A forduláshoz 13 irányból készült kép van, üresen és rakottan; a másik oldal ezek tükörképe. A két jármű között mindig legalább 3,3 m van.
- **Munkások:** a játék meglévő, nyolclépéses sétáló képei; az udvaron fehér, a gép kezelőin barna sisakkal.

## 3. Az ürítés mechanikája

A gép hátsó rekesze (a két sárga abroncs között) a tároló helye. Fölötte a kazán van, ezért a tartály **egyenesen felfelé nem emelhető ki**: előbb hátrafelé, sínen kigördül, és csak utána emelkedik.

| fázis | mi történik | ki indítja |
|---|---|---|
| 0 vár | a gép a garatnál áll | megnyitáskor magától |
| 1 kigördül | hátsó ajtó nyílik, a tartály a bölcsőre gördül | KIEMELÉS (nyomva tartva) |
| 2 emel | két teleszkópos henger | ugyanaz a gomb, folytatva |
| 3 billent | a billentőhenger dönt, az anyag a garatba folyik | BILLENTÉS (nyomva tartva) |
| 4 vissza | a tartály visszabillen, leereszkedik, visszagördül | magától |

- A gomb elengedésére a hidraulika megáll és tartja a terhet, semmi nem vész el.
- Az **Automata** kapcsolóval egy koppintás végigviszi az 1–4. fázist.
- Teljes billentésnél pontosan a szalag mostani kg/s értéke érvényes. A kézi ürítés tehát nem hoz sem többet, sem kevesebbet.

### Képletek (SI, `core/game/depotlift.js`)

- Emelőerő: `F = m·g`, nyomás: `p = F / (2·A)`, ahol `A = A0·(m/M0)^0,97` (nagyobb rakományhoz nagyobb henger, mint a felállítónál).
- Emelés ideje: `t = m·g·h / (P·η)`, 1,0 és 2,5 s közé szorítva.
- Billentőhenger: `F·r = m·g·x`; `r` a henger, `x` a súlypont erőkarja a csapra.
- Kifolyás: `q = q_szalag · clamp((θ − φ)/(θmax − φ), 0, 1)`, `φ` a rézsűszög. `φ` alatt nem folyik semmi.
- A tartályban lévő tömeg = `S.cg` összege. A készletet továbbra is egyedül a `DEP.step` mozgatja.

- Üst: `f = 1 − a·tan θ / h`, illetve `f = h / (4·a·tan θ)`, ha már csak háromszög marad benne; az üst dőlése a benne lévő acélból adódik.
- Öntősugár: `v = √(v0² + 2·g·y)`, szélesség `b = b0·√(v0/v)`. Hűlés: `T = T0 + (T1 − T0)·e^(−t/τ)`.
- Teli silónál vagy lapváltáskor a tartály a maradékkal visszatér. Ha a játékos billentés közben elengedi a gombot, a tartály abban a szögben marad, és az anyag tovább folyik.

Szélső esetek: 0 kg, csak lelet a gépen, teli siló billentés közben (a tartály visszaáll, a maradék a gépen marad), 10 000 t fölötti rakomány, `NaN`, lapváltás és bezárás ürítés közben, a gép elindul vagy nincs a bázison.

## 4. Gombok

1. **Felül állapotsor:** Gép tartálya ▶ Siló ▶ Vonat, töltöttséggel. Koppintásra: Raktár, készlet, a vonat rakománya.
2. **Négy lépés:** Kiemelés, Billentés, Vagontöltés, Indítás. A soron következő világít, a kész lépés pipát kap.
3. **Egy nagy gomb** (a hüvelykujjnál): mindig a következő lépés. Mellette az Automata kapcsoló.
4. **Fejlesztések:** Siló, Szalag, Vagonok, Mozdony egy sorban; a zöld nyíl jelzi, ha telik rá. A jelenetben is megnyithatók koppintással.

A Vagontöltés a siló tolózárát nyitja: a kocsik egyenként a garat alá állnak és megtelnek. Ez csak látvány; a készletből az Indítás von le, ugyanazzal a rakodási tervvel (`SALE`), mint most. Félig töltve az Indítás még nem nyomható. A tömörítés a Raktár lapon marad.

**Kinézet:** szegecselt acéllapok, rézkeret, a soron következő lépésen meleg fény és jelzőlámpa. A fő gomb rézlemez figyelmeztető csíkkal, benyomódik, és a haladást is mutatja. A fejlesztéseken a tárgy képe van.

**Működés:** egy gomb csak akkor aktív, ha a lépés tényleg elvégezhető; tiltáskor kiírja az okát. Új fázishoz új lenyomás kell, így nem csúszik át véletlenül a következőre. Billentyűzettel is működik.

## 5. Felkészülés az új gépre

Két ágon készül: `claude/bold-clarke-ihzwu0` (tíz szint saját anyagból, v8.03) és `claude/stoic-lovelace-nqx3k1` (új futómű). Megnéztem mindkettőt:

- A hátsó rekesz a megnézett két szint (5. és 9.) új testképén is **ugyanott van**.
- A magasabb páncélszintek **zárt burkolata eltakarja** a rekeszt. Ezért a burkolaton is nyílik egy hátsó ajtó, a tartály pedig a szint anyagának színét kapja.
- A `js/depotrig.js`-t a `bold-clarke` ág is módosította, ezért ahhoz itt nem nyúlok; az oldalnézet külön fájl. (Az új gép a v8.04-gyel a `main`-re került, és ebbe az ágba is bekerült.)

Megoldás: a Depó nem tárol képet a gépről. A játék aktuális modelljéből süti az oldalnézetet, és csak szint-, festés- vagy képváltáskor süti újra. A gép kapcsolódási pontjai (rekesz, ajtó, far, talp) egyetlen táblában vannak: `data/depot2.js` `RIG`. Ha az új gép ettől eltér, csak ezt a táblát kell átírni.

**Sorrend:** a fizika most elkezdhető, mert nem érinti a gép rajzát. A gép bekötése akkor jön, amikor az új gép a `main`-en van.

## 6. Fájlok

| új | szerep |
|---|---|
| `data/depot2.js` | méretek, idők, színek, `RIG` tábla |
| `core/game/depotlift.js` (`DLFC`) | képletek és fázisok, tiszta számítás |
| `core/game/depotyard.js` (`DYRD`) | a tér vetítése, a vonat útja és töltése, a targoncák köre |
| `js/depotlift.js` (`DLF`) | menete, nyomva tartás, Automata, bekötés a `DEP`-be |
| `render/depot2/` (`yard`, `rig`, `lift`, `flow`, `train`, `foundry`, `life`) | háttér, gép, bölcső, anyag, vonat, öntöde, targoncák és emberek |
| `core/physics/melt.js` | az olvadt acél felszíne és sugara, tiszta számítás |
| `ui/screens/depot2.js`, `depot2.css` | állapotsor, lépések, fő gomb |
| `audio/depot2.js` | hidraulika, zúduló kő, szalag, tolózár |
| `tests/depot2.js` | tesztek |

Módosul: `js/depot.js` (a kifolyás szorzója, felület), `js/depotui.js`, `index.html`, `sw.js`, `lang/*.js` (12 nyelv), a Depó kinézetét ellenőrző tesztek, README- és áruházi képek.

**Mentés:** egy új beállítás, `S.set.da` (Automata). A félbehagyott fázis nem kerül mentésbe: betöltéskor a tartály a gépben van, a még ki nem ürített rakománnyal.

**Vonatmodellek:** elkészültek (2.4 pont).

## 7. Teljesítmény

A mozdulatlan részek egyszer sülnek vászonra, képkockánként csak képmásolás és előre foglalt részecskék vannak. A fő ciklus nem foglal memóriát. A Depó nem használ többé külön Pixi-jelenetet, így annak képei sem töltődnek be. Cél: 60 fps telefonon.

A rajz Canvas2D, előre sütött fényfoltokkal. A minta fej nélküli böngészőben, videokártya nélkül 360×780-as kijelzőn, kétszeres felbontásban 60 fps-sel futott, a leghosszabb képkocka 17 ms volt (44 s, teljes kör, a közös térrel és a vonatmodellekkel). Telefonon még nincs mérve; ha ott kevés, a fény, a szikra és a füst kerül Pixibe.

## 8. A régi Depó

Az izometrikus telep (daru, parkoló, alagút; az öntöde új rajzzal marad) lecserélődik. Az első kiadásban a kódja még megmarad, `DEPOT2.ON` kapcsolóval visszaállítható; a törlése külön, jóváhagyott lépés.

## 9. Lépések

1. Terv (ez).
2. Fizika és adatok, tesztekkel (`tests/depot2.js`): **kész**. A fájlok még nincsenek az `index.html`-ben, a játék nem változott.
3. Bekötés: jelenet, gombok, hang, 12 nyelv, a `main`-en lévő új géppel.
4. Audit: fps, hibák, új képernyőképek.

Minden lépés végén megállás jóváhagyásra.
