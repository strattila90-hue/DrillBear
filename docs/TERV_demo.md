# Terv: ingyenes próbaverzió a weben, teljes játék az itch.io-n

Állapot: **jóváhagyva** (ár: 6 USD, határ: 4 000 m, a régi webes játékosoknál marad a teljes játék). A munkaágon készül.

## 1. Meddig tart a próba
Határ: **4 000 m**, ott kezdődik a gránit, ez természetes megálló. A `tools/playbot.js` mérése (3 futás, tiszta játékidő; a program gyorsabban játszik, mint egy ember):

| Mélység | Elérés |
|---|---|
| 1 000 m | 17–20 perc |
| 2 000 m | 22–38 perc |
| **4 000 m** | **55–59 perc** |
| 10 000 m | 1 óra 41 perc – 1 óra 47 perc |

2 000 m-nél a játékos még alig látta a játékot; 4 000 m-ig belefér a műhely, a depó, az első LIFT és az SG-3 olajkútja (1 200–2 600 m).

## 2. Mi történik a határon
- A gép 4 000 m-nél megáll (egy megkezdett forduló legfeljebb 60 m-rel mehet lejjebb, különben a FEL gombnak nem lenne helye), semmi nem sérül, nem vész el rakomány vagy pénz.
- Kártya jelenik meg: mi vár lejjebb, „Teljes játék” gomb (itch.io-oldal), „Mentés exportálása”, „Játszom tovább”.
- 4 000 m fölött minden korlátlanul megy tovább: fúrás, eladás, fejlesztés, SG-3.
- A kártya csak a határ elérésekor jön elő. A Menüben állandó „Teljes játék” sor van. Játék közben nincs más reklám.
- Zárva a próbában: a Sandbox, mert abból az egész játék elérhető.

## 3. Mentések
- A mentés formátuma nem változik. Próbából a teljes játékba: exportálás, importálás.
- **Régi játékosok:** akinek az átálláskor már van mentése a böngészőben, annál a webes változat teljes marad. A jelzés a böngészőben van (`du_full`), nem a mentésben, így exportálással nem adható tovább.
- 4 000 m alatti mentés importálása a próbában: a program nem tölti be, és megmondja, hogy a teljes játék kell hozzá. A meglévő mentés érintetlen marad.

## 4. Mi kerül az itch.io-ra
Két, egymásra mutató oldal, mert az itch.io-n a böngészős (HTML) oldal csak adományt fogadhat (https://itch.io/docs/creators/html5): ingyenes próba (1.) és fizetős oldal (2., 3.). Szövegek és mezők: `itch/BEALLITASOK.md`.
1. **Próba böngészőben:** ugyanaz, mint a drillbear.vercel.app.
2. **Android (`.apk`):** teljes játék, önfrissítő nélkül (a Play-változat alapján).
3. **Windows (`.zip`):** teljes játék saját ablakban (új: Electron-héj, a GitHub építi).

Ár: 6 USD minimum, a vevő többet is adhat. Szövegek, képek: a `play/` anyagaiból, angolul és magyarul.
A webes csomag 567 listázott fájl, kb. 26 MB; az itch.io korlátja a fórumuk szerint 1 000 fájl és 500 MB, a feltöltés előtt ellenőrizni kell.

## 5. Az ingyenes teljes változat megszüntetése
- A GitHub-tároló most nyilvános: benne van a teljes játék és 324-szer letöltött app. **A tárolót priváttá kell tenni**, különben a próbaverziónak nincs értelme. Ezt a tulajdonos állítja be (Settings → General → Danger Zone).
- Következmény: a már telepített GitHubos app tovább fut, de nem frissül többé. A README-ben lévő letöltési linkek megszűnnek.
- A v7.23 előtti kiadások MIT-licencűek: másolataik jogszerűen terjeszthetők.
- A zár a böngészőben fut, hozzáértő meg tudja kerülni. Ennél erősebb védelem nem cél.

## 6. Megvalósítás (a CLAUDE.md 5. pontja szerint, lépésenként jóváhagyással)
| Fájl | Feladat |
|---|---|
| `data/demo.js` (új) | `LIMIT_M:4000`, a bolt címe, `KEY:'du_full'` |
| `core/game/demo.js` (új) | `DEMOC.left(d,dd,lim)` = megengedett út lefelé, m; `DEMOC.saveOk(max,lim)`; hibás bemenetre 0 / hamis |
| `js/demo.js` (új) | `DEMO.on()`, régi játékos felismerése, határ, importszűrés, Sandbox zárása |
| `ui/screens/demo.js` + `.css` (új) | a kártya és a menüsor |
| `index.html` | a lefelé lépés korlátja a `step()`-ben (`dist`), szkriptlista, `VER` |
| `js/cavegrav.js`, `js/lift.js` | zuhanás és LIFT se vigyen a határ alá |
| `js/backnav.js` | a kártya a `STEP` listába |
| `mobile/copy-web.js` | `window.FULLBUILD=1` a fizetős csomagokban; nélküle próba |
| `desktop/` (új), `.github/workflows/mobile.yml` | Windows-csomag, itch-APK, webes próba zip; nyilvános kiadás helyett csak melléklet |
| `sw.js`, `lang/*` | lista, `V`; új szövegek 10 nyelven |

Szélső esetek: pontosan 4 000 m; nagy lépés vagy háttérből visszatérés a határon át; barlangi zuhanás; `NaN` mélység; betelt tárhely; privát böngészés (nincs mentés, tehát próba); lemondott import.
Teljesítmény: lépésenként egy összehasonlítás, foglalás nélkül.
Tesztek: határ (normál, 0, óriási lépés, `NaN`), zuhanás, LIFT, import, régi játékos, teljes csomagban semmi korlát.

## 7. Sorrend
1. Próbaverzió és tesztek, a munkaágon.
2. Csomagok: webes próba, Android, Windows.
3. itch.io-oldal piszkozatban; a tulajdonos kipróbálja a letöltést és egy vásárlást.
4. **Egyszerre:** itch.io-oldal nyilvános, main frissül próbára, a GitHub-tároló privát.
