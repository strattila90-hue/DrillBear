# Terv: találkozás Gro'Morral játék közben, 5150 km-en (v7.86)

Állapot: **jóváhagyva; a v7.86 elkészült, tulajdonosi jóváhagyásra vár.** Kiindulás: `TERV_gromor.md` 6/b és `TERV_atvezetok.md` 6. pont. Ahol eltér tőlük, ez az irányadó.

## 1. Mit mértünk a mostani játékban
| Mért adat | 9. szintű gép | 10. szintű gép |
|---|---|---|
| tempó 5140 km-en (külső mag) | 17,8 m/s | 33,1 m/s |
| tempó 5150 km alatt (belső mag) | 10,9 m/s | 24,3 m/s |
| hátralévő út a középpontig (1221 km) | 31 óra | 14 óra |
| kőzetnyomás a teherbíráshoz mérve, 100% / 50% / 10% épségnél | 0,26 / 0,52 / 2,61 | 0,11 / 0,22 / 1,10 |

Gyengébb páncéllal idáig nem lehet eljutni.

Három régi szám emiatt nem maradhat:
1. **„10% alá nem viszi a szerkezetet”:** a 9. szintű gépet 1,0 fölötti terhelésnél a nyomás összeroppantja, ez kb. 26% épségnél következik be. Az új alsó határ **50%** (a középpontban is csak 0,58 a terhelés).
2. **„A vágóél melegedése −10%”:** semmit nem érne. A kőzet itt 5200 °C, a fej 4000 °C fölött már a legnagyobb lassulásnál tart; 10%-kal hűvösebben is ugyanannyi (0,700). Az új hatás a hő okozta **veszteséget** csökkenti.
3. **Szívdobbanás 5140 km-től:** 5–9 percig szólna. Az új kezdet **5148 km**, ez 1–2 perc.

## 2. Menete
1. **5148 km:** lassú szívdobbanás, a repedések vele izzanak; 5150 km-ig erősödik.
2. **5150 km:** a gép magától megáll, a sötétben kinyílik az óriásszem. Megjelenik a „éberség” jelző és a **Csendes fúrás** gomb.
3. **Körök, 10 mp:** 6 mp-ig figyel (az első 1 mp türelmi idő), 4 mp-ig csukott szemmel mozdul.
4. **Átjutás:** a test elhúzódik; jön a 6. és a 7. jelenet, a kristály, majd a fúrás ott folytatódik, ahol abbamaradt.

## 3. Képletek (`core/game/gromor.js`, SI, tiszta függvények)
- **Zaj:** a fej rezgési teljesítménye P = μ · WOB · D/3 · ω. A teljes, automata fúráshoz mérve:
  `N = (WOB / WOB_opt) · (ford / 60)`, 0 és 2 között; álló gépnél 0.
- **Figyelem (A, 0–1):**
  figyel és N > 0,35: `dA/dt = (N − 0,35) / 1,625 s`; minden más esetben: `dA/dt = −1 / 5 s`.
- **Átjutás (p, 0–1):** `dp/dt = 1/T_v + f/T_f`, ahol f a tempó a teljeshez mérve: `f = (WOB/WOB_opt)^0,8`.
  Első találkozás: T_v = 30 s, T_f = 15 s. Rövid változat: T_v = 10 s, T_f = 10 s.
- **A = 1:** omlás. **p = 1:** átjutott.
- A tempóhoz mért p miatt a két gépszintnek egyforma nehéz.

## 4. Mit jelent ez a játékosnak (próbaszámítás)
| Viselkedés | Első találkozás | Rövid változat |
|---|---|---|
| csak áll | átjut, 30 s | átjut, 10 s |
| végig csendes fúrás (N = 0,3) | átjut, 17 s | átjut, 7 s |
| figyeléskor áll, mozduláskor teljes | átjut, 18 s | átjut, 8 s |
| figyeléskor csendes, mozduláskor teljes | átjut, 14 s | átjut, 7 s |
| végig félhangos (N = 0,6), kockázatos | átjut, 13 s, a jelző 77%-ig telik | átjut, 6 s, 77% |
| végig teljes fúrás | omlás 3,5 s után | omlás 3,5 s után |
| túlterhelt fúrás (N = 1,6) | omlás 2,3 s után | omlás 2,3 s után |

## 5. Omlás (nem támadás)
Gro'Mor csak megmozdul, a járat omlik be.
- A gép 200 m-t visszacsúszik; újrafúrni 6–11 s.
- Sérülés 8%, de 50% alá soha nem viszi; ha már alatta van, nem sérül. Horpadás nincs, így ebbe nem pusztulhat bele.
- A = 0, p = 0, a találkozás 5150 km-nél elölről indul.

## 6. Jutalom: a kristály
- Relikvia a Dicsőségfalon, a 12 filmes relikviától külön (azok számlálója és jutalma nem változik). Pénzre nem váltható.
- Tartós hatás, k = 0,25: a hő okozta lassulás és többletkopás negyedével kisebb.
  `tempó = 1 − s_H · min(1, x) · (1 − k)`, `kopás = 1 + w_H · x · (1 − k)`.
- A magban ez **+10,7% tempó** (0,700 → 0,775) és **−19% fejkopás** (4,00 → 3,25). A középpontig kb. 1,4–3 órát takarít meg. Hideg kőzetben nincs hatása.

## 7. Szabályok
- **Később, és a túloldalon fölfelé:** a rövid változat, jelenet és új kristály nélkül. Kész járatban haladva nem indul.
- **HAZA, LIFT, visszafordulás:** mindig működik; a találkozás megszakad, legközelebb elölről indul.
- **Távollét, szünet, menü:** a játék ilyenkor eleve áll, ezért a találkozás is.
- **Magára hagyott gép:** megáll, 30 s alatt kár nélkül átjut, és magától folytatja a fúrást.
- **Kikapcsolt átvezetők:** a jelenetek kimaradnak, a kristály jár.
- **Régi mentés:** aki már látta a 7. jelenetet, vagy 5150 km alatt jár, megkapja a kristályt.
- **Sandbox:** nincs találkozás. **Próbaverzió:** nem ér el idáig.
- **„Kevesebb mozgás”:** nincs rázkódás és lüktetés; a szem és a jelző mutatja a szakaszt.
- **Nem csak színnel:** a jelző a „Figyel” / „Mozdul” szót is kiírja.

## 8. Felépítés
| Fájl | Feladat |
|---|---|
| `data/gromor.js` (van) | az itteni számok (`MEET`) |
| `core/game/gromor.js` | zaj, figyelem, átjutás, sérülés, kristály; tesztelhető, allokáció nélkül |
| `js/gromor.js` | indulás, megállás, omlás, jutalom; `step()` mélységhatár, mint a próbaverziónál |
| `render/gromor.js` | szem és pikkelyfal, előre sütött képből |
| `ui/screens/gromor.js`, `.css` | jelző és a Csendes fúrás gomb (N = 0,3; a játékos WOB-beállítását nem írja át) |
| `audio/gromor.js` | szívdobbanás, moraj |
- **Mentés:** egy új, elhagyható mező, `S.gr = {n: átjutások száma, k: kristály}`.
- **Szövegek:** 12 nyelven.
- **Tesztek:** a 4. táblázat minden sora; 0 fordulat, NaN, hiányzó WOB; sérülés 100%, 55%, 50%, 30% épségnél; túloldal; HAZA közben; régi mentés; kikapcsolt átvezetők; magára hagyott gép.

## 9. Sorrend a jóváhagyás után
Számítás és tesztek → bekötés, kép, hang → teljes átnézés → videó és **teszt APK**. A `main` nem változik.
