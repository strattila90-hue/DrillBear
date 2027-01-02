# TERV – Légtámasz: sűrített levegős fúvókák (7. terv, 5. kiadás)

**Állapot: a tulajdonos jóváhagyására vár. Kód még nincs.** Kép: `docs/terv_fuvokak.jpg`. Az ötlet a tulajdonosé (2027. január 1.).

## Mit old meg
Álló gépnél, a hátsó futómű behúzása közben semmi nem tartja a gépet: a fúrófej hegyén áll. A számítás szerint a kilógó lánctalp súlya két másodperc alatt több mint 6 fokkal kibillentené.

## Viselkedés
- **Mikor dolgozik:** ha a gép áll, és sem a futómű, sem a talaj nem tartja. Felálláskor attól, hogy a lánctalp elengedi a talajt, addig, amíg a fej 2,5 m mélyen nincs; lefekvéskor és a felszínre érkezéskor ugyanígy, fordított sorrendben.
- **Hogyan:** rövid, legalább 0,14 s-os lökések azon az oldalon, amerre a gép dől. A gép alig láthatóan, 0,5 foknál kisebb szögben leng.
- **Új gomb, műszer, várakozás nincs.** A palackokat fúrás közben a motor tölti újra; üres üzemanyagtanknál is van bennük levegő.
- **Egyetlen új üzenet**, az első használatkor: „Légtámasz: a hátsó gyűrű fúvókái tartják a gépet, amíg a fej bele nem kap a talajba.” (12 nyelven)
- **Hang:** rövid, tompa levegőkilövés lökésenként, felvételből vagy szűrt zajból; sípoló hang nincs.
- **Hibajavítás vele együtt:** ha ma felállás közben megállítják a gépet, a végén futómű nélkül, magától dől el. Ehelyett a futómű kinyúlik, és a gép szabályosan lefekszik.

## Kinézet
- **Kívül:** a hátsó gyűrűben négy oldalon két-két réz fúvóka, sárgaréz peremmel; semmi nem áll ki. Az oldalnézeten a bal és a jobb oldali pár fúj.
- **Belül:** négy palack, elosztó gömb, rézcsövek, nyolc mágnesszelep.
- **Légsugár:** fehér, hideg pára áramlástani számításból (a `tools/boom/` módszerével), nem kódrajz.
- **Név:** Légtámasz. Létező cég vagy termék neve nem szerepel; a hideggázos fúvóka általános technika.

## Számítás (SI)
- Álló gép: fordított inga, `θ'' = 3·g·h·sin θ / L² + 3·F·k / (m·L²) + zavarás`; L = 18,2 m, h = 9,1 m, a gyűrű karja k = 17,9 m.
- Kapcsolás: `|θ + 0,2·θ'| > 0,28°`, a legrövidebb lökés 0,14 s.
- Tolóerő oldalanként 0,9 N/kg: 26 t-nál 24 kN (fúvókánként 12 kN).
- Levegő: `F·t / (Isp·g)`, Isp = 70 s; 26 t-nál kb. 25 kg egy felálláshoz.
- Palackok: 4 × 0,8 m³, legfeljebb 300 bar, tele kb. 1 t levegő. A töltőnyomás a gép tömegéhez igazodik (26 t … 1070 t).

## Lépések a jóváhagyás után
1. **Fizika és teszt:** `data/airbrace.js`, `core/physics/airbrace.js`; tesztek: normál eset, 0 tömeg, legnehezebb gép, hosszú lépés, `NaN`.
2. **Képek:** a fúvókák a gyűrű festett képére mind a 10 szinten (`tools/paint/`), a légsugár egy lapon, legfeljebb 150 KB.
3. **Bekötés:** `js/airbrace.js`, `render/airbrace.js`, hang, üzenet; a megállítás javítása a `js/hyd.js`-ben.
4. **Ellenőrzés:** sík talaj és lejtő, balra és jobbra néző gép, mind a 10 szint, félbeszakítás, kész akna fölött, felszínre érkezés, „kevesebb mozgás”; sebességmérés előtte és utána. Képkockánként legfeljebb néhány másolás, csak a működés 2–3 másodpercében.

A Műhelyben és a 3D-modellen (`medve/`) a palackok külön, későbbi lépésben jelenhetnek meg.
