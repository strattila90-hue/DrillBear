/* A hangár: a padló és a falak kész képek (Cycles, medve/hangar_web.py), a daru és a lámpák egyszerű testek.
   Három.js rendszer: X előre (a gép orra felé), Y fel, Z a gép jobb oldala felé. Méter. */
import * as T from '../vendor/three.medve.js';

export const HX = 34, HY = 30, HZ = 13;
const BACK = 0x0c0907;

/* A gép lágy árnyéka a padlón: téglalapok Gauss-féle elmosással, képpontonként számolva, így minden állásban pontos. */
export const SHADOWS = 7;
const floorShader = map => new T.ShaderMaterial({
  uniforms: { map: { value: map }, lum: { value: 1 }, box: { value: Array.from({ length: SHADOWS }, () => new T.Vector4()) }, rot: { value: Array.from({ length: SHADOWS }, () => new T.Vector4(1, 0, 1, 0)) } },
  vertexShader: `varying vec2 vUv; varying vec2 vP;
    void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `uniform sampler2D map; uniform float lum; uniform vec4 box[${SHADOWS}]; uniform vec4 rot[${SHADOWS}]; varying vec2 vUv; varying vec2 vP;
    float th(float x){ return tanh(clamp(x, -5., 5.)); }     // nagy értéknél a tanh túlcsordulna
    float edge(float u, float a, float s){ return .5 * (th(1.2 * (u + a) / s) - th(1.2 * (u - a) / s)); }
    void main(){
      vec3 c = texture2D(map, vUv).rgb; float k = 1.;
      for (int i = 0; i < ${SHADOWS}; i++) {
        vec2 d = vP - box[i].xy; float s = rot[i].z;
        vec2 q = vec2(rot[i].x * d.x + rot[i].y * d.y, rot[i].x * d.y - rot[i].y * d.x);
        k *= 1. - rot[i].w * edge(q.x, box[i].z, s) * edge(q.y, box[i].w, s);
      }
      k *= mix(.42, .92, exp(-dot(vP, vP) / 420.));          // a gép körül világosabb
      gl_FragColor = vec4(c * k * lum, 1.);
      #include <colorspace_fragment>
    }`,
});

/* Egyszerű testek egy hálóba gyűjtve, a lap iránya szerinti színnel (nincs szükség fényszámításra). */
class Solid {
  constructor() { this.p = []; this.c = []; this.i = []; }
  add(g, m, col, top = 1.25, side = .7, low = .35) {
    const k = this.p.length / 3, p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), nm = new T.Vector3(), c = new T.Color(col);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m); nm.fromBufferAttribute(n, i).transformDirection(m);
      const f = nm.y > 0 ? side + (top - side) * nm.y : side + (side - low) * nm.y;
      this.p.push(v.x, v.y, v.z); this.c.push(c.r * f, c.g * f, c.b * f);
    }
    for (const j of g.index.array) this.i.push(j + k);
    return this;
  }
  box(x, y, z, w, h, d, col, rx = 0) { return this.add(Solid.B, new T.Matrix4().makeRotationX(rx).scale(new T.Vector3(w, h, d)).setPosition(x, y, z), col); }
  mesh() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(this.c), 3)); g.setIndex(this.i);
    return new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  }
}
Solid.B = (() => {   // egységkocka
  const g = new T.BufferGeometry(), p = [], n = [], ix = [];
  for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
    const k = p.length / 3;
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = [0, 0, 0], m = [0, 0, 0]; q[a] = s / 2; q[(a + 1) % 3] = u / 2 * s; q[(a + 2) % 3] = v / 2; m[a] = s; p.push(...q); n.push(...m); }
    ix.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n), 3)); g.setIndex(ix);
  return g;
})();

/* Lágy fényfolt a lámpákhoz és fényszórókhoz. */
export function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [t, a] of [[0, 1], [.12, .62], [.3, .24], [.6, .06], [1, 0]]) g.addColorStop(t, `rgba(255,255,255,${a})`);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  return t;
}

const LAMPS = [];
for (const y of [-25.6, 25.6]) for (const x of [-25.5, -8.5, 8.5, 25.5]) LAMPS.push([x, 6.6, y]);
for (const x of [-29.6, 29.6]) for (const y of [-12.8, 4.3, 17.1]) LAMPS.push([x, 6.6, -y]);
for (const x of [-9.6, -1.2, 7.2]) LAMPS.push([x, 11.4, 0]);

export function hangar(tex, glow) {
  const g = new T.Group(), floor = [floorShader(tex.near), floorShader(tex.far)];
  const plane = (w, h, m) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.rotation.x = -Math.PI / 2; g.add(p); return p; };
  plane(2 * HX, 2 * HY, floor[1]); plane(26, 13, floor[0]).position.y = .004;
  floor[0].uniforms.box = floor[1].uniforms.box; floor[0].uniforms.rot = floor[1].uniforms.rot;

  // falak: a négy kép egyetlen lapon áll egymás alatt; csak belülről látszanak, így kívülről is be lehet nézni a gépre
  const wall = new T.MeshBasicMaterial({ map: tex.wall, vertexColors: true, toneMapped: false }), rows = [0, .8, 1], fade = [1, 1, .12];
  const walls = [['L', HX, 0, -HY, 0], ['R', HX, 0, HY, Math.PI], ['F', HY, HX, 0, -Math.PI / 2], ['B', HY, -HX, 0, Math.PI / 2]].map(([, half, x, z, a], i) => {
    const b = new T.PlaneGeometry(2 * half, HZ, 1, 2), p = b.attributes.position, uv = b.attributes.uv, c = new Float32Array(p.count * 3);
    for (let j = 0; j < p.count; j++) {
      const r = 2 - (j >> 1), t = rows[r];
      p.setY(j, t * HZ); uv.setXY(j, uv.getX(j), 1 - (i + 1 - t) / 4 * tex.wallFill); c.fill(fade[r], j * 3, j * 3 + 3);
    }
    b.setAttribute('color', new T.BufferAttribute(c, 3));
    const m = new T.Mesh(b, wall); m.position.set(x, 0, z); m.rotation.y = a; g.add(m);
    return m;
  });

  // futódaruk
  const cranes = [[-17.5, 9.5], [20.5, -11]].map(([x, y]) => {
    const s = new Solid(), st = 0x6b5f55, n = 34, L = 2 * HY - 1.6, w = L / n, tilt = Math.atan2(.9, w);
    for (const q of [-.75, .75]) {
      for (const h of [10.35, 11.25]) s.box(x + q, h, 0, .20, .13, L, st);
      for (let i = 0; i < n; i++) s.box(x + q, 10.8, -L / 2 + (i + .5) * w, .07, .08, Math.hypot(w, .9), st, i % 2 ? tilt : -tilt);
    }
    s.box(x, 11.6, -y, 2.3, .55, 1.9, 0xb0741c); s.box(x, 11.95, -y, 1.3, .35, 1.1, 0x2a2522);
    for (const q of [-.25, .25]) s.box(x, 10.1, -y + q, .04, 2.4, .04, 0x14110f);
    s.box(x, 8.75, -y, .42, .5, .62, 0xb0741c); s.box(x, 8.3, -y, .10, .55, .10, 0x6b5f55); s.box(x + .07, 8.02, -y, .26, .10, .10, 0x6b5f55);
    const m = s.mesh(); m.userData.x = x; g.add(m);
    return m;
  });

  // függőlámpák: ernyő, izzó, fénykoszorú
  const cone = new T.CylinderGeometry(.06, .42, .5, 20, 1, true), disc = new T.CylinderGeometry(.25, .25, .02, 18), rim = new T.CylinderGeometry(.42, .42, .08, 20, 1, true);
  const halo = new T.SpriteMaterial({ map: glow, color: 0xffb262, blending: T.AdditiveBlending, depthWrite: false, opacity: .55, toneMapped: false });
  const lamps = LAMPS.map(([x, y, z]) => {
    const s = new Solid(), o = new T.Group();
    s.add(cone, new T.Matrix4().makeTranslation(0, .33, 0), 0x24332b); s.add(rim, new T.Matrix4().makeTranslation(0, .05, 0), 0x24332b); s.box(0, 5, 0, .035, 9, .035, 0x0d0b0a);
    const m = s.mesh(); m.material.side = T.DoubleSide;
    const b = new T.Mesh(disc, new T.MeshBasicMaterial({ color: 0xffe2b0, toneMapped: false })); b.position.y = .02;
    const h = new T.Sprite(halo); h.scale.setScalar(3.4); h.position.y = -.05;
    o.add(m, b, h); o.position.set(x, y, z); g.add(o);
    return o;
  });

  /* A nézőhöz közeli lámpa és daru ne takarja ki a gépet. */
  function look(cam) {
    const r = Math.hypot(cam.x, cam.z) || 1, ux = cam.x / r, uz = cam.z / r;
    for (const l of lamps) l.visible = l.position.x * ux + l.position.z * uz < 13 && (l.position.y < 9 || cam.y < 10);
    for (const c of cranes) c.visible = c.userData.x * ux < 13 || cam.y < 7;
  }
  return { group: g, floor, look, box: floor[1].uniforms.box.value, rot: floor[1].uniforms.rot.value, walls };
}

/* A fémek tükröződése: a hangár képe, benne a fényforrásokkal, egyszer kiszámolva. */
export function reflections(renderer, tex) {
  const s = new T.Scene(), g = hangar(tex, null), add = (geo, k, c, p, to) => {
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide, toneMapped: false }));
    m.position.set(...p); m.lookAt(...to); s.add(m);
  };
  g.group.children.filter(o => o.type === 'Group' || o.userData.x).forEach(o => { o.visible = false; });
  g.floor.forEach(f => { f.uniforms.lum.value = .34; });         // a gép alatt a padló árnyékban van
  s.background = new T.Color(0x16110d); s.add(g.group);
  const P = (w, h) => new T.PlaneGeometry(w, h);
  add(P(10, 4), 17, 0xffe6c4, [3, 13, 12], [-1, 3, 0]);      // fő fény a jobb oldal felől
  add(P(12, 4), 11, 0xe9e8ee, [-4, 12, -13], [-1, 3, 0]);    // hűvösebb fény a bal oldalra
  add(P(4, 8), 8, 0xfff2e0, [16, 8, 2], [2, 3.5, 0]);        // elölről
  add(P(16, 5), 7, 0xfff0dc, [-1, 16, 0], [-1, 3, .01]);     // felülről
  add(P(4, 7), 8, 0xffd2a0, [-18, 7, 3], [-6, 3.5, 0]);      // hátulról, melegen
  const pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(s, .012, .1, 120, { size: 256, position: new T.Vector3(-1, 3.4, 0) });
  pm.dispose();
  return rt.texture;
}
