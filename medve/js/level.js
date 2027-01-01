/* A gép fejlesztési szintje: a hüvely anyagképe, a test és a fej fémjének színe. A színek a játék tábláiból jönnek (data/machskin.js, data/lvcol.js);
   a játék ablakában a saját gép szintje látszik, az önálló oldalon csúszkával választható. Csak a kellő szint képe töltődik le. */
import * as T from '../vendor/three.medve.js';
import { download, image } from './glb.js';

const FILES = ['../data/machskin.js', '../data/lvcol.js', '../core/gfx/jacket.js'];
/* a játék adatai: az ablakban a játéktól, önállóan a játék fájljaiból */
export async function gamedata(game) {
  if (!game) await Promise.all(FILES.map(src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { const e = new Error(src); e.net = true; no(e); }; document.head.append(s); })));
  const w = game || self; return { skin: w.MSKDATA, col: w.LVCOL, jkt: w.JKTC };
}
export const last = 9;
const DIM = .46;                                                             // a gép többi féméhez illő, sötét tónus
export const lv = v => Math.max(0, Math.min(last, Number.isFinite(+v) ? Math.round(+v) : 0));

/* anyagnév -> [melyik szín a szint két fémszínéből (0 sötét, 1 világos), a keverés aránya, fényerő] */
const HULL = { copper: [1, .82, 1], copper_dk: [0, .85, 1], brass: [1, .45, 1], steel: [0, .55, .55], steel_lt: [1, .5, .8] }, HEAD = { blade: [1, .75, .9], gullet: [0, .7, .5], carbide: [1, .35, 1] };

export function levels(model, D, done) {
  const glow = { value: 0 }, mat = new T.MeshStandardMaterial({ name: 'pancel', roughness: .78, metalness: .3 }); mat.userData.glow = glow; mat.bumpScale = 2;
  const base = new Map(), c = new T.Color(), K = new Map(); let want = -1, faces = [], steel = null, steel0 = null, hot = null, now = [0, 0];
  const tint = (list, rule, l) => { for (const m of list) { const q = rule[m.name]; if (!q) continue; if (!base.has(m)) base.set(m, m.color.clone()); m.color.copy(base.get(m)); if (l > 0) m.color.lerp(c.set(D.skin.GRADE[l][q[0]]).multiplyScalar(q[2]), q[1]); } };
  const plain = (m, l) => m.color.set(D.skin.GRADE[l][0]).multiplyScalar(DIM);
  const picture = async l => {
    if (!K.has(l)) K.set(l, (async () => { const i = await image(new Blob([await download(`img/pancel${l + 1}.webp`, () => {})], { type: 'image/webp' }), true), t = new T.Texture(i); t.flipY = !(self.ImageBitmap && i instanceof ImageBitmap); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t; })());
    try { return await K.get(l); } catch (e) { K.delete(l); return null; }                                              // kép nélkül egyszínű fém marad
  };
  return {
    mat, get at() { return now; },
    bind(jkt, hull, head, carbide) { faces = jkt.face; steel = jkt.steel; steel0 = steel.color.clone(); this.hull = hull; this.head = head; hot = carbide; },
    /* h: páncél, f: fúrófej szintje, 0…9 */
    async set(h, f) {
      h = lv(h); f = lv(f); now = [h, f]; tint(this.hull, HULL, h); tint(this.head, HEAD, f); hot.copy(this.head.find(m => m.name === 'carbide').color);
      steel.color.copy(steel0).lerp(c.set(D.skin.GRADE[h][1]).multiplyScalar(.8), .8); glow.value = D.skin.GLOW[h] * 9;
      for (const m of faces) if (!m.map) plain(m, h);                                                                      // amíg a kép meg nem érkezik, a szint fémszíne látszik, nem fehér lemez
      done();
      if (want === h) return; want = h; const t = await picture(h); if (want !== h) return;
      for (const m of faces) { const first = !m.map !== !t; m.map = m.bumpMap = t; if (t) m.color.setScalar(DIM); else plain(m, h); m.bumpScale = 2; if (first) m.needsUpdate = true; } done();
    },
  };
}
