import * as THREE from 'three';
import { ps1Material } from '../engine/PS1Material.js';
import { tex } from '../engine/Textures.js';

// Habitantes del Bosque del Revés, hechos con primitivas PS1 (mismo estilo que Props.js).
const M = (map, o = {}) => ps1Material({ map, ...o });
const bx = (w, h, d, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y + h / 2, z); return m; };
const cyl = (rb, rt, h, seg, mat, y = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.y = y + h / 2; return m; };

// ZORRO AYER: reportero con sombrero de prensa y libreta
export function buildFox() {
  const g = new THREE.Group(), fur = M(tex.solid(0xd8742c)), cream = M(tex.solid(0xf0e4c8)), dark = M(tex.solid(0x2a1a14)), coat = M(tex.cloth(0x6a5a3a));
  g.add(bx(0.55, 0.62, 0.4, coat, 0, 0.55, 0)); g.add(bx(0.4, 0.5, 0.3, fur, 0, 0.12, 0.0));
  g.add(bx(0.46, 0.4, 0.42, fur, 0, 1.12, 0.02)); g.add(bx(0.24, 0.2, 0.3, cream, 0, 1.12, 0.3)); g.add(bx(0.07, 0.07, 0.05, dark, 0, 1.28, 0.47));
  for (const s of [-1, 1]) { g.add(bx(0.13, 0.28, 0.1, fur, s * 0.16, 1.5, 0)); g.add(bx(0.06, 0.06, 0.04, dark, s * 0.11, 1.3, 0.24)); }
  g.add(bx(0.62, 0.05, 0.5, M(tex.solid(0x2a3a5a)), 0, 1.5, 0.02)); g.add(bx(0.34, 0.16, 0.3, M(tex.solid(0x2a3a5a)), 0, 1.54, 0.02));
  g.add(bx(0.16, 0.1, 0.02, M(tex.solid(0xf0e4c8)), 0, 1.52, 0.18));   // tarjeta PRENSA
  const tail = bx(0.2, 0.2, 0.7, fur, 0, 0.3, -0.5); tail.rotation.x = 0.5; g.add(tail); const tip = bx(0.2, 0.2, 0.22, cream, 0, 0.5, -0.82); tip.rotation.x = 0.5; g.add(tip);
  for (const s of [-1, 1]) g.add(bx(0.12, 0.45, 0.12, fur, s * 0.36, 0.5, 0.1));
  g.add(bx(0.22, 0.28, 0.04, M(tex.solid(0xf0e4c8)), 0.32, 0.55, 0.28));   // libreta
  return g;
}
// CUERVO DEL REVÉS: cuelga boca abajo de una rama
export function buildCrow(col = 0x1a1822) {
  const g = new THREE.Group(), body = M(tex.solid(col), { emissive: 0x0a0a12 }), beak = M(tex.solid(0xd8a838));
  const c = new THREE.Group(); c.add(bx(0.4, 0.34, 0.5, body, 0, 0.2, 0)); c.add(bx(0.3, 0.28, 0.3, body, 0, 0.42, 0.3)); c.add(bx(0.09, 0.09, 0.22, beak, 0, 0.5, 0.55));
  for (const s of [-1, 1]) { c.add(bx(0.06, 0.06, 0.04, M(tex.solid(0xf0f0e8), { unlit: true }), s * 0.1, 0.56, 0.45)); c.add(bx(0.06, 0.3, 0.4, body, s * 0.22, 0.16, -0.05)); }
  c.add(bx(0.2, 0.06, 0.34, body, 0, 0.2, -0.4));
  c.rotation.z = Math.PI; c.position.y = 1.15;   // boca abajo
  g.add(c); g.add(bx(0.9, 0.08, 0.14, M(tex.bark(0x4a3426)), 0, 1.15, 0)); return g;
}
// CARACOL «ATAJO»
export function buildSnail() {
  const g = new THREE.Group(), skin = M(tex.solid(0xc8b08a)), shell = M(tex.solid(0x8a5a8a));
  g.add(bx(0.8, 0.16, 0.3, skin, 0, 0, 0.1)); g.add(bx(0.2, 0.3, 0.2, skin, 0, 0.1, 0.52));
  for (const s of [-1, 1]) g.add(bx(0.03, 0.22, 0.03, skin, s * 0.06, 0.38, 0.56));
  for (let i = 0; i < 3; i++) g.add(cyl(0.3 - i * 0.07, 0.3 - i * 0.07, 0.12, 8, shell, 0.16 + i * 0.1));
  g.scale.setScalar(0.8); return g;
}
// DOÑA RAÍZ: árbol anciano del revés — raíces arriba, copa abajo, cara en el tronco
export function buildRoot() {
  const g = new THREE.Group(), bark = M(tex.bark(0x4a3426)), leaf = M(tex.canopy(0x3a5a34));
  g.add(cyl(1.1, 1.1, 0.5, 8, leaf, 0));                                  // la copa, al suelo
  g.add(cyl(0.8, 0.55, 3.3, 8, bark, 0.4));                               // tronco que se estrecha hacia arriba
  for (let i = 0; i < 7; i++) { const a = i * 0.9, r = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.3, 0.2), bark); r.position.set(Math.cos(a) * 0.5, 4.2, Math.sin(a) * 0.5); r.rotation.z = Math.cos(a) * 0.9; r.rotation.x = Math.sin(a) * 0.9; g.add(r); }
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), M(tex.face('root'))); f.position.set(0, 2.2, 0.62); g.add(f); f.rotation.x = -0.08;
  for (const s of [-1, 1]) { const arm = bx(0.16, 1.0, 0.16, bark, s * 0.78, 1.4, 0.15); arm.rotation.z = s * 0.35; g.add(arm); }
  return g;
}
// árbol del revés decorativo: copa en el suelo, raíces al aire
export function buildUpsideTree(h = 3.2, seed = 1) {
  const g = new THREE.Group(), bark = M(tex.bark(0x4a3a2a)), leaf = M(tex.canopy(0x3f5a34 + (seed % 3) * 0x040806));
  g.add(cyl(0.9 + (seed % 2) * 0.2, 0.9, 0.4, 7, leaf, 0)); g.add(cyl(0.4, 0.22, h, 6, bark, 0.3));
  for (let i = 0; i < 5; i++) { const a = i * 1.26 + seed, r = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), bark); r.position.set(Math.cos(a) * 0.25, h + 0.6, Math.sin(a) * 0.25); r.rotation.z = Math.cos(a) * 0.8; r.rotation.x = Math.sin(a) * 0.8; g.add(r); }
  return g;
}
