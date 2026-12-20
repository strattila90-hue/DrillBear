# Terv: ásványeloszlás, melegedés, mentésméret (felderítés és terv, kód nélkül)

Állapot: kapuőri jóváhagyásra vár. Kódot csak jóváhagyás után írok.
Forrás: a 120 Hz-es átvételi mérés naplója (46:39, 2026-12-20, sw v239) és Straszi két észrevétele.
A három pont külön is jóváhagyható.

## 1. Mentésméret: nem hízik kontrollálatlanul

**Mit mutat a napló:**

| Idő | Járatszakaszok (`S.tn`) | Mentés |
|---|---|---|
| +06:02 | 47 | 15 KB |
| +12:22 (5 ARC-forduló után) | 226 | 31 KB |
| +18:05 – +29:53 (20 perc egyenes fúrás és zuhanás) | 304–305 | 36–37 KB, **nem nő** |
| +34:00 (3 forduló után) | 363 | 41 KB |
| +45:23 (5 forduló és rácsos forduló után) | 480 | 53 KB |
| +46:35 (a bázison) | 452 | 49 KB |

- A mentés a fordulókkal nő, egyenes fúrásnál nem. Egy ARC-forduló kb. 16 járatszakaszt ír (az ív lépcsőzetes, lásd `js/arc.js`). Egy szakasz a mentésben kb. 85–100 bájt, mert a koordináták teljes pontossággal (17 jegy) és tört időbélyeggel kerülnek bele. Egy forduló így kb. 1,5 KB.
- A HAZA-út után a visszaút-verem kiürül, ezért esik vissza a mentés a bázison (46 -> 36 KB).
- A J3 óta az apró járatdarabok hízása (L6) nem látszik: a barlangban nem nőtt ugrásszerűen a szakaszszám.
- **Kockázat:** kicsi. A `localStorage` kb. 5 MB; 1,5 KB-os fordulókkal ez több ezer forduló.

**Javaslat (külön, kis kör, ha kéri):**
- M1: mentéskor a koordináták centiméterre, az időbélyeg egészre kerekítve. Kb. a felére csökkenti a mentést, a formátum ugyanaz marad, visszafelé kompatibilis.
- M2: az ív lépcsős szakaszai a járatlistában is összevonódnak, ahogy a visszaút-veremben már összevonódnak (`TPACK`). Ez nagyobb munka, csak M1 után, ha kell.

## 2. Melegedés: a fő gyanú a folyamatos teljes sebességű rajzolás állva is

**Mit mutat a napló:**
- A mérés „Automatikus” képfrissítéssel, 120 Hz-en futott. Ebben a módban a rajzolásnak nincs felső korlátja: a játék a kijelző minden frissítésénél rajzol (`js/mobfit.js` `MOB.fps()`: a menüben kiválasztott „Automatikus” értéke `null`, ez 0 = korlát nélkül).
- **Állva is teljes sebességgel rajzol:**
  - a bázison álló géppel 120 fps, JS 1,6 ms, GPU 6,8 ms képkockánként: a GPU a másodperc kb. 80%-ában dolgozik, holott semmi nem mozog;
  - 1151 m-en 5 percig állva (+20:19 – +25:23): 72–78 fps, GPU 8,5–9 ms képkockánként, a GPU kb. 65–70%-ban foglalt.
- **Fúrás közben** a JS és a GPU is telítve: 47–50 fps, JS 9–10 ms, GPU 9–10 ms képkockánként.
- **Vászon-csere:** 46 perc alatt 3439 új vászon (kb. 75 percenként), főleg a járatdarabok sütése (`wchunk.js`). Mindegyik új textúra-feltöltés a GPU-ra.
- **Élő vászon-memória:** 15–31 MP (kb. 60–120 MB képpont). A JS-memória kicsi (14–36 MB).

**A gyanúk sorrendje:**
1. Állva is teljes képfrissítés (a legnagyobb, és a legkönnyebb rajta segíteni).
2. A 120 Hz-es mód maga: fúrás közben a JS és a GPU is telítve.
3. A vászon-csere (textúra-feltöltések).
4. A vászon-memória mérete.

**Mérési terv a 120 fps-es körre (jóváhagyás után):**
- H1: percenként egy naplósor az akkumulátor hőmérsékletéről (0,1 °C pontossággal) és töltöttségéről, és az Android hőállapotáról (`PowerManager.getCurrentThermalStatus`, „nincs / enyhe / közepes / súlyos”).
  - A böngésző ezt nem látja, ezért a telefonos héjba (`mobile/android`, `MainActivity.java`) kell egy kis híd.
  - Új látható szöveg csak a naplóban lesz, magyarul és angolul.
- H2: ugyanez a napló kiírja, hány képkockát rajzolt a játék állva az utolsó percben.
- A mérés menete: 10 perc 120 Hz-en állva és fúrva, majd 10 perc ugyanúgy 60 fps-en. Az összevetés megmutatja, mennyit számít a 120 Hz.

**Javítási irány (csak a mérés után, a megtalált okra szabva):**
- R1: „nyugalmi képfrissítés”. Ha a kép nem változik (a gép áll, a kamera nem mozog, nincs zuhanás, részecske vagy menüanimáció), a játék 30 fps-sel rajzol, és az első mozdulatra azonnal visszavált.
  - A fizika a fix lépéssel fut tovább, csak a rajzolás ritkul.
  - Állva ez a GPU-terhelést kb. negyedére csökkentené.
  - A 120 fps-es elvárást nem sérti, mert mozgás közben teljes sebesség marad.
- R2: kevesebb vászon-csere (a járatdarabok újrahasznosítása). Csak ha a mérés szerint ez is számít.

## 3. Ásványeloszlás: természetesebb, csoportos elrendezés

**Miért egyforma most:** a zsebmező (`core/terrain/pockets.js`, `data/ores.js`) „rácsos véletlen”:
- a világ 18 m-es cellákra oszlik (`CELL_M`), cellánként legfeljebb egy zseb, 50% eséllyel (`P`);
- a zseb a cella belsejének középső 60%-ában van (0,2–0,8), majd a 4,5 m-es fúrási rácsra igazodik.

Emiatt a zsebek közt mindig nagyjából egyforma a távolság: nincs csoport és nincs üres szakasz. A szem ezt rácsnak látja.

**Javasolt új mező** (determinisztikus, a világ magjából, mentés nélkül; a gazdaság nem változik):
- **A1 – ércvidékek:** nagy léptékű, lágy zajtérkép (kb. 150 m-es cellák, simított értékzaj). A zseb-gyakoriságot 0 és kb. 2,5-szörös közt szorozza: lesznek gazdag vidékek és szinte üres szakaszok. **Az átlagos sűrűség ugyanannyi marad, mint most** (a szorzó várható értéke 1), így a bevétel és a játékmenet egyensúlya nem változik.
- **A2 – csoportok:** a 18 m-es cellában egy csoport-középpont van, körülötte 1–4 zseb szóródik, 4–7 m-es szórással.
  - A csoport mérete a vidék gazdagságától függ, a cellahatáron át is szóródhat.
  - A zsebek a fúrási rácsra igazodnak, mint most (v7.12-es döntés: a rácsos fúrással pontosan célozhatók), és egy rácspontra csak egy zseb kerül.
- **A3 – ásványtársulás:** egy csoporton belül a zsebek kb. 70%-a ugyanaz az ásvány, a többi a réteg szokásos súlyozásával jön. Így egy csoport egy „lelőhely”, ahogy a természetben is.
- **A4 – szélesebb szórás:** a csoport-középpont a cella teljes területén lehet (0–1, nem 0,2–0,8). A rács-érzet így eltűnik.
- Változatlan marad:
  - a rétegek és az ásványok rétegbeli súlyai;
  - a zsebek tömege;
  - a sekély határ (`DMIN_M`);
  - a látható zsebek legnagyobb száma (`VIS_MAX` 64; ha a gazdag vidéken kevés, 96-ra emelhető).

**Kompatibilitás:**
- A kibányászott zsebek azonosítói a mentésben maradnak. Az új mezőben a zsebek máshol lesznek, ezért egy régi azonosító véletlenül egy új zsebet is „kibányászottnak” jelölhet. Ez ritka és ártalmatlan.
- A már kifúrt járatok mentén lévő zsebek a meglévő szabály szerint (`TUN_R_M`) eleve kibányászottnak számítanak, így a régi járatokban nem jelennek meg új zsebek.
- **Kérdés Straszinak:** az új eloszlás a meglévő játékokra is érvényes legyen (ajánlott), vagy csak új játéknál?

**Tesztek (`tests/`, új csoport):**
- Determinisztikus: ugyanaz a mag ugyanazt a mezőt adja.
- Az átlagos sűrűség és az átlagos érték 1 km²-en ±10%-on belül a mostanival.
- Van csoportosulás: a legközelebbi szomszéd távolságának eloszlása szórtabb, mint most (pl. a 20%-os és 80%-os percentilis aránya nagyobb), és vannak 60 m-nél nagyobb üres foltok.
- Egy rácsponton legfeljebb egy zseb van, és minden zseb rácsponton ül.
- A3: egy csoporton belül a leggyakoribb ásvány aránya legalább 60%.
- Szélső értékek: NaN vagy végtelen koordináta, 0 mélység, a Föld középpontja: nincs zseb, nincs hiba.
- noGC: a `cell()` és a keresés nem foglal.

**Teljesítmény:** cellánként legfeljebb 4 zseb, a keresés egy cellával szélesebb sávban fut. Ez néhányszor annyi hash-számolás, foglalás nélkül, elhanyagolható.

**Érintett fájlok:**
- `data/ores.js` (új állandók: vidék-cella, szorzó-tartomány, csoportméret, szórás, társulási arány);
- `core/terrain/pockets.js` (a mező);
- `js/orebind.js` (a keresés cellánként több zsebet néz);
- tesztek.

Új fájl nem kell, látható szöveg nem változik.

## 4. Sorrend (javaslat)

1. Kapuőri és tulajdonosi jóváhagyás: melyik pont, milyen sorrendben.
2. A 3. pont (ásványok), ha Straszi az ásványokat kéri előbb.
3. A H1–H2 mérés beépítése (melegedés), mérő-APK, telefonos mérés 120 és 60 fps-en.
4. A mérés alapján R1 (és ha kell, R2).
5. M1 (mentés-kerekítés), ha kéri.

Továbbra is nyitott, külön körökben:
- a D2 próba 0 / 0 ms-os alapértéke;
- az eső lejtéskövetése;
- a barlangi tó J1, J2 és J4 javítása.

Main merge és élesítés csak Straszi kifejezett jóváhagyásával.
