# TERV – Élő Depó: a páncél köre, nagyítás, vasúti jelzők, karbantartók, hangok

Állapot: **megépült (v8.14).** A látványterv a megépítés előtt készült.

Eltérések a tervtől:

- A cserélendő lemezek száma 9–14 (nem 8–24): ennyi cserélhető hely van a gép oldalán, így a körben mindig 14 lemez van.
- Külön dupla felbontású képek nem készültek: a meglévők kétszeres nagyításban is élesek.
- A hőremegés kimaradt, mert képkockánként a fél képet át kellene másolni hozzá.
- A koksz a szénledobón át magától csúszik a kohó alá, ezért külön fűtő nem áll a tűznél.
- A sín melletti kis lámpák kimaradtak; éjjel az udvar meglévő lámpái világítanak.

![Látványterv](terv_depo_elet.jpg)

## 1. Cél (a tulajdonos kérése)

- Az előtérben futó görgősor ne a semmiből a semmibe vigye a vasat.
- **Legyen mindennek értelme:** honnan jön az anyag, ki teszi oda, mit csinál a karbantartó.
- Az alapnézet marad, ahogy van. Nézelődéshez legfeljebb kétszeresre lehessen belenagyítani.
- Több látnivaló a kohóban, köszörülő karbantartók a gépen, jelzők és lámpák a vonatnál, jobb hangok.

**Alapszabály:** csak olyan tárgy és mozgás kerül a képre, amelynek látszik az oka, a gazdája és a következménye.

**Nem változik:** készlet, árak, vonat köre, ürítés, mentés, a gombok és a helyük. Az egész látványelem, pénzt nem ad és nem visz. Új gomb nem kerül ki (v8.09-es döntés).

## 2. Három út, három ok

### 2.1 A páncél köre (új)

A fúrás elkoptatja a gép páncélját. A Depó a régi lemezből újat csinál, és visszateszi a gépre.

| | Mi történik | Ki csinálja | Hol (x, m) |
|---|---|---|---|
| 1 | Levágják a gépről az elkopott lemezt | két karbantartó az állványon | −7,7 |
| 2 | Az ócskavas-kocsiból a kohó torkába öntik; láng csap ki | segédmunkás | −5,2 (a rakodó nyílása, pontosan a kohó fölött) |
| 3 | A lemez megolvad; mintával ellenőrzik, kész-e az acél | kohász | −5,2 |
| 4 | Csapolás, majd öntés a négy formába | darukezelő | 2,9 … 7,25 |
| 5 | Az izzó öntecs a sín alatt átgurul az előtérbe | öntő | −3,8 |
| 6 | Három ütéssel új lemezt kovácsolnak belőle | kalapácsmester a karnál | −8,3 |
| 7 | Vízpermet lehűti, gőz száll | kalapácsmester nyitja a csapot | −11,4 |
| 8 | Az emelő felhúzza a rakodóra | emelőkezelő | −14,0 |
| 1 | Felteszik, körbehegesztik, lecsiszolják | a két karbantartó | −7,7 |

A sor balra halad, és az alapnézetben telefonon is végig látszik. A vonat pályáját sosem keresztezi.

### 2.2 A koksz (a targoncák munkája)

A kohónak tüzelő kell. A jobb oldali kokszrakásból egy rakodó kosárba lapátol, a két targonca a kosarat a szénledobóhoz viszi (a sín alatt csúszik a kohóhoz), és üresen megy vissza. A mostani körük marad, csak a rakomány és a bal oldali megálló változik.

### 2.3 Az érc (nem változik)

Gép → garat → szalag → siló → vonat → pénz. A kohó ebből nem vesz el, ezért a készlet és az ár érintetlen.

### 2.4 Mikor mit csinálnak

- **A gép megjött egy útról:** 8–24 kopott lemez vár cserére (minél sérültebb a gép, annál több), ez 2–6 percnyi munka. A lemezek számát a játék nem menti.
- **Elfogyott a kopott lemez:** a kohó takarékon ég, a karbantartók zsíroznak, meghúzzák a csavarokat, aztán pihennek.
- **A gép lent van:** nincs mit szerelni, a csapat uzsonnázik, a kész lemezek az emelő mellett várnak.
- **Ürítés közben:** a karbantartók félreállnak, az állvány félregurul, utána folytatják.

**Csak látvány:** a gép valódi javítása, ára a Műhelyben marad.

### 2.5 Ütem és képletek

Egy lemez 14,8 s alatt lép tovább (`DYRD.HALF`, egy targonca félköre), a négy forma ezért 59,2 s-onként telik meg a mostani 24 helyett. Így pontosan annyi öntecs készül, amennyi elfogy, és belefér az olvasztás és a mintavétel.

Tiszta, SI-számolás (`core/game/depotline.js`, `DLIN`):

- Helyzet a sorban: szakaszos léptetés, a megállásoknál a sebesség 0; minden lemezről tudni, hol tart, így nem tűnik el és nem születik semmi.
- Kalapács: `v = √(2·(g + F/m)·h)`, egyenletes visszaemelés.
- Lapítás: `h_i = h_0 · k^i`, `L_i = L_0 / k^i` (állandó térfogat).
- Hűlés: `T(t) = T_k + (T_0 − T_k)·e^(−t/τ)`, a permetben kisebb `τ`; a szín a meglévő `STEELC.glow`-ból.
- Emelő: kötélhossz sima átmenettel, a lemez kis, csillapított ingája.

## 3. Nézelődés: nagyítás 1× és 2× között

- **Telefon:** két ujjal széthúzva. **Gép:** egérgörgő. **Mindkettő:** dupla koppintás oda-vissza vált. Nagyítva egy ujjal minden irányba húzható.
- Az 1× a mostani nézet, ennél kisebb nem lehet; 2× fölé nem megy.
- A fő gomb megnyomására a kép magától visszaúszik az alapnézetbe. Nézelődés közben a kamera nem követi a munkát.
- Nagyítva a felső állapotcsíkok elhalványulnak, a gombok maradnak.
- Első alkalommal egy rövid mondat jelzi, 12 nyelven: „Két ujjal közelebb hajolhatsz.”
- **Élesség:** húzás közben a meglévő réteg nagyítva látszik, megállás után 0,2 s-mal a látható rész élesben újrasül. A fontos tárgyak dupla felbontású képe (`assets/depot2/x2/`) csak az első nagyításkor töltődik le.

Kód: `core/game/depotzoom.js` (`DZMC`: határok, a nézet nem hagyhatja el a jelenetet, ujjközéppont helyben marad), `render/depot2/zoom.js` (`D2Z`).

## 4. Kohó

- **Beöntés:** a rakodó nyílásán át hullik be az ócskavas, a torokból láng csap ki.
- **Olvasztás:** a láng sárgából kékesfehérre vált, szikra száll. A fűtő kokszot lapátol a tűzre.
- **Mintavétel:** ezüstkabátos kohász hosszú rúddal mer az acélból, megnézi, és int: csak utána indul a csapolás.
- **Csapolás, öntés:** marad a mostani folyadék; a fénye a téglafalon együtt erősödik és halványul vele. Hőremegés a kohó fölött.

## 5. Karbantartók a gépen

Ketten dolgoznak egy gurulós állványon, mindig ugyanabban a sorrendben:

1. **Levágás:** köszörűvel körbevágják a rozsdás lemezt, szikra repked; a lemez a kocsiba kerül.
2. **Felrakás:** az emelőtől odagurítják az újat, és a helyére csavarozzák.
3. **Hegesztés:** kék ívfény a varrat mentén.
4. **Csiszolás:** elsimítják a varratot, aztán odébb tolják az állványt a következő kopott lemezhez.

A cserélt lemez a gépen egy ideig fényesebb marad, így látszik, hol tartanak.

## 6. Vonat: jelzők és lámpák

- **Karos vasúti jelző** a mozdony előtt: vízszintes kar és piros fény töltés alatt; ferde kar és zöld fény, ha a szerelvény tele van és indulhat; érkezéskor újra piros.
- **Fényszóró** a mozdonyon fénycsóvával, **piros zárólámpa** az utolsó kocsin, meleg fény a vezetőállásban, kis lámpák a sín mellett.
- A kart a jelzőőr állítja a talpánál lévő emelővel, tehát előbb ő mozdul, aztán a jelző. A mozdony füttyent, a galambok felszállnak a silóról.

## 7. Apró életképek nagyítóval

A pihenő csapat uzsonnázik vagy sakkozik az ívek alatt (csak ha nincs munka), a munkaruhájuk a kohó melegénél szárad, macska alszik a ládákon a meleg fal előtt, galambok ülnek a siló korlátján.

## 8. Hangok

Most hatféle hang szól: hidraulika, zúduló kő, tolózár, ajtó, gördülés, reteszelés. A vonatnak, az öntödének és az udvarnak nincs hangja.

| Hol | Új vagy javított hang |
|---|---|
| Gép | betolatás lánctalpzaja, jelzőcsengő; mélyebb, terhelésre felerősödő hidraulika; leálláskor nyomáskieresztés |
| Kő | a szemcseméret és a mennyiség hallatszik; üres garatban csörög, teliben tompa; szalag surrogása |
| Vonat | kerékkattogás és pöfögés a **valódi kerékfordulatból**, fékcsikorgás, ütközők láncszerű koccanása, füttyszó |
| Kohó | mély morajlás, behulló ócskavas, sercegő öntés |
| Előtér | kalapácsütés (három súlyos dobbanás), vízsistergés, emelőcsörlő, targonca, kokszlapátolás |
| Karbantartás | köszörű, hegesztő sercegése, csavarkulcs |
| Jelző | karcsapódás, csengő induláskor |

- **Térben szól:** a képen balra lévő bal oldalt; nagyítva a közeli felerősödik, a távoli halkul.
- Egyszerre legfeljebb 8 szól, a fontosabb elsőbbséget kap; az udvar mindig halkabb a kezelés hangjainál. A hangerő-beállítást követi, másik fülön csend.
- Marad a számolt hang, hangfájl nem kell. Kód: `audio/depot2.js` (átírva), `audio/depotyard.js` (új), helyből hangerő: `core/game/depotsound.js`.

## 9. Fájlok

- **Új:** `data/depotyard.js` (helyek, idők, hangok), `core/game/depotline.js`, `core/game/depotzoom.js`, `core/game/depotsound.js`, `render/depot2/line.js`, `crew.js`, `signal.js`, `zoom.js`, `audio/depotyard.js`, képek `assets/depot2/` és `assets/depot2/x2/`, forrásuk `tools/depot2/life.py`.
- **Módosul:** `render/depot2/yard.js` (régi görgősorok ki, targoncák koksszal), `foundry.js` (új ütem), `train.js` (lámpák), `scene.js` (nagyítás), `audio/depot2.js`, `index.html`, `sw.js`, `lang/*.js`, `CLAUDE.md`.
- **Mentés:** nem változik; a „láttam már” jel a készüléken marad.

## 10. Szélső esetek és terhelés

- **Kevesebb mozgás:** a hegesztő fénye és a láng egyenletes, szikra nincs, rázkódás nincs. Villogás sehol.
- **Éjszaka:** a jelző, a fényszóró és a kohó fénye erősebb.
- **Vonat nincs a képen:** a jelző piros, a zárólámpa nem látszik. Hosszú kimaradás után a sor a helyéről folytatódik, nem pörgeti le a kimaradt időt.
- **Hiányzó kép:** az adott tárgy kimarad, a többi működik. Dupla felbontás nélkül a sima kép nagyul.
- **Keskeny telefon:** a páncél egész köre az alapnézetben látszik; a kokszrakás és a jelző oldalra húzva.
- **Terhelés:** képkockánként legfeljebb ~60 új képrajzolás és 40 részecske, foglalás nélkül; cél a 60 kép/s telefonon is. Letöltés: kb. +0,4 MB, nagyításkor további kb. 2 MB.

## 11. Lépések

1. Ez a terv – jóváhagyásra vár.
2. Számítások és tesztek (öntecssor, nagyítás határai, hangerő-elosztás): normál eset, 0, szélsőérték.
3. Végleges képek, bekötés, hangok, szövegek 12 nyelven.
4. Átvizsgálás, teljes teszt, új `CLAUDE.md`-szabályok.
