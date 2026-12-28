/* A gép modelljének betöltője: glTF 2.0 (.glb), egész számú csúcsadatokkal, meshopt tömörítéssel, WebP képekkel.
   Csak azt tudja, amit a model/medve.web.glb használ. */
import * as T from '../vendor/three.medve.js';

/* Letöltés valódi előrejelzéssel: a haladás a megérkezett bájtokból számol. Megszakadt vagy 15 mp-ig néma kapcsolatnál még kétszer próbálja. */
async function once(url, onBytes) {
  const stop = new AbortController();
  let t = 0, n = 0;
  const alive = () => { clearTimeout(t); t = setTimeout(() => stop.abort(), 15000); };
  try {
    alive();
    const r = await fetch(url, { signal: stop.signal });
    if (!r.ok) throw new Error(String(r.status));
    if (!r.body || !r.body.getReader) { const b = await r.arrayBuffer(); onBytes(b.byteLength); return b; }
    const rd = r.body.getReader(), parts = [];
    for (;;) {
      const { done, value } = await rd.read();
      if (done) break;
      alive(); parts.push(value); n += value.length; onBytes(value.length);
    }
    const out = new Uint8Array(n);
    let o = 0;
    for (const p of parts) { out.set(p, o); o += p.length; }
    return out.buffer;
  } catch (e) { onBytes(-n); throw e; } finally { clearTimeout(t); }
}
export async function download(url, onBytes) {
  for (let k = 0; ; k++) {
    try { return await once(url, onBytes); } catch (e) {
      if (k === 2) throw Object.assign(new Error(url + ': ' + e.message), { net: true });
      await new Promise(q => setTimeout(q, k ? 2100 : 700));
    }
  }
}

/* Ahol a tárhely nem ad ki .glb fájlt, ott a modell szöveges csomagban jön: base64 darabok listája. */
export function unpack(buf) {
  const parts = JSON.parse(new TextDecoder().decode(buf)).map(s => Uint8Array.fromBase64 ? Uint8Array.fromBase64(s) : Uint8Array.from(atob(s), c => c.charCodeAt(0)));
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out.buffer;
}

/* A gyors kibontó WebAssembly; ahol az oldal nem futtathat ilyet, a tiszta JavaScript-változat dolgozik. */
async function decoder() {
  try {
    const m = await import('../vendor/meshopt_decoder.js');
    if (!m.MeshoptDecoder.supported) throw 0;
    await m.MeshoptDecoder.ready;
    return m.MeshoptDecoder;
  } catch (e) {
    return (await import('../vendor/meshopt_decoder_reference.js')).MeshoptDecoder;
  }
}

export async function image(blob, flip) {
  if (self.createImageBitmap) try { return await createImageBitmap(blob, { imageOrientation: flip ? 'flipY' : 'from-image' }); } catch (e) { /* tovább az img-vel */ }
  const u = URL.createObjectURL(blob), i = new Image();
  i.src = u;
  await i.decode();
  URL.revokeObjectURL(u);
  return i;
}

const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const ARR = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const NAME = { POSITION: 'position', NORMAL: 'normal', TEXCOORD_0: 'uv', TEXCOORD_1: 'uv1', COLOR_0: 'color' };

/* -> {root, nodes: név -> Object3D, materials: név -> anyag, images: név -> textúra, extras} */
export async function parse(buf, aniso) {
  const dv = new DataView(buf), len = dv.getUint32(12, true);
  const J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, len))), bin = 28 + len;
  const D = await decoder();

  // csúcsadatok kibontása
  const views = J.bufferViews.map(v => {
    const x = v.extensions && v.extensions.KHR_meshopt_compression;
    if (!x) return new Uint8Array(buf, bin + (v.byteOffset || 0), v.byteLength);
    const out = new Uint8Array(x.count * x.byteStride);
    D.decodeGltfBuffer(out, x.count, x.byteStride, new Uint8Array(buf, bin + x.byteOffset, x.byteLength), x.mode, x.filter);
    return out;
  });
  const slice = i => {
    const a = J.accessors[i], v = J.bufferViews[a.bufferView], u = views[a.bufferView], A = ARR[a.componentType];
    const st = v.byteStride || 0, n = SIZE[a.type], el = st ? st / A.BYTES_PER_ELEMENT : n;
    return { a, n, el, d: new A(u.buffer, u.byteOffset + (a.byteOffset || 0), a.count * el) };
  };
  const attr = i => {
    const { a, n, el, d } = slice(i);
    return el === n ? new T.BufferAttribute(d, n, !!a.normalized) : new T.InterleavedBufferAttribute(new T.InterleavedBuffer(d, el), n, 0, !!a.normalized);
  };

  // képek és textúrák
  const pics = await Promise.all(J.images.map(i => image(new Blob([views[i.bufferView]], { type: i.mimeType }))));
  const images = {};
  const texture = (t, srgb) => {
    const src = J.textures[t.index].extensions.EXT_texture_webp.source, s = J.samplers[J.textures[t.index].sampler], key = J.images[src].name;
    if (images[key]) return images[key];
    const x = images[key] = new T.Texture(pics[src]), sc = t.extensions && t.extensions.KHR_texture_transform;
    x.flipY = false; x.anisotropy = aniso; x.needsUpdate = true;
    x.wrapS = x.wrapT = s.wrapS === 10497 ? T.RepeatWrapping : T.ClampToEdgeWrapping;
    if (srgb) x.colorSpace = T.SRGBColorSpace;
    if (sc) x.repeat.fromArray(sc.scale);
    x.channel = t.texCoord || 0;
    return x;
  };
  const materials = {};
  const mats = J.materials.map(m => {
    const p = m.pbrMetallicRoughness, x = materials[m.name] = new T.MeshStandardMaterial({ name: m.name });
    x.color.setRGB(p.baseColorFactor[0], p.baseColorFactor[1], p.baseColorFactor[2], T.LinearSRGBColorSpace);
    x.metalness = p.metallicFactor; x.roughness = m.extras && m.extras.rough || p.roughnessFactor;
    if (p.baseColorTexture) x.map = texture(p.baseColorTexture, true);
    if (p.metallicRoughnessTexture) x.metalnessMap = x.roughnessMap = texture(p.metallicRoughnessTexture);
    if (m.normalTexture) { x.normalMap = texture(m.normalTexture); x.normalScale.setScalar(m.normalTexture.scale == null ? 1 : m.normalTexture.scale); }
    if (m.occlusionTexture) x.aoMap = texture(m.occlusionTexture);
    if (m.emissiveFactor) x.emissive.setRGB(...m.emissiveFactor, T.LinearSRGBColorSpace);
    const e = m.extensions && m.extensions.KHR_materials_emissive_strength;
    if (e) x.emissiveIntensity = e.emissiveStrength;
    return x;
  });
  // a másik nyelvű névtábla képe
  const en = J.images.findIndex(i => i.name === 'plate_en');
  if (en >= 0) texture({ index: J.textures.findIndex(t => t.extensions.EXT_texture_webp.source === en), extensions: J.materials.find(m => m.name === 'plate').pbrMetallicRoughness.baseColorTexture.extensions }, true);

  // hálók és csomópontok
  const meshes = J.meshes.map(m => m.primitives.map(p => {
    const g = new T.BufferGeometry();
    for (const k in p.attributes) if (k !== 'TEXCOORD_0' || p.attributes.TEXCOORD_1 !== p.attributes.TEXCOORD_0) g.setAttribute(NAME[k], attr(p.attributes[k]));
    g.setIndex(new T.BufferAttribute(slice(p.indices).d, 1));
    const { min, max } = J.accessors[p.attributes.POSITION];
    g.boundingBox = new T.Box3(new T.Vector3(...min), new T.Vector3(...max));
    g.boundingSphere = g.boundingBox.getBoundingSphere(new T.Sphere());
    if (p.attributes.COLOR_0 != null) mats[p.material].vertexColors = true;
    return [g, mats[p.material]];
  }));
  const nodes = {};
  const build = i => {
    const n = J.nodes[i], o = new T.Object3D();
    if (n.name) { o.name = n.name; nodes[n.name] = o; }
    if (n.translation) o.position.fromArray(n.translation);
    if (n.rotation) o.quaternion.fromArray(n.rotation);
    if (n.scale) o.scale.fromArray(n.scale);
    if (n.mesh != null) for (const [g, m] of meshes[n.mesh]) { const x = new T.Mesh(g, m); x.castShadow = x.receiveShadow = true; o.add(x); }
    for (const c of n.children || []) o.add(build(c));
    o.updateMatrix();
    return o;
  };
  return { root: build(J.scenes[0].nodes[0]), nodes, materials, images, extras: J.scenes[0].extras };
}
