"""DrillBear – a fejlesztésekhez kellő, addig kép nélküli öt érc ikonja (v8.27): vasérc, rézérc, wolfram, kobalt, davemaoit.
A meglévő, kézzel festett ásványképek (assets/ores/ores_*.webp) alakjából, új anyaggal: a festmény fényei és élei megmaradnak, a színsáv az új ércé.
Kimenet: assets/ores/ores_need.webp (4×2-es rács, 256 px-es cellák, sorrend: data/orefind.js ART.ORE).
Utána: python3 tools/ores_vein.py '' need – a kőzetbe ágyazott darabok (vein_need.webp)."""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'ores')
def cell(a, c, r): return np.asarray(Image.open(os.path.join(R, 'ores_%s.webp' % a)).convert('RGBA')).astype(float)[r * 256:r * 256 + 256, c * 256:c * 256 + 256] / 255
def ramp(l, cs):
    cs = np.array([[int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)] for c in cs]); t = np.clip(l, 0, 1) * (len(cs) - 1)
    return np.stack([np.interp(t, np.arange(len(cs)), cs[:, k]) for k in range(3)], -1)
def noise(seed, s):
    r = np.random.default_rng(seed); v = nd.gaussian_filter(r.random((256, 256)), s); return (v - v.min()) / (v.max() - v.min())
# (forrás atlasz, oszlop, sor), fő színsáv, második színsáv, a második aránya, folt mérete
S = [(('upper', 1, 1), ['120a0a', '4a1a14', '7d3324', 'a86a58', 'e6d3cb'], ['0c0d12', '33353f', '656a78', 'a3aab8', 'f2f5fa'], .42, 9),
     (('upper', 2, 0), ['1c0d02', '6a3a0a', 'b8741c', 'e8b446', 'fff0b4'], ['04140f', '0c4a3a', '1f8a68', '5cc79a', 'd8fbe6'], .40, 11),
     (('mid', 3, 1), ['050507', '1d1a1f', '3d363c', '7c7076', 'eee6e4'], ['140a06', '38221a', '64463a', '9c8074', 'f2e4dc'], .35, 14),
     (('upper', 3, 1), ['080a1c', '262f5c', '5566a4', '9db0e2', 'f4f7ff'], ['1c0a1c', '5a2a50', '9a5a88', 'd2a2c4', 'fff0fa'], .30, 10),
     (('deep', 3, 0), ['3a200c', '9a6a30', 'dcb070', 'f6e0b4', 'fffdf4'], ['3a1420', '9a5464', 'dc9c9c', 'f6d2c8', 'fffaf4'], .32, 16)]
o = np.zeros((512, 1024, 4))
for i, (s, a, b, k, sz) in enumerate(S):
    c = cell(*s); l = c[..., :3] @ [.3, .59, .11]; m = c[..., 3] > .5; lo, hi = np.percentile(l[m], [2, 99]); l = (l - lo) / (hi - lo)
    n = noise(50 + i, sz); q = np.quantile(n[m], 1 - k); w = np.clip((n - q) / .05 + .5, 0, 1)[..., None]
    rgb = ramp(l, a) * (1 - w) + ramp(l, b) * w; o[(i // 4) * 256:(i // 4 + 1) * 256, (i % 4) * 256:(i % 4 + 1) * 256] = np.concatenate([rgb, c[..., 3:]], -1)
Image.fromarray((o.clip(0, 1) * 255 + .5).astype('uint8')).save(os.path.join(R, 'ores_need.webp'), quality=88, method=6)
