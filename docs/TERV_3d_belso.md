# Terv: a 3D-nézet új kapcsolói (páncél, ajtó, belső nézet)

Állapot: jóváhagyva és megépítve (v8.16). A v8.30-tól a felnyíló szárnyak helyett a játék csúszó páncélhüvelyei vannak (`docs/TERV_muhely3.md` 5. pont). Hely: `medve/` (önálló oldal) és ugyanez a játékban a Tudás fülről (`ui/screens/walk.js`).

## Mit lát a játékos
Három új kapcsoló a csúszkák mellett:
1. **Páncélzat – fent / fel:** a burkolat lapjai a gép két oldalán és tetején szétnyílnak és megemelkednek, alattuk látszik a gépház. Visszakapcsolva a helyükre csúsznak.
2. **Ajtó – ki / be:** a tengeralattjáró-ajtó kézikereke elfordul, majd az ajtó kinyílik; mögötte megvilágított belső tér.
3. **Belső nézet – fúrás közben:** a páncél és a futómű áttetsző lesz, a gép fúró állásba húzódik, a fej forog. Látszik a kőzet útja: fúrófej → daráló → raktár; ha a raktár tele van, a két alsó csiga hátraviszi a fölösleget a kidobóhoz. A darabok egyre kisebbek, néhány érc fénylik.
   A gépben látszik az üzemanyagtartály (a szintje fogy és újratelik), a hajtómű (forog, terhelésre izzik), a hajtótengely a fejig, és a generátor. A részekre koppintva az alsó sáv megnevezi őket.

## A raktár
- Helye a hátsó kocsi közepe, a kazán és a csukló között: egy 3,2 × 2,2 × 1,95 m-es, kivehető tartály (13,7 m³), ugyanaz, amelyet a Depó kiemel és kibillent. A kőzet a daráló után a mennyezet alatt érkezik, és felülről hullik bele.
- Fúrás közben alulról rétegesen telik, minden kőzet a saját színével; a felszíne kúpos, a természetes rézsűszögnek megfelelően. Oldalán szintjelző, mellette a súly tonnában.
- Mennyi fér bele: `m = V·ρ/k`, ahol `ρ` a tömör kőzet sűrűsége (2700 kg/m³), `k` a lazulás (1,3). A 13,7 m³-es tartályba színültig 28 t, kúposan kb. 80%-ig töltve 23 t fér, tehát a 10–20 t valóban befér.
- A magasabb raktérszintek több száz tonnája ekkora tartályban nem valós; ott a kijelző a telítettséget mutatja százalékban, a tonna csak 20 t-ig jelenik meg.
- Tele raktárnál a fölösleg a két alsó csigán hátra, a kidobón át távozik.

## Fizika (SI, `medve/js/flow.js`, böngésző nélkül is tesztelhető)
- Kivájt térfogatáram: `Q = π·R²·v`, ahol `R` a fej sugara (m), `v` a haladás (m/s, a fordulattal arányos).
- Lazult térfogatáram: `Q_l = Q·k`, `k` = 1,3 (1,15–1,40 között korlátozva).
- A szemcsék sebessége egy szakaszon: `u = Q_l / A`, `A` a szakasz keresztmetszete (m²), legalább 1e-6-tal osztva; álló fejnél minden megáll.

## Fájlok
- új: `medve/js/flow.js` (képletek, útvonal), `medve/js/inside.js` (belső részek, szemcsék), `medve/js/panels.js` (páncéllapok, ajtó);
- módosul: `stage.js`, `app.js`, `text.js`, `index.html`, `medve.css`, `sw.js` (`WALK_PRE`), 11 nyelvi fájl, `tests/medve3d.js`.
- A modellben a burkolat és az ajtó egybeépült: betöltéskor hely és anyag szerint választjuk le őket, a modellfájl nem nő.

## Szélső esetek, teljesítmény
- A szemcsék egyetlen rajzhívással, előre lefoglalt tömbökből mennek; gyenge gépen feleződik a számuk.
- Nyitott ajtó vagy felemelt páncél mellett a belső nézet előbb mindent visszacsuk.
- „Kevesebb mozgás” mellett a kapcsolók azonnal váltanak, a szemcsék állnak.
- Tesztek: 0 fordulat, legnagyobb fordulat, hibás bemenet, tömegmegmaradás; minden nyelven kiférő feliratok telefonon és laptopon.

## Mi lett másképp az építés közben
- **A raktár 17,5 t-t bír, nem 23-at.** A behúzott megfigyelőárboc a raktár közepén áll, ezért a tartály az árboc aknáját körülveszi: 8,45 m³ laza kőzet fér bele. A kijelző mindig tonnát ír, a százalékra nem volt szükség.
- **A tartály, a turbina és a generátor hátul, a kazán mögött és alatt van.** A raktár alatti helyet a behúzott lánctalpak foglalják el. A hajtómű gőzturbina, mert a gépben kazán van.
- **A hajtótengely a két lánctalpakna közötti keskeny gerincben fut**, a csuklónál kardánnal, a fejnél fogaskerékpárral.
- **A kőzet zárt csigákon megy fel, a két kocsi között a csukló tengelyében ejtve át**, így kanyarban sem szóródik ki.
- **A páncél két-két szárnya a tető gerincén nyílik fel**; az ajtó a szárnnyal együtt emelkedik.
- Egy teljes kör (feltelik → a fölösleg hátul kihullik → kirakodás és tankolás) 24 fordulat/percnél kb. 53 mp.
- További új fájlok: `medve/js/xray.js` (áttetsző burkolat, végigfutó fénysáv), `medve/js/kit.js` (térbeli alapformák).
