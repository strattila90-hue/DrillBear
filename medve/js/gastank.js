/* A gáztartály a géptér két oldalán, az ajtó mögött (a játékban: data/gastank.js AT, NICHE): acélhenger rézbilincsekkel, nézőüveggel és a fedélzeti szelephez futó csővel. */
import { Kit } from './kit.js';

export const GAS = { x0: -7.0, x1: -4.75, y: 1.36, z: .46, r: .40 };         // a géptér nyílásában, a motor emelője és a korlát között (m)
export function gastank(model) {
  const M = model.materials, own = (n, c) => { const m = M[n].clone(); m.vertexColors = false; m.aoMap = null; m.name = 'belso-gaz-' + n; if (c) m.color.set(c); return m; }, K = new Kit();
  const steel = own('steel_lt', 0x9aa0a4), brass = own('brass'), copper = own('copper'), red = own('red'), dark = own('dark'), { x0, x1, y, z, r } = GAS, L = x1 - x0, d = .17;
  for (const s of [1, -1]) {
    const Y = s * y, at = (x, a, q) => [x, Y + s * Math.cos(a) * q, z + Math.sin(a) * q];
    K.turn(steel, [x0, Y, z], [x1, Y, z], [[0, 0], [.03, r * .55], [d * .5, r * .86], [d, r], [L - d, r], [L - d * .5, r * .86], [L - .03, r * .55], [L, 0]], 32);
    for (const x of [x0 + .38, x1 - .48]) { K.turn(brass, [x, Y, z], [x + .11, Y, z], [[0, r - .02], [0, r + .028], [.11, r + .028], [.11, r - .02]], 32); K.box(dark, x, x + .11, Y - .06, Y + .06, -.36, z - r + .02); }
    // nézőüveg: rézkeret, sötét belső, rajta a nyomás csíkja
    const c = (x0 + x1) / 2 - .05, w = .52, g = (a, b, q, m, o) => { const P = (x, t) => at(x, t, q); const A = P(a, -o), B = P(b, -o), C = P(b, o), E = P(a, o); s > 0 ? K.quad(m, B, A, E, C) : K.quad(m, A, B, C, E); };
    for (const o of [.24, -.24]) K.beam(brass, at(c - w, o, r + .012), at(c + w, o, r + .012), .05, .05); for (const x of [c - w, c + w]) K.beam(brass, at(x, -.24, r + .012), at(x, .24, r + .012), .05, .05); g(c - w, c + w, r + .006, dark, .24);
    g(c - w + .05, c - w + .42, r + .010, copper, .13);
    // cső a tetőig, piros kézikerékkel
    const x = x1 - .22; K.cyl(copper, [x, Y - s * .05, z + r - .03], [x, Y - s * .05, 1.42], .045, 12).cyl(brass, [x, Y - s * .05, z + r - .02], [x, Y - s * .05, z + r + .10], .08, 12);
    K.turn(red, [x, Y - s * .05 + s * .10, z + r + .22], [x, Y - s * .05 + s * .13, z + r + .22], [[0, .09], [0, .13], [.03, .13], [.03, .09], [0, .09]], 20).beam(red, [x - .11, Y + s * .065, z + r + .22], [x + .11, Y + s * .065, z + r + .22], .025, .025).beam(red, [x, Y + s * .065, z + r + .11], [x, Y + s * .065, z + r + .33], .025, .025);
  }
  const o = K.done('belso-gaz'); model.nodes.hull.add(o); return o;
}
