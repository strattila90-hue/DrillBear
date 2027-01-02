# FOLYTATÁS – hol tartunk, hol akadt el, mi a teendő

Emlékeztető a tulajdonosnak és a következő munkamenetnek. Frissítve: 2027. január 2. Minden kiadás után írd át.

## 1. Hol akadt el

**A GitHub számlázási okból zárolta a fiókot, ezért az automatikus kiadás el sem indul.** A hibaüzenet minden futásnál: „The job was not started because your account is locked due to a billing issue.” A kóddal nincs baj, a tesztek helyben sikeresek.

| Hol | Melyik verzió él | Miért |
|---|---|---|
| fő ág (`main`) | **v8.72** (láncos megfogás, hátsó futómű) | fent van |
| munkaág (`claude/focused-euler-o13kh0`) | **v8.73** (új Műhely-lap) | kész, a tulajdonos engedélyére vár |
| `strattila90-hue.github.io/DrillBear` | a `main` tartalma | a GitHub Pages a zárolás alatt is frissül (tesztek nélkül!) |
| `drillbear.vercel.app` | v8.69 (ÁLL gomb) | az `elo` ágat a „Web release” lépteti, az nem indul |
| Android-app, letölthető APK | v8.69 (b325) | a „Mobile build” nem indul |

Ami emiatt vár a Vercel-oldalon és az appban: **v8.70** (gyorsabb szintváltás és érclapok), **v8.71** (festett géptest), **v8.72** (láncos megfogás, hátsó futómű).

## 2. Mit kell tenni a GitHubon

Ebben a sorrendben:

1. **Zárolás feloldása – csak a tulajdonos tudja.** GitHub → jobb felül a profilkép → *Settings* → *Billing and licensing*. Az oldal tetején lévő figyelmeztetés írja ki a pontos okot (például lejárt kártya vagy kifizetetlen számla); azt kell rendezni.
2. **Weboldal kiadása:** a repóban *Actions* → bal oldalt *Web release* → *Run workflow* → ág: `main` → *Run workflow*. Kb. 7 perc: lefutnak a tesztek, utána frissül a Vercel-oldal.
3. **Telefonos app kiadása:** *Actions* → *Mobile build* → *Run workflow* → ág: `main`, az „iOS-csomag is” **maradjon kikapcsolva** (az a legdrágább). Kb. 13 perc. Ez magától nem indul el, a `main`-re feltöltés nem elég hozzá.
4. **Ellenőrzés:** mindkét futás zöld; a `drillbear.vercel.app` a legújabb verziót mutatja; a *Releases* oldalon megjelent az új `v8.72-b…` (vagy újabb) kiadás, benne az APK.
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
| 4. Láncos megfogás (heveder helyett) | kész, v8.72 |
| 5. Hátsó futómű pontos behúzása | kész, v8.72 |
| 6. Új Műhely-lap (mindig a lógó gép, neon kiemelés) | kész, v8.73 |
| **7. Sűrített levegős fúvókák** | **ez a következő**; előbb képes terv kell, jóváhagyásra |

### A 7. tervhez (sűrített levegős fúvókák)
- Az ötlet: amikor a hátsó futómű behúzódik, az álló gépet csak a fúrófej tartja; a fej beindulásáig fúvókák tartsák függőlegesben.
- A palackok a gép belsejében vannak, a fúvókák a hátsó gyűrűbe építve, oldalanként kettesével. Saját elnevezés kell, létező cég vagy termék neve nem szerepelhet.
- A számítás alapja a `docs/TERV_gep_muhely.md`-ben. Kód csak a képes terv jóváhagyása után.

### Kiadásra vár: v8.74, az eldobott képek helyreállítása
- Ág: `claude/brave-gates-an6bsv`, a v8.73-ra épül. Hibajelentésből: háttérbe tétel után fekete gép, csíkot húzó Depó, mert a telefon kiürítette a videokártya memóriáját. A v8.69-ben és a v8.73-ban is benne van.
- Kész: `js/gpuheal.js`, próba valódi összeomlással (`tools/perf/gpucrash.js`), tesztek (`tests/v874.js`). Ha közben más kapja a 8.74-es számot, a következő szabadot kell adni neki.
- Valódi telefonon még nincs kipróbálva; a hibajelentés naplójában a „kép helyreállítva / picture restored” sor mutatja, ha működésbe lépett.

### Kisebb tartozások
- A 3D-modellen (`medve/`) még nincsenek emelőfülek: x = −13,975 és −1,74 gép-m, a tetőtől 39,5°-ra, a csap sugara 2,32 gép-m (`tools/paint/render.py` `lugs()`).
- A filmek, a főmenü, a tervlapok és a Műhely kis ikonjai még a v8.71 előtti gépet mutatják.
- A festett gép valódi telefonon még nincs kipróbálva (sebesség, színek).
