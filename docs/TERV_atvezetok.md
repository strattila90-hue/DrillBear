# Terv: játékbeli átvezetők Maxszal és Linával

Állapot: **a tulajdonos jóváhagyta (a 10. pont négy döntésével és a feliratokkal). Az 1. és 2. lépés kész és jóváhagyott, a 3. (v7.85) elkészült, jóváhagyva.** Alap: v7.83. Forrás: a tulajdonos kilencjelenetes forgatókönyve. A feliratok mind a 12 nyelven: `docs/FELIRATOK_atvezetok.md`.

## 1. Alapelvek
- **Nyolc rövid jelenet** (12–16 mp), a megadott mélység első elérésekor. A kilencedik, az érkezés, a meglévő zárófilm.
- **A nyitó- és a zárófilm megmarad**, továbbra is felirat nélkül. Feliratot csak a játékbeli átvezetők kapnak.
- **A szem motívuma megmarad:** az 5. jelenetben csak a szem látszik a sötétben, a 6.-ban tárul fel Gro'Mor. Egyetlen feje van: szarvas, fogatlan.
- Ez felülírja a v7.16-os döntést („játék közben nincs kisfilm”), de csak ennél a nyolc jelenetnél. A régi, véletlen eseményekhez tartozó kisfilmek kikapcsolva maradnak.
- Beszédhang nincs, csak felirat, zene és zörej.

## 2. Szereplők
- **Max (38), gépész:** olajfoltos overall, barna lámpás sisak. **Lina (35), geofizikus:** hátrakötött haj, világosabb, kékesszürke overall, barna lámpás sisak, kézi mérőműszer.
- Ugyanez a két alak áll a fülkében, a zárófilm létráján és a díjátadón.
- **A gép neve:** magyarul M.E.D.V.E. 01, a többi nyelven BEAR 01. A feliratokban nem szerepel, így a kép és a szöveg nem mondhat ellent egymásnak.

## 3. Jelenetek
| # | Mikor | Mp | Kép | Forgatókönyv |
|---|---|---|---|---|
| 1 | az első fúrásindításkor | 12 | fülke, napfelkelte az ablakban; a gép bezárul; elhalkul a rádió | 3. |
| 2 | 400 m, a mészkő teteje | 12 | emlék: két gyerek a napos kerti homokozóban, lapát, jegyzetfüzet (tulajdonosi kérés: gyerekarcok, barátságos helyszín); egy pillanatra kitágul a barlang | 1. |
| 3 | 35 km, a kéreg alja | 13 | emlék: hangár, árnyékban álló alak; a képernyőn a Föld és egy lüktető gyűrű | 2. |
| 4 | 1200 km | 16 | magmazseb, a gép a csuklónál meghajlik; belül izzó ötvözet, a piros lámpák zöldre váltanak | 4. |
| 5 | 4850 km | 16 | körök a bögre vizén, a szonáron mozgó fal, végül a szem | 5. |
| 6 | 5150 km | 14 | nyílik a hőpajzs; Gro'Mor a mag körül, a gép porszem; elfordul és továbbúszik | 6. |
| 7 | rögtön utána | 16 | a gyűjtőkar befogja a kristályt; beomló járat; a páncélt bevonja a kristály | 7. |
| 8 | 6371 km | 12 | a meglévő átfordulás, elé lebegő csavarkulccsal és a könyvvel | 8. |
| 9 | a túloldali áttöréskor | 48 | a meglévő zárófilm (5. pont) | 9. |

A gyerekkor és a hangár azért emlék, mert új játéknál a 106 mp-es nyitófilm után még két jelenet túl sok volna a fúrás előtt. A 400 méter pedig pont az a mészkő, amelyen gyerekként nem jutottak át.

## 4. Eltérések a forgatókönyvtől, a tények és a játék miatt
| Forgatókönyv | Terv | Miért |
|---|---|---|
| 1200 km-en lépnek az alsó köpenybe | ez a mondat kimarad | az alsó köpeny 660 km-nél kezdődik |
| 4850 km a külső mag pereme | „mélyen a külső magban” | a külső mag 2890 km-től 5150 km-ig tart |
| „ötszáz kilométerrel a cél előtt” | kimarad | 5150 km-ig 300, a középpontig 1521 km van hátra |
| nincs visszaút | „A járat beomlik mögöttünk!” | a HAZA és a LIFT a játékban továbbra is működik |
| két szem egyszerre | szemből kettő, oldalról egy | a jóváhagyott fej szerint |

## 5. A zárófilm módosítása (v7.84)
- Három kezelő helyett **Max és Lina** mászik le és kap oklevelet.
- **Gro'Mor nem üldözi őket:** a gép a beomló járat és a feltörő láva elől menekül, ő közben elvonul.
- A kristály a díjátadón is ott van, de a zárókép csak a könyv (tulajdonosi döntés).
- Marad az esti rét és a könyvvel záruló vég. A reggeli fennsík és a tóparti veranda a most elkészült jelenetek nagy részét kidobná.

## 6. Találkozás a játékban, 5150 km-en (v7.86)
A `TERV_gromor.md` 6/b pontja marad, három változtatással:
- **Farokcsapás helyett omlás:** ha túl zajos a gép, Gro'Mor csak megmozdul. A járat beomlik, a gép kb. 200 m-t visszacsúszik, és kicsit sérül. A gép itt nem pusztulhat el.
- **Pikkely helyett kristály:** a csendes elhaladás után jön a 6. és a 7. jelenet. A kristály relikvia lesz, és tartósan 10%-kal csökkenti a vágóél melegedését (kiinduló érték, játékpróbán pontosodik).
- Amíg ez nincs kész, a 6. és 7. jelenet magától indul 5150 km-en, a melegedés csökkentése nélkül.

A találkozás pontos számai és képletei: `TERV_talalkozas.md` (az ott leírtak az irányadók; jóváhagyásra várnak).

## 7. Szabályok
- **Szünet:** a jelenet alatt áll a fúrás, az üzemanyag, a hő és minden visszaszámlálás. Utána pontosan onnan folytatódik.
- **Csak nyugodt pillanatban indul:** riasztás, forduló, kifogyott tank, omlás, pusztulás, nyitott ablak alatt vár, és utána pótolja.
- **Kihagyás:** gombbal vagy a telefon Vissza gombjával azonnal. Véletlen koppintás nem hagyja ki.
- **Egyszer indul magától** mentésenként. A látott jelenetek a Tudás fülön, a „Jelenetek” sorban újranézhetők.
- **Kikapcsolható** a Beállításokban („Átvezetők”).
- **Távollét:** ha a gép közben több határt lépett át, visszatéréskor csak a legmélyebb jelenet indul, a többi a gyűjteménybe kerül.
- **Régi mentés:** a már elhagyott mélységek jelenetei nem indulnak el, de megnézhetők.
- **Túloldal:** az ottani 5150 km nem indítja újra. **Sandbox:** nem indul magától. **Próbaverzió** (4000 m-ig): az 1. és a 2. jelenet látszik.
- **„Kevesebb mozgás”:** nincs rázkódás és villanás.
- **Felirat:** alul, a biztonságos sávban, sötét alapon; arabul jobbról balra. A név eltérő színű, de a szöveg is kiírja.

## 8. Felépítés
| Fájl | Feladat |
|---|---|
| `data/scenes.js` | mélység (m), hossz (s), feliratok kezdete és vége, kamera |
| `core/game/scenes.js` | tiszta szabály: melyik jelenet esedékes; NaN, ugrás, régi mentés kezelése |
| `js/scenes.js` | indítás, szünet, sorban állás, kihagyás, mentés (`S.ep`, elhagyható mező) |
| `render/scene/*.js` | a jelenetek rajza, jelenetenként; a film meglévő rajzeszközeivel |
| `tools/ep_paint.py` → `assets/story/ep/` `pg cv mg cb sn kt` | festett hátterek, gyerekek, kellékek (tulajdonosi kérés: ne látszódjon rajzoltnak a kódból); nyers képek a tulajdonos Canva-fiókjában, „Sandbox poster” terv, 7 oldal; a kód csak mozgat és világít |
| `tools/ep_crew.py` → `ep.webp` | a felnőtt Max és Lina, a befektető árnyalakja |
| `ui/screens/scene.css` | felirat és gomb kinézete |
| `audio/scenes.js` | morajlás, riasztó, fémhangok |
| `assets/story/ep/` | Max és Lina képei; cél: 250 KB alatt, csak a jelenet előtt töltődik be |

Módosul: `index.html`, `sw.js`, `lang/*.js` (12 nyelv), `js/backnav.js` (Vissza gomb), `ui/screens/settings.js`, `ui/screens/knowledge.js`, `js/farside.js` (középpont), a zárófilm fájljai.

- **Teljesítmény:** fúrás közben képkockánként egyetlen számösszehasonlítás, új objektum nélkül.
- **Hiba esetén:** ha egy kép nem tölt be, a jelenet kimarad, a játék megy tovább.
- **Tesztek:** határ átlépése, 0 m, NaN, ugrás több határon, régi mentés, oldalváltás, sandbox, próbaverzió, kihagyás, szünet alatt változatlan üzemanyag és hő, minden felirat ideje mind a 12 nyelven, képméret.

## 9. Lépések, mindegyik végén jóváhagyás
1. **Állóképek:** Max és Lina, a fülke, és jelenetenként egy kulcskép.
2. **v7.84:** a zárófilm két szereplővel. Videó. – *jóváhagyva*
3. **v7.85:** a nyolc átvezető. Videó és **teszt APK**. – *elkészült, jóváhagyva*
4. **v7.86:** a találkozás a játékban, előtte a számok. Videó és **teszt APK**.

**Teszt APK:** a munkaágról, az itch.io-csomag meglévő építésével készül, zöld tesztek után. Nyilvános kiadás nem lesz belőle, a futás mellékletéből tölthető le. Külön alkalmazásként települ a GitHubról letöltött játék mellé, ezért annak mentését nem látja és nem is írja felül. A `main` ágra csak a tulajdonos kifejezett engedélyével kerül bármi.

## 10. Döntések (mind jóváhagyva)
1. **Gro'Mor békés mindenhol**, a zárófilm üldözése átíródik.
2. **A gyerekkor és a hangár emlék**, 400 méteren és 35 kilométeren.
3. **Marad az esti érkezés és a könyves vég.**
4. **A gép neve** magyarul M.E.D.V.E. 01, máshol BEAR 01.
