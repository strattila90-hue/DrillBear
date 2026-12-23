# Terv v7.39: új kisfilm és történet – „Az utolsó lap” (kód még nincs)

Kérés: a kisfilm készüljön újra a 8 képes forgatókönyvből (lehet benne több jelenet is), időrendben, szép zoomos animációval; legyen a játéknak története; utána verzióemelés.

## Mai állapot
- `js/intro.js`: kódból rajzolt, kb. 32 mp-es film. Az üzenetsáv eltakarja a „Kihagyás” gombot, a film alatt a játék tovább fut, a felirat nem a játék betűjével jelenik meg.
- Kitalált történet és befejezés nincs; van mérföldkő (`js/goals.js`) és valós tudománytörténeti beszámoló (`js/story.js`).
- v7.16 tulajdonosi döntés: játék közben nincs kisfilm (`CUT.OFF`). Ez marad.

## A történet
A szerelő nagyapja könyvéből ismeri a Föld belsejét. Az utolsó lap üres, mert a magnál még senki sem járt. Megálmodja a gépet, megrajzolja, megépíti, elindul. Az utolsó lapot a játékos írja meg.

## A film jelenetei (13 db, kb. 60 mp)
| # | Kép | Felirat | Mozgás |
|---|---|---|---|
| 1 | 1. kép | Nagyapám könyve a Föld belsejéről szól. | lámpa felgyullad, porszemek, közelítés a könyvre |
| 2 | 2. kép | Ezerszer végigjártam ujjal: a tűzhányótól a magig. | láva izzik, füst, kamera a csatornán a magig |
| 3 | új | Az utolsó lap üres. Ott lent még senki sem járt. | lapozás |
| 4 | 3. kép | Aznap éjjel a Föld közepéről álmodtam. | a Föld kinyílik, kamera az izzó magba |
| 5 | 4. kép | Reggelre tudtam, mi kerül arra a lapra. | közelítés az arcra |
| 6 | új | Először csak egy rajz volt. | a tervrajz vonalanként kirajzolódik |
| 7 | új | Aztán acél, szikra és rengeteg éjszaka. | hegesztés, a fúrófej láncon ereszkedik |
| 8 | 5. kép | M.E.D.V.E. 01. Elkészült! (más nyelven B.E.A.R. 01) | végigúszás a gépen, lámpák, csillanás |
| 9 | 6. kép | Hajnal. Sisak fel, irány a létra! | füst, daru, kamera a létrán a fülkébe |
| 10 | 8. kép | A legmélyebb fúrás 12 kilométer. A középpont 6371. | lámpák, mutatók, gombnyomás |
| 11 | 7. kép | Lefelé! | rázkódás, szikra, kövek |
| 12 | új | Kőzet kőzet után, egyre forróbb. | zuhanás a saját kőzetképeken át, mélységmérő |
| 13 | új | Az utolsó lapot te írod meg. | a mag fénye üres lappá válik, cím |

A 8. kép (START) időrendben a 7. (fúrás) elé kerül. A számtáblák és a képkeret nem látszanak.

## A történet a játékban
- „Nagyapa könyve” kártya a Tudás fülön: 11 lap a 11 kőzetréteghez, 12. az utolsó lap (középpont). Lap = kis rajz a réteg saját képéből, cím, 2–3 mondat.
- Lap akkor telik meg, amikor a játékos először eléri a réteget. Jelzés: kis pötty a Tudás fülön, üzenet és megállás nélkül.
- A középpontban a 12. lap mellett gomb: rövid zárófilm (kb. 15 mp). Magától nem indul el.
- A kártyán „Film megnézése” gomb is van.

## Fájlok
- új: `data/film.js` (jelenetek, kameraút, időzítés), `data/book.js` (lapok), `core/film/camera.js` (kamera és idővonal, tiszta számítás), `render/filmfx.js` (rétegek és effektek rajza), `js/book.js` (lapok állapota), `ui/screens/film.css`, `ui/screens/book.js` és `book.css`, `assets/story/*.webp`, `tests/v739.js`
- módosul: `js/intro.js` (csak lejátszó marad, a külső felülete – `on`, `done`, `start`, `end` – ugyanaz), `ui/screens/hud.css` (régi filmstílus ki), `ui/screens/knowledge.js`, `index.html` (szkriptlista, `VER`), `sw.js` (`A`, új `GSTORY_PRE` lista, `V`), `mobile/copy-web.js` (a filmképek az APK-ba), `lang/*.js` (9 fájl), `tests/run.js`, `tests/physics.js`, `tools/shots.js`, `tools/monkey.js`, `README*.md`, `THIRD_PARTY.md` (képek eredete)

## Adatok és képletek
- Jelenet: `{id, s (hossz), im:[rétegképek], cam:[[t, x, y, z], …], cap, fx:[…]}`; a kép koordinátái képpontban (782×508).
- Kamera: `u=(t−t0)/max(t1−t0,1e-6)`, `e=u²(3−2u)`; hely `p=p0+(p1−p0)·e`, nagyítás `z=z0·(z1/z0)^e`. Lépték `max(w/782, h/508)·z`, a hely úgy korlátozva, hogy a kép mindig kitöltse a keretet.
- Mélységmérő (12. jelenet): `d=d0·(R/d0)^e`, `d0=10 m`, `R=6 371 000 m`.
- Lapok: `n = a LY tábla alsó határai közül hányat ért el S.max` (m); a 12. lap `S.max ≥ 6 371 000 − 50 m`, mint a „Föld középpontja” mérföldkőnél.
- Mentés: `S.bk` = az utoljára megnézett lapszám (csak a pöttyhöz). A megtelt lapok `S.max`-ból számolódnak, ezért régi mentésben is azonnal megvannak.

## Különleges esetek
- Kép nem töltődött be: a film kimarad, a játék ugyanúgy indul.
- Háttérbe tett app: a film ideje megáll (képkockánként legfeljebb 0,1 mp-et lép).
- Csökkentett mozgás: nincs rázkódás és villanás, áttűnéssel vált.
- Elnémított vagy még zárolt hang; álló, fekvő, tablet, asztali méret; arab írásirány; leghosszabb német és hindi felirat.
- A film alatt a játék áll, az üzenetsáv nem látszik, a „Kihagyás” mindig szabad. Koppintás: következő jelenet.
- Régi játékosnál a film nem indul magától (Beállítások és a könyv kártyája).

## Teljesítmény
Egy vászon, legfeljebb 2× képpontsűrűség; képkockánként 1 háttér, ≤ 6 réteg, ≤ 80 részecske előre lefoglalt `Float32Array`-ből; új objektum nem jön létre. A játéktér a film alatt nem rajzolódik. Képek: kb. 1–1,5 MB, csak a filmhez töltődnek a memóriába, utána felszabadulnak.

## Tesztek
Kameraút minden képarányban a képen belül; idővonal hézagmentes, sorrend 1–13; felirat mind a 10 nyelven; lapok a rétegtáblával egyeznek; 0 m, határ, középpont, `NaN`; régi mentés; képlisták (`sw.js`, APK) és a mappa egyezik; régi játékosnál nincs automatikus indulás; hiányzó képnél a játék elindul.

## Kiadás
v7.39, `drillup-v273`. Teljes tesztfutás párhuzamosan és sorban is, utána weboldal és APK – külön jóváhagyással.
