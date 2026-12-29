/* A kőzet útja a gépben: tiszta számítás, SI-ben (m, m³, kg, s, J), böngésző nélkül is fut.
   Egyetlen állapota van: D, az eddig kivájt, fellazult kőzet térfogata. A szemcsék helye, a raktár telítettsége és a tartály szintje mind D-ből
   következik, ezért anyag sehol nem keletkezik és nem vész el. Rendszer: X előre, Y balra, Z fel, a hajótesthez kötve. */
export const ROCK = { RHO: 2700, SWELL: 1.3, SPEC: 3e8 };      // tömör kőzet sűrűsége (kg/m³), lazulás, fajlagos fúrási energia (J/m³, kemény kőzet szilárdsága)
export const HEAD = { R: 2.2, BITE: .04 };                     // a fej sugara (m), előrehaladás fordulatonként (m)
export const FUEL = { V: .5, H: 3.6e10, ETA: .35 };           // tartály (m³), az üzemanyag energiája (J/m³), a hajtás hatásfoka
export const HOLD = { x0: -4.2, x1: -1.0, y: 1.1, z0: -.35, z1: 1.6, top: 1.62, tan: .62,          // a kivehető tartály, a halom csúcsa, a rézsű meredeksége (32°)
  spot: [-2.6, .62], mast: [-3.15, -1.85, .36] };              // ide hullik a kőzet (két oldalt); középen a behúzott árboc aknája
const EPS = 1e-6, clamp = (v, a, b) => !(v > a) ? a : v > b ? b : v;                               // a hibás szám (NaN) az alsó határra esik

/* haladás (m/s) -> kivájt térfogatáram -> fellazult térfogatáram (m³/s) -> sebesség egy keresztmetszeten (m/s) */
export const advance = rpm => clamp(rpm, 0, 120) / 60 * HEAD.BITE;
export const mined = v => Math.PI * HEAD.R * HEAD.R * clamp(v, 0, 10);
export const loosen = (q, k = ROCK.SWELL) => clamp(q, 0, 1e3) * clamp(k, 1.15, 1.40);
export const speed = (q, a) => clamp(q, 0, 1e3) / Math.max(a, EPS);
export const mass = (v, k = ROCK.SWELL) => clamp(v, 0, 1e6) * ROCK.RHO / clamp(k, 1.15, 1.40);       // laza térfogat -> kg
export const energy = v => clamp(v, 0, 1e6) / ROCK.SWELL * ROCK.SPEC;                                // laza térfogat -> J

/* Útvonalak, szakaszonként: [név, összes keresztmetszet (m²), szórás (m), pontok…]; egy pont: x, y (a bal oldalé, a jobb a tükörképe), z.
   A daráló után két út van: szállítócsigán és felvonón a raktárba (HOME), vagy ha az megtelt, a külső csigákon hátra (AWAY). */
const START = [
  ['cone', .30, .12, [5.25, .95, .85], [4.75, 1.45, 1.10], [4.15, 1.78, 1.25]],
  ['scoop', .25, .13, [4.15, 1.78, 1.25], [3.45, 1.52, 1.12], [2.55, 1.50, .92], [2.15, 1.56, .50]],
  ['crush', .20, .12, [2.15, 1.56, .50], [2.15, 1.56, -.36]],
];
const HOME = [
  ['side', .18, .15, [2.15, 1.52, -.36], [.16, .10, .80]],
  ['drop', .20, .10, [.16, .10, .80], [.02, 0, .44]],
  ['lift', .17, .19, [.02, 0, .44], [-.82, 0, 1.76]],
  ['belt', .20, .11, [-.82, 0, 1.78], [-1.15, .55, 1.78], [-2.55, .62, 1.78]],
  ['fall', .15, .10, [-2.55, .62, 1.78], [-2.62, .62, 1.55], [-2.64, .62, -.35]],
];
const AWAY = [
  ['chute', .20, .12, [2.15, 1.60, -.50], [-.40, 1.64, -.66]],
  ['screw', .20, .13, [-.40, 1.64, -.72], [-8.0, 1.64, -.72]],
  ['tail', .15, .14, [-8.0, 1.64, -.72], [-8.36, 1.66, -.95], [-8.42, 1.68, -2.15]],
];
function build(list) {
  const S = []; let w = 0;
  for (const [name, a, r, ...p] of list) {
    const at = [0]; for (let i = 1; i < p.length; i++) at.push(at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] - p[i - 1][2]));
    const len = at[at.length - 1], v = len * a; S.push({ name, a, r, p, at, len, w0: w, v }); w += v;
  }
  return { S, w };
}
export const WAY = [build([...START, ...HOME]), build([...START, ...AWAY])];
export const TURN = WAY[0].S[2].w0 + WAY[0].S[2].v;            // eddig közös a két út (m³)

/* A halom cellái a feltöltődés sorrendjében: [x, y, z, küszöb] négyesek. Egy cella akkor telik meg, amikor a halom csúcsa eléri a küszöbét
   (magasság + rézsű × távolság a hullás helyétől). vol: egy cella térfogata. */
export function pile(d) {
  const H = HOLD, nx = Math.max(1, Math.round((H.x1 - H.x0) / d)), ny = Math.max(1, Math.round(2 * H.y / d)), nz = Math.max(1, Math.round((H.z1 - H.z0) / d)), L = [];
  const dx = (H.x1 - H.x0) / nx, dy = 2 * H.y / ny, dz = (H.z1 - H.z0) / nz;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) {
    const x = H.x0 + (i + .5) * dx, y = -H.y + (j + .5) * dy, z = H.z0 + (k + .5) * dz, [m0, m1, my] = H.mast;
    if (x > m0 && x < m1 && Math.abs(y) < my) continue;
    const t = z + H.tan * Math.hypot(x - H.spot[0], Math.abs(y) - H.spot[1]); if (t < H.top) L.push([x, y, z, t]);
  }
  L.sort((a, b) => a[3] - b[3]);
  return { n: L.length, vol: dx * dy * dz, at: Float32Array.from(L.flat()) };
}
export const CAP = (() => { const p = pile(.1); return p.n * p.vol; })();                          // kúposan ennyi laza kőzet fér a raktárba (m³)
export const EXTRA = 5, LAST = CAP + EXTRA, END = LAST + WAY[1].w;                                   // ennyi megy még a külső csigákra (m³), aztán a gép hazamegy

/* egy forduló állása: a raktár (m³), a tartály (0…1), és hogy hol tart: 'fill' | 'full' | 'home' */
export function trip(D, o = {}) {
  D = clamp(D, 0, END); o.hold = clamp(D - WAY[0].w, 0, CAP); o.fuel = clamp(1 - energy(Math.min(D, LAST)) / (FUEL.H * FUEL.ETA * FUEL.V), 0, 1);
  o.stage = D >= END ? 'home' : o.hold > CAP - 1e-9 ? 'full' : 'fill'; return o;
}

/* Hol tart az a szemcse, amelyet e térfogatnál vájt ki a fej, amikor már D-nél járunk? o-ba ír: x, y, z, r (szórás), k (szakasz), u (0…1 a szakaszon).
   false: még nincs kivájva, vagy már odaért. */
export function place(e, D, o) {
  const a = D - e; if (!(a >= 0) || e >= LAST) return false;
  const W = WAY[o.way = e < CAP ? 0 : 1]; if (a >= W.w) return false;
  let k = 0; while (k < W.S.length - 1 && a >= W.S[k + 1].w0) k++;
  const s = W.S[k], l = (a - s.w0) / Math.max(s.a, EPS); let i = 1; while (i < s.at.length - 1 && l > s.at[i]) i++;
  const p = s.p[i - 1], q = s.p[i], f = clamp((l - s.at[i - 1]) / Math.max(s.at[i] - s.at[i - 1], EPS), 0, 1);
  o.x = p[0] + (q[0] - p[0]) * f; o.y = p[1] + (q[1] - p[1]) * f; o.z = p[2] + (q[2] - p[2]) * f; o.r = s.r; o.k = k; o.u = clamp(l / Math.max(s.len, EPS), 0, 1); o.name = s.name;
  return true;
}
