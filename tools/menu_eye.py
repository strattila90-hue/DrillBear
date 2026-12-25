"""DrillBear – a főmenü szemes hátterének képei: assets/menu/eye.webp (szem, átlátszó széllel) és assets/menu/rock.webp (sötétvörös lávás kőzet, csempe).
Ugyanaz a világ, mint az appikoné (tools/icon_eye.py), de gép nélkül: a gépet és a kezelőt a menü rajzolja elé sziluettként.
Futtatás: python3 tools/menu_eye.py [a pupilla fél szélessége, d]   Hosszak a menü d egységében (data/mmdrill.js EYE), az origó a szem közepe."""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
PX = 9                      # képpont / d
W, H = 124, 112             # a kép mérete, d
EW, EU, ED = 47.5, 44, 41     # a szem fél szélessége, magassága fel és le
PW = float(sys.argv[1]) if len(sys.argv) > 1 else 23
PH = 43                     # a pupilla fél magassága
rng = np.random.default_rng(5)
n = lambda v, a, b: np.clip((v - a) / (b - a), 0, 1)
sm = lambda t: t * t * (3 - 2 * t)

tex = Image.open(R + '/gfx/layer_08_d2.png').convert('RGB').resize((1024, 1024), Image.LANCZOS)
T = np.asarray(tex).astype(float)
hot = np.clip((T[..., 0] + T[..., 1] * 1.6 - 235) / 190, 0, 1)
rock = T * .50
rock[..., 1] *= .80
rock[..., 2] *= .9
rock = np.clip(rock + hot[..., None] * np.array([125, 48, 6]), 0, 255)
Image.fromarray(rock.astype('uint8')).resize((768, 768), Image.LANCZOS).save(R + '/menu/rock.webp', quality=80, method=6)

yy, xx = np.mgrid[0:H * PX, 0:W * PX].astype(float)
x, y = xx / PX - W / 2, yy / PX - H / 2


def noise1(k, size, s):
    v = rng.normal(size=size)
    g = np.exp(-np.arange(-4 * s, 4 * s + 1) ** 2 / (2 * s * s))
    v = np.convolve(np.r_[v[-4 * s:], v, v[:4 * s]], g / g.sum(), 'valid')
    return np.interp(k * (size - 1), np.arange(size), v / v.std())


# szemrés: mandula, enyhén szabálytalan éllel; e > 0 belül, d-ben mért távolság a szélétől
q = np.clip(1 - (np.abs(x) / EW) ** 2.15, 0, 1)
edge = np.where(y < 0, EU, ED) * q ** .92 + noise1(n(x, -W / 2, W / 2), 260, 3) * .7
e = np.where(np.abs(x) < EW, edge - np.abs(y), -1.5 * (np.abs(x) - EW) - np.abs(y))
E = sm(n(e, -.35, .35))

# írisz: sugaras rostok; belül fehér-sárga, kifelé narancs, a szélén sötét gyűrű
th = np.arctan2(y, x) / (2 * np.pi) + .5
r = np.hypot(x * .92, y)
f = noise1(th, 2600, 3) * .55 + noise1(th, 900, 3) * .45
jag = r * (1 + .05 * f)
t = n(jag, 0, 60)
stops = [0, .20, .42, .62, .80, .97]
cols = np.array([[255, 247, 196], [255, 224, 112], [255, 172, 38], [240, 104, 12], [150, 38, 5], [46, 10, 3]])
iris = np.stack([np.interp(t, stops, cols[:, c]) for c in range(3)], -1)
iris *= np.clip(1 + .34 * f * n(r, 8, 28) - .30 * n(noise1(th, 1500, 2), .7, 2.4) * n(r, 10, 32), .22, 1.35)[..., None]

# pupilla: függőleges rés, izzó peremmel, belül mélyvörös fénnyel
pw = PW * np.clip(1 - np.abs(y / PH) ** 1.7, 0, 1) ** 1.05
p = pw - np.abs(x) - (np.abs(y) > PH) * 3
P = sm(n(p, -.4, .5))
iris += (np.exp(-np.clip(-p, 0, None) / 3.2) * (np.abs(y) < PH + 4))[..., None] * np.array([110, 95, 60])
deep = np.array([118, 32, 6]) + np.exp(-np.clip(p, 0, None) / 4)[..., None] * np.array([70, 24, 2])
dark = np.exp(-((p - .9) / 1.1) ** 2)[..., None]          # sötét él a perem mentén: ettől olvasható a rés alakja
deep = deep * (1 - .85 * dark)
img = np.clip(iris, 0, 255) * (1 - P[..., None]) + deep * P[..., None]

# a szemhéj árnyéka felülről, sötét él, alatta-fölötte izzó vonal
img *= (1 - .78 * np.exp(-np.clip(e, 0, None) / np.where(y < 0, 7, 4)))[..., None]
ring = sm(n(e, -2.4, -1.7)) * (1 - E)
rim = np.exp(-((e + 2.9) / .55) ** 2) * n(-y, -24, 22) * .85
alpha = np.clip(E + ring, 0, 1)
sh = np.exp(-np.clip(-e, 0, None) / 7) * .62        # árnyék a kőzeten a szem körül
A = np.maximum(alpha, sh)
rgb = img * (E / np.maximum(A, 1e-6))[..., None] + np.array([12, 3, 2]) * (1 - E / np.maximum(A, 1e-6))[..., None]
rgb = rgb * (1 - rim[..., None]) + np.array([255, 120, 40]) * rim[..., None]
A = np.maximum(A, rim) * n(W / 2 - np.abs(x), 0, 4) * n(H / 2 - np.abs(y), 0, 6)
Image.fromarray(np.dstack([np.clip(rgb, 0, 255), A * 255]).astype('uint8'), 'RGBA').save(R + '/menu/eye.webp', quality=84, method=6)

# ---- a gombok sziklái: assets/menu/ledge.webp – soronként egy-egy kőpad a két oldalon, köztük izzó hasadék a fúrófejnek ----
LX, LY, LW, LH = 6, 34, 230, 86                       # képpont / d, a kép teteje (d a gombsortól), mérete
ROWS, GAP = [(43.5, 16.5), (64.5, 16.5), (85.5, 16.5)], 4         # data/mmdrill.js ROWS, GAP
yy, xx = np.mgrid[0:LH * LX, 0:LW * LX].astype(float)
X, Y = xx / LX - LW / 2, yy / LX + LY
half = lambda v: np.where(v < 22, 35, np.clip(32 * (1 - (v - 22) / 72), 0, None))
c = np.asarray(Image.open(R + '/gfx/cave_rock.png').convert('L').resize((512, 512), Image.LANCZOS)).astype(float) / 255
tx = lambda ox, oy, k: c[((yy * k + oy) % 512).astype(int), ((xx * k + ox) % 512).astype(int)]
out, al, base = np.zeros((*X.shape, 3)), np.zeros(X.shape), np.zeros(X.shape)
rim_all = np.zeros(X.shape)
for i, (y0, h) in reversed(list(enumerate(ROWS))):
    for s in (-1, 1):
        d = X * s
        u = n(X, -LW / 2, LW / 2)
        topy = y0 - 3.2 + noise1(u, 90, 1) * 1.1 + noise1(u, 420, 2) * .35 + np.clip(d - 46, 0, None) * -.05
        boty = y0 + h + 3.6 + noise1(u, 80, 1) * .8 + noise1(u, 420, 2) * .3 + (14 if i == 2 else 0)
        w = n(Y, LY, LY + LH)
        inn = half(Y) + 1.7 + noise1(w, 60, 1) * .55 + noise1(w, 240, 2) * .25
        sd = np.minimum(np.minimum(Y - topy, boty - Y), (d - inn) * .9)
        a = sm(n(sd, -.12, .25))
        t2 = tx(37 * i + 190 * (s > 0), 90 * i + 60, .95)
        lit = .10 + 1.75 * t2 ** 1.25 + .45 * np.exp(-np.clip(Y - topy, 0, None) / 1.2) - .75 * np.exp(-np.clip(boty - Y, 0, None) / .8)
        near = np.exp(-np.clip(d - 8, 0, None) / 46) * np.exp(-np.clip(Y - 40, 0, None) / 60)
        col = np.clip(lit, .04, 2)[..., None] * (np.array([122, 88, 74]) + near[..., None] * np.array([88, 32, 2]))
        gl = (np.exp(-((Y - topy - .3) / .55) ** 2) + .8 * np.exp(-np.clip(d - inn, 0, None) / 1.1)) * near * 1.1
        col = col * (1 - np.clip(gl, 0, 1)[..., None]) + np.array([255, 138, 44]) * np.clip(gl, 0, 1)[..., None]
        # a gomb árnyéka a kövön
        m = np.minimum(np.minimum(Y - y0 - .6, y0 + h + 1.1 - Y), d - half(Y) - GAP + .2)
        col *= (1 - .7 * sm(n(m, -.7, .3)))[..., None]
        out = out * (1 - a[..., None]) + col * a[..., None]
        al = np.maximum(al, a)
# hasadék: a sziklák mögött izzik
lava = np.exp(-(np.abs(X) / (half(Y) + 7)) ** 6) * n(Y, 36, 48) * (1 - n(Y, 100, 112))
hotc = np.stack([np.interp(n(Y, 40, 100), [0, 1], v) for v in ((236, 200), (120, 66), (24, 8))], -1)
A = np.maximum(al, lava * .92)
dark = np.clip(1 - al, 0, 1) * lava
rgb = (out * al[..., None] + hotc * dark[..., None]) / np.maximum(al + dark, 1e-6)[..., None]
A *= 1 - sm(n(np.abs(X), 62, 112))
A *= n(LY + LH - Y, 0, 9)
Image.fromarray(np.dstack([np.clip(rgb, 0, 255), A * 255]).astype('uint8'), 'RGBA').save(R + '/menu/ledge.webp', quality=82, method=6)
