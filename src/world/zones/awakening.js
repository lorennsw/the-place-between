import * as THREE from 'three';
import { tex } from '../../engine/Textures.js';
import { mat, mesh, boxGeo } from '../builders.js';
import { chair, lampStand, doorFrame, floatingDebris } from '../props.js';
import { buildGem } from '../../characters/Props.js';

// ZONA 1 — LA HABITACIÓN. Sin suelo bajo ella, ni cielo, ni horizonte. Una silla, una lámpara, una puerta.
// (Secreto narrativo: es la habitación de hospital de la abuela. La marca rectangular del suelo es el sitio de la cama.)
export default {
  id: 'awakening', name: 'LA HABITACIÓN', floor: 'tile', music: 'awakening', warp: 0,
  lighting: { ambient: 0x666a8c, sun: 0x3c4060, sunDir: [0.3, 1, 0.5], fog: 0x0a0814, fogNear: 8, fogFar: 24 },
  spawns: { default: [0.6, 2.4, Math.PI], from_lobby: [0, -1.6, 0] },
  build(zone, game) {
    const S = game.state;
    zone.floor({ w: 11, d: 11, map: tex.tiles(0x8d9c8e, 0x7e8e80), tile: 2.2, seg: 1.5 });
    zone.box({ x: 0, z: 0, w: 11, d: 11, h: 0.7, y: -0.73, map: tex.void(0x1c1a26), collide: false });
    for (const [x, z, w, d] of [[0, -6.1, 13, 1.2], [0, 6.1, 13, 1.2], [-6.1, 0, 1.2, 13], [6.1, 0, 1.2, 13]]) zone.collide(x, z, w, d);
    floatingDebris(zone, 34, 9, 9, [0, 7], [0x6a6e78, 0x8a8a7a, 0x4a4658, 0x7d8a7c], 7);
    zone.decal({ x: 1.0, z: 1.4, w: 1.1, d: 2.2, map: tex.solid(0x68776b) });      // marca de una cama que ya no está
    // silla / lámpara / puerta
    chair(zone, -3, 0.8, 0.25);
    const lamp = lampStand(zone, 3.2, -0.6);
    const lampLight = zone.light(3.2, 1.7, -0.6, 0xffd9a0, 8, 0, 0.12);
    const door = doorFrame(zone, 0, -3.6, { w: 1.5, h: 2.6, light: 0xfff0c8 });
    const openDoor = (instant) => { if (door.userData.leaf) { door.userData.leaf.userData.open = true; if (instant) door.userData.leaf.rotation.y = -1.45; } };
    zone.collide(0, -3.6, 1.9, 0.5);
    zone.litLamp = (instant) => { lampLight.intensity = 1; lamp.userData.shade.material = mat(tex.solid(0xe8d6a8), { emissive: 0xa07838 }); openDoor(instant); };
    if (S.hasMemory('mem_lamp')) zone.litLamp(true);
    zone.onUpdate((dt) => {
      const l = door.userData.leaf; if (l?.userData.open) { l.rotation.y += (-1.45 - l.rotation.y) * (1 - Math.exp(-2 * dt)); }
    });
    // botón (aparece al levantarte de la silla por segunda vez)
    const btn = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 8), mat(tex.solid(0xf0ecdc), { emissive: 0x303028 }), -2.4, 0.03, 1.5); zone.add(btn);
    btn.visible = S.get('button_revealed') && !S.get('taken_button');
    const gem = buildGem(0xffe9a0); gem.position.set(-2.4, 0.6, 1.5); gem.visible = btn.visible; zone.add(gem); zone.markers.push(gem);
    zone.reveal = () => { btn.visible = true; gem.visible = true; };

    zone.interact({ id: 'aw_chair', x: -3, z: 0.8, r: 1.5, prompt: 'Sentarse en la silla',
      act: async (g) => {
        await g.player.sitOn({ id: 'aw_chair', x: -3, z: 0.95, yaw: 0.25, h: 0.47 });
        const n = S.inc('sat_awak');
        if (n === 1 && !S.hasMemory('mem_lamp')) {
          await g.sleep(1400); g.audio.sfx('lamp');
          await g.narrate(['Una voz muy baja, de algún lugar que ya no está, lee en voz alta:'], { wait: true });
          await g.narrate(['«...y el esqueletito no tenía miedo, porque alguien se había quedado a su lado.»']);
          zone.litLamp(false); g.audio.sfx('lamp'); g.renderer.pulse(0.5, 1);
          await g.sleep(900); await g.giveMemory('mem_lamp');
          await g.narrate(['La lámpara ha encendido sin bombilla. Algo en la puerta ha hecho "clic".']);
        } else if (n === 1) await g.narrate(['La silla sigue siendo cómoda para ser de un lugar sin suelo.']);
        else if (n === 2) await g.narrate(['Te quedas un rato. La silla recuerda el peso de alguien... pero no el tuyo.']);
      } });
    zone.interact({ id: 'aw_lamp', x: 3.2, z: -0.6, r: 1.5, prompt: 'Examinar la lámpara',
      act: async (g) => g.narrate(S.hasMemory('mem_lamp') ? ['Una lámpara de pie. Huele a lavanda y a lejía.', 'Alguien la dejó encendida para que no te sintieras solo. Qué tontería. Pero la luz está ahí.'] : ['Una lámpara de pie. No tiene bombilla.', 'Aun así, parece que esperara a que alguien se siente a leer cerca.']) });
    zone.interact({ id: 'aw_mark', x: 1.0, z: 1.4, r: 1.3, prompt: 'Examinar la marca del suelo',
      act: async (g) => { await g.narrate(['Una marca rectangular en el suelo, más oscura. Como si hubiera habido una cama.', 'Las baldosas están frías. Debajo, nada. Literalmente.']); g.addJournal('places/awakening'); } });
    zone.interact({ id: 'aw_door', x: 0, z: -3.6, r: 1.9, prompt: 'Abrir la puerta',
      act: async (g) => {
        if (!S.hasMemory('mem_lamp')) { const n = S.inc('door_tries'); await g.narrate(n < 3 ? ['La puerta no cede. Es como si esperase a que hubiera algo de luz.'] : ['Nada. Quizá deberías sentarte a pensar un rato.']); return; }
        await g.narrate(['La puerta se abre sin ruido. Detrás hay un pasillo largo, cálido y lleno de muebles que no pegan entre sí.']);
        g.audio.sfx('door'); await g.world.go('lobby', 'from_awakening');
      } });
    zone.interact({ id: 'aw_button', x: -2.4, z: 1.5, r: 1.2, prompt: 'Recoger el botón', if: () => S.get('button_revealed') && !S.get('taken_button'),
      act: async (g) => {
        g.player.actor.play('pickup', 0.8); await g.sleep(450); btn.visible = false; gem.visible = false; S.set('taken_button', 1);
        g.giveItem('button'); await g.sleep(500);
        await g.narrate(['Un botón blanco, de cuatro agujeros, con un hilo azul todavía atado.', 'No pertenece a nada que lleves puesto. Pero lo guardas. No sabes por qué.']);
      } });
    zone.onStand = (g, seat) => {
      if (seat === 'aw_chair' && S.get('sat_awak') >= 2 && !S.get('button_revealed')) {
        S.set('button_revealed', 1); zone.reveal(); g.audio.sfx('pickup');
        g.narrate(['Al levantarte, algo diminuto rebota en el suelo y brilla, cerca de la silla.']);
      }
    };
    zone.idleSecret = null;
  },
  // secuencia de despertar (sólo en la primera visita de una partida nueva)
  async intro(game) {
    const S = game.state, p = game.player;
    game.setFade(1); p.lock(true); p.place(1.0, 0.5, Math.PI); p.setYaw(Math.PI); p.actor.snap('lie'); game.cameraRig.snap(p.pos);   // tumbado sobre la marca de la cama, ya en pose (sin verse de pie)
    await game.sleep(500); await game.fadeIn(2200); await game.sleep(1800);
    p.actor.setState('getup'); game.audio.sfx('sit'); await game.sleep(1800);
    p.actor.setState('idle'); await game.sleep(400); p.actor.play('examine', 2.4); await game.sleep(900);
    await game.say('proto', 'Qué raro... juraría que ayer tenía piel.', 'neutral');
    await game.narrate(['No hay suelo bajo la habitación. Ni cielo. Ni horizonte.', 'Solo una silla, una lámpara y una puerta.', 'No recuerdas tu nombre. No recuerdas cómo has llegado hasta aquí. Ni siquiera estás seguro de haber estado vivo alguna vez.']);
    S.set('intro_done', 1); p.lock(false);
    game.hint('WASD: moverte · MAYÚS: correr · ← →: girar cámara · E: interactuar · ESC: pausa', 7000);
  },
};
