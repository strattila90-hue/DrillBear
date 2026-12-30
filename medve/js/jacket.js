/* A páncélhüvely: három, egymásra csúszó hüvely, lamellás gallérral a csuklónál és keretes ablakokkal, mint a játékban (render/jacket.js).
   A hosszméretek, az ablakok és a mozgás rendje a játék adataiból jönnek (data/machskin.js JKT, core/gfx/jacket.js JKTC).
   A hüvely nem lóghat túl a fúrófejen, ezért ami a gép oldalán ennél jobban kiáll, azt az árnyaló a hüvely alá húzza be, ahogy a hüvely ráér. */
import * as T from '../vendor/three.medve.js';
import { Kit, clamp } from './kit.js';

export const PIVOT = 5.15;                                                   // a játék gép-métere + ennyi = a modell x-e (a csukló itt a 0)
const RADIUS = [2.10, 2.14, 2.17, 2.19], TUCK = .035;                        // sugár: far, közép, gallér, orr; ennyivel a hüvely belső fala alá húzódik a kiálló rész
const JOINT = [-.60, .80], LAMELLA = [6, .17];                               // a gallér két vége; lamellák száma és átfedése (m)
const VERTS = 12;                                                            // a palást osztása az ablak fölött és alatt, oldalanként

/* az ablak fél magassága az x helyen, legömbölyített sarokkal; az ablakon kívül 0 */
export function opening(w, r, x) {
  if (!(x > w[0] && x < w[1])) return 0; const d = Math.min(x - w[0], w[1] - x); return d >= r ? w[2] : w[2] - r + Math.sqrt(Math.max(0, r * r - (r - d) * (r - d)));
}
/* a hüvely sugara: a far csonkakúpban szűkül */
export const radius = (R, x0, x) => Math.min(R, 1.18 + Math.max(0, x - x0) * .95);

/* egy hüvely palástja az a…b szakaszon, két oldalt ablakkal; u, v: hely a kiterített anyagképen (span: a teljes hossz) */
export function tube(a, b, R, win, r, span, taper) {
  const X = [a, b], e = 1e-4; for (let x = a + .4; x < b - .1; x += .4) if (!win || x < win[0] - .1 || x > win[1] + .1) X.push(x);
  if (taper) X.push(a + (R - 1.18) / .95);
  if (win) { for (let i = 0; i <= 7; i++) { const d = r * (1 - Math.cos(i / 7 * Math.PI / 2)); X.push(win[0] + Math.max(e, d), win[1] - Math.max(e, d)); } X.push(win[0] - e, win[1] + e); }
  X.sort((p, q) => p - q);
  const p = [], n = [], u = [], I = [], row = 2 * (VERTS + 1);
  for (const s of [1, -1]) {
    const base = p.length / 3;
    for (const x of X) {
      const q = taper ? radius(R, a, x) : R, h = win ? Math.asin(clamp(opening(win, r, x) / q, 0, 1)) : 0, k = taper && q < R ? .69 : 0, l = Math.hypot(1, k);
      for (const t of [1, -1]) for (let i = 0; i <= VERTS; i++) {
        const w = t * (h + (Math.PI / 2 - h) * i / VERTS), c = Math.cos(w), z = Math.sin(w);
        p.push(x, s * c * q, z * q); n.push(-k / l, s * c / l, z / l); u.push((x - span[0]) / (span[1] - span[0]), .5 + w / Math.PI);
      }
    }
    for (let j = 0; j < X.length - 1; j++) for (let t = 0; t < 2; t++) for (let i = 0; i < VERTS; i++) {
      const c = base + j * row + t * (VERTS + 1) + i, d = c + row; if ((s > 0) === (t === 0)) I.push(c, c + 1, d, d, c + 1, d + 1); else I.push(c, d, c + 1, d, d + 1, c + 1);
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n), 3));
  g.setAttribute('uv', new T.BufferAttribute(new Float32Array(u), 2)); g.setIndex(new T.BufferAttribute(new Uint16Array(I), 1)); return g;
}

/* az ablak kerete a hengerpaláston, szegecsekkel */
function frame(K, mat, stud, win, r, R, f) {
  const P = [], [x0, x1, h] = win, c = [[x1 - r, h - r, 0], [x0 + r, h - r, 1], [x0 + r, r - h, 2], [x1 - r, r - h, 3]];
  for (const [x, z, q] of c) for (let i = 0; i <= 5; i++) { const w = (q + i / 5) * Math.PI / 2; P.push([x, z, Math.cos(w), Math.sin(w)]); }
  // a hosszú, függőleges szakaszokat felosztja, hogy a hengert kövesse
  const L = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ax = a[0] + a[2] * r, az = a[1] + a[3] * r, bx = b[0] + b[2] * r, bz = b[1] + b[3] * r, m = Math.max(1, Math.round(Math.abs(bz - az) / .3)); for (let j = 0; j < m; j++) { const t = j / m; L.push([ax + (bx - ax) * t, az + (bz - az) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t]); } }
  for (const s of [1, -1]) {
    const at = ([x, z, nx, nz], out, up) => { const Z = clamp(z + nz * out, -R + .01, R - .01), y = Math.sqrt(R * R - Z * Z), k = (R + up) / R; return [x + nx * out, s * y * k, Z * k]; };
    for (let i = 0; i < L.length; i++) {
      const a = L[i], b = L[(i + 1) % L.length], S = [[-.005, -.10], [-.005, .05], [2 * f, .05], [2 * f, -.01]];
      for (let j = 0; j < 3; j++) { const q = [at(a, ...S[j]), at(b, ...S[j]), at(b, ...S[j + 1]), at(a, ...S[j + 1])]; K.quad(mat, ...(s > 0 ? q.reverse() : q)); }
    }
    const n = Math.max(2, Math.round((x1 - x0) / .62)), put = (x, z) => { const a = at([x, z, 0, 0], 0, .04), b = at([x, z, 0, 0], 0, .085); K.turn(stud, a, b, [[0, .048], [.022, .040], [.045, 0]], 8); };
    for (let i = 0; i <= n; i++) for (const q of [1, -1]) put(x0 + .12 + (x1 - x0 - .24) * i / n, q * (h + f));
  }
}

/* az árnyaló közös adatai: a hüvelyek élei (far, közép, orr) és hogy él-e a behúzás; a csukló szöge és a hajótest magassága */
const U = { uLead: { value: new T.Vector4(0, 0, 0, 0) }, uAxis: { value: new T.Vector4(1, 0, 0, 0) } };
let RING = [0, 0];
const f3 = v => v.toFixed(3);
const TUCKED = () => `
if (uLead.w > .5) {
  vec4 jw = modelMatrix * vec4(transformed, 1.); vec3 q = vec3(jw.x, -jw.z, jw.y - uAxis.z);
  float a = uAxis.w * clamp((q.x - (${f3(JOINT[0])})) / ${f3(JOINT[1] - JOINT[0])}, 0., 1.), c = cos(a), s = sin(a);
  vec3 l = vec3(c * q.x + s * q.y, c * q.y - s * q.x, q.z); float m = 99.;
  if (l.x > uLead.x && l.x <= ${f3(RING[0])}) m = min(${f3(RADIUS[0])}, 1.18 + (l.x - uLead.x) * .95);
  else if (l.x > ${f3(RING[0])} && l.x < uLead.y) m = ${f3(RADIUS[1])};
  else if (l.x > ${f3(RING[1])} && l.x < uLead.z) m = ${f3(RADIUS[3])};
  float r = length(l.yz); m -= ${f3(TUCK)};
  if (r > m) { l.yz *= m / r; q = vec3(c * l.x - s * l.y, s * l.x + c * l.y, l.z); mvPosition = viewMatrix * vec4(q.x, q.z + uAxis.z, -q.y, 1.); gl_Position = projectionMatrix * mvPosition; }
}`;
/* a hajótest minden anyaga megkapja a behúzást; az ajtóé nem, mert az ajtó az ablakon át kinyílik */
export function tuck(model, D) {
  RING = [D.S0 + PIVOT, D.S1 + PIVOT]; const seen = new Set(), code = TUCKED();
  model.nodes.hull.traverse(o => {
    if (!o.isMesh || seen.has(o.material) || o.material.userData.free) return; const m = o.material, was = m.onBeforeCompile, key = m.customProgramCacheKey(); seen.add(m);
    m.onBeforeCompile = s => {
      was.call(m, s); Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uLead, uAxis;').replace('#include <project_vertex>', '#include <project_vertex>' + code);
    };
    m.customProgramCacheKey = () => 'behuz' + key;
  });
  return seen;
}

/* -> {set(k), pose(yaw, hull), mat, group} ; k: 0 = nyitva … 1 = zárva */
export function jacket(model, D, C, mat) {
  const N = model.nodes, M = model.materials, steel = M.steel_lt.clone(), stud = M.chrome.clone(), P = x => x + PIVOT, span = [P(D.X0), P(D.X1)], S0 = P(D.S0), S1 = P(D.S1), win = D.WIN.map(w => [P(w[0]), P(w[1]), w[2]]);
  for (const m of [steel, stud]) { m.vertexColors = false; m.aoMap = null; }
  steel.color.multiplyScalar(.75);
  // a megvezető gyűrűn túl (a már kicsúszott hüvely mögötti szakasz) semmi nem látszik
  const cut = m => { const c = m.clone(), u = { value: new T.Vector4(1, 0, 0, 9e3) }; c.side = c.shadowSide = T.DoubleSide; c.userData = { free: true, cut: u }; if (m.userData.glow) c.userData.glow = m.userData.glow; clip(c, u); return c; };
  const all = [], face = [];
  const node = (parent, name) => { const o = new T.Object3D(); o.name = name; o.matrixAutoUpdate = false; parent.add(o); all.push(o); return o; };
  const mesh = (to, g, m) => { const o = new T.Mesh(g, m); o.matrixAutoUpdate = false; o.castShadow = o.receiveShadow = true; to.add(o); return o; };
  const ring = (K, x, R, w = .09, up = .045) => K.turn(steel, [x - w, 0, 0], [x + w, 0, 0], [[0, R - .09], [0, R + up], [2 * w, R + up], [2 * w, R - .09], [0, R - .09]], 56);

  // a három hüvely: saját anyagmásolat, mert mindegyiket máshol vágja a gyűrűje
  const Z = [[N.hull, span[0], S0, RADIUS[0], win[0], true], [N.hull, S0, JOINT[0], RADIUS[1], win[1], false], [N.front, S1, span[1], RADIUS[3], win[2], false]].map(([to, a, b, R, w, taper], i) => {
    const o = node(to, 'huvely' + i), skin = cut(mat); face.push(skin); mesh(o, tube(a, b, R, w, D.WIN_R, span, taper), skin);
    const K = new Kit(); frame(K, steel, stud, w, D.WIN_R, R, D.WIN_F); if (i === 0) ring(K, a + .09, 1.18 + .08); if (i === 2) ring(K, b - .09, R);
    const parts = K.done('keret'); for (const q of parts.children) { q.material = cut(q.material); } o.add(parts);
    return { o, m: [skin, ...parts.children.map(q => q.material)], a, b };
  });
  // a gallér lamellái: a hüvely élével érkeznek, és a kanyarral fokozatosan elfordulnak
  const n = LAMELLA[0], step = (JOINT[1] - JOINT[0]) / n, coat = mat.clone(); coat.side = coat.shadowSide = T.DoubleSide; coat.userData.free = true; if (mat.userData.glow) glow(coat, mat.userData.glow); face.push(coat);
  const lam = Array.from({ length: n }, (_, i) => {
    const o = node(N.hull, 'lamella' + i), h = step / 2 + LAMELLA[1] / 2, R = RADIUS[2] + (i % 2 ? .012 : -.012), at = JOINT[0] + (i + .5) * step; mesh(o, tube(-h, h, R, null, 0, [span[0] - at, span[1] - at], false), coat);
    const K = new Kit(); ring(K, h - .03, R, .03, .018); o.add(K.done('perem')); return o;
  });
  const K0 = new Kit(); ring(K0, S0, RADIUS[1] + .01, .12, .05); const r0 = node(N.hull, 'gyuru0'); r0.add(K0.done('gyuru'));
  const K1 = new Kit(); ring(K1, S1, RADIUS[3] + .01, .12, .05); const r1 = node(N.front, 'gyuru1'); r1.add(K1.done('gyuru'));

  const lead = new Float64Array(3), a = new T.Matrix4(), b = new T.Matrix4(); let k = -1, yaw = 0;
  function rings() { for (let i = 0; i < n; i++) { const end = lead[1] + PIVOT, x = Math.min(JOINT[0] + (i + .5) * step, end - .12); lam[i].visible = k > 0 && end > JOINT[0] + .02; lam[i].matrix.copy(a.makeRotationZ(yaw * (i + .5) / n)).multiply(b.makeTranslation(x, 0, 0)); lam[i].matrixWorldNeedsUpdate = true; } }
  function set(v) {
    if (v === k) return; k = v; C.lead(D, v, lead); const on = v > 0;
    const d = [lead[0] - D.X0, Math.min(0, lead[1] + PIVOT - JOINT[0]), lead[2] - D.X1];
    for (let i = 0; i < 3; i++) {
      const o = Z[i].o; o.visible = on && Math.abs(d[i]) < Z[i].b - Z[i].a - .01; o.matrix.makeTranslation(d[i], 0, 0); o.matrixWorldNeedsUpdate = true;
      for (const m of Z[i].m) m.userData.cut.value.set(i ? 1 : -1, d[i], i === 2 ? S1 : S0, 0);
    }
    const g = clamp(v * 10, 0, 1); for (const r of [r0, r1]) { r.visible = on; r.matrix.makeScale(1, .94 + .06 * g, .94 + .06 * g); r.matrixWorldNeedsUpdate = true; }
    U.uLead.value.set(lead[0] + PIVOT, lead[1] + PIVOT, lead[2] + PIVOT, on ? 1 : 0); rings();
  }
  set(0);
  return { set, face, steel, pose(y, h) { yaw = y; U.uAxis.value.set(1, 0, h, y); rings(); }, shadow(on) { for (const o of all) o.traverse(q => { if (q.isMesh) q.castShadow = on; }); } };
}

const CLIP = 'if (uCut.x * (vAx + uCut.y - uCut.z) < 0.) discard;';
function clip(m, u) {
  const g = m.userData.glow;
  m.onBeforeCompile = s => {
    s.uniforms.uCut = u; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vAx;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAx = position.x;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAx; uniform vec4 uCut;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + CLIP); if (g) shine(s, g);
  };
  m.customProgramCacheKey = () => 'huvely' + !!g;
}
/* matt, poros fém (a csillanás tompább), és a szint saját fénye: az anyagkép élénk, telített erei világítanak */
function shine(s, u) {
  s.uniforms.uGlow = u;
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGlow;')
    .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = max(vec3(0.), mix(vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), diffuseColor.rgb, 1.12));')
    .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.directSpecular *= .22; reflectedLight.indirectSpecular *= .55;')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ vec3 g = diffuseColor.rgb; float t = max(g.r, max(g.g, g.b)), w = t - min(g.r, min(g.g, g.b)); totalEmissiveRadiance += g * smoothstep(.16, .36, w) * uGlow; }');
}
function glow(m, u) { m.onBeforeCompile = s => shine(s, u); m.customProgramCacheKey = () => 'lamella'; }
