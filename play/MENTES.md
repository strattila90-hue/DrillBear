# Elmentett Google Play-változat – v7.36

Félretéve: csak a tulajdonos külön kérésére kerül a Play áruházba. Az élő játék (web és GitHubos app) a rendes változat marad.

- Forrás: `7627277` commit (a `main` történetében is benne van)
- Azonosító: `hu.medveapp.drillbear`
- Kész csomag: Mobile build 181. futás, `play` nevű Artifact, `DrillBear-play-7.36-b181.aab`
  https://github.com/strattila90-hue/DrillBear/actions/runs/51285343832
- A GitHub az Artifactot kb. 90 nap után törli. Utána a csomag a fenti commitból újraépíthető (Mobile build, `play` feladat); a verziókód ilyenkor nagyobb lesz, ez a Playnek megfelel.
- Áruházi szövegek: `play/listing/`; képek: `play/screens*`, `play/feature-graphic*`, `play/icon-512.png`
- Teendők a feltöltéshez: `play/CHECKLIST.md`, `play/URLAPOK.md`, `play/ZART_TESZT.md`

A Play-változat csak `PLAY_BUILD=1` mellett készül el; enélkül minden a rendes játékot építi.
