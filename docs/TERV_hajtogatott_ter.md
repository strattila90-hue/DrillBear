# TERV – hajtogatott tér: a M.E.D.V.E. 01 tömegének és kapacitásának magyarázata

Állapot: **1. lépés (specifikáció) jóváhagyva** (tulajdonos: „Mehet súllyal együtt”); a **2. lépés (számítás és teszt) kész, jóváhagyásra vár.** Kiindulás: v8.14.

## 1. Miért kell
Az 5. szintig a rakomány elfér a gépben, a 6. a határeset. A 7. szinten 500 t érc kb. 185 m³, több, mint az egész gép; a 10. szinten 50 000 t kb. 18 500 m³. A 68 750 tonnás teli gép átlagos sűrűsége sokszorosa a legsűrűbb elemének, az ozmiuménak.

**Cél:** egyetlen, nyíltan kitalált dolog magyarázza a térfogatot és a súlyt is, és a játék számítása ne mondjon ellent a szövegnek.
**Nem cél:** a kapacitás, az árak, a Depó, a vonatok és a mentések átszámolása.

## 2. A magyarázat
A gép raktérfalában lévő idegen lemez negatív energiával (a valódi, de parányi Casimir-effektus felnagyításával) széthajtja a teret: belül nagyobb hely van, kívülről a súlynak csak a töredéke érződik.

Szöveg a Tudás fülre:

> **Hajtogatott tér.** A roncstelepi gép raktérfalában volt egy varratmentes fémlemez, amelyet senki nem tudott elvágni. Belül milliárdnyi hajszálvékony réteg van, köztük a vákuum energiája kisebb a semminél. Elég árammal ez széthajtja a teret: belül csarnoknyi hely nyílik, kívül a raktér ugyanakkora marad, és a súlynak is csak a töredéke érződik. A hatás valódi, Casimir-effektus a neve, de a mérhető ereje parányi. Az ilyen lemez kitalált.

## 3. Megközelítések
| | Mellette | Ellene |
|---|---|---|
| **Hajtogatott tér, a súly is követi (választott)** | egy kitalált elem mindkét gondra; a szöveg és a számítás egyezik | az emelkedés, az esés és a felállítás számai is változnak a 6. szinttől |
| Csak a szöveg | gyors | a játék továbbra is a teljes súllyal számol |
| Összepréselés | egyszerűnek hangzik | a súly megmarad, a szükséges nyomás a Föld közepének sokszorosa |
| Valós kapacitások | teljesen hiteles | árak, Depó, vonatok, mentések átszámolása |

## 4. Képlet (SI)
```
m_kívül = m                          ha m ≤ M0
m_kívül = M0 · (1 + ln(m / M0))      ha m > M0        M0 = 150 000 kg
```
Az M0-nál törés nélkül csatlakozik (ott a meredeksége is 1), és mindig nő: több rakomány mindig nehezebb gép.

| Szint | Üresen most → kívülről | Teli gép most → kívülről |
|---|---|---|
| 5 | 70 → 70 t | 112 → 112 t |
| 6 | 145 → 145 t | 325 → 266 t |
| 7 | 460 → 318 t | 1 210 → 463 t |
| 8 | 1 020 → 438 t | 4 020 → 643 t |
| 9 | 2 300 → 560 t | 16 300 → 853 t |
| 10 | 2 750 → 586 t | 68 750 → 1 069 t |

A teli gép átlagos sűrűsége a test 147 m³-ével számolva (`SHELLDATA`) legfeljebb kb. 7 300 kg/m³, a tömör acélé alatt.

A belső hely kiírásához: `V = rakomány / 2700 kg/m³` (az átlagos kőzet sűrűsége).

## 5. Fájlok
**2. lépés (kész):** `data/fold.js` (`FOLDDATA`), `core/physics/fold.js` (`FOLD.outer`, `FOLD.room`), `tests/fold.js`.

**3. lépés (bekötés):**
- `index.html`: a két új fájl a szkriptlistában; `mass()` a külső tömeget adja, a teljes tömeg `massIn()` néven érhető el. `sw.js`: `A` lista.
- A `mass()`-ból és a `calc().m`-ből él, ezért külön módosítás nélkül követi: emelkedés és haladás, lejtő (`js/hill.js`), esés és fék (`js/tunnels.js`), felállító (`js/hyd.js`), földet érés (`js/touchdown.js`), LIFT kötele (`js/lift.js`), felszínre toló karok (`js/surfpush.js`), feszítőtalpak (`js/uturn.js`), a terhelés kijelzése kN-ban (`js/wob.js`, `js/face.js`).
- `ui/screens/store.js`: a tömeg sora: kívülről érezhető, alatta a teljes belső tömeg. `js/lecture.js` ugyanígy.
- `data/desc.js`, `ui/screens/desc.js`: a leírás; akkor látszik, amikor a raktér vagy a tartály eléri a 6. szintet.
- Műhely raktér-kártya: egy sor a belső hellyel (a 6. szinttől).
- Szövegek 12 nyelven (`lang/*.js`).

## 6. Szélső esetek
- 0, negatív, `NaN`, végtelen tömeg: 0 az eredmény, nem jut ki hibás szám.
- Vegyes szintek (pl. nagy raktér kis motorral): a képlet csak a tömeget nézi, ezért nincs ugrás fejlesztéskor.
- Kifogyott tank: a tér nem csukódik vissza, a rakomány és a súly marad. A 3. lépésben a szövegbe ezért bekerül: egyszer kinyitva úgy marad.
- Túloldal és a mag: a fogyó súly szorzója (`FAR.weight()`) a külső tömegre hat, mint eddig.
- Régi mentés: a mentésben nincs tömeg, ezért nincs mit átváltani.

## 7. Hatás a játékra
- **Nem változik:** a lefelé fúrás tempója (a terhelés aránya számít, nem a kN), a fúrási fogyasztás, a kopás, a kapacitás, az árak.
- **Változik a 6. szinttől:** olcsóbb és gyorsabb emelkedés; a teli gép már nem éri el a feszítőtalpak kb. 6 850 tonnás határát, így a „túl nehéz” figyelmeztetés megszűnik; a könnyebb gép lassabban zuhan; kisebb kN a kijelzőn.
- A teljes játékidőt a `tools/playbot.js` méri a 4. lépésben (cél: 60–100 óra).
- Teljesítmény: egy `Math.log` hívás, nincs memóriafoglalás.

## 8. Lépések, mindegyik végén jóváhagyás
1. Ez a terv – jóváhagyva.
2. Számítás és teszt – kész.
3. Bekötés és szövegek 12 nyelven.
4. Audit: teljes tesztfutás, mérés a végigjátszó programmal; `VER`, `V` és CLAUDE.md a kiadáskor.
