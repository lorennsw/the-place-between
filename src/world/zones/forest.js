import * as THREE from 'three';
import { tex } from '../../engine/Textures.js';
import { mat, mesh, boxGeo } from '../builders.js';
import { floatingDebris, doorFrame } from '../props.js';
import { NPC } from '../../characters/NPC.js';
import { buildUpsideTree } from '../../characters/Forest.js';
import { spawnMim } from '../companions.js';
import { RINGS, SEED_ORDER } from '../../dialogue/data/forest.js';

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


const NUM = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco'];
const COLORS = { rojo: 0xc04a3a, azul: 0x4a66c8, verde: 0x3aa04a, amarillo: 0xe0c040, violeta: 0x9a58c8 };
// tocón con anillos y cinta de color: contarlos da una semilla y apunta la edad en el Diario
function stump(zone, game, id, x, z, extra = '', opts = {}) {
  const S = game.state, c = COLORS[id], n = RINGS[id], before = zone.group.children.length;
  const col = zone.collide(x, z, 1.0, 1.0);
  zone.box({ x, z, w: 1.0, d: 1.0, h: 0.55, map: tex.bark(0x6a4c32), tile: 1, collide: false });
  zone.box({ x, z, w: 0.96, d: 0.96, h: 0.05, y: 0.55, map: tex.solid(0xc8a070), collide: false });
  zone.box({ x: x + 0.35, z: z + 0.42, w: 0.14, d: 0.14, h: 0.7, map: tex.solid(c), collide: false });
  for (let i = 1; i <= n; i++) { const r = mesh(new THREE.RingGeometry(0.06 + i * 0.075, 0.085 + i * 0.075, 14), mat(tex.solid(0x7a5a38)), x, 0.61, z); r.rotation.x = -Math.PI / 2; zone.add(r); }
  const L = zone.light(x, 1.4, z, c, 3, 0.7, 0.05), objs = zone.group.children.slice(before);
  zone.interact({ id: 'stump_' + id, x, z, r: 1.7, if: opts.if, prompt: 'Contar los anillos (' + id + ')', act: async (g) => {
    if (S.get('ring_' + id)) { await g.examine([`Tocón ${id}: ${n} anillos (${NUM[n]}). Ya tienes su semilla.`]); return; }
    const rings = Array.from({ length: n }, (_, i) => NUM[i + 1]).join(', ');
    await g.examine([`Un tocón con una cinta ${id}. ${extra}`.trim(), `Cuentas los anillos con el dedo: ${rings}. ${n === 1 ? 'Un solo anillo' : n + ' anillos'}. Un anillo, un año.`, `Entre la corteza hay una semilla ${id}, tibia. Te la guardas.`]);
    S.set('ring_' + id, n); S.inc('seeds_found'); g.giveItem('seed_' + id); g.addJournal('notes/rings');
    if (S.get('seeds_found') === 1) g.mimSays('Cuenta los anillos, apunta los años... Esto se parece a un examen. Yo siempre suspendía los exámenes de vivir.');
  } });
  return { L, objs, col, L0: 0.7 };
}
// elección en un menú propio (la caja de diálogo)
async function ask(g, text, opts) { const d = g.ui.dialogue; d.open(); try { await g.dialogueEngine.say('narr', text); return await d.choose(opts); } finally { d.close(); } }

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
    zone.light(0, 3.2, 0, 0xb0e8b8, 13, 0.95); zone.light(-4, 2.4, -1.5, 0xffc890, 7, 0.8, 0.1); zone.light(6.2, 2.2, 0, 0xc8ffc0, 6, 0.6);
    sign(zone, 5.8, -2.1, 'LA CAÑADA\nDEL REVÉS →');
    { const d = mesh(new THREE.CircleGeometry(0.9, 12), mat(tex.solid(0xcfe8ff), { unlit: true }), 0, 0.04, 5.4); d.rotation.x = -Math.PI / 2; zone.add(d); zone.light(0, 1.2, 5.4, 0xbfe0ff, 4, 0.7, 0.05); }
    zone.interact({ id: 'gl_back', x: 0, z: 4.6, r: 1.5, prompt: 'Volver por la Puerta al Vestíbulo', act: async (g) => { g.audio.sfx('door'); await g.world.go('lobby', 'from_awakening'); } });
    // cinco tocones en total repartidos por el bosque; aquí, dos
    stump(zone, game, 'rojo', -6.2, 3.2, 'Alguien ha dejado una nota clavada: «Un tocón por cada color. Cinco en total. Los demás, más lejos.»');
    stump(zone, game, 'azul', -3.3, 4.4);
    const fox = new NPC({ id: 'fox', name: 'ZORRO AYER', kind: 'fox', x: -3.6, z: -1.8, yaw: 0.4, convId: 'fox', voice: { pitch: 400, wave: 'square' }, shadow: 0.5 });
    zone.addNpc(fox, 0.9); zone.interact({ id: 'npc_fox', target: fox.root.position, r: 2.2, prompt: 'Hablar con Zorro Ayer', act: (g) => g.talk('fox') });
    const sn = new NPC({ id: 'snail', name: 'ATAJO', kind: 'snail', x: 3.4, z: 1.6, yaw: -1.2, convId: 'snail', voice: { pitch: 150, wave: 'triangle' }, shadow: 0.3, bob: 0.01 });
    zone.addNpc(sn, 0.6); zone.interact({ id: 'npc_snail', target: sn.root.position, r: 2.0, prompt: 'Hablar con el caracol', act: (g) => g.talk('snail') });
    zone.onUpdate((dt) => { if (sn.root.position.x < 4.6) sn.root.position.x += dt * 0.01; });
    const mim = spawnMim(zone, game, game.player.pos.x + 1.2, game.player.pos.z + 1); mim.setVisible(!!S.get('met_mim')); zone.mimSays = (t) => game.bark(mim.root, t);
    zone.trigger({ id: 'to_ravine', x0: 7.9, x1: 10, z0: -1.8, z1: 1.8, fn: async (g) => { await g.world.go('ravine', 'from_glade'); } });
  },
  async enter(game) {
    const S = game.state;
    if (!S.get('ch2_started')) {
      S.set('ch2_started', 1); game.player.lock(true); await game.sleep(500);
      await game.narrate(['Atraviesas la Puerta... y caes hacia arriba.', 'Cuando aprendes a quedarte quieto, notas que el suelo es verde, blando y está lleno de hojas. Estás de pie sobre la copa de un árbol enorme.', 'Del cielo (que ahora es el suelo) cuelgan los troncos, con las raíces enredadas al aire como pelo despeinado.']);
      game.mimSays('...Esto es nuevo. Y huele a lluvia de mañana. Qué raro: ¡no me da miedo! Ah, no, sí me da, pero un miedo con musgo.'); game.player.lock(false);
    }
  },
};

// ───────────────────────── LA CAÑADA DEL REVÉS ─────────────────────────
// Cinco postes, tres cuervos (dos mienten siempre, uno dice siempre la verdad) y un puente que sólo existe si lo pides junto al poste correcto.
// Equivocarse te devuelve a la entrada, así que adivinar sale caro: hay que deducirlo.
const POSTS = [{ id: 'verde', z: -4 }, { id: 'amarillo', z: -2 }, { id: 'azul', z: 0 }, { id: 'violeta', z: 2 }, { id: 'rojo', z: 4 }];   // de norte (arriba) a sur (abajo)
export const BRIDGE_POST = 'violeta';
export const ravine = {
  id: 'ravine', name: 'LA CAÑADA DEL REVÉS', floor: 'grass', music: 'forest', warp: 0.14,
  lighting: { ...LIGHT, ambient: 0x607a8a, fog: 0x080e18 },
  spawns: { default: [-7.4, 0, Math.PI / 2], from_glade: [-7.4, 0, Math.PI / 2], from_root: [8.6, 0, -Math.PI / 2], from_lake: [8.6, 0, -Math.PI / 2] },
  build(zone, game) {
    const S = game.state;
    island(zone, { x: -4.6, w: 9.2, d: 10, gaps: [{ side: 'x-', a: -1.8, b: 1.8 }, { side: 'x+', a: -0.8, b: 0.8 }], fence: ['x+'] });
    island(zone, { x: 7.1, w: 6.6, d: 10, gaps: [{ side: 'x+', a: -1.8, b: 1.8 }, { side: 'x-', a: -0.8, b: 0.8 }], fence: ['x-'] });
    floatingDebris(zone, 30, 11, 6, [-3, 5], [0x3a4a3a, 0x5a4a3a, 0x2a3a30], 5);
    for (const [x, z, s] of [[-8, -4.2, 3], [-1.6, -4.7, 5], [9.2, -4.2, 6], [9.2, 4.2, 7]]) tree(zone, x, z, s, 2.6);
    fireflies(zone, 10, 8, 9, -4.6, 0);
    const gapCol = zone.collide(2.25, 0, 3.6, 12), sideN = zone.collide(2.25, -3.75, 3.6, 6.0), sideS = zone.collide(2.25, 3.75, 3.6, 6.0);
    const crossGap = () => { const d = !!S.get('bridge_done'); gapCol.off = d; sideN.off = sideS.off = !d; }; crossGap(); zone.listen('var:bridge_done', crossGap);
    const bridge = new THREE.Group();
    for (let i = 0; i < 9; i++) { const pl = mesh(boxGeo(0.46, 0.12, 1.5, 1), mat(tex.wood(0x7a5a3a), { alpha: 0.5 }), 0.2 + i * 0.5, -0.04, 0); bridge.add(pl); }
    for (const s of [-1, 1]) bridge.add(mesh(boxGeo(4.4, 0.05, 0.05, 1), mat(tex.solid(0x3a2a1e), { alpha: 0.5 }), 2.4, 0.7, s * 0.8));
    bridge.visible = !!S.get('bridge_done'); zone.add(bridge);
    zone.onUpdate((dt, t) => { if (bridge.visible) bridge.children.forEach((c, i) => { c.material.uniforms.uAlpha.value = 0.28 + (Math.sin(t * 2 + i * 0.7) * 0.5 + 0.5) * 0.4; }); });
    zone.light(-4.5, 3, 0, 0x90d8c8, 11, 0.8); zone.light(7.5, 3, 0, 0xb0c8ff, 9, 0.7, 0.03); zone.light(2.2, 1.6, 0, 0x8ac8ff, 6, 0.5, 0.1);
    // rótulo en el suelo con el orden de los postes (norte arriba)
    { const fs = mesh(new THREE.PlaneGeometry(1.5, 4.4), mat(tex.sign('N ↑\nVERDE\nAMARILLO\nAZUL\nVIOLETA\nROJO\nS ↓', { w: 36, h: 106, size: 9, bg: 0x20302a, fg: 0xe8f0c0 }), { unlit: true }), -2.3, 0.05, 0); fs.rotation.x = -Math.PI / 2; zone.add(fs); }
    for (const p of POSTS) {
      const c = COLORS[p.id];
      zone.box({ x: -0.5, z: p.z, w: 0.3, d: 0.3, h: 1.5, map: tex.bark(0x4a3426), tile: 1 });
      zone.box({ x: -0.5, z: p.z, w: 0.46, d: 0.46, h: 0.3, y: 1.5, map: tex.solid(c), collide: false });
      zone.light(-0.5, 1.9, p.z, c, 3.2, 0.9, 0.08);
      zone.interact({ id: 'rv_post_' + p.id, x: -1.4, z: p.z, r: 1.0, prompt: 'Cerrar los ojos junto al poste ' + p.id, if: () => !S.get('bridge_done'), act: async (g) => {
        await g.narrate(['Cierras los ojos. Respiras donde no hay aire. Cuentas hasta tres sin pronunciar ningún número.']);
        if (p.id !== BRIDGE_POST) {
          g.audio.sfx('error'); S.inc('bridge_fail'); await g.ui.fade(1, 450); g.renderer.pulse(0.6, 0.8);
          g.player.pos.set(-7.4, 0, 0); g.player.yaw = Math.PI / 2; g.player.sync(); g.cameraRig.snap(g.player.pos); await g.sleep(350); await g.ui.fade(0, 600);
          await g.narrate(['Abres los ojos... y no estás donde estabas. Un puente que no quiere existir no te deja a medias: te devuelve a la entrada de la cañada, con educación y sin explicaciones.', 'Quizá convenga pensar un poco antes de volver a cerrar los ojos.']);
          if (S.get('bridge_fail') === 2) g.mimSays('Dos veces ya. Los cuervos hablan; no se contradicen del todo. Fíjate en lo que dice cada uno: sólo uno puede decir verdad.');
          return;
        }
        S.set('bridge_done', 1); g.audio.sfx('secret'); await g.ui.fade(1, 500); g.player.pos.set(5.4, 0, 0); g.player.yaw = Math.PI / 2; g.player.sync(); g.cameraRig.snap(g.player.pos); bridge.visible = true; await g.sleep(500);
        await g.ui.fade(0, 700); await g.narrate(['Notas un suelo bajo los pies mientras avanzas con los ojos cerrados. Es de madera, está tibio y suena a madera que quiere pasar desapercibida.', 'Al otro lado, abres los ojos... y te giras sin querer. Detrás de ti hay un puente a medias, que parpadea. Ya no te lo perdona, pero te deja volver.']);
        g.addJournal('places/ravine'); g.secrets.discover('s_bridge'); if (!S.get('bridge_fail')) g.secrets.discover('s_crow_logic');
        g.mimSaysSoon(1.2, '¡Cruzamos! ...Creo. ¿Cruzamos? Yo he ido flotando; no cuenta como cruzar.');
      } });
    }
    zone.box({ x: -5.7, z: 0, w: 0.25, d: 9, h: 0.22, y: 1.95, map: tex.bark(0x4a3426), tile: 1.2, collide: false });
    for (const [id, z] of [['A', -3], ['B', 0.2], ['C', 3.2]]) {
      const c = new NPC({ id: 'crow' + id, name: 'CUERVO', kind: 'crow', x: -5.7, z, yaw: 1.2, convId: 'crow' + id, voice: { pitch: 260, wave: 'sawtooth' }, shadow: 0.3, bob: 0.02 });
      zone.addNpc(c, 0.6); c.root.position.y = 0.75; zone.interact({ id: 'npc_crow' + id, target: c.root.position, r: 1.9, prompt: 'Escuchar al cuervo ' + id, act: (g) => g.talk('crow' + id) });
    }
    stump(zone, game, 'verde', -7.6, 3.6);
    stump(zone, game, 'violeta', 6.6, -3.4, 'Está en la orilla de allá: el puente ha servido de algo.');
    const mim = spawnMim(zone, game, game.player.pos.x + 1.2, game.player.pos.z + 1); mim.setVisible(!!S.get('met_mim')); zone.mimSays = (t) => game.bark(mim.root, t);
    sign(zone, -7.4, -1.8, 'TRES CUERVOS.\nDOS MIENTEN.', 0, 1.1);
    zone.trigger({ id: 'to_glade', x0: -10.4, x1: -8.6, z0: -1.8, z1: 1.8, fn: async (g) => { await g.world.go('glade', 'from_ravine'); } });
    zone.trigger({ id: 'to_lake', x0: 9.9, x1: 12, z0: -1.8, z1: 1.8, fn: async (g) => { await g.world.go('lake', 'from_ravine'); } });
  },
  async enter(game) { if (!game.state.get('met_crows')) { game.state.set('met_crows', 1); game.mimSaysSoon(1.5, 'Eso son cuervos. Cuelgan boca abajo. Y esos son cinco postes con farolillo. Aquí hay que pensar, y yo soy más de flotar.'); } },
};

// ───────────────────────── EL LAGO-CIELO ─────────────────────────
// El lago refleja el cielo: un reflejo muestra una secuencia de luces y hay que repetirla AL REVÉS pisando los discos. Tres rondas (3, 4 y 5 luces),
// con una secuencia nueva cada vez: no se puede memorizar ni adivinar. Premio: el quinto tocón.
const PADS = [{ c: 0xc04a3a, m: 0 }, { c: 0x4a66c8, m: 4 }, { c: 0x3aa04a, m: 7 }, { c: 0x9a58c8, m: 12 }];
export const lake = {
  id: 'lake', name: 'EL LAGO-CIELO', floor: 'grass', music: 'forest', warp: 0.16,
  lighting: { ...LIGHT, ambient: 0x6a8aa0, fog: 0x08121c },
  spawns: { default: [-7.4, 0, Math.PI / 2], from_ravine: [-7.4, 0, Math.PI / 2], from_root: [7.4, 0, -Math.PI / 2] },
  build(zone, game) {
    const S = game.state, A = game.audio;
    island(zone, { w: 17, d: 12, gaps: [{ side: 'x-', a: -1.8, b: 1.8 }, { side: 'x+', a: -1.8, b: 1.8 }] });
    floatingDebris(zone, 30, 11, 8, [-1, 6], [0x3a4a5a, 0x5a5a6a, 0x2a3a40], 13);
    for (const [x, z, s] of [[-7.2, -4.8, 2], [-7.2, 4.8, 3], [7.2, -4.8, 4], [7.4, 4.9, 5], [0.5, -5.2, 6]]) tree(zone, x, z, s, 2.6);
    fireflies(zone, 14, 14, 10);
    // el lago: agua quieta, no se pisa
    const water = mesh(new THREE.PlaneGeometry(8, 5.8, 8, 6), mat(tex.solid(0x2a5a8a), { color: 0xb8d8ff, emissive: 0x102840 }), 0.5, 0.03, -1.65); water.rotation.x = -Math.PI / 2; zone.add(water);
    zone.collide(0.5, -1.65, 8.2, 6.0);
    zone.light(0.5, 2.4, -1.6, 0x88c0ff, 11, 0.9, 0.03); zone.light(-6, 2, 3, 0xffc890, 6, 0.7, 0.1); zone.light(6.2, 2, 3, 0xb0ffc0, 6, 0.5);
    // luces del reflejo (boyas) y discos de pisar, del mismo color y en el mismo orden de izquierda a derecha
    const xs = [-2.4, -0.8, 0.8, 2.4].map((x) => x + 0.5), buoys = [], dim = [], bright = [], padMesh = [];
    PADS.forEach((p, i) => {
      dim[i] = mat(tex.solid(p.c), { unlit: true, color: 0x8a8a8a }); bright[i] = mat(tex.solid(p.c), { unlit: true, color: 0xffffff });
      const b = mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), dim[i], xs[i], 0.4, -1.65); zone.add(b); buoys.push(b);
      const d = mesh(new THREE.CircleGeometry(0.62, 10), dim[i], xs[i], 0.05, 3.6); d.rotation.x = -Math.PI / 2; zone.add(d); padMesh.push(d);
    });
    const flash = (i, ms = 500) => { buoys[i].material = bright[i]; padMesh[i].material = bright[i]; buoys[i].scale.setScalar(1.5); setTimeout(() => { buoys[i].material = dim[i]; padMesh[i].material = dim[i]; buoys[i].scale.setScalar(1); }, ms); const c = A.ctx; if (c) A.note(60 + PADS[i].m, c.currentTime, 0.7, { type: 'sine', gain: 0.12, send: 0.7, rel: 0.5 }); };
    { const fs = mesh(new THREE.PlaneGeometry(4.6, 1.3), mat(tex.sign('EL REFLEJO REPITE\nAL REVÉS', { w: 96, h: 28, size: 13, bg: 0x20303a, fg: 0xd8f0ff }), { unlit: true }), 0.5, 0.05, 4.9); fs.rotation.x = -Math.PI / 2; zone.add(fs); }
    zone.box({ x: -6.0, z: 3.0, w: 0.7, d: 0.7, h: 0.9, map: tex.stone(0x4a5a6a), tile: 1 });
    const bulb = mesh(new THREE.OctahedronGeometry(0.18, 0), mat(null, { color: 0xbfe8ff, unlit: true }), -6.0, 1.25, 3.0); zone.add(bulb); zone.markers.push(bulb);
    const LENS = [3, 4, 5]; let seq = [], need = [], prog = 0, active = false;
    const say = async (lines) => { game.cutscene = true; try { await game.narrate(lines); } finally { game.cutscene = false; } };
    zone.interact({ id: 'lk_look', x: -6.0, z: 3.0, r: 1.8, prompt: () => S.get('lake_solved') ? 'Mirar el lago (ya está en calma)' : 'Mirar el reflejo del lago', act: async (g) => {
      if (S.get('lake_solved')) { await g.examine(['El lago devuelve ahora un cielo limpio, sin luces. Ya no tiene nada más que enseñarte. Parece aliviado.']); return; }
      const round = S.get('lake_round') || 0, n = LENS[round];
      if (round === 0 && !S.get('lake_seen')) { S.set('lake_seen', 1); await g.narrate(['El lago es un cielo caído. Bajo su superficie flotan cuatro luces de colores, apagadas.', 'En un cartel, a tus pies: «EL REFLEJO REPITE AL REVÉS».', 'Si lo que ves es lo primero, hazlo lo último. Pisa los discos de la orilla de abajo, en el orden inverso al que enseñe el lago.']); }
      else await g.narrate([`Ronda ${round + 1} de ${LENS.length}: ${n} luces. El lago empieza.`]);
      seq = Array.from({ length: n }, () => (Math.random() * 4) | 0); need = [...seq].reverse(); prog = 0; active = false;
      await g.sleep(700); for (const i of seq) { flash(i, 520); await g.sleep(820); } await g.sleep(300); active = true;
      g.toast('Repítelo AL REVÉS pisando los discos de colores (ronda ' + (round + 1) + ')', 3600);
    } });
    const was = PADS.map(() => false);
    zone.onUpdate(() => {
      const p = game.player.pos;
      PADS.forEach((pd, i) => {
        const inside = Math.hypot(p.x - xs[i], p.z - 3.6) < 0.7; if (inside && !was[i]) {
          flash(i, 350);
          if (active && !game.cutscene) {
            if (i === need[prog]) { prog++; if (prog >= need.length) { active = false; S.inc('lake_round'); const r = S.get('lake_round');
              if (r >= LENS.length) { S.set('lake_solved', 1); game.audio.sfx('secret'); if (!S.get('lake_fail')) game.secrets.discover('s_lake'); say(['El lago se aquieta del todo. Cada luz se apaga a la vez, como si hubiese encontrado la palabra que buscaba.', 'En la orilla del este, el suelo se abulta y asoma un tocón con una cinta amarilla. Lleva ahí todo el tiempo. Sólo había que mirar al revés.']); }
              else say([`Correcto. El lago asiente. Quedan ${LENS.length - r} ronda${LENS.length - r > 1 ? 's' : ''}, con más luces.`]); } }
            else { active = false; S.inc('lake_fail'); game.audio.sfx('error'); game.renderer.pulse(0.5, 0.6); say(['El reflejo se deshace en ondas. Las luces vuelven a su sitio, ofendidas.', 'Vuelve a mirar el lago: te enseñará una secuencia nueva.']); }
          }
        } was[i] = inside;
      });
    });
    // el quinto tocón sólo aparece cuando el lago está en calma
    const st = stump(zone, game, 'amarillo', 6.0, -3.6, 'Un tocón que no estaba. El lago lo ha dejado en la orilla.', { if: 'lake_solved' });
    const gate = () => { const on = !!S.get('lake_solved'); st.objs.forEach((o) => { o.visible = on; }); st.col.off = !on; st.L.intensity = on ? 0.7 : 0; }; gate(); zone.listen('var:lake_solved', gate);
    const mim = spawnMim(zone, game, game.player.pos.x + 1.2, game.player.pos.z + 1); mim.setVisible(!!S.get('met_mim')); zone.mimSays = (t) => game.bark(mim.root, t);
    zone.trigger({ id: 'to_ravine3', x0: -9.9, x1: -8.6, z0: -1.8, z1: 1.8, fn: async (g) => { await g.world.go('ravine', 'from_lake'); } });
    zone.trigger({ id: 'to_root', x0: 8.6, x1: 10, z0: -1.8, z1: 1.8, fn: async (g) => { await g.world.go('root', 'from_lake'); } });
  },
  async enter(game) { if (!game.state.get('met_lake')) { game.state.set('met_lake', 1); game.mimSaysSoon(1.4, 'Un lago en el cielo. O un cielo en el lago. Prefiero no preguntarme cuál de los dos está mojado.'); } },
};

// ───────────────────────── CASA DE DOÑA RAÍZ ─────────────────────────
// Cinco raíces vacías. Hay que poner en ellas las cinco semillas por orden de edad (de la más joven a la más vieja; un anillo = un año).
export const rootHouse = {
  id: 'root', name: 'CASA DE DOÑA RAÍZ', floor: 'grass', music: 'forest', warp: 0.08,
  lighting: { ...LIGHT, ambient: 0x7a8a6a, sun: 0x9a9060, fog: 0x0e1210 },
  spawns: { default: [-5.4, 0, Math.PI / 2], from_ravine: [-5.4, 0, Math.PI / 2], from_lake: [-5.4, 0, Math.PI / 2] },
  build(zone, game) {
    const S = game.state;
    island(zone, { w: 14, d: 12, gaps: [{ side: 'x-', a: -1.8, b: 1.8 }] });
    floatingDebris(zone, 28, 9, 8, [0, 6], [0x3a4a3a, 0x5a4a3a, 0x2a3a30], 9);
    for (const [x, z, s] of [[-6.2, -5, 2], [6.2, -5, 3], [6.4, 4.6, 4], [-6.2, 4.8, 5], [3.6, 5.0, 6]]) tree(zone, x, z, s, 2.8);
    fireflies(zone, 14, 12, 10);
    const dr = new NPC({ id: 'root', name: 'DOÑA RAÍZ', kind: 'root', x: 0, z: -3.6, yaw: 0, convId: 'root', voice: { pitch: 90, wave: 'triangle' }, shadow: 1.2, face: false });
    zone.addNpc(dr, 2.0); zone.interact({ id: 'npc_root', target: dr.root.position, r: 3.0, prompt: 'Hablar con Doña Raíz', act: (g) => g.talk('root') });
    zone.light(0, 4, -1, 0xd8f0b0, 14, 1.0); zone.light(-5, 2.4, 0, 0x90d8c8, 7, 0.6); zone.light(4.6, 1.4, 2.4, 0xffc890, 6, 0.9, 0.12);
    zone.box({ x: -3.6, z: -3.8, w: 1.4, d: 0.8, h: 0.9, map: tex.wood(0x6a4c32), tile: 1 }); zone.box({ x: -3.6, z: -3.8, w: 1.2, d: 0.6, h: 0.1, y: 0.9, map: tex.cloth(0x7a8ab0), collide: false });
    zone.interact({ id: 'rt_table', x: -3.6, z: -2.6, r: 1.6, prompt: 'Mirar la mesa', act: (g) => g.examine(['Una mesa con la cuna de Doña Raíz: una caja de corteza con un colchón de musgo. Está vacía, pero tiene la forma exacta de alguien que durmió ahí.', 'De una de las raíces cuelga el cordón de una lámpara. No hay lámpara. Hay un hueco, redondo, esperando.']) });
    // cinco raíces-ranura delante de Doña Raíz, de izquierda (más joven) a derecha (más vieja)
    const placed = [null, null, null, null, null], boxes = [];
    { const fs = mesh(new THREE.PlaneGeometry(6.4, 1.1), mat(tex.sign('MÁS JOVEN  →  MÁS VIEJO', { w: 112, h: 20, size: 12, bg: 0x2a3a22, fg: 0xe8f0c0 }), { unlit: true }), 0, 0.05, -0.15); fs.rotation.x = -Math.PI / 2; zone.add(fs); }
    for (let i = 0; i < 5; i++) {
      const x = -2.4 + i * 1.2;
      zone.box({ x, z: -1.2, w: 0.7, d: 0.5, h: 0.35, map: tex.bark(0x5a4230), tile: 1, collide: false });
      const gem = mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), mat(tex.solid(0xffffff), { unlit: true }), x, 0.6, -1.2); gem.visible = false; zone.add(gem); boxes.push(gem);
      zone.interact({ id: 'rt_slot' + i, x, z: -0.6, r: 0.62, prompt: () => placed[i] ? `Cambiar la semilla de la raíz ${i + 1}` : `Poner una semilla en la raíz ${i + 1}`, if: () => !S.get('root_placed'), act: async (g) => {
        const have = SEED_ORDER.filter((c) => S.has('seed_' + c));
        if (!have.length && !placed[i]) { await g.examine(['Una raíz con un hueco redondo, del tamaño de una semilla. Aún no tienes ninguna. Los tocones del bosque guardan las semillas: cinco, una por color.']); return; }
        const opts = have.map((c) => 'Semilla ' + c); if (placed[i]) opts.push('Retirar la semilla ' + placed[i]); opts.push('Cancelar');
        const k = await ask(g, `Raíz ${i + 1} de 5 (de la más joven a la más vieja). ¿Qué semilla pones?`, opts);
        if (k === opts.length - 1) return;
        if (placed[i] && k === opts.length - 2) { S.give('seed_' + placed[i]); g.toast('Recuperas la semilla ' + placed[i]); placed[i] = null; boxes[i].visible = false; return; }
        const c = have[k]; if (placed[i]) S.give('seed_' + placed[i]); S.take('seed_' + c); placed[i] = c; boxes[i].material = mat(tex.solid(COLORS[c]), { unlit: true }); boxes[i].visible = true; g.audio.sfx('pickup');
        if (placed.every(Boolean)) {
          if (placed.every((c2, j) => c2 === SEED_ORDER[j])) { S.set('root_placed', 1); await g.sleep(500); await g.talk('root'); }
          else { S.inc('root_fail'); g.audio.sfx('error'); g.renderer.pulse(0.5, 0.7); placed.forEach((c2) => c2 && S.give('seed_' + c2)); placed.fill(null); boxes.forEach((b2) => { b2.visible = false; });
            await g.narrate(['Las raíces se estremecen. Las cinco semillas saltan de sus huecos y vuelven a tu mano, tibias y un poco avergonzadas.', 'Una voz grave, desde arriba: «No. Cuenta otra vez. Un anillo, un año.»']); }
        }
      } });
    }
    const ring = new THREE.Group(); const disc = mesh(new THREE.CircleGeometry(1.2, 14), mat(tex.solid(0x0c0810), { emissive: 0x10081c, unlit: true }), 0, 0.04, 0); disc.rotation.x = -Math.PI / 2; ring.add(disc);
    const rim = mesh(new THREE.RingGeometry(1.2, 1.55, 14), mat(tex.solid(0xa8f0a0), { unlit: true }), 0, 0.045, 0); rim.rotation.x = -Math.PI / 2; ring.add(rim); ring.position.set(4.6, 0, 1.6); zone.add(ring);
    const rl = zone.light(4.6, 1.2, 1.6, 0x90ff90, 5, 0.0, 0.1); const sync = () => { const o = !!S.get('root_open'); ring.visible = o; rl.intensity = o ? 1.1 : 0; }; sync(); zone.listen('var:root_open', sync);
    zone.interact({ id: 'rt_path', x: 4.6, z: 2.6, r: 1.9, prompt: 'Bajar por las raíces', if: () => !!S.get('root_open'), act: async (g) => {
      await g.narrate(['Bajas entre las raíces, que se apartan una a una. Huele a tierra de ciudad.']); g.audio.sfx('door'); await g.completeChapter(2);
    } });
    const tall = new NPC({ id: 'tall2', name: 'LA ALTA', kind: 'tall', x: 0, z: -12.5, yaw: Math.PI, face: false, shadow: 0.5, bob: 0.05 }); zone.addNpc(tall); tall.setVisible(!S.get('root_solved') && !!S.get('bridge_done'));
    zone.add(mesh(boxGeo(5, 0.8, 5, 2), mat(tex.stone(0x2a3a30)), 0, -0.5, -12.5));
    zone.onUpdate(() => { if (tall.visible && S.get('root_solved')) tall.setVisible(false); });
    zone.tall2 = tall;
    const mim = spawnMim(zone, game, game.player.pos.x + 1.2, game.player.pos.z + 1); mim.setVisible(!!S.get('met_mim')); zone.mimSays = (t) => game.bark(mim.root, t);
    zone.trigger({ id: 'to_lake2', x0: -9.5, x1: -6.3, z0: -1.8, z1: 1.8, fn: async (g) => { await g.world.go('lake', 'from_root'); } });
  },
  async enter(game) {
    const S = game.state, z = game.world.zone;
    if (!S.get('tall_seen2') && S.get('bridge_done') && !S.get('root_solved')) {
      S.set('tall_seen2', 1); z.tall2?.setVisible(true); game.audio.sfx('tall'); game.addJournal('characters/tall');
      game.mimSaysSoon(2.2, 'No. No mires hacia el fondo. Hay alguien alto, de espaldas. Está lejos. Está bastante más cerca de lo que debería estar lejos.');
    }
  },
};
