import * as THREE from 'three';
import { Zone } from '../world/Zone.js';
import { ZONES } from '../world/zones/index.js';
import { SkeletonActor, loadSkeletonGLB, loadSkeletonTexture } from '../characters/SkeletonActor.js';
import { setLighting, setPointLights } from '../engine/PS1Material.js';

// Escena del menú principal: la Habitación, con el esqueleto sentado bajo la lámpara. Cambia con tu progreso (la puerta se abre si completaste un capítulo).
export class TitleScene {
  constructor(game) { this.game = game; this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 100); this.t = 0; }
  async init() {
    const g = this.game, def = ZONES.awakening; const zone = new Zone(g, def); def.build(zone, g); this.zone = zone;
    zone.litLamp(true); this.scene.add(zone.group); this.scene.background = new THREE.Color(def.lighting.fog);
    const [gl, tx] = await Promise.all([loadSkeletonGLB(), loadSkeletonTexture('base')]);
    this.actor = new SkeletonActor(gl, tx); this.actor.root.position.set(-3, 0.47 + 0.05 - 0.406, 0.95); this.actor.root.rotation.y = 0.25; this.actor.setState('sit'); this.scene.add(this.actor.root);
    this.opened = this.game.meta.chaptersCompleted.length > 0;
  }
  update(dt, time) {
    this.t += dt; const a = this.t * 0.07;
    this.camera.position.set(Math.sin(a) * 5.5 - 1.5, 2.3 + Math.sin(a * 1.7) * 0.3, Math.cos(a) * 5.5 + 3.2); this.camera.lookAt(-1.6, 0.9, 0.3);
    this.actor.update(dt, 0); this.zone.update(dt, time); setLighting(ZONES.awakening.lighting);
  }
}
