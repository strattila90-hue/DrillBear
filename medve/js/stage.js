/* A színpad: megjelenítő, fények, kamera, és a képkocka-ciklus. A csúszkák csak a want értékeit írják, a színpad ezeket simán követi.
   Csak akkor rajzol, ha változott valami. */
import * as T from '../vendor/three.medve.js';
import { rig } from './pose.js';
import { hangar, reflections, glowTexture } from './hangar.js';
import { panels } from './panels.js';
import { xray } from './xray.js';
import { inside } from './inside.js';
import { tuck, jacket, PIVOT } from './jacket.js';
import { levels } from './level.js';
import { gastank } from './gastank.js';
import { loosen, mined, advance } from './flow.js';

const RAD = Math.PI / 180, clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
export const RANGE = { el: [-6, 78], rpm: [0, 60], yaw: [-22, 22] };
const MID = -1.65;                                                          // a gép hosszának közepe (x)
/* A gép körvonalának pontjai a képkivágáshoz, négyesével: x, oldalirány, magasság, és hogy a magasság mihez mérődik (0 a hajótest tengelye, 1 a padló, 2 a kazán és az árboc teteje).
   Gyűrűk: a páncél fara, orra és a csukló gallérjának eleje, a fúrófej pereme; tail, nose, neck: a helyük a játék adataiból. */
export function outline(tail, nose, neck) {
  const o = [5.95, 0, 0, 0]; for (const [x, r] of [[tail, 2.22], [neck, 2.22], [nose, 2.2], [4.35, 2.3]]) for (let i = 0; i < 8; i++) o.push(x, r * Math.cos(i * Math.PI / 4), r * Math.sin(i * Math.PI / 4), 0);
  for (const y of [-1.96, 1.96]) o.push(-6.4, y, 0, 1, 3.45, y, 0, 1); for (const y of [-.6, .6]) o.push(-7.1, y, 0, 2, -1.85, y, 0, 2);
  return new Float32Array(o);
}

/* Színleképezés: AgX, a Blender „Medium High Contrast” beállításával (1,2-es kontraszt a logaritmikus térben, 0,4 körül),
   hogy az oldal és a Blenderben készült videó színei egyezzenek. */
{
  const C = T.ShaderChunk, src = C.tonemapping_pars_fragment, a = src.indexOf('vec3 AgXToneMapping'), b = src.indexOf('vec3 NeutralToneMapping', a);
  const fn = src.slice(a, b).replace('AgXToneMapping', 'CustomToneMapping').replace('color = agxDefaultContrastApprox', 'color = clamp( ( color - 0.4 ) * 1.2 + 0.4, 0.0, 1.0 );\ncolor = agxDefaultContrastApprox');
  C.tonemapping_pars_fragment = src.replace(/vec3 CustomToneMapping\([^{]*\{[^}]*\}/, () => fn);
}

export function stage(canvas, model, tex, calm, data) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = T.CustomToneMapping; r.toneMappingExposure = 1.25;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .3, 160), glow = glowTexture(), hall = hangar(tex, glow);
  scene.background = new T.Color(0x0c0907); scene.add(hall.group);
  scene.environment = reflections(r, tex); scene.environmentIntensity = 1;

  // a gép
  const N = model.nodes, MAT = model.materials, moves = rig(model), root = model.root;
  scene.add(root);
  const each = (n, f) => N[n].traverse(o => { if (o.isMesh) f(o); });
  for (const n of ['shred0', 'shred1', 'shred2', 'shred3', 'augL', 'augR', 'anemo']) each(n, o => { o.castShadow = false; });
  each('drill', o => { o.receiveShadow = false; });                     // a fej forog, az árnyékkép viszont áll
  each('slits', o => { if (!MAT.slit) { const m = MAT.slit = MAT.lampoff.clone(); m.color.setRGB(.10, .075, .05, T.LinearSRGBColorSpace); m.emissive.setRGB(1, .42, .12, T.LinearSRGBColorSpace); } o.material = MAT.slit; o.castShadow = false; });   // kikapcsolva sötét üveg, égve meleg fény
  for (const k in MAT) { MAT[k].shadowSide = T.DoubleSide; MAT[k].aoMapIntensity = 1.2; }   // a héjak nyitottak: így nem szökik át fény az árnyékon
  // ajtó, gáztartály, röntgenkép, a gép belseje, páncélhüvely, szintanyagok; gyenge készüléken feleannyi kőzetdarabbal
  const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3, PAN = panels(model), GT = gastank(model), hullMat = [...tuck(model, data.skin.JKT)];
  N.hull.traverse(o => { if (o.isMesh && o.material.userData.free) hullMat.push(o.material); });
  const LV = levels(model, data, () => { S.dirty = true; }), JK = jacket(model, data.skin.JKT, data.jkt, LV.mat), XR = xray(model), IN = inside(model, { light: weak });
  MAT.truss.side = T.DoubleSide;                                       // a láncszemek belülről is látszanak
  // a lámpák színe a Blender-képekhez igazítva: a böngészőben erősebb a szórt fény
  MAT.orb.emissive.setRGB(1, .20, .001, T.LinearSRGBColorSpace); MAT.orb.emissiveIntensity = .12;
  MAT.bulb.emissive.setRGB(1, .56, .34, T.LinearSRGBColorSpace); MAT.bulb.emissiveIntensity = 2.8;
  const hot = MAT.carbide; hot.emissive.setRGB(1, .20, .001, T.LinearSRGBColorSpace); const hotc = hot.color.clone(); LV.bind(JK, [...new Set(hullMat)], [MAT.blade, MAT.gullet, MAT.carbide], hotc);

  // fő fény, éles árnyékkal; a többi fény a tükröződésképből jön
  const sun = new T.DirectionalLight(0xffe2bd, 1.9);
  sun.position.set(5, 17, 12); sun.target.position.set(MID, 2, 0); sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -9.5, right: 9.5, top: 7, bottom: -7, near: 4, far: 34 });
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .035; sun.shadow.radius = 2.5;
  scene.add(sun, sun.target);
  const cast = new T.Mesh(new T.PlaneGeometry(40, 30), new T.ShadowMaterial({ opacity: .42, color: 0x050302 }));
  cast.rotation.x = -Math.PI / 2; cast.position.y = .012; cast.receiveShadow = true; scene.add(cast);

  // fényudvar a fényszórókon: a helyük az izzók hálójából jön
  const flares = [];
  for (const n of ['pod', 'trkFL', 'trkFR']) each(n, o => {
    if (o.material !== MAT.bulb) return;
    const b = o.geometry.boundingBox, q = o.parent.scale.x, h = (b.max.z - b.min.z) / 2, two = b.max.y - b.min.y > h * 5;
    for (const y of two ? [b.min.y + h, b.max.y - h] : [(b.min.y + b.max.y) / 2]) {
      const f = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0xffc070, blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }));
      f.position.set((b.max.x) * q + .06, y * q, (b.min.z + b.max.z) / 2 * q); N[n].add(f); flares.push(f);
    }
  });
  // gőz a kéményből
  const puffs = calm ? [] : Array.from({ length: 9 }, (_, i) => {
    const p = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0x9a8f84, depthWrite: false, transparent: true, opacity: 0, toneMapped: false }));
    p.userData.t = i / 9; p.visible = false; scene.add(p);
    return p;
  });

  // a koppintás helye a gépen: rövid fényfolt
  const mark = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0xffb050, blending: T.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, toneMapped: false })); mark.visible = false; mark.renderOrder = 9; scene.add(mark); let markT = 0;

  const now = { az: 38, el: 9, near: 0, rpm: 0, yaw: 0, s: 0, arm: 0, door: 0, xr: 0 }, want = { ...now, rpm: calm ? 0 : 10 };   // arm: páncélhüvely zárva, door: ajtó nyitva, xr: röntgenkép (0…1)
  const S = { now, want, auto: !calm, lap: 0, vaz: 0, held: false, fr: { n: 0, s: 0, j: 0 }, onFrame: null, dirty: true, insets: { top: 60, bottom: 60 } };
  let W = 1, H = 1, dpr = 1, cap = Math.min(2, self.devicePixelRatio || 1), ph = .35, wind = 0, heat = 0, smooth = 0, count = 0;

  function size() {
    const b = canvas.parentElement.getBoundingClientRect();
    W = Math.max(1, Math.round(b.width)); H = Math.max(1, Math.round(b.height)); dpr = cap;
    r.setPixelRatio(dpr); r.setSize(W, H, false);
    cam.aspect = W / H; cam.fov = 2 * Math.atan(Math.tan(18 * RAD) * clamp(.86 / cam.aspect, 1, 1.5)) / RAD; S.dirty = true;
  }

  /* kamera: távol a teljes gép befér a képbe minden irányból; közel a néző a gép mellett, annak körvonalát követve jár */
  const dir = new T.Vector3(), right = new T.Vector3(), up = new T.Vector3(), tgt = new T.Vector3(), pos = new T.Vector3(), v = new T.Vector3(), eye = new T.Vector3(), at = new T.Vector3(), gap = new T.Vector3();
  const RIM = (({ X0, X1, COL }) => outline(X0 + PIVOT, X1 + PIVOT, COL[1] + PIVOT))(data.skin.JKT);
  function look() {
    const a = now.az * RAD, e = now.el * RAD, c = Math.cos(a), d = Math.sin(a), ce = Math.cos(e), se = Math.sin(e), k = moves.k;
    dir.set(c * ce, se, d * ce); right.set(d, 0, -c); up.set(-c * se, ce, -d * se);
    const top = k.hull + mix(4.55, 2.65, k.mast), ty = Math.tan(cam.fov * RAD / 2), tx = ty * cam.aspect * .93, vy = ty * (H - S.insets.top - S.insets.bottom) / H * .96, jc = Math.cos(now.yaw * RAD), js = Math.sin(now.yaw * RAD);
    // a körvonal minden pontja beférjen: balra, jobbra, fel és le mennyi távolság kellene; a kép közepe a két szélső közé kerül
    tgt.set(MID, top / 2, 0); let l = 0, q = 0, u = 0, w = 0;
    for (let i = 0; i < RIM.length; i += 4) {
      const t = RIM[i + 3], x = RIM[i], y = RIM[i + 1], f = x > 0;    // az elülső rész a csuklóval együtt fordul
      v.set(f ? jc * x + js * y : x, RIM[i + 2] + (t > 1 ? top : t ? 0 : k.hull), f ? jc * y - js * x : y).sub(tgt);
      const z = v.dot(dir), a = v.dot(right) / tx, b = v.dot(up) / vy; l = Math.max(l, z - a); q = Math.max(q, z + a); w = Math.max(w, z - b); u = Math.max(u, z + b);
    }
    const far = Math.max(l + q, u + w) / 2; tgt.addScaledVector(right, (q - l) / 2 * tx).addScaledVector(up, (u - w) / 2 * vy);
    const n = now.near, m = n * n * (3 - 2 * n) * .5 + n * .5;
    pos.copy(dir).multiplyScalar(far).add(tgt);
    at.set(MID + c * 5.2, mix(k.hull + .1, 3.1, .25), 0); const rr = Math.hypot(c * 5.3, d * 7.4) + Math.max(0, se) * 4.2;
    eye.copy(dir).multiplyScalar(rr).add(at);
    pos.lerp(eye, m); tgt.lerp(at, m); pos.y = Math.max(.45, pos.y);
    cam.position.copy(pos); cam.lookAt(tgt);
    cam.setViewOffset(W, H, 0, (S.insets.bottom - S.insets.top) / 2, W, H);
    cam.updateMatrixWorld(); hall.look(pos);
  }

  /* a padlóárnyék téglalapjai a gép állásából */
  function shade() {
    const k = moves.k, y = now.yaw * RAD, c = Math.cos(y), d = Math.sin(y);
    const put = (i, x, z, hx, hz, h, turn, str = .86) => {
      const X = turn ? c * x + d * z : x, Z = turn ? c * z - d * x : z;
      hall.box[i].set(X, Z, hx, hz); hall.rot[i].set(turn ? c : 1, turn ? -d : 0, .14 + h * .62, str / (1 + h * .34));
    };
    const belly = k.hull - 1.77, low = k.hull - k.axle - .6;
    put(0, -4.7, 0, 4.0, 1.95, belly); put(1, 1.9, 0, 1.9, 1.9, belly, true); put(2, 4.1, 0, 1.2, 1.6, k.hull - 1.9, true);
    for (const [i, q] of [[3, -1], [4, 1]]) put(i, -3.875, q * k.y, 2.35, .34, low, false, .8);
    for (const [i, q] of [[5, -1], [6, 1]]) put(i, 1.94, q * k.y, 1.4, .34, low, true, .8);
  }

  function lights(dt) {
    const x = now.rpm / RANGE.rpm[1], k = moves.k; heat += (x * x - heat) * Math.min(1, dt * .9);
    hot.emissiveIntensity = heat * .85; hot.color.copy(hotc).multiplyScalar(1 - .85 * Math.min(1, heat * 2.5));   // sötétebb alapon narancs az izzás, nem rózsaszín
    MAT.slit.emissiveIntensity = mix(.02, 1.1, k.slit); IN.ember.emissiveIntensity = .12 + heat * 5;
    if (mark.visible) { markT += dt; mark.material.opacity = Math.max(0, 1 - markT / .9); mark.scale.setScalar(.35 + markT * 1.1); mark.visible = markT < .9; }
    for (const f of flares) {
      f.getWorldPosition(v); const g = gap.copy(v).sub(cam.position), len = g.length(), face = Math.max(0, -(g.x * Math.cos(now.yaw * RAD) - g.z * Math.sin(now.yaw * RAD)) / len);
      const on = f.parent === N.pod ? k.lamp : 1 - k.door; f.scale.setScalar(.35 + 2.1 * face * face); f.material.opacity = (.05 + .75 * face * face * face) * on; f.visible = on > .02;
    }
    if (puffs.length) {
      N.chim.getWorldPosition(v); const live = 1 - k.eng;
      for (const p of puffs) {
        p.userData.t = (p.userData.t + dt * .16) % 1; const t = p.userData.t;
        p.visible = live > .05; p.position.set(v.x + CHIM[0] - t * 1.5, v.y + CHIM[1] + t * 2.6, -CHIM[2] + v.z + Math.sin(t * 5 + p.id) * .16);
        p.scale.setScalar(.45 + t * 2.1); p.material.opacity = .20 * live * Math.min(1, t * 6) * (1 - t);
      }
    }
  }
  // a kémény szája a saját csomópontjában
  const box = new T.Box3(); N.chim.children[0].children.forEach(o => box.union(o.geometry.boundingBox));
  const q = N.chim.children[0].scale.x, CHIM = [(box.min.x + box.max.x) / 2 * q, box.max.z * q, (box.min.y + box.max.y) / 2 * q];

  const ease = (k, dt, f, eps) => { const d = want[k] - now[k]; if (!d) return false; now[k] = Math.abs(d) < eps ? want[k] : now[k] + d * (1 - Math.exp(-dt * f)); return true; };
  /* kapcsoló: egyenletesen halad a két állása között, „kevesebb mozgás” mellett azonnal vált */
  const turn = (k, to, d) => { const e = to - now[k]; if (!e) return false; now[k] = calm || Math.abs(e) <= d ? to : now[k] + Math.sign(e) * d; return true; };
  let last = 0, posed = false, off = false, was = false;          // was: az előző képkocka is rajzolt, a kettő közti idő mérhető (S.fr: a játék hibajelentéséhez)
  function step(dt) {
    let ch = S.dirty;
    if (S.auto) { const d = dt * 10; want.az += d; S.lap += d; if (S.lap >= 360) S.auto = false; }
    else if (!S.held && Math.abs(S.vaz) > 1) { want.az += S.vaz * dt; S.vaz *= Math.exp(-dt * 3.2); }
    if (want.az >= 360 && now.az >= 359.9) { want.az -= 360; now.az -= 360; } if (want.az < 0) { want.az += 360; now.az += 360; }
    for (const [k, f, e] of [['az', 11, .01], ['el', 11, .01], ['near', 9, .0005], ['rpm', 2.2, .02]]) ch = ease(k, dt, f, e) || ch;
    // a futómű és a csukló a valódi gép tempójában mozdul
    const go = (k, rate, f) => { const d = want[k] - now[k]; if (!d) return false; const q = clamp(d * (1 - Math.exp(-dt * f)), -rate * dt, rate * dt); now[k] = Math.abs(d) < rate * .002 ? want[k] : now[k] + q; return true; };
    // sorrend, mint a játékban: előbb a futómű aknaajtaja zár, utána a hüvely; visszafelé fordítva
    const hold = now.arm > 0 && want.s < now.s, a = !hold && go('s', .30, 7), b = go('yaw', 26, 7);
    if (a || b || !posed) { moves.pose(now.s, now.yaw * RAD); JK.pose(now.yaw * RAD, moves.k.hull); shade(); r.shadowMap.needsUpdate = true; posed = ch = true; }
    // a hüvely csak zárt búvárajtónál csúszik, a röntgenkép csak hüvely nélkül és zárt ajtónál indul
    const armed = want.arm && want.s > .98 && !now.xr && moves.k.door >= data.skin.JKT.DOOR ? 1 : 0, slide = now.arm !== armed;
    const p = !now.door && turn('arm', armed, dt / data.skin.JKT.MOVE_S), d = turn('door', now.xr > 0 || slide ? 0 : want.door, .45 * dt), x = turn('xr', want.xr && !now.arm && !now.door ? 1 : 0, .8 * dt);
    if (p) { JK.set(now.arm); moves.steer(now.yaw * RAD, now.arm); }
    if (d) PAN.move(now.door); if (p || d) r.shadowMap.needsUpdate = true;
    if (x && XR.set(now.xr)) r.shadowMap.needsUpdate = true;
    if (p || d || x) { IN.show(now.xr > 0, now.door > 0 && !now.xr); IN.fly.visible = now.xr > 0; ch = true; }
    if (now.rpm > .05) { ph += now.rpm * Math.PI / 30 * dt; ch = true; }
    if (now.xr > 0 && !calm && (now.rpm > .05 || IN.home)) { IN.flow(dt, loosen(mined(advance(now.rpm))) * clamp(now.s * 2 - 1, 0, 1)); ch = true; }   // csak fúró állásban van mit kivájni, a behúzódás végén indul be
    if (ch && now.xr > 0) { IN.spin(ph); IN.grains(now.yaw * RAD); }
    if (mark.visible) ch = true;
    if (!calm) { wind += dt * .9; }
    if (ch) moves.spin(ph % (Math.PI * 2 * 5), wind, IN.aug);
    return ch || (puffs.length > 0 && moves.k.eng < .95 && !S.idle);
  }
  /* ha a készülék nem bírja, előbb a felbontás csökken */
  function govern(dt) {
    if (dt > .2) return; smooth = smooth ? smooth * .95 + dt * .05 : dt;
    if (++count > 45 && smooth > .027 && cap > 1) { cap = Math.max(1, cap - .35); count = 0; smooth = 0; size(); }
  }
  function render(dt = 0) { look(); lights(dt); r.render(scene, cam); S.dirty = false; if (S.onFrame) S.onFrame(); }
  function frame(t) {
    if (off) return;
    requestAnimationFrame(frame); const raw = (t - last) / 1000, dt = clamp(raw, 0, .05); last = t;   // az első képkocka ideje a start elé is eshet
    if (step(dt)) { render(dt); if (!S.fixed) govern(raw); if (was && raw < 1) { S.fr.n++; S.fr.s += raw; if (raw > .05) S.fr.j++; } was = true; } else { count = 0; was = false; }
  }
  /* melyik részre koppintottak (x, y: -1…1 a képen); csak áttetsző gépen */
  S.pick = (x, y) => {
    if (!(now.xr > .5)) return null; const h = moves.k.hull; v.set(x, y, .5).unproject(cam).sub(cam.position).normalize(); eye.set(v.x, -v.z, v.y); at.set(cam.position.x, -cam.position.z, cam.position.y - h);
    const k = IN.pick(at, eye, now.yaw * RAD, (1 - moves.k.eng) * 1.69, gap); if (k && !calm) { mark.position.set(gap.x, gap.z + h, -gap.y); mark.visible = true; markT = 0; S.dirty = true; } return k;
  };
  /* az árnyalók előre elkészülnek, hogy az első kapcsoláskor ne akadjon meg a kép */
  S.warm = () => { const undo = XR.warm(); try { if (r.compileAsync) r.compileAsync(scene, cam).catch(() => {}); } finally { undo(); } };
  Object.assign(S, { PAN, XR, IN, JK, LV, GT, size, step, render, renderer: r, scene, cam, sun, cast, hall, moves, start() { size(); last = performance.now(); requestAnimationFrame(frame); },
    free() { off = true; r.dispose(); r.forceContextLoss(); } });   // a játék ablakának bezárásakor: a videokártya memóriája azonnal felszabadul
  new ResizeObserver(() => { size(); }).observe(canvas.parentElement);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); });
  canvas.addEventListener('webglcontextrestored', () => { scene.environment = reflections(r, tex); r.shadowMap.needsUpdate = true; S.dirty = true; });
  return S;
}
