# Folytatási pont – 7b-4 zárókör (PixiJS v7)

Mentés dátuma: 2026-12-16. Ág: `claude/pixi-v7-1797399306`, utolsó commit: `973b026`.
A `main` v6.15 (`VER='6.15'`, `sw.js` `V='drillup-v213'`); verzióemelés és merge **csak** a felhasználó „élesítsd” utasítására.

Részletes műszaki állapot: `docs/HANDOFF_PIXI_V7.md` (7b-2, 7b-3, 7b-4 rész) – folytatás előtt azt olvasd el.

## Ahol abbamaradt

Az utolsó nyitott kérdés a felhasználónak:

> **Elkészítsem a diagnosztika textúramemória-bővítését a valós eszközös méréshez?**

Erre a válaszra várunk. Igen esetén a teendő (előbb rövid terv, `CLAUDE.md` 4–5. pont):
- `js/diag.js`: a diagnosztikai jelentés (Beállítások → „Diagnosztika futtatása”) egészüljön ki a következőkkel:
  - a Pixi textúramemória becslése: a betöltött és a sütött textúrák szélesség × magasság × 4 bájt, MB-ban;
  - `GFX.state`, `GFX.reason`, `GFX.gen` (helyreállítások), a környezetvesztések száma (`GFX.loss`);
  - a depó-statisztika: `GDEP.st` (bake, frame, rel, hold, fb);
  - a felszín: `GSURF.st`, `GSITE.st`.
- A szövegek magyarul és angolul (`L(hu,en)` / `js/i18n_en*.js`).
- A mérés ne foglaljon a fő ciklusban, csak a diagnosztika futásakor számoljon.
- Teszt a `tests/` alá (Z75 vagy új csoport), majd `node check.js`, `npm test`, `node tests/par.js 4`.

## A 7b-4 kikötéseinek állapota

| Kikötés | Állapot |
|---|---|
| 1. Soros `npm test` tisztázása | **Kész.** Ok: véletlen világmag → gázzseb a manőver-tesztek útvonalán. Rögzített mag (`GAS_FREE_SEED`), 40 × 40 seedelt futás és 8 teljes seedelt futás zöld. Melléktermék: metán-figyelmeztetés „undefined” hibája javítva. |
| 2. Valós mobil GPU-mérés | **Nyitott** – csak valós eszközön. Forgatókönyv a HANDOFF 4. rész 9. pontjában. A környezetvesztés-helyreállítás hibája (üres sütések) javítva (`GFX.gen`), a C2D-tartalék böngészőben kipróbálva. |
| 3. QA-képek jóváhagyása valós eszközön | **A felhasználónál.** |
| 4. Offline és APK | **Ellenőrizve.** Repülő módban indul; a depó Pixi-képei offline csak korábbi online megnyitás után vannak meg (különben C2D). Nyitott döntés: a depó 12 képe (~5 MB) kerüljön-e az `sw.js` előtöltésébe. APK-növekmény 7b-3: ~0,26 MB. |
| 5. HU/EN és CALM | **Ellenőrizve.** Ablakfény CALM-ban pontosan 0,55× (2,94 → 1,617). |
| Vetítés tisztázása | **Kész.** Végleges: 2:1 (26,565°); a 4:3 elvetve; minden elem egy rácslapon. |

## A felhasználó nyitott döntései
1. Készüljön-e a diagnosztika textúramemória-bővítése (a fenti kérdés).
2. A depó 12 képe menjen-e az offline előtöltésbe.
3. A QA-képek jóváhagyása valós eszközön; a valós mobilos mérés eredménye.
4. Ezek után a reviewer (Muse) adja meg a `main` merge és a verzióemelés verdiktjét.

## Hasznos parancsok

```bash
git checkout claude/pixi-v7-1797399306 && git pull
```

```bash
node check.js
```

```bash
npm test
```

```bash
node tests/par.js 4
```

```bash
node tests/run.js Z75
```

```bash
python3 -m http.server 8766
```
