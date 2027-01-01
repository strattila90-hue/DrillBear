# Önálló mobil app (Android APK / iOS)

Ez a mappa a játékot **önálló, internet nélkül is futó** natív appba csomagolja ([Capacitor](https://capacitorjs.com)).
A Play-es TWA-val ellentétben itt minden fájl az appban van, nem kell hozzá a Vercel-oldal.

A webes fájlokat (`index.html`, `js/`, `ui/`, `lang/`, ikonok) a `copy-web.js` másolja be a `www/` mappába; a fájllistát a `sw.js` `A` és `LANG_PRE` listájából veszi.
Új modul felvételekor tehát elég a `sw.js`-t bővíteni (ezt a web miatt amúgy is meg kell tenni).

## APK letöltése
Közvetlen link (mindig a legújabb): **https://github.com/strattila90-hue/DrillBear/releases/latest/download/DrillBear.apk**
(A kiadás oldala: https://github.com/strattila90-hue/DrillBear/releases/latest)
Telefonon: töltsd le → nyisd meg (értesítés, vagy Fájlok → Letöltések) → engedélyezd az „ismeretlen forrásból való telepítést” → Telepítés.

Minden `main`-re kerülő játékváltozásnál a GitHub Actions („Mobile build”) magától új kiadást készít (`v<VER>-b<sorszám>`), benne az APK és a `web-b<sorszám>.zip` frissítőcsomag. Előtte lefut a teljes tesztsor (`.github/workflows/tests.yml`); hibás teszttel nem készül kiadás.
A feltöltést a `mobile/release.js` végzi: a kiadás csak akkor lesz a „legfrissebb”, amikor az APK is fent van és ép, addig a fenti link és az appok az előző kiadást látják. Átmeneti GitHub-hibánál magától újrapróbálja; ha végleg elbukik, a hibás feladat újraindítható (Actions → Re-run failed jobs).

## Frissítés a játékon belül
**Automatikusan** (a csomagot előbb kézzel kell elkészíttetni: Actions → „Mobile build” → Run workflow a `main`-en, vagy `v*` címke): induláskor (és visszatéréskor legfeljebb 6 óránként) az app a háttérben megnézi a legújabb kiadást, letölti az új `web-bN.zip` csomagot, és a **következő indításkor** azzal indul (játék közben nem szakít meg). Kézzel azonnal is lehet:

Menü → **Frissítés** gomb (rajta a verzió és a csomagszám, pl. `v5.18·12`):
1. megnézi a GitHub legújabb kiadását (`releases/latest`),
2. ha abban nagyobb sorszámú `web-bN.zip` van, letölti, és újraindítja vele a játékot – **a mentés megmarad**, újratelepítés nem kell.
Ha az új csomag nem indulna el rendben, a frissítő (Capgo updater, statisztika-küldés kikapcsolva) magától visszaáll az előzőre.

Új APK csak akkor kell, ha a natív keret változik (új Capacitor-plugin, ikon, jogosultság) – ilyenkor kézzel kell telepíteni.

### Saját aláíró kulcs (ajánlott, egyszer kell)
Kulcs nélkül a CI **debug** APK-t készít: telepíthető, de minden fordítás más kulccsal készül, ezért frissítéskor a régi appot előbb el kell távolítani (**a mentés is törlődik**, előtte: Menü → Beállítások → Adatok → Exportálás).
Állandó kulccsal az új APK egyszerűen felülírja a régit, és a mentés megmarad:

```
keytool -genkeypair -v -keystore corequest.keystore -alias corequest -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 corequest.keystore > corequest.keystore.b64      # macOS: base64 -i corequest.keystore
```
GitHub → Settings → Secrets and variables → Actions → New repository secret:

| Secret | Érték |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | a `corequest.keystore.b64` tartalma |
| `ANDROID_KEYSTORE_PASSWORD` | a keystore jelszava |
| `ANDROID_KEY_ALIAS` | `corequest` |
| `ANDROID_KEY_PASSWORD` | a kulcs jelszava (ha ugyanaz, elhagyható) |

A keystore-t és a jelszót mentsd el biztos helyre – ha elveszik, a már telepített appot nem lehet frissíteni.
Ezzel a kulccsal a CI egy `.aab`-t is készít, ami **közvetlenül feltölthető a Google Play-be** (a TWA helyett is használható; a csomagnév ugyanaz: `hu.strattila90.corequest`).

## iOS
Az Apple nem engedi az APK-hoz hasonló szabad telepítést, ezért három út van:

| Út | Költség | Mit kapsz |
|---|---|---|
| **Főképernyőhöz adás (PWA)** – Safari → Megosztás → „Főképernyőhöz adás” | ingyenes | teljes képernyős, offline is működő app az ikonnal; ez a legegyszerűbb |
| **Sideload** – a `DrillBear-unsigned.ipa` (csak kézi indításra készül: Actions → „Mobile build” → Run workflow, majd `ios` artifact) telepítése [Sideloadly](https://sideloadly.io) vagy [AltStore](https://altstore.io) segítségével, saját Apple ID-vel | ingyenes | valódi natív app; ingyenes Apple ID-vel 7 naponta újra kell aláírni (AltStore ezt automatikusan teszi) |
| **App Store / TestFlight** | Apple Developer Program, 99 USD/év | rendes terjesztés; Mac + Xcode: `npm ci && npm run sync`, majd `npx cap open ios` → Signing & Capabilities → Team → Product → Archive |

## Helyi fejlesztés
```
cd mobile
npm ci
npm run sync            # web-fájlok bemásolása + cap sync
npx cap open android    # Android Studio
npx cap open ios        # Xcode (csak macOS)
npm run assets          # ikonok/indítókép újragenerálása az assets/ mappából
```

## Natív sajátosságok
- Service worker nem fut az appban (nincs rá szükség, minden fájl helyben van).
- A natív kiegészítést a `shim/native-app.js` adja (csak az appba kerül): frissítés, rezgés (Haptics), megosztás (Share), mentés-exportálás fájlba (Dokumentumok/DrillBear + megosztás), a böngészős teljes képernyő kikapcsolása.
- A kijelző játék közben nem alszik el (Android: `FLAG_KEEP_SCREEN_ON`, iOS: `isIdleTimerDisabled`).
- Csak álló tájolás; az Android vissza-gomb a játék menüjét nyitja (a `js/native.js` kezeli).
- A mentés az app saját tárolójában van, külön a böngészőétől: átvitelhez Exportálás / Importálás.

## Frissítés (v5.21-től)
- **Automatikus:** az app induláskor, visszatéréskor, a hálózat visszatértekor és játék közben 5 percenként megnézi a legújabb kiadás leíróját (`latest.json`, tartalék: GitHub API). Az új játékcsomagot (`web-bN.zip`) a háttérben letölti, és a nyugvó főmenüben vagy a háttérben csendben átvált rá. A letöltés százalékát és a hiba okát a főmenü alján lévő sáv mutatja (`ui/screens/update.js`); hiba után 30 mp, 1, 2, 4 perc múlva újra próbálja. A mentés megmarad.
- **Kényszerített:** a `mobile/update-policy.json` két számot tartalmaz. Ennél régebbi játékcsomag (`minWeb`) vagy app (`minApk`, APK versionCode = build-sorszám) nem indul frissítés nélkül. A CI ebből `policy-w<minWeb>-a<minApk>.txt` fájlt tesz a kiadásba, az app ennek a nevét olvassa. 0 = nincs kényszer.
- **Az app (APK) önálló frissítése:** az `ApkUpdater` natív bővítmény letölti az új `DrillBear.apk`-t (szakadás után folytatja, a végén SHA-256-tal ellenőrzi, leíró: `apk.json`), és megnyitja az Android telepítőjét. Első alkalommal engedélyezni kell: „Telepítés ismeretlen forrásból”. A Frissítés gomb felajánlja, ha a játék már friss, de az app régebbi.
- **Magától is (v7.70-től):** ha egy kiadásban a natív rész újabb (`native-…-b<N>.txt`), az app Android 12-től a háttérben letölti az új APK-t, és amikor kilépsz az appból, csendben telepíti (`ApkUpdater.fetch` / `commit`, `UPDATE_PACKAGES_WITHOUT_USER_ACTION`). Ehhez egyszer engedélyezni kell az „ismeretlen forrásból telepítést”. Ha ez nem lehetséges (régebbi Android, nincs engedély, a telefon jóváhagyást kér), a játék verziónként egyszer rákérdez. A Play-változatba nem kerül be.
- **Aláírás (fontos az APK-frissítéshez):** az Android csak akkor telepíti az új APK-t a régire, ha ugyanazzal a kulccsal van aláírva. Ehhez egyszer add meg a GitHub Secrets-ben: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`. A workflow ekkor release-kulccsal ír alá. Secret nélkül minden build más debug-kulcsot kap, és az APK-frissítés „nincs telepítve” hibával áll meg. A játékcsomag (web) frissítése ettől függetlenül működik. A kulcsot soha ne tedd a repóba.

## Google Play-változat
Külön AAB `hu.medveapp.drillbear` azonosítóval, önfrissítés nélkül (`PLAY_BUILD=1`, `play-prep.js`, `android/app/src/play`). A „Mobile build” futás **play** mellékletében van. Lépések: [`play/CHECKLIST.md`](../play/CHECKLIST.md).
