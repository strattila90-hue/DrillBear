# Terv: rövidebb út, sűrűbb történet, Gro'Mor korai jelei, napi visszatérés

Állapot: az 1. lépés kiadva (v7.97, mért út a középpontig 91 óra), a 2. lépés kiadva (v7.98), a 3. lépés kiadva (v7.99), a 4. lépés kész, kiadásra vár (v8.00). Alap: a tulajdonos 80 órás tempó- és mérföldkő-táblája (60–100 órás sáv).

## 1. Mi viszi el most az időt (mérés: `tools/playbot.js`, 7-es mag)
| Kiindulás | Most, km/ó | Az utak vége | Fúrás aránya az időből |
|---|---|---|---|
| 100 km | 13,6 | tele raktár | 79% |
| 1000 km | 11,1 | tele raktár | 79% |
| 2900 km | 11,6 | tele raktár | 53% |
| 5200 km | 19,0 | tele raktár | 64% |

Két érték együtt kell: a fúrás tempója és az, hogy egy raktérnyi rakomány hány km-ig elég. A próbában (külön másolat, 25 mp-es futások) a tempó ×3, a méterenkénti rakomány 1/3, a kilónkénti ár ×3 (egy méter bevétele változatlan):

| Kiindulás | Most | Próba | Gyorsulás |
|---|---|---|---|
| 100 km | 13,6 | 37,2 | 2,7× (4 útból 3-nál a fúrófej elkopott, mielőtt a raktár megtelt) |
| 1000 km | 11,1 | 35,7 | 3,2× |
| 2900 km | 11,6 | 39,3 | 3,4× |
| 5200 km | 19,0 | 66,9 | 3,5× |

Ezek rövid minták; a végleges számot a teljes végigjátszás adja.

## 2. Várható idők egységes ×3 szorzóval (számítás a régi teljes mérésből, nem új végigjátszás)
| Pont | Tábla, 80 ó (sáv) | Most | Várható |
|---|---|---|---|
| Az árnyék, 35 km | 1,5 (1–2) | 4 | ~2,2 |
| 1. jel, 425 km | 9 (7–12) | 22 | ~9 |
| Átépítés, 1200 km | 21 (16–27) | 76 | ~26 |
| 3. jel, 2200 km | 40 (30–50) | 135 | ~44 |
| 4. jel, 3500 km | 58 (44–72) | 191 | ~61 |
| 5. jel, 4400 km | 72 (54–90) | 213 | ~68 |
| A jel, 4850 km | 76 (57–95) | 225 | ~71 |
| Gro'Mor, 5150 km | 80 (60–100) | 232 | ~73 |
| **A Föld közepe, 6371 km** | **nincs a táblában** | 288 | **~89** |

Egyetlen szorzó tehát a 35 km kivételével minden sávba beletalál. 4 km-ig (első óra, a próbaverzió határa) semmi nem változik, 4 és 35 km között a szorzó egyenletesen nő 1-ről 3-ra.

### Látható sebesség (a képernyő és a méterszámláló egyezik)
| Mélység | Mért átlag most | ×3 | Gépválaszték szerinti csúcs most |
|---|---|---|---|
| 1000 km | 4,3 m/s | ~13 m/s | 11 m/s |
| 2900 km | 6,5 m/s | ~20 m/s | 30 m/s |
| 5200 km | 8,5 m/s | ~25 m/s | 18 m/s |

A legjobb fejjel ma is 40–57 m/s a csúcs. **Felső határ: 40 m/s a látható fúrásra**, hogy a ×3 a csúcsokat ne emelje. Ha a határ miatt lassabb lenne az út, a különbséget a rakomány aránya adja, nem a sebesség. A számláló nem futhat gyorsabban a képnél: a rétegek, leletek, járatok, LIFT-megállók és kanyarok mind valódi méterben állnak. Kiadás előtt összehasonlító videó készül a tulajdonosnak.

## 3. Eltérések a táblától, indoklással
1. **Gázos kőzet 410 km-en:** ilyen mélyen szabad gáz nincs. Az átmeneti zóna ásványai viszont vizet kötnek meg; a gép hőjétől ez nagy nyomású gőzként szabadul fel. A játékban ugyanaz a kitörésveszély, a magyarázat valós.
2. **Karmolás 1200 km-en:** Gro'Mor eddigi terveiben és adataiban lábnak, karomnak nincs nyoma, teste kígyószerű. A négy barázdát a pikkelyei húzzák.
3. **Folyékony külső mag 3500 km-en:** a réteg 2890 km-nél kezdődik. A sodrás ott indul, a jel 3500 km-en jön.
4. **Határidő és kötbér: megszűnik** (tulajdonosi döntés). A Depó sora eltűnik, levonás nincs, a 12 nyelv szövegei törlődnek. A mentés `S.pc` mezőjéből az eltelt napok száma megmarad (az oklevél ebből olvas), a többi hatástalan.

## 4. Korai jelek
| Jel | Mélység | Mit lát, hall a játékos | Mit nem árulunk el |
|---|---|---|---|
| A felesleges ütem | 425 km | a szeizmográfon egy ütés, amely nem rengés; Lina: „Ez nem a mi motorunk.” | honnan jön |
| A karmolás | 1200 km | négy párhuzamos barázda a járat falán, a lámpa fényében | mi hagyta |
| A néma zseb | 2200 km | kristálybarlangban elhallgat minden hang, majd egyetlen dobbanás | |
| A meleg fuvallat | 3500 km | a sodrás iránya ritmusra változik | |
| A szívverés | 4400 km | tíz másodpercenként pulzus, a gép rezgése felveszi | |

A jel nem új átvezető, hanem 5–8 mp-es rádióüzenet a meglévő üzenetszalagon, hanggal; a fúrás közben fut, nem állítja meg a játékot. Gro'Mor alakja egyikben sem látszik. Az elsőre látott jel a mentésben: `S.sg` (bitek, új csak a végére).

## 5. Három réteghelyzet, új gomb nélkül
| Helyzet | Hol | Mit kell tenni | Ha nem sikerül |
|---|---|---|---|
| Kitörés (gőz) | 410–660 km | a nyomásóra megindul: megállni vagy visszavenni a terhelést | visszalöki a gépet, legfeljebb 10% sérülés |
| Rezonancia | kristálybarlang, 2200 km körül | a szakaszon lassítani (Megáll / terhelés) | leomló kristály, legfeljebb 8% sérülés |
| Sodrás | külső mag, 2890–5150 km | a meglévő nyilakkal ellenkormányozni | hosszabb út, sérülés nincs |

Egyik sem lehet végzetes, 50% épség alatt nem sebez (mint a találkozás). A kiváltó ok és a teendő a szalagon egy mondatban megjelenik. Képletek SI-ben, `core/physics/` alatt, `NaN` és 0 bemenetre védve.

**Megvalósítva (v7.99).** Helyek: gőz 440–640 km (40 km-enként, 6), rezonancia 2120, 2160, 2240, 2280 km, sodrás 2950–4950 km (200 km-enként, 11). r = terhelés / optimális terhelés (automata: 1, álló gép: 0).
- Gőz: `dp/dt = (P0·r·q − p)/τ`, `dq/dt = −p/(PK·T_B)`; kitörés `p ≥ PK`-nál. Tétlenül kb. 8,6 mp alatt tör ki, egy jól időzített megállással 14–16 mp alatt elmúlik.
- Rezonancia: `H(r) = 1/√((1−r²)² + (2ζr)²)`, `da/dt = (A_s·H − a)/τ`; törés `a ≥ AK`-nál. Tétlenül kb. 7,7 mp, fél terheléssel átjut.
- Sodrás: `dy/dt = c(t) + u`, `du/dt = −u/τ`; az út szorzója `1 + LOSS·(y/Y)²`. Tétlenül kb. 23%-kal hosszabb a 24 mp-es szakasz, kormányozva 1–5%-kal.

## 6. Három döntés a Műhelyben
Bármikor, a bázison ingyen átállítható, így nem lehet elrontani a játékot.

| Döntés | Mikor nyílik | Egyik | Másik |
|---|---|---|---|
| Fúrófej | 425 km | Áttörő: +15% tempó, +25% kopás | Kímélő: −10% tempó, −25% kopás |
| Váz | 2200 km | Könnyű: +10% tempó, +20% hőkár | Páncélozott: −10% tempó, −25% hőkár |
| Szenzor | 3500 km | Messzelátó: jelek és leletek korábban | Rezonátor: a réteghelyzetek előbb jeleznek |

A százalékok kiinduló értékek, a végigjátszó programmal hangoljuk.

## 7. Napi visszatérés
- Naponta egy „friss rengés”: egy jelölt pont a gép közelében, lelettel. Kihagyott nap nem von le semmit, sorozat nincs.
- Visszatéréskor egy mondat: hol tart a gép, és mennyi van a következő jelig.
- A meglévő napi és heti kihívások maradnak.

## 8. Fájlok
Új: `data/tempo.js`, `core/physics/tempo.js`, `data/signs.js`, `core/game/signs.js`, `js/signs.js`, `render/signs.js`, `audio/signs.js`, `data/layerev.js`, `core/physics/layerev.js`, `js/layerev.js`, `data/build.js`, `core/game/build.js`, `js/build.js`. Módosul: `js/pace.js`, `data/contract.js`, `js/seismo.js`, `js/quests.js`, `ui/screens/wsparts.js`, `index.html`, `sw.js`, 12 nyelv, `tools/playbot.js`.
Mentés: csak új mezők (`S.sg`, `S.bch`); a már túlhaladott jelek régi mentésben látottnak számítanak.

## 9. Kockázatok
- A háromszor hosszabb utak alatt a fúrófej 100 km körül a raktár megtelése előtt elkopik: a méterenkénti kopást is arányosan csökkenteni kell. A tankban ott 2,5–10% maradt, tehát a fogyasztást is hangolni kell, a hatótáv képletével (`core/physics/range.js`) együtt.
- A kilónkénti ár változása a megkezdett játékok raktárkészletét is érinti: betöltéskor a készlet tömegét ugyanúgy át kell váltani, hogy az értéke ne változzon.
- A LIFT 2 km-es megállóinak ára a gyorsabb haladás mellett is kifizethető maradjon.

## 10. Lépések, mindegyik végén jóváhagyás
1. **Tempó** (képlet, teszt, bekötés, teljes végigjátszás mérése, a határidő kivétele).
2. **Öt jel** és a rádióüzenetek 12 nyelven.
3. **Három réteghelyzet.**
4. **Három döntés** és a napi rengés.

Az 1. lépés után érdemes tesztelőknek kiadni.

**A 4. lépés megvalósítva (v8.00).** Mérés a 8. szintű géppel, 2300 km-től, kb. 2,1 játékóra alatt megtett út: gyári 235 km, Áttörő + Könnyű 289 km (+23%), Kímélő + Páncélozott 204 km (−13%). A legjobb fejek már a 40 m/s-os látható határon fúrnak, ezért a tempó szorzója a határ után hat, és azt átlépheti (tulajdonosi döntés). A szenzor: Messzelátó +50% szonár-hatótáv, 2 km-rel a jelek előtt szól; Rezonátor −30% sodrás (1 km-rel előtte szól), −50% rengéskár.
