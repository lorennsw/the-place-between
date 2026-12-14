// Convierte Skeleton/skeleton.fbx (PSX Low Poly Skeleton, Puck, CC0) a GLB.
// El FBX es UNA malla estática sin rig: se separa por componentes conectados (los 19 huesos
// originales) y se monta una jerarquía de articulaciones para animación rígida procedural.
// No se altera ninguna posición de vértice relativa: solo escala uniforme y recentrado.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const buf = fs.readFileSync(path.join(root, 'Skeleton/skeleton.fbx'));
const fbx = new FBXLoader().parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '');
fbx.updateMatrixWorld(true);
let mesh; fbx.traverse((o) => { if (o.isMesh) mesh = o; });
const g = mesh.geometry.clone(); g.applyMatrix4(mesh.matrixWorld);
const P = g.attributes.position, N = g.attributes.normal, UV = g.attributes.uv;
const nv = P.count;

// --- componentes conectados (soldando vértices por posición)
const par = new Int32Array(nv).map((_, i) => i);
const find = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
const seen = new Map();
for (let i = 0; i < nv; i++) {
  const k = [P.getX(i), P.getY(i), P.getZ(i)].map((v) => Math.round(v * 100)).join(',');
  if (seen.has(k)) par[find(i)] = find(seen.get(k)); else seen.set(k, i);
}
for (let t = 0; t < nv; t += 3) { par[find(t + 1)] = find(t); par[find(t + 2)] = find(t); }
const comps = new Map();
for (let t = 0; t < nv; t += 3) {
  const r = find(t);
  if (!comps.has(r)) comps.set(r, { tris: [], box: new THREE.Box3() });
  const c = comps.get(r); c.tris.push(t);
  for (let j = 0; j < 3; j++) c.box.expandByPoint(new THREE.Vector3(P.getX(t + j), P.getY(t + j), P.getZ(t + j)));
}

// --- clasificación (modelo con frente +Z, izquierda del personaje = +X)
const parts = {};
for (const c of comps.values()) {
  const n = c.tris.length, ctr = c.box.getCenter(new THREE.Vector3()), sz = c.box.getSize(new THREE.Vector3());
  const s = ctr.x > 0 ? 'l' : 'r'; let name;
  if (n === 440) name = 'ribs'; else if (n === 120) name = 'spine'; else if (n === 100) name = 'pelvis';
  else if (n === 78) name = 'sternum'; else if (n === 48) name = 'skull';
  else if (n === 96) name = sz.y < 30 ? 'clavicle_' + s : ctr.y > 50 ? 'upperarm_' + s : ctr.y > -30 ? 'forearm_' + s : 'thigh_' + s;
  else if (n === 56) name = 'shin_' + s; else if (n === 28) name = 'foot_' + s; else if (n === 20) name = 'hand_' + s;
  else throw new Error('componente no clasificado: ' + n);
  if (parts[name]) throw new Error('duplicado: ' + name);
  parts[name] = c;
}
if (Object.keys(parts).length !== 19) throw new Error('se esperaban 19 partes');

// --- extremos de cada hueso (centroide del 15% de vértices más alto/bajo en Y)
const verts = (c) => c.tris.flatMap((t) => [t, t + 1, t + 2]).map((i) => new THREE.Vector3(P.getX(i), P.getY(i), P.getZ(i)));
const end = (name, which) => {
  const v = verts(parts[name]); const ys = v.map((p) => p.y); const lo = Math.min(...ys), hi = Math.max(...ys), band = (hi - lo) * 0.15;
  const sel = v.filter((p) => (which === 'top' ? p.y >= hi - band : p.y <= lo + band));
  return sel.reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(sel.length);
};
const mid = (a, b) => a.clone().add(b).multiplyScalar(0.5);
const J = {};
J.hips = parts.pelvis.box.getCenter(new THREE.Vector3());
const rb = parts.ribs.box; J.chest = new THREE.Vector3(0, rb.min.y + 12, rb.getCenter(new THREE.Vector3()).z);
const sk = parts.skull.box; J.head = new THREE.Vector3(0, sk.min.y + 8, sk.getCenter(new THREE.Vector3()).z);
for (const s of ['l', 'r']) {
  J['shoulder_' + s] = end('upperarm_' + s, 'top');
  J['elbow_' + s] = mid(end('upperarm_' + s, 'bottom'), end('forearm_' + s, 'top'));
  J['wrist_' + s] = mid(end('forearm_' + s, 'bottom'), end('hand_' + s, 'top'));
  J['hip_' + s] = end('thigh_' + s, 'top');
  J['knee_' + s] = mid(end('thigh_' + s, 'bottom'), end('shin_' + s, 'top'));
  J['ankle_' + s] = mid(end('shin_' + s, 'bottom'), end('foot_' + s, 'top'));
}
// --- jerarquía: [joint, parent, meshes[]]
const tree = [
  ['hips', null, ['pelvis']], ['chest', 'hips', ['ribs', 'spine', 'sternum', 'clavicle_l', 'clavicle_r']], ['head', 'chest', ['skull']],
  ...['l', 'r'].flatMap((s) => [
    ['shoulder_' + s, 'chest', ['upperarm_' + s]], ['elbow_' + s, 'shoulder_' + s, ['forearm_' + s]], ['wrist_' + s, 'elbow_' + s, ['hand_' + s]],
    ['hip_' + s, 'hips', ['thigh_' + s]], ['knee_' + s, 'hip_' + s, ['shin_' + s]], ['ankle_' + s, 'knee_' + s, ['foot_' + s]],
  ]),
];
const meshJoint = {}; tree.forEach(([j, , ms]) => ms.forEach((m) => { meshJoint[m] = j; }));

// --- normalización: pies en y=0, centrado, escala 1/400 (≈1.13 unidades de alto)
const S = 1 / 400, off = new THREE.Vector3(0, 241.5, 25);
const norm = (v) => v.clone().add(off).multiplyScalar(S);

// --- escritor GLB
const bins = []; let binLen = 0; const bufferViews = [], accessors = [];
const addBin = (u8) => { const pad = (4 - (u8.byteLength % 4)) % 4; const o = binLen; bins.push(Buffer.from(u8), Buffer.alloc(pad)); binLen += u8.byteLength + pad; return { o, l: u8.byteLength }; };
const addAcc = (arr, type, count, extra = {}) => {
  const { o, l } = addBin(new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength));
  bufferViews.push({ buffer: 0, byteOffset: o, byteLength: l, target: 34962 });
  accessors.push({ bufferView: bufferViews.length - 1, componentType: 5126, count, type, ...extra });
  return accessors.length - 1;
};
const nodes = [], meshes = [], nodeIndex = {};
let totalTris = 0;
for (const [j] of tree) { nodeIndex[j] = nodes.length; nodes.push({ name: 'J_' + j, children: [] }); }
for (const [j, p] of tree) {
  const local = norm(J[j]).sub(p ? norm(J[p]) : new THREE.Vector3());
  nodes[nodeIndex[j]].translation = local.toArray().map((v) => +v.toFixed(6));
  if (p) nodes[nodeIndex[p]].children.push(nodeIndex[j]);
}
for (const [name, c] of Object.entries(parts)) {
  const pivot = norm(J[meshJoint[name]]); const n = c.tris.length * 3;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let k = 0; const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (const t of c.tris) for (let j = 0; j < 3; j++) {
    const i = t + j; const w = norm(new THREE.Vector3(P.getX(i), P.getY(i), P.getZ(i))).sub(pivot);
    pos.set([w.x, w.y, w.z], k * 3); nor.set([N.getX(i), N.getY(i), N.getZ(i)], k * 3); uv.set([UV.getX(i), 1 - UV.getY(i)], k * 2);
    for (let a = 0; a < 3; a++) { mn[a] = Math.min(mn[a], pos[k * 3 + a]); mx[a] = Math.max(mx[a], pos[k * 3 + a]); }
    k++;
  }
  totalTris += c.tris.length;
  const a0 = addAcc(pos, 'VEC3', n, { min: mn, max: mx }), a1 = addAcc(nor, 'VEC3', n), a2 = addAcc(uv, 'VEC2', n);
  meshes.push({ name: 'M_' + name, primitives: [{ attributes: { POSITION: a0, NORMAL: a1, TEXCOORD_0: a2 }, material: 0 }] });
  const ni = nodes.length; nodes.push({ name: 'M_' + name, mesh: meshes.length - 1 }); nodes[nodeIndex[meshJoint[name]]].children.push(ni);
}
for (const n of nodes) if (n.children && !n.children.length) delete n.children;
const png = fs.readFileSync(path.join(root, 'Skeleton/base.png'));
const im = addBin(new Uint8Array(png)); bufferViews.push({ buffer: 0, byteOffset: im.o, byteLength: im.l });
const gltf = {
  asset: { version: '2.0', generator: 'the-place-between/tools/build-skeleton.mjs', copyright: 'PSX Low Poly Skeleton by Puck (CC0)' },
  scene: 0, scenes: [{ nodes: [nodeIndex.hips] }], nodes, meshes, accessors, bufferViews,
  materials: [{ name: 'skeleton', pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicFactor: 0, roughnessFactor: 1 } }],
  textures: [{ sampler: 0, source: 0 }], samplers: [{ magFilter: 9728, minFilter: 9728, wrapS: 10497, wrapT: 10497 }],
  images: [{ bufferView: bufferViews.length - 1, mimeType: 'image/png' }], buffers: [{ byteLength: binLen }],
};
let json = Buffer.from(JSON.stringify(gltf)); json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)]);
const bin = Buffer.concat(bins);
const head = Buffer.alloc(12); head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + json.length + 8 + bin.length, 8);
const ch = (len, type) => { const b = Buffer.alloc(8); b.writeUInt32LE(len, 0); b.writeUInt32LE(type, 4); return b; };
fs.mkdirSync(path.join(root, 'public/assets/models'), { recursive: true });
fs.writeFileSync(path.join(root, 'public/assets/models/skeleton.glb'), Buffer.concat([head, ch(json.length, 0x4e4f534a), json, ch(bin.length, 0x004e4942), bin]));
fs.mkdirSync(path.join(root, 'public/assets/textures'), { recursive: true });
for (const [src, dst] of [['base.png', 'skeleton_base.png'], ['Variant2/base.png', 'skeleton_variant2.png'], ['GameBoyColor/base.png', 'skeleton_gbc.png']])
  fs.copyFileSync(path.join(root, 'Skeleton', src), path.join(root, 'public/assets/textures', dst));
console.log('OK partes:', Object.keys(parts).length, 'triángulos:', totalTris, 'altura ≈', ((212.2 + 241.5) * S).toFixed(3));
console.log(Object.fromEntries(Object.entries(J).map(([k, v]) => [k, norm(v).toArray().map((x) => +x.toFixed(3))])));
