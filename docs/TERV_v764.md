# Terv: képhibák, vissza gomb, egyszerű pajzs, önálló SG-3 (v7.64–v7.66)

Állapot: tulajdonosi jóváhagyással („Mehet a terv ebben a sorrendben, óránként 250 000 Ft bevétellel”).

**Cél:** natív app-érzet, tiszta kép, egy pillantásra olvasható pajzs, és egy SG-3, amivel csak annyi a dolog, hogy szárat kap és logisztikát.

## 1. v7.64 – képhibák és vissza gomb
- Akna-ácsolat: nincs „X” a járat vége alatt (`js/hd2dshaft.js`).
- Füst, gőz, por: mélyben csak a járatok belsejében látszik (`render/smoke.js`).
- Menü és játék között rövid áttűnés; a váltás utáni első, még be nem állt képkockát takarja.
- Vissza gomb (`js/backnav.js`): ablak → lap → Fúrás → főmenü → második nyomásra kilépés. Androidon a `MainActivity` hívja.

## 2. v7.65 – pajzs
- Felső sáv: pajzs ikon + nagy százalék (zöld > 60, sárga > 30, vörös).
- Panel: nagy szám, a gép öt színezett része, két sáv: Hő (a legmelegebb rész) és Nyomás. A rétegek, a metszet és a táblázat megszűnik.

## 3. v7.66 – SG-3
- Csak fúrószár vehető, egyféle (acél). Magától fúr ~1 m/s-mal, amíg van szár, bezárt játéknál is. A meglévő szárak (a, s, t) és a mélység megmaradnak.
- Olaj mentésenként 1200–2600 m között (a világ magjából). Aki már mélyebb, annál azonnal talál.
- Találat: látható kitörés, amíg a logisztika (5 millió Ft) meg nincs véve; utána szivattyú, tartály, járó teherautók.
- Bevétel: 250 000 Ft / valós óra, legfeljebb 24 óra gyűlik kikapcsolt játéknál; a kötbér bevételébe is számít (`CTR.add`).
- A szár a föld alatt a valódi mélységig látszik, a gép előtte halad el; ütközés nincs.
- Megszűnik: toronyfejlesztés, fejcsere, WOB, iszap, törés, magminta-, rekord- és mérföldkő-jutalom.

**Megfontolt utak:** a régi SG-3 egyszerűsítése kapcsolókkal (sok halott kód marad), vagy új, kis modul a mentésmezők megtartásával (választott).
**Nem cél:** a többi olaj- és gázmező (`js/hydro.js`) változatlan.
