import * as THREE from 'three';
import { NPC } from '../characters/NPC.js';
import { buildGem } from '../characters/Props.js';
import { resolve } from './collision.js';

// MIM, el fantasma, acompaña al jugador por las zonas una vez presentado.
export function spawnMim(zone, game, x, z) {
  const mim = new NPC({ id: 'mim', name: 'MIM', kind: 'ghost', x, z, convId: 'mim', voice: { pitch: 520, wave: 'triangle' }, shadow: 0.3 });
  mim.faceRange = 99; zone.addNpc(mim); zone.mim = mim;
  zone.onUpdate((dt) => {
    if (!game.state.get('mim_follow') || mim.busyScripted) return;
    const p = game.player.pos, dx = mim.root.position.x - p.x, dz = mim.root.position.z - p.z, d = Math.hypot(dx, dz) || 1;
    if (d > 2.2) { const k = 1 - Math.exp(-2.2 * dt); mim.root.position.x += (p.x + (dx / d) * 1.7 - mim.root.position.x) * k; mim.root.position.z += (p.z + (dz / d) * 1.7 - mim.root.position.z) * k; }
    resolve(mim.root.position, 0.3, zone.colliders);   // Mim también respeta muros y muebles: no atraviesa paredes ni se sale al vacío
  });
  zone.interact({ id: 'npc_mim', target: mim.root.position, r: 1.9, if: () => mim.visible, prompt: 'Hablar con Mim', act: (g) => g.talk('mim') });
  return mim;
}
export { buildGem };
