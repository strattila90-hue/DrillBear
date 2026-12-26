# Terv: tesztfunkciók egy helyen, és tesztelői adatok

Állapot: az **1. lépés kész (v7.74)**; a többi jóváhagyásra vár. Adatbázis még nincs.

## Cél
1. A szétszórt tesztfunkciók egyetlen ablakba kerülnek („Teszt és hibajelentés”). A gombja nem a Beállításokban van (tulajdonosi kérés), hanem szem előtt:
   - **Főmenü:** kerek üzenet-jel a felső sorban, a pénz és a nyelvválasztó között, mindenkinél.
   - **Fúrás nézet:** TESZT gomb a kép bal alsó sarkában, a műszerfal fölött, csak a tesztkóddal játszóknál.
2. A meghívott tesztelők játékadatai maguktól eljutnak a tulajdonoshoz, aki egy jelszavas oldalon látja őket.
3. Aki nem tesztelő, annál a játék továbbra sem küld semmit.

## A) Összevonás
| Most (Beállítások) | Modul | Új helye az ablakban |
|---|---|---|
| Hibajelentés másolása | `js/errlog.js` | **Jelentés** |
| Diagnosztikai napló megnyitása, másolása | `js/dlog.js` | **Jelentés** |
| – (új) szabad szöveges üzenet | | **Jelentés** |
| Diagnosztika futtatása, tartós játék, GPU-bontás | `js/diag.js`, `js/fprof.js`, `js/gpub.js` | **Részletes mérés** (lenyíló) |
| Hibakereső mód (FPS) | `js/perf.js` | **Részletes mérés** |
| Effekt-őr visszaállítása | `js/fxguard.js` | **Részletes mérés** |

- Az FPS-kijelző most ugyanott van, mint a Fúrás nézet TESZT gombja: bekapcsolva a gomb fölé kerül.
- Egy gomb, egy jelentés: verzió, telefon, nyelv, haladás, hibák, napló vége, a játékos üzenete. Másolható vagy megosztható.
- A Beállításokból a tesztgombok teljesen kikerülnek. A mérőmodulok működése nem változik, semmi nem vész el, csak a gombjaik költöznek.
- A Sandbox marad a helyén: az játékmód, nem tesztfunkció.

## B) Tesztelői adatok
**Belépés meghívólinkkel vagy kóddal**, külön tesztváltozat helyett: `https://drillbear.vercel.app/?teszt=T-07`. Az APK-ban a kód az új ablakba írható be. Így mindenki ugyanazt a játékot teszteli, ami később megjelenik.

1. Kérdés: „Elküldhetjük a játékadataidat?” – pontos felsorolással, Igen / Nem gombbal. Nem esetén a játék ugyanúgy megy, küldés nincs.
2. Igen után a képernyőn kis TESZT jel látszik. A küldés az ablakban bármikor kikapcsolható, az eddigi adatok törölhetők.

**Mit küld:**
| Adat | Mikor |
|---|---|
| tesztkód, véletlen telepítés-azonosító, verzió, nyelv, készüléktípus, képernyőméret | munkamenet elején |
| játékidő (s), mélység és rekord (m), pénz (Ft), fejlesztési szintek, üzemanyag, hő, kopás | 60 másodpercenként és kilépéskor |
| események: első fúrás, HAZA, eladás, fejlesztés, törés, kifogyott üzemanyag, 4 000 m, kisfilm kihagyása | amikor történik |
| átlagos képfrissítés, akadások száma, minőségi fokozat | 60 másodpercenként |
| hibaüzenetek, a tesztelő üzenete | amikor történik |

**Mit nem küld:** név, e-mail, helyadat, mentésfájl, más alkalmazások adatai.

**Kapcsolat nélkül:** a tételek a készüléken várnak (legfeljebb 200, a legrégebbi esik ki), és a következő kapcsolatnál mennek el. A küldés hibája soha nem állíthatja meg a játékot.

## C) A tulajdonos oldala (bejelentkezéssel)
- **Áttekintés:** aktív tesztelők, játékidő, visszatérés másnap.
- **Hol hagyják abba:** mélység és játékidő szerint hányan jutottak el az egyes pontokig, és mi volt az utolsó művelet.
- **Tesztelők:** kódonként haladás, készülék, utolsó játék.
- **Hibák:** azonos hibák összevonva, hány embernél, melyik verzióban.
- **Üzenetek:** a tesztelők írásai, mellettük az akkori játékállás.

## D) Műszaki terv
- Új fájlok: `data/teszt.js` (időközök, korlátok, cím), `core/game/teszt.js` (tiszta: kód ellenőrzése, tétel összeállítása és korlátozása, sor, abbahagyási statisztika), `js/teszt.js` (bekötés, küldés), `ui/screens/teszt.js` + `.css` (ablak, hozzájárulás), `teszt/index.html` (tulajdonosi oldal, `noindex`).
- Listák: `index.html`, `sw.js`; az ablak a `js/backnav.js` `STEP` listájába; 12 nyelv.
- Állapot: saját `localStorage`-kulcs, **nem a mentésben**, így mentés átadásával nem terjed.
- Teljesítmény: a mintavétel percenként egyszer fut, a képkocka-ciklusban nincs foglalás.
- Adatbázis: Supabase, EU-s régió. Táblák: `tesztelo`, `munkamenet`, `esemeny`, `uzenet`. A játékban lévő nyilvános kulcs olvasni nem tud; beírni csak érvényes tesztkóddal, méret- és darabkorláttal lehet. Olvasni csak a tulajdonos tud, bejelentkezve.
- Határesetek: hibás vagy lejárt kód, visszaállított óra, `NaN` mélység, két készülék egy kóddal, Sandbox (külön jelölve), felzárkóztatás távollét után.
- Tesztek: kód nélkül és Nem válasznál egyetlen hálózati kérés sem indul; sor túlcsordulása; hibás bemenet; hálózati hiba alatt a játék fut.

## E) Adatvédelem
- `privacy.html` kiegészítése (hu, en): kizárólag a tesztelőkre, önkéntes hozzájárulással.
- A tesztelő legyen legalább 16 éves.
- Megőrzés: a teszt vége után 60 nappal törlés.
- Google Play-csomag: a küldés **ki van kapcsolva**, így az adatbiztonsági űrlap nem változik.

## F) Lépések, mindegyik után megállás
1. Összevonás egy ablakba, közös jelentés, küldés nélkül. Kiadható önmagában.
2. Tiszta szabályok és tesztek (`core/`, `data/`).
3. Adatbázis és küldés, hozzájárulással, próbakóddal.
4. Tulajdonosi oldal.
5. Adatvédelmi szöveg, 12 nyelv, átvizsgálás, meghívók.
