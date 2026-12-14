import * as THREE from 'three';
import { shared, setLighting, setPointLights } from '../engine/PS1Material.js';
import { buildWitch } from '../characters/Witch.js';

// Retrato 3D del diálogo: el modelo se renderiza en baja resolución sobre un canvas transparente que sobresale del marco.
const BUILD = { witch: () => { const g = buildWitch(); return { root: g, cam: { pos: [0.15, 1.5, 2.2], look: [-0.12, 1.4, 0], fov: 30 }, yaw: 0.35 }; } };
const RES = [62, 90];   // píxeles internos (se escala con nearest)
export class Portrait3D {
  constructor(canvas, game) {
    this.game = game; this.canvas = canvas; this.kind = null; this.active = false; this.t = 0;
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, premultipliedAlpha: false }); this.gl.setClearColor(0x000000, 0); this.gl.setSize(RES[0], RES[1], false);
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30, RES[0] / RES[1], 0.1, 50);
    this.res = new THREE.Vector2(RES[0], RES[1]); this.items = {};
  }
  show(kind) {
    if (this.model) { this.scene.remove(this.model.root); this.model = null; }
    this.kind = kind; this.active = !!kind; this.canvas.style.display = kind ? 'block' : 'none'; if (!kind) return;
    const m = (this.items[kind] ||= BUILD[kind]()); this.model = m; this.scene.add(m.root); m.root.position.set(0, -500, 0);   // lejos del resto del mundo: así no le afectan luces de la zona
    this.cam.fov = m.cam.fov; this.cam.updateProjectionMatrix();
    this.cam.position.set(m.cam.pos[0], m.cam.pos[1] - 500, m.cam.pos[2]); this.cam.lookAt(m.cam.look[0], m.cam.look[1] - 500, m.cam.look[2]);
  }
  render(dt, time) {
    if (!this.active || !this.model) return; this.t += dt; const m = this.model;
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
