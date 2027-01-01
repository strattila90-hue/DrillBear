/* A gép mozgástana (a medve/dims.py és pose.py megfelelője). A számok a modell fájljából jönnek (extras.kin), nem innen.
   Rendszer: X előre, Y balra, Z fel, méter. s: a futómű állása, 0 = felszín (kitolva) … 1 = fúrás (behúzva).
   Képkockánként fut, ezért nem hoz létre új objektumot: a mátrixok egy körforgó tárolóból jönnek. */
import { Matrix4, Vector3 } from '../vendor/three.medve.js';

const cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
const ss = t => { t = cl(t); return t * t * (3 - 2 * t); };
const ring = Array.from({ length: 48 }, () => new Matrix4());
let ri = 0;
const M = () => ring[ri = (ri + 1) % ring.length];
const tr = (x, y, z) => M().makeTranslation(x, y, z);
const rx = a => M().makeRotationX(a), ry = a => M().makeRotationY(a), rz = a => M().makeRotationZ(a);
const sc = (x, y, z) => M().makeScale(x, y, z);
const mul = (a, b) => M().multiplyMatrices(a, b);

/* A helyi X tengely a (dx, dy, dz) irányba áll, a helyi Y vízszintes marad: csap körüli lengés. */
const X = new Vector3(), Y = new Vector3(), Z = new Vector3();
function aim(px, py, pz, dx, dy, dz) {
  X.set(dx, dy, dz).normalize(); Y.set(-X.y, X.x, 0).normalize(); Z.crossVectors(X, Y);
  return M().makeBasis(X, Y, Z).setPosition(px, py, pz);
}

/* Kormányhengerek (bal felső, bal alsó; a jobb oldal tükörkép): a hátsó és az elülső csap iránya [x, y, z]. A henger és a rúd külön merev darab, a közös
   pontjuk a csukló gallérja alatt van (JOINT_X), ezért mindkettő kerek marad. Sugár a gép tengelyétől: [hátsó csap, közös pont, elülső csap], nyitott, illetve zárt páncélnál. */
export const PINS = [[-1.84, 1.90, 1.43, 1.40, 1.52, 1.40], [-1.80, 1.68, -1.40, 1.40, 1.68, -1.40]], JOINT_X = -.40;
export const STEER = { OPEN: [[2.378, 1.93, 2.066], [2.187, 1.93, 2.187]], SHUT: [[1.89, 1.89, 1.89], [1.89, 1.89, 1.89]], BY: .14 };   // BY: a záródás ekkora részéig behúzódnak, mire az első szelet rájuk ér
const CHUTE = [-.40, 1.68, -.72, 2.08, 1.76, -.66];                                              // teleszkópos csúszda
const LIFT_X = -5.76, OPEN_ROOF = -194 * Math.PI / 180, OPEN_MAST = -188 * Math.PI / 180;

export function kin(K, s, k = {}) {
  const a = K.AX_OUT - K.TRAVEL * ss((s - .08) / .70);
  k.axle = a; k.hull = Math.max(a + K.OUT_R, K.H_STAND); k.y = K.YIN + (a - K.CY_IN) * K.TAN; k.door = ss((s - .80) / .20);
  k.foot = a - K.LEG_FOOT;
  const h = Math.max(0, k.foot - K.LEG_B) / 2;
  k.st1 = K.LEG_B + h; k.knee = Math.sqrt(Math.max(0, K.SCI * K.SCI - h * h));
  k.eng = ss(s / .32); k.roof = ss((s - .31) / .13); k.mast = ss(s / .30); k.mcov = ss((s - .29) / .10);
  k.lamp = 1 - ss((s - .04) / .24); k.lcov = ss((s - .28) / .08);
  k.stand = s > .30 ? Math.max(0, Math.min(K.H_STAND + K.BELLY - .04, k.hull + K.BELLY - .04) * ss((s - .30) / .34)) : 0;
  k.slit = k.door > .5 ? 1 : 0;
  return k;
}

export function rig(model) {
  const N = model.nodes, K = model.extras.kin, LEGS = model.extras.legs, k = {};
  for (const n in N) if (n !== 'root') N[n].matrixAutoUpdate = false;
  const set = (n, m) => { N[n].matrix.copy(m); N[n].matrixWorldNeedsUpdate = true; };
  const shred = [0, 1, 2, 3].map(i => N['shred' + i].matrix.clone()), sides = [['L', 1], ['R', -1]];

  /* forgó részek: a fej, a darálóhengerek, a szállítócsigák és a szélmérő (ph, wind: szög, rad; aug: a külső csigák többletfordulata, rad) */
  function spin(ph, wind, aug = 0) {
    set('drill', rx(-ph));
    for (let i = 0; i < 4; i++) set('shred' + i, mul(shred[i], ry(ph * 1.6 * (i % 2 ? 1 : -1))));
    set('augL', mul(tr(0, 1.66, -.80), rx(ph * 2.2 + aug))); set('augR', mul(tr(0, -1.66, -.80), rx(-ph * 2.2 - aug)));
    set('anemo', mul(tr(-2.10, -.12, 4.07), rz(wind)));
  }

  /* a négy kormányhenger; arm: a páncél állása, 0 nyitva … 1 zárva (elhagyva az előző marad) */
  const at = (p, q, r) => r / Math.hypot(p[q + 1], p[q + 2]);
  let arm = 0;
  function steer(yaw, v = arm) {
    arm = v; const c = Math.cos(yaw), d = Math.sin(yaw), w = ss(v / STEER.BY);
    for (let i = 0; i < 4; i++) {
      const y = i < 2 ? 1 : -1, p = PINS[i & 1], O = STEER.OPEN[i & 1], Z = STEER.SHUT[i & 1], mid = O[1] + (Z[1] - O[1]) * w;
      const a = at(p, 0, O[0] + (Z[0] - O[0]) * w), b = at(p, 3, O[2] + (Z[2] - O[2]) * w), l = Math.hypot(p[1] + p[4], p[2] + p[5]);
      const ay = y * p[1] * a, az = p[2] * a, jy = y * (p[1] + p[4]) / l * mid, jz = (p[2] + p[5]) / l * mid, fy = y * p[4] * b, bx = c * p[3] - d * fy, by = d * p[3] + c * fy, bz = p[5] * b;
      set('cb' + i, aim(p[0], ay, az, JOINT_X - p[0], jy - ay, jz - az)); set('cr' + i, aim(bx, by, bz, bx - JOINT_X, by - jy, bz - jz));
    }
  }

  /* a futómű állása (s) és a csukló szöge (yaw, rad) */
  function pose(s, yaw) {
    kin(K, s, k);
    set('hull', tr(0, 0, k.hull)); set('front', rz(yaw)); set('gimbal', rz(yaw / 2));
    for (let i = 0; i < 7; i++) { const f = (i + .5) / 7; set('bel' + i, mul(rz(yaw * f), tr(-.41 + .84 * f, 0, 0))); }
    set('engine', tr(0, 0, -K.ENG_D * k.eng)); set('chim', tr(0, 0, -K.CHIM_D * k.eng)); set('mast', tr(0, 0, -K.MAST_D * k.mast));
    set('pod', tr(0, 0, -K.LAMP_D * (1 - k.lamp))); set('lcov', tr(-.64 * (1 - k.lcov), 0, -.028 * (1 - k.lcov)));
    for (const [t, q] of sides) {
      set('roofd' + t, mul(sc(1, q, 1), mul(tr(0, .665, 2.045), rx(OPEN_ROOF * (1 - k.roof)))));
      set('mcov' + t, mul(sc(1, q, 1), mul(tr(0, .365, 2.045), rx(OPEN_MAST * (1 - k.mcov)))));
    }
    // ollós emelő a motor alatt, vezetőrudakkal
    const top = 1.94 - K.ENG_D * k.eng, h = (top - K.SC_Z0) / K.SC_N, a = Math.atan2(h, Math.sqrt(Math.max(1e-3, K.SC_L * K.SC_L - h * h)));
    let i = 0;
    for (const y of [1, -1]) for (let n = 0; n < K.SC_N; n++) for (const q of [1, -1]) set('sc' + i++, mul(tr(LIFT_X, y * .50 + q * .021, K.SC_Z0 + (n + .5) * h), ry(-q * a)));
    i = 0;
    for (const y of [1, -1]) for (const x of [-6.86, -4.66]) set('rod' + i++, mul(tr(x, y * .50, .27), sc(1, 1, Math.max(.01, top - .27))));
    // futómű: négy lánctalp, teleszkópos lábakkal és ollós rudazattal
    const foot = z => k.y + K.LEG_Y - (z + k.foot) * K.TAN;
    for (let u = 0; u < 2; u++) for (const [t, q] of sides) {
      const b = u ? 'F' : 'R', n = b + t, mir = sc(1, q, 1), L = LEGS[u];
      set('trk' + n, mul(mir, tr(0, k.y, -k.axle)));
      set('door' + n, mul(mir, tr(0, 0, K.BAY_Z + (1 - k.door) * K.DOOR_H)));
      for (let j = 0; j < 2; j++) set('st' + n + j, mul(mir, tr(L[j], foot(-k.st1), -k.st1)));
      const x = L[0] + .24, z0 = -K.LEG_B, z1 = -k.foot - 1e-4, zm = (z0 + z1) / 2;
      set('sA' + n, mul(mir, aim(x, foot(z0), z0, k.knee, foot(zm) - foot(z0), zm - z0)));
      set('sB' + n, mul(mir, aim(x, foot(z1), z1, k.knee, foot(zm) - foot(z1), zm - z1)));
    }
    set('stand0', tr(0, 0, Math.max(.07, k.stand))); set('stand1', tr(0, 0, Math.max(.07, k.stand)));
    // kormányhengerek és csúszda: a hátsó vég a hajótesthez, az elülső az elforduló taghoz van kötve
    const c = Math.cos(yaw), d = Math.sin(yaw);
    const link = (A, B, ax, ay, az, bx, by, bz) => {
      const x = c * bx - d * by, y = d * bx + c * by;
      set(A, aim(ax, ay, az, x - ax, y - ay, bz - az)); set(B, aim(x, y, bz, x - ax, y - ay, bz - az));
    };
    steer(yaw);
    for (const y of [1, -1]) {
      const t = y > 0 ? 'L' : 'R';
      link('ha' + t, 'hb' + t, CHUTE[0], y * CHUTE[1], CHUTE[2], CHUTE[3], y * CHUTE[4], CHUTE[5]);
    }
    return k;
  }
  return { pose, spin, steer, k };
}
