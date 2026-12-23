# Terv: „Mentéseim” – több játékhely a főmenüben (kód még nincs)

Kérés: a főmenüben a „Garázs & fejlesztés” helyére „Mentéseim” kerüljön, hogy a sandbox kipróbálása ne veszélyeztesse a rendes játékot.

## Mai állapot
- A sandbox már külön mentés (`js/sandbox.js`: `drillup1_main`, `drillup1_sbx`), de csak a Beállításokban érhető el.
- Rendes játékból egy van; az „Új játék” felülírja. A tartalék mentés (`drillup1_bak`, `_bak2`) közös.

## Mit lát a játékos
- Főmenü: „Mentéseim” gomb. Négy kártya: 1., 2., 3. játék és Sandbox.
- Kártyán: név (átírható), rekordmélység, pénz, gépszint, utolsó játék ideje; az aktív játék kiemelve.
- Gombok: Betöltés; üres helyen Új játék; törlés csak kétlépcsős megerősítéssel, aktív játékot nem lehet törölni.
- Az „Új játék” gomb az első üres helyre indít. Ha nincs üres hely, a Mentéseim nyílik meg: semmit nem ír felül magától.
- Sandboxban a főmenü jelzi a módot, és egy gombbal vissza lehet lépni a rendes játékba.
- A Garázs a játékon belüli Műhelyben marad; a Beállítások sandbox-kártyája a Mentéseimre mutat.

## Tárolás (visszafelé kompatibilis)
- Az éppen futó játék továbbra is a `drillup1` kulcsban van, így a mentés formátuma, a migráció, a Tesztüzem és az export nem változik.
- Félretett játékok: `drillup1_s1`, `_s2`, `_s3`; a sandboxé marad `drillup1_sbx`. Jegyzék: `drillup1_slots` = `{v, act, s:{1:{n,mx,cash,lv,at}, …}}` (a kártyákhoz, hogy ne kelljen a teljes mentéseket beolvasni).
- Első indításkor a mostani játék lesz az 1. hely. Ha éppen a sandbox fut, a `drillup1_main` az 1. hely.
- Váltás sorrendje: mentés, félretétel, visszaolvasás és összevetés, csak ezután kerül be az új játék. Hiba (betelt tárhely) esetén minden a régi marad, és üzenet jelenik meg.
- A tartalék mentés helyenként külön, hogy sérülés esetén ne másik játék töltődjön be. Betelt tárhelynél félretett játékot a program soha nem töröl.
- A beállítások (nyelv, hang, grafika) közösek, váltáskor átkerülnek.

## Fájlok
- új: `data/slots.js` (helyek száma, kulcsok), `js/slots.js` (váltás, jegyzék, kártyák), `tests/slots.js`
- módosul: `js/base.js` (tartalék helyenként), `js/sandbox.js` (a váltás a közös úton), `js/mm2.js`, `ui/screens/mainmenu.js`, `ui/screens/mainmenu.css`, `ui/screens/settings.js`, `index.html`, `sw.js`, `lang/*.js` (10 nyelv)

## Tesztek
Régi mentés átvétele; sandboxból indulás; váltás oda-vissza bájtra azonos játékkal; betelt tárhely minden lépésnél; sérült jegyzék és sérült mentés; törlés; Tesztüzem melletti váltás tiltása; „Új játék” nem ír felül.

## Fő ciklus
Nincs új munka benne; a váltás újratöltéssel jár, mint ma a sandbox.
