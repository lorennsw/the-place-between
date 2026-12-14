import * as THREE from 'three';
import { SkeletonActor, loadSkeletonGLB, loadSkeletonTexture } from './SkeletonActor.js';
import { ps1Material } from '../engine/PS1Material.js';
import { resolve } from '../world/collision.js';

const RADIUS = 0.3;
// Controlador del protagonista: caminar, correr, quieto, sentarse, interactuar (animaciones procedurales sobre el modelo original).
export class Player {
  constructor(game) {
    this.game = game; this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3(); this.yaw = 0; this.locked = false; this.seat = null; this.speed = 0; this.root = new THREE.Group();
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(0.34, 8), ps1Material({ map: null, color: 0x000000, unlit: true, alpha: 0.5, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2;
  }
  async init() {
    const [g, t] = await Promise.all([loadSkeletonGLB(), loadSkeletonTexture('base')]);
    this.actor = new SkeletonActor(g, t); this.root.add(this.actor.root);
    this.actor.onStep = (run) => this.game.audio.sfx('step', { floor: this.game.world.zone?.def.floor, run });
  }
  place(x, z, yaw = 0) { this.pos.set(x, 0, z); this.yaw = yaw; this.vel.set(0, 0, 0); this.seat = null; this.sync(); }
  setYaw(y) { this.yaw = y; this.sync(); }
  lock(v) { this.locked = v; if (v) this.vel.set(0, 0, 0); }
  get sitting() { return !!this.seat; }
  sync() { this.actor.root.position.copy(this.pos); if (this.seat) this.actor.root.position.y = (this.seat.h ?? 0.47) + 0.05 - 0.406; this.actor.root.rotation.y = this.yaw; this.shadow.position.set(this.pos.x, 0.025, this.pos.z); }
  async sitOn(seat) {
    // desplazamiento breve hasta el asiento, después pose sentada
    this.lock(true); this.actor.setState('idle');
    const from = this.pos.clone(), to = new THREE.Vector3(seat.x, 0, seat.z), toYaw = seat.yaw;
    const t0 = performance.now(); const dur = 450;
    await new Promise((res) => { const step = () => { const k = Math.min(1, (performance.now() - t0) / dur); this.pos.lerpVectors(from, to, k); let d = toYaw - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * 0.25; this.actor.update(0.016, 1.5); this.actor.setState('walk'); this.sync(); k < 1 ? requestAnimationFrame(step) : res(); }; step(); });
    this.yaw = toYaw; this.seat = seat; this.actor.setState('sit'); this.actor.root.position.y = (seat.h ?? 0.47) + 0.05 - 0.406; this.game.audio.sfx('sit'); this.lock(false);
  }
  stand() {
    if (!this.seat) return; const s = this.seat; this.seat = null; this.actor.setState('idle'); this.actor.root.position.y = 0;
    this.pos.x += Math.sin(this.yaw) * 0.55; this.pos.z += Math.cos(this.yaw) * 0.55; resolve(this.pos, RADIUS, this.game.world.zone.colliders); this.sync();
    this.game.onStand(s.id);
  }
  update(dt, input, cam, zone, settings) {
    const a = this.actor, locked = this.locked || this.game.cutscene;
    if (this.seat) {
      a.root.position.y = (this.seat.h ?? 0.47) + 0.05 - 0.406;
      if (!locked && (input.hit('KeyE', 'Space') || input.held('KeyW', 'KeyA', 'KeyS', 'KeyD'))) { input.pressed.delete('KeyE'); this.stand(); }
      a.update(dt, 0); this.sync(); return;
    }
    let mx = 0, mz = 0;
    if (!locked) { if (input.held('KeyW')) mz += 1; if (input.held('KeyS')) mz -= 1; if (input.held('KeyA')) mx -= 1; if (input.held('KeyD')) mx += 1; }
    const run = !locked && input.held('ShiftLeft', 'ShiftRight');
    const dir = new THREE.Vector3(); const l = Math.hypot(mx, mz);
    if (l > 0) { dir.addScaledVector(cam.forward, mz / l).addScaledVector(cam.right, mx / l); }
    const maxSpeed = (run ? 4.6 : 2.5) * settings.moveSens;
    const target = dir.multiplyScalar(maxSpeed);
    const acc = 1 - Math.exp(-(l > 0 ? 14 : 18) * dt);
    this.vel.lerp(target, acc); if (l === 0 && this.vel.lengthSq() < 0.01) this.vel.set(0, 0, 0);
    this.pos.addScaledVector(this.vel, dt); resolve(this.pos, RADIUS, zone.colliders);
    this.speed = this.vel.length();
    if (this.speed > 0.25) { const ty = Math.atan2(this.vel.x, this.vel.z); let d = ty - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * (1 - Math.exp(-14 * dt)); }
    if (!a.busy && !['lie', 'getup'].includes(a.state)) a.setState(this.speed > 3.4 ? 'run' : this.speed > 0.25 ? 'walk' : (a.state === 'walk' || a.state === 'run' ? 'idle' : a.state === 'sit' ? 'idle' : a.state));
    if (a.state === 'getup' && a.stateT > 1.4) a.setState('idle');
    a.update(dt, this.speed); this.sync();
  }
}
