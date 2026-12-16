import * as THREE from 'three';
import { shared, setLighting, setPointLights } from '../engine/PS1Material.js';
import { buildWitch } from '../characters/Witch.js';


// Retrato 3D del diálogo: el modelo se renderiza en baja resolución sobre un canvas transparente que sobresale del marco.
import { buildGhost, buildStool } from '../characters/Props.js';
import { buildFox, buildCrow, buildSnail, buildRoot } from '../characters/Forest.js';
import { buildNotary, buildOrfeo, buildTwin, buildMerchant } from '../characters/City.js';
import { SkeletonActor, loadSkeletonGLB, loadSkeletonTexture } from '../characters/SkeletonActor.js';
import { ps1Material } from '../engine/PS1Material.js';
import { tex } from '../engine/Textures.js';

const CAM = (pos, look, fov = 30) => ({ pos, look, fov });
const skel = (texName, tint = 0xffffff) => async () => {
  const [g, t] = await Promise.all([loadSkeletonGLB(), loadSkeletonTexture(texName)]);
  const a = new SkeletonActor(g, t, { tint }); a.setState('idle');
  return { root: a.root, cam: CAM([0.1, 0.95, 2.7], [0, 0.82, 0], 30), yaw: 0.3, tick: (dt) => a.update(dt, 0) };
};
const door = () => {
  const g = new THREE.Group(), wood = ps1Material({ map: tex.wood(0x5d4030) }), frame = ps1Material({ map: tex.wood(0x3e3028) }), metal = ps1Material({ map: tex.metal(0xb89a50) });
  const b = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); g.add(o); };
  b(0.14, 2.4, 0.3, frame, -0.6, 0, 0); b(0.14, 2.4, 0.3, frame, 0.6, 0, 0); b(1.34, 0.16, 0.3, frame, 0, 2.4, 0); b(1.1, 2.3, 0.1, wood, 0, 0, 0.02); b(0.09, 0.09, 0.14, metal, 0.38, 1.1, 0.08);
  return { root: g, cam: CAM([0.1, 1.5, 3.2], [0, 1.2, 0], 30), yaw: 0.25 };
};
const BUILD = {
  witch: async () => ({ root: buildWitch(), cam: CAM([0.15, 1.5, 2.2], [-0.12, 1.4, 0]), yaw: 0.35 }),
  ghost: async () => { const g = buildGhost(); g.scale.setScalar(1); return { root: g, cam: CAM([0.1, 1.15, 2.4], [0, 1.1, 0]), yaw: 0.25 }; },
  stool: async () => ({ root: buildStool(), cam: CAM([0.1, 1.0, 2.5], [0, 0.85, 0]), yaw: 0.3 }),
  fox: async () => ({ root: buildFox(), cam: CAM([0.1, 1.2, 2.6], [0, 1.05, 0]), yaw: 0.3 }),
  crow: async () => ({ root: buildCrow(), cam: CAM([0.1, 0.8, 2.0], [0, 0.75, 0], 32), yaw: 0.3 }),
  snail: async () => ({ root: buildSnail(), cam: CAM([0.2, 0.5, 1.8], [0, 0.3, 0], 32), yaw: 0.5 }),
  notary: async () => ({ root: buildNotary(), cam: CAM([0.1, 1.5, 3.3], [0, 1.3, 0], 30), yaw: 0.25 }),
  orfeo: async () => ({ root: buildOrfeo(), cam: CAM([0.1, 1.0, 2.6], [0, 0.95, 0], 30), yaw: 0.25 }),
  twinA: async () => ({ root: buildTwin(0xc8a040), cam: CAM([0.1, 1.0, 2.6], [0, 0.95, 0], 30), yaw: 0.25 }),
  twinB: async () => ({ root: buildTwin(0x5a7ac8, 0x6a4a2a), cam: CAM([0.1, 1.0, 2.6], [0, 0.95, 0], 30), yaw: -0.25 }),
  merchant: async () => ({ root: buildMerchant(), cam: CAM([0.1, 1.2, 3.0], [0, 1.05, 0], 30), yaw: 0.25 }),
  root: async () => ({ root: buildRoot(), cam: CAM([0.1, 2.5, 4.4], [0, 2.4, 0], 36), yaw: 0.15 }),
  skull: skel('base'), pip: skel('variant2'), gbc: skel('gbc'), door,
};
const RES = [62, 90];   // píxeles internos (se escala con nearest)
export class Portrait3D {
  constructor(canvas, game) {
    this.game = game; this.canvas = canvas; this.kind = null; this.active = false; this.t = 0;
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, premultipliedAlpha: false }); this.gl.setClearColor(0x000000, 0); this.gl.setSize(RES[0], RES[1], false);
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30, RES[0] / RES[1], 0.1, 50);
    this.res = new THREE.Vector2(RES[0], RES[1]); this.items = {};
  }
  async show(kind) {
    if (this.model) { this.scene.remove(this.model.root); this.model = null; }
    this.kind = kind; this.active = !!kind; this.canvas.style.display = kind ? 'block' : 'none'; if (!kind) return;
    const m = (this.items[kind] ||= await BUILD[kind]()); if (this.kind !== kind) return; this.model = m; this.scene.add(m.root); m.root.position.set(0, -500, 0);   // lejos del resto del mundo: así no le afectan luces de la zona
    this.cam.fov = m.cam.fov; this.cam.updateProjectionMatrix();
    this.cam.position.set(m.cam.pos[0], m.cam.pos[1] - 500, m.cam.pos[2]); this.cam.lookAt(m.cam.look[0], m.cam.look[1] - 500, m.cam.look[2]);
  }
  render(dt, time) {
    if (!this.active || !this.model) return; this.t += dt; const m = this.model; m.tick?.(dt);
    m.root.rotation.y = m.yaw + Math.sin(this.t * 0.9) * 0.12; m.root.position.y = -500 + Math.sin(this.t * 1.6) * 0.012;
    const moths = m.root.userData.moths; if (moths) { moths.position.y = Math.sin(this.t * 2.2) * 0.04; moths.rotation.y = Math.sin(this.t * 1.1) * 0.2; }
    // iluminación propia (luz cálida de tienda) y resolución propia; después se restaura la de la zona
    const prevRes = shared.uRes.value.clone();
    shared.uRes.value.copy(this.res);
    setLighting({ ambient: 0x68647e, sun: 0x988a78, sunDir: [0.5, 0.7, 1], fog: 0x000000, fogNear: 60, fogFar: 120 });
    setPointLights([{ pos: new THREE.Vector3(1.4, 1.9 - 500, 2.2), color: 0xffc888, range: 9, intensity: 1.1 }], time);
    this.gl.render(this.scene, this.cam);
    shared.uRes.value.copy(prevRes);
    const z = this.game.world?.zone; if (z) { z.applyLighting(); setPointLights(z.lights, time); }
  }
}
