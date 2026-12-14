import * as THREE from 'three';
import { ps1Material } from '../engine/PS1Material.js';
import { tex } from '../engine/Textures.js';
import { buildWitch } from './Witch.js';

// Cuerpos de NPC construidos con primitivas PS1 (los personajes no-esqueleto). Todos con texturas procedurales de baja resolución.
const M = (map, o = {}) => ps1Material({ map, ...o });
function bx(w, h, d, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y + h / 2, z); return m; }
function prism(rb, rt, h, seg, mat, y = 0) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.y = y + h / 2; return m; }

// MIM: fantasma-sábana translúcido (dither), parpadea y flota
export function buildGhost() {
  const g = new THREE.Group(), mat = M(tex.solid(0xdcdff2), { unlit: false, alpha: 0.78, emissive: 0x20243a });
  const body = prism(0.42, 0.26, 0.75, 7, mat, 0.45); g.add(body);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.46, 0.46), mat); head.position.y = 1.4; g.add(head);
  const fm = M(tex.face('ghost'), { alpha: 0.9, emissive: 0x181830 });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), fm); face.position.set(0, 1.4, 0.235); g.add(face);
  const tail = prism(0.5, 0.42, 0.2, 7, mat, 0.3); g.add(tail);
  for (const s of [-1, 1]) { const a = bx(0.12, 0.45, 0.12, mat, s * 0.42, 0.7, 0.05); a.rotation.z = -s * 0.5; g.add(a); }
  g.scale.setScalar(0.72); g.userData.bobBase = 0.25; return g;
}
// GERALD: taburete funcionario con ojos
export function buildStool() {
  const g = new THREE.Group(), wood = M(tex.wood(0x7a5a3a), { }), face = M(tex.face('stool'));
  g.add(bx(0.7, 0.14, 0.7, wood, 0, 0.62, 0));
  for (const [x, z] of [[-0.27, -0.27], [0.27, -0.27], [-0.27, 0.27], [0.27, 0.27]]) g.add(bx(0.1, 0.62, 0.1, wood, x, 0, z));
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.5), face); f.position.set(0, 1.02, 0.36); g.add(f);   // cara en un respaldo plano
  g.add(bx(0.7, 0.5, 0.06, wood, 0, 0.76, 0.33));
  const tie = bx(0.1, 0.34, 0.03, M(tex.solid(0x7a2230)), 0, 0.3, 0.38); g.add(tie);   // corbata
  f.position.z = 0.365; f.name = 'stool_back';
  g.traverse((o) => { if (o !== g && (o === f || (o.isMesh && o.position.z > 0.3))) o.name = 'stool_back'; });   // respaldo, cara y corbata: se ocultan cuando alguien se sienta
  return g;
}
// (antiguo) MR. NULL de cajas: chaqué, sombrero de copa y máscara en blanco con ∅
export function buildNullOld() {
  const g = new THREE.Group(), coat = M(tex.cloth(0x2a2640)), hat = M(tex.solid(0x16141f)), mask = M(tex.face('null'), { emissive: 0x10100c });
  g.add(prism(0.46, 0.3, 1.0, 6, coat, 0)); g.add(bx(0.5, 0.5, 0.36, coat, 0, 0.95, 0));
  const head = bx(0.42, 0.46, 0.42, M(tex.face('blank')), 0, 1.42, 0); g.add(head);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), mask); f.position.set(0, 1.64, 0.215); g.add(f);
  g.add(bx(0.62, 0.05, 0.62, hat, 0, 1.84, 0)); g.add(bx(0.38, 0.42, 0.38, hat, 0, 1.88, 0));
  for (const s of [-1, 1]) g.add(bx(0.1, 0.55, 0.1, coat, s * 0.34, 0.75, 0.08));
  return g;
}
// LA ALTA: silueta muy alta, sin rostro, de abrigo largo. Proporciones deformadas por el recuerdo.
export function buildTall() {
  const g = new THREE.Group(), coat = M(tex.cloth(0x1c1a26), { }), skin = M(tex.solid(0xb9b2a4));
  g.add(prism(0.5, 0.22, 2.9, 5, coat, 0)); g.add(bx(0.34, 0.5, 0.26, skin, 0, 2.85, 0));
  for (const s of [-1, 1]) { const a = bx(0.07, 1.6, 0.07, coat, s * 0.3, 1.2, 0.02); a.rotation.z = s * 0.05; g.add(a); }
  g.add(bx(0.62, 0.08, 0.32, coat, 0, 2.55, 0)); return g;
}
// pequeño objeto flotante genérico (marcadores)
export function buildGem(color = 0xf3d77a) {
  const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), ps1Material({ color, unlit: true })); return m;
}

// MR. NULL ahora es la bruja (modelo con licencia CC BY 4.0). La versión de cajas anterior se conserva como buildNullOld por si hace falta.
export const buildNull = buildWitch;
