import * as THREE from 'three';
import { tex } from '../../engine/Textures.js';
import { mat, mesh } from '../builders.js';
import { chair, doorFrame } from '../props.js';
import { NPC } from '../../characters/NPC.js';

// ZONA 4 — LA SALA BLANCA (secreta). Sin música, sin ambiente. Sólo tus pasos. Un dibujo en la pared.
// Cambia si la visitas varias veces: la segunda vez, alguien de otra memoria se ha colado en una esquina.
export default {
  id: 'quiet', name: 'LA SALA BLANCA', floor: 'white', music: 'silence', warp: 0,
  lighting: { ambient: 0x8a8c98, sun: 0x30303a, sunDir: [0.1, 1, 0.5], fog: 0xcfd0d8, fogNear: 10, fogFar: 26 },
  spawns: { default: [-2.6, 1.6, Math.PI / 2] },
  build(zone, game) {
    const S = game.state, white = tex.plaster(0xc8c9d0);
    zone.floor({ w: 8, d: 8, map: tex.tiles(0xcfd0d6, 0xc0c1c8, 0x9a9ba4), tile: 2, seg: 1.5 });
    zone.box({ x: 0, z: 0, w: 8, d: 8, h: 0.6, y: -0.63, map: white, collide: false });
    zone.box({ x: 0, z: -4.2, w: 8.8, d: 0.4, h: 4, map: white, tile: 2.2, collide: false }); zone.collide(0, -4.4, 9, 0.8);
    zone.box({ x: -4.2, z: 0, w: 0.4, d: 8, h: 4, map: white, tile: 2.2, collide: false }); zone.collide(-4.4, 0, 0.8, 9);
    zone.box({ x: 4.2, z: 0, w: 0.4, d: 8, h: 4, map: white, tile: 2.2, collide: false }); zone.collide(4.4, 0, 0.8, 9); zone.collide(0, 4.4, 9, 0.8);
    chair(zone, 0.2, 1.6, Math.PI, { wood: 0xd8d0c0 });
    // el dibujo
    zone.panel({ x: 0, y: 1.9, z: -3.98, w: 1.6, h: 1.6, map: tex.drawing(), unlit: false });
    zone.light(0, 3.2, -1.5, 0xfff0d0, 9, 0.5); zone.light(0, 1.2, 2.5, 0xffe8c0, 5, 0.2);
    zone.interact({ id: 'qt_drawing', x: 0, z: -3.0, r: 1.8, prompt: 'Mirar el dibujo', act: async (g) => {
      await g.examine(['Un dibujo hecho con lápices de colores, pegado con cinta. Un esqueleto y un fantasma cogidos de la mano. Un sol. Hierba.', 'Abajo, un nombre escrito con letra torpe: «T _ _ O». Está tachado en rojo, con mucha fuerza, como por alguien que se arrepintió.']);
      await g.giveMemory('mem_drawing'); g.secrets.discover('s_quiet'); } });
    // puerta de salida
    doorFrame(zone, -4.0, 1.6, { w: 1.2, h: 2.3, rotY: Math.PI / 2, light: 0x2a2038, closed: false, onWall: true });
    zone.trigger({ id: 'exit_quiet', x0: -5.4, x1: -3.1, z0: 0.4, z1: 2.8, fn: async (g) => { g.audio.sfx('door'); await g.world.go('lobby', 'from_quiet'); } });
    zone.interact({ id: 'qt_sit', x: 0.2, z: 1.6, r: 1.4, prompt: 'Sentarse', act: async (g) => { await g.player.sitOn({ id: 'qt_chair', x: 0.2, z: 1.75, yaw: Math.PI, h: 0.47 }); await g.sleep(600); } });
    // el otro: un esqueleto de cuatro tonos de verde (sólo a partir de la segunda visita)
    if ((S.visits.quiet || 0) >= 2) {
      const gb = new NPC({ id: 'gbc', name: 'PIXEL', kind: 'gbc', texture: 'gbc', scale: 0.5, x: 2.9, z: -2.7, yaw: Math.PI, convId: 'gbc', voice: { pitch: 880, wave: 'square' }, shadow: 0.3, face: false });
      zone.addNpc(gb, 0.6); zone.interact({ id: 'npc_gbc', target: gb.root.position, r: 1.8, prompt: 'Hablar con el esqueleto verde', act: (g) => g.talk('gbc') });
    }
    // los ecos de la propia soledad: tras un minuto inmóvil, se oye un tarareo
    let still = 0;
    zone.onUpdate((dt) => { if (S.get('hum_heard')) return; if (game.idleTime > 1) still += dt; else still = 0; if (still > 60) { S.set('hum_heard', 1); game.audio.sfx('hum'); game.secrets.discover('s_hum'); game.narrate(['...alguien tararea, muy lejos. Una nana. Dura seis notas. Después, otra vez el silencio.']); } });
  },
  async enter(game) { game.addJournal('places/quiet'); },
};
