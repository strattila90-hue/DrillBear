/* A gép belseje: raktár, üzemanyagtartály, gőzturbina, generátor, hajtótengely, szállítócsigák, és a kőzet útja (számítása: flow.js).
   A részek csak akkor látszanak, ha a páncél vagy az ajtó nyitva van, illetve a röntgenképen. A kőzetdarabok két rajzhívással, előre lefoglalt
   tömbökből mennek: az egyik a halom (a feltöltődés sorrendjében, ezért csak a darabszáma változik), a másik az úton lévő szemcsék. */
import * as T from '../vendor/three.medve.js';
import { Kit, clamp, smooth } from './kit.js';
import * as F from './flow.js';

const SHAFT = -.75, HEAD_X = 3.42, PIN = [.30, 12], WHEEL = [.45, 18];        // a tengely magassága; a hajtó és a nagy fogaskerék sugara, fogszáma
const SCREWS = [['front', [2.15, 1.52, -.36], [.16, .10, .80], .19, .5], ['front', [2.15, -1.52, -.36], [.16, -.10, .80], .19, -.5], ['hull', [.02, 0, .44], [-.82, 0, 1.76], .24, .45]];
const ROCKS = [0x7a5233, 0xa8713c, 0x59606b, 0xc0884c, 0x8a3f2a, 0x74786a], ORES = [[1.9, .95, .10], [.12, 1.75, 1.35]], LAYERS = 7;
const TANK = { x: -8.0, r: .5, z: .42, l: .84 }, HOME_S = 3.2;                 // a kirakodás és a tankolás ideje a forduló végén (s)

/* mire lehet koppintani: [név, x, y, z határok, az elsőn van-e]; az |y| szerint tükrös */
const PICK = [
  ['bit', 3.55, 5.9, 0, 2.2, -2.2, 2.2, 1], ['grind', 1.4, 2.95, 1.35, 1.95, -.6, .75, 1], ['lift', .1, 1.4, 0, 1.1, -.15, 1, 1], ['lift', -.98, .1, 0, .36, .3, 1.9, 0], ['lift', -2.6, -.9, 0, .85, 1.62, 1.95, 0],
  ['hold', F.HOLD.x0 - .05, F.HOLD.x1 + .05, 0, 1.18, -.42, 1.62, 0], ['tank', -8.1, -7.1, 0, .6, -.2, 1.05, 0], ['drive', -7.42, -6.4, 0, .5, -1.25, -.28, 0], ['gen', -8.45, -7.5, 0, .5, -1.25, -.28, 0],
  ['shaft', -6.4, 3.5, 0, .16, -.93, -.57, 0], ['boiler', -7.05, -4.48, 0, .66, .25, 1.55, 0], ['screw', -8, -.5, 1.42, 1.9, -1.05, -.55, 0], ['tail', -8.75, -8, 1.3, 2, -1.4, -.4, 0], ['gear', -6.4, -1.4, .15, 1.36, -1.8, -.95, 0], ['gear', .4, 3.4, .15, 1.36, -1.8, -.95, 1], ['gas', -7.05, -4.7, .94, 1.8, .02, .9, 0],
];

const col = (hex, k = 1) => { const c = new T.Color(hex); return [c.r * k, c.g * k, c.b * k]; };
const ROCK = ROCKS.map(c => col(c));
const noise = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;

/* egy kőzetdarab: szabálytalan nyolclap, lapos lapokkal */
function lump() {
  const V = [[1, .1, 0], [-.9, 0, .2], [.1, .85, -.1], [0, -1.05, .1], [-.1, .1, .8], [.15, 0, -.9]], I = [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]], p = [], n = [];
  for (const f of I) { const [a, b, c] = f.map(i => V[i]), u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), q = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...q); p.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) n.push(q[0] / l, q[1] / l, q[2] / l); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n), 3)); return g;
}
/* sok példány egy rajzhívással (a kicsinyített three.js-ben nincs kész osztálya) */
function many(geo, mat, n) {
  const m = new T.Mesh(geo, mat), at = (len, size) => Object.assign(new T.BufferAttribute(new Float32Array(len * size), size), { isInstancedBufferAttribute: true, meshPerAttribute: 1 });
  return Object.assign(m, { isInstancedMesh: true, instanceMatrix: at(n, 16), instanceColor: at(n, 3), morphTexture: null, count: 0, frustumCulled: false, matrixAutoUpdate: false });
}
/* véletlen állás és méret -> 9 szám */
function pose(R, s) {
  const a = R() * 6.28, b = Math.acos(2 * R() - 1), c = R() * 6.28, [x, y, z] = [s * (.8 + R() * .5), s * (.7 + R() * .5), s * (.7 + R() * .5)], ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
  return [(ca * cc - sa * cb * sc) * x, (sa * cc + ca * cb * sc) * x, sb * sc * x, (-ca * sc - sa * cb * cc) * y, (-sa * sc + ca * cb * cc) * y, sb * cc * y, sa * sb * z, -ca * sb * z, cb * z];
}
const shade = (R, layer, ore, out, o) => { const c = ore ? ORES[layer % 2] : ROCK[layer % ROCK.length], k = ore ? 1 : .34 + R() * .26; out[o] = c[0] * k; out[o + 1] = c[1] * k; out[o + 2] = c[2] * k; };

export function inside(model, opt = {}) {
  const N = model.nodes, MAT = model.materials, hull = N.hull, front = N.front, K = new Kit(), R = noise(11);
  const own = (name, o = {}) => { const m = MAT[name].clone(); m.vertexColors = false; m.aoMap = null; m.name = 'belso-' + name; m.side = T.DoubleSide; for (const k in o) if (k === 'tint') m.color.set(o[k]); else m[k] = o[k]; return m; };
  const steel = own('steel', { tint: 0x6d6a64 }), light = own('steel_lt'), brass = own('brass'), copper = own('copper'), dark = own('copper_dk'), chrome = own('chrome'), iron = own('iron', { tint: 0x55524c }), enamel = own('steel', { tint: 0x2f6a63, metalness: .35 }), belt = own('iron', { tint: 0x2a2724, metalness: .1 });
  const glass = new T.MeshStandardMaterial({ color: 0xa9c0cc, roughness: .12, metalness: 0, transparent: true, opacity: .08, depthWrite: false, side: T.DoubleSide });
  const lit = (c, k) => { const m = new T.MeshStandardMaterial({ color: 0x120a04, roughness: .5 }); m.emissive.set(c); m.emissiveIntensity = k; return m; };
  const amber = lit(0xff7d12, .8), ember = lit(0xff5a14, .3), lamp = lit(0xffb060, 1.1), black = new T.MeshStandardMaterial({ color: 0x0b0a09, roughness: .6 });
  const L = [], add = (to, o, show = true) => { to.add(o); if (show) L.push(o); return o; }, H = F.HOLD, set = (o, m) => { o.matrix.copy(m); o.matrixWorldNeedsUpdate = true; };
  const m1 = new T.Matrix4(), m2 = new T.Matrix4(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3();

  /* ---- raktár: kivehető tartály üvegfallal, középen az árboc aknája ---- */
  const e = .035, edge = (a, b) => K.beam(brass, a, b, .08, .08);
  K.box(steel, H.x0, H.x1, -H.y, H.y, H.z0 - .06, H.z0); for (const x of [H.x0, H.x1]) K.box(steel, x - .015, x + .015, -H.y, H.y, H.z0, H.z1);
  for (const y of [-H.y, H.y]) { for (const z of [H.z0, H.z1]) edge([H.x0, y, z], [H.x1, y, z]); for (const x of [H.x0, H.x1]) edge([x, y, H.z0 - .04], [x, y, H.z1 + .04]); for (const x of [-3.13, -2.07]) K.beam(brass, [x, y, H.z0], [x, y, H.z1], .045, .03); }
  for (const x of [H.x0, H.x1]) { edge([x, -H.y, H.z1], [x, H.y, H.z1]); for (const y of [-.8, .8]) K.turn(chrome, [x, y - .03, H.z1 + .13], [x, y + .03, H.z1 + .13], [[0, .05], [0, .10], [.06, .10], [.06, .05], [0, .05]], 16); }
  const [w0, w1, wy] = H.mast; K.quad(steel, [w0, wy, H.z0], [w1, wy, H.z0], [w1, wy, H.z1], [w0, wy, H.z1]).quad(steel, [w0, -wy, H.z0], [w1, -wy, H.z0], [w1, -wy, H.z1], [w0, -wy, H.z1]).quad(steel, [w0, -wy, H.z0], [w0, wy, H.z0], [w0, wy, H.z1], [w0, -wy, H.z1]).quad(steel, [w1, -wy, H.z0], [w1, wy, H.z0], [w1, wy, H.z1], [w1, -wy, H.z1]);
  // szintjelző a tartály két oldalán, rovátkákkal
  for (const s of [-1, 1]) { const y = s * (H.y + .06); K.box(black, -4.12, -3.98, y - .02, y + .02, H.z0 + .1, H.z1 - .1); for (let i = 0; i <= 10; i++) K.box(brass, i % 5 ? -3.97 : -4.0, -3.92, y - .025, y + .025, H.z0 + .11 + i * .172, H.z0 + .13 + i * .172); }

  /* ---- üzemanyagtartály a farokban, a kazán mögött ---- */
  { const { x, r, z, l } = TANK; K.turn(enamel, [x, 0, z], [x + l, 0, z], [[0, 0], [0, r * .5], [.05, r * .8], [.15, r], [l - .15, r], [l - .05, r * .8], [l, r * .5], [l, 0]], 36);
    for (const d of [.17, l - .23]) K.turn(brass, [x + d, 0, z], [x + d + .06, 0, z], [[0, r], [0, r + .02], [.06, r + .02], [.06, r]], 36);
    for (const d of [.12, l - .18]) K.box(steel, x + d, x + d + .06, -.34, .34, -.28, .04); K.box(steel, -8.08, -7.08, -1.1, 1.1, -.30, -.27);
    K.cyl(brass, [x + l / 2, 0, z + r - .02], [x + l / 2, 0, z + r + .12], .10); for (const s of [-1, 1]) K.box(black, x + l / 2 - .10, x + l / 2 + .10, s * r - .03, s * r + .03, z - .33, z + .33).box(brass, x + l / 2 - .13, x + l / 2 - .10, s * r - .04, s * r + .045, z - .36, z + .36).box(brass, x + l / 2 + .10, x + l / 2 + .13, s * r - .04, s * r + .045, z - .36, z + .36);
    K.cyl(copper, [x + l - .02, .16, z - .2], [-7.02, .16, z - .2], .035, 12); }

  /* ---- gőzturbina és generátor egy tengelyen, a tartály alatt ---- */
  K.turn(copper, [-7.36, 0, SHAFT], [-6.42, 0, SHAFT], [[0, .10], [0, .26], [.08, .30], [.16, .30], [.16, .36], [.22, .36], [.22, .33], [.34, .35], [.34, .41], [.40, .41], [.40, .38], [.54, .40], [.54, .46], [.60, .46], [.60, .43], [.82, .45], [.82, .48], [.94, .48], [.94, .10]], 36);
  for (const [a, r] of [[.27, .345], [.46, .395], [.70, .445]]) K.turn(ember, [-7.36 + a, 0, SHAFT], [-7.32 + a, 0, SHAFT], [[0, r], [0, r + .012], [.04, r + .012], [.04, r]], 36);
  K.turn(iron, [-8.42, 0, SHAFT], [-7.56, 0, SHAFT], [[0, 0], [0, .30], [.06, .38], [.30, .38], [.30, .33], [.52, .33], [.52, .38], [.80, .38], [.86, .30], [.86, .08]], 36); K.turn(copper, [-8.1, 0, SHAFT], [-7.92, 0, SHAFT], [[0, .33], [0, .365], [.18, .365], [.18, .33]], 36);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; K.beam(brass, [-8.13, Math.cos(a) * .37, SHAFT + Math.sin(a) * .37], [-7.89, Math.cos(a) * .37, SHAFT + Math.sin(a) * .37], .05, .02); }
  for (const x of [-8.25, -7.7, -7.2, -6.6]) K.box(steel, x - .04, x + .04, -.3, .3, -1.35, -1.08); K.box(steel, -8.44, -6.42, -.42, .42, -1.40, -1.35);
  // gőzcső a kazántól a turbináig
  K.cyl(copper, [-7.14, -.22, .95], [-7.14, -.22, -.42], .065, 16).cyl(copper, [-7.14, -.22, .92], [-6.95, -.22, .92], .065, 16); for (const z of [.55, -.1]) K.turn(brass, [-7.14, -.22, z], [-7.14, -.22, z + .06], [[0, .06], [0, .095], [.06, .095], [.06, .06]], 16);

  /* ---- felvonó, elosztó és a két szalag a raktár fölött ---- */
  K.turn(brass, [.02, 0, .40], [.02, 0, .84], [[0, .15], [.16, .20], [.44, .40]], 24); for (const s of [-1, 1]) {
    K.box(belt, -2.52, -1.12, s * .62 - .15, s * .62 + .15, 1.66, 1.685); for (const x of [-2.52, -1.82, -1.12]) K.cyl(brass, [x, s * .62 - .18, 1.64], [x, s * .62 + .18, 1.64], .035, 14);
    for (const y of [-.18, .18]) K.box(steel, -2.56, -1.08, s * .62 + y - .012, s * .62 + y + .012, 1.62, 1.74); K.quad(light, [-.78, s * .02, 1.70], [-.78, s * .26, 1.70], [-1.14, s * .78, 1.69], [-1.14, s * .44, 1.69]);
  }
  add(hull, K.done('belso-hatso'));
  const pane = new Kit(); for (const y of [-H.y, H.y]) pane.quad(glass, [H.x0, y, H.z0], [H.x1, y, H.z0], [H.x1, y, H.z1], [H.x0, y, H.z1]); const panes = add(hull, pane.done('belso-uveg'));

  /* ---- csigák: a levél a helyi X tengelyen forog, köré üvegcső ---- */
  const screws = SCREWS.map(([to, p, q, r, h]) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); K.cyl(iron, [0, 0, 0], [l, 0, 0], .035, 10).helix(dark, [0, 0, 0], [l, 0, 0], .03, r, h); const o = add(to === 'hull' ? hull : front, K.done('belso-csiga'));
    X.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize(); Y.set(-X.y, X.x, 0).normalize(); Z.crossVectors(X, Y); const base = new T.Matrix4().makeBasis(X, Y, Z).setPosition(...p);
    const tube = new Kit(); tube.turn(glass, p, q, [[0, r + .04], [l, r + .04]], 24); for (const d of [.0, l / 2, l - .07]) tube.turn(brass, p, q, [[d, r + .03], [d, r + .065], [d + .07, r + .065], [d + .07, r + .03]], 24); const g = add(to === 'hull' ? hull : front, tube.done('belso-cso'));
    for (const c of g.children) if (c.material === glass) { c.renderOrder = 3; c.castShadow = false; } return { o, base, h, l };
  });

  /* ---- hajtótengely: a két futóműakna közti gerincben, a csuklónál kardánnal; elöl fogaskerékpár forgatja a fejet ---- */
  const flange = x => K.turn(light, [x - .03, 0, 0], [x + .03, 0, 0], [[0, .06], [0, .115], [.06, .115], [.06, .06]], 16);
  K.cyl(chrome, [-7.6, 0, 0], [-.12, 0, 0], .06, 16); for (const x of [-6.2, -4.7, -3.2, -1.7]) flange(x); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; K.beam(brass, [-7.46, Math.cos(a) * .05, Math.sin(a) * .05], [-7.46, Math.cos(a) * .27, Math.sin(a) * .27], .05, .035); } K.turn(brass, [-7.50, 0, 0], [-7.42, 0, 0], [[0, .24], [0, .30], [.08, .30], [.08, .24], [0, .24]], 28);
  for (const q of [-1, 1]) K.box(light, -.14, .05, q * .085 - .02, q * .085 + .02, -.04, .04); const rear = add(hull, K.done('belso-tengely'));
  K.cyl(chrome, [.12, 0, 0], [HEAD_X, 0, 0], .06, 16); flange(1.5); for (const q of [-1, 1]) K.box(light, -.05, .14, -.04, .04, q * .085 - .02, q * .085 + .02); K.gear(brass, HEAD_X, HEAD_X + .09, PIN[0], PIN[1], .09, .06); const fore = add(front, K.done('belso-tengely'));
  K.gear(light, HEAD_X, HEAD_X + .09, WHEEL[0], WHEEL[1], .09, .13); K.cyl(chrome, [HEAD_X - .15, 0, 0], [HEAD_X + .5, 0, 0], .14, 20); const wheel = add(front, K.done('belso-kerek'));

  /* ---- előtér az ajtó mögött: rács, hátfal, létra, lámpa ---- */
  const lobby = [-1, 1].map(s => {
    const y = v => s * v, b = (m, x0, x1, y0, y1, z0, z1) => K.box(m, x0, x1, Math.min(y(y0), y(y1)), Math.max(y(y0), y(y1)), z0, z1);
    b(steel, -4.05, -2.68, 1.18, 1.21, -.34, 1.26); b(steel, -4.08, -4.05, 1.18, 1.70, -.34, 1.26); b(steel, -2.68, -2.65, 1.18, 1.70, -.34, 1.26); b(steel, -4.05, -2.68, 1.18, 1.70, 1.26, 1.29); b(light, -4.05, -2.68, 1.18, 1.70, -.37, -.34); for (let i = 0; i < 9; i++) b(iron, -4.02 + i * .15, -3.98 + i * .15, 1.22, 1.68, -.34, -.32);
    for (const x of [-3.75, -3.35]) b(brass, x - .02, x + .02, 1.25, 1.29, -.32, 1.24); for (let i = 0; i < 6; i++) b(brass, -3.75, -3.35, 1.25, 1.285, -.12 + i * .24, -.085 + i * .24); b(brass, -3.12, -2.84, 1.21, 1.24, .74, 1.02); b(lamp, -3.09, -2.87, 1.235, 1.26, .77, .99); b(copper, -3.2, -2.76, 1.21, 1.26, .30, .34); b(copper, -3.2, -2.76, 1.21, 1.26, .18, .22);
    const o = K.done('belso-eloter'); hull.add(o); o.visible = false; return o;
  });

  /* ---- szintek, tonnatábla ---- */
  const bar = (mat, x, y, z, w, h) => { const o = new T.Mesh(new Kit().box(mat, -w / 2, w / 2, -.012, .012, 0, h).done('').children[0].geometry, mat); o.name = 'belso-szint'; o.matrixAutoUpdate = false; o.userData.at = [x, y, z]; return add(hull, o); };
  const fill = [-1, 1].map(s => bar(amber, -4.05, s * (H.y + .082), H.z0 + .12, .09, H.z1 - H.z0 - .24)), fuel = [-1, 1].map(s => bar(amber, TANK.x + TANK.l / 2, s * (TANK.r + .035), TANK.z - .31, .15, .62));
  const cv = document.createElement('canvas'); cv.width = 192; cv.height = 80; const g2 = cv.getContext('2d'), tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
  const plate = new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, roughness: .6 }); plate.emissive.setRGB(.55, .55, .55);
  for (const s of [-1, 1]) { const o = new T.Mesh(new T.PlaneGeometry(.60, .25), plate); o.name = 'belso-tabla'; o.position.set(-3.60, s * (H.y + .06), H.z1 - .20); o.rotation.set(s < 0 ? Math.PI / 2 : -Math.PI / 2, 0, s < 0 ? 0 : Math.PI); o.updateMatrix(); add(hull, o); }
  let shown = '';
  const label = v => { const s = Math.floor(v + .02) + ' t'; if (s === shown) return; shown = s; g2.fillStyle = '#120d08'; g2.fillRect(0, 0, 192, 80); g2.strokeStyle = '#a8793a'; g2.lineWidth = 6; g2.strokeRect(3, 3, 186, 74); g2.fillStyle = '#ffc46a'; g2.font = "700 52px 'IBM Plex Sans',sans-serif"; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(s, 96, 43); tex.needsUpdate = true; };

  /* ---- kőzet: a halom és az úton lévő darabok ---- */
  const rock = new T.MeshStandardMaterial({ roughness: .92, metalness: 0 }); rock.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += max(vColor.rgb - vec3(1.), vec3(0.)) * .55;'); };
  const geo = lump(), few = !!opt.light, P = F.pile(few ? .20 : .15), d = Math.cbrt(P.vol), heap = many(geo, rock, P.n), layer = v => Math.max(0, Math.floor(v / F.CAP * LAYERS));
  for (let i = 0; i < P.n; i++) { const q = pose(R, d * .74), M = heap.instanceMatrix.array, o = i * 16; for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) M[o + c * 4 + r] = q[c * 3 + r]; for (let k = 0; k < 3; k++) M[o + 12 + k] = P.at[i * 4 + k] + (R() - .5) * d * .5; M[o + 14] = Math.max(M[o + 14], H.z0 + d * .4); M[o + 15] = 1; shade(R, layer(i / P.n * F.CAP + (R() - .5) * .3), R() < .05, heap.instanceColor.array, i * 3); }
  heap.name = 'belso-halom'; heap.castShadow = heap.receiveShadow = true; add(hull, heap);
  const W = Math.max(F.WAY[0].w, F.WAY[1].w), n = few ? 210 : 420, fly = many(geo, rock, n * 3), A = new Float32Array(n * 3 * 12), seed = new Float32Array(n * 2), at = { x: 0, y: 0, z: 0, r: 0, k: 0, u: 0, way: 0, name: '' }, state = {};
  for (let i = 0; i < n; i++) { seed[i * 2] = (i + R() * .8) / n * W; seed[i * 2 + 1] = R() < .06 ? 1 : 0; for (let j = 0; j < 3; j++) { const o = (i * 3 + j) * 12, a = R() * 6.28, b = Math.sqrt(R()); A.set(pose(R, 1), o); A[o + 9] = Math.cos(a) * b; A[o + 10] = Math.sin(a) * b; A[o + 11] = R() * 2 - 1; } }
  fly.name = 'belso-szemcsek'; fly.castShadow = false; fly.count = n * 3; fly.instanceMatrix.setUsage(35048); fly.instanceColor.setUsage(35048); add(hull, fly);
  const born = new Int32Array(n).fill(-1);

  const S = { D: F.CAP * .32 + F.WAY[0].w, home: 0, stage: 'fill', aug: 0, hold: 0, fuel: 1, few };
  function grains(yaw) {
    const M = fly.instanceMatrix.array, C = fly.instanceColor.array, D = S.D, cy = Math.cos(yaw), sy = Math.sin(yaw), top = S.hold > 0 ? P.at[Math.min(P.n - 1, heap.count) * 4 + 3] : H.z0; let paint = false;
    for (let i = 0; i < n; i++) {
      const c = Math.floor((D - seed[i * 2]) / W), ev = seed[i * 2] + c * W, on = c >= 0 && !S.home && F.place(ev, D, at), s = i & 1 ? 1 : -1;
      if (on && born[i] !== c) { born[i] = c; paint = true; for (let j = 0; j < 3; j++) shade(R, layer(ev), seed[i * 2 + 1] > 0, C, (i * 3 + j) * 3); }
      const late = on && at.name !== 'cone' && at.name !== 'scoop', split = late ? at.name === 'crush' ? smooth((at.u - .3) / .4) : 1 : 0;
      let big = .125 - .062 * split, small = .063 * split; if (on) { if (at.name === 'cone') big *= smooth(at.u * 5); if (at.name === 'tail') { const f = 1 - smooth((at.u - .8) / .2); big *= f; small *= f; } if (at.name === 'fall' && at.z < top) big = small = 0; }
      let x = at.x, y = at.y * s; if (on) { const b = at.way ? at.name === 'chute' ? 1 - at.u : at.name === 'screw' || at.name === 'tail' ? 0 : 1 : at.name === 'drop' ? 1 - at.u : at.k < 4 ? 1 : 0; if (b > 0 && yaw) { const p = b < 1 ? Math.cos(yaw * b) : cy, q = b < 1 ? Math.sin(yaw * b) : sy, x0 = x; x = p * x0 - q * y; y = q * x0 + p * y; } }
      const spread = at.r * (late ? 1 : .8);
      for (let j = 0; j < 3; j++) {
        const o = (i * 3 + j) * 16, a = (i * 3 + j) * 12, k = !on ? 0 : j ? small : big; if (!k) { M[o] = M[o + 5] = M[o + 10] = 0; M[o + 1] = M[o + 2] = M[o + 4] = M[o + 6] = M[o + 8] = M[o + 9] = 0; M[o + 15] = 1; continue; }
        const w = D * 5 + i, cw = Math.cos(w), sw = Math.sin(w);              // lassú pörgés a haladással együtt
        for (let c2 = 0; c2 < 3; c2++) { const p = A[a + c2 * 3], q = A[a + c2 * 3 + 1], r = A[a + c2 * 3 + 2]; M[o + c2 * 4] = (p * cw - r * sw) * k; M[o + c2 * 4 + 1] = q * k; M[o + c2 * 4 + 2] = (p * sw + r * cw) * k; }
        M[o + 12] = x + A[a + 11] * spread; M[o + 13] = y + A[a + 9] * spread; M[o + 14] = at.z + A[a + 10] * spread * .8; M[o + 15] = 1;
      }
    }
    fly.instanceMatrix.needsUpdate = true; if (paint) fly.instanceColor.needsUpdate = true;
  }
  const raise = (o, v) => { const a = o.userData.at; o.matrix.makeScale(1, 1, Math.max(.004, v)).setPosition(a[0], a[1], a[2]); o.matrixWorldNeedsUpdate = true; };
  function level() {
    heap.count = Math.round(clamp(S.hold / F.CAP, 0, 1) * P.n); label(F.mass(S.hold) / 1000);
    for (let i = 0; i < 2; i++) { raise(fill[i], S.hold / F.CAP); raise(fuel[i], S.fuel); }
  }
  /* q: fellazult térfogatáram (m³/s) */
  function flow(dt, q) {
    if (S.home) {                                                             // otthon: a tartály kiürül, közben tankol; utána új forduló
      S.home = Math.min(HOME_S, S.home + dt); const f = smooth(S.home / HOME_S), t = F.trip(F.END, state); S.hold = t.hold * (1 - f); S.fuel = t.fuel + (1 - t.fuel) * f; if (S.home >= HOME_S) { S.home = 0; S.D = 0; born.fill(-1); }
    } else { S.D = Math.min(F.END, S.D + q * dt); const t = F.trip(S.D, state); S.hold = t.hold; S.fuel = t.fuel; S.stage = t.stage; if (t.stage === 'home') S.home = 1e-6; if (S.D - F.TURN > F.CAP && S.D < F.END) S.aug = (S.aug + q * dt / .20 / .46 * Math.PI * 2) % (Math.PI * 200); }
    level();
  }
  /* forgó részek: ph a fej szöge (rad); a csigák annyit fordulnak, amennyit a kőzet halad bennük */
  function spin(ph) {
    const d = S.D; set(rear, m1.makeTranslation(0, 0, SHAFT).multiply(m2.makeRotationX(ph * WHEEL[0] / PIN[0]))); set(fore, m1); set(wheel, m1.makeRotationX(-ph + Math.PI / WHEEL[1]));
    for (let i = 0; i < 3; i++) { const s = screws[i], a = i < 2 ? .18 : .17; set(s.o, m1.copy(s.base).multiply(m2.makeRotationX(-d / a / s.h * Math.PI * 2 % (Math.PI * 2)))); }
  }
  /* mit talál el a képre koppintás: o, dir a hajótest rendszerében; at: a találat helye */
  function pick(o, dir, yaw, lift, hit) {
    let best = null, t = 1e9; const c = Math.cos(yaw), s = Math.sin(yaw);
    for (const p of PICK) for (const q of p[3] > 0 ? [1, -1] : [1]) {
      const f = p[7], ox = f ? c * o.x + s * o.y : o.x, oy = f ? c * o.y - s * o.x : o.y, dx = f ? c * dir.x + s * dir.y : dir.x, dy = f ? c * dir.y - s * dir.x : dir.y, up = p[0] === 'boiler' ? lift : 0;
      let a = 0, b = 1e9; for (const [P0, V, lo, hi] of [[ox, dx, p[1], p[2]], [oy, dy, p[3] > 0 ? Math.min(q * p[3], q * p[4]) : -p[4], p[3] > 0 ? Math.max(q * p[3], q * p[4]) : p[4]], [o.z, dir.z, p[5] + up, p[6] + up]]) { const v = Math.abs(V) < 1e-9 ? 1e-9 : V, u = (lo - P0) / v, w = (hi - P0) / v; a = Math.max(a, Math.min(u, w)); b = Math.min(b, Math.max(u, w)); }
      if (a < b && a < t) { t = a; best = p[0]; }
    }
    if (best) hit.copy(dir).multiplyScalar(t).add(o); return best;
  }
  panes.children[0].renderOrder = 3; panes.children[0].castShadow = false; for (const o of fly.isMesh ? [fly] : []) o.receiveShadow = true;
  const show = (on, door) => { for (const o of L) o.visible = on; for (const o of lobby) o.visible = door; };
  show(false, false); flow(0, 0); spin(0); grains(0);
  return Object.assign(S, { flow, spin, grains, show, pick, ember, heap, fly });
}
