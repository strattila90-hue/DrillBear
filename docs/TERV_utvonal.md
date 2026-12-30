# TERV – izzó útvonal az érchez (jóváhagyásra vár)

**Kérés:** vörösen izzó vonal jelölje az utat a keresett érchez; látszódjon, mit csinál éppen a gép; X-szel elvethető, és a térképen másik érc választható.

## Működés
1. **Izzó vonal** a kőzetben, a fúrófejtől a telérig. Mögötte nincs vonal. Kézi vezetésnél is látszik (halványabban), eltérve legfeljebb 2 mp múlva az új helyről indul. Felszínen, szabadesésben, HAZA közben nincs.
2. **Mit csinálunk:** a célsáv második sora: „Odamegyek · még 120 m”, „Fúrom az ércet · 12 / 50 kg”, „Megvan, irány haza”, illetve kézi vezetésnél „Kövesd a vonalat · 120 m”. A telér elérésekor a vonal egyszer felizzik.
3. **X a célsáv végén** (44×44): megállítja az automatát, törli a célt (`S.og`), eltünteti a vonalat, a nyilat és a sávot, és a térképet nyitja a katalógussal. A telér és a kifúrt rész megmarad: ugyanazt az ércet választva onnan folytatódik. Kérdés nincs, mert semmi nem vész el.

## Fájlok
- új: `data/oreline.js` (szín, vastagság, ütem), `core/gfx/oreline.js` (a vonal vágása a fejnél, hátralévő hossz; tiszta, tesztelt), `render/oreline.js` (rajz a `hud` eseményre)
- módosul: `ui/screens/oregoal.js`, `.css` (állapotsor, X), `js/orecat.js` (`OREC.drop()`), `render/orefind.js` (nyíl cél nélkül nem látszik), `index.html`, `sw.js`, 11 nyelvi fájl, `tests/orecat.js`, `tests/oreline.js`

## Számítás (SI)
A pontok az `OREG.pts`-ből (m); a fejhez legközelebbi pont vetítéssel, a hátralévő hossz a szakaszhosszak összege.

## Szélsőséges esetek
Nincs terv vagy üreg zárja el az utat: a vonal az akadályig tart. Rétegben szétszórt ércnél a tervezett fúrás végéig. „Kevesebb mozgás” mellett nincs lüktetés. Képen kívüli pontok nem rajzolódnak.

## Teljesítmény
Egyetlen útvonal, három vonalhúzás, elmosás és új objektum nélkül; képkockaidő előtte és utána mérve.
