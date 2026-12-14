// STL de la bruja (CC BY 4.0, ver CREDITS) → malla low-poly PS1: soldadura de vértices, decimado, flat shading y color por regiones.
// El STL original (49.972 triángulos, sin texturas ni UV) es demasiado denso para el estilo PS1; se reduce y se pinta con una paleta plana.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { MeshoptSimplifier } from 'meshoptimizer';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const buf = fs.readFileSync(path.join(root, 'tools/src/witch.stl')); const n = buf.readUInt32LE(80);
if (84 + 50 * n !== buf.length) throw new Error('STL binario inesperado');
const map = new Map(), pos = [], idx = [];
for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
  const o = 84 + 50 * i + 12 + 12 * k, x = buf.readFloatLE(o), y = buf.readFloatLE(o + 4), z = buf.readFloatLE(o + 8), key = `${Math.round(x * 1e4)},${Math.round(y * 1e4)},${Math.round(z * 1e4)}`;
  let id = map.get(key); if (id === undefined) { id = pos.length / 3; map.set(key, id); pos.push(x, y, z); } idx.push(id);
}
await MeshoptSimplifier.ready;
const TARGET = Number(process.argv[2] || 4500);
const [sidx] = MeshoptSimplifier.simplify(new Uint32Array(idx), new Float32Array(pos), 3, TARGET * 3, 0.05, ['LockBorder'].slice(0, 0));
// escala/orientación: pies en y=0, altura 1.8 (la bruja es la tendera: más alta que el esqueleto, que mide ≈1.13)
let ymin = Infinity, ymax = -Infinity; for (let i = 1; i < pos.length; i += 3) { ymin = Math.min(ymin, pos[i]); ymax = Math.max(ymax, pos[i]); }
const S = 1.8 / (ymax - ymin), P = (i) => [pos[i * 3] * S, (pos[i * 3 + 1] - ymin) * S, pos[i * 3 + 2] * S];
// regiones (en unidades normalizadas 0..1.8). Cuerpo y = 0..1.8; el sombrero empieza ≈ y 1.35
const H = 1.8, rel = (y) => y / H;
const PAL = { hat: 0x3a2a5a, band: 0xc8a050, face: 0xcaa882, hair: 0x8a8a96, dress: 0x2a2640, belt: 0x8a6a40, leg: 0xb8b4a8, shoe: 0x1c1a24, broomWood: 0x6b4a32, straw: 0xc8a860, moth: 0xe8d8a0 };
const region = (c) => {
  const [x, y, z] = c, r = rel(y);
  if (r > 0.76 && x < -0.2 && r > 0.88) return 'moth';             // polillas/mariposas flotando junto al sombrero
  if (r > 0.745) return r < 0.765 ? 'band' : 'hat';    // sombrero
  if (r > 0.58 && Math.abs(x) < 0.2 && z > 0) return 'face';    // cara
  if (r > 0.5) return 'hair';
  if (r < 0.09) return r < 0.04 ? 'shoe' : 'leg';
  if (x > 0.33 && r < 0.45 && r > 0.2) return 'straw';            // cabeza de escoba
  if (x < -0.3 && r < 0.45 && r > 0.2) return 'broomWood';        // bulto/extremo del palo
  if (Math.abs(r - 0.47) < 0.012) return 'belt';
  return 'dress';
};
const parts = {};
for (let t = 0; t < sidx.length; t += 3) {
  const v = [P(sidx[t]), P(sidx[t + 1]), P(sidx[t + 2])], c = [0, 1, 2].map((k) => (v[0][k] + v[1][k] + v[2][k]) / 3), r = region(c);
  (parts[r] ||= []).push(...v.flat().map((q) => Math.round(q * 2000)));
}
const out = { height: H, scale: 2000, parts: Object.entries(parts).map(([k, arr]) => ({ name: k, color: PAL[k], v: arr })) };
fs.mkdirSync(path.join(root, 'src/assets'), { recursive: true });
fs.writeFileSync(path.join(root, 'src/assets/witch.json'), JSON.stringify(out));
console.log('OK triángulos:', sidx.length / 3, 'regiones:', Object.fromEntries(Object.entries(parts).map(([k, a]) => [k, a.length / 9])));
