# TERV – új műszerek és gáztartály (jóváhagyva, elkészült a v8.13-ban)

Képek: `docs/terv_muszerek/` (`laptop_tele.jpg`, `laptop_lefuvat.jpg`, `telefon_tele.jpg`, `allapotok.jpg`).
A `proto.js.txt` a látványterv eldobható rajzoló kódja: mintának jó, a játékba nem kerül be változatlanul.

## 1. Mit lát a játékos
- A félkör, a két mutató, a lámpák és a skála marad. A két negyedet sárgaréz léc választja el, bennük élő kép:
  - **Nyomás:** a gép keresztmetszete a kőzetben, izobár vonalakkal és befelé mutató erőnyilakkal (így ábrázolják a feszültségmezőt). Nő a nyomás: sötétebb kék, több vonal, vastagabb nyíl; a határ közelében a gyűrű lapul és vörös.
  - **Hő:** hőkamera-kép a fúrófejjel; a skálagyűrű színe ugyanaz, mint a képé (kék → lila → vörös → sárga → fehér).
  - **Raktár:** a raktér metszete; a benne lévő, valódi rakomány képeivel alulról telik.
  - **Fej:** a felszerelt fej műhelyképe (`assets/ws/f<szint>.webp`), a kopással sötétedik és karcolódik.
- A felirat az értéksávba kerül, így a mutató nem takarja. Telefonon csak az érték látszik, a kép magyarázza.
- **Gáztartály:** fekvő, domború végű nyomástartó tartály nézőüveggel, szeleppel, bar kijelzéssel. Széles kijelzőn a két óra között (88 px magas), telefonon és táblagépen a két óra között, középen.
- Tele: vörösen izzik, dagad, a szelep szivárog, a keret a játék közös `ntf` ütemére lüktet. Koppintás: hangos sziszegés, gőzsugár, kb. 2 mp alatt leürül. „Kevesebb mozgás” mellett nem lüktet, csak áll a keret.
- Ugyanez a tartály a gép hátán is ott van, ugyanazzal a töltöttséggel, izzással és gőzsugárral. A kis oxigénpalack a hajótest másik oldalára kerül.
- Telefonon a műszerfal kb. 20 px-szel magasabb. Összecsukott műszerfalon (700 px-nél alacsonyabb kijelző) a tartály ötödik lapka.

## 2. Szabály
Ma: a gáz (metán, ppm) csak kb. 35 km mélységig fordul elő; a szellőztetés gombja az adatlapon és a riasztási listában van elrejtve.
Új: a tartály szívja el a gázt, a régi Szellőztetés gomb megszűnik, a riasztás gombja is a tartályt üríti.

- SI-ben: `V` [m³], `T` [K], `p` [Pa]; `dp/dt = (ṅ_kőzet + ṅ_zseb)·R·T/V`, `p ≤ p_max` = 1,6 MPa (16 bar).
- `ṅ_kőzet`: fúrás közben minden mélységben (üledékben metán, lejjebb vízgőz, CO₂, hélium), kb. 5 perc fúrás alatt telik meg; `ṅ_zseb`: gázzsebben kb. 40 mp alatt.
- Amíg van hely a tartályban, a gázzseb ppm-értéke 300 alatt marad: nincs gázgyulladás.
- Lefúvatás: `dp/dt = −(p − p0)/τ`, τ ≈ 0,5 s.
- **Tele tartály (eldöntendő, 5. pont):** a fúrás 20%-kal lassabb; gázzsebben visszatér a mai gázveszély. Magától nem robban, a gépet nem pusztítja el.
- Offline és háttérben eltelt idő alatt a tartály nem telik és nem lassít. A bázison magától kiürül.
- Mentés: egyetlen új mező, `S.gt` = {p}; hiányzó mező = üres tartály.

## 3. Fájlok
| Új | Szerep |
|---|---|
| `data/gastank.js` | számok |
| `core/physics/gastank.js` | képletek, DOM nélkül |
| `js/gastank.js` | menet, mentés, koppintás |
| `render/gastank.js` | tartály a pulton és a gépen, gőzsugár |
| `audio/gastank.js` | sziszegés, szelepcsörgés |
| `data/dials.js`, `render/dials.js` | a két óra és a négy élő kép |
| `ui/screens/dials.css` | elrendezés |

Módosul: `js/drillui.js` (`ins()`, `gauges`, riasztás gombja), `js/drivehaz.js` (`vent`, gáz-bekötés), `js/o2tank.js` (a palack helye), `js/warn.js`, `ui/screens/wide.css`, `ui/screens/dash.css`, `index.html`, `sw.js`, `lang/*.js` (11 nyelv), `mobile.yml` csak új mappánál.

## 4. Teljesítmény, szélső esetek, tesztek
- A képek vászonra sülnek, és csak 1%-os változásnál készülnek újra; képkockánként csak a mutató mozog. A tartály csak lüktetéskor, lefúvatáskor rajzol folyamatosan. A ciklusban nincs foglalás.
- Esetek: 0 K / 0 m³ védelem, `NaN` a mentésben, koppintás üres tartálynál, kétszeri koppintás, szünet, HAZA, csörlő, túloldal, Sandbox, próbaverzió, 320 px széles kijelző, leghosszabb nyelv.
- `tests/`: töltődés (normál, 0, maximum), lefúvatás, offline kimaradás, régi mentés, 12 nyelv, laptop- és telefonképek.

## 5. Eldöntve (tulajdonosi döntés): A változat
Mi történjen, ha a tele tartályt nem ürítik ki? **A: 20%-kal lassabb fúrás, gázzsebben gázveszély.** Elvetve – B: semmi, a szelep magától lefúj. C: a páncél is sérül.
