"""DrillBear – a főmenü beomló járata: assets/menu/fill.webp. A lefelé induló gép mögött ez a kőtörmelék tölti ki a gombok sziklái közti hasadékot
(js/mmdrill.js fill). Anyaga és fénye a tools/menu_eye.py szikláié. Futtatás: python3 tools/menu_fill.py   Hosszak a menü d egységében."""
import os
import numpy as np
from PIL import Image

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
FX, FY, FW, FH = 6, 36, 66, 82                                      # képpont / d, a kép teteje (d a gombsortól), mérete: data/mmdrill.js FILL
rng = np.random.default_rng(11)
n = lambda v, a, b: np.clip((v - a) / (b - a), 0, 1)
sm = lambda t: t * t * (3 - 2 * t)
half = lambda v: 19.6 * (1 - np.clip((v - 55) / 39, 0, 1) ** 9)       # data/mmdrill.js HULL, ARC, CONE
yy, xx = np.mgrid[0:FH * FX, 0:FW * FX].astype(float)
X, Y = xx / FX - FW / 2, yy / FX + FY
c = np.asarray(Image.open(R + '/gfx/cave_rock.png').convert('L').resize((512, 512), Image.LANCZOS)).astype(float) / 255

# kövek: véletlen magpontok, a nagyobbak előnnyel; csak az marad, amelyik a hasadékba esik
P = []
for _ in range(6000):
    y = rng.uniform(FY + 4.5, FY + FH - 4)
    w = 19.6 if y < 88 else 19.6 - (y - 88) * .35
    x, r = rng.uniform(-w - 1.5, w + 1.5), rng.choice([1.6, 3.0, 4.6, 6.4], p=[.22, .26, .28, .24])
    y = max(y, 41 + r * .75 + rng.uniform(0, 1.5))                   # a kupac teteje egyenetlen, a párkányok magasságában
    if all((x - a) ** 2 + (y - b) ** 2 > ((r + q) * .8) ** 2 for a, b, q in P):
        P.append((x, y, r))
P = np.array(P)
wx = X + (c[((yy * .9) % 512).astype(int), ((xx * .9) % 512).astype(int)] - .5) * 1.6
wy = Y + (c[((yy * .9 + 200) % 512).astype(int), ((xx * .9 + 90) % 512).astype(int)] - .5) * 1.6
d1, d2, idx = np.full(X.shape, 1e9), np.full(X.shape, 1e9), np.zeros(X.shape, int)
for i, (px, py, r) in enumerate(P):
    d = np.hypot(wx - px, (wy - py) * 1.12) / r
    m = d < d1
    d2 = np.where(m, d1, np.minimum(d2, d))
    idx = np.where(m, i, idx)
    d1 = np.where(m, d, d1)
px, py, r = P[idx, 0], P[idx, 1], P[idx, 2]
gap = (d2 - d1) * r                                                 # távolság a kő szélétől
body = np.minimum(sm(n(gap, .1, .9)), 1 - n(d1, 1.45, 1.7))
dx, dy = (wx - px) / r, (wy - py) / r
ang = idx * 137 % 360
tex = c[((yy * .95 + ang * 1.3) % 512).astype(int), ((xx * .95 + ang * 2.1) % 512).astype(int)]
lit = (.16 + 1.5 * tex ** 1.25) * (.78 - .34 * dy + .10 * dx) * (.8 + .4 * ((idx * 71) % 97) / 97)
near = np.exp(-np.clip(Y - 40, 0, None) / 60)
col = np.clip(lit, .04, 2)[..., None] * (np.array([122, 88, 74]) + near[..., None] * np.array([70, 25, 2]))
crack = np.stack([38 + 70 * near, 14 + 24 * near, 9 + 2 * near], -1)   # a rések mélyén halvány parázs
col = col * (.66 - .16 * n(Y, 46, 95))[..., None]                       # a szomszédos sziklák tónusa
rgb = col * body[..., None] + crack * (1 - body[..., None])
a = (1 - n(d1, 1.5, 1.8)) * n(FY + FH - Y, 0, 14)
# a hasadék két fala mellett is tömör
a = np.maximum(a, sm(n(half(np.minimum(Y, 90)) + .5 - np.abs(X), 0, .5)) * n(Y, 42.5, 43.2) * n(94 - Y, 0, 6))
Image.fromarray(np.dstack([np.clip(rgb, 0, 255), a * 255]).astype('uint8'), 'RGBA').save(R + '/menu/fill.webp', quality=82, method=6)
