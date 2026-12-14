import * as THREE from 'three';
// Cámara 3D inclinada (no ortográfica): perspectiva con pitch fijo ~52°, seguimiento suave, giro limitado con Q/E.
export class CameraRig {
  constructor() {
    this.cam = new THREE.PerspectiveCamera(32, 4 / 3, 0.1, 150);
    this.target = new THREE.Vector3(); this.pos = new THREE.Vector3();
    this.yaw = 0; this.yawGoal = 0; this.pitch = THREE.MathUtils.degToRad(50); this.dist = 16.2; this.shakeT = 0; this.lead = new THREE.Vector3();
    this.limit = THREE.MathUtils.degToRad(38);
  }
  snap(p) { this.target.copy(p); this._place(0, true); }
  rotate(dir, sens, dt) { this.yawGoal = THREE.MathUtils.clamp(this.yawGoal + dir * 1.3 * sens * dt, -this.limit, this.limit); }
  shake(t = 0.4) { this.shakeT = t; }
  update(dt, p, vel, sens = 1) {
    const k = 1 - Math.exp(-dt * 5 * sens);
    this.lead.lerp(new THREE.Vector3(vel.x, 0, vel.z).multiplyScalar(0.25), 1 - Math.exp(-dt * 2));   // anticipa ligeramente el movimiento
    const goal = new THREE.Vector3(p.x, 0.7, p.z).add(this.lead);
    this.target.lerp(goal, k);
    this.yaw += (this.yawGoal - this.yaw) * (1 - Math.exp(-dt * 6 * sens));
    this._place(dt);
  }
  _place(dt) {
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const off = new THREE.Vector3(Math.sin(this.yaw) * cp * this.dist, sp * this.dist, Math.cos(this.yaw) * cp * this.dist);
    this.pos.copy(this.target).add(off);
    if (this.shakeT > 0) { this.shakeT -= dt; this.pos.x += (Math.random() - 0.5) * 0.15; this.pos.y += (Math.random() - 0.5) * 0.15; }
    this.cam.position.copy(this.pos); this.cam.lookAt(this.target);
  }
  // dirección de avance en el plano XZ según la cámara
  get forward() { return new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)); }
  get right() { return new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)); }
}
