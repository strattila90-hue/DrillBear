/* A páncélhüvely (v8.55): három álló tokból íves tetőszeletek csúsznak ki egymásból, két vezetősínen; a gép oldala nyitva marad, a csukló gallérja mindig a helyén van.
   A hosszméretek, a szeletek és a mozgás rendje a játék adataiból jönnek (data/machskin.js JKT, core/gfx/jacket.js JKTC).
   A páncél nem lóghat túl a fúrófejen, ezért a gép bordáit az árnyaló a páncél alá süllyeszti; ami ennél magasabb, azt akkor húzza be, amikor a szelet ráér. */
import * as T from '../vendor/three.medve.js';
import { PINS, STEER } from './pose.js';

export const PIVOT = 5.15;                                                   // a játék gép-métere + ennyi = a modell x-e (a csukló itt a 0)
const R0 = 2.10, STEP = .018, SHEET = .012;                                  // a legbelső szelet sugara; szeletenként ennyivel kintebb (lemez + hézag); a lemez vastagsága
const TOK = 2.18, COLLAR = 2.17, SKIN = 2.085, RIB = 2.33;                   // a tokok és a gallér sugara; a gép bordái ekkora sugáron belül maradnak; ami e fölött van, csak a szelet alatt húzódik be
const EDGE = 2.0;                                                            // e sugár alatt a géptest változatlan; fölötte puhán tömörödik, de a SKIN-t sosem éri el
const LAMELLA = .17, SEG = 40;                                               // a gallér lamelláinak átfedése (m); osztás a teljes körön

/* íves lemez az a…b szakaszon, r belső sugárral és d vastagsággal, a w0…w1 szögek közt (0 a bal oldal, π/2 a tető); u, v: hely a kiterített anyagképen (span: a teljes hossz) */
export function shell(a, b, r, d, w0, w1, span) {
  const p = [], n = [], u = [], I = [], N = Math.max(4, Math.ceil((w1 - w0) / (Math.PI * 2) * SEG * 1.5)), full = w1 - w0 > 6.28;
  const strip = (P, Q, flip) => {                                             // P, Q: a szögből pont és normális
    const k = p.length / 3;
    for (let i = 0; i <= N; i++) { const w = w0 + (w1 - w0) * i / N, c = Math.cos(w), s = Math.sin(w); for (const [x, q, nx, nr] of [P, Q]) { p.push(x, c * q, s * q); n.push(nx, c * nr, s * nr); u.push((x - span[0]) / (span[1] - span[0]), .5 + Math.asin(Math.max(-1, Math.min(1, s))) / Math.PI); } }
    for (let i = 0; i < N; i++) { const e = k + i * 2; if (flip) I.push(e, e + 2, e + 1, e + 1, e + 2, e + 3); else I.push(e, e + 1, e + 2, e + 1, e + 3, e + 2); }
  };
  strip([a, r + d, 0, 1], [b, r + d, 0, 1], false); strip([a, r, 0, -1], [b, r, 0, -1], true);
  strip([b, r + d, 1, 0], [b, r, 1, 0], false); strip([a, r + d, -1, 0], [a, r, -1, 0], true);
  if (!full) for (const [w, t] of [[w0, -1], [w1, 1]]) {
    const k = p.length / 3, c = Math.cos(w), s = Math.sin(w);
    for (const [x, q] of [[a, r], [b, r], [a, r + d], [b, r + d]]) { p.push(x, c * q, s * q); n.push(0, -s * t, c * t); u.push((x - span[0]) / (span[1] - span[0]), .5 + Math.asin(s) / Math.PI); }
    if (t > 0) I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); else I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
  }
  for (let i = 0; i < I.length; i += 3) {                                    // minden háromszög a saját normálisa felé nézzen
    const [A, B, C] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3], e = [0, 1, 2].map(k => p[B + k] - p[A + k]), f = [0, 1, 2].map(k => p[C + k] - p[A + k]);
    if ((e[1] * f[2] - e[2] * f[1]) * n[A] + (e[2] * f[0] - e[0] * f[2]) * n[A + 1] + (e[0] * f[1] - e[1] * f[0]) * n[A + 2] < 0) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]];
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n), 3));
  g.setAttribute('uv', new T.BufferAttribute(new Float32Array(u), 2)); g.setIndex(new T.BufferAttribute(new Uint16Array(I), 1)); return g;
}

/* az árnyaló közös adatai: a hüvelyek élei (far, közép, orr) és a behúzás állása (0 kikapcsolva, 1 nyitva … 2 minden behúzva); a csukló szöge és a hajótest magassága */
const U = { uLead: { value: new T.Vector4(0, 0, 0, 0) }, uAxis: { value: new T.Vector4(1, 0, 0, 0) } };
const f3 = v => v.toFixed(3);
const LOW = 2.6;                                                         // a gép alatt ennél távolabb a kiengedett futómű van: azt nem húzza be
/* a süllyesztett sugár: folytonos és sorrendtartó, ezért két egymás fölötti lap sosem kerül egy síkba; on: 1 = minden behúzva, 0 = a RIB-nél magasabb tárgyak a helyükön */
const PRESS = `float press(float r, float on) { float t = max(0., r - ${f3(EDGE)}), p = min(r, ${f3(EDGE)}) + t * ${f3(SKIN - EDGE)} / (t + ${f3(SKIN - EDGE)}); return mix(p, r, (1. - on) * smoothstep(${f3(RIB)}, ${f3(RIB + .3)}, r)); }`;
/* a kormányhengerek bakjai (1) a hengerekkel együtt mozdulnak: nyitott páncélnál a helyükön állnak, különben a csap mellől elcsúsznának (pose.js PINS) */
const pin = (i, q) => f3(Math.atan2(PINS[i][q + 2], PINS[i][q + 1]));
const SEAT = `float seat(float x, float y, float z) { float p = x > 0. ? ${f3(PINS[0][3])} : ${f3((PINS[0][0] + PINS[1][0]) / 2)}, q = x > 0. ? (z < 0. ? ${pin(1, 3)} : ${pin(0, 3)}) : (z < 0. ? ${pin(1, 0)} : ${pin(0, 0)}), u = max(abs(x - p) / .42, abs(atan(z, abs(y)) - q) / .2); return 1. - smoothstep(1., 1.35, u); }`;
const TUCKED = D => { const P = x => f3(x + PIVOT), J = D.COL, S = D.SL; return `
if (uLead.w > .5) {
  vec4 jw = modelMatrix * vec4(transformed, 1.); vec3 q = vec3(jw.x, -jw.z, jw.y - uAxis.z);
  float a = uAxis.w * clamp((q.x - (${P(J[0])})) / ${f3(J[1] - J[0])}, 0., 1.), c = cos(a), s = sin(a), w = uLead.w - 1.;
  vec3 l = vec3(c * q.x + s * q.y, c * q.y - s * q.x, q.z); float r = length(l.yz);
  if (r > ${f3(EDGE)} && l.x > ${P(D.X0)} && l.x < ${P(D.X1)} && (l.z > 0. || r < ${f3(LOW)})) {
    bool lid = l.x < uLead.x || (l.x > uLead.y && l.x < ${P(S[1].FIX)}) || (l.x > ${P(J[0])} && l.x < ${P(J[1])}) || (l.x > ${P(S[2].FIX)} && l.x < uLead.z);
    bool tok = l.x > ${P(S[1].FIX)} && l.x < ${P(S[2].FIX)};
    float k = lid ? 0. : seat(l.x, l.y, l.z), on = lid ? 1. : l.z < 0. || tok ? w : w * k;   // k: bak; zárás elején egészben húzódik be
    l.yz *= mix(press(r, on), r, (1. - w) * k) / r;
    q = vec3(c * l.x - s * l.y, s * l.x + c * l.y, l.z); mvPosition = viewMatrix * vec4(q.x, q.z + uAxis.z, -q.y, 1.); gl_Position = projectionMatrix * mvPosition;
  }
}`; };
/* A kormányhengerek a pontonkénti behúzástól laposak lennének: saját anyagot kapnak, és egyben mozdulnak a páncél alá (pose.js steer).
   A rúd belső hüvelye rövidebb, hogy a gallér mögött ne bukkanjon elő. */
function round(model) {
  const own = new Map();
  for (let i = 0; i < 4; i++) for (const n of ['cb' + i, 'cr' + i]) model.nodes[n].traverse(o => {
    if (!o.isMesh) return; const m = o.material;
    if (!own.has(m)) { const c = m.clone(); c.userData.free = true; own.set(m, c); } o.material = own.get(m);
    if (n[1] === 'r' && m.name === 'steel_lt') { o.geometry.computeBoundingBox(); const x = o.geometry.boundingBox.max.x * o.scale.x + o.position.x; o.position.x = x + (o.position.x - x) * .2; o.scale.x *= .2; o.updateMatrix(); }
  });
}
/* a hajótest minden anyaga megkapja a behúzást; az ajtóé nem, mert az ajtó az oldalán kinyílik. A jacket() előtt hívandó: a páncél a saját anyagát nem húzza be */
export function tuck(model, D) {
  round(model);
  const seen = new Set(), code = TUCKED(D), dark = new T.MeshBasicMaterial();  // dark: az árnyékképhez, hogy a behúzott borda ne vessen árnyékot a páncélra
  const add = m => {
    const was = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.onBeforeCompile = s => {
      was.call(m, s); Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uLead, uAxis;\n' + PRESS + '\n' + SEAT).replace('#include <project_vertex>', '#include <project_vertex>' + code);
    };
    m.customProgramCacheKey = () => 'behuz' + key;
  };
  add(dark);
  model.nodes.hull.traverse(o => { if (!o.isMesh || o.material.userData.free) return; o.customDepthMaterial = dark; if (!seen.has(o.material)) { seen.add(o.material); add(o.material); } });
  return seen;
}

/* a gallér i. lamellája: a lemez belső sugara, a szegély belső sugara és vastagsága; a páros lamellák a páratlanok alatt futnak, a szegélyük is */
const lamella = i => { const o = i % 2, r = COLLAR + (o ? .012 : -.012); return { r, b: r + .006, d: o ? .023 : .014 }; };
/* a két vezetősín szögtartománya: a belső élük kicsit a szeletek széle alá ér */
const rails = (a, w) => [[a - w, a + .012], [Math.PI - a - .012, Math.PI - a + w]];
/* a fargyűrű támaszai a géptest végén: hat sugárirányú acéllap [szög (rad), külső sugár]; a tetőn a betolt szeletek alatt végződnek, oldalt és alul a gyűrűt tartják */
const struts = a0 => [66, 114, 18, 162, -66, -114].map(g => { const a = g * Math.PI / 180; return [a, a > a0 && a < Math.PI - a0 ? SKIN : TOK]; });

/* -> {set(k), pose(yaw, hull), face, steel} ; k: 0 = nyitva … 1 = zárva */
export function jacket(model, D, C, mat) {
  const N = model.nodes, P = x => x + PIVOT, span = [P(D.X0), P(D.X1)], steel = model.materials.steel_lt.clone(), coat = mat.clone(), a0 = D.ANG * Math.PI / 180, ROOF = [a0, Math.PI - a0], BAND = [-a0, Math.PI + a0], RING = [0, Math.PI * 2];
  steel.name = 'sin'; steel.vertexColors = false; steel.aoMap = null; steel.onBeforeCompile = () => {}; steel.customProgramCacheKey = () => 'sin'; steel.color.multiplyScalar(.55);
  coat.name = 'pancel'; if (mat.userData.glow) { coat.userData.glow = mat.userData.glow; glow(coat, mat.userData.glow); }
  for (const m of [steel, coat]) m.shadowSide = T.DoubleSide;
  const node = (parent, name) => { const o = new T.Object3D(); o.name = name; o.matrixAutoUpdate = false; parent.add(o); return o; };
  const put = (to, m, a, b, r, d, w, at = 0) => { const o = new T.Mesh(shell(a, b, r, d, w[0], w[1], [span[0] - at, span[1] - at]), m); o.matrixAutoUpdate = false; o.castShadow = o.receiveShadow = true; to.add(o); return o; };

  // ami mindig a helyén áll: a három tok, az orrgyűrű, a két vezetősín
  const back = node(N.hull, 'tokF'), nose = node(N.front, 'tokO'), [F, K, O] = D.TOK;
  put(back, coat, P(F[0]), P(F[1]), TOK, SHEET, RING); for (const x of F) put(back, steel, P(x) - .05, P(x) + .05, TOK - .03, .065, RING);
  for (const [a, q] of struts(a0)) { const x = P(F[1]); put(back, steel, x - .17, x, 1.3, q - 1.3, [a - .018, a + .018]); put(back, steel, x - .21, x + .04, q - .035, .035, [a - .05, a + .05]); }
  put(back, coat, P(K[0]), P(K[1]), TOK, SHEET, ROOF); put(back, steel, P(K[0]) - .04, P(K[0]) + .05, TOK - .02, .05, ROOF);
  put(nose, coat, P(O[0]), P(O[1]), TOK, SHEET, ROOF); put(nose, steel, P(O[1]) - .05, P(O[1]) + .04, TOK - .02, .05, ROOF);
  put(nose, steel, P(D.NOSE[0]), P(D.NOSE[1]), TOK - .05, .05, BAND);
  for (const e of rails(a0, D.RAIL / 2.1)) { put(back, steel, P(F[1]), P(K[1]), R0 - .01, .05, e); put(nose, steel, P(O[0]), P(D.NOSE[0]), R0 - .01, .05, e); }

  // a gallér lamellái a kanyarral fokozatosan elfordulnak
  const n = D.LAM[3], J = [P(D.COL[0]), P(D.COL[1])], step = (J[1] - J[0]) / n;
  const lam = Array.from({ length: n }, (_, i) => { const o = node(N.hull, 'lamella' + i), h = step / 2 + LAMELLA / 2, at = J[0] + (i + .5) * step, q = lamella(i); put(o, coat, -h, h, q.r, SHEET, RING, at); put(o, steel, h - .06, h, q.b, q.d, RING); return o; });

  // a szeletek: a tok melletti a legkülső; a far első szelete viszi a zárógyűrűt
  const cut = D.SL.map((s, i) => Array.from({ length: s.N }, (_, j) => {
    const o = node(i === 2 ? N.front : N.hull, 'szelet' + i + j), r = R0 + STEP * (s.N - 1 - j), e = P(s.FIX + s.DIR * (j + 1) * s.STEP), b = e - s.DIR * s.LEN;
    put(o, coat, Math.min(e, b), Math.max(e, b), r, SHEET, ROOF); const x = e - s.DIR * .025; put(o, steel, x - .025, x + .025, r + .004, .016, ROOF);
    if (i === 0 && j === s.N - 1) { put(o, coat, e + D.LOCK[0], e, r + .014, SHEET, BAND); put(o, steel, e - D.LOCK[1], e + D.LOCK[1], r + .02, .045, BAND); }
    return o;
  }));

  const lead = new Float64Array(3), a = new T.Matrix4(), b = new T.Matrix4(); let k = -1;
  function set(v) {
    if (v === k) return; k = v; C.lead(D, v, lead);
    cut.forEach((q, i) => q.forEach((o, j) => { o.matrix.makeTranslation(C.shift(D, i, j, v), 0, 0); o.matrixWorldNeedsUpdate = true; }));
    const w = Math.min(1, v / STEER.BY); U.uLead.value.set(P(lead[0]), P(lead[1]), P(lead[2]), 1 + w * w * (3 - 2 * w));
  }
  set(0);
  return { set, face: [coat], steel, pose(y, h) { U.uAxis.value.set(1, 0, h, y); for (let i = 0; i < n; i++) { lam[i].matrix.copy(a.makeRotationZ(y * (i + .5) / n)).multiply(b.makeTranslation(J[0] + (i + .5) * step, 0, 0)); lam[i].matrixWorldNeedsUpdate = true; } } };
}

/* matt, poros fém (a csillanás tompább), és a szint saját fénye: az anyagkép élénk, telített erei világítanak */
function shine(s, u) {
  s.uniforms.uGlow = u;
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGlow;')
    .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = max(vec3(0.), mix(vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), diffuseColor.rgb, 1.12));')
    .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.directSpecular *= .22; reflectedLight.indirectSpecular *= .55;')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ vec3 g = diffuseColor.rgb; float t = max(g.r, max(g.g, g.b)), w = t - min(g.r, min(g.g, g.b)); totalEmissiveRadiance += g * smoothstep(.16, .36, w) * uGlow; }');
}
function glow(m, u) { m.onBeforeCompile = s => shine(s, u); m.customProgramCacheKey = () => 'pancel'; }
