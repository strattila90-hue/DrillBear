# FOLYTATÁS – hol tartunk, hol akadt el, mi a teendő

Emlékeztető a tulajdonosnak és a következő munkamenetnek. Frissítve: 2027. január 1. Minden kiadás után írd át.

## 1. Hol akadt el

**A GitHub számlázási okból zárolta a fiókot, ezért az automatikus kiadás el sem indul.** A hibaüzenet minden futásnál: „The job was not started because your account is locked due to a billing issue.” A kóddal nincs baj, a tesztek helyben sikeresek.

| Hol | Melyik verzió él | Miért |
|---|---|---|
| fő ág (`main`) | **v8.71** (festett géptest) | fent van |
| `strattila90-hue.github.io/DrillBear` | a `main` tartalma | a GitHub Pages a zárolás alatt is frissül (tesztek nélkül!) |
| `drillbear.vercel.app` | v8.69 (ÁLL gomb) | az `elo` ágat a „Web release” lépteti, az nem indul |
| Android-app, letölthető APK | v8.69 (b325) | a „Mobile build” nem indul |

Ami emiatt vár a Vercel-oldalon és az appban: **v8.70** (gyorsabb szintváltás és érclapok), **v8.71** (festett géptest).

## 2. Mit kell tenni a GitHubon

Ebben a sorrendben:

1. **Zárolás feloldása – csak a tulajdonos tudja.** GitHub → jobb felül a profilkép → *Settings* → *Billing and licensing*. Az oldal tetején lévő figyelmeztetés írja ki a pontos okot (például lejárt kártya vagy kifizetetlen számla); azt kell rendezni.
2. **Weboldal kiadása:** a repóban *Actions* → bal oldalt *Web release* → *Run workflow* → ág: `main` → *Run workflow*. Kb. 7 perc: lefutnak a tesztek, utána frissül a Vercel-oldal.
3. **Telefonos app kiadása:** *Actions* → *Mobile build* → *Run workflow* → ág: `main`, az „iOS-csomag is” **maradjon kikapcsolva** (az a legdrágább). Kb. 13 perc. Ez magától nem indul el, a `main`-re feltöltés nem elég hozzá.
4. **Ellenőrzés:** mindkét futás zöld; a `drillbear.vercel.app` a legújabb verziót mutatja; a *Releases* oldalon megjelent az új `v8.71-b…` kiadás, benne az APK.
5. **Takarítás:** a zárolásról szóló figyelmeztetés törlése innen, a `README.md`, `README.hu.md`, `CLAUDE.md` („Actions-költség”) szövegéből és a `.github/workflows/*.yml` fejlécéből.

Amit **nem** szabad: az `elo` ágat kézzel léptetni, mert akkor tesztek nélkül kerülne ki a weboldal.

A zárolás alatt: fejleszteni, menteni, feltölteni lehet; a teszteket helyben kell futtatni (`node tests/par.js 2`), zöld CI-re nem kell várni.

## 3. Mit kell folytatni

A tulajdonos mind a hat tervet képek alapján jóváhagyta, a hetedik az ő ötlete. Részletek: `docs/TERV_gep_muhely.md`, kép: `docs/terv_gep_muhely.jpg`. Mindegyik külön kiadás, előtte és utána sebességméréssel.

| Terv | Állapot |
|---|---|
| 1. ÁLL gomb | kész, v8.69 |
| 2. Együtt mozgó test | kész, v8.69 |
| 3. Festett géptest | kész, v8.71 |
| **4. Láncos megfogás** (heveder helyett) | **ez a következő** |
| **5. Hátsó futómű pontos behúzása** | a 4. után, ugyanabban a kiadásban |
| 6. Új Műhely-lap (mindig a lógó gép, neon kiemelés) | utána; a történetek szövegét a tulajdonos hagyja jóvá |
| 7. Sűrített levegős fúvókák | utolsó; előbb képes terv kell, jóváhagyásra |

### Kidolgozott számok a 4–5. tervhez (gépméter; x előre, y lefelé)
- **Himba és fülek:** a két emelőfül x = −13,98 (fargyűrű) és −1,9 (orrgyűrű); a rácsos gerenda félhossza 5,35, magassága 4,55, a horog fölötte 6,6.
- **A futómű útja felálláskor** (csap `PIN` = [−10,9; 1,42], akna x −11,85…−5,95, y 1,2…1,78; a talpcsap a lánctalp közepétől +1,43 / +0,18):
  1. a lánctalp a gép alá gurul, a talp távolsága 7,6 → 3,45 m;
  2. a hengerekhez hajlik, két retesz rögzíti: (−0,42; 3,45; −90°) → (−2,3; 3,15; θ) → (−8,25; 2,83; θ), θ = atan2(b − 1,42; a + 10,9);
  3. a csap körül, 3,0 m-es sugáron (hypot(2,65; 1,41)) bicskaként csukódik az aknába, θ → 0;
  4. bezár az aknaajtó, a lámpa zöld. Az eddigi ~1 helyett ~2 mp; lefekvéskor visszafelé, lejtőn és félbeszakítva is jónak kell lennie.
- **Érintett fájlok:** `render/shopbay.js`, `data/shopbay.js`, `render/gantry.js`, `data/bay.js`, `tools/bay/render.py` (lánc, fül); `core/physics/erect.js`, `data/erect.js`, `js/hyd.js`, `render/erector.js`, `render/undercarriage.js` (futómű).
- A 3D-modell (`medve/`) is kapjon emelőfüleket, hogy ugyanaz a gép legyen mindenhol.

### Kisebb tartozások
- A filmek, a főmenü, a tervlapok és a Műhely kis ikonjai még a v8.71 előtti gépet mutatják.
- A festett gép valódi telefonon még nincs kipróbálva (sebesség, színek).
