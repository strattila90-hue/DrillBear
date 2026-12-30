#!/usr/bin/env python3
"""DrillBear™ – v8.24: szürkébb, kavicsos üledékréteg. NEM ez van a játékban: v8.26-től (tulajdonosi döntés) az eredeti barna festmény,
a tools/sediment_src.png másolata az assets/gfx/layer_01_uledek.png.
Az eredeti festett homokkőből (tools/sediment_src.png) indul: szürkébb, törésekkel eltolt rétegek, közöttük kavicslencsék.
Minden irányban ismételhető; véletlen csak rögzített maggal. Futtatás: python3 tools/sediment.py ki.png"""
import sys, os
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter
D = os.path.dirname(os.path.abspath(__file__)); N = 512; K = 2; M = N*K
OUT = sys.argv[1]
R = np.random.default_rng(824)
Y, X = np.mgrid[0:M, 0:M].astype(float)
def noise(s, seed, ax=1.):
    n = gaussian_filter(np.random.default_rng(seed).standard_normal((M, M)), (s*K, s*ax*K), mode='wrap'); return n/n.std()
wrap = lambda d: (d + M/2) % M - M/2
ss = lambda x: (lambda t: t*t*(3-2*t))(np.clip(x, 0, 1))
src = np.asarray(Image.open(os.path.join(D, 'sediment_src.png')).convert('RGB').resize((M, M), Image.LANCZOS)).astype(float)/255
# törések: ferde vonalak, a két oldalukon elcsúszott rétegekkel; a lépcsők összege körbeérve nulla
F = [(120, .5, 36), (385, -.42, -36)]   # x, dőlés, csúszás (képpont az 512-es képen)
wob = noise(16, 3)*3*K
off = np.zeros((M, M)); crack = np.zeros((M, M))
edge = [x*K + sl*M/(2*np.pi)*np.sin(2*np.pi*Y/M) + wob for x, sl, _ in F]   # a sin miatt függőlegesen is körbeér
acc = 0
for e, (_, _, h) in zip(edge, F):
    off += h*K*ss((X-e)/(3*K)+.5); crack = np.maximum(crack, np.exp(-((X-e)/(1.3*K))**2))
sy = (Y + off + noise(46, 5)*5*K) % M; sx = (X + noise(30, 6)*4*K) % M
img = np.stack([map_coordinates(src[..., c], [sy, sx], order=1, mode='grid-wrap') for c in range(3)], -1)
# szürkébb, hűvösebb kőszín
g = img @ [.3, .59, .11]; g = g[..., None]
img = (g + (img-g)*.34)*[1.0, .985, .95]
img *= 1.1*(1+.05*noise(38, 7)[..., None]); img = np.clip(.5+(img-.5)*1.02, 0, 1)
# kavicslencsék: középvonal, félvastagság – az eltolódást követik, ezért a töréseknél ők is megszakadnak
v = (Y + off*.9 + noise(40, 9, 2)*7*K) % M
lens = np.zeros((M, M))
for cy, cx, hw, hh in [(70, 170, 200, 30), (196, 420, 170, 20), (318, 130, 170, 24), (425, 390, 210, 33)]:
    q = 1-(wrap(X-cx*K)/(hw*K))**2; t = np.sqrt(np.clip(q, 0, 1))*hh*K*(1+.16*noise(9, cy))
    lens = np.maximum(lens, ss((t-np.abs(wrap(v-cy*K)))/(4*K)))
# kavicsok magasságmezeje, bal felső fénnyel
H = np.zeros((M, M)); C = img.copy(); bed = np.array([.60, .55, .47])
bedt = bed*(1+.16*noise(1.1, 11)+.12*noise(5, 12))[..., None]; C = C*(1-lens[..., None]) + bedt*lens[..., None]
pal = np.array([[.60, .57, .51], [.55, .54, .51], [.68, .64, .55], [.55, .48, .39], [.50, .51, .51], [.61, .52, .42], [.74, .71, .64]])
taken = np.zeros((M, M), bool); shade = np.zeros((M, M))
def pebble(cx, cy, r, col):
    a = r*R.uniform(1., 1.45); b = r*R.uniform(.68, .95); th = R.normal(0, .3); w = int(a*1.5)+3
    ix = np.arange(int(cx)-w, int(cx)+w+1); iy = np.arange(int(cy)-w, int(cy)+w+1); gx, gy = np.meshgrid(ix-cx, iy-cy)
    u = gx*np.cos(th)+gy*np.sin(th); vv = -gx*np.sin(th)+gy*np.cos(th); an = np.arctan2(vv/b, u/a)
    k = 1+sum(R.uniform(-.07, .07)*np.cos(n*an+R.uniform(0, 6.3)) for n in (2, 3, 4, 5))
    d = np.hypot(u/a, vv/b)/k; I = np.ix_(iy % M, ix % M); m = ss((1-d)*r/1.6)
    if taken[I][d < .93].mean() > .03: return False
    taken[I] |= d < 1.04
    z = np.sqrt(np.clip(1-d**2.6, 0, 1)); nx = np.gradient(z, axis=1)*r; ny = np.gradient(z, axis=0)*r
    L = 1.08 + np.clip(-.28*nx-.40*ny, -.42, .30)
    tex = 1+.05*noise_f[I]+.05*noise_c[I]
    sh = ss((1.32-np.hypot((u-.12*r)/a, (vv-.22*r)/b)/k)/.4)*.38   # vetett árnyék
    C[I] = C[I]*(1-sh*(1-m))[..., None]
    C[I] = C[I]*(1-m[..., None]) + np.clip(col*L[..., None]*tex[..., None], 0, 1)*m[..., None]
    return True
noise_f = noise(.8, 21); noise_c = noise(4, 22)
def scatter(n, r0, r1, ok):
    k = 0
    for _ in range(n*14):
        x, y = R.uniform(0, M, 2)
        if not ok(int(y), int(x)): continue
        r = K*(r0+(r1-r0)*R.random()**1.8); c = pal[R.integers(len(pal))]*R.uniform(.86, 1.06)
        k += pebble(x, y, r, c)
        if k >= n: break
scatter(150, 6, 12, lambda y, x: lens[y, x] > .97)
scatter(420, 3, 6, lambda y, x: lens[y, x] > .8)
scatter(900, 1.4, 3, lambda y, x: lens[y, x] > .5)
scatter(60, 3, 8, lambda y, x: lens[y, x] < .05)      # szórványos kavics a homokkőben
scatter(260, .9, 2, lambda y, x: lens[y, x] < .3)
# hajszálrepedés a törések mentén (a kavicsok fölött halványabb), a jobb oldalán vékony fénnyel
br = np.clip(.62+.4*noise(14, 31), .1, 1)*(1-.65*lens)
C *= (1-.5*crack*br)[..., None]; C += (.07*np.roll(crack, 2*K, 1)*br)[..., None]
C *= (1+.022*noise(.7, 41))[..., None]
im = Image.fromarray((np.clip(C, 0, 1)*255+.5).astype('uint8'))
# kicsinyítés körbeérő széllel
p = 16*K; a = np.pad(np.asarray(im), ((p, p), (p, p), (0, 0)), mode='wrap')
im = Image.fromarray(a).resize((N+32, N+32), Image.LANCZOS).crop((16, 16, 16+N, 16+N))
im.save(OUT, optimize=True); print(OUT, os.path.getsize(OUT)//1024, 'KB', np.asarray(im).reshape(-1, 3).mean(0).round())
