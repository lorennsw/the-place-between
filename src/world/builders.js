import * as THREE from 'three';
import { ps1Material } from '../engine/PS1Material.js';

// Geometría con UV en unidades de mundo (la textura se repite cada `tile` metros) → texel density uniforme, estilo PS1.
export function boxGeo(w, h, d, tile = 2) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / tile, uv.getY(k) * dims[f][1] / tile); }
  return g;
}
export function planeGeo(w, d, tile = 2, seg = 1) {   // plano horizontal subdividido (el vertex-lighting necesita vértices)
  const g = new THREE.PlaneGeometry(w, d, Math.max(1, Math.ceil(w / seg)), Math.max(1, Math.ceil(d / seg)));
  g.rotateX(-Math.PI / 2);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tile, uv.getY(i) * d / tile);
  return g;
}
const mats = new Map();
export function mat(map, o = {}) {
  const key = (map?.uuid || 'none') + JSON.stringify(o);
  if (!mats.has(key)) mats.set(key, ps1Material({ map, ...o }));
  return mats.get(key);
}
export function mesh(geo, material, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); return m; }
