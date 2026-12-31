"""DrillBear – a főmenü gépe: a tools/menu_mach.js kockáiból és a tools/menu_key.py keretéből assets/menu/mach.webp (test, árnyékkal), bit.webp (a fej kockái
egymás mellett) és key.webp (a nyomólap). v8.46   Futtatás: python3 tools/menu_mach.py <mappa>   A kiírt számok a data/mmdrill.js MACH és KEY sorába valók."""
import glob
import os
import sys

import numpy as np
from PIL import Image, ImageChops, ImageFilter

M, OUT = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'menu')
SP, PPD = 12.4, 8.6                                # képpont / d a felülnézeten és a kész képen
BOX, SKIP = (120, 150, 660, 1910), (212, 558)      # a gép kerete a 780x2032-es képen; a hátsó törzsnek ez a szakasza kimarad (rövidebb gép)
CUT, KEY = 1137, (270, 916)                        # a forgó rész (fogaskoszorú és fej) teteje; a gomb közepe
BK = .8                                            # a fej kockái ennyivel kisebb képben vannak
PADX, PADT, PADB = 26, 8, 40                       # üres szegély az árnyéknak


def frame(i):
    k, w = (np.asarray(Image.open(f'{M}/m{i}{q}.png').convert('RGB')).astype(float) for q in 'kw')
    a = np.clip(1 - (w - k).mean(-1) / 255, 0, 1)
    c = np.where(a[..., None] > .02, k / np.maximum(a[..., None], .02), 0)
    t = np.asarray(Image.fromarray(np.dstack([c.clip(0, 255), a * 255]).astype('uint8')).resize((780, 2032), 1).crop(BOX))
    t = np.vstack([t[:SKIP[0]], t[SKIP[1]:]])
    return Image.fromarray(t)


def pad(i):
    o = Image.new('RGBA', (i.width + 2 * PADX, i.height + PADT + PADB))
    o.paste(i, (PADX, PADT))
    return o


def shade(a, sil, off, blur, k):
    """a `sil` rajzolat vetett árnyéka az `a` képen (átlátszó rétegként)"""
    m = Image.new('L', a.size); m.paste(sil, off)
    m = m.filter(ImageFilter.GaussianBlur(blur)).point(lambda v: int(v * k))
    s = Image.new('RGBA', a.size); s.putalpha(m)
    return s


F = [pad(frame(i)) for i in range(len(glob.glob(M + '/m*k.png')))]
n, body = len(F), F[0].copy()
W, H = body.size
# a keret besüllyesztve; a sarkok kiálló élei nélkül
fr = Image.open(M + '/key_fr.png').crop((12, 10, 826, 575)); fr = fr.resize((round(fr.width / 2), round(fr.height / 2)), 1)
at = (PADX + KEY[0] - fr.width // 2, PADT + KEY[1] - fr.height // 2)
s = shade(body, fr.split()[3], (at[0] + 4, at[1] + 6), 10, .75); s.putalpha(ImageChops.multiply(s.split()[3], body.split()[3]))
body.alpha_composite(s); body.alpha_composite(fr, at)
cut = PADT + CUT
a = np.asarray(body).copy(); a[cut:] = 0; top = Image.fromarray(a)
full = Image.fromarray(np.max([np.asarray(f.split()[3]) for f in F], 0))
o = shade(body, full, (0, 9), 13, .62); o.alpha_composite(top)
k = PPD / SP
iw, il, ic = round(W * k), round(H * k), round(cut * k)
o.resize((iw, il), 1).save(OUT + '/mach.webp', quality=70, alpha_quality=80, method=6)
b = Image.new('RGBA', (iw * n, il - ic))
for i, f in enumerate(F):
    b.paste(f.resize((iw, il), 1).crop((0, ic, iw, il)), (i * iw, 0))
b.resize((round(iw * BK) * n, round((il - ic) * BK)), 1).save(OUT + '/bit.webp', quality=42, alpha_quality=50, method=6)
pl = Image.open(M + '/key_pl.png'); q = pl.getbbox(); pl = pl.crop(q)
pl.resize((round(pl.width / 2 * k), round(pl.height / 2 * k)), 1).save(OUT + '/key.webp', quality=82, method=6)
tip = PADT + 1405
y = lambda r: round(94 - (tip - r) / SP, 2)
print(f'MACH IW:{iw} IL:{il} CUT:{ic} N:{n} BW:{round(iw * BK)} BH:{round((il - ic) * BK)} PPD:{PPD} Y:{y(0)} gép teteje:{y(PADT + 12)}')
print(f'KEY Y:{y(PADT + KEY[1])} W:{pl.width / 2 / SP:.2f} H:{pl.height / 2 / SP:.2f}')
for f in ('mach', 'bit', 'key'):
    print(f, os.path.getsize(f'{OUT}/{f}.webp'))
