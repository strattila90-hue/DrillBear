# Terv: pénz csak az elküldött vonatért (v7.54)

Állapot: **jóváhagyva és elkészült (2026-12-24); fizetés a gombnyomáskor.** Kérés (tulajdonos, 2026-12-24): a nyersanyag a depóban felhalmozható, pénz csak akkor jár érte, ha a játékos egy gombbal elküldi a vonatot; így értelme lesz a depó kapacitásának és a vonat sebességének.

## 1. Ma
- Kirakodáskor a szalag azonnal fizet (`DEP.step`), a vonat magától elindul (`DEP.autoEnd`, illetve teli depónál). A kapacitásnak és a mozdonynak ezért alig van szerepe.

## 2. Új szabály
1. **Kirakodás:** a rakomány a depóba kerül, pénz nem jár érte. Ha a depó megtelt, a maradék a gépen marad.
2. **Vonat indítása:** csak gombnyomásra. A gomb mutatja a rakományt és az árát. A vonat a legértékesebb anyagot viszi előre, a vagonok kapacitásáig.
3. **Fizetés: induláskor**, a gomb megnyomásakor (napi ár × minőség).
4. Amíg a vonat úton van, nem indítható új. A visszaérésig hátralévő idő a gombon látszik.
5. A napi ±15%-os ár és a napi 1,5% minőségromlás marad: érdemes jó árra várni, de nem örökké.

| Épület | Szerepe |
|---|---|
| Depó kapacitás | mennyit lehet jó árra félretenni |
| Szalag | milyen gyors a kirakodás |
| Vagonok | mennyi pénz jön egy indításért |
| Mozdony | milyen sűrűn lehet indítani; legfeljebb `M_vagon / T_kör` (kg/s) adható el |

## 3. Adatok, mentés
- A mentés formátuma nem változik (`S.dp`, `S.dq`, `S.dpf`, `S.tw`).
- `S.dpp` (a régi mentésben már kifizetett készlet) marad: azért a vonat nem fizet még egyszer. Új tétel nem kerül bele.
- A számok (kapacitás, vagon, köridő) nem változnak.

## 4. Szélső esetek
- **Üres kassza:** a vonat ingyen indul, ezért a játék nem akadhat el; egy kis rakomány is elküldhető.
- **Teli depó, teli gép, úton lévő vonat:** a gomb visszaszámol, utána indítható.
- **Bezárt játék:** az úton lévő vonat közben visszaér (mint ma); magától nem indul új.
- **Gépvesztés:** a depó készlete és a vonat megmarad.
- 0 kg, hibás ár vagy NaN: nincs indulás, nincs jóváírás.

## 5. Érintett fájlok
- Új: `core/game/depotsale.js` (tiszta számítás: rakodási terv, ár), `tests/v754.js`.
- Módosul: `js/depot.js` (a szalag nem fizet, nincs automata indulás, gombszövegek), `js/depotui.js` (készlet értéke), `js/tutorial.js` (ha a lépés a kirakodáskori pénzre vár), `tests/v719.js`, `index.html`, `sw.js`, mind a 10 nyelv.
- A fő ciklusban nincs új foglalás.

## 6. Tesztek
- Kirakodás után a pénz változatlan; indításkor pontosan a terv ára jár, egyszer.
- Teli depó, részleges vagon, úton lévő vonat, 0 kg, NaN; régi mentés `S.dpp`-vel nem fizet kétszer.
- Új játék: az első rakományból újra lehet tankolni.
