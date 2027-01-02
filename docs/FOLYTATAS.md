# FOLYTATÁS – hol tartunk, hol akadt el, mi a teendő

Emlékeztető a tulajdonosnak és a következő munkamenetnek. Frissítve: 2027. január 2. Minden kiadás után írd át.

## 1. Hol akadt el

**A GitHub számlázási okból zárolta a fiókot, ezért az automatikus kiadás el sem indul.** A hibaüzenet minden futásnál: „The job was not started because your account is locked due to a billing issue.” A kóddal nincs baj, a tesztek helyben sikeresek.

| Hol | Melyik verzió él | Miért |
|---|---|---|
| fő ág (`main`) | **v8.78** (telepítő gomb, WOB-kijelző) | fent van, a teljes tesztsor helyben zöld (2598 sikeres, 0 hibás) |
| `strattila90-hue.github.io/DrillBear` | a `main` tartalma | a GitHub Pages a zárolás alatt is frissül (tesztek nélkül!) |
| `drillbear.vercel.app` | v8.73 (új Műhely-lap) | az `elo` ágat a „Web release” lépteti, az nem indul |
| Android-app, letölthető APK | v8.69 (b325) | a „Mobile build” nem indul |

Ami emiatt vár a Vercel-oldalon: **v8.74** (Légtámasz), **v8.75** (felhők javítása), **v8.76** (eldobott képek helyreállítása), **v8.77** (telefonos nézet „Asztali webhely” módban), **v8.78** (telepítő gomb, WOB-kijelző). Az appban ezeken kívül: **v8.70** (gyorsabb szintváltás és érclapok), **v8.71** (festett géptest), **v8.72** (láncos megfogás, hátsó futómű), **v8.73** (új Műhely-lap).

## 2. Mit kell tenni a GitHubon

Ebben a sorrendben:

1. **Zárolás feloldása – csak a tulajdonos tudja.** GitHub → jobb felül a profilkép → *Settings* → *Billing and licensing*. Az oldal tetején lévő figyelmeztetés írja ki a pontos okot (például lejárt kártya vagy kifizetetlen számla); azt kell rendezni.
2. **Weboldal kiadása:** a repóban *Actions* → bal oldalt *Web release* → *Run workflow* → ág: `main` → *Run workflow*. Kb. 7 perc: lefutnak a tesztek, utána frissül a Vercel-oldal.
3. **Telefonos app kiadása:** *Actions* → *Mobile build* → *Run workflow* → ág: `main`, az „iOS-csomag is” **maradjon kikapcsolva** (az a legdrágább). Kb. 13 perc. Ez magától nem indul el, a `main`-re feltöltés nem elég hozzá.
4. **Ellenőrzés:** mindkét futás zöld; a `drillbear.vercel.app` a legújabb verziót mutatja; a *Releases* oldalon megjelent az új `v8.78-b…` (vagy újabb) kiadás, benne az APK.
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
| **7. Sűrített levegős fúvókák (Légtámasz)** | kész, v8.74: `docs/TERV_fuvokak.md` |

### Folyamatos kanyarodás: javaslat, a tulajdonos jóváhagyására vár
- Tesztelői visszajelzés: „a kanyarodás még nem az igazi”. Mért ok: a gép a kanyarban sokszor megáll marni, és lüktet a sebessége. Terv és mérés: `docs/TERV_kanyar.md`, kipróbált prototípus: `docs/kanyar_proto.patch`, mérőeszköz: `tools/perf/turn.js`.
- Külön hiba ugyanott: kanyar közben megállt gép ugyanarra a nyílra nem indul el.
- A játék kódja nem változott, verzióemelés nincs. Nyitott döntés: az első ív a gép sebességéhez igazodjon-e.
- Január 4-re frissítési csomag van ígérve. A weboldal Pages-címe a zárolás alatt is frissül, a Vercel-oldal és az Android-app csak a feloldás után.

### v8.78, telepítő gomb és WOB-kijelző: a fő ágon, valódi telefonos próbára vár
- Egy tesztelő kérte, hogy legyen belőle app. Már van, csak a webes játék sehol nem mondta: ezért került „Telepítés appként” gomb a főmenübe (`ui/screens/install.js`, tesztek: `tests/v878.js`).
- Javítva: telefonon, mélyen az AUTO gomb az ENERGIA címkére csúszott (`ui/screens/compact.css`).
- A teljes tesztsor helyben zöld (2598 sikeres, 0 hibás).
- A gomb a letölthető APK-ra mutat, az a zárolás miatt még v8.69: az app kiadása után lesz friss.

### v8.77, telefonos nézet „Asztali webhely” módban: a fő ágon, valódi telefonos próbára vár
- A tulajdonos jelezte: telefonon gépes nézetben nyílt meg az oldal. A valószínű ok a böngésző „Asztali webhely” beállítása; utánozva ugyanaz a kép jött ki.
- Kész: `tel.html`, `js/phoneview.js`, próba böngészőben (`tools/perf/phoneview.js`), tesztek (`tests/v877.js`). A hibajelentés Képernyő sorában „asztali webhely mód” áll, ha a játék így fut.

### v8.76, az eldobott képek helyreállítása: a fő ágon, valódi telefonos próbára vár
- Hibajelentésből: háttérbe tétel után fekete gép, csíkot húzó Depó, mert a telefon kiürítette a videokártya memóriáját. A v8.69-ben és a v8.73-ban is benne van.
- Kész: `js/gpuheal.js`, próba valódi összeomlással (`tools/perf/gpucrash.js`), tesztek (`tests/v876.js`).
- Valódi telefonon még nincs kipróbálva; a hibajelentés naplójában a „kép helyreállítva / picture restored” sor mutatja, ha működésbe lépett.

### Kisebb tartozások
- A 3D-modellen (`medve/`) még nincsenek rajta a Légtámasz fúvókái és palackjai (`tools/paint/render.py` `nozzles()`), sem az emelőfülek: x = −13,975 és −1,74 gép-m, a tetőtől 39,5°-ra, a csap sugara 2,32 gép-m (`tools/paint/render.py` `lugs()`).
- A filmek, a főmenü, a tervlapok és a Műhely kis ikonjai még a v8.71 előtti gépet mutatják.
- A festett gép valódi telefonon még nincs kipróbálva (sebesség, színek).
