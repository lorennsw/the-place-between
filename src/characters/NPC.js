import * as THREE from 'three';
import { SkeletonActor, loadSkeletonGLB, loadSkeletonTexture } from './SkeletonActor.js';
import { buildGhost, buildStool, buildNull, buildTall } from './Props.js';
import { buildFox, buildCrow, buildSnail, buildRoot } from './Forest.js';
import { buildNotary, buildOrfeo, buildTwin, buildMerchant, buildCitizen } from './City.js';
import { ps1Material } from '../engine/PS1Material.js';
import { tex } from '../engine/Textures.js';

const BUILD = { ghost: buildGhost, stool: buildStool, null: buildNull, tall: buildTall, fox: buildFox, crow: buildCrow, snail: buildSnail, root: buildRoot, notary: buildNotary, orfeo: buildOrfeo, twinA: () => buildTwin(0xc8a040), twinB: () => buildTwin(0x5a7ac8, 0x6a4a2a), merchant: buildMerchant, baker: () => buildCitizen('baker'), lamp: () => buildCitizen('lamp'), sew: () => buildCitizen('sew'), kid: () => buildCitizen('kid'), tuner: () => buildCitizen('tuner') };
// PNJ genérico. kind: 'skeleton' | 'ghost' | 'stool' | 'null' | 'tall' | 'gbc'
export class NPC {
  constructor(def) {
    Object.assign(this, { id: def.id, name: def.name || def.id, kind: def.kind, x: def.x, z: def.z, yaw: def.yaw || 0, voice: def.voice || {}, convId: def.convId, radius: def.radius ?? 1.6, face: def.face !== false, bob: def.bob || 0 });
    this.root = new THREE.Group(); this.root.position.set(this.x, def.y || 0, this.z); this.root.rotation.y = this.yaw;
    this.root.userData.barkY = { ghost: 1.55, stool: 1.6, null: 2.2, tall: 3.6, fox: 1.9, crow: 1.6, snail: 0.9, root: 3.6, notary: 2.3, orfeo: 1.8, twinA: 1.7, twinB: 1.7, merchant: 2.0, baker: 1.9, lamp: 2.1, sew: 1.9, kid: 1.5, tuner: 1.9 }[def.kind] ?? (1.35 * (def.scale || 1) + 0.3); this.base = def.y || 0; this.t = Math.random() * 6; this.stare = 0; this.barkTimer = 0; this.visible = true; this.alpha = 1; this.state = 'idle';
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(def.shadow ?? 0.4, 8), ps1Material({ map: null, color: 0x000000, unlit: true, alpha: 0.5, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2; this.shadow.position.y = 0.025;
    if (def.kind === 'skeleton' || def.kind === 'gbc') {
      this.pending = Promise.all([loadSkeletonGLB(), loadSkeletonTexture(def.texture || 'base')]).then(([g, t]) => {
        this.actor = new SkeletonActor(g, t, { scale: def.scale || 1, tint: def.tint || 0xffffff }); this.root.add(this.actor.root); this.actor.setState(def.anim || 'idle');
      });
    } else { this.mesh = BUILD[def.kind]?.(); if (this.mesh) { this.root.add(this.mesh); this.mesh.userData.baseY = this.mesh.position.y; } }
  }
  get pos() { return this.root.position; }
  setVisible(v) { this.visible = v; this.root.visible = v; }
  lookAtWorld(x, z, rate = 6, dt = 0.016) {
    let a = Math.atan2(x - this.root.position.x, z - this.root.position.z) - this.root.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a));
    this.root.rotation.y += a * (1 - Math.exp(-rate * dt));
  }
  update(dt, game) {
    this.t += dt; this.shadow.visible = this.visible && this.kind !== 'tall'; this.shadow.position.set(this.root.position.x, 0.025, this.root.position.z);
    const p = game.player?.pos; if (!p || !this.visible) return;
    const dx = p.x - this.root.position.x, dz = p.z - this.root.position.z, d = Math.hypot(dx, dz);
    if (this.face && d < (this.faceRange ?? 5)) this.lookAtWorld(p.x, p.z, 5, dt);
    if (this.kind === 'ghost') { this.root.position.y = this.base + this.mesh.userData.bobBase + Math.sin(this.t * 1.6) * 0.1; this.mesh.rotation.z = Math.sin(this.t * 0.9) * 0.05; }
    else if (this.bob) this.root.position.y = this.base + Math.sin(this.t * 1.3) * this.bob;
    if (this.actor) this.actor.update(dt, 0);
  }
}
