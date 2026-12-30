"""DrillBear – a kőzetbe ágyazott ásványdarabok atlasza (data/ores.js VEIN_ATLAS).
Bemenet: assets/ores/ores_*.webp (a 24 kézzel rajzolt ásvány – ezek az Ásványtár ikonjai maradnak).
Kimenet: assets/ores/vein_*.webp, 1024x1024: soronként egy ásvány, 4 oszlop = 4 változat (256x128-as cellák).
Egy darab: összenőtt kristályszemcsék (Voronoi-cellák, mindegyik a rajzolt kristály más, elforgatott részletét mutatja)
szabálytalan, zajos körvonalban; a peremén a kőzet árnyéka fekszik rá (beágyazás), körülötte leszakadt szemcsék.
Futtatás: python tools/ores_vein.py [kimeneti mappa] [upper|mid|deep|need]"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'ores')
OUT = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] else R
W, H, SS = 256, 128, 2
# ásvány: (atlasz, oszlop, sor, szemcse px, nyújtás, dőlés szórása, forrás-kivágás x0,y0,x1,y1 a cellán belül)
G = [('upper', [(26, 2.0, .5, .28, .16, .80, .70), (30, 1.1, .3, .22, .15, .85, .80), (24, 1.2, 9, .18, .15, .82, .80), (24, 3.2, .35, .25, .20, .80, .70),
                (30, 1.0, .15, .25, .12, .85, .80), (24, 1.1, 9, .18, .18, .80, .80), (26, 1.0, .25, .20, .12, .85, .70), (26, 1.0, .15, .15, .15, .85, .62)]),
     ('mid', [(26, 1.1, 9, .18, .15, .80, .68), (30, 1.0, .4, .20, .15, .82, .80), (20, 1.6, 9, .20, .15, .80, .62), (20, 1.8, 9, .15, .55, .50, .85),
              (24, 1.2, 9, .15, .15, .80, .68), (24, 1.4, 9, .28, .32, .70, .75), (24, 1.0, 9, .25, .18, .78, .66), (28, 3.0, .3, .30, .20, .75, .72)]),
     ('deep', [(24, 1.3, 9, .28, .18, .80, .62), (24, 1.8, .6, .28, .18, .78, .72), (24, 1.3, 9, .28, .18, .78, .72), (28, 1.0, 9, .20, .18, .82, .72),
               (26, 2.0, .5, .28, .18, .78, .72), (26, 1.2, 9, .18, .18, .80, .75), (24, 1.1, 9, .18, .18, .80, .80), (24, 2.0, .5, .28, .20, .78, .72)]),
     # v8.26: a fejlesztésekhez kellő öt érc (tools/ores_need.py)
     ('need', [(26, 1.0, .25, .20, .15, .80, .78), (26, 1.1, 9, .20, .18, .80, .78), (24, 2.4, .4, .28, .20, .78, .72), (26, 1.0, .15, .18, .18, .82, .80), (28, 1.2, 9, .20, .18, .80, .80)])]
def noise(rng, h, w, s, o=4):
    v = np.zeros((h, w)); a = 1.; t = 0.
    for _ in range(o):
        n = rng.random((int(h / s) + 4, int(w / s) + 4)); y, x = np.mgrid[0:h, 0:w] / s
        v += a * nd.map_coordinates(n, [y + 1, x + 1], order=3, mode='nearest'); t += a; a *= .55; s = max(2., s / 2)
    return v / t * 2 - 1
def shape(rng, k, h, w):
    """k. változat maszkja (előjeles távolság jellegű mező: >0 belül)"""
    y, x = np.mgrid[0:h, 0:w].astype(float); u = (x - w / 2) / (w / 2); v = (y - h / 2) / (h / 2)
    ax = .22 * np.sin(u * rng.uniform(1.6, 3.2) + rng.uniform(0, 6)) + .12 * noise(rng, h, w, 60)
    if k == 3:                                   # szétszórt szemcsék és foltok
        f = np.full((h, w), -9.)
        for _ in range(13):
            cx, cy, r = rng.normal(0, .42), rng.normal(0, .36), rng.uniform(.07, .26)
            a = rng.uniform(0, np.pi); du, dv = (u - cx) * 2, v - cy
            p, q = du * np.cos(a) + dv * np.sin(a), -du * np.sin(a) + dv * np.cos(a)
            f = np.maximum(f, r - np.hypot(p * rng.uniform(.6, 1), q * rng.uniform(1, 1.5)))
        return f + .10 * noise(rng, h, w, 22)
    th = [.50, .40, .46][k] * (1 + .55 * noise(rng, h, w, 80, 2)) * np.clip(1 - np.abs(u * 1.07 + .10 * noise(rng, h, w, 40, 3)) ** 2.6, 0, 1) ** .7
    f = th - np.abs(v - ax)
    if k == 2: f = np.minimum(f, .30 * np.abs(noise(rng, h, w, 46, 2)) * 3 - .10)      # repedésekkel darabokra tört
    f += .20 * noise(rng, h, w, 26, 4)
    for _ in range(7):                           # leszakadt szemcsék a perem körül
        cx, cy, r = rng.uniform(-.85, .85), rng.choice([-1, 1]) * rng.uniform(.45, .8), rng.uniform(.03, .10)
        f = np.maximum(f, r - np.hypot((u - cx) * 2, v - cy) + .05 * noise(rng, h, w, 14, 2))
    return np.minimum(f, np.minimum(1 - np.abs(u), (1 - np.abs(v)) * .5) * 2 - .06)
def piece(src, g, k, seed):
    rng = np.random.default_rng(seed); gs, st, tl, x0, y0, x1, y1 = g; h, w = H * SS, W * SS; gs *= SS
    y, x = np.mgrid[0:h, 0:w].astype(float); f = shape(rng, k, h, w)
    # szemcsék: torzított, anizotrop Voronoi
    n = int(w * h / (gs * gs) * 1.5) + 8; px, py = rng.uniform(-gs, w + gs, n), rng.uniform(-gs, h + gs, n); base = rng.uniform(-.5, .5)
    an = base + rng.uniform(-1, 1, n) * min(tl, 1.57); sz = np.exp(rng.normal(0, .38, n)); wx, wy = 3 * noise(rng, h, w, 18, 2), 3 * noise(rng, h, w, 18, 2)
    b1 = np.full((h, w), 1e9); b2 = b1.copy(); ix = np.zeros((h, w), int)
    for i in range(n):
        dx, dy = x + wx - px[i], y + wy - py[i]; c, s = np.cos(an[i]), np.sin(an[i])
        p, q = (dx * c + dy * s) / st ** .5, (-dx * s + dy * c) * st ** .5
        d = (.55 * np.hypot(p, q) + .45 * np.maximum(np.abs(p), np.abs(q))) / sz[i]
        m = d < b1; b2 = np.where(m, b1, np.minimum(b2, d)); b1 = np.where(m, d, b1); ix[m] = i
    # minden szemcse a rajzolt ásvány más részletét mutatja, saját elforgatással
    C = 256; sx = rng.uniform(x0, x1, n) * C; sy = rng.uniform(y0, y1, n) * C; zo = rng.uniform(.85, 1.25, n) / SS * 1.5; ro = an + rng.choice([0, 1.57, 3.14, 4.71], n) + rng.uniform(-.3, .3, n)
    dx, dy = x - px[ix], y - py[ix]; c, s = np.cos(ro[ix]), np.sin(ro[ix])
    fo = lambda v, a, b: a + np.abs((v - a + (b - a)) % (2 * (b - a)) - (b - a))      # tükrözés a kivágás szélén (nincs csíkozódás)
    qx = fo(sx[ix] + (dx * c + dy * s) * zo[ix], x0 * C, x1 * C); qy = fo(sy[ix] + (-dx * s + dy * c) * zo[ix], y0 * C, y1 * C)
    rgb = np.stack([nd.map_coordinates(src[..., q], [qy, qx], order=1, mode='nearest') for q in range(3)], -1)
    li = rng.uniform(.80, 1.18, n)[ix]; fx, fy = np.cos(rng.uniform(0, 6.28, n)), np.sin(rng.uniform(0, 6.28, n))
    li = li + .16 * (fx[ix] * dx + fy[ix] * dy) / gs                                # lapok dőlése
    e = np.clip((b2 - b1) / (2.0 * SS), 0, 1); li *= .42 + .58 * e                  # szemcsehatár
    e2 = np.clip((b2 - b1 - 2 * SS) / (2.2 * SS), 0, 1); li += .16 * (1 - e2) * e * ((dx * .5 + dy) < 0)   # élfény fölül
    ins = f > 0; d = nd.distance_transform_edt(ins) / SS
    # beágyazás: a perem felső-bal oldalán a kőzet árnyéka, alul vékony fénysáv; sötét, egyenetlen kontúr
    sh = nd.gaussian_filter(np.roll((~ins).astype(float), (4 * SS, 3 * SS), (0, 1)), 3 * SS); hi = nd.gaussian_filter(np.roll((~ins).astype(float), (-2 * SS, -1 * SS), (0, 1)), 1.2 * SS)
    li *= 1 - .62 * np.clip(sh * 1.5, 0, 1); li += .20 * np.clip(hi, 0, 1) * (d > 1.6); li *= np.clip(.30 + d / 3.4, 0, 1)
    rgb = np.clip(rgb * li[..., None], 0, 1); a = ins.astype(float)
    # kőzetbe futó sötét perem (kontakt-udvar) és hajszálerek
    out = nd.distance_transform_edt(~ins) / SS; halo = .60 * np.exp(-(out / 3.2) ** 1.3)
    hv = np.abs(noise(rng, h, w, 34, 3)); hair = np.clip(1 - hv / .035, 0, 1) * np.exp(-out / 11.) * .8 * (~ins)
    col = src[int(.45 * C), int(.5 * C)] * .75; al = np.maximum(a, np.maximum(halo, hair))
    mix = (hair / np.maximum(hair + halo, 1e-6))[..., None]; bg = mix * col + (1 - mix) * np.array([.07, .05, .04]); rgb = np.where(ins[..., None], rgb, bg)
    bd = np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)) / SS; al *= np.clip(bd / 4., 0, 1)
    pm = np.concatenate([rgb * al[..., None], al[..., None]], -1); pm = pm.reshape(H, SS, W, SS, 4).mean((1, 3)); aa = pm[..., 3:]
    return (np.concatenate([pm[..., :3] / np.maximum(aa, 1e-6), aa], -1).clip(0, 1) * 255 + .5).astype('uint8')
ONLY = sys.argv[2] if len(sys.argv) > 2 else ''
for ai, (nm, gs) in enumerate(G):
    if ONLY and nm != ONLY: continue
    im = np.asarray(Image.open(os.path.join(R, 'ores_%s.webp' % nm)).convert('RGBA')).astype(float) / 255; o = np.zeros((len(gs) * H, 4 * W, 4), 'uint8')
    for q, g in enumerate(gs):
        c = im[(q // 4) * 256:(q // 4 + 1) * 256, (q % 4) * 256:(q % 4 + 1) * 256]
        # az átlátszó részek helyére a legközelebbi rajzolt képpont kerül (a kivágás soha nem fut üresbe)
        i = nd.distance_transform_edt(c[..., 3] < .95, return_distances=False, return_indices=True); src = c[..., :3][tuple(i)]
        for k in range(4): o[q * H:(q + 1) * H, k * W:(k + 1) * W] = piece(src, g, k, 1000 * ai + 10 * q + k)
    Image.fromarray(o).save(os.path.join(OUT, 'vein_%s.webp' % nm), quality=84, method=6, alpha_quality=90); print(nm, os.path.getsize(os.path.join(OUT, 'vein_%s.webp' % nm)))
