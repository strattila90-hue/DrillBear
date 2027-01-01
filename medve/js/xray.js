/* Röntgenkép: egy fénysáv fut végig a gépen az orrától a farkáig, mögötte a páncél és a futómű áttetszővé válik, csak az élei derengenek.
   A tömör rész a sáv előtt, az áttetsző a sáv mögött látszik; a két végállapotban csak az egyik rajzolódik. */
import * as T from '../vendor/three.medve.js';

const KEEP = /^(drill|shred\d|augL|augR|engine|chim|sc\d+|belso.*)$/;      // ami a röntgenképen is tömör marad
const FROM = 6.3, TO = -9.4;                                                // a sáv útja (m, a gép hossztengelyén)
const TINT = { copper: 0xd98a4c, copper_dk: 0xb8683a, brass: 0xe0b25c, hazard: 0x8a6a34, rust: 0x9a6a4a, truss: 0x8a6a55, decal: 0xd8cfb8, plate: 0xd8cfb8, red: 0xc05038, orb: 0xe07a30 };
const VERT = `varying vec3 vN; varying vec3 vV; varying float vX;
void main() { vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -p.xyz; vX = (modelMatrix * vec4(position, 1.)).x; gl_Position = projectionMatrix * p; }`;
const FRAG = `varying vec3 vN; varying vec3 vV; varying float vX; uniform float uScan; uniform vec3 uCol; uniform float uA;
void main() { if (vX < uScan) discard; float f = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.4), g = smoothstep(.34, 0., vX - uScan);
gl_FragColor = vec4(uCol * (.35 + f * .8) + vec3(1., .62, .25) * g * 2.2, (.018 + .34 * f) * uA + g * .55);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;

export function xray(model) {
  const scan = { value: FROM }, L = [], cuts = new Map(), ghosts = new Map();
  const cut = mat => {                                                        // a tömör anyag mása: a sáv mögött nem rajzolódik
    let c = cuts.get(mat); if (c) return c; cuts.set(mat, c = mat.clone()); const was = mat.onBeforeCompile;
    c.onBeforeCompile = s => {
      was(s); s.uniforms.uScan = scan;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vScan;').replace('#include <project_vertex>', '#include <project_vertex>\nvScan = (modelMatrix * vec4(transformed, 1.)).x;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vScan; uniform float uScan;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vScan > uScan) discard;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1., .5, .16) * smoothstep(.30, 0., uScan - vScan) * 1.6;');
    };
    c.customProgramCacheKey = () => 'sav' + mat.customProgramCacheKey(); return c;
  };
  const ghost = (mat, faint) => {
    const k = mat.name + faint; let g = ghosts.get(k); if (g) return g;
    ghosts.set(k, g = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, uniforms: { uScan: scan, uCol: { value: new T.Color(TINT[mat.name] || 0xa9b0b6) }, uA: { value: faint ? .42 : 1 } } })); return g;
  };
  const walk = (o, faint) => {
    if (KEEP.test(o.name)) return; if (/^(trk|st[RF]|s[AB][RF]|door[RF])/.test(o.name)) faint = true;
    for (const c of [...o.children]) walk(c, faint);
    if (!o.isMesh) return;
    const g = new T.Mesh(o.geometry, ghost(o.material, !!faint)); g.visible = false; g.renderOrder = 2; g.matrixAutoUpdate = false; o.parent.add(g); L.push({ o, g, base: o.material, cut: cut(o.material), cast: o.castShadow });
  };
  walk(model.nodes.hull, false);
  let mode = 0;                                                               // 0 tömör, 1 átmenet, 2 röntgen
  return {
    /* csak tömör gépen: ha közben bekapcsolták a röntgenképet, az árnyalói már használatban vannak */
    warm: () => { if (mode) return () => {}; for (const q of L) { q.o.material = q.cut; q.g.visible = true; } return () => { for (const q of L) { q.o.material = q.base; q.g.visible = false; } mode = 0; }; },
    /* v: 0 = tömör gép … 1 = röntgenkép; igaz, ha az árnyékot is újra kell rajzolni */
    set(v) {
      scan.value = FROM + (TO - FROM) * v; const m = v <= 0 ? 0 : v >= 1 ? 2 : 1;
      if (m === 1) for (const [a, c] of cuts) { c.emissiveIntensity = a.emissiveIntensity; c.color.copy(a.color); if (c.map !== a.map) { c.map = a.map; c.bumpMap = a.bumpMap; c.needsUpdate = true; } }
      if (m === mode) return false; mode = m;
      for (const q of L) { q.o.material = m === 1 ? q.cut : q.base; q.o.visible = m !== 2; q.g.visible = m !== 0; q.o.castShadow = q.cast && m === 0; }
      return true;
    },
  };
}
