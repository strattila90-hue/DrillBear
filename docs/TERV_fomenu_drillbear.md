# Terv: DrillBear logó és reteszes indítógomb a főmenüben

Jóváhagyva: 5. logóvázlat, „Mehet a főmenübe”.

## Elkészült
- `tools/logo.js`: a logó rajza SVG-ből, rétegenként `assets/logo/*.webp` képpé sütve; ugyanez festi a gép nevét a főmenü képére (`assets/medve_hero.jpg` magyarul M.E.D.V.E. 01, `assets/medve_hero_en.jpg` minden más nyelven B.E.A.R. 01). Eredeti kép: `tools/medve_hero_src.jpg`.
- `data/mmlogo.js`: elrendezés és idők. `js/mmlogo.js`: logó, retesz. `ui/screens/mainmenu.css`: stílus.
- Retesz: `HOLD_S` ideig nyomva kell tartani; elengedve visszaugrik. Kattanáskor a gép az LL-csuklónál behajlik, a fúrófej forog, majd indul a játék.
- Billentyűzettel Enter/Szóköz nyomva tartva; képernyőolvasóval egyszerű aktiválás; „kevesebb mozgás” mellett hajlás, rázkódás és forgás nélkül.
- Alkalmazásikon és SA-vízjel: `tools/icon.js` (minden méret egy paranccsal); a vízjel a menükben és a `tools/promo.js` képein.
- Tesztek: `tests/mmlogo.js`.

## Hátravan
1. „Az alkotóról” gomb a tájékoztatókkal, 10 nyelven.
2. A név cseréje mindenhol (Core Quest / DrillUp helyett DrillBear) és a képek (README, poszter, áruház) újragyártása vízjellel. Az appId, a mentések kulcsai és a webcímek nem változnak.
