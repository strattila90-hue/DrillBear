/* Egyszerű géprészek építője a belső nézethez: hengerek, dobozok, csigák, fogaskerekek. Az azonos anyagú darabok egyetlen hálóba kerülnek.
   Rendszer: X előre, Y balra, Z fel, méter. A mintázat sűrűsége a modell anyagaiéhoz igazodik (UV: textúraegység/m). */
import * as T from '../vendor/three.medve.js';

export const clamp = (v, a, b) => !(v > a) ? a : v > b ? b : v;
export const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const UV = .49 * 1024, TAU = Math.PI * 2;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => { const l = Math.max(Math.hypot(...a), 1e-9); return [a[0] / l, a[1] / l, a[2] / l]; };

export class Kit {
  constructor() { this.m = new Map(); }
  put(mat) { let o = this.m.get(mat); if (!o) this.m.set(mat, o = { p: [], n: [], u: [], i: [] }); return o; }
  /* négyszög, élénken megtört élekkel: a csúcsok a normálissal szemben nézve az óramutatóval ellentétes sorrendben */
  quad(mat, a, b, c, d) {
    const o = this.put(mat), k = o.p.length / 3, n = unit(cross(sub(b, a), sub(d, a))), x = Math.hypot(...sub(b, a)) * UV, y = Math.hypot(...sub(d, a)) * UV, u0 = (a[0] + a[1]) * UV, v0 = a[2] * UV;
    for (const v of [a, b, c, d]) { o.p.push(...v); o.n.push(...n); }
    o.u.push(u0, v0, u0 + x, v0, u0 + x, v0 + y, u0, v0 + y); o.i.push(k, k + 1, k + 2, k, k + 2, k + 3); return this;
  }
  box(mat, x0, x1, y0, y1, z0, z1) {
    const P = (i, j, k) => [i ? x1 : x0, j ? y1 : y0, k ? z1 : z0];
    this.quad(mat, P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)); this.quad(mat, P(1, 1, 0), P(0, 1, 0), P(0, 1, 1), P(1, 1, 1));
    this.quad(mat, P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)); this.quad(mat, P(0, 1, 0), P(0, 0, 0), P(0, 0, 1), P(0, 1, 1));
    this.quad(mat, P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)); return this.quad(mat, P(0, 1, 0), P(1, 1, 0), P(1, 0, 0), P(0, 0, 0));
  }
  /* gerenda két pont között, a × b keresztmetszettel */
  beam(mat, p, q, a, b) {
    const d = unit(sub(q, p)), s = unit(Math.abs(d[2]) > .95 ? [0, 1, 0] : cross([0, 0, 1], d)), u = cross(d, s), P = (e, i, j) => e.map((v, k) => v + s[k] * i * a / 2 + u[k] * j * b / 2);
    const A = [P(p, -1, -1), P(p, 1, -1), P(p, 1, 1), P(p, -1, 1)], B = [P(q, -1, -1), P(q, 1, -1), P(q, 1, 1), P(q, -1, 1)];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad(mat, A[j], A[i], B[i], B[j]); }
    return this.quad(mat, A[0], A[1], A[2], A[3]).quad(mat, B[3], B[2], B[1], B[0]);
  }
  /* forgástest a p -> q tengely körül; prof: [távolság a tengelyen, sugár] párok; a töréspontokon éles */
  turn(mat, p, q, prof, N = 28) {
    const d = unit(sub(q, p)), s = unit(Math.abs(d[2]) > .95 ? [1, 0, 0] : cross([0, 0, 1], d)), t = cross(d, s), o = this.put(mat); let run = 0;
    for (let j = 0; j < prof.length - 1; j++) {
      const [a, ra] = prof[j], [b, rb] = prof[j + 1], l = Math.hypot(b - a, rb - ra); if (l < 1e-6) continue;
      const na = (rb - ra) / -l, nr = (b - a) / l, k = o.p.length / 3, r = Math.max(ra, rb);
      for (let i = 0; i <= N; i++) {
        const w = i / N * TAU, c = Math.cos(w), e = Math.sin(w), v = [0, 1, 2].map(h => s[h] * c + t[h] * e);
        for (const [x, R] of [[a, ra], [b, rb]]) { o.p.push(...[0, 1, 2].map(h => p[h] + d[h] * x + v[h] * R)); o.n.push(...[0, 1, 2].map(h => v[h] * nr + d[h] * na)); }
        o.u.push(w * r * UV, run * UV, w * r * UV, (run + l) * UV);
      }
      for (let i = 0; i < N; i++) { const a0 = k + i * 2; o.i.push(a0, a0 + 2, a0 + 1, a0 + 2, a0 + 3, a0 + 1); }
      run += l;
    }
    return this;
  }
  cyl(mat, p, q, r, N) { const l = Math.hypot(...sub(q, p)); return this.turn(mat, p, q, [[0, 0], [0, r], [l, r], [l, 0]], N); }
  /* csigalevél a p -> q tengelyen: r0 és r1 sugár között, h menetemelkedéssel (m/fordulat) */
  helix(mat, p, q, r0, r1, h, N = 14) {
    const l = Math.hypot(...sub(q, p)), d = unit(sub(q, p)), s = unit(cross([0, 1, 0], d)), t = cross(d, s), o = this.put(mat), n = Math.max(2, Math.round(l / Math.abs(h) * N)), k = o.p.length / 3;
    for (let i = 0; i <= n; i++) {
      const x = i / n * l, w = x / h * TAU, c = Math.cos(w), e = Math.sin(w), v = [0, 1, 2].map(j => s[j] * c + t[j] * e), g = [0, 1, 2].map(j => -s[j] * e + t[j] * c), f = unit([0, 1, 2].map(j => d[j] - g[j] * Math.abs(h) / TAU / r1 * Math.sign(h)));
      for (const r of [r0, r1]) { o.p.push(...[0, 1, 2].map(j => p[j] + d[j] * x + v[j] * r)); o.n.push(...f); }
      o.u.push(w * r1 * UV, 0, w * r1 * UV, (r1 - r0) * UV);
    }
    for (let i = 0; i < n; i++) { const a = k + i * 2; o.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    return this;
  }
  /* fogaskerék az X tengely körül */
  gear(mat, x0, x1, r, teeth, dep, bore) {
    const R = i => i % 4 < 2 ? r + dep / 2 : r - dep / 2, n = teeth * 4, P = (i, x, k) => { const w = (i + (i % 4 === 1 ? -.25 : i % 4 === 0 ? .25 : 0)) / n * TAU, q = k ? bore : R(i % n); return [x, Math.cos(w) * q, Math.sin(w) * q]; };
    for (let i = 0; i < n; i++) {
      this.quad(mat, P(i, x1, 0), P(i, x0, 0), P(i + 1, x0, 0), P(i + 1, x1, 0));
      this.quad(mat, P(i, x1, 1), P(i, x1, 0), P(i + 1, x1, 0), P(i + 1, x1, 1)); this.quad(mat, P(i + 1, x0, 1), P(i + 1, x0, 0), P(i, x0, 0), P(i, x0, 1));
    }
    return this;
  }
  geo(o) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(o.p), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(o.n), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(o.u), 2));
    g.setIndex(new T.BufferAttribute(o.p.length / 3 > 65535 ? new Uint32Array(o.i) : new Uint16Array(o.i), 1)); return g;
  }
  /* egy csomópont, anyagonként egy hálóval */
  done(name) {
    const root = new T.Object3D(); root.name = name; root.matrixAutoUpdate = false;
    for (const [mat, o] of this.m) { const x = new T.Mesh(this.geo(o), mat); x.castShadow = x.receiveShadow = true; x.matrixAutoUpdate = false; root.add(x); }
    this.m.clear(); return root;
  }
}
