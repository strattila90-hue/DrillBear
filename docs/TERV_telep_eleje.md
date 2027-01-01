# A telep eleje, daru a térben, aknaszáj, nagyobb játékkép (v8.43)

## Mit és hol
| Kérés | Megoldás | Fájl |
|---|---|---|
| Futódaru pályája, kerekei | két sín és két keret 3,6 m-rel a gép mögött és előtt, a távlat szerint | `render/yardgate.js`, `render/gantry.js` |
| Épületek töve | talajárnyék és a falnak fújt homok az épület után rajzolva | `YGATED.LIST` `ft`, `FRONT` |
| Nap és hold nagyításkor | hely és méret a képernyőn számolva, a horizont mögül kel | `core/gfx/orb.js` |
| Fák, kapu, kerítés | Blenderben készült képek egyetlen lapon | `tools/yard/gate.py` |
| Belefúrás | földhányásos aknaszáj, két képben: a gép mögött és előtt; 1,6 m mélyen nyílik ki teljesen | `YGATE.mouths` |
| Kanyar | a fúrás utáni első szabad lépés nem ugrik; irányváltáskor a farok nem lendül ki | `index.html`, `js/lkview.js` |
| Üres helyek a műszerfalon | alacsonyabb sorok és menü, az üres üzenetsáv nem foglal helyet | `ui/screens/compact.css` |

## Képletek
- Távlat: `f = D/(D+y)`, `z = H·y/(D+y)`, `H = 17 m`, `D = 70 m`; a gép elé negatív `y` kerül.
- Égitest: `hs` a horizont a képernyőn, `A = max(MIN, K·min(hs, TOP·h))`, `y = hs + R − sin(πu)·(A + R)`; a rajz koordinátáiba a nagyítás inverzével.

## Mérés
Játékkép aránya: 412×892: 59,3% → 66,1%; 360×640: 45,2% → 53,3%.
