import * as THREE from 'three';
import { tex } from '../engine/Textures.js';
import { mat, mesh, boxGeo } from './builders.js';

// Mobiliario PS1 reutilizable. Cada función añade mallas a la zona y (si procede) colisiones.
const part = (z, g, w, h, d, x, y, zz, map, o = {}) => { const m = mesh(boxGeo(w, h, d, o.tile || 1), mat(map, o.m || {}), x, y + h / 2, zz); g.add(m); return m; };

export function chair(zone, x, z, yaw = 0, { wood = 0x6b4a32, back = true } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; const t = tex.wood(wood);
  part(zone, g, 0.52, 0.06, 0.52, 0, 0.44, 0, t);
  for (const [dx, dz] of [[-.22, -.22], [.22, -.22], [-.22, .22], [.22, .22]]) part(zone, g, 0.06, 0.44, 0.06, dx, 0, dz, t);
  if (back) { part(zone, g, 0.52, 0.5, 0.06, 0, 0.5, -0.23, t); }
  zone.add(g); const s = Math.abs(Math.sin(yaw)) > 0.7; zone.collide(x, z, s ? 0.56 : 0.56, 0.56); return g;
}
export function bench(zone, x, z, yaw = 0, len = 2.4, { wood = 0x5a3f2c } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; const t = tex.wood(wood);
  part(zone, g, len, 0.08, 0.6, 0, 0.44, 0, t); part(zone, g, len, 0.55, 0.07, 0, 0.5, -0.27, t);
  for (const dx of [-len / 2 + 0.1, len / 2 - 0.1]) part(zone, g, 0.08, 0.44, 0.5, dx, 0, 0, t);
  zone.add(g); const s = Math.abs(Math.sin(yaw)) > 0.7; zone.collide(x, z, s ? 0.7 : len, s ? len : 0.7); return g;
}
export function armchair(zone, x, z, yaw = 0, color = 0x6a3a3a) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; const t = tex.cloth(color);
  part(zone, g, 0.95, 0.36, 0.9, 0, 0.1, 0, t); part(zone, g, 0.95, 0.7, 0.22, 0, 0.1, -0.34, t);
  for (const s of [-1, 1]) part(zone, g, 0.2, 0.52, 0.9, s * 0.38, 0.1, 0, t);
  zone.add(g); zone.collide(x, z, 1, 0.95); return g;
}
export function lampStand(zone, x, z, { on = false } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); const metal = tex.metal(0x4a4640);
  part(zone, g, 0.34, 0.05, 0.34, 0, 0, 0, metal); part(zone, g, 0.05, 1.5, 0.05, 0, 0.05, 0, metal);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.3, 0.34, 6), mat(tex.solid(0xd8c49a), { emissive: on ? 0x806030 : 0 }));
  shade.position.y = 1.62; g.add(shade); zone.add(g); zone.collide(x, z, 0.4, 0.4); g.userData.shade = shade; return g;
}
export function desk(zone, x, z, w = 3, d = 1.1, h = 1.0, wood = 0x6b4a32) {
  const t = tex.wood(wood); zone.box({ x, z, w, d, h, map: t, tile: 1.5 }); zone.box({ x, z, w: w + 0.12, d: d + 0.12, h: 0.08, y: h, map: tex.wood(0x7d5a3c), tile: 1.5, collide: false });
}
export function pillar(zone, x, z, h = 3.0, map = tex.stone(0x6a6258)) { zone.box({ x, z, w: 0.7, d: 0.7, h, map, tile: 1.5 }); }
export function plant(zone, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  part(zone, g, 0.5, 0.45, 0.5, 0, 0, 0, tex.solid(0x8a4a30)); part(zone, g, 0.05, 0.9, 0.05, 0, 0.4, 0, tex.solid(0x5a4a2a));
  for (const [a, b] of [[0.3, 0.2], [-0.3, 0.1], [0.1, -0.3], [-0.1, 0.35]]) { const l = part(zone, g, 0.34, 0.03, 0.18, a * 0.8, 1.0 + b * 0.3, b * 0.5, tex.solid(0x4a4a24)); l.rotation.z = a * 1.5; }
  zone.add(g); zone.collide(x, z, 0.55, 0.55); return g;
}
// marco de puerta con hoja y resplandor tras ella
export function doorFrame(zone, x, z, { w = 1.5, h = 2.6, light = 0xfff0c8, rotY = 0, wood = 0x4a3426, closed = true, onWall = false } = {}) {
  const root = new THREE.Group(); root.position.set(x, 0, z); root.rotation.y = rotY; const t = tex.wood(wood);
  const g = new THREE.Group(); if (onWall) g.position.z = 0.17; root.add(g);   // onWall: puerta pegada a un muro (cara del muro en z=0): sale por delante, no queda medio enterrada
  part(zone, g, 0.16, h, 0.3, -w / 2, 0, 0, t); part(zone, g, 0.16, h, 0.3, w / 2, 0, 0, t); part(zone, g, w + 0.32, 0.18, 0.3, 0, h, 0, t);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(null, { color: light, unlit: true })); glow.position.set(0, h / 2, -0.02); g.add(glow);
  let leaf = null;
  if (closed) {   // la hoja cuelga de un pivote en la bisagra (borde izquierdo), no de su centro
    leaf = new THREE.Group(); leaf.position.set(-w / 2 + 0.02, 0, 0.06); g.add(leaf); const lw = w - 0.05;
    part(zone, leaf, lw, h - 0.04, 0.08, lw / 2, 0.02, 0, tex.wood(0x5d4030)); part(zone, leaf, 0.08, 0.08, 0.12, lw - 0.18, 1.2, 0.06, tex.metal(0xb89a50));
  }
  if (onWall) {   // umbral: alfombrilla delante de la puerta, para que se lea como puerta aunque se vea de canto
    const W = w + 0.5, D = 1.1, c = Math.abs(Math.cos(rotY)), s = Math.abs(Math.sin(rotY));
    zone.decal({ x: x + Math.sin(rotY) * 0.75, z: z + Math.cos(rotY) * 0.75, w: c * W + s * D, d: s * W + c * D, map: tex.solid(light === 0xeeeeee ? 0xcfcfd8 : wood), y: 0.035 });
  }
  zone.add(root); root.userData.leaf = leaf; root.userData.glow = glow; return root;
}
export function floatingDebris(zone, n, rx, rz, ry = [1, 8], colors = [0x6a6e78, 0x8a8a7a, 0x4a4658], seed = 1) {
  const items = []; let s = seed;
  const R = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2, d = 1 + R() * 1, size = 0.15 + R() * 0.5, c = colors[(R() * colors.length) | 0];
    const m = mesh(new THREE.BoxGeometry(size, size * (0.3 + R()), size * (0.5 + R())), mat(tex.stone(c)), Math.cos(a) * rx * d, ry[0] + R() * (ry[1] - ry[0]) - 4, Math.sin(a) * rz * d);
    m.userData = { rx: R() * 0.3, ry: R() * 0.4, y0: m.position.y, ph: R() * 6 }; zone.add(m); items.push(m);
  }
  zone.onUpdate((dt, t) => { for (const m of items) { m.rotation.x += m.userData.rx * dt; m.rotation.y += m.userData.ry * dt; m.position.y = m.userData.y0 + Math.sin(t * 0.5 + m.userData.ph) * 0.3; } });
}
