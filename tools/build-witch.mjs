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
const TARGET = Number(process.argv[2] || 9000);
const [sidx] = MeshoptSimplifier.simplify(new Uint32Array(idx), new Float32Array(pos), 3, TARGET * 3, 0.02, []);
// escala/orientación: pies en y=0, altura 1.8 (la bruja es la tendera: más alta que el esqueleto, que mide ≈1.13)
let ymin = Infinity, ymax = -Infinity; for (let i = 1; i < pos.length; i += 3) { ymin = Math.min(ymin, pos[i]); ymax = Math.max(ymax, pos[i]); }
const S = 1.8 / (ymax - ymin), raw = (i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
const PAL = { hat: 0x3a2a5a, band: 0x9a7a38, face: 0xd8b8a0, neck: 0xc8a890, hair: 0x9a98a8, bodice: 0x5a3a6a, skirt: 0x2e2a50, hem: 0x8a6a40, sleeve: 0x4a3060, hand: 0xd0b49a, leg: 0xd8d4e0, shoe: 0x1c1a24, broomWood: 0x6b4a32, pouch: 0x8a5a38, straw: 0xc8a860, moth: 0xe8d8a0 };
// Regiones medidas sobre el modelo original (unidades originales; la cabeza está desplazada a x≈-0.07).
const CX = -0.07, FACE = { x: 0.08, y0: 0.105, y1: 0.262 };
const lineDist = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - (ax + t * dx), py - (ay + t * dy)); };
const region = (c, nz) => {
  const [x, y, z] = c;
  if (y > 0.43 && x < -0.17) return 'moth';                              // polillas flotando junto al sombrero
  if (y > 0.262) return y > 0.285 && y < 0.31 && Math.hypot(x - CX, z) < 0.14 ? 'band' : 'hat';
  if (Math.abs(x - CX) < FACE.x && y > FACE.y0 && nz > 0.15) return 'face';
  if (Math.abs(x - CX) < 0.04 && y > 0.085 && y <= FACE.y0 + 0.01 && nz > -0.2) return 'neck';
  if (y > 0.085 && Math.abs(x - CX) < 0.16) return 'hair';              // melena
  if (y < -0.385) return y < -0.5 ? 'shoe' : 'leg';
  if (x > 0.12 && y < -0.1 && y > -0.33) return 'straw';                  // cabeza de la escoba
  if (x < -0.165 && x > -0.27 && y < -0.05 && y > -0.19 && z > -0.02) return 'pouch';   // bolsita/nudo del extremo del palo
  if (z > 0.02 && lineDist(x, y, -0.235, -0.075, 0.15, -0.225) < 0.02) return 'broomWood';   // el palo, delante del cuerpo
  if (y < -0.35) return 'hem';                                            // ribete del bajo
  if (y > -0.035) return Math.abs(x - CX) > 0.12 ? 'sleeve' : 'bodice';   // corpiño y mangas
  return 'skirt';
};
const parts = {};
for (let t = 0; t < sidx.length; t += 3) {
  const r3 = [raw(sidx[t]), raw(sidx[t + 1]), raw(sidx[t + 2])], c = [0, 1, 2].map((k) => (r3[0][k] + r3[1][k] + r3[2][k]) / 3);
  const a = [0, 1, 2].map((k) => r3[1][k] - r3[0][k]), b = [0, 1, 2].map((k) => r3[2][k] - r3[0][k]), nl = Math.hypot(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]) || 1;
  const nz = (a[0] * b[1] - a[1] * b[0]) / nl, r = region(c, nz), P = (v) => [v[0] * S, (v[1] - ymin) * S, v[2] * S];
  const part = (parts[r] ||= { v: [], uv: [] });
  for (const v of r3) { part.v.push(...P(v).map((q) => Math.round(q * 2000))); part.uv.push(+((v[0] - (CX - FACE.x)) / (2 * FACE.x)).toFixed(3), +((v[1] - FACE.y0) / (FACE.y1 - FACE.y0)).toFixed(3)); }   // proyección plana frontal (la usa la cara)
}
const out = { height: 1.8, scale: 2000, parts: Object.entries(parts).map(([k, p]) => ({ name: k, color: PAL[k], v: p.v, ...(k === 'face' ? { uv: p.uv } : {}) })) };
fs.mkdirSync(path.join(root, 'src/assets'), { recursive: true });
fs.writeFileSync(path.join(root, 'src/assets/witch.json'), JSON.stringify(out));
console.log('OK triángulos:', sidx.length / 3, 'regiones:', Object.fromEntries(Object.entries(parts).map(([k, p]) => [k, p.v.length / 9])));
