"""DrillBear – az alkalmazásikon képe (v7.63): szem, amelynek pupillája a fúrt akna, benne a kisfilm merülő gépe.
Írisz: sugárban széthúzott izzó magma; szemhéj: repedezett kőzet a játék lávaképéből.
Futtatás: python3 tools/icon_eye.py <célmappa>  (a tools/icon.js hívja) -> full.png, mask.png, wide.png
A kép alapja 1024x1024; a 'mask' és a 'wide' ugyanaz körben több kerettel (kerek ikon, Android alkalmazkodó ikon)."""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
B = 1024                       # az ikon mérete, képpont
MARGINS = {'full': 0, 'mask': 40, 'wide': 256}   # keret körben; wide: 108/72 dp aránya
CX, CY = 512, 530              # az írisz közepe
TIP = 884                      # a fúró hegye (y)
RIG_SCALE = 1.36
LANCZOS = Image.LANCZOS


def rig():
    """A filmbeli gép eleje és a fúrója (assets/story/fb.webp), lefelé fordítva."""
    fb = Image.open(R + '/story/fb.webp').convert('RGBA')
    drill, body = fb.crop((4, 680, 296, 940)), fb.crop((547, 373, 1016, 649))
    g = Image.new('RGBA', (754, 300))
    g.paste(body, (0, 8), body)
    g.alpha_composite(drill, (462, 18))
    g = g.resize((g.width * 4, g.height * 4), Image.NEAREST)
    g = g.resize((round(754 * RIG_SCALE), round(300 * RIG_SCALE)), LANCZOS)
    return g.rotate(-90, expand=True, resample=Image.BICUBIC)


def bez(p, n=60):
    return [tuple((1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * b[i] + 3 * (1 - t) * t * t * c[i] + t ** 3 * d[i] for i in (0, 1))
            for a, b, c, d in p for t in np.linspace(0, 1, n)]


def sample(img, v, u):
    """Kétirányú lineáris mintavétel, ismétlődő széllel."""
    v0, u0 = np.floor(v).astype(int), np.floor(u).astype(int)
    fv, fu = v - v0, u - u0
    g = lambda a, b: img[a % img.shape[0], b % img.shape[1]]
    return (g(v0, u0) * (1 - fu) + g(v0, u0 + 1) * fu) * (1 - fv) + (g(v0 + 1, u0) * (1 - fu) + g(v0 + 1, u0 + 1) * fu) * fv


def draw(M):
    N = B + 2 * M
    rng = np.random.default_rng(5)
    yy, xx = np.mgrid[-M:B + M, -M:B + M].astype(float)
    lava = Image.open(R + '/gfx/layer_08_d2.png').convert('RGB').resize((B, B), LANCZOS)
    tile = np.asarray(lava).astype(float)
    L = np.pad(tile, ((M, M), (M, M), (0, 0)), mode='reflect') if M else tile
    sh = lambda pts: [(x + M, y + M) for x, y in pts]

    def blur(m, b):
        return np.asarray(m.filter(ImageFilter.GaussianBlur(b)) if b else m).astype(float) / 255

    def poly(pts, b=0):
        m = Image.new('L', (N * 2, N * 2), 0)
        ImageDraw.Draw(m).polygon([(x * 2, y * 2) for x, y in sh(pts)], fill=255)
        return blur(m.resize((N, N), LANCZOS), b)

    def stroke(out, pts, w, col, b, k=1.):
        m = Image.new('L', (N, N), 0)
        ImageDraw.Draw(m).line(sh(pts), fill=255, width=w, joint='curve')
        a = blur(m, b)[..., None] * k
        return out * (1 - a) + np.array(col) * a

    def glow(out, x, y, r, col, k):
        a = np.clip(1 - np.hypot(xx - x, yy - y) / r, 0, 1) ** k
        return np.clip(out + np.array(col) * a[..., None], 0, 255)

    eye = [(x + rng.uniform(-5, 5), y + rng.uniform(-5, 5)) for x, y in bez(
        [((-70, 560), (170, 60), (854, 60), (1094, 560)), ((1094, 560), (860, 1040), (164, 1040), (-70, 560))])[::4]]
    pupil = bez([((512, 96), (640, 180), (722, 330), (716, 500)), ((716, 500), (708, 690), (610, 820), (512, 934)),
                 ((512, 934), (414, 820), (316, 690), (308, 500)), ((308, 500), (302, 330), (384, 180), (512, 96))])
    E, Es, PU, PUs = poly(eye), poly(eye, 26), poly(pupil), poly(pupil, 30)

    # írisz: a kőzetrajz sugárirányban kihúzva, középen fehéren izzó, a szélén sötét gyűrű
    r, th = np.hypot(xx - CX, (yy - CY) * .98), np.arctan2(yy - CY, xx - CX)
    lum = sample(tile.mean(-1), r * .62 + 60, (th / (2 * np.pi) + .5) * 1536) / 255
    nz = rng.normal(size=4096)
    k = np.exp(-np.arange(-12, 13) ** 2 / 18)
    nz = np.convolve(np.r_[nz[-12:], nz, nz[:12]], k / k.sum(), 'valid') * 6
    fib = np.interp((th / (2 * np.pi) + .5) * 4095, np.arange(4096), nz)
    t = np.clip(r / 490, 0, 1)
    cols = np.array([[255, 250, 205], [255, 226, 110], [255, 160, 30], [235, 78, 8], [120, 24, 4], [40, 8, 3]])
    G = np.stack([np.interp(t, [0, .38, .58, .78, .90, .945], cols[:, c]) for c in range(3)], -1)
    iris = np.clip(G * np.clip(.62 + .95 * (lum - .22) + .30 * fib * np.clip(t * 1.6, 0, 1), .25, 1.35)[..., None], 0, 255)

    # szemhéj: sötét kőzet, izzó erekkel
    hot = np.clip((L[..., 0] + L[..., 1] * 1.6 - 235) / 190, 0, 1)
    lid = L * .62
    lid[..., 1] *= .85
    lid = np.clip(lid + hot[..., None] * np.array([150, 70, 10]), 0, 255) * np.clip(1.25 - np.hypot(xx - 512, yy - 520) / 1000, .35, 1)[..., None]
    out = lid * (1 - E[..., None]) + iris * E[..., None]
    out *= (1 - np.clip(np.clip(1 - Es, 0, 1) * 2 * E * (.45 + .5 * np.clip((420 - yy) / 420, 0, 1)), 0, .9))[..., None]
    out = stroke(out, eye + eye[:1], 30, (14, 4, 2), 3)
    out = stroke(out, [(x, y - 17) for x, y in eye if y < 560], 7, (255, 130, 50), 1.5, .78)

    # pupilla: az akna, izzó peremmel
    out = np.clip(out + (np.clip(PUs * 1.5, 0, 1) * (1 - PU) * E)[..., None] * np.array([150, 120, 60]), 0, 255)
    hole = (PU * E)[..., None]
    out = out * (1 - hole) + np.array([10, 3, 2]) * hole

    # a gép: fölül a szemhéj árnyékában, a pupilla széleinél sötétedik
    g, lay = rig(), Image.new('RGBA', (N, N), (0, 0, 0, 0))
    lay.paste(g, (512 - g.width // 2 + 4 + M, TIP - g.height + M), g)
    A = np.asarray(lay).astype(float)
    dim = np.clip((yy - 120) / 190, 0, 1) * np.clip((1 - np.abs(xx - 512) / 215) * 3.2 + .35, .35, 1.06) * 1.12
    a = (A[..., 3] / 255 * np.minimum(PU + (yy > 560), 1) * np.clip(E + (yy > 560), 0, 1))[..., None]
    out = out * (1 - a) + np.clip(A[..., :3] * dim[..., None], 0, 255) * a
    out = glow(glow(out, 509, TIP - 20, 300, (255, 160, 45), 1.6), 509, TIP - 12, 104, (255, 255, 225), 1.1)

    img = Image.fromarray(out.astype('uint8')).convert('RGBA')
    d = ImageDraw.Draw(img)
    for _ in range(26):  # szikrák a fúró hegyénél
        w = rng.uniform(-math.pi, 0) if rng.random() < .7 else rng.uniform(0, math.pi)
        q, l = rng.uniform(70, 190), rng.uniform(10, 30)
        x, y = 509 + q * math.cos(w) + M, TIP - 10 + q * .8 * math.sin(w) + M
        d.line([(x, y), (x + l * math.cos(w), y + l * math.sin(w))], fill=(255, int(rng.uniform(190, 245)), 130, 255), width=int(rng.uniform(4, 8)))
    s = Image.new('RGBA', (N, N), (0, 0, 0, 0))  # szemcsillanás
    ImageDraw.Draw(s).ellipse((222 + M, 300 + M, 278 + M, 378 + M), fill=(255, 250, 230, 235))
    img.alpha_composite(s.rotate(-24, center=(250 + M, 339 + M)).filter(ImageFilter.GaussianBlur(5)))
    v = 1 - .35 * np.clip((np.hypot(xx - 512, yy - 512) / 724 - .45) / .55, 0, 1) ** 1.4
    return Image.fromarray((np.asarray(img.convert('RGB')) * v[..., None]).astype('uint8'))


if __name__ == '__main__':
    for name, m in MARGINS.items():
        draw(m).save(os.path.join(sys.argv[1], name + '.png'))
