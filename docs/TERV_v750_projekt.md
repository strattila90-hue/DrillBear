# Terv: távollét, beomlás, kötbér, liftállomás (a lista 4. pontja, K1–K6)

Állapot: **jóváhagyva (2026-12-24), a 10. pont mind az öt döntése a javaslat szerint.** Alapja a `docs/TERV_v719.md`, a mai játékhoz igazítva.

## 1. Mi van már kész a régi K1–K6-ból

| Pont | Ma | Ebben a körben |
|---|---|---|
| K1 beomlás, liftállomás | csak lassú benövés van (`js/aging.js`, 2 óra, csak a bázison töröl) | **kell** |
| K2 HAZA daruval | kész: csörlő (`js/winch.js`, 3–10 mp, üzemanyag nélkül) | nem kell |
| K3 jelentés táblaírón | nincs | javaslat: kimarad (fölösleges plusz információ) |
| K4 végigjátszás mérése | nincs | **kell**, a határidő száma ebből jön |
| K5 projektóra, határidő, kötbér | nincs | **kell** |
| K6 mentések a főmenüben | kész: 3 hely + Sandbox (`js/slots.js`) | nem kell |

## 2. Liftállomás (ez készül először, mert a beomlás erre épül)

- Minden új 1 km-es mélységi lépcsőnél a gép helyén állomás keletkezik. Mentésben: `S.cp = [[x, mélység], …]`, legfeljebb 16; ha betelt, a legsekélyebb esik ki.
- Az indítóállásról a daru leengedi a gépet a választott állomásra: a csörlő (`WIN`) fordított irányban. Ideje ugyanaz a képlet: `T = clamp(3 + Δmélység/450; 3; 10)` mp. Üzemanyag nem fogy.
- Érkezéskor a gép egy rövid, saját kamrában áll (egy járatszakasz, a gép hossza + ráhagyás), így nem kőzetbe kerül és nem esik.
- Kezelés: ha van állomás, az indítóálláson a LE gomb kis választót nyit (legmélyebb állomás / új akna innen). Más jelzés nincs.
- Szélső esetek: állomás barlangban, lávatóban vagy a pálya szélén (ott nem keletkezik); Sandbox; régi mentés `S.cp` nélkül (a rekordmélységnél egy állomást kap, ha elérte az 1 km-t).

## 3. Beomlás

- Egy járatszakasz `LIFE_S = 600` s után beomlik, ha a gép közben nem járt benne. Újra belépéskor az óra elölről indul.
- **Az idő csak futó játék közben telik** (eltérés a régi tervtől, amely a távollétet is beszámította): kikapcsolt telefonnál nem tűnik el semmi.
- Nem omlik be: a gép saját szakasza, a gép 50 m-es körzete, zuhanás közben a gép alatti akna, a liftállomás kamrája, valamint a hazaút alatt semmi.
- A beomlás valóban töröl az `S.tn`-ből, 1 mp-es ütemben, egyszerre legfeljebb 4 szakaszt.
- Látvány: az utolsó 2 percben a járatfal repedezik és halványul (a meglévő öregedési lépcsőkkel). Omláskor porfelhő és moraj, ha a képen vagy 300 m-en belül van. Külön üzenet és jelzés nincs.
- A „Járatok benövése” beállítás megszűnik (a mentett érték marad, nem használt); Sandboxban választható a „soha”.
- Teljesítmény: a sütött darabok követése (`WCH.track`) ma a lista rövidülésekor az egész B/C-készletet kiüríti. Célzott törlés kell (`WCH.drop(szakasz)`), különben minden omlás akadna.
- Tiszta logika: `core/terrain/collapse.js` (`due(kor, élettartam)`, `safe(szakasz, gép, sugár)`), adatok: `data/collapse.js`. NaN, 0 és negatív kor: nem omlik.

## 4. Végigjátszás mérése

- `tools/play/bot.js`: a játék szimulációját rajz nélkül hajtja, egyszerű szabályokkal (tankol, elad, a legolcsóbb szükséges fejlesztést veszi, hőhatárnál visszafordul).
- Három profil: alkalmi (napi 2 × 15 perc), rendszeres (1 óra), elszánt (3 óra).
- Eredmény: hány valós nap a Föld közepe, és mennyi a napi bevétel az egyes szakaszokban. **A határidő számát addig nem mondom meg.**

## 5. Projektóra, határidő, kötbér

- Projektnap = a telefon órájának 24 órája. Mentésben: `S.pc = {t0, t, last, dl}` (indulás, eltelt idő, utolsó látás, határidő; s).
- **Távollét:** egy kihagyásból legfeljebb 48 óra számít: `Δt = clamp(most − last; 0; 48 h)`. Visszaállított telefonóra (negatív különbség) 0-t ad.
- **Határidő:** az alkalmi profil mért ideje × 1,3, egész napra kerekítve. Induláskor a mentésbe rögzül.
- **Kötbér** lejárat után naponta: `K_n = min(0,6; 0,2 + 0,05·(n − 1)) · B`, ahol `n` a késés napja, `B` az utolsó 7 projektnap átlagos napi bevétele (`S.inc`, 7 elemű gyűrű).
- Alsó korlát: a levonás után legalább egy teli tank és egy teljes javítás ára megmarad, tehát a játékot nem lehet emiatt elveszíteni. Bevétel nélkül nincs levonás.
- Távollét alatt legfeljebb 2 nap kötbér gyűlhet; visszatéréskor egy összegben vonódik le, egy üzenettel.
- Kijelzés: a Depóban egy sor („12. nap · 18 nap a határidőig”, lejárat után „kötbér: −X Ft/nap”). A Fúrás képernyőre nem kerül semmi.
- Sandboxban nincs határidő és kötbér. Meglévő mentés az 1. napon kezd, teljes határidővel.
- Tiszta logika: `core/game/contract.js`, adatok: `data/contract.js`.

## 6. Mentés

`VER` 8 → 9, `MIG[8]` (többször futtatva is ugyanaz az eredmény): `S.cp`, `S.pc`, `S.inc` pótlása. A régi mentések betölthetők maradnak.

## 7. Érintett fájlok

- Új: `core/terrain/collapse.js`, `data/collapse.js`, `js/collapse.js`, `js/liftst.js`, `core/game/contract.js`, `data/contract.js`, `js/contract.js`, `tools/play/bot.js`, `tests/v750.js`.
- Módosul: `js/aging.js` (a beomlás átveszi), `js/winch.js` (leengedés), `js/wchunk.js` (célzott törlés), `js/base.js` (`MIG[8]`), `js/tunnels.js` (index a törléshez), a Depó felülete, beállítások, `index.html` és `sw.js` listák, mind a 10 nyelv.

## 8. Tesztek

- Beomlás: 599 / 601 mp, újrabelépés, védett körzet, zuhanás, üres és 3000 elemű lista, NaN, háttérben töltött idő nem számít.
- Liftállomás: lépcsők, 16-os korlát, leengedés, utána HAZA; tiltott helyek.
- Kötbér: 1., 9., 100. késési nap, 0 bevétel, alsó korlát, 7 nap távollét, visszaállított óra.
- Mentés: v8 → v9 kétszer futtatva, sérült mezők.
- Képkockánkénti foglalás nincs; 3000 szakasznál az omlás-ütem mérése.

## 9. Sorrend (minden lépés végén megállás és próba-APK)

1. Liftállomás
2. Beomlás
3. Végigjátszás mérése, a számok jóváhagyása
4. Projektóra, határidő, kötbér

## 10. Döntések

1. Beomlás: 10 perc, csak futó játék közben (javasolt), vagy a távollét is számítson?
2. Távollét a határidőnél: legfeljebb 48 óra számít kihagyásonként (javasolt), vagy minden nap?
3. Kötbér: a napi bevétel 20%-ától naponta +5 százalékpont, legfeljebb 60%, alsó korláttal – megfelel?
4. Időgyorsítás: normál játékban legfeljebb ×60, a gyorsabb csak Sandboxban (javasolt)? Enélkül a határidőnek nincs tétje.
5. Jelentés táblaírón: kimarad (javasolt)?

## 11. Tulajdonosi módosítások (2026-12-24) – ezek felülírják a fentieket

1. **Szünet** (kész, `js/pause.js`): háttérben, a Szünet gombnál és más lapon a gép és a hangja áll, visszatéréskor folytatja; kihagyott idő nem fut le utólag. A bázis épületei dolgoznak.
2. **Beomlás** (kész): 3 óra játékidő (`CLPDATA.LIFE_S`). Mérés: 200, 1500 és 3000 szakasznál a képkocka ideje azonos, tehát a hosszabb határ nem lassít. Az utolsó 15 percben repedezik; a gép orrának és farkának 12 m-es körzete védett (50 m-nél az omlás sosem látszana). A kor a játékórán jár (`S.pl`), a bejárás újraindítja. Fájlok: `core/terrain/collapse.js`, `data/collapse.js`, `js/collapse.js`, `js/aging.js`, `render/shock.js` (durranás, puffanás).
3. **Nincs időgyorsítás normál játékban.** A zuhanás érzete a mai ×60-as beállításé. A gyorsaságot a fúrófej adja: a kezdő fej a mai ×1, a legjobb különleges fej a mai ×60–70 megfelelője.
4. Liftállomás minden új kilométernél, a daru leenged.
5. Végigjátszás mérése -> határidő.
6. Határidő, kötbér: egy sor a Depóban; 20% + 5 pp/nap, legfeljebb 60%; teli tank és teljes javítás ára mindig marad; Sandboxban nincs; kihagyásból legfeljebb 48 óra számít.
7. Táblaírós jelentés kimarad.
8. HAZA / Felszín: átmeneti animációval egyből a felszínre.
9. A durranás és a puffanás meg is legyen rajzolva, ne csak szóljon.

Minden lépés után megállás és próba-APK; fő ág és éles csak telefonpróba után, engedéllyel.

## 12. A 3. lépés állapota: a tempót a fúrófej adja
- Szó szerint a mai ×1 a kezdő fejjel 12 m/óra lett volna; a tulajdonos döntése: kezdő fej ~1 m/s, legjobb különleges fej ~65 m/s, közte szintenként ×1,59 (`data/pace.js`).
- `v = v_fej · f_kő · f_telj · mod` (`core/physics/pace.js`): kemény kőzetben lassabb, gyengébb meghajtással lassabb.
- Üzemanyag: a motor időre fogyaszt, ezért a kezdő gép egy tankkal kb. 4× messzebb jut; a kopás és a hozam méterenként változatlan.
- Időgyorsítás csak Sandboxban (×1, ×10, ×60 a normál tempóhoz képest); a mentésekben lévő `S.set.sc` normál játékban hatástalan.
- Mérve: minden fejjel végigérnek a kanyarok (legjobb ~4 s, közepes 7–9 s, második szint ~26 s).

## Végigjátszás mérése (v7.59, tools/playbot.js)
Tiszta játékidő a megadott mélységig, két világ (7-es és 21-es mag) átlaga; 1350 km-től egy világ (7-es), a mentett szintekkel folytatva:

| Mélység | Játékóra |
|---|---|
| 1 km | 0,3 |
| 10 km | 1,6 |
| 100 km | 9 |
| 410 km | 22 |
| 1000 km | 64 |
| 2890 km | 176 |
| 5150 km | 232 |
| 6371 km | 288 |

Összesen kb. 1090 út (322 + 764, két egymáshoz illesztett mérésből), elveszett gép 0. A 9-es szintből csak a tank kellett (a páncél 8-as szintje a középpontig bírja).
Határidő: alkalmi játékos (napi 0,5 óra) 576 nap × 1,3 = 749 nap. Rendszeres (napi 1 óra): 288 nap. Elszánt (napi 3 óra): 96 nap.
Tulajdonosi döntés (v7.61): a határidő 375 nap (napi 1 óra × 1,3), és a 7-es szintű tartálytól teli tank helyett egy teljes út üzemanyagának ára marad meg.
Megkötés: a program nem áll meg gondolkodni, viszont nem is ügyeskedik (minden út a tele raktárig tart).
