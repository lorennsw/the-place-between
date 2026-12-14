import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ps1Material } from '../engine/PS1Material.js';
import { asset } from '../core/config.js';

// El GLB original (PSX Low Poly Skeleton, Puck, CC0) no trae rig ni animaciones: son 19 mallas rígidas.
// tools/build-skeleton.mjs las monta en 15 articulaciones; aquí se animan de forma 100% procedural.
let gltfPromise = null;
export function loadSkeletonGLB() { return (gltfPromise ||= new GLTFLoader().loadAsync(asset('models/skeleton.glb'))); }
const texCache = {};
export function loadSkeletonTexture(name = 'base') {
  return (texCache[name] ||= new THREE.TextureLoader().loadAsync(asset(`textures/skeleton_${name}.png`)).then((t) => {
    t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.NoColorSpace; t.flipY = false; return t;
  }));
}
const JOINTS = ['hips', 'chest', 'head', 'shoulder_l', 'shoulder_r', 'elbow_l', 'elbow_r', 'wrist_l', 'wrist_r', 'hip_l', 'hip_r', 'knee_l', 'knee_r', 'ankle_l', 'ankle_r'];
const DAMP = 14;

export class SkeletonActor {
  constructor(gltf, texture, { scale = 1, tint = 0xffffff, alpha = 1 } = {}) {
    this.root = new THREE.Group();                 // posición/yaw en el mundo
    this.body = new THREE.Group(); this.root.add(this.body);    // tumbarse, inclinar
    this.model = gltf.scene.clone(true); this.body.add(this.model);
    this.root.scale.setScalar(scale);
    this.material = ps1Material({ map: texture, color: tint, alpha, emissive: 0x1c1a18 });
    this.j = {}; this.rest = {};
    this.model.traverse((o) => {
      if (o.isMesh) o.material = this.material;
      if (o.name.startsWith('J_')) { const n = o.name.slice(2); this.j[n] = o; this.rest[n] = o.position.clone(); }
    });
    this.cur = {}; this.tgt = {};
    for (const n of JOINTS) { this.cur[n] = [0, 0, 0]; this.tgt[n] = [0, 0, 0]; }
    this.hipY = this.rest.hips.y; this.curHipDY = 0; this.tgtHipDY = 0; this.curBodyRX = 0; this.tgtBodyRX = 0; this.curBodyY = 0; this.tgtBodyY = 0;
    this.state = 'idle'; this.stateT = 0; this.phase = 0; this.lookYaw = 0; this.lookGoal = 0; this.stepped = false; this.onStep = null;
    this.time = Math.random() * 10; this.speed = 0; this.oneShot = null;
  }
  setState(s) { if (this.state !== s) { this.state = s; this.stateT = 0; } }
  // animación de un solo disparo que vuelve a idle
  play(s, secs = 0.8) { this.oneShot = { s, t: secs }; this.setState(s); }
  lookAt(yawRel) { this.lookGoal = THREE.MathUtils.clamp(yawRel, -1.0, 1.0); }
  // fija la pose al instante (sin transición desde la anterior)
  snap(s) { this.setState(s); this.update(0); for (const n of JOINTS) this.cur[n] = [...this.tgt[n]]; this.curBodyRX = this.tgtBodyRX; this.curBodyY = this.tgtBodyY; this.curHipDY = this.tgtHipDY; this.update(0); }
  get busy() { return !!this.oneShot; }

  update(dt, speed = 0) {
    this.time += dt; this.stateT += dt; this.speed = speed;
    if (this.oneShot) { this.oneShot.t -= dt; if (this.oneShot.t <= 0) { this.oneShot = null; if (!['sit', 'lie'].includes(this.state)) this.setState('idle'); } }
    const T = (n, x = 0, y = 0, z = 0) => { this.tgt[n] = [x, y, z]; };
    const t = this.time, s = this.state;
    for (const n of JOINTS) this.tgt[n] = [0, 0, 0];
    T('shoulder_l', 0, 0, -0.62); T('shoulder_r', 0, 0, 0.62); T('elbow_l', -0.25); T('elbow_r', -0.25);
    T('hip_l', 0, 0, -0.17); T('hip_r', 0, 0, 0.17);
    this.tgtHipDY = 0; this.tgtBodyRX = 0; this.tgtBodyY = 0;
    const breath = Math.sin(t * 2.1);

    if (s === 'idle') {
      T('chest', 0.02 + breath * 0.02, Math.sin(t * 0.4) * 0.05); T('head', Math.sin(t * 0.8) * 0.03, this.lookYaw);
      T('shoulder_l', breath * 0.03, 0, -0.62 - breath * 0.02); T('shoulder_r', breath * 0.03, 0, 0.62 + breath * 0.02);
      this.phase = 0;
    } else if (s === 'walk' || s === 'run') {
      const run = s === 'run', a = run ? 1.0 : 0.7, f = run ? 12 : 8.2;
      const prev = this.phase; this.phase += dt * f * Math.min(1.4, 0.5 + speed * 0.28);
      const ph = this.phase, sn = Math.sin(ph), cs = Math.cos(ph);
      T('hip_l', sn * 0.75 * a, 0, -0.12); T('hip_r', -sn * 0.75 * a, 0, 0.12);
      T('knee_l', Math.max(0, -cs) * 1.0 * a + 0.05, 0, 0); T('knee_r', Math.max(0, cs) * 1.0 * a + 0.05, 0, 0);
      T('ankle_l', -Math.max(0, -cs) * 0.3 * a); T('ankle_r', -Math.max(0, cs) * 0.3 * a);
      T('shoulder_l', -sn * 0.7 * a, 0, -0.5); T('shoulder_r', sn * 0.7 * a, 0, 0.5);
      T('elbow_l', -0.35 - (run ? 0.9 : 0)); T('elbow_r', -0.35 - (run ? 0.9 : 0));
      T('chest', run ? 0.3 : 0.08, sn * 0.18 * a); T('head', run ? -0.18 : -0.04, -sn * 0.1 * a + this.lookYaw * 0.5);
      this.tgtHipDY = Math.abs(cs) * (run ? 0.05 : 0.03) - 0.01;
      if (Math.floor(prev / Math.PI) !== Math.floor(ph / Math.PI)) this.onStep?.(run);
    } else if (s === 'sit') {
      T('hip_l', -1.52, 0.08, -0.08); T('hip_r', -1.52, -0.08, 0.08); T('knee_l', 1.5); T('knee_r', 1.5); T('ankle_l', 0.0); T('ankle_r', 0.0);
      T('chest', 0.12 + breath * 0.015, 0); T('head', 0.04 + Math.sin(t * 0.7) * 0.04, this.lookYaw + Math.sin(t * 0.3) * 0.12);
      T('shoulder_l', -0.55, 0, -0.3); T('shoulder_r', -0.55, 0, 0.3); T('elbow_l', -1.1); T('elbow_r', -1.1);
      this.tgtHipDY = -0.185;
    } else if (s === 'lie') {
      this.tgtBodyRX = -Math.PI / 2; this.tgtBodyY = 0.12;
      T('chest', 0.0, 0); T('head', 0.05, Math.sin(t * 0.5) * 0.15, 0); T('shoulder_l', 0, 0, -0.3); T('shoulder_r', 0, 0, 0.3);
      T('hip_l', 0, 0, -0.12); T('hip_r', 0, 0, 0.12); this.tgtHipDY = 0;
    } else if (s === 'getup') {
      const k = Math.min(1, this.stateT / 1.2);
      this.tgtBodyRX = -Math.PI / 2 * (1 - k * k); this.tgtBodyY = 0.12 * (1 - k);
      T('chest', 0.7 * (1 - k), 0); T('head', 0.2 * (1 - k), 0); T('hip_l', -0.9 * (1 - k), 0, -0.12); T('hip_r', -0.9 * (1 - k), 0, 0.12);
      T('knee_l', 1.2 * (1 - k)); T('knee_r', 1.2 * (1 - k)); T('shoulder_l', -0.6 * (1 - k), 0, -0.62); T('shoulder_r', -0.6 * (1 - k), 0, 0.62);
    } else if (s === 'reach') {
      T('shoulder_r', -1.45, 0, 0.15); T('elbow_r', -0.2); T('chest', 0.1, -0.15); T('head', 0.05, 0.1); T('shoulder_l', 0.1, 0, -0.55);
    } else if (s === 'pickup') {
      const k = Math.sin(Math.min(1, this.stateT / 0.7) * Math.PI);
      T('chest', 0.9 * k); T('head', 0.2 * k); T('hip_l', -0.5 * k, 0, -0.12); T('hip_r', -0.5 * k, 0, 0.12); T('knee_l', 0.6 * k); T('knee_r', 0.6 * k);
      T('shoulder_r', -1.5 * k, 0, 0.3); T('shoulder_l', -0.5 * k, 0, -0.5); this.tgtHipDY = -0.08 * k;
    } else if (s === 'examine') {   // mano al mentón, cabeza ladeada
      T('shoulder_r', -1.0, 0, 0.2); T('elbow_r', -2.0); T('head', 0.2, 0.25, 0.12); T('chest', 0.06); T('shoulder_l', 0, 0, -0.62);
    } else if (s === 'happy') {
      const hop = Math.abs(Math.sin(this.stateT * 9)); this.tgtBodyY = hop * 0.12;
      T('shoulder_l', 0, 0, 2.5); T('shoulder_r', 0, 0, -2.5); T('elbow_l', -0.4); T('elbow_r', -0.4); T('head', -0.1, Math.sin(this.stateT * 9) * 0.2);
      T('hip_l', 0, 0, 0.3); T('hip_r', 0, 0, -0.3);
    } else if (s === 'sad') {
      T('head', 0.55, 0); T('chest', 0.3); T('shoulder_l', 0.1, 0, -0.35); T('shoulder_r', 0.1, 0, 0.35); T('elbow_l', -0.1); T('elbow_r', -0.1); this.tgtHipDY = -0.02;
    } else if (s === 'shock') {
      const k = Math.max(0, 1 - this.stateT * 2.2); this.tgtBodyY = k * 0.18;
      T('shoulder_l', -0.3, 0, 1.5); T('shoulder_r', -0.3, 0, -1.5); T('elbow_l', -0.8); T('elbow_r', -0.8); T('head', -0.3); T('chest', -0.15);
      T('hip_l', 0, 0, 0.3); T('hip_r', 0, 0, -0.3);
    } else if (s === 'wave') {
      T('shoulder_r', 0, 0, -2.5 + Math.sin(this.stateT * 12) * 0.25); T('elbow_r', -1.3 + Math.sin(this.stateT * 12) * 0.4); T('head', 0, 0.2);
    } else if (s === 'think') {
      T('head', 0.25, Math.sin(t * 0.9) * 0.4); T('shoulder_r', -1.1, 0, 0.2); T('elbow_r', -2.1); T('chest', 0.05);
    }

    const k = 1 - Math.exp(-DAMP * dt);
    for (const n of JOINTS) {
      const c = this.cur[n], g = this.tgt[n], o = this.j[n];
      c[0] += (g[0] - c[0]) * k; c[1] += (g[1] - c[1]) * k; c[2] += (g[2] - c[2]) * k;
      o.rotation.set(c[0], c[1], c[2]);
    }
    this.curHipDY += (this.tgtHipDY - this.curHipDY) * k;
    this.j.hips.position.y = this.hipY + this.curHipDY;
    this.curBodyRX += (this.tgtBodyRX - this.curBodyRX) * (1 - Math.exp(-6 * dt)); this.curBodyY += (this.tgtBodyY - this.curBodyY) * k;
    this.body.rotation.x = this.curBodyRX; this.body.position.y = this.curBodyY;
    this.lookYaw += (this.lookGoal - this.lookYaw) * (1 - Math.exp(-6 * dt));
  }
}
