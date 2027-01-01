"""DrillBear – a főmenü szemes hátterének képei: assets/menu/eye.webp (szem, átlátszó széllel) és assets/menu/rock.webp (sötétvörös lávás kőzet, csempe).
Ugyanaz a világ, mint az appikoné (tools/icon_eye.py), de gép nélkül: a gépet és a kezelőt a menü rajzolja elé sziluettként.
Futtatás: python3 tools/menu_eye.py   Hosszak a menü d egységében (data/mmdrill.js EYE), az origó a szem közepe."""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
PX = 2                      # képpont / d: nagy, látható képkockák, mint a kisfilmben
W, H = 176, 136             # a kép mérete, d
EW, EU, ED = 66, 44, 41     # a szem fél szélessége, magassága fel és le
IR, PW, PH = 47, 14, 40        # az írisz sugara, a pupilla fél szélessége és fél magassága
LIGHT = (0, -29.3, 11.8)      # fénykör a pupillában, a bányász mögött: hely és sugár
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


# szemrés: két ív; e > 0 belül, d-ben mért távolság a szemhéj szélétől
arc = np.clip(1 - (x / EW) ** 2, 0, 1) ** .8
lid = np.where(y < 0, EU, ED) * arc
e = np.where(np.abs(x) < EW, lid - np.abs(y), -np.abs(y) - (np.abs(x) - EW))

# írisz: sugaras rostok, belül csaknem fehér, kifelé arany; körülötte barna szemfehérje
th = np.arctan2(y, x) / (2 * np.pi) + .5
r = np.hypot(x, y) / IR
f = noise1(th, 300, 2) * .6 + noise1(th, 900, 2) * .4
pr = np.hypot(x / PW, y / PH)                       # 1 = a pupilla széle
fr = n(r, .34, .95)                                 # a mag csaknem fehéren izzik, a sugarak a gépig érnek
v = 1.0 - .34 * fr + f * (.05 + .13 * fr) - .62 * sm(n(r + .045 * f, .84, 1.03))
v = np.maximum(v, .33 - .12 * n(r, 1, 1.5))
# pupilla: sötétbarna mélység, benne a fénykör
v = np.where(pr < 1, .10 + .07 * (1 - pr), v)
lr = np.hypot(x - LIGHT[0], y - LIGHT[1]) / LIGHT[2]
v = np.where(pr < 1, np.maximum(v, .62 * np.exp(-np.clip(lr - 1, 0, None) * 5)), v)
v = np.where((lr >= 1) & (lr < 1.24), .3, v)             # barna gyűrű a fénykör körül
v = np.where(lr < 1, 1.1, v)
# csillanás a pupilla bal szélén
v = np.where(np.hypot(x + 27, y + 12) < 4, 1.1, v)
# a szemhéj árnyéka
v = v * (1 - .6 * np.exp(-np.clip(e, 0, None) / np.where(y < 0, 4.5, 2.5)) * (lr > 1))

# pikkelyek: sorok a szemhéj íve mentén; az első három sort a szem fénye aranyra festi
o = np.clip(-e, 0, None)
RH, RW = 4.6, 7.2
row = np.floor(o / RH)
fy = o / RH - row
k = x / (RW + row * .25) + (row % 2) * .5
fx = np.abs(k - np.floor(k) - .5) * 2
body = fy < 1.02 - .95 * fx ** 2.2
hsh = np.modf(np.abs(np.sin(np.floor(k) * 12.9898 + row * 78.233) * 43758.5453))[0]
sv = np.where(body, .80 - .30 * fy + (hsh - .5) * .12, .10) - .06 * row
sv = np.where(o < 1.3, .95, sv)
sv *= 1 - .45 * n(np.abs(x), 44, 78)
gv = np.where(body, .95 - .45 * fy + (hsh - .5) * .3, .12) * (1 - .8 * sm(n(o, 12, 40)))

# kevés szín, rácsos átmenettel (4x4-es Bayer)
B4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32
dit = np.tile(B4, (H * PX // 4 + 1, W * PX // 4 + 1))[:H * PX, :W * PX]
GOLD = np.array([[14, 6, 4], [44, 18, 8], [88, 42, 12], [146, 80, 22], [204, 130, 36], [244, 184, 70], [255, 224, 138], [255, 251, 228]])
GREY = np.array([[7, 5, 6], [20, 16, 17], [36, 29, 28], [56, 46, 42]])
pick = lambda pal, t: pal[np.clip(np.floor(t * (len(pal) - 1) + dit), 0, len(pal) - 1).astype(int)]
rgb = np.where((e > 0)[..., None], pick(GOLD, v), np.where((row < 3)[..., None], pick(GOLD, sv), pick(GREY, gv)))
kep = n(W / 2 - np.abs(x), 0, 22) * n(H / 2 - np.abs(y), 0, 14)   # a kép széléig elfogy
fade = (1 - n(o, 20, 44)) * kep - (kep <= 0)                             # kifelé a pikkelyek kockánként tűnnek el a kőzetben
A = np.where((e > 0) | (fade > dit), 255, 0)
A = np.where((A == 0) & (o < 60), 150 * (1 - n(o, 30, 60)) * kep, A)
rgb = np.where((A < 255)[..., None], np.array([7, 5, 6]), rgb)
Image.fromarray(np.dstack([rgb, A]).astype('uint8'), 'RGBA').save(R + '/menu/eye.webp', lossless=True, method=6)

# ---- a szemhéj pislogáskor: assets/menu/lid.webp – egymás alatt a csukódás kockái (data/mmdrill.js BLINK CLOSE), ugyanazokkal a pikkelyekkel ----
yy, xx = np.mgrid[0:H * PX, 0:W * PX].astype(float)
x, y = xx / PX - W / 2, yy / PX - H / 2
CLOSE, MEET, frames = (.34, .7, 1.), .42, []          # a rés ennyire csukott; a felső szemhéj ér le, az alsó csak kicsit emelkedik
for c in CLOSE:
    up = -EU * arc + c * (EU + MEET * ED) * arc
    dn = ED * arc - c * (1 - MEET) * ED * arc
    top = y < (up + dn) / 2
    o = np.where(top, up - y, y - dn)                 # távolság a mozgó szemhéj szélétől
    row = np.floor(np.clip(o, 0, None) / RH)
    fy = np.clip(o, 0, None) / RH - row
    k = x / (RW + row * .25) + (row % 2) * .5
    fx = np.abs(k - np.floor(k) - .5) * 2
    body = fy < 1.02 - .95 * fx ** 2.2
    hsh = np.modf(np.abs(np.sin(np.floor(k) * 12.9898 + row * 78.233) * 43758.5453))[0]
    s = np.where(body, .74 - .30 * fy + (hsh - .5) * .12, .08) - .045 * row
    s = np.where(o < 1.3, .95 - .25 * c, s) * (1 - .45 * n(np.abs(x), 40, 70))
    s = np.where(o < 0, 0, s)
    a = np.where((e > 0) & (o >= 0), 255, 0)
    frames.append(np.dstack([pick(GOLD, np.clip(s, 0, 1)), a]))
Image.fromarray(np.vstack(frames).astype('uint8'), 'RGBA').save(R + '/menu/lid.webp', lossless=True, method=6)

# ---- a gombok sziklái: assets/menu/ledge.webp – soronként egy-egy kőpad a két oldalon, köztük izzó hasadék a fúrófejnek ----
LX, LY, LW, LH = 6, 34, 230, 86                       # képpont / d, a kép teteje (d a gombsortól), mérete
ROWS, GAP = [(43.2, 16.5), (64.5, 16.5), (85.8, 16.5)], 1.8         # data/mmdrill.js ROWS, GAP
yy, xx = np.mgrid[0:LH * LX, 0:LW * LX].astype(float)
X, Y = xx / LX - LW / 2, yy / LX + LY
half = lambda v: 19.6 * (1 - np.clip((v - 55) / 39, 0, 1) ** 9)       # data/mmdrill.js HULL, ARC, CONE: az almenük belső íve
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
        inn = half(Y) + 1.0 + noise1(w, 60, 1) * .45 + noise1(w, 240, 2) * .25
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
