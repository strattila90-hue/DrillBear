/* A páncél nyíló lapjai és a búvárajtó. A modellben a burkolat egyetlen háló: betöltéskor, hely szerint válik szét, a modellfájl nem nő.
   Hat szárny van: a hátsó kocsin két oldalt egy-egy (oldallap és féltető, a tető gerincén csapra fogva), és ugyanígy az elsőn; a bal és a jobb ajtó
   a hátsó szárnyakban ül. A gerinc, a merevítő gyűrűk, a kormányhengerek bakjai és a daráló háza a vázon marad. */
import * as T from '../vendor/three.medve.js';
import { clamp, smooth } from './kit.js';

/* [tag, x tól-ig, csap y, csap z, nyitott szög (rad), alsó él] */
const WINGS = [['rear', -8.11, -.865, .46, 2.02, 1.22, -.62], ['front', .87, 2.93, .20, 2.06, .95, .30]];
/* ami a szárny helyén áll, de a vázon marad: [tag, x tól-ig, z tól-ig, legkisebb |y|] */
const FIXED = [['rear', -2.20, -1.48, 1.08, 1.66, 1.40], ['front', 1.04, 1.76, 1.04, 1.64, 1.20], ['front', 1.25, 3.0, -.7, .70, 1.34]];
const HOOPS = [[-7.33, -7.16], [-4.43, -4.25]];                    // sárgaréz gyűrűk a hátsó kocsin
const DOOR = { x: -3.36, z: .41, w: .475, h: .70, hinge: [-3.97, 1.79], open: 1.95, wheel: [-3.36, .41] };

const inDoor = (x, z, g = 0) => { const r = DOOR.w + g, h = DOOR.h + g - r, q = Math.max(0, Math.abs(z - DOOR.z) - h); return Math.hypot(x - DOOR.x, q) < r; };

/* melyik darabhoz tartozik egy háromszög: '' = váz, 'L' | 'R' = szárny, 'DL' | 'DR' = ajtó, 'WL' | 'WR' = kézikerék; b: az összefüggő rész doboza */
function owner(w, mat, x, y, z, b) {
  const a = Math.abs(y), s = y > 0 ? 'L' : 'R', small = b[3] - b[0] < 1.6 && b[5] - b[2] < 1.6;
  if (x < w[1] || x > w[2] || a < w[3] || z < w[6]) return '';
  if (w[0] === 'rear') {
    if (mat === 'brass' && HOOPS.some(h => b[0] >= h[0] && b[3] <= h[1])) return '';
    if (z < 1.3 ? a < 1.66 : a + (z - 1.3) * .98 < 1.62) return '';
  } else if (Math.hypot(a, z) < 1.40) return '';
  if (small && mat !== 'steel' && mat !== 'copper') for (const f of FIXED) if (f[0] === w[0] && b[0] >= f[1] && b[3] <= f[2] && b[2] >= f[3] && b[5] <= f[4] && Math.min(Math.abs(b[1]), Math.abs(b[4])) >= f[5]) return '';
  if (w[0] === 'rear' && small && a > 1.72 && b[0] > DOOR.x - DOOR.w - .02 && b[3] < DOOR.x + DOOR.w + .02 && b[2] > DOOR.z - DOOR.h - .02 && b[5] < DOOR.z + DOOR.h + .02 && inDoor((b[0] + b[3]) / 2, (b[2] + b[5]) / 2)) {
    const r = Math.hypot(Math.max(DOOR.x - b[0], b[3] - DOOR.x), Math.max(DOOR.z - b[2], b[5] - DOOR.z));
    return (r < .34 && a > 1.93 ? 'W' : 'D') + s;
  }
  return s;
}

/* összefüggő részek: háromszögenként a rész sorszáma, és a részek dobozai (m) */
function parts(P, I, q) {
  const n = P.count, key = new Map(), id = new Int32Array(n), up = new Int32Array(n), of = new Int32Array(I.length / 3), box = new Map();
  for (let i = 0; i < n; i++) { const k = P.getX(i) + ',' + P.getY(i) + ',' + P.getZ(i); if (!key.has(k)) key.set(k, i); id[i] = up[i] = key.get(k); }
  const f = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let i = 0; i < I.length; i += 3) { const a = f(id[I[i]]); up[f(id[I[i + 1]])] = a; up[f(id[I[i + 2]])] = a; }
  for (let i = 0; i < I.length; i += 3) {
    const a = of[i / 3] = f(id[I[i]]); let b = box.get(a); if (!b) box.set(a, b = [9e9, 9e9, 9e9, -9e9, -9e9, -9e9]);
    for (let k = 0; k < 3; k++) { const v = I[i + k], x = P.getX(v) * q, y = P.getY(v) * q, z = P.getZ(v) * q; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], x); b[4] = Math.max(b[4], y); b[5] = Math.max(b[5], z); }
  }
  return { of, box };
}

/* a nagy, több darabon átnyúló lapokat a vágósíkok mentén kettévágja; egy csúcs: minden csúcsadat egymás után (float) */
const ATTR = ['position', 'normal', 'uv', 'uv1', 'color'];
function slice(tri, axis, c) {
  const out = [[], []];
  for (const side of [0, 1]) {
    const o = [], g = side ? 1 : -1;
    for (let i = 0; i < tri.length; i++) {
      const a = tri[i], b = tri[(i + 1) % tri.length], da = (a[axis] - c) * g, db = (b[axis] - c) * g;
      if (da >= 0) o.push(a);
      if (da * db < 0) { const t = da / (da - db); o.push(a.map((v, k) => v + (b[k] - v) * t)); }
    }
    out[side] = o;
  }
  return out;
}

/* egy háló szétosztása: darab -> {index: a változatlan háromszögek, free: a vágottak csúcsadatai} */
function split(w, mesh) {
  const G = mesh.geometry, P = G.attributes.position, I = G.index.array, q = mesh.parent.scale.x, { of, box } = parts(P, I, q), out = new Map();
  const A = ATTR.filter(k => G.attributes[k]), read = v => { const r = []; for (const k of A) { const a = G.attributes[k]; for (let j = 0; j < a.itemSize; j++) r.push(a.getComponent(v, j)); } return r; };
  const cuts = [[0, w[1] / q], [0, w[2] / q], [1, w[3] / q], [1, -w[3] / q], [2, w[6] / q]];
  const at = k => { let o = out.get(k); if (!o) out.set(k, o = { index: [], free: [] }); return o; };
  for (let i = 0; i < I.length; i += 3) {
    const v = [I[i], I[i + 1], I[i + 2]], b = box.get(of[i / 3]), big = b[3] - b[0] > 1.2 && (mesh.material.name === 'steel' || mesh.material.name === 'copper');
    let X = 0, Y = 0, Z = 0; for (const k of v) { X += P.getX(k) * q / 3; Y += P.getY(k) * q / 3; Z += P.getZ(k) * q / 3; }
    let L = null;
    if (big) { L = [v.map(read)]; for (const [ax, c] of cuts) L = L.flatMap(t => { const lo = Math.min(...t.map(p => p[ax])), hi = Math.max(...t.map(p => p[ax])); return lo < c - 2 && hi > c + 2 ? slice(t, ax, c).filter(p => p.length > 2) : [t]; }); }
    if (!L || L.length === 1) { at(owner(w, mesh.material.name, X, Y, Z, b)).index.push(...v); continue; }
    for (const t of L) { const m = [0, 1, 2].map(j => t.reduce((s, p) => s + p[j], 0) / t.length * q), o = at(owner(w, mesh.material.name, m[0], m[1], m[2], b)); for (let j = 1; j < t.length - 1; j++) o.free.push(t[0], t[j], t[j + 1]); }
  }
  const make = o => {
    const g = [];
    if (o.index.length) { const x = new T.BufferGeometry(); for (const k in G.attributes) x.setAttribute(k, G.attributes[k]); x.setIndex(new T.BufferAttribute(P.count > 65535 ? Uint32Array.from(o.index) : Uint16Array.from(o.index), 1)); x.boundingSphere = G.boundingSphere; x.boundingBox = G.boundingBox; g.push(x); }
    if (o.free.length) {
      const x = new T.BufferGeometry(); let c = 0;
      for (const k of A) { const n = G.attributes[k].itemSize, f = new Float32Array(o.free.length * n); for (let i = 0; i < o.free.length; i++) for (let j = 0; j < n; j++) f[i * n + j] = o.free[i][c + j]; x.setAttribute(k, new T.BufferAttribute(f, n)); c += n; }
      x.setIndex(new T.BufferAttribute(Uint16Array.from(o.free.keys()), 1)); x.boundingSphere = G.boundingSphere; x.boundingBox = G.boundingBox; g.push(x);
    }
    return g;
  };
  return new Map([...out].map(([k, o]) => [k, make(o)]));
}

/* -> {move(arm, door), wings, seen} ; arm, door: 0 = zárva … 1 = nyitva */
export function panels(model) {
  const N = model.nodes, W = {}, two = new Map(), m = new T.Matrix4(), t = new T.Matrix4();
  const both = (mat, hole) => { const k = mat.name + !!hole; if (!two.has(k)) { const c = mat.clone(); c.side = T.DoubleSide; c.shadowSide = T.DoubleSide; if (hole) bore(c, hole); two.set(k, c); } return two.get(k); };
  for (const w of WINGS) {
    const node = N[w[0]], inner = node.children.find(c => !c.name && c.children.some(o => o.isMesh)), q = inner.scale.x;
    const group = k => W[w[0] + k] = W[w[0] + k] || (() => { const g = new T.Object3D(); g.matrixAutoUpdate = false; g.name = w[0] + k; const s = new T.Object3D(); s.scale.setScalar(q); s.updateMatrix(); g.add(s); g.userData = { w, s: k.endsWith('L') ? 1 : -1 }; return g; })();
    for (const mesh of [...inner.children]) {
      const S = split(w, mesh); if (S.size === 1 && S.has('')) continue;
      for (const [k, list] of S) for (const g of list) {
        if (!k) { if (g.index.count === mesh.geometry.index.count) continue; const o = new T.Mesh(g, mesh.material); o.castShadow = o.receiveShadow = true; inner.add(o); continue; }
        const o = new T.Mesh(g, both(mesh.material, k.length === 1 && w[0] === 'rear' && /^(steel|copper|copper_dk)$/.test(mesh.material.name) && q)); o.castShadow = o.receiveShadow = true; group(k).children[0].add(o);
      }
      inner.remove(mesh);
    }
    for (const k of ['L', 'R']) { const g = group(k); node.add(g); if (W[w[0] + 'D' + k]) { g.add(W[w[0] + 'D' + k]); if (W[w[0] + 'W' + k]) W[w[0] + 'D' + k].add(W[w[0] + 'W' + k]); } }
  }
  function move(arm, door) {
    for (const n of ['rearL', 'rearR', 'frontL', 'frontR']) {
      const g = W[n], { w, s } = g.userData, a = smooth(clamp(arm * 1.35 - (w[0] === 'front' ? 0 : .35), 0, 1)) * w[5] * s;
      g.matrix.makeTranslation(0, s * w[3], w[4]).multiply(m.makeRotationX(a)).multiply(t.makeTranslation(0, -s * w[3], -w[4])); g.matrixWorldNeedsUpdate = true;
    }
    for (const k of ['L', 'R']) {
      const s = k === 'L' ? 1 : -1, d = W['rearD' + k], h = W['rearW' + k], turn = smooth(clamp(door / .4, 0, 1)) * Math.PI * 1.5, a = smooth(clamp((door - .35) / .65, 0, 1)) * DOOR.open;
      if (d) { d.matrix.makeTranslation(DOOR.hinge[0], s * DOOR.hinge[1], 0).multiply(m.makeRotationZ(s * a)).multiply(t.makeTranslation(-DOOR.hinge[0], -s * DOOR.hinge[1], 0)); d.matrixWorldNeedsUpdate = true; }
      if (h) { h.matrix.makeTranslation(DOOR.wheel[0], 0, DOOR.wheel[1]).multiply(m.makeRotationY(turn)).multiply(t.makeTranslation(-DOOR.wheel[0], 0, -DOOR.wheel[1])); h.matrixWorldNeedsUpdate = true; }
    }
    hole.value = door > .3 ? 1 : 0;
  }
  move(0, 0);
  return { move, W, DOOR };
}

/* az ajtó mögött a burkolat acéllapjai kinyílnak: a nyílás a hajótest saját rendszerében mért, legömbölyített téglalap */
const hole = { value: 0 };
function bore(mat, q) {
  mat.onBeforeCompile = s => {
    s.uniforms.uHole = hole;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRaw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRaw = position * ' + q.toFixed(9) + ';');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRaw; uniform float uHole;')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
if (uHole > .5 && abs(vRaw.y) > 1.6) { vec2 d = vec2(vRaw.x - (${DOOR.x.toFixed(3)}), max(0., abs(vRaw.z - ${DOOR.z.toFixed(3)}) - ${(DOOR.h - DOOR.w).toFixed(3)})); if (length(d) < ${(DOOR.w - .035).toFixed(3)}) discard; }`);
  };
}
