import * as THREE from 'three';
import { boxGeo, planeGeo, mat, mesh } from './builders.js';
import { setLighting, setPointLights } from '../engine/PS1Material.js';

// Una zona = escena independiente con geometría, colisiones, objetos interactivos, PNJ, luces y reglas propias.
export class Zone {
  constructor(game, def) {
    this.game = game; this.def = def; this.id = def.id; this.group = new THREE.Group(); this.colliders = []; this.interactables = [];
    this.npcs = []; this.lights = []; this.updaters = []; this.triggers = []; this.time = 0; this.markers = []; this.offs = [];
  }
  // caja visible + colisión (centro x,z; base y)
  box({ x, z, w, d, h = 1, y = 0, map, tile = 2, color = 0xffffff, emissive = 0, unlit = false, alpha = 1, collide = true, shadow = false }) {
    const m = mesh(boxGeo(w, h, d, tile), mat(map, { color, emissive, unlit, alpha }), x, y + h / 2, z); this.group.add(m);
    if (collide) this.collide(x, z, w, d);
    return m;
  }
  collide(x, z, w, d) { const c = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 }; this.colliders.push(c); return c; }
  floor({ x = 0, z = 0, w, d, y = 0, map, tile = 2, color = 0xffffff, seg = 1.5 }) { const m = mesh(planeGeo(w, d, tile, seg), mat(map, { color }), x, y, z); this.group.add(m); return m; }
  decal({ x, z, w, d, map, y = 0.03, rot = 0 }) { const m = mesh(planeGeo(w, d, Math.max(w, d), 1), mat(map, { unlit: false }), x, y, z); m.rotation.y = rot; this.group.add(m); return m; }
  // panel vertical (rótulos, ventanas, puertas luminosas), no colisiona
  panel({ x, y, z, w, h, map, rotY = 0, emissive = 0, unlit = false, color = 0xffffff, alpha = 1 }) {
    const g = new THREE.PlaneGeometry(w, h); const m = mesh(g, mat(map, { emissive, unlit, color, alpha, side: THREE.DoubleSide }), x, y, z); m.rotation.y = rotY; this.group.add(m); return m;
  }
  light(x, y, z, color, range = 7, intensity = 1, flicker = 0) { const L = { pos: new THREE.Vector3(x, y, z), color, range, intensity, flicker }; this.lights.push(L); return L; }
  interact(i) { i.r ??= 1.4; this.interactables.push(i); return i; }
  trigger(t) { this.triggers.push(t); return t; }
  add(obj) { this.group.add(obj); return obj; }
  addNpc(npc, solid = 0) { this.npcs.push(npc); this.group.add(npc.root); this.group.add(npc.shadow); if (solid) { npc.collider = this.collide(npc.x, npc.z, solid, solid); } return npc; }
  listen(evt, fn) { this.offs.push(this.game.events.on(evt, fn)); }
  dispose() { this.offs.forEach((f) => f()); this.offs = []; }
  onUpdate(fn) { this.updaters.push(fn); }
  applyLighting() { setLighting(this.def.lighting); }
  update(dt, t) {
    this.time += dt; for (const u of this.updaters) u(dt, this.time);
    for (const n of this.npcs) n.update(dt, this.game);
    setPointLights(this.lights, t);
  }
}
