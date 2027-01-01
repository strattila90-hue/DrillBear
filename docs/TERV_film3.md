# Terv: „Két ütés” – a nyitófilm, a nyolc átvezető és a zárófilm új rendezésben

Állapot: **a tulajdonos a 7. pont kérdéseit eldöntötte, a forgatás indítása még jóváhagyásra vár.** A játékban még semmi nem változott. Kész: a négy kulcskép (`docs/film3/`), a 26 mp-es hangulatfilm (`docs/film3/hangulat.mp4`) és az előállításuk (`tools/film3/run.sh`).

## 0. Tulajdonosi módosítások (az alábbi leírással szemben ezek érvényesek)
- **Nincs laptépés és nincs két fél lap**, egyik filmben sem. A vörös fonal a hullám rajza: a régi könyv metszete → a rengésmérő szalagja → a szalag a műszerfalon.
- **Nincs „két ütés”, szívverés.** A föld „hív”: egyetlen, mély, hosszan dagadó búgás (`tools/film3/filmsnd.py` `call`), a képen remegés, nem ütés. Az átvezetőkben és a zárófilmben is ez szóljon a kopogás és a dobbanás helyén.
- **Gépindítás (2. változat, a tulajdonos leírása szerint; a fénykapus csarnokos változat elvetve):** ipari telephely napkeltekor, egymásra épülő, nem ismétlődő képek, több idő a látványra. Képes forgatókönyv: `docs/film3/telep.jpg`.
  1. távoli, oldalnézetes kép, a kamera közelít – 2. szöcskék a fűszálakon – 3–5. a gép szemből, oldalról (végigfutó napfény), hátulról – 6. nyílik az oldalajtó, csak a fellépő lábak, az ajtó becsukódik – 7. kattanás: áram a gépen – 8. felgyulladnak a lámpák – 9–10. zsúfolt műszerfal: egy kéz meghúzza a kart, ENGINE START – 11. füst, gőz, remegő alkatrészek – 12. a szöcskék és a madarak elugranak – 13. a lánctalp cammogva megindul – 14. halad a hidraulikus karhoz, megáll – 15. dokkolás a kar szemszögéből – 16. felállítás – 17. a fej felpörög és a talajba fúr – 18. a járat bejárata távolodik.
  - Helyszín a játék udvarának modelljeiből: `tools/film3/telepepit.py` → `out/telep.blend`; képek `telep.py`, belső képek `belso.py`, forgatókönyv `forgato.py`.
  - A lánctalp valóban forog: `tools/film3/lanc.py` a modell futóművét darabokra bontja, a szemek a hurok mentén járnak, a kerekek a megtett úthoz igazodva forognak.
  - Hang: hajnali csend, tücskök → kattanás, trafó búgása → önindító, motor → lánccsörgés → hidraulika → fúrás; a zene csak az indulásnál lép be.

## 1. Mi a baj a mostani filmekkel
1. **Legalább öt rajzstílus keveredik:** ceruzarajz, durva képpontos árnyképek, rajzfilmes figurák, festett fülke és lény, kóddal rajzolt szem és Föld.
2. **Nincs miért aggódni.** Max azért indul el, mert könyvet olvasott. Lina a nyitófilmben meg sem jelenik.
3. **Gro'Mor titka elfogy:** a szemét a nyitófilm végén, az 5. és a 6. átvezetőben és a zárófilmben is látjuk.
4. **Nincs csend:** a nyitófilmben 25 jelenet fut le 106 mp alatt, átlagosan 4 mp jut egyre.
5. **A vége nem válaszol az elejére:** a hiányzó könyvlapból oklevél lesz.

## 2. A történet egy mondatban
Két gyerek kopogást hall a föld alól; felnőve lemennek megkeresni, és minél mélyebbre jutnak, annál tovább tart, míg hazaér a hangjuk.

**Témák:** ígéret, idő, távolság. Az Interstellarból a gondolkodásmódot vesszük át (apró ember, óriási tér, csend, orgona, valódi fizika), képet, dallamot, mondatot nem.

### Három vörös fonal
- **Két ütés.** A Föld szívverése: két ütés, szünet. Gyerekként ezt hallják meg, a műszer ezt rajzolja, a végén egy új gyerek hallja meg.
- **A kettétépett lap.** Lina lerajzolja a hangot, kettétépi, a fele Maxé. A két fél a fülkében egymás mellett van, a mag után összeillesztik.
- **A kopogás haza.** A rádió lent nem működik, ezért a gép kőzeten át kopog. **Aki hallgatja és aggódik értük, az maga a játékos** (tulajdonosi döntés): a két ütés nála szólal meg és a telefonján rezdül. A filmekben ezért nem látszik senki, aki odafent várna. Az út a Föld valódi hullámsebességeivel (a játékban lévő `FILM.EARTH.V`), egy irányba:

| Mélység | Idő |
|---|---|
| 35 km | 5 mp |
| 1200 km | 2 perc |
| 4850 km | 8 perc |
| 6371 km | 10 perc |

## 3. Nyitófilm, kb. 96 mp, felirat nélkül, 10 jelenet a mostani 25 helyett
| # | Mp | Kép | Hang |
|---|---|---|---|
| 1 | 7 | sötét; egy gyerek füle a földön, fűszálak ellenfényben | két ütés, szünet |
| 2 | 11 | **búzamező, két gyerek, messze a bányatorony** *(kulcskép)* | szél, egyetlen orgonahang |
| 3 | 8 | a füzetlap: Lina ceruzája a hullámot rajzolja; a lap kettéválik | papír |
| 4 | 8 | ugyanaz a félbetépett lap, felnőtt kézben, egy régi könyvben, amelynek hiányzik az utolsó oldala | óraketyegés indul |
| 5 | 10 | hangár éjjel, lassú kameraút a gép mellett; a műszer ugyanazt a görbét rajzolja | |
| 6 | 7 | alvó város felülről, minden ütésre kialszik egy sor ablak | épülő orgona |
| 7 | 12 | **hajnal, a gép és a két ember** *(kulcskép)* | csúcs |
| 8 | 7 | a fülke: két kéz, a két fél lap a műszerfalon | minden elhallgat |
| 9 | 16 | egyetlen hosszú beállítás a járat alján, felfelé: az ég fénykörré, majd ponttá zsugorodik | csak a gép és a légzés |
| 10 | 10 | sötét; a reflektor sziklafalat pásztáz, és **a szikla megmozdul** | két ütés; vége |

Gro'Mor szeme a nyitófilmben **nem látszik**.

## 4. A nyolc átvezető
A helyük, a sorrendjük, a kihagyás és a mentés nem változik. Csak kép, hang és szöveg cserélődik; a számok a kopogás útjai.

| Jelenet | Kép | Felirat |
|---|---|---|
| 1. indulás | az ablakban távolodó fénykör | L: „Szólj, ha már nem látszik az ég.” M: „Még látszik.” … „Most már nem.” |
| 2. 400 m | a mező; a két gyerek a földre hajol | M: „Az csak a víz.” L: „A víz nem kopog kettőt.” |
| 3. 35 km | a gép kalapácsa a falon; a kopogás a játékos telefonján rezdül | L: „Öt másodperc, mire felér.” M: „Akkor még közel vagyunk.” |
| 4. 1200 km | izzó tó, a gép az árnyékos oldalon | M: „Két perc. Lehet, hogy már senki sem figyel.” L: „De. Valaki figyel.” |
| 5. 4850 km | üres szonár, rajta egy vonal: a gyerekkori görbe | L: „Ez nem a válasz. Ez a mi rajzunk.” M: „Valami velünk egyszerre dobban.” |
| 6. 5150 km | **a pikkelyfal** *(kulcskép)*; a legvégén nyílik ki először a szem | M: „Ez nem hegy.” L: „Oltsd le a lámpát. Hadd aludjon.” |
| 7. az ajándék | lehull egy pikkely, a lény elúszik; előttük a mag fénye | L: „Tudta, hogy itt vagyunk.” M: „Szerintem hívott.” |
| 8. a közép | **a mag** *(kulcskép)*, a fülkében lebeg a két fél lap | M: „Itt két és fél évvel kevesebb telt el, mint odafent.” L: „Akkor még el sem indultunk.” |

**Mozgó változat (készül):** közös számok `tools/film3/atvmoz.py`; kockák `atvez.py <2|4|7> <minta> m`, `atvezkab.py <3|5|8> <minta> m` (minden harmadik kocka számolt, a többi becsült); összeállítás hanggal, felirattal `atvfilm.py`. Az 1. és a 6. a nyitófilm és az ébredés kész kockáiból.

**Képes terv (jóváhagyva):** `docs/film3/atvezetok_1.jpg`, `atvezetok_2.jpg`; készítése `tools/film3/atvez.py`, `atvezkab.py`, végül `atvezlap.py`. Ez az újabb változat: a gyerekek, a kettős kopogás és a fél lapok kimaradtak (tulajdonosi döntés), a 6. jelenet a kristályhegy, amelynek nincs szeme. Ahol a fenti táblázattól eltér, a képes terv az érvényes.

A 8. jelenet mondata valódi tény: az erősebb gravitációs idődilatáció miatt a Föld közepe kb. 2,5 évvel fiatalabb a felszínénél (Uggerhøj, Mikkelsen, Faye: *The young centre of the Earth*, 2016).

## 5. Zárófilm, kb. 78 mp + főcím
| # | Mp | Kép |
|---|---|---|
| 1 | 10 | a mag előtt a gép; a két fél lap összeér, a rajz folytatódik |
| 2 | 8 | Gro'Mor: a szem lassan lecsukódik, elengedi őket |
| 3 | 10 | emelkedés; mélyen alattuk Gro'Mor teste visszagömbölyödik a mag köré; a kopogás egyre gyorsabban ér haza: tíz perc, két perc, öt másodperc |
| 4 | 12 | üres mező a túloldalon, köd, hajnal; senki sincs ott, csak a kamera, vagyis a játékos vár; két ütés a föld alól |
| 5 | 14 | a feltörés: előbb a csend, aztán a föld |
| 6 | 10 | nyílik az ajtó, fény; két alak ellenfényben, egyikük felénk emeli a lámpáját |
| 7 | 14 | sok évvel később: ugyanaz a mező, egy kislány a földre teszi a fülét. Két ütés: Gro'Mor szíve. Vágás feketére, főcím. |

- **A középpontnál** csak az 1–2. jelenet megy, mint most. **A teljes film** a túloldali feltörés után, egyszer magától.
- A névre szóló oklevél a film után, a játékban változatlanul megjön.

## 5/b. Gro'Mor marad (tulajdonosi döntés)
Végig ő a történet titka, csak lassabban mutatkozik meg: a nyitófilm végén a megmozduló szikla, az 5. átvezetőben a dobbanás, a 6.-ban a pikkelyfal és a szeme, a 7.-ben az ajándék pikkely, a zárófilmben a búcsú, az utolsó képben a szívverése. Egyetlen feje a jóváhagyott, szarvas fej; békés, és egészben sosem látszik.

## 5/c. A gép mechanikája és hangja (tulajdonosi kérés)
- **Indítás** a nyitófilm 8. és 9. jelenete között, kb. 12 mp, közelképekben: forduló csukló és kormányhengerek, forgásba jövő fogaskerekek, behúzódó lánctalpak és záródó aknaajtó, süllyedő kémény, végül a felpörgő fúrófej. A nyitófilm így kb. 108 mp.
- **Valódi mozgás:** minden alkatrész a játék saját mozgástana szerint jár (`medve/js/pose.js`).
- **Hang:** minden mozgáshoz a saját hangja tartozik, a képpel egy időben: relé, hidraulika, fogaskerék, retesz, ajtó, motor. A gép ritmusa a zene alapja, és a „két ütés” előtt minden elhallgat.
- Rövid géprészlet kerül az 1., 3., 4. átvezetőbe és a feltörésbe is.

## 6. Egységes kép
- **Egyetlen világ:** minden jelenet ugyanabban a térbeli világban készül, a játék valódi gépmodelljével (`medve/model`), fénykövetéssel számolt fénnyel. Kódból a játék csak mozgat, világít és port szór, alakot nem rajzol.
- **Szabályok:** jelenetenként egy fényforrás; 2,35 : 1 képarány; borostyán és hideg kék, más szín alig; az ember mindig kicsi; egy jelenet legalább 7 mp.
- **Emberek:** távolról ellenfényben. A próbaképen a hajnali két alak még csak jelzés, a gyerekek a jóváhagyott festett figuráid. Közeli arc nincs.

### Miért nem kész videófájl
| | Rétegelt kép (javasolt) | Videófájl |
|---|---|---|
| Méret | becslés: 5–7 MB | becslés: 25–40 MB |
| Álló és fekvő telefon | mindkettő saját képpel | két külön film kellene |
| Felirat, kihagyás, „kevesebb mozgás” | marad | nehezebb |

Jelenetenként háttér, előtér és mélységkép készül, a kamera a mélység szerint mozog, ahogy a hangulatfilmben. A lejátszó, a mentés és a zenemotor marad. A képek csak a film előtt töltődnek be; a mostani 1,25 MB-os tesztkorlátot emelni kell.

## 7. Döntések (tulajdonos)
1. **Nincs közeli arc,** csak alakok és kezek ellenfényben.
2. **A filmek új, orgonás, órás zenét kapnak** a játék saját fúrási témájából (`dock`). Ez felülírja a korábbi „a zene változatlan” döntést.
3. **Kimarad:** a rajzoló kéz, a tengeri szörnyek, a befektető, a tömeg a réten, a díjátadó és a hangárban olvasó Max.
4. **Nincs új szereplő:** a hallgató a játékos.
5. **Gro'Mor marad** (5/b).

## 8. Lépések, mindegyik végén jóváhagyás
1. **Nyitófilm:** 10 jelenet álló és fekvő képpel, zenével; videó, majd bekötés.
2. **Átvezetők:** 8 jelenet, feliratok mind a 12 nyelven.
3. **Zárófilm** és főcím.
4. A már nem használt régi rajzok és képek eltávolítása, teljes teszt, kiadás.

Érintett részek: `data/film.js`, `filmlook.js`, `filmfin.js`, `scenes.js`; `render/film/`, `render/scene/`; `audio/filmnotes.js`, `audio/scenes.js`; `assets/story/`; `lang/*.js`; `index.html`, `sw.js`; a filmek tesztjei. A könyv a Tudás fülön és a főcím megmarad.

**Kockázatok:** a rétegek szélén nagy kameramozgásnál torzulás látszik, ezért minden közeli tárgy külön réteg. Gyenge telefonon a mélységmozgást egyszerű közelítés váltja. Ha egy kép nem töltődik be, a film kimarad, a játék megy tovább.
