"""A poszterkép (medve_hero) fúrófeje: a festményre a játék mai, domború feje kerül (alak: tools/head3d.py), a festett törzs tengelyében, a festmény fényével.
Futtatás a gyökérből: python3 tools/hero_head.py && node tools/logo.js
Bemenet: tools/medve_hero_paint.jpg (az eredeti festmény); kimenet: tools/medve_hero_src.jpg (ebből készül a feliratos assets/medve_hero*.jpg)."""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
T = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, T)
import head3d as H3
K = 3                                    # háromszoros méretben dolgozik
# a festett gép tengelye, a festményen kimérve: a fej alatti ezüst gyűrű közepe, a tengely lejtése és a néző felé fordulása (a gyűrű ellipszise), lépték
RING, SLOPE, FACE, PXM = (657, 413), np.radians(19.3), .56, 57.
X0, XB, STRETCH = -1.20, -1.10, 1.72     # a fej kezdete, a gyűrű síkja (m); a festmény távlata miatt ennyivel nyúlik a hossza
PHASE = .55
nrm = lambda v: np.array(v, float) / np.linalg.norm(v)
LIGHT, FILL = nrm([-.35, -.70, .62]), nrm([.75, .45, .30])


def blur(a, r):
    n = int(r * 3) + 1; k = np.exp(-np.arange(-n, n + 1) ** 2 / (2 * r * r)); k /= k.sum()
    for ax in (0, 1):
        a = np.apply_along_axis(np.convolve, ax, a, k, 'same')
    return a.astype(np.float32)


def fbm(rng, h, w, n0, m0, oct=5, gain=.6):
    """Foltos zaj 0..1 között a palást (hossz × kerület) rácsán, a kerület mentén körbeérve."""
    o = np.zeros((h, w), np.float32); g = 1.
    for i in range(oct):
        a = rng.random((n0 * 2 ** i, m0 * 2 ** i)).astype(np.float32); a = np.hstack([a, a[:, :2]])
        q = Image.fromarray(a).resize((round(w * a.shape[1] / (a.shape[1] - 2)), h), Image.BICUBIC); o += g * np.asarray(q)[:, :w]; g *= gain
    lo, hi = np.percentile(o, [1, 99]); return np.clip((o - lo) / (hi - lo), 0, 1)


def dirt(col, m, ao, dif, n):
    """Ugyanolyan kosz, mint a festett géptesten: matt, barnás acél, rozsdafoltok, rászáradt sár a hornyokban és alul, por felül, karcok."""
    rng = np.random.default_rng(11); h, w = m.shape; sm = H3.sm
    lum = col.mean(-1, keepdims=True); col = lum * np.array([1.02, .94, .82]) * .6 + col * np.array([1., .92, .80]) * .4
    a, b, c, f = fbm(rng, h, w, 5, 9), fbm(rng, h, w, 7, 16), fbm(rng, h, w, 4, 7), fbm(rng, h, w, 60, 170, 3)
    col = col * (.62 + .55 * a * (.6 + .8 * f))[..., None]                                             # foltos, kopott felület
    light = (.30 + .95 * dif)[..., None]; ao1 = np.clip(ao, .35, 1.1)[..., None]
    q = sm(.56, .76, b * .75 + f * .35)[..., None] * .78                                                # rozsda
    col = col * (1 - q) + np.array([112, 68, 40]) * (.6 + .7 * f)[..., None] * light * ao1 * q
    low = np.clip(.5 + .5 * n[..., 1], 0, 1); gul = np.clip(1.05 - ao, 0, 1)
    q = (sm(.50, .72, c * .62 + f * .22 + gul * .45 + low * .20) * .88)[..., None]                      # sár
    col = col * (1 - q) + np.array([92, 74, 54]) * (.55 + .8 * f)[..., None] * light * (.55 + .45 * ao1) * q
    q = (np.clip(-n[..., 1] - .25, 0, 1) * (.25 + .5 * a))[..., None]                                   # por a felső oldalon
    col = col * (1 - q) + np.array([134, 122, 104]) * light * q
    s = rng.normal(size=(h, w // 24)).astype(np.float32); s = np.asarray(Image.fromarray(s).resize((w, h), Image.BILINEAR))
    q = (sm(2.0, 2.6, s) * (m != 1) * .5 * dif)[..., None]; return col * (1 - q) + 205 * np.array([1, .95, .86]) * q    # karcok a forgás irányában


def head(W, H):
    """A fej képe (szín, takarás) a festmény K-szoros méretű vásznán, és a csúcs helye."""
    s, c = np.sqrt(1 - FACE ** 2), FACE
    A = np.array([s * np.cos(SLOPE), s * np.sin(SLOPE), c])                       # tengely: jobbra, le, a néző felé
    U = np.array([-np.sin(SLOPE), np.cos(SLOPE), 0]); V = np.cross(A, U)
    x = np.linspace(X0, H3.TIP - .002, 1100); a = H3.aa
    r, m = H3.surf(x, a); dx, da, ao, br, edge = H3.maps(r, m, x)
    b = a + PHASE; cu, cv = np.cos(b)[None, :, None], np.sin(b)[None, :, None]
    rad = V * cu + U * cv; tan = -V * cv + U * cu   # ugyanaz a menetirány, mint a játékban
    n = rad - A * np.clip(dx, -8, 8)[..., None] / STRETCH - tan * np.clip(da / np.maximum(r, .02), -4, 4)[..., None]
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    P = A * ((x - XB) * STRETCH)[:, None, None] + rad * r[..., None]
    k = m.astype(int); hv = nrm(LIGHT + np.array([0, 0, 1.]))
    dif = np.clip(n @ LIGHT, 0, 1); sp = np.clip(n @ hv, 0, 1) ** H3.SH[k] * H3.SPEC[k]
    col = H3.COL[k] * np.array([.86, .80, .74])                                   # a festmény meleg acélja
    col = col * ((.17 + 1.18 * dif) * ao * (1 + .07 * br))[..., None] + 95 * (sp * np.clip(ao, 0, 1))[..., None] * np.array([1, .93, .82]) + (edge * dif * 85)[..., None]
    col = dirt(col, m, ao, dif, n)
    tip = A * ((H3.TIP - XB) * STRETCH)
    d = np.linalg.norm(P - tip, axis=-1); hot = np.clip(1 - d / 2.1, 0, 1) ** 1.6
    col += (hot * (.25 + .9 * np.clip(n @ FILL, 0, 1)) * ao)[..., None] * np.array([200, 76, 14])    # a kőzet izzása a csúcs körül
    q = P.reshape(-1, 3); vis = n.reshape(-1, 3)[:, 2] > -.05; q = q[vis]; cc = col.reshape(-1, 3)[vis]
    o = np.argsort(q[:, 2]); q, cc = q[o], cc[o]
    X = np.round((RING[0] + q[:, 0] * PXM) * K).astype(int); Y = np.round((RING[1] + q[:, 1] * PXM) * K).astype(int)
    img = np.zeros((H, W, 3), np.float32); al = np.zeros((H, W), np.float32); z = np.full((H, W), -9., np.float32)
    for oy in (0, 1):                    # egy pont 2×2 képpontot fed, így nem marad rés
        for ox in (0, 1):
            t = np.full((H, W), -9., np.float32); g = np.zeros((H, W, 3), np.float32)
            t[Y + oy, X + ox] = q[:, 2]; g[Y + oy, X + ox] = cc
            w = t > z; img[w] = g[w]; z[w] = t[w]; al[w] = 1
    return np.clip(img, 0, 255), al, (RING[0] + tip[0] * PXM, RING[1] + tip[1] * PXM)


def main():
    bg = Image.open(T + '/medve_hero_paint.jpg').convert('RGB'); W, H = bg.width * K, bg.height * K
    out = np.asarray(bg.resize((W, H), Image.BICUBIC)).astype(np.float32)
    c, al, TIP = head(W, H); al = blur(al, .8 * K / 2)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); X, Y = xx / K, yy / K; rng = np.random.default_rng(7)
    n = blur(rng.normal(size=(H, W)), 5 * K)                                      # por, kopás
    c = c * np.clip(1 + n / n.std() * .07, .75, 1.25)[..., None]
    sh = np.clip(blur(al, 5 * K) * 1.25, 0, 1)[..., None]; out *= 1 - .55 * sh     # érintkezési árnyék
    out = out * (1 - al[..., None]) + c * al[..., None]
    r = np.hypot(X - TIP[0], Y - TIP[1])

    def screen(o, q, col):
        return 255 - (255 - np.clip(o, 0, 255)) * (1 - q[..., None] * np.array(col) / 255)
    out = screen(out, np.clip(1 - r / 95, 0, 1) ** 2.2 * .55, (255, 120, 30)); out = screen(out, np.clip(1 - r / 20, 0, 1) ** 1.5 * .7, (255, 232, 170))
    s = Image.new('RGB', (W, H)); p = ImageDraw.Draw(s)
    for _ in range(95):                                                           # szikrák
        w, q, l = rng.uniform(-1.5, 1.35), rng.uniform(8, 120) * rng.random() ** .5 + 8, rng.uniform(2, 9)
        x, y = TIP[0] + q * np.cos(w), TIP[1] + q * np.sin(w)
        p.line([(x * K, y * K), ((x + l * np.cos(w)) * K, (y + l * np.sin(w)) * K)], fill=(255, int(rng.uniform(140, 225)), int(rng.uniform(40, 130))), width=int(rng.integers(1, 5)))
    sp = np.asarray(s.filter(ImageFilter.GaussianBlur(1))).astype(np.float32)
    out = 255 - (255 - np.clip(np.maximum(out, sp), 0, 255)) * (1 - np.asarray(s.filter(ImageFilter.GaussianBlur(4 * K))).astype(np.float32) / 255 * .8)
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).resize(bg.size, Image.LANCZOS).save(T + '/medve_hero_src.jpg', quality=95)


if __name__ == '__main__':
    main()
