# v7.20 telefonos próba (2026-12-20, 8:28) – kiértékelés és terv

> **Állapot:** kapuőri jóváhagyás után megvalósítva a v7.21-ben: P1 és P2 az (a) változattal. P3 nyitott, telefonos próba következik. Main merge csak sikeres próba után, tulajdonos jóváhagyásával.

## 1. Mit mutat a mérés

- **Az összeomlás visszajött.** 0–3:00 egészséges: zuhanás 54 fps, egyéb 74 fps, a depóban 105 fps.
  - A gép +3:00-kor a bázisról (x 94 m) 29–34 m mélyen, meglévő járatban a Tűzheggyel szomszédos x 955 m-ig ment; közben 28–29 fps.
  - +3:21-től 177 ms-os képkockák; +3:26-tól 150–280 ms (5–8 fps), felgyűlt rajzmunka 45–103 ms/képkocka.
  - Utána is lassú maradt: a bázison esőben 13–16 fps, a depóban 41 fps (előtte 105).
- **Réteg:** Canvas2D-raszter (HDFX: felgyűlt rajzmunka kivárása 30–103 ms). Nem a Pixi: „Pixi-világ ki” próba nem javult (58,2 -> 57,4 ms), a beillesztés 0,19 ms. Az (e)-ben egyik elem sem okozza egyedül; a legnagyobb nyereség az 1×-es felbontás (+27 ms), a „felszín és alagutak ki” (+28 ms), a műszerfal-vásznak (+20 ms), a sütött darabok ki (+19 ms) és a részecskék (+19 ms).
- **Nem melegedés:** az akkumulátor 28,8 -> 32,5 °C, Android-hőállapot végig „nincs”. A H1/H2 működik.
- **Nem a v7.20 új kódja:** ugyanez a kép a v7.19-es naplókban is: 2026-12-19 (+6:15, x 0, 26–35 m) és a 130-as futás (+4:05, x 0, 24–30 m). A zsebek a Pixi-ben rajzolódnak (Pixi ki: nincs nyereség), a JS-bontás első tételei között nincsenek. A közös a három esetben a 24–35 m-es sáv (a felszín és az ég még látszik, az A/B-készlet ki van kapcsolva).
- **R1 működik:** induláskor a képkockák 57%-a, a depóban 21% nyugalmi; nyugalomban a napló célja 30 (+6:06). Mozgás közben 0%, ahogy kell.

## 2. Kódban talált erősítő hiba (fej nélkül igazolva)

`HILL.vis(x0, x1)` (`js/hill.js` 18. sor) **mélységtől függetlenül** igaz, ha a nézet a −280…330 m-es sávon kívül van. Az `index.html` `drawF()` ilyenkor `hill = true`:
- a sütött darabok (A, B, C – `WCH.frame` nem fut) és a `TCH` ki vannak kapcsolva; minden járat, kőzetréteg és zseb-részlet képkockánként élőben rajzolódik;
- a világ egy kb. 70 csúcsú domb-útvonallal vágva (`clip`) rajzolódik, akkor is, ha a domb nem látszik.

A naplóban: x 955–1458 m-en 30–34 m-en „sütött darabok: A+B 0, C 0”, állva is. A v7.19-es naplókban x 0-nál ugyanebben a mélységben C 7–12 volt.

Fej nélküli próba (`--x`, `--d`, állva):

| hely | mélység | A/B be | C be |
|---|---|---|---|
| x 0 | 32 m | – | be (12 darab) |
| x 955 | 32 m | ki | ki |
| x 0 | 300 m | be | – |
| x 955 | 300 m | **ki** | – |

A domb csak emel (`HILL.E` 0…180 m), ezért a felszín legmélyebb lehetséges képernyő-helye `Ys + HILL.e0·K`. Ha ez a kép teteje fölött van, a domb nem látszik.

Ez nem magyarázza meg, mi indítja a tartós lassulást (x 0-nál is volt), de a bázistól 330 m-nél távolabb minden mélységben kikapcsolja a v7.15–v7.18 sütött darabjait. A Tűzhegynél ezért sokkal nehezebb a képkocka.

## 3. Második hiba: HAZA a Tűzhegy túloldaláról (napló +5:13–+5:46)

A gép a felszínen x 1040 m-en állt. A HAZA balra, a vulkán felé indul. A `VOL.frame` a forró zónában (`HOT` 40 m) megfelelő páncél nélkül visszatolja x 1040,5-re és `idle`-re állítja. Így 0,3–1 mp-enként H <-> idle váltakozik, és minden H-indulás 14 soros HAZA-állapotképet ír a naplóba. A gép csak úgy jutott haza, hogy lefúrt és a föld alatt ment el a vulkán alatt.

## 4. Javasolt kör (jóváhagyva, megvalósítva a v7.21-ben)

- **P1 – domb-kapu mélységgel (a talált rétegre szabva).** `hill` csak akkor igaz, ha a domb a képen lehet: `HILL.vis(...)` és `Ys + HILL.e0·K > WCHDATA.SURF_PX`. Mélyben így az A/B, a `TCH` és a vágás nélküli réteg-rajz a bázistól távol is fut. A felszíni sávban a dombon (C a dombon) nem változik semmi; az külön kör, mert a C-készlet vágása sík felszínt feltételez.
  - Teszt: `hill` hamis x 955 / 300 m-en, igaz x 955 / 30 m-en; a fej nélküli próba x 955 / 300 m-en `WCH.on`; képernyőkép-összevetés, hogy a domb széle és a rétegek nem változnak.
- **P2 – HAZA a vulkánnál.** tulajdonos döntése kell:
  - (a) a HAZA a túloldalon nem indul el, egy üzenetet ad („a Tűzhegyen át csak … páncéllal; fúrj le és menj alatta”);
  - (b) a HAZA a föld alatt kerüli meg a vulkánt.
  
  Mindkét esetben a HAZA-állapotkép legfeljebb 10 mp-enként íródik.
- **P3 – a tartós lassulás kiváltója:** továbbra is nyitott. P1 után ugyanaz a telefonos próba (bázis 24–35 m sáv, majd a Tűzhegy). Ha összeomlik, az app teljes bezárása és újranyitása ugyanazzal a mentéssel, hogy kiderüljön: folyamat-szintű-e.
- **Megfigyelendő, nem javítandó még:** a Tűzhegy 650 m-es körzetében, 2 m alatt a műszerfal DOM-elemei képkockánként `translate`/`rotate`-et kapnak (`js/gauges.js` `TR`). Az (e) „műszerfal-vásznak ki” +20 ms. A Nyugodt kép kikapcsolja.

Main merge: a v7.20 telefonos próbája nem sikeres (összeomlás), noha az oka nem a v7.20-ban van. Döntés: tulajdonos.
