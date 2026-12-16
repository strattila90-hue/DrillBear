# Folytatási pont – 7b-5 (PixiJS v7): diagnosztika a valós mobilos GPU-méréshez

Ág: `claude/pixi-v7-1797399306`. A `main` v6.15 marad. Verzióemelés és merge **csak** a felhasználó külön jóváhagyásával.
Részletek: `docs/HANDOFF_PIXI_V7.md` → „7b-5” szakasz és a 4. rész 9. pontja (mérési protokoll).

## Elkészült
- `js/diag.js`: a jelentésben benne van az eszköz és a GPU (személyes adat nélkül), a becsült Pixi textúramemória, a WebGL-környezetvesztés, a depó (`GDEP`), a motor, a hiszterézis és a CALM állapota. Képkockaidő-mérés 4 módban: gyors, (a) depó, (b) újranyitás, (c) tartós játék.
- `js/gfx.js`: `GFX.nl` – az összes környezetvesztés száma.
- `js/gfxdepot.js`: `GDEP.bms` (a legutóbbi sütés ideje, ms) és `GDEP.bat` (az időpontja).
- `tests/diag7b5.js` (`Z76`, 9 teszt), bekötve a `tests/run.js`-be.
- Nincs új fájl a játékban, ezért az `index.html` és az `sw.js` listája nem változott; verzióemelés sem történt.

## Teszteredmények
- `node check.js`: Syntax OK.
- `node tests/par.js 4`: 834 sikeres, 0 sikertelen.
- Soros `npm test`: 834 sikeres, 0 sikertelen.

## A tulajdonos első mérései (Android 17, 2506BPN68G, APK, 394×853, DPR 3,25)
- v6.15 gyors mérés: 82,4 és 84,4 fps. **Ez a Beállítások képernyőjén mért**, ott a világ nem rajzolódik, tehát nem játék közbeni adat.
- Képernyőképek játék közben (a verzió nincs megadva): a hibakereső mindenhol „FPS 20, dt 49–50 ms”, a jelző „20 fps · Q2 · 2×” (kézi 2-es minőség, 2×-es felbontás-sapka). Mivel mindkettő 20 fps-en telítődik, a valós sebesség **legfeljebb 20 fps**. Ezt a 7b-5 (c) mérése levágás nélkül megmutatja.
- Erre válaszul: a (c) mérés csak a látható fúrás nézetben indul, a gyors mérés felirata jelzi, hogy menüben mér, az „offline” sor pedig az APK-ban helyesen jelenik meg.

## Nyitott (a tulajdonosnál)
1. A valós mobilos mérés a protokoll szerint (HANDOFF 4. rész, 9. pont), lehetőleg a v6.15-ös összevetéssel.
2. ~~A depó 12 képe kerüljön-e az offline előtöltésbe.~~ **Eldöntve: igen** – kész (`sw.js` `GDEP_PRE`, `Z75`), a GPU-feltöltés lusta maradt.
3. A QA-képek jóváhagyása valós eszközön.
4. Ezek után a reviewer (Muse) dönt a `main` merge-ről és a verzióemelésről.

## Jelentésminta – SZINTETIKUS ADATOK, NEM MÉRÉS
A Node-tesztkörnyezetből generálva. A GPU-név, a modell, a textúrák és a képkockaidők kitaláltak (16,7 ms + minden 97. képkockán 55 ms), csak a formátumot mutatják. Valós eszközös szám nincs benne.

```text
Drill Up v7.0-ág diagnosztika
FPS: 58.4 (átlag 17.1 ms, 95%: 16.7 ms, max 55 ms, 350 képkocka)
— Eszköz —
Eszköz: Android 14 · Chrome 131 · modell: MINTA-MODELL · mobil
GPU: MINTA-GPU (szintetikus) (MINTA) · forrás: WEBGL_debug_renderer_info · WebGL2
Minőség: 2 (mód: a) · DPR 1 · kijelző 0×0 · 8 mag, 8 GB
Telepített app: nem · offline (SW): nem · rezgés: nem · képernyő-ébrentartás: nem · hang: igen · védett tároló: nem
— Rajzolómotor —
Aktív: Pixi WebGL (composite)
Lassú-GPU hiszterézis: átlag 0 ms / határ 8 ms · tartás 0/240 · bemelegedés 0 · minták 0
Nyugodt kép: ki
WebGL környezetvesztés: 0 · helyreállítás: 0 · utolsó: még nem volt
— Pixi textúramemória (BECSLÉS, nem mért érték) —
Becsült összesen ≈ 9.3 MB · képek: 6.3 MB (2 db) · sütött RenderTexture: 3 MB (2 db) · mipmap: 1 · forrás: GPU-ra feltöltött textúrák
Képlet: realWidth × realHeight × 4 B, mipmappel × 1,333
Sütések: depot 1024×640 ≈ 2.5 MB
— Depó (GDEP) —
Sütött RenderTexture: aktív (1024×640) · képek: 12/12
Utolsó sütés: 25 ms, 40 mp ezelőtt · sütések: 2 · újrasütések: 1 · felszabadítások: 1 · tartott képkockák: 0 · C2D-visszaesés: 0
— Képkockaidő-mérések —
(a) Depó megnyitva: 58.5 fps · átlag 17.1 ms · p95 16.7 ms · max 55 ms · akadás (>50 ms): 12 · 1170 képkocka / 20 s · Pixi-depó képkocka: 100% · sütés +0 · tartott kép +0 · C2D-visszaesés +0 · Pixi WebGL
(b) Újranyitás a 60 mp-es felszabadítás után: 58.5 fps · átlag 17.1 ms · p95 16.7 ms · max 55 ms · akadás (>50 ms): 12 · 1170 képkocka / 20 s · Pixi-depó képkocka: 100% · sütés +0 · tartott kép +0 · C2D-visszaesés +0 · Pixi WebGL
(c) Tartós játék: 58.5 fps · átlag 17.1 ms · p95 16.7 ms · max 55 ms · akadás (>50 ms): 36 · 3510 képkocka / 60 s · Pixi WebGL
Gyors mérés (6 mp): 58.4 fps · átlag 17.1 ms · p95 16.7 ms · max 55 ms · akadás (>50 ms): 4 · 350 képkocka / 6 s · Pixi WebGL
Mélység: 0 m · mentés: 0 kB
Értékelés: Kiváló – sima 60 fps
```

```text
Drill Up v7.0-ág diagnostics
FPS: 58.4 (avg 17.1 ms, 95%: 16.7 ms, max 55 ms, 350 frames)
— Device —
Device: Android 14 · Chrome 131 · model: MINTA-MODELL · mobile
GPU: MINTA-GPU (szintetikus) (MINTA) · source: WEBGL_debug_renderer_info · WebGL2
Quality: 2 (mode: a) · DPR 1 · screen 0×0 · 8 cores, 8 GB
Installed app: no · offline (SW): no · vibration: no · wake lock: no · audio: yes · persistent storage: no
— Renderer —
Active: Pixi WebGL (composite)
Slow-GPU hysteresis: avg 0 ms / limit 8 ms · hold 0/240 · warm-up 0 · samples 0
Calm display: off
WebGL context loss: 0 · restored: 0 · last: none yet
— Pixi texture memory (ESTIMATED, not measured) —
Estimated total ≈ 9.3 MB · images: 6.3 MB (2 pcs) · baked RenderTexture: 3 MB (2 pcs) · mipmap: 1 · source: textures uploaded to the GPU
Formula: realWidth × realHeight × 4 B, × 1.333 with mipmaps
Bakes: depot 1024×640 ≈ 2.5 MB
— Depot (GDEP) —
Baked RenderTexture: active (1024×640) · images: 12/12
Last bake: 25 ms, 40 s ago · bakes: 2 · re-bakes: 1 · releases: 1 · held frames: 0 · C2D fallback: 0
— Frame-time measurements —
(a) Depot open: 58.5 fps · avg 17.1 ms · p95 16.7 ms · max 55 ms · hitches (>50 ms): 12 · 1170 frames / 20 s · Pixi depot frames: 100% · bakes +0 · held frames +0 · C2D fallback +0 · Pixi WebGL
(b) Reopen after the 60 s release: 58.5 fps · avg 17.1 ms · p95 16.7 ms · max 55 ms · hitches (>50 ms): 12 · 1170 frames / 20 s · Pixi depot frames: 100% · bakes +0 · held frames +0 · C2D fallback +0 · Pixi WebGL
(c) Sustained play: 58.5 fps · avg 17.1 ms · p95 16.7 ms · max 55 ms · hitches (>50 ms): 36 · 3510 frames / 60 s · Pixi WebGL
Quick measurement (6 s): 58.4 fps · avg 17.1 ms · p95 16.7 ms · max 55 ms · hitches (>50 ms): 4 · 350 frames / 6 s · Pixi WebGL
Depth: 0 m · save: 0 kB
Verdict: Excellent – smooth 60 fps
```
