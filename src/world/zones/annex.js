import * as THREE from 'three';
import { tex } from '../../engine/Textures.js';
import { mat, mesh, boxGeo } from '../builders.js';
import { desk, plant, doorFrame } from '../props.js';
import { NPC } from '../../characters/NPC.js';
import { spawnMim } from '../companions.js';

// ZONA 3 — OFICINA DE OBJETOS PERDIDOS. La tienda de MR. NULL: vende objetos que no existen.
export default {
  id: 'annex', name: 'OBJETOS PERDIDOS', floor: 'wood', music: 'annex', warp: 0.08,
  lighting: { ambient: 0x705866, sun: 0x3c2c38, sunDir: [-0.2, 1, 0.4], fog: 0x140e1a, fogNear: 10, fogFar: 32 },
  spawns: { default: [-6.4, 0, Math.PI / 2], from_lobby: [-6.4, 0, Math.PI / 2] },
  build(zone, game) {
    const S = game.state, wp = tex.wallpaper(0x7a5468, 0x6a4658), wood = tex.wood(0x6b4a32);
    zone.floor({ w: 16, d: 11, x: 0, z: -0.5, map: tex.wood(0x7a5638), tile: 2, seg: 1.5 });
    zone.box({ x: 0, z: -0.5, w: 16, d: 11, h: 0.8, y: -0.83, map: tex.void(0x1c1a26), collide: false });
    zone.box({ x: 0, z: -6.2, w: 16.4, d: 0.4, h: 4.2, map: wp, tile: 2.2, collide: false }); zone.collide(0, -6.4, 17.5, 0.8);
    zone.box({ x: -8.2, z: -4.1, w: 0.4, d: 4.2, h: 1.5, map: wp, tile: 2.2, collide: false }); zone.box({ x: -8.2, z: 3.2, w: 0.4, d: 4.8, h: 1.5, map: wp, tile: 2.2, collide: false });
    // salida al Vestíbulo: se ve de canto con esta cámara, así que se marca con postes, un rótulo en el suelo y luz azul (legible desde arriba)
    for (const pz of [-2.3, 0.3]) zone.box({ x: -8.2, z: pz, w: 0.45, d: 0.45, h: 2.2, map: tex.wood(0x4a3426), tile: 1, collide: false });
    { const fs = mesh(new THREE.PlaneGeometry(2.6, 1.0), mat(tex.sign('← VESTÍBULO', { w: 64, h: 24, size: 16, bg: 0x20243c, fg: 0xb8c4ff }), { unlit: true }), -6.9, 0.04, -1); fs.rotation.x = -Math.PI / 2; zone.add(fs); }   // rótulo en el suelo (UV completas)
    zone.light(-7.6, 1.5, -1, 0x8a90ff, 5.5, 1.0, 0.03);
    zone.collide(-8.4, -4.1, 0.8, 4.2); zone.collide(-8.4, 3.2, 0.8, 4.8);
    zone.box({ x: 8.2, z: -0.5, w: 0.4, d: 11, h: 1.5, map: wp, tile: 2.2, collide: false }); zone.collide(8.4, -0.5, 0.8, 11.5); zone.collide(0, 5.4, 17.5, 0.8);
    zone.floor({ w: 5, d: 3.2, x: 3.5, z: -1.2, y: 0.03, map: tex.cloth(0x3a2a52), tile: 1.5 });
    // mostrador de MR. NULL
    desk(zone, 3.5, -1.3, 5.4, 1.1, 1.05, 0x4a3426);
    zone.panel({ x: 3.5, y: 3.4, z: -5.98, w: 4.2, h: 1.1, map: tex.sign('NULL & VACÍO, S.A.', { w: 64, h: 16, size: 13, bg: 0x2a1a30, fg: 0xe8c890 }), unlit: false });
    zone.panel({ x: 3.5, y: 1.55, z: -0.72, w: 1.8, h: 0.8, map: tex.sign('GARANTÍA\nINEXISTENTE', { w: 64, h: 28, size: 12, bg: 0x2a2438, fg: 0xe8dcc0 }), unlit: false });
    // estanterías con "objetos inexistentes": cubos translúcidos (dither) que giran
    const shelfTex = tex.wood(0x4a3426); const ghosts = [];
    for (const sx of [-3, 3.4, 6.8]) {
      zone.box({ x: sx, z: -5.5, w: 3.0, d: 0.7, h: 1.5, map: shelfTex, tile: 1.5 });
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        const m = mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), mat(tex.solid([0xd0c0e0, 0xe0d0a0, 0xa0d0c8][(r + c) % 3]), { alpha: 0.35, emissive: 0x181420, depthWrite: false }), sx - 1 + c * 1.0, 0.55 + r * 0.75, -5.1);
        m.userData.ph = r * 3 + c; zone.add(m); ghosts.push(m);
      }
    }
    zone.onUpdate((dt, t) => { for (const m of ghosts) { m.rotation.y += dt * 0.6; m.position.y += Math.sin(t * 1.1 + m.userData.ph) * dt * 0.05; } });
    zone.interact({ id: 'an_shelf', x: 3.4, z: -4.2, r: 1.8, prompt: 'Examinar las estanterías', act: async (g) => {
      await g.examine(['Cajas, frascos, un paraguas, una gaviota... todo translúcido. Cada cosa tiene una etiqueta: «No existe», «No existe (agotado)», «No existe, pero en rojo».', 'Al acercar la mano, atraviesas un frasco. Notas un olor a martes.']); g.mimSays('Mr. Null es muy honesto con lo de que no existen. Es lo único honesto que tiene.'); } });
    // cajón de perdidos
    zone.box({ x: -4.5, z: 3.2, w: 1.4, d: 1.0, h: 0.8, map: tex.wood(0x8a6a44), tile: 1 }); zone.panel({ x: -4.5, y: 0.5, z: 2.69, w: 1.1, h: 0.4, map: tex.sign('PERDIDOS', { w: 32, h: 12, size: 12, bg: 0x2a2438, fg: 0xe8dcc0 }), unlit: false });
    zone.interact({ id: 'an_lost', x: -4.5, z: 2.2, r: 1.6, prompt: 'Rebuscar en el cajón', act: async (g) => {
      const n = S.inc('lostbox'); g.player.actor.play('reach', 0.7); await g.sleep(350);
      const lines = [['Un paraguas sin lluvia. Una pierna de repuesto (no es tuya, probablemente). Una nota: «volved a por mí».'], ['Un guante izquierdo. Otro guante izquierdo. Todos los guantes de este cajón son izquierdos. Nadie sabe por qué.'], ['Un diente de leche. Se te ocurre devolverlo, pero ¿a quién? Lo dejas donde estaba.'], ['El cajón no tiene nada hoy. Pero tiene esa forma de no tener nada que parece una espera.']];
      await g.examine(lines[Math.min(n - 1, 3)]); } });
    plant(zone, -6.8, -5);
    // salida al vestíbulo (oeste)
    zone.trigger({ id: 'to_lobby', x0: -9.6, x1: -7.6, z0: -2.2, z1: 0.2, fn: async (g) => { g.audio.sfx('door'); await g.world.go('lobby', 'from_annex'); } });

    // luces
    zone.light(-3, 3.2, -1, 0xd8a8ff, 9, 0.8); zone.light(3.5, 2.6, -2, 0xffd890, 9, 1.0, 0.08); zone.light(6, 3.0, 3, 0xa8e8d0, 8, 0.6); zone.light(-6.5, 2.4, -1, 0xffc090, 6, 0.5);
    // PNJ
    const nl = new NPC({ id: 'null', name: 'MR. NULL', kind: 'null', x: 3.5, z: -2.7, yaw: 0, convId: 'null', voice: { pitch: 110, wave: 'square' }, shadow: 0.5, bob: 0.02 });
    zone.addNpc(nl, 0.8); nl.root.position.y = 0;
    zone.interact({ id: 'npc_null', target: nl.root.position, r: 2.6, prompt: 'Hablar con Mr. Null', act: (g) => g.talk('null') });
    const mim = spawnMim(zone, game, -5.5, 0); mim.setVisible(!!S.get('met_mim')); mim.root.position.set(game.player.pos.x - 1, 0, game.player.pos.z + 1);
    zone.mimSays = (t) => game.bark(mim.root, t);
  },
  async enter(game) {
    const S = game.state; game.addJournal('places/annex');
    if (!S.get('met_null')) { game.hint('Una comerciante con sombrero de bruja ordena algo que no está.', 4500); }
  },
};
