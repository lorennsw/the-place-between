import * as THREE from 'three';
import { tex } from '../../engine/Textures.js';
import { mat, mesh, boxGeo } from '../builders.js';
import { floatingDebris, doorFrame } from '../props.js';
import { NPC } from '../../characters/NPC.js';
import { buildUpsideTree } from '../../characters/Forest.js';
import { spawnMim } from '../companions.js';

// CAPÍTULO 2 — THE UPSIDE FOREST. El suelo es una copa; los árboles crecen hacia abajo. Tres zonas: El Claro Colgante · La Cañada del Revés · Casa de Doña Raíz.
const LIGHT = { ambient: 0x6a8a78, sun: 0x8a9a70, sunDir: [0.3, 1, 0.4], fog: 0x0a1418, fogNear: 12, fogFar: 34 };

// plataforma de copa flotante: suelo de hojas, faldón de tierra y un borde VISIBLE (seto de hojas, o valla de troncos en los lados `fence`) que también bloquea.
// `gaps` = salidas por las que el borde se abre ({side:'x+'|'x-'|'z+'|'z-', a, b} en coordenadas del eje del lado); se marcan con dos postes con farol.
function island(zone, { x = 0, z = 0, w, d, gaps = [], fence = [] }) {
  zone.floor({ x, z, w, d, map: tex.canopy(0x40603a), tile: 2, seg: 1.5 });
  zone.box({ x, z, w, d, h: 0.9, y: -0.93, map: tex.bark(0x3a2c22), tile: 1.5, collide: false });
  const hedgeMap = tex.canopy(0x2c4a2a), wood = tex.bark(0x4a3426);
  let seed = Math.round(w * 7 + d * 13 + x * 3 + z * 5); const R = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const side = (id, along, c0, c1, edge, horizontal) => {   // along = coordenada fija del borde; c0..c1 = tramo a cubrir
    const isFence = fence.includes(id), gp = gaps.filter((g) => g.side === id).sort((p, q) => p.a - q.a);
    const segs = []; let cur = c0; for (const g of gp) { if (g.a > cur) segs.push([cur, g.a]); cur = g.b; } if (cur < c1) segs.push([cur, c1]);
    const sgn = id.endsWith('+') ? 1 : -1, T = isFence ? 0.6 : 1.0, mid = edge + sgn * (isFence ? -0.15 : -0.05);   // el borde visible queda dentro de la isla
    for (const [lo, hi] of segs) {
      const len = hi - lo, cx = horizontal ? (lo + hi) / 2 : mid, cz = horizontal ? mid : (lo + hi) / 2;
      const W = horizontal ? len : T, D = horizontal ? T : len;
      zone.collide(cx, cz, W, D);
      if (isFence) {   // valla de troncos: rail + postes cada ~1.6 m
        const fx = horizontal ? (lo + hi) / 2 : edge + sgn * -0.3, fz = horizontal ? edge + sgn * -0.3 : (lo + hi) / 2;
        zone.box({ x: fx, z: fz, w: horizontal ? len : 0.12, d: horizontal ? 0.12 : len, h: 0.1, y: 0.75, map: wood, tile: 1, collide: false });
        zone.box({ x: fx, z: fz, w: horizontal ? len : 0.1, d: horizontal ? 0.1 : len, h: 0.08, y: 0.38, map: wood, tile: 1, collide: false });
        for (let t = lo; t <= hi + 0.01; t += Math.max(1, len / Math.ceil(len / 1.6))) zone.box({ x: horizontal ? t : fx, z: horizontal ? fz : t, w: 0.2, d: 0.2, h: 1.0, map: wood, tile: 1, collide: false });
      } else {         // seto de hojas con matas más altas
        zone.box({ x: cx, z: cz, w: W, d: D, h: 1.15, map: hedgeMap, tile: 1.2, collide: false });
        for (let t = lo + 0.4; t < hi - 0.3; t += 0.9 + R() * 1.4) { const hh = 0.5 + R() * 0.7, bw = 0.7 + R() * 0.5; zone.box({ x: horizontal ? t : cx, z: horizontal ? cz : t, w: bw, d: bw, h: hh, y: 1.1, map: hedgeMap, tile: 1, collide: false }); }
      }
    }
    for (const g of gp) for (const e of [g.a, g.b]) {   // postes con farol a cada lado de la salida
      const px = horizontal ? e : edge + sgn * -0.2, pz = horizontal ? edge + sgn * -0.2 : e;
      zone.box({ x: px, z: pz, w: 0.3, d: 0.3, h: 1.9, map: wood, tile: 1, collide: false });
      zone.box({ x: px, z: pz, w: 0.22, d: 0.22, h: 0.26, y: 1.9, map: tex.solid(0xf0d890), emissive: 0x806020, collide: false });
      zone.light(px, 2.2, pz, 0xffd890, 4, 0.8, 0.12);
    }
  };
  const xe = w / 2, ze = d / 2;
  side('x+', x + xe, z - ze - 0.5, z + ze + 0.5, x + xe, false); side('x-', x - xe, z - ze - 0.5, z + ze + 0.5, x - xe, false);
  side('z-', z - ze, x - xe + 0.45, x + xe - 0.45, z - ze, true); side('z+', z + ze, x - xe + 0.45, x + xe - 0.45, z + ze, true);
}
function tree(zone, x, z, seed = 1, h = 3.2) { const t = buildUpsideTree(h, seed); t.position.set(x, 0, z); zone.add(t); zone.collide(x, z, 0.8, 0.8); return t; }
function fireflies(zone, n, w, d, cx = 0, cz = 0) {
  const fl = [], m = mat(null, { color: 0xf0f0a0, unlit: true });
  for (let i = 0; i < n; i++) { const f = mesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), m, cx + (Math.random() - 0.5) * w, 0.6 + Math.random() * 1.6, cz + (Math.random() - 0.5) * d); f.userData = { ph: Math.random() * 6, y0: f.position.y }; zone.add(f); fl.push(f); }
  zone.onUpdate((dt, t) => { for (const f of fl) { f.position.y = f.userData.y0 + Math.sin(t * 0.8 + f.userData.ph) * 0.25; f.visible = Math.sin(t * 1.7 + f.userData.ph * 2) > -0.4; } });
}
const sign = (zone, x, z, txt, rotY = 0, y = 1.2) => { zone.panel({ x, y, z, w: 2.8, h: 0.9, rotY, map: tex.sign(txt, { w: 112, h: 36, size: 13, bg: 0x2a3a2a, fg: 0xe8f0c0 }), unlit: false }); zone.box({ x, z: z + 0.05, w: 0.16, d: 0.16, h: y - 0.2, map: tex.bark(0x4a3426), tile: 1, collide: false }); };

// ───────────────────────── EL CLARO COLGANTE ─────────────────────────
export const glade = {
  id: 'glade', name: 'EL CLARO COLGANTE', floor: 'grass', music: 'forest', warp: 0.1,
  lighting: LIGHT,
  spawns: { default: [0, 3.2, Math.PI], from_ravine: [6.4, 0, -Math.PI / 2] },
  build(zone, game) {
    const S = game.state;
    island(zone, { w: 17, d: 13, gaps: [{ side: 'x+', a: -1.6, b: 1.6 }] });
    floatingDebris(zone, 26, 10, 8, [0, 6], [0x3a4a3a, 0x5a4a3a, 0x2a3a30], 11);
    for (const [x, z, s] of [[-7, -5, 1], [-3, -5.3, 2], [2, -5.2, 3], [6.5, -5, 4], [-7.4, 0, 5], [-7, 5, 6], [7, 5.2, 7], [3.5, -2.8, 8]]) tree(zone, x, z, s, 2.6 + (s % 3) * 0.5);
    fireflies(zone, 16, 14, 10);
    zone.light(0, 3.2, 0, 0xb0e8b8, 13, 0.95); zone.light(-4, 2.4, -1.5, 0xffc890, 7, 0.8, 0.1); zone.light(6.2, 2.2, 0, 0xc8ffc0, 6, 0.6); zone.light(-4.8, 1.8, 3.4, 0xa0c8ff, 6, 0.4, 0.05);
    sign(zone, 5.8, -2.1, 'LA CAÑADA\nDEL REVÉS →');
    // la Puerta por la que llegaste: aro luminoso en el suelo junto al punto de llegada
    { const d = mesh(new THREE.CircleGeometry(0.9, 12), mat(tex.solid(0xcfe8ff), { unlit: true }), 0, 0.04, 5.4); d.rotation.x = -Math.PI / 2; zone.add(d); zone.light(0, 1.2, 5.4, 0xbfe0ff, 4, 0.7, 0.05); }
    zone.interact({ id: 'gl_back', x: 0, z: 4.6, r: 1.5, prompt: 'Volver por la Puerta al Vestíbulo', act: async (g) => { g.audio.sfx('door'); await g.world.go('lobby', 'from_awakening'); } });
    sign(zone, -1.0, 5.2, 'NO MIRAR ARRIBA:\nESTÁ ABAJO', 0, 1.0);
    // tres tocones con anillos (puzle P5). Rojo 3 · Azul 1 · Verde 2 — se lee de dentro hacia fuera
    const stumps = [
      { id: 'red', x: -6.2, z: 3.2, c: 0xa03a34, n: 3, name: 'rojo', txt: ['Un tocón con una cinta roja. Cuentas los anillos desde el borde hacia el centro: uno, dos, tres. Tres anillos.', 'Te pica el recuerdo de que, al revés, empezarías por la corteza. Pero aquí la corteza está dentro.'] },
      { id: 'blue', x: -3.3, z: 4.4, c: 0x3a56a8, n: 1, name: 'azul', txt: ['Un tocón con una cinta azul. Un solo anillo, muy fino, casi un pensamiento. Es muy joven. O muy tímido.', 'Anotas: AZUL tiene 1 anillo.'] },
      { id: 'green', x: -6.6, z: -3.4, c: 0x3a8a4a, n: 2, name: 'verde', txt: ['Un tocón con una cinta verde. Dos anillos, bien marcados. Entre el uno y el dos hay una pequeña grieta con forma de sonrisa.', 'Anotas: VERDE tiene 2 anillos.'] },
    ];
    for (const s of stumps) {
      zone.box({ x: s.x, z: s.z, w: 1.0, d: 1.0, h: 0.55, map: tex.bark(0x6a4c32), tile: 1 });
      zone.box({ x: s.x, z: s.z, w: 0.96, d: 0.96, h: 0.05, y: 0.55, map: tex.solid(0xc8a070), collide: false });
      zone.box({ x: s.x + 0.35, z: s.z + 0.42, w: 0.14, d: 0.14, h: 0.7, map: tex.solid(s.c), collide: false });   // cinta de color
      for (let i = 1; i <= s.n; i++) { const r = mesh(new THREE.RingGeometry(0.1 + i * 0.12, 0.12 + i * 0.12, 12), mat(tex.solid(0x7a5a38)), s.x, 0.61, s.z); r.rotation.x = -Math.PI / 2; zone.add(r); }
      zone.interact({ id: 'gl_stump_' + s.id, x: s.x, z: s.z, r: 1.7, prompt: 'Contar los anillos (' + s.name + ')', act: async (g) => {
        await g.examine(s.txt); S.set('ring_' + s.id, 1);
        if (S.get('ring_red') && S.get('ring_blue') && S.get('ring_green') && !S.get('rings_seen')) { S.set('rings_seen', 1); g.addJournal('notes/rings'); g.mimSays('Tres tocones, tres números. Y una norma: leer del revés. Yo siempre leo del revés. Por eso no entiendo ni mi propio nombre.'); }
      } });
    }
    // personajes
    const fox = new NPC({ id: 'fox', name: 'ZORRO AYER', kind: 'fox', x: -3.6, z: -1.8, yaw: 0.4, convId: 'fox', voice: { pitch: 400, wave: 'square' }, shadow: 0.5 });
    zone.addNpc(fox, 0.9); zone.interact({ id: 'npc_fox', target: fox.root.position, r: 2.2, prompt: 'Hablar con Zorro Ayer', act: (g) => g.talk('fox') });
    const sn = new NPC({ id: 'snail', name: 'ATAJO', kind: 'snail', x: 3.4, z: 1.6, yaw: -1.2, convId: 'snail', voice: { pitch: 150, wave: 'triangle' }, shadow: 0.3, bob: 0.01 });
    zone.addNpc(sn, 0.6); zone.interact({ id: 'npc_snail', target: sn.root.position, r: 2.0, prompt: 'Hablar con el caracol', act: (g) => g.talk('snail') });
    // el caracol avanza tan despacio que parece quieto, pero siempre llega antes: se va acercando a la salida
    zone.onUpdate((dt) => { if (sn.root.position.x < 4.6) sn.root.position.x += dt * 0.01; });
    const mim = spawnMim(zone, game, game.player.pos.x + 1.2, game.player.pos.z + 1); mim.setVisible(!!S.get('met_mim')); zone.mimSays = (t) => game.bark(mim.root, t);
    zone.trigger({ id: 'to_ravine', x0: 7.9, x1: 10, z0: -1.8, z1: 1.8, fn: async (g) => { await g.world.go('ravine', 'from_glade'); } });
  },
  async enter(game, from) {
    const S = game.state;
    if (!S.get('ch2_started')) {
      S.set('ch2_started', 1); game.player.lock(true); await game.sleep(500);
      await game.narrate(['Atraviesas la Puerta... y caes hacia arriba.', 'Cuando aprendes a quedarte quieto, notas que el suelo es verde, blando y está lleno de hojas. Estás de pie sobre la copa de un árbol enorme.', 'Del cielo (que ahora es el suelo) cuelgan los troncos, con las raíces enredadas al aire como pelo despeinado.']);
      game.mimSays('...Esto es nuevo. Y huele a lluvia de mañana. Qué raro: ¡no me da miedo! Ah, no, sí me da, pero un miedo con musgo.'); game.player.lock(false);
    }
  },
};

// ───────────────────────── LA CAÑADA DEL REVÉS ─────────────────────────
export const ravine = {
  id: 'ravine', name: 'LA CAÑADA DEL REVÉS', floor: 'grass', music: 'forest', warp: 0.14,
  lighting: { ...LIGHT, ambient: 0x607a8a, fog: 0x080e18 },
  spawns: { default: [-7.4, 0, Math.PI / 2], from_glade: [-7.4, 0, Math.PI / 2], from_root: [8.6, 0, -Math.PI / 2] },
  build(zone, game) {
    const S = game.state;
    island(zone, { x: -4.6, w: 9.2, d: 10, gaps: [{ side: 'x-', a: -1.8, b: 1.8 }, { side: 'x+', a: -0.8, b: 0.8 }], fence: ['x+'] });
    island(zone, { x: 7.1, w: 6.6, d: 10, gaps: [{ side: 'x+', a: -1.8, b: 1.8 }, { side: 'x-', a: -0.8, b: 0.8 }], fence: ['x-'] });
    floatingDebris(zone, 30, 11, 6, [-3, 5], [0x3a4a3a, 0x5a4a3a, 0x2a3a30], 5);
    for (const [x, z, s] of [[-8, -4.2, 3], [-7.6, 4.2, 4], [-1.6, -4.4, 5], [9.2, -4.2, 6], [9.2, 4.2, 7]]) tree(zone, x, z, s, 2.6);
    fireflies(zone, 10, 8, 9, -4.6, 0);
    // el abismo entre las dos orillas: colisión que sólo se abre cuando el puente existe
    const gapCol = zone.collide(2.25, 0, 3.6, 12), sideN = zone.collide(2.25, -3.75, 3.6, 6.0), sideS = zone.collide(2.25, 3.75, 3.6, 6.0);
    const crossGap = () => { const d = !!S.get('bridge_done'); gapCol.off = d; sideN.off = sideS.off = !d; }; crossGap(); zone.listen('var:bridge_done', crossGap);
    // el puente (tímido): sólo se materializa como un fantasma tras cruzarlo
    const bridge = new THREE.Group();
    for (let i = 0; i < 9; i++) { const p = mesh(boxGeo(0.46, 0.12, 1.5, 1), mat(tex.wood(0x7a5a3a), { alpha: 0.5 }), 0.2 + i * 0.5, -0.04, 0); bridge.add(p); }
    for (const s of [-1, 1]) bridge.add(mesh(boxGeo(4.4, 0.05, 0.05, 1), mat(tex.solid(0x3a2a1e), { alpha: 0.5 }), 2.4, 0.7, s * 0.8));
    bridge.visible = !!S.get('bridge_done'); zone.add(bridge);
    zone.onUpdate((dt, t) => { if (bridge.visible) bridge.children.forEach((c, i) => { c.material.uniforms.uAlpha.value = 0.28 + (Math.sin(t * 2 + i * 0.7) * 0.5 + 0.5) * 0.4; }); });
    zone.light(-4.5, 3, 0, 0x90d8c8, 11, 0.8); zone.light(7.5, 3, 0, 0xb0c8ff, 9, 0.7, 0.03); zone.light(2.2, 1.6, 0, 0x8ac8ff, 6, 0.5, 0.1);
    // tres postes (rojo · azul · verde) junto al borde: cerrar los ojos junto al correcto hace existir el puente
    const posts = [{ id: 'red', z: 3.4, c: 0xc04a3a, label: 'rojo' }, { id: 'blue', z: 0, c: 0x4a66c8, label: 'azul' }, { id: 'green', z: -3.4, c: 0x3aa04a, label: 'verde' }];
    for (const p of posts) {
      zone.box({ x: -0.5, z: p.z, w: 0.3, d: 0.3, h: 1.5, map: tex.bark(0x4a3426), tile: 1 });
      zone.box({ x: -0.5, z: p.z, w: 0.46, d: 0.46, h: 0.3, y: 1.5, map: tex.solid(p.c), collide: false });
      zone.light(-0.5, 1.9, p.z, p.c, 3.6, 0.9, 0.08);
      zone.interact({ id: 'rv_post_' + p.id, x: -1.4, z: p.z, r: 1.5, prompt: 'Cerrar los ojos junto al poste ' + p.label, if: () => !S.get('bridge_done'), act: async (g) => {
        await g.narrate(['Cierras los ojos. Respiras donde no hay aire. Cuentas hasta tres sin pronunciar ningún número.']);
        if (p.id !== 'red') {
          g.audio.sfx('error'); S.inc('bridge_fail'); await g.sleep(300);
          await g.narrate(['Abres los ojos. Delante, sigue el abismo, muy ocupado en ser abismo. Ningún puente ha querido existir aquí.']);
          if (S.get('bridge_fail') === 2) g.mimSays('Dos intentos. ¿Y si probamos con el poste cuyo cuervo se avergonzaba?');
          return;
        }
        S.set('bridge_done', 1); g.audio.sfx('secret'); await g.ui.fade(1, 500); g.player.pos.set(5.4, 0, 0); g.player.yaw = Math.PI / 2; g.player.sync(); g.cameraRig.snap(g.player.pos); bridge.visible = true; await g.sleep(500);
        await g.ui.fade(0, 700); await g.narrate(['Notas un suelo bajo los pies mientras avanzas con los ojos cerrados. Es de madera, está tibio y suena a madera que quiere pasar desapercibida.', 'Al otro lado, abres los ojos... y te giras sin querer. Detrás de ti hay un puente a medias, que parpadea. Ya no te lo perdona, pero te deja volver.']);
        g.addJournal('places/ravine'); g.secrets.discover('s_bridge'); g.mimSaysSoon(1.2, '¡Cruzamos! ...Creo. ¿Cruzamos? Yo he ido flotando; no cuenta como cruzar.');
      } });
    }
    // los tres cuervos, boca abajo en un tronco colgante
    zone.box({ x: -5.2, z: 0, w: 0.25, d: 9, h: 0.22, y: 1.95, map: tex.bark(0x4a3426), tile: 1.2, collide: false });
    for (const [id, z, col] of [['A', -3, 0x1a1822], ['B', 0.2, 0x22202a], ['C', 3.2, 0x14141c]]) {
      const c = new NPC({ id: 'crow' + id, name: 'CUERVO', kind: 'crow', x: -5.2, z, yaw: 1.2, convId: 'crow' + id, voice: { pitch: 260, wave: 'sawtooth' }, shadow: 0.3, bob: 0.02 });
      zone.addNpc(c, 0.6); c.root.position.y = 0.75; zone.interact({ id: 'npc_crow' + id, target: c.root.position, r: 1.9, prompt: 'Escuchar al cuervo', act: (g) => g.talk('crow' + id) });
    }
    const mim = spawnMim(zone, game, game.player.pos.x + 1.2, game.player.pos.z + 1); mim.setVisible(!!S.get('met_mim')); zone.mimSays = (t) => game.bark(mim.root, t);
    sign(zone, -7.2, -1.5, 'TRES CUERVOS.\nUNA PISTA VERAZ.', 0, 1.1);
    zone.trigger({ id: 'to_glade', x0: -10.4, x1: -8.6, z0: -1.8, z1: 1.8, fn: async (g) => { await g.world.go('glade', 'from_ravine'); } });
    zone.trigger({ id: 'to_root', x0: 9.9, x1: 12, z0: -1.8, z1: 1.8, fn: async (g) => { await g.world.go('root', 'from_ravine'); } });
  },
  async enter(game, from, prev) { if (!game.state.get('met_crows')) { game.state.set('met_crows', 1); game.mimSaysSoon(1.5, 'Eso son cuervos. Cuelgan boca abajo. Eso significa que son sinceros... o que tienen mucho calor en la cabeza.'); } },
};

// ───────────────────────── CASA DE DOÑA RAÍZ ─────────────────────────
export const rootHouse = {
  id: 'root', name: 'CASA DE DOÑA RAÍZ', floor: 'grass', music: 'forest', warp: 0.08,
  lighting: { ...LIGHT, ambient: 0x7a8a6a, sun: 0x9a9060, fog: 0x0e1210 },
  spawns: { default: [-5.4, 0, Math.PI / 2], from_ravine: [-5.4, 0, Math.PI / 2] },
  build(zone, game) {
    const S = game.state;
    island(zone, { w: 14, d: 12, gaps: [{ side: 'x-', a: -1.8, b: 1.8 }] });
    floatingDebris(zone, 28, 9, 8, [0, 6], [0x3a4a3a, 0x5a4a3a, 0x2a3a30], 9);
    for (const [x, z, s] of [[-6.2, -5, 2], [6.2, -5, 3], [6.4, 4.6, 4], [-6.2, 4.8, 5], [3.6, 5.0, 6]]) tree(zone, x, z, s, 2.8);
    fireflies(zone, 14, 12, 10);
    const dr = new NPC({ id: 'root', name: 'DOÑA RAÍZ', kind: 'root', x: 0, z: -3.2, yaw: 0, convId: 'root', voice: { pitch: 90, wave: 'triangle' }, shadow: 1.2, face: false });
    zone.addNpc(dr, 2.0); zone.interact({ id: 'npc_root', target: dr.root.position, r: 3.0, prompt: 'Hablar con Doña Raíz', act: (g) => g.talk('root') });
    zone.light(0, 4, -1, 0xd8f0b0, 14, 1.0); zone.light(-5, 2.4, 0, 0x90d8c8, 7, 0.6); zone.light(4.6, 1.4, 2.4, 0xffc890, 6, 0.9, 0.12);
    // mesa de lectura con la cuna colgante (decorado: el recuerdo de la cuna)
    zone.box({ x: -2.8, z: -3.6, w: 1.4, d: 0.8, h: 0.9, map: tex.wood(0x6a4c32), tile: 1 }); zone.box({ x: -2.8, z: -3.6, w: 1.2, d: 0.6, h: 0.1, y: 0.9, map: tex.cloth(0x7a8ab0), collide: false });
    zone.interact({ id: 'rt_table', x: -2.8, z: -2.4, r: 1.6, prompt: 'Mirar la mesa', act: (g) => g.examine(['Una mesa con la cuna de Doña Raíz: una caja de corteza con un colchón de musgo. Está vacía, pero tiene la forma exacta de alguien que durmió ahí.', 'De una de las raíces cuelga el cordón de una lámpara. No hay lámpara. Hay un hueco, redondo, esperando.']) });
    // El camino entre las raíces: al abrirse, aparece en el suelo un aro luminoso (se lee bien desde arriba)
    const ring = new THREE.Group(); const disc = mesh(new THREE.CircleGeometry(1.2, 14), mat(tex.solid(0x0c0810), { emissive: 0x10081c, unlit: true }), 0, 0.04, 0); disc.rotation.x = -Math.PI / 2; ring.add(disc);
    const rim = mesh(new THREE.RingGeometry(1.2, 1.55, 14), mat(tex.solid(0xa8f0a0), { unlit: true }), 0, 0.045, 0); rim.rotation.x = -Math.PI / 2; ring.add(rim); ring.position.set(4.2, 0, -2.6); zone.add(ring);
    const rl = zone.light(4.2, 1.2, -2.6, 0x90ff90, 5, 0.0, 0.1); const sync = () => { const o = !!S.get('root_open'); ring.visible = o; rl.intensity = o ? 1.1 : 0; }; sync(); zone.listen('var:root_open', sync);
    zone.interact({ id: 'rt_path', x: 4.2, z: -1.2, r: 1.9, prompt: 'Bajar por las raíces', if: () => !!S.get('root_open'), act: async (g) => {
      await g.narrate(['Bajas entre las raíces, que se apartan una a una. Huele a tierra de ciudad.']); g.audio.sfx('door'); await g.completeChapter(2);
    } });
    zone.interact({ id: 'rt_path_closed', x: 4.2, z: -1.2, r: 1.9, prompt: 'Examinar el suelo', if: () => !S.get('root_open'), act: (g) => g.examine(['Entre las raíces del este hay un hueco que no sabe si es camino. Doña Raíz lo mira de reojo.']) });
    // LA ALTA: a diez metros, de espaldas, en una isla más allá de la casa. Desaparece cuando el árbol ha hablado.
    const tall = new NPC({ id: 'tall2', name: 'LA ALTA', kind: 'tall', x: 0, z: -12.5, yaw: Math.PI, face: false, shadow: 0.5, bob: 0.05 }); zone.addNpc(tall); tall.setVisible(!S.get('root_solved') && !!S.get('bridge_done'));
    zone.add(mesh(boxGeo(5, 0.8, 5, 2), mat(tex.stone(0x2a3a30)), 0, -0.5, -12.5));
    zone.onUpdate(() => { if (tall.visible && S.get('root_solved')) tall.setVisible(false); if (!tall.visible && !S.get('root_solved') && S.get('bridge_done') && !S.get('tall_seen2')) { /* se mantiene oculta hasta entrar */ } });
    zone.tall2 = tall;
    const mim = spawnMim(zone, game, game.player.pos.x + 1.2, game.player.pos.z + 1); mim.setVisible(!!S.get('met_mim')); zone.mimSays = (t) => game.bark(mim.root, t);
    zone.trigger({ id: 'to_ravine2', x0: -9.5, x1: -6.3, z0: -1.8, z1: 1.8, fn: async (g) => { await g.world.go('ravine', 'from_root'); } });
  },
  async enter(game, from) {
    const S = game.state, z = game.world.zone;
    if (!S.get('tall_seen2') && S.get('bridge_done') && !S.get('root_solved')) {
      S.set('tall_seen2', 1); z.tall2?.setVisible(true); game.audio.sfx('tall'); game.addJournal('characters/tall');
      game.mimSaysSoon(2.2, 'No. No mires hacia el fondo. Hay alguien alto, de espaldas. Está lejos. Está bastante más cerca de lo que debería estar lejos.');
    }
  },
};
