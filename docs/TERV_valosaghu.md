# Valósághű kép

**Kérés (tulajdonos):** az egész játékra kellene egy valósághű szűrő, amitől a kép nem tűnik kóddal rajzoltnak.

**Amit a próba mutatott:** a szűrő önmagában keveset segít. A rajzolt hatást két dolog adta, amely a festett kőzetképekre került rá: a kőtömbök vastag, fekete kontúrja és a pixelesen rajzolt kövek, csigák. Ezért a kőzet és a szűrő együtt készült el.

## 1. lépés – kőzet és szűrő (jóváhagyva, elkészült)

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

**Kikapcsolás képkészítéshez:** `localStorage.du_pho = '0'`. Teszt: `tests/v820.js`.

## 2. lépés – felszín (nincs jóváhagyva)

A bakdaru sárgája, az égi fénycsíkok és a fenyves még rajzoltnak hat. Külön terv és jóváhagyás után.
