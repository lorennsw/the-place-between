import * as THREE from 'three';
import { ps1Material } from '../engine/PS1Material.js';
import { tex } from '../engine/Textures.js';

// Habitantes de OLVIDANZA, con primitivas PS1 (mismo estilo que Forest.js).
const M = (map, o = {}) => ps1Material({ map, ...o });
const bx = (w, h, d, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y + h / 2, z); return m; };

// LA NOTARIA SIN NOMBRE: traje gris, cara lisa (un óvalo en blanco), un sello enorme en la mano
export function buildNotary() {
  const g = new THREE.Group(), suit = M(tex.cloth(0x5a5e6a)), paper = M(tex.solid(0xe8e0cc)), ink = M(tex.solid(0x2a2438)), red = M(tex.solid(0xb83a3a), { emissive: 0x401010 });
  g.add(bx(0.62, 1.0, 0.4, suit, 0, 0.3, 0)); g.add(bx(0.2, 0.36, 0.05, paper, 0, 0.8, 0.21));          // chaqueta + camisa
  g.add(bx(0.4, 0.46, 0.38, paper, 0, 1.34, 0)); g.add(bx(0.3, 0.34, 0.03, M(tex.solid(0xf4eedc), { unlit: true }), 0, 1.4, 0.2)); // cara en blanco
  g.add(bx(0.5, 0.08, 0.5, ink, 0, 1.78, 0)); g.add(bx(0.32, 0.14, 0.32, ink, 0, 1.84, 0));            // bombín
  for (const s of [-1, 1]) g.add(bx(0.14, 0.7, 0.14, suit, s * 0.4, 0.5, 0.06));
  g.add(bx(0.16, 0.26, 0.16, red, 0.4, 0.28, 0.32)); g.add(bx(0.06, 0.34, 0.06, ink, 0.4, 0.5, 0.32));   // sello
  for (const s of [-1, 1]) g.add(bx(0.16, 0.34, 0.2, ink, s * 0.16, 0, 0));
  return g;
}
// ORFEO EL RELOJERO CIEGO: bajito, gafas oscuras, chaleco con cadenas y un reloj de bolsillo al oído
export function buildOrfeo() {
  const g = new THREE.Group(), vest = M(tex.cloth(0x6a4a2a)), skin = M(tex.solid(0xd8b890)), white = M(tex.solid(0xf0f0ea)), dark = M(tex.solid(0x14121a)), gold = M(tex.solid(0xd8b048), { emissive: 0x403010 });
  g.add(bx(0.58, 0.7, 0.4, vest, 0, 0.25, 0)); g.add(bx(0.46, 0.44, 0.4, skin, 0, 0.98, 0.0)); g.add(bx(0.5, 0.2, 0.42, white, 0, 1.3, -0.02));  // pelo canoso
  g.add(bx(0.4, 0.08, 0.05, dark, 0, 1.12, 0.21)); g.add(bx(0.08, 0.08, 0.04, white, 0, 1.2, 0.2));    // gafas y nariz
  g.add(bx(0.3, 0.12, 0.08, white, 0, 0.88, 0.2));                                                      // bigote
  g.add(bx(0.4, 0.04, 0.04, gold, 0, 0.65, 0.22)); g.add(bx(0.14, 0.14, 0.05, gold, 0.3, 0.8, 0.26));    // cadena + reloj
  for (const s of [-1, 1]) { g.add(bx(0.13, 0.5, 0.13, vest, s * 0.36, 0.3, 0.05)); g.add(bx(0.18, 0.3, 0.2, dark, s * 0.15, 0, 0)); }
  return g;
}
// LAS HERMANAS CASI: dos gemelas casi iguales (c = color del vestido)
export function buildTwin(c = 0xc8a040, hair = 0x2a1a14) {
  const g = new THREE.Group(), dress = M(tex.cloth(c)), skin = M(tex.solid(0xe0c4a0)), hr = M(tex.solid(hair)), dark = M(tex.solid(0x14121a));
  g.add(bx(0.5, 0.78, 0.34, dress, 0, 0.22, 0)); g.add(bx(0.4, 0.38, 0.36, skin, 0, 1.0, 0)); g.add(bx(0.44, 0.18, 0.4, hr, 0, 1.26, -0.02));
  for (const s of [-1, 1]) { g.add(bx(0.06, 0.06, 0.04, dark, s * 0.09, 1.1, 0.19)); g.add(bx(0.12, 0.5, 0.12, dress, s * 0.31, 0.45, 0.04)); g.add(bx(0.1, 0.22, 0.1, skin, s * 0.14, 0, 0)); }
  return g;
}
// MERCADERA DE RECUERDOS: toldo rayado, frascos luminosos en la mesa
export function buildMerchant() {
  const g = new THREE.Group(), apron = M(tex.cloth(0x3a6a5a)), skin = M(tex.solid(0xc8a078)), cap = M(tex.solid(0xb04a3a)), dark = M(tex.solid(0x14121a));
  g.add(bx(0.6, 0.9, 0.42, apron, 0, 0.25, 0)); g.add(bx(0.44, 0.42, 0.4, skin, 0, 1.12, 0)); g.add(bx(0.56, 0.16, 0.5, cap, 0, 1.52, 0)); g.add(bx(0.3, 0.2, 0.3, cap, 0, 1.66, 0));
  for (const s of [-1, 1]) { g.add(bx(0.06, 0.06, 0.04, dark, s * 0.1, 1.2, 0.21)); g.add(bx(0.14, 0.55, 0.14, apron, s * 0.4, 0.5, 0.06)); }
  g.add(bx(0.18, 0.2, 0.18, M(tex.solid(0xffe8a0), { unlit: true }), 0.42, 0.35, 0.3));                // frasco con luz
  return g;
}
// HABITANTE SIN NOMBRE: kind decide el oficio por la silueta. Una etiqueta en blanco flota sobre la cabeza.
export function buildCitizen(kind = 'baker') {
  const C = { baker: [0xe8e0d0, 0xc8a870, 'sombrero'], lamp: [0x4a4a5a, 0xd8b890, 'chistera'], sew: [0x8a4a6a, 0xd8b890, 'moño'], kid: [0x4a7a9a, 0xe0c4a0, 'gorra'], tuner: [0x4a6a4a, 0xc8a078, 'ninguno'] }[kind];
  const g = new THREE.Group(), body = M(tex.cloth(C[0])), skin = M(tex.solid(C[1])), dark = M(tex.solid(0x14121a)), hat = M(tex.solid(kind === 'baker' ? 0xf0ece0 : 0x2a2438));
  const k = kind === 'kid' ? 0.68 : 1, grp = new THREE.Group();
  grp.add(bx(0.5, 0.82, 0.34, body, 0, 0.26, 0)); grp.add(bx(0.4, 0.38, 0.36, skin, 0, 1.04, 0));
  for (const s of [-1, 1]) { grp.add(bx(0.06, 0.06, 0.04, dark, s * 0.09, 1.14, 0.19)); grp.add(bx(0.12, 0.52, 0.12, body, s * 0.32, 0.46, 0.04)); grp.add(bx(0.1, 0.26, 0.1, dark, s * 0.13, 0, 0)); }
  if (C[2] === 'sombrero') { grp.add(bx(0.42, 0.26, 0.42, hat, 0, 1.4, 0)); }
  if (C[2] === 'chistera') { grp.add(bx(0.5, 0.05, 0.5, hat, 0, 1.4, 0)); grp.add(bx(0.32, 0.3, 0.32, hat, 0, 1.45, 0)); }
  if (C[2] === 'moño') { grp.add(bx(0.2, 0.2, 0.2, hat, 0, 1.44, -0.12)); }
  if (C[2] === 'gorra') { grp.add(bx(0.44, 0.1, 0.44, hat, 0, 1.38, 0)); }
  if (kind === 'lamp') { grp.add(bx(0.06, 1.7, 0.06, M(tex.wood(0x6b4a32)), 0.5, 0, 0.1)); grp.add(bx(0.2, 0.2, 0.2, M(tex.solid(0xffe8a0), { unlit: true }), 0.5, 1.7, 0.1)); }
  if (kind === 'tuner') { grp.add(bx(0.04, 0.4, 0.04, M(tex.metal(0xb0b4c0)), 0.42, 0.7, 0.2)); grp.add(bx(0.14, 0.04, 0.04, M(tex.metal(0xb0b4c0)), 0.42, 1.1, 0.2)); }
  if (kind === 'sew') { grp.add(bx(0.3, 0.12, 0.04, M(tex.solid(0xe8d8e8)), 0, 0.5, 0.2)); }
  grp.scale.setScalar(k); g.add(grp);
  g.add(bx(0.4, 0.2, 0.03, M(tex.solid(0xf4eedc), { unlit: true }), 0, 1.7 * k + 0.2, 0));              // etiqueta en blanco
  return g;
}
