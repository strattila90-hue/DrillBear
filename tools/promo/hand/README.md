# A promóvideó rajzoló keze

Az élethű kéz és ceruza képei nincsenek a repóban, ezekkel a programokkal állíthatók elő (Python 3.13, `pip install bpy scipy numpy`):

1. `hand.py` + `grip.py` – a MakeHuman alapmodell jobb kezének csontjai, bőrözése, háromujjas ceruzafogása és az ujjak mozgása → `$OUT/grip.npz`
2. `scene.py` + `grid.py` – Blender (Cycles) jelenet: bőr, erek, ráncok, ceruza, lámpafény → `$OUT/grid/*.png` és `proj.npz`

```
export MPFB2=<anny csomag>/anny/data/mpfb2 SKIN=<ara3d-data csomag>/assets/textures/skin_middleage_caucasian_male.jpg OUT=<mappa>
python grip.py && python grid.py
HAND=$OUT/grid node tools/promovideo.js docs/promo-hu.mp4 hu
```

Forrás: MakeHuman / MPFB2 alapmodell, csontváz és bőrkép – CC0 1.0 (a PyPI `anny` és az npm `ara3d-data` csomagjából). A képek saját renderelések.
