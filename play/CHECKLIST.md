# DrillBear™ a Google Play Áruházba

## Mit tölts fel
A `DrillBear-play-<verzió>-b<sorszám>.aab` fájlt. A GitHub Actions „Mobile build” futásának **play** nevű mellékletében van. Azonosítója `hu.medveapp.drillbear`, az első feltöltés után nem módosítható.
A kiadásoknál lévő `DrillBear-….aab` és `.apk` **nem** a Play-be való: önmagát frissíti, ezt a Play tiltja.

| | GitHubos APK | Play-változat |
|---|---|---|
| Azonosító | `hu.strattila90.corequest` | `hu.medveapp.drillbear` |
| Frissítés | az app maga, a GitHubról | a Google Play |
| Frissítés gomb, GitHub-link | van | nincs |
| Mentés | külön tároló | külön tároló; átvitel: exportálás, importálás |

Összerakás kézzel, eldobható másolaton: `cd mobile && npm ci`, majd `PLAY_BUILD=1` mellett `node play-prep.js && node copy-web.js && npx cap sync android`, végül az `android` mappában `./gradlew bundleRelease`. Ellenőrzés: `bash mobile/play-check.sh <fájl.aab>`.

## Lépések
1. Fejlesztői fiók: play.google.com/console, egyszeri 25 USD, személyazonosság-ellenőrzés. Személyes fióknál a jogi név nyilvános.
2. „Create app”: DrillBear™, játék, ingyenes. Play App Signing: maradjon bekapcsolva.
3. *Internal testing*: az `.aab` feltöltése, telepítés a saját telefonra, próba (offline, hang, rezgés, mentés, exportálás, nyelvek).
4. Adatlap: szövegek nyelvenként a `play/listing/<nyelv>/` mappában (az „Újdonságok” mezőhöz: `release_notes.txt`), ikon `play/icon-512.png`, fejléckép `play/feature-graphic…`, telefonos képek `play/screens…/s1–s7.jpg`.
5. Űrlapok: `play/URLAPOK.md`.
6. *Closed testing*: 2023. november 13. után nyitott személyes fióknál legalább 12 tesztelő 14 egymást követő napon át (`play/ZART_TESZT.md`), utána „Apply for production”.

## Frissítés
Minden játékfrissítéshez új Play `.aab` kell. A sorszám (versionCode) a GitHub-futás száma, így magától nő.
