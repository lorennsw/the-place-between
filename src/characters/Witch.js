import * as THREE from 'three';
import { ps1Material } from '../engine/PS1Material.js';
import { tex } from '../engine/Textures.js';
import data from '../assets/witch.json';

// Mr. Null: la bruja (modelo CC BY 4.0, ver src/core/credits.js). Malla generada por tools/build-witch.mjs: low-poly, flat shading, color por regiones.
export function buildWitch() {
  const g = new THREE.Group(), s = 1 / data.scale;
  for (const part of data.parts) {
    const geo = new THREE.BufferGeometry(), pos = new Float32Array(part.v.length), uv = part.uv ? Float32Array.from(part.uv) : new Float32Array((part.v.length / 3) * 2);
    for (let i = 0; i < part.v.length; i++) pos[i] = part.v[i] * s;
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.computeVertexNormals();   // no indexada → caras planas
    const glow = part.name === 'moth';
    const m = new THREE.Mesh(geo, ps1Material({ map: part.uv ? tex.witchFace() : tex.solid(part.color), emissive: glow ? 0x403818 : 0x0a0810, side: THREE.DoubleSide }));
    m.name = 'witch_' + part.name; g.add(m);
    if (part.name === 'moth') g.userData.moths = m;
  }
  return g;
}
