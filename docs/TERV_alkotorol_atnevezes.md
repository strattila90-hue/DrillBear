# Terv: „Az alkotóról” panel és átnevezés DrillBearre

Állapot: jóváhagyva (2026-12-23) az alábbi pontosításokkal. A két rész egy kiadásban menne ki, mert a tájékoztatókban már az új névnek kell állnia.

## A) „Az alkotóról”

**Hely:** a főmenü alján, a Frissítés gomb mellett (a megszűnt Megosztás helyén). Ugyanolyan panel, mint a Mentéseim; a fejezetek koppintásra nyílnak, hálózat nélkül is olvashatók.

| Fejezet | Tartalom |
|---|---|
| Az alkotó | név, elérhetőség, a SA vízjel, a játék neve és verziója, miért M.E.D.V.E. / B.E.A.R. |
| Szerzői jog és név | © 2026 MedveApp Studio™, minden jog fenntartva; DrillBear™ |
| Felhasználási feltételek | mit szabad (játszani, videózni, képet közölni) és mit nem (másolni, módosítva terjeszteni, eladni); a LICENSE rövid változata |
| Adatvédelem | rövid összefoglaló + a teljes `privacy.html` |
| Felhasznált programok és betűk | lásd lent, a licencek teljes szövegével |
| Egészség és biztonság | felvillanó fények, szünet, a „kevesebb mozgás” beállítás |
| Korhatár | hirdetés, vásárlás és csevegés nincs; a hivatalos besorolást a Play kérdőíve adja |
| Felelősség és valósághűség | „adott állapotában”; ismeretterjesztő játék, nem mérnöki eszköz; a törvényes fogyasztói jogokat nem korlátozza |

**Amit közben ki kell javítani (a felmérésben találtam):**
1. Az adatvédelmi oldal azt írja, hogy a játék „nem küld adatot sehová”. A játék azonban a Vercelről vagy a GitHubról töltődik, és az Android-app a GitHubon keres frissítést; ilyenkor ezek a szolgáltatók látják az IP-címet. Ezt le kell írni.
2. A `THIRD_PARTY.md` csak a PixiJS-t sorolja fel. Hiányoznak a betűk (Zilla Slab, IBM Plex Sans, JetBrains Mono, OFL) és az Android-app összetevői (Capacitor és bővítményei, Capgo frissítő). A pontos licencet mindegyiknél a csomag saját licencfájljából veszem át.
3. A fejlesztő neve eltér: az adatvédelmi oldalon „strattila90”, máshol „MedveApp Studio™”. Mindenhol az utóbbi lesz.

**Amit nem írunk ki:**
- **®** csak bejegyzett védjegyhez használható; addig ™.
- **CE-jelölés:** egy ingyenes játékprogramra most nem kell, és nem is tehető rá dísznek. Az EU kiberbiztonsági rendelete (CRA) 2027 decemberétől a kereskedelmi szoftverekre is előírja; ha a játék pénzt fog keresni, ezt akkor újra meg kell nézni.
- **PEGI-szám** csak a besorolás után kerülhet ki. A Play kérdőíve ingyenes.

A szövegek nem helyettesítik az ügyvédi átnézést. Magyar a mérvadó, a többi nyelv tájékoztató fordítás.

**Fájlok:** `data/about.js` (fejezetek, összetevők listája), `js/about.js` (panel), `js/mm2.js` (gomb), `ui/screens/mainmenu.css`, `lang/*.js` (10 nyelv), `privacy.html`, `THIRD_PARTY.md`, `LICENSE`, `index.html`, `sw.js`, `mobile/copy-web.js` (licencfájlok a csomagba), `tests/about.js`.

## B) Átnevezés

**Megváltozik**
- a böngészőfül, a telepített app és az Android-app neve: DrillBear
- a játékon belüli feliratok: fejléc, műhelytábla, műszaki rajz, gép oldala, tanterem, üzenetek, hibajelentés
- README (HU, EN), áruházi szövegek, útmutatók, LICENSE, kiadások címe
- a GitHub-hivatkozások az új tárolónévre
- az exportált mentés fájlneve: `drillbear-mentes-…`
- a README, a poszter és a Play képei mind a 10 nyelven, vízjellel újragenerálva

**Szándékosan marad (különben a játékosok veszítenének vele)**

| Mi | Miért |
|---|---|
| `drillup1…` mentéskulcsok és a mentésfájl belső jelölése | a régi mentések és exportok betöltődnek |
| `hu.strattila90.corequest` alkalmazás-azonosító | különben új appként települne, üres mentéssel |
| `drillup-seven.vercel.app` cím | a böngészős mentés a címhez kötött |
| `CoreQuest.apk` a kiadásokban, az új `DrillBear.apk` mellett | a már telepített appok ezt a nevet keresik frissítéskor |
| `sw.js` gyorsítótár-előtag, belső megjegyzések a kódban | a játékos nem látja; tömeges átírásuk csak ütközne a párhuzamos munkával |

**Hozzád tartozik:** a Ko-fi oldal (`ko_fi: drillup`) címe. Csak akkor írom át, ha ott átnevezted.

## Ellenőrzés
- Régi mentés, régi export és a Mentéseim helyei az átnevezés után is betöltődnek.
- Régi app-verzió megtalálja a frissítést (`CoreQuest.apk` a kiadásban).
- Teszt keresi a megmaradt régi nevet a látható szövegekben, minden nyelven; a fenti kivételek listázva.
- Minden felsorolt összetevőhöz van licencszöveg, és a csomagban is benne van.
- 360×640-es kijelzőn, a leghosszabb nyelven sem lóg ki semmi; teljes tesztfutás.

## Sorrend
1. Átnevezés a kódban és a szövegekben. 2. Az alkotóról panel és a javított tájékoztatók. 3. Képek újragenerálása. 4. Teljes teszt, képek neked, majd külön kérem az élesítést.

## Jóváhagyáskor kapott döntések
1. Nyilvánosan csak a **MedveApp Studio™**, 2900 Komárom (utca nélkül) és a medveapp90@gmail.com szerepel, személyes név sehol. DrillBear™ és MedveApp Studio™ mindenhol ™ jellel, ® nélkül. Az SA-vízjel ezért MS (MedveApp Studio) lett.
2. A főmenü gépe, a relikviák és a depó képe kézzel készült kép alapján készült; a vizuális és művészeti vezető az alkotó volt, a Gemini csak finomított és egységesített.
3. Ko-fi: ko-fi.com/drillbear.
4. Verzióemelés (`VER`, `sw.js` `V`) és `main`-re tétel csak telefonos próba és külön jóváhagyás után.
