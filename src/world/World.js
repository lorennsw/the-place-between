import * as THREE from 'three';
import { Zone } from './Zone.js';
import { ZONES } from './zones/index.js';
import { buildGem } from '../characters/Props.js';

// Gestor de zonas: construye, descarga y hace transiciones con fundido.
export class World {
  constructor(game) { this.game = game; this.scene = new THREE.Scene(); this.zone = null; this.transitioning = false; }
  async load(id, spawn = 'default', { instant = false, restore = null } = {}) {
    const g = this.game, def = ZONES[id]; if (!def) throw new Error('Zona desconocida: ' + id);
    this.unload();
    const S = g.state; S.zone = id; S.visits[id] = (S.visits[id] || 0) + 1;
    const zone = new Zone(g, def); this.zone = zone; def.build(zone, g);
    this.scene.add(zone.group); this.scene.add(g.player.root, g.player.shadow);
    for (const m of zone.markers) m.userData.marker = true;
    zone.applyLighting(); this.scene.background = new THREE.Color(def.lighting.fog); this.scene.fog = null;
    g.renderer.setWarp(def.warp || 0);
    const sp = restore || (def.spawns[spawn] || def.spawns.default);
    g.player.place(sp[0], sp[1], sp[2] ?? 0); g.player.actor.setState(g.player.actor.state === 'lie' ? 'lie' : 'idle');
    g.cameraRig.snap(g.player.pos);
    if (def.music === 'silence') g.audio.silence(); else g.audio.music(def.music);
    await Promise.all(zone.npcs.map((n) => n.pending).filter(Boolean));
    g.ui.zoneCard(def.name);
    S.spawn = spawn;
    return zone;
  }
  unload() {
    const z = this.zone; if (!z) return; z.dispose(); this.scene.remove(z.group); this.scene.remove(this.game.player.root, this.game.player.shadow);
    z.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); this.zone = null;
  }
  // transición con fundido a negro
  async go(id, spawn = 'default') {
    if (this.transitioning) return; this.transitioning = true; const g = this.game; g.player.lock(true);
    try {
      await g.fadeOut(450); const prev = this.zone?.id; await this.load(id, spawn); g.player.lock(true);
      await g.fadeIn(450); await g.onEnterZone(id, spawn, prev); g.autosave();
    } finally { this.transitioning = false; g.player.lock(false); }
  }
}
