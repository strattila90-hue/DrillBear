"""DrillBear v8.35 – az udvari tárgyak lapjának (assets/scene/yard_props.webp) javítása: valódi villanyoszlop és belógó vezeték, élesebb konténerrakás,
lágyan elfogyó árnyékszélek. Alapja a tools/yard/props_834.webp (a ref.py eredménye). Futtatás: python3 tools/yard/props_fix.py
A helyek: data/yard.js SPR és LINE (a W, ARM, H, SAG számok azonosak)."""
import os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
B = os.path.dirname(os.path.abspath(__file__))
src = Image.open(B + '/props_834.webp').convert('RGBA')
WID, HGT = 1024, 1280
sh = Image.new('RGBA', (WID, HGT)); sh.paste(src, (0, 0))
rng = np.random.default_rng(4)

# --- villanyoszlop: 182 x 494 képpont = 14 x 38 m, a talaj a kép aljától 1 m-re
Q, PX = 4, 13
w, h = 182, 494
im = Image.new('RGBA', (w * Q, h * Q)); d = ImageDraw.Draw(im)
P = lambda x, z: ((x + 7) * PX * Q, (h - (z + 1) * PX) * Q)
def bar(a, b, t, c):
    d.line([P(*a), P(*b)], fill=c, width=max(1, int(t * PX * Q)))
DK, MD, LT = (44, 48, 54, 255), (74, 80, 87, 255), (128, 133, 138, 255)
ARMS = [(23.5, 4.6), (28.5, 3.9), (33.5, 3.1)]
half = lambda z: 3.0 - (3.0 - .95) * min(1, z / 21) if z < 21 else .95 - .75 * (z - 21) / 16
zs = [0, 5.2, 9.6, 13.2, 16.2, 18.8, 21, 23.5, 26, 28.5, 31, 33.5, 35.4, 37]
for lay, (dx, c, t) in enumerate((((.55), DK, .10), ((0), MD, .13))):          # hátsó, majd elülső rácsfal
    for a, b in zip(zs, zs[1:]):
        ha, hb = half(a), half(b)
        s = 1 - lay * 0
        bar((-ha + dx, a), (hb + dx, b), t * .8, c); bar((ha + dx, a), (-hb + dx, b), t * .8, c)
        bar((-hb + dx, b), (hb + dx, b), t * .7, c)
for s in (-1, 1):
    pts = [(s * half(z), z) for z in zs]
    for a, b in zip(pts, pts[1:]):
        bar(a, b, .27, DK); bar((a[0] - .05, a[1]), (b[0] - .05, b[1]), .11, LT if s < 0 else MD)
for z, L in ARMS:
    for s in (-1, 1):
        hz = half(z)
        bar((s * hz, z), (s * L, z + .15), .17, DK); bar((s * hz, z + 1.5), (s * L, z + .15), .13, MD)
        for k in (.33, .66):
            x = s * (hz + (L - hz) * k); bar((x, z + .08), (x, z + 1.5 * (1 - k) + .1), .08, MD)
        bar((s * L, z + .1), (s * L, z - 1.5), .07, DK)
        for k in range(5):
            zz = z - .25 - k * .27; bar((s * L - .21, zz), (s * L + .21, zz), .13, (118, 74, 52, 255))
for s in (-1, 1):                                                              # betontalpak
    x0, y0 = P(s * 3 - .55, .45); x1, y1 = P(s * 3 + .55, -.35); d.rectangle([x0, y0, x1, y1], fill=(132, 122, 108, 255)); d.rectangle([x0, y0, x1, y0 + 5], fill=(178, 166, 146, 255))
im = im.resize((w, h), Image.LANCZOS)
a = np.asarray(im).astype(float)
yy, xx = np.mgrid[0:h, 0:w]
rust = np.kron(rng.random((62, 23)), np.ones((8, 8)))[:h, :w]
a[..., 0] *= 1 + .22 * rust; a[..., 2] *= 1 - .16 * rust
im = Image.fromarray(np.clip(a, 0, 255).astype('uint8'), 'RGBA')
gs = Image.new('RGBA', (w, h)); g = ImageDraw.Draw(gs); g.ellipse([18, h - 20, 160, h - 6], fill=(30, 20, 12, 90)); gs = gs.filter(ImageFilter.GaussianBlur(5)); gs.alpha_composite(im)
sh.paste(Image.new('RGBA', (w, h)), (0, 0)); sh.paste(gs, (0, 0))

# --- vezeték: két oszlop köze (95 m) + a karok; a felső pont a 2. sor magassága: data/yard.js LINE
SPAN, ARM, X, Y, W_, H_ = 95, 4.6, 0, 1110, 1024, 165
TOP, BOT = 37.2, 20.2
wm = SPAN + 2 * ARM; kx, ky = W_ / wm, H_ / (TOP - BOT); Q = 4
wi = Image.new('RGBA', (W_ * Q, H_ * Q)); d = ImageDraw.Draw(wi)
for x0, z0, sag, c in [(s * L, z - 1.55, 1.75, (38, 38, 42, 235)) for z, L in ARMS for s in (-1, 1)] + [(0, 37, 1.3, (70, 72, 76, 210))]:
    q = [((ARM + x0 + SPAN * i / 60) * kx * Q, (TOP - z0 + 4 * sag * (i / 60) * (1 - i / 60)) * ky * Q) for i in range(61)]
    d.line(q, fill=c, width=int(1.5 * Q), joint='curve')
sh.paste(wi.resize((W_, H_), Image.LANCZOS), (X, Y))

# --- konténerrakás (a régi fényképkivágás helyett) a szomszédos rakás konténereiből, 280 x 235 képpont
c = lambda x0, y0, x1, y1: src.crop((x0, y0, x1, y1))
st = Image.new('RGBA', (280, 235))
sd = Image.new('RGBA', st.size); ImageDraw.Draw(sd).polygon([(0, 205), (20, 180), (150, 180), (270, 214), (262, 224), (20, 222)], fill=(38, 25, 14, 110)); st.alpha_composite(sd.filter(ImageFilter.GaussianBlur(5)))
low, mid = c(549, 80, 676, 197), c(681, 16, 812, 188)
st.alpha_composite(mid.resize((131, 172), Image.LANCZOS), (92, 34)); st.alpha_composite(low, (8, 98)); st.alpha_composite(c(820, 126, 944, 193), (152, 151))
sh.paste(Image.new('RGBA', (280, 235)), (186, 0)); sh.paste(st, (186, 0))

# --- az árnyékok bal széle lágyan fogy el (eddig függőlegesen elvágva látszott)
A = np.asarray(sh).astype(float).copy()
for x0, y0, x1, y1, n in ((470, 0, 990, 220, 70), (0, 498, 495, 716, 48), (539, 720, 913, 830, 16), (0, 934, 174, 1034, 22), (176, 934, 340, 1034, 20), (0, 1038, 260, 1106, 20)):
    A[y0:y1, x0:x0 + n, 3] *= np.linspace(0, 1, n) ** 1.3
Image.fromarray(np.clip(A, 0, 255).astype('uint8'), 'RGBA').save(B + '/../../assets/scene/yard_props.webp', quality=86, method=6)
