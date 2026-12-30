/* Indítás, nyelv, csúszkák és ujjmozdulatok. Önálló oldalként és a játék ablakában (ui/screens/walk.js) is ez fut. */
import { TEXT, WEB } from './text.js';
import { download, image, parse, unpack } from './glb.js';
import * as T from '../vendor/three.medve.js';
import { stage, RANGE } from './stage.js';
import { gamedata } from './level.js';

const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* mentés nélkül is működik */ } } };

/* ---- a játék ablakában a nyelv, a szótár és a különleges írásjegyek betűi a játéktól jönnek ---- */
const G = document.documentElement.classList.contains('jatek') ? parent : null;
if (G) {
  const tr = v => typeof v === 'string' ? G.T(v) : typeof v === 'function' ? n => G.T(v(n)) : Array.isArray(v) ? v.map(tr) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, tr(x)]));
  // a játék műszerein a fordulatszám minden nyelven rpm; a csukló szögét nyíl mutatja, mert a szó sok nyelven nem férne ki
  TEXT.jatek = { ...tr(TEXT.hu), rpm: n => n + ' rpm', jointL: n => '← ' + n + '°', jointR: n => n + '° →', jointC: '0°' };
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '../ui/theme/fonts-lang.css'; document.head.append(css);
  addEventListener('keydown', e => { if (e.key === 'Escape') G.WLK.close(); });
}

/* ---- nyelv: a link végén #en vagy #hu, a korábbi választás, végül a böngésző nyelve ---- */
const hash = location.hash.slice(1), saved = store.get('medve3d-lang');
let lang = G ? 'jatek' : TEXT[hash] ? hash : TEXT[saved] ? saved : (navigator.language || 'hu').toLowerCase().startsWith('hu') ? 'hu' : 'en', S = null, model = null, part = '', miss = '';   // miss: '' | 'net' (megszakadt letöltés) | 'fail' (nem indul a 3D)

const code = () => G ? G.I18N.lang : lang;

function words() {
  const t = TEXT[lang], d = document;
  d.documentElement.lang = code(); d.documentElement.classList.add('kesz'); d.title = t.name + (lang === 'hu' ? ' körbejárása' : ' walkaround');
  $('name').textContent = t.name; $('play').textContent = t.play; $('loadt').textContent = t[miss || 'load']; $('again').textContent = t.again;
  $('lang').textContent = t.other; $('lang').setAttribute('aria-label', t.otherName); $('lang').lang = lang === 'hu' ? 'en' : 'hu'; $('stage').setAttribute('aria-label', t.stage);
  for (const [id, k] of [['az', 'walk'], ['el', 'height'], ['near', 'near'], ['rpm', 'drill'], ['yaw', 'joint'], ['s', 'gear']]) d.querySelector(`label[for=${id}]`).textContent = t[k];
  $('reset').lastElementChild.textContent = t.reset; if (!G) d.querySelector('label[for=lv]').textContent = WEB[lang].level; for (const [id, k] of [['arm', 'arm'], ['door', 'hatch'], ['xr', 'inner']]) $(id).lastElementChild.textContent = t[k];
  // a második szó szűk helyen elmarad: „Jobb oldal” -> „Jobb”
  d.querySelectorAll('.marks button').forEach((b, i) => {
    const [w, ...rest] = [t.front, t.right, t.back, t.left, t.front][i].split(' '), e = d.createElement('span');
    e.textContent = rest.length ? ' ' + rest.join(' ') : ''; b.replaceChildren(w, e);
  });
  part = '';
  if (model) { model.materials.plate.map = model.images[code() === 'hu' ? 'plate_hu' : 'plate_en']; if (S) S.dirty = true; }
  if (S) show();
  fit();
}
$('lang').onclick = () => { lang = lang === 'hu' ? 'en' : 'hu'; store.set('medve3d-lang', lang); words(); };

/* ---- csúszkák: [azonosító, állapot -> érték, érték -> állapot] ---- */
const [e0, e1] = RANGE.el;
const SL = [
  ['az', s => s.az, v => v],
  ['el', s => (s.el - e0) / (e1 - e0) * 100, v => e0 + (e1 - e0) * v / 100],
  ['near', s => s.near * 100, v => v / 100],
  ['rpm', s => s.rpm, v => v],
  ['yaw', s => -s.yaw, v => -v],
  ['s', s => s.s * 100, v => v / 100],
];
let active = '';
for (const [id, , set] of SL) {
  const e = $(id);
  e.addEventListener('pointerdown', () => { active = id; }); for (const n of ['pointerup', 'pointercancel']) e.addEventListener(n, () => { active = ''; }); e.addEventListener('blur', () => { active = ''; });
  e.addEventListener('input', () => { if (!S) return; S.auto = false; S.vaz = 0; S.want[id] = set(+e.value); if (id === 's' && S.want.arm && S.want.s < .99) { S.want.arm = 0; back = null; } show(); });
}
/* a fejlesztési szint: a játékból a saját gépé, az önálló oldalon választható */
let level = 0, data = null, leveled = 0;
$('lv').addEventListener('input', () => { level = +$('lv').value - 1; leveled = performance.now() + 6000; if (S) { S.LV.set(level, level); S.auto = false; show(); } });
const START = { az: 38, el: 9, near: 0, rpm: calm ? 0 : 10, yaw: 0, s: 0, arm: 0, door: 0, xr: 0 };
$('reset').onclick = () => { if (!S) return; Object.assign(S.want, START); if (S.now.az > 218) S.want.az += 360; S.auto = false; S.vaz = 0; back = picked = null; if (!G) { level = leveled = 0; $('lv').value = 1; S.LV.set(0, 0); } show(); };
document.querySelectorAll('.marks button').forEach(b => { b.onclick = () => { if (!S) return; S.auto = false; S.vaz = 0; S.want.az = +b.dataset.az; show(); }; });
$('desk').onsubmit = e => e.preventDefault();

/* ---- kapcsolók: a páncél és az ajtó együtt is élhet; a páncél és a belső nézet kizárja egymást, és mindkettő fúró állásba húzza a gépet ---- */
const SIDE = { arm: [62, 14, null], door: [74, 5, .55], xr: [78, 8, null] };       // honnan látszik jól: irány (a túloldalról a tükörképe), magasság, közelség
let back = null, picked = null, since = 0;                                         // back: a páncél vagy a belső nézet előtti futómű és fordulat; picked: [koppintott rész, meddig látszik]
function turnTo([a, el, near]) {
  const w = S.want, n = w.az % 360, b = n > 180 ? 360 - a : a; w.az += (b - n + 540) % 360 - 180; w.el = el; if (near != null) w.near = Math.max(w.near, near); S.auto = false; S.vaz = 0;
}
function flip(id, on) {
  const w = S.want; w[id] = on ? 1 : 0; picked = null; since = performance.now(); S.auto = false;
  if (id !== 'door' && on) { w.arm = +(id === 'arm'); w.xr = +(id === 'xr'); back = back || { s: w.s, rpm: w.rpm }; w.s = 1; w.rpm = back.rpm; if (w.xr) { w.door = 0; if (!calm) w.rpm = Math.max(w.rpm, 24); } }
  else { if (on) w.xr = 0; if (back && !w.arm && !w.xr) { Object.assign(w, back); back = null; } }
  if (on) turnTo(SIDE[id]); S.dirty = true; show();
}
for (const id in SIDE) $(id).onclick = () => { if (S) flip(id, !S.want[id]); };

/* ---- szűk helyen a feliratok kisebb betűvel férnek el; amelyik még úgy sem, annak az értéke elmarad ---- */
const SMALL = .84;
function fit() {
  const t = TEXT[lang], d = $('desk'), V = { el: [t.deg(88)], near: ['100%'], rpm: [t.stop, t.rpm(60)], yaw: [t.jointL(22), t.jointR(22), t.jointC], s: [t.surface, t.drilling] };
  const box = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
  d.style.setProperty('--f', 1); d.style.setProperty('--m', 1);
  let f = 1, m = 1;
  for (const id in V) {
    const o = $(id + '-o'), c = o.parentNode, was = o.textContent; c.classList.remove('only');
    const w = Math.max(...V[id].map(v => { o.textContent = v; return box(o).width; })); o.textContent = was;
    const k = (c.clientWidth - 8) / (box(c.firstElementChild).width + w);
    if (k < SMALL) c.classList.add('only'); else f = Math.min(f, k);
  }
  // az irányok: az első balra, az utolsó jobbra zárt, a többi középre; a kiválasztott félkövér, ezért mind úgy mérve
  const B = [...d.querySelectorAll('.marks button')], on = B.map(b => b.classList.contains('on')), mid = r => (r.left + r.right) / 2;
  B.forEach(b => b.classList.add('on')); const M = B.map(box); B.forEach((b, i) => b.classList.toggle('on', on[i]));
  for (let i = 1; i < 5; i++) {
    const a = M[i - 1], b = M[i], first = i === 1, last = i === 4;
    m = Math.min(m, ((last ? b.right : mid(b)) - (first ? a.left : mid(a)) - 6) / (a.width / (first ? 1 : 2) + b.width / (last ? 1 : 2)));
  }
  // a kapcsolók felirata egy vagy két sorban: addig kisebb, amíg mindhárom elfér
  const Q = [...d.querySelectorAll('.sw span')], tight = s => s.scrollWidth > s.clientWidth + 1 || s.scrollHeight > 40; let q = 1; d.style.setProperty('--q', q);
  while (q > .7 && Q.some(tight)) d.style.setProperty('--q', q = Math.round(q * 100 - 5) / 100);
  d.style.setProperty('--rw', $('reset').offsetWidth + 'px');
  d.style.setProperty('--f', f); d.style.setProperty('--m', Math.max(m, SMALL));
}
addEventListener('resize', fit); if (document.fonts) document.fonts.addEventListener('loadingdone', fit);

/* melyik alkatrész előtt áll a néző */
function seen() {
  const t = performance.now(), w = S.want; if (picked && t < picked[1]) return picked[0];
  if (!G && t < leveled) return 'level';
  if (w.xr) return t - since < 7000 ? 'inner' : S.IN.home ? 'home' : S.IN.stage === 'full' ? 'full' : 'hold';
  if (w.door) return 'door'; if (w.arm) return 'arm';
  const n = S.now, a = (n.az % 360 + 360) % 360;
  if (n.s > .04 && n.s < .96 || S.want.s !== n.s) return 'gear';
  if (n.el > 48) return n.s < .5 ? 'boiler' : 'steer';
  return ['bit', 'grind', 'door', 'engine', 'tail', 'screw', 'oxygen', 'steer'][Math.floor((a + 22.5) / 45) % 8];
}
const fill = (e, p) => {   // a réz sáv a gombig ér; a csuklónál középről indul
  if (e.id !== 'yaw') { e.style.setProperty('--p', p); return; }
  e.className = 'mid'; e.style.setProperty('--a', Math.min(p, .5)); e.style.setProperty('--w', Math.abs(p - .5));
};
for (const id of ['lv', ...SL.map(q => q[0])]) { const e = $(id); fill(e, (e.value - e.min) / (e.max - e.min)); }   // betöltés közben is a helyén áll
const named = () => { const n = data.col.MAT[level].n[lang === 'hu' ? 0 : 1]; return [WEB[lang].nth(level + 1), n[0].toUpperCase() + n.slice(1) + '.']; };
let was = '';
function show() {
  const t = TEXT[lang], w = S.want, n = S.now;
  for (const [id, get] of SL) {
    const e = $(id), v = Math.round(get(id === 'az' ? n : w));
    if (active !== id && (id === 'az' ? (e.value - v) % 360 : e.value - v)) e.value = v;   // 0° és 360° ugyanaz: a gomb nem ugrik a másik végre
    fill(e, (+e.value - e.min) / (e.max - e.min));
  }
  const side = Math.round((n.az % 360 + 360) % 360 / 90) % 4, y = Math.round(-w.yaw), k = [side, y, Math.round(w.rpm), Math.round(w.s * 100), Math.round(w.el), Math.round(w.near * 100), $('az').value, level, w.arm, w.door, w.xr, lang].join();
  if (k !== was) {
    was = k;
    $('az-o').textContent = $('az').value + '°';
    if (!G) { $('lv-o').textContent = level + 1; fill($('lv'), level / 9); }
    $('el-o').textContent = t.deg(Math.round(w.el)); $('near-o').textContent = Math.round(w.near * 100) + '%';
    $('rpm-o').textContent = w.rpm < .5 ? t.stop : t.rpm(Math.round(w.rpm));
    $('yaw-o').textContent = y ? y > 0 ? t.jointR(y) : t.jointL(-y) : t.jointC;
    $('s-o').textContent = w.s < .02 ? t.surface : w.s > .98 ? t.drilling : Math.round(w.s * 100) + '%';
    document.querySelectorAll('.marks button').forEach((b, i) => b.classList.toggle('on', i === side || i === 4 && !side));
    for (const id in SIDE) $(id).setAttribute('aria-pressed', !!w[id]);
  }
  const p = seen(), id = p + (p === 'level' ? level : '');
  if (id !== part) {
    const first = !part; part = id; const box = $('part');
    const put = () => { const [a, b] = part.startsWith('level') ? named() : TEXT[lang].parts[part]; box.children[0].textContent = a; box.children[1].textContent = b; box.classList.remove('swap'); };
    if (first || calm) put(); else { box.classList.add('swap'); clearTimeout(box.t); box.t = setTimeout(put, 180); }
  }
}

/* ---- ujj és egér a képen: húzás = körbejárás és magasság, két ujj vagy görgő = közelség ---- */
function touch(cv) {
  const P = new Map(); let gap = 0, t0 = 0, tap = null;
  const spread = () => { const [a, b] = [...P.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY }); S.auto = false; S.held = true; S.vaz = 0; t0 = e.timeStamp; tap = P.size === 1 ? [e.clientX, e.clientY, t0] : null; if (P.size === 2) gap = spread(); });
  cv.addEventListener('pointermove', e => {
    const p = P.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (P.size === 1) {
      const q = 210 / Math.max(320, cv.clientWidth), dt = Math.max(4, e.timeStamp - t0) / 1000; t0 = e.timeStamp;
      S.want.az -= dx * q; S.vaz = S.vaz * .6 - dx * q / dt * .4; S.want.el = clamp(S.want.el + dy * .22, ...RANGE.el);
    } else if (P.size === 2) { const g = spread(); S.want.near = clamp(S.want.near + (g - gap) / 260, 0, 1); gap = g; }
  });
  // rövid koppintás: a nyitott vagy áttetsző gépen megnevezi az eltalált részt
  cv.addEventListener('pointerup', e => {
    if (!tap || e.timeStamp - tap[2] > 450 || Math.hypot(e.clientX - tap[0], e.clientY - tap[1]) > 9) return;
    const b = cv.getBoundingClientRect(), k = S.pick((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); if (k) { picked = [k, performance.now() + 9000]; S.dirty = true; show(); }
  });
  const end = e => { P.delete(e.pointerId); if (e.timeStamp - t0 > 80 || calm) S.vaz = 0; S.vaz = clamp(S.vaz, -220, 220); S.held = P.size > 0; };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  $('stage').addEventListener('wheel', e => { e.preventDefault(); S.auto = false; S.want.near = clamp(S.want.near - e.deltaY * (e.deltaMode ? .03 : .0011), 0, 1); }, { passive: false });
}

/* ---- betöltés: a haladás a valóban megérkezett bájtokból ---- */
const FILES = [[$('stage').dataset.model, +$('stage').dataset.size], ['img/fal.webp', 132510], ['img/padlo.webp', 22608], ['img/padlo_ki.webp', 22260]];
const ALL = FILES.reduce((a, f) => a + f[1], 0);
async function boot() {
  miss = ''; $('load').classList.remove('fail'); $('again').hidden = true; words();
  let got = 0;
  const bytes = n => { got += n; const p = Math.min(99, Math.floor(got / ALL * 100)); document.querySelector('.bar i').style.width = p + '%'; $('loadn').textContent = p + '%'; document.querySelector('.bar').setAttribute('aria-valuenow', p); };
  bytes(0);
  try {
    const probe = document.createElement('canvas').getContext('webgl2'); if (!probe) throw new Error('webgl2');
    const ext = probe.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext();
    const [glb, ...pics] = await Promise.all(FILES.map(([u]) => download(u, bytes)));
    const tex = await Promise.all(pics.map(async b => { const i = await image(new Blob([b], { type: 'image/webp' }), true), t = new T.Texture(i); t.flipY = !(self.ImageBitmap && i instanceof ImageBitmap); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t; }));
    data = await gamedata(G);
    model = await parse(FILES[0][0].endsWith('.json') ? unpack(glb) : glb, 8);
    S = stage($('cv'), model, { wall: tex[0], near: tex[1], far: tex[2], wallFill: 1 }, calm, data); if (G) S.LV.set(...G.WLK.lv()); else S.LV.set(level, level);
    self.MEDVE = S;                                   // a képkészítő és ellenőrző eszközöknek
    const inset = () => { S.insets.top = document.querySelector('header').offsetHeight * .8; S.insets.bottom = $('part').offsetHeight - 30; S.dirty = true; };
    new ResizeObserver(inset).observe($('part')); inset(); S.onFrame = show; words(); touch($('cv')); S.start();
    requestAnimationFrame(() => requestAnimationFrame(() => { $('cv').classList.add('on'); $('load').classList.add('off'); setTimeout(() => { if (S) S.warm(); }, 900); }));
  } catch (e) {
    console.error(e); miss = e.net ? 'net' : 'fail'; $('load').classList.add('fail'); $('again').hidden = !e.net; $('loadt').textContent = TEXT[lang][miss];
  }
}
$('again').onclick = boot; addEventListener('online', () => { if (miss === 'net') boot(); });
boot();
