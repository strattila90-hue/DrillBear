# Valósághű kép

**Kérés (tulajdonos):** az egész játékra kellene egy valósághű szűrő, amitől a kép nem tűnik kóddal rajzoltnak.

**Amit a próba mutatott:** a szűrő önmagában keveset segít. A rajzolt hatást két dolog adta, amely a festett kőzetképekre került rá: a kőtömbök vastag, fekete kontúrja és a pixelesen rajzolt kövek, csigák. Ezért a kőzet és a szűrő együtt készült el.

## 1. lépés – kőzet és szűrő (kiadva: v8.21)

**Kőzet**
- A kőtömbök (`js/hd2drock.js`, számok `THEMEDATA.HROCK`) kontúrjából hajszálrepedés, a tömbök tónusából alig látható eltérés maradt.
- A pixelkő és a pixelcsiga megszűnt (`HGND.RULE`, `js/hd2dground.js`). A helyük üres, ezért a gyökerek, kristályok és zárványok pontosan a régi helyükön vannak.
- A mélyben a parázsló zárványok pixeles pluszjele lágy szélű izzó folt lett.
- A festett rétegképek rétegenként 1,4–2-szer nagyobb léptékben látszanak (`GWDATA.LAYER_K`).
- Lassú, foltos tónuseltérés (`GWDATA.MACRO`, `GTX.macro`) takarja, hogy a kép ismétlődik; a világhoz rögzített, az erek és járatok alatt van.

**Fényképes szűrő** (Fúrás, Depó, főmenü háttere; a gombokon és feliratokon nem)
- Színezés: `ui/theme/base.css`, a `html.pho` osztállyal. Elmosás nincs benne, mert a vászonra írt feliratokat is elmosná.
- Lágyítás: csak a gépen, mert a kőzet, a Depó és a főmenü festett kép. Az előre sütött gépkép 0,6 képponttal arrébb, 42%-kal még egyszer rajzolódik (`render/machbake.js`), így a pixelélek megtörnek. A vásznat önmagára másolni tilos: telefonon az volt a legdrágább lépés.
- Sötétebb képszélek: a Fúráson a `THEMEDATA.VIG_A`, a Depóban a `PHO.edge`; a főmenüben eddig is volt.
- Filmszemcse: egyszer elkészülő, 256×256-os csempe (`PHOC.noise`), másodpercenként 12-szer új helyen. „Kevesebb mozgás” mellett áll.
- Számok `data/theme.js` (`PHOTODATA`), szabályok `core/gfx/photo.js` (`PHOC`), rajz `render/photo.js` (`PHO`).

**Teljesítmény:** a szűrő képkockánként három rajzhívás (szemcse, a gép teste és feje), foglalás nélkül. A felbontás-szabályozó (`Gov`) legalsó lépcsőjén és takarékos szinten a lágyítás és a szemcse kimarad, a színezés marad; turbó minőségnél semmi nem fut. Telefonon még nincs mérve.

**Nem változott:** játékmenet, ércek, mentés, gép, felszín.

**Kikapcsolás képkészítéshez:** `localStorage.du_pho = '0'`. Teszt: `tests/v821.js`.

## 2. lépés – felszín (elkészült: v8.22)

**Eltérés a tervtől:** a sárga daru megszűnt (az első javaslat). Az égen lévő vékony vízszintes vonalat nem a hegykép széle okozta, hanem az égszínátmenet két része közti, tört képpontnyi rés (`SKB.grad`): most egy képponttal átfedik egymást. A daru alatti betonlap sötétebb lett, hogy ne váljon el a környezetétől. Hazatéréskor a régi, a képre sosem kerülő égcsempék már nem készülnek el (`SWARM.gpu`).

**Mérés:** szoftveres megjelenítőn a képkocka ideje a régivel azonos (viharban 63,1 → 62,6 ms); telefonon még nincs mérve. Teszt: `tests/v822.js`.

Az alábbi az eredeti terv.

**Amit a próba mutatott** (eldobható másolaton, a játék kódja nem változott): a festett hegy-, erdő-, felhő- és gyepképek jók. A rajzolt hatást a túl erős színezésük és a rájuk, melléjük kóddal rajzolt elemek adják. Új festmény nem kell.

### A) Ég és háttér
- **Fénycsíkok:** a napsütés kemény szélű, ferde sávjai (`HWX.rays`) megszűnnek. A nap saját derengése marad.
- **Hegyek:** a színezés most fehérre égeti a havat (a `GAIN` szorzó után 255 fölé megy). Kipróbált nappali színek (`THEMEDATA.HSKY`): `farL` `#b3c6d8` → `#5f6f82`, `mtL` `#8199b6` → `#46525f`.
- **Erdő:** a rikító zöldből sötét, szürkés fenyőzöld: `pine` `#2f5a34` → `#253326`; a távoli erdősáv párája (`GSDATA.SKY_HAZE_MIX`) `.42` → `.1`. `HAZE` `#c4d3e0` → `#aebccb`, `HAZE_A` {far .6, mt .55, wood .42, pine .1}. Az ég teteje `#3a7fd0` → `#4a7fb8`.
- **Borult ég:** esőben, viharban és hóban most kék, napos ég marad. Helyette szürke felhőréteg a háttéren, az épületek mögött: `a = clamp(eső·0,85 + vihar + hó·0,6; 0; 1)`, a váltással együtt úszik át. Egyszer sülő, 1 képpont széles színátmenet (mint a `SKB.grad`), képkockánként egy `drawImage`.
- **Vékony vízszintes vonal az égen** (laptopon, egyes nagyításoknál): valószínű oka a hegyréteg képének ismétlődő széle a `render/skybake.js` sütésében; a kivitelezéskor ellenőrzöm.
- Az éjszakai színek nem változnak.

### B) Sárga daru
- A LIFT fölötti sárga portáldaru csak dísz: v7.16 óta áll, megépült liftnél a horga sem látszik. A gépet a szürke, sínen járó bakdaru (`js/gantry.js`) követi és fogja, a kettő a képen egymást takarja.
- **Javaslat:** a sárga daru felső része (lábak, gerenda, fülke, ellensúly, horog, jelzőlámpák, a lapos sárga tető) megszűnik. A betonlap, a LIFT talapzata, a rámpák és a tábla marad.
- **Másik lehetőség:** a daru marad, sötét acélra átfestve. Ekkor továbbra is két daru áll egymás előtt.
- Fájlok: `js/pad.js` (Pixi nélküli út is), `js/gfxsite.js` `fPad`, `pre`, `hook`, `data/gfxsite.js` `PAD`. A sütött kép 17,6 m helyett ~1,5 m magas lesz, kevesebb memória kell hozzá.

### C) Talaj
- **Rét a bázison kívül:** a csíkos zöld sávok, pixelfüvek, színes pöttyök, gömbbokrok és tócsák helyére festett rét kerül, benne a földút. A képet a `tools/meadow.py` rakja össze a játék saját gyepképéből (`ground_turf.png`): 10 sor, hátul kisebb és párásabb. `assets/scene/meadow.webp`, 1024×720, ~150 KB. A sorok a mostani sávok parallaxisával mozognak (`HSLAB.PAR`).
- **Beton a bázison:** az egyszínű lap foltos, kopott lesz, hátrafelé sötétedik, a hézagok halványabbak. Kipróbált színek: `PAD` `#6f6a61`, `PADF` `#7a746a`.
- **A talaj alatt:** az áttetsző téglalapok megszűnnek, a hullámos fehér vonal elhalványul (`HSLAB.cut`), a pixelgyökerek megszűnnek (`HGND.RULE` 0. sora üres; más réteg részletei a helyükön maradnak).
- Fájlok: `js/hd2dslab.js`, `data/theme.js` (`HSLAB`, `HGND`), betöltés `render/scene.js` + `data/scene.js`, `sw.js` `A` listája, `tools/meadow.py`.

### Nem változik
Játékmenet, mentés, épületek helye és működése, LIFT, bakdaru, gép, éjszaka, Depó, új szöveg nincs.

### Szélső esetek
- A rét képe még nem töltődött be, vagy hiányzik: addig a mostani sávos talaj látszik.
- Pixi nélkül (tartalék út) a daru, az ég és a talaj ugyanígy változik.
- A dombnál a festett rét a domb saját fűrajzához ér: a két zöldet össze kell hangolni.
- `NaN`, 0 vagy végtelen méret, napszak, nagyítás: a rajz kimarad, foglalás nincs.
- Hó: a hóréteg továbbra is a talaj tetejére kerül.

### Teljesítmény
A talaj most képkockánként több száz apró cellát számol és rajzol. A festett rét ehelyett soronként 1–3 képrajzolás (összesen 10–30). A borult ég egy, a megszűnő fénycsíkok öt rajzhívás. Várhatóan nem lassabb a mostaninál; kiadás előtt a `js/fprof.js` mérésével ellenőrzöm.

### Tesztek
- Új: borultság értéke (napsütés 0, vihar 1, hibás bemenet), a hegyek és az erdő színe a `GAIN` után sem ég ki, a rét sorainak helye és ismétlődése, hiányzó kép, a sárga daru egyik úton sem rajzolódik, a LIFT talapzata megmarad.
- Igazítandó: `tests/hd5.js` (fénycsíkok), `tests/hd603.js`, `tests/hd608.js`, `tests/gfxsurf707.js`.
- Képernyőképek telefonon és laptopon: nappal, este, eső, hó, rét, domb, vasúti udvar, megépült LIFT.

## 3. lépés – amit a felszín bejárása még mutatott (külön terv)

- az épületek lapos, egyszínű oldalfala és teteje (`HSLAB.bld`);
- a gép gőze egymásra tett körökből áll, a műhely kéményfüstje tömör fehér folt;
- a vasúti udvar egyszínű konténerei és sárga daruja, az SG-3 piros-fehér tornya;
- a vulkán, a lávás domb és a Hamuúr alakja.

A promóvideó és az itch.io képei a régi felszínt mutatják; újragyártásuk a felszín véglegesítése után, külön kérésre.
