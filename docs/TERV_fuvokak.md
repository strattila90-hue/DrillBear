# Légtámasz: sűrített levegős fúvókák (7. terv)

**Állapot: jóváhagyva és elkészült, v8.74.** Kép a tervről: `docs/terv_fuvokak.jpg`. Az ötlet a tulajdonosé (2027. január 1.).

## A tulajdonos döntései
- Felálláskor a gép **láthatóan, ittasan billegjen**, és a fúvókák állítsák vissza.
- A fúvóka hangja **hangos és valódi** legyen: felvételből, nem kódból.
- A korrigálás **másodpercenként 2–3 kifúvás**, hangosan és látványosan.
- Saját név kell (Légtámasz); létező cég vagy termék neve nem szerepelhet.

## Mit old meg
Álló gépnél, a hátsó futómű behúzása közben semmi nem tartja a gépet: a fúrófej hegyén áll. A kint lógó lánctalp súlya kibillenti.

## Viselkedés
- **Mikor dolgozik:** felálláskor attól, hogy a lánctalp elválik a talajtól, addig, amíg a fej 25 cm mélyen nem fog; lefekvéskor addig, amíg a lánctalp vissza nem ér. Csörlőnél, kész aknában és a felszínre érkezéskor nem kell.
- **Hogyan:** a gép előbb a lánctalp felé dől 3–6 fokot, a fúvókák visszarántják, túllendül a másik oldalra, majd megnyugszik. Nincs két egyforma felállás.
- **Várakozás:** a fúrás megvárja a megnyugvást: átlagosan fél másodperc, legfeljebb 1,4.
- **„Kevesebb mozgás”** mellett a gép a képen nem dől, a fúvókák működnek.
- **Üzenet:** egyszer, az első használatkor, 12 nyelven.
- **Javítás vele együtt:** felállás közben megállítva a gép szabályosan visszafekszik, nem dől el futómű nélkül.

## Számítás (SI)
- Fordított inga az orr körül: `θ'' = g·LC/K² · sin θ − g·SHIFT/K² · (lánctalp) ± THR·LT/K²`; LC = 9,1 m, LT = 18,2 m, K² = 110 m².
- Tolóerő oldalanként 5 N/kg: 26 t-nál 130 kN (fúvókánként 65 kN).
- Lüktetés: 0,18 s nyitva, 0,21 s zárva; felállásonként kb. 6 kifúvás.
- Levegő: `F·t / (Isp·g)`, Isp = 70 s; 26 t-nál kb. 34 kg kifúvásonként, 200 kg felállásonként. Palackok: 4 × 0,8 m³, 300 bar, tele kb. 1 t.
- 300 véletlen felállás mérve: első dőlés 3,6–5,6 fok, mind megnyugszik.

## Hol van a kódban
- Számok `data/airbrace.js` (`ABRD`), fizika `core/physics/airbrace.js` (`ABRC`), menet `js/airbrace.js` (`ABR`), rajz `render/airbrace.js` (`ABRR`), hang `audio/airbrace.js` (`ABRS`), várakozás és lefekvés `js/hyd.js`. Teszt: `tests/v874.js`.
- **Fúvókák képe:** a hátsó gyűrű festett képén, mind a 10 szinten: `tools/paint/render.py` `nozzles()`, majd `tools/paint/levels.py jak`.
- **Légsugár:** áramlástani számításból: `tools/airjet/sim.py` → `assets/scene/airjet.webp`.
- **Hang:** közkincs felvételekből: `tools/airjet/sound.py` → `assets/snd/air_1..3.mp3`, források `tools/airjet/hang/FORRAS.md`.

A 3D-modellen (`medve/`) a fúvókák és a palackok még nincsenek rajta.
