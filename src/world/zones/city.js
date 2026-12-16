import * as THREE from 'three';
import { tex } from '../../engine/Textures.js';
import { mat, mesh, boxGeo } from '../builders.js';
import { floatingDebris } from '../props.js';
import { NPC } from '../../characters/NPC.js';
import { spawnMim } from '../companions.js';
import { CITIZENS, NAMES } from '../../dialogue/data/city.js';

// CAPÍTULO 3 — OLVIDANZA, la ciudad que olvidó. Cuatro zonas: Plaza del Registro · Mercado de Recuerdos · Calle de los Relojes · Teatro Sin Obra.
const LIGHT = { ambient: 0x7a7494, sun: 0xb09a80, sunDir: [0.3, 1, 0.5], fog: 0x14101c, fogNear: 14, fogFar: 36 };
const GAS = 0xffc878;

// fachadas que cierran el lote (con ventanas encendidas y farolas junto a cada salida)
function walls(zone, { x = 0, z = 0, w, d, gaps = [], h = 2.6, base = 0x6a5a6a }) {
  const wall = tex.plaster(base), roof = tex.stone(0x3a3446);
  let seed = Math.round(w * 7 + d * 13); const R = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const side = (id, edge, c0, c1, horizontal) => {
    const gp = gaps.filter((g) => g.side === id).sort((p, q) => p.a - q.a), segs = []; let cur = c0;
    for (const g of gp) { if (g.a > cur) segs.push([cur, g.a]); cur = g.b; } if (cur < c1) segs.push([cur, c1]);
    const sgn = id.endsWith('+') ? 1 : -1, mid = edge + sgn * 0.1;
    for (const [lo, hi] of segs) {
      const len = hi - lo, cx = horizontal ? (lo + hi) / 2 : mid, cz = horizontal ? mid : (lo + hi) / 2, W = horizontal ? len : 1.4, D = horizontal ? 1.4 : len;
      zone.collide(cx, cz, W, D);
      const hh = h + R() * 0.8; zone.box({ x: cx, z: cz, w: W, d: D, h: hh, map: wall, tile: 2, collide: false });
      zone.box({ x: cx, z: cz, w: W + 0.2, d: D + 0.2, h: 0.18, y: hh, map: roof, tile: 2, collide: false });
      for (let t = lo + 0.9; t < hi - 0.5; t += 2.3 + R() * 1.4) {   // ventanas: pegadas a la cara interior
        const wx = horizontal ? t : edge - sgn * 0.58, wz = horizontal ? edge - sgn * 0.58 : t;
        zone.box({ x: wx, z: wz, w: horizontal ? 0.8 : 0.08, d: horizontal ? 0.08 : 0.8, h: 0.9, y: 1.0, map: tex.solid(R() < 0.7 ? 0xf0d890 : 0x2a2438), emissive: 0x403010, collide: false });
      }
    }
    for (const g of gp) for (const e of [g.a, g.b]) {
      const px = horizontal ? e : edge - sgn * 0.5, pz = horizontal ? edge - sgn * 0.5 : e;
      zone.box({ x: px, z: pz, w: 0.2, d: 0.2, h: 2.1, map: tex.metal(0x2a2a32), tile: 1, collide: false });
      zone.box({ x: px, z: pz, w: 0.3, d: 0.3, h: 0.34, y: 2.1, map: tex.solid(0xf0d890), emissive: 0x806020, collide: false });
      zone.light(px, 2.4, pz, GAS, 5.5, 0.85, 0.1);
    }
  };
  const xe = w / 2, ze = d / 2;
  side('x+', x + xe, z - ze - 0.7, z + ze + 0.7, false); side('x-', x - xe, z - ze - 0.7, z + ze + 0.7, false);
  side('z-', z - ze, x - xe + 0.7, x + xe - 0.7, true); side('z+', z + ze, x - xe + 0.7, x + xe - 0.7, true);
}
const ground = (zone, w, d, c = 0x3a3646) => { zone.floor({ w, d, map: tex.stone(c), tile: 2, seg: 1.5 }); zone.box({ w: w + 2, d: d + 2, h: 0.9, y: -0.93, map: tex.stone(0x1e1a28), tile: 2, collide: false }); };
const board = (zone, x, z, txt, o = {}) => { zone.panel({ x, y: o.y ?? 1.35, z, w: o.w ?? 2.6, h: o.h ?? 1.0, rotY: o.rotY || 0, map: tex.sign(txt, { w: 104, h: 40, size: 12, bg: 0x2a2434, fg: 0xf0e4c0 }), unlit: false }); zone.box({ x, z: z + 0.06, w: 0.14, d: 0.14, h: (o.y ?? 1.35) - 0.2, map: tex.wood(0x4a3426), tile: 1, collide: false }); };
const counter = (zone, x, z, w, d = 0.9, c = 0x5a3f2c) => { zone.box({ x, z, w, d, h: 1.0, map: tex.wood(c), tile: 1 }); zone.box({ x, z, w: w + 0.2, d: d + 0.2, h: 0.08, y: 1.0, map: tex.wood(0x7a5a3a), tile: 1, collide: false }); };
async function ask(g, text, opts) { const d = g.ui.dialogue; d.open(); try { await g.dialogueEngine.say('narr', text); return await d.choose(opts); } finally { d.close(); } }
const mimOf = (zone, game) => { const S = game.state; const m = spawnMim(zone, game, game.player.pos.x + 1.2, game.player.pos.z + 1); m.setVisible(!!S.get('met_mim')); zone.mimSays = (t) => game.bark(m.root, t); return m; };
const npcAt = (zone, def, label, conv, solid = 0.8) => {
  const n = new NPC({ ...def, convId: conv, shadow: def.shadow ?? 0.45 }); zone.addNpc(n, solid);
  if (conv) zone.interact({ id: 'npc_' + def.id, target: n.root.position, r: def.r ?? 3.3, prompt: 'Hablar con ' + label, act: (g) => g.talk(conv) });
  return n;
};
const lampPost = (zone, x, z) => { zone.box({ x, z, w: 0.2, d: 0.2, h: 2.4, map: tex.metal(0x2a2a32), tile: 1 }); zone.box({ x, z, w: 0.34, d: 0.34, h: 0.4, y: 2.4, map: tex.solid(0xf0d890), emissive: 0x806020, collide: false }); zone.light(x, 2.7, z, GAS, 7, 1.0, 0.12); };

// ───────────────────────── PLAZA DEL REGISTRO ─────────────────────────
const CIT_POS = { baker: [-6.4, 1.6], lamp: [-3.8, 3.6], sew: [-1.9, 0.9], kid: [1.4, 3.4], tuner: [3.4, 0.4] };
const CIT_TEXT = {
  baker: ['Una mujer con harina hasta las cejas. Sobre su cabeza flota una etiqueta en blanco.', '«Amaso pan sin saber para quién. Debería llevar mi nombre en la etiqueta, como las hogazas.»'],
  lamp: ['Un hombre altísimo con una pértiga y un farol. Llega a todos los faroles de la ciudad, incluso los de los tejados. Su etiqueta, en blanco.', '«Mi nombre es largo. Larguísimo. Tanto que se me cae por la mitad cuando subo la escalera.»'],
  sew: ['Una mujer con agujas en el moño que se frota el dedo corazón sin parar.', '«Se me perdió el dedal. Y con el dedal se me perdió el nombre, creo. Lo llevaba grabado, como una promesa.»'],
  kid: ['Un niño con una peonza que gira y gira sobre el adoquín. Es el más pequeño de la cola.', '«Mi nombre es corto. Cortísimo. Me cabe en la boca de una vez.»'],
  tuner: ['Un hombre con un diapasón que escucha cada nombre al revés, buscando el suyo.', '«Lo tengo en la punta de la lengua. No es corto. Tampoco el más largo. Me da la risa cada vez que lo recuerdo mal.»'],
};
export const plaza = {
  id: 'plaza', name: 'PLAZA DEL REGISTRO', floor: 'tile', music: 'city', warp: 0.1, lighting: LIGHT,
  spawns: { default: [0, 5.2, Math.PI], from_market: [8.4, 0, -Math.PI / 2], from_clocks: [-8.4, 0, Math.PI / 2], from_theater: [3.4, -5.6, 0] },
  build(zone, game) {
    const S = game.state;
    ground(zone, 20, 14);
    walls(zone, { w: 20, d: 14, gaps: [{ side: 'x+', a: -1.8, b: 1.8 }, { side: 'x-', a: -1.8, b: 1.8 }, { side: 'z-', a: -2, b: 2 }] });
    floatingDebris(zone, 24, 11, 8, [0, 6], [0x3a3446, 0x4a4456, 0x2a2638], 21);
    // puerta del teatro (norte): se cierra hasta tener pase y entrada
    zone.box({ x: 0, z: -7.2, w: 3.6, d: 0.4, h: 3.0, map: tex.solid(0x5a2a3a), tile: 1, collide: false });
    zone.panel({ x: 0, y: 2.4, z: -6.95, w: 3.0, h: 0.7, map: tex.sign('TEATRO SIN OBRA\nFUNCIÓN: SIEMPRE', { w: 96, h: 28, size: 11, bg: 0x2a1018, fg: 0xf0d890 }), unlit: false });
    lampPost(zone, -8.4, 4.6); lampPost(zone, 8.4, -4.6); lampPost(zone, -8.4, -4.6);
    zone.light(0, 3.6, 0, 0xc8b8ff, 12, 0.7); zone.light(0, 2.6, -4, 0xffe0a0, 7, 0.9, 0.05);
    // mostrador de la Notaria
    counter(zone, 0, -3.5, 5.0, 1.0, 0x4a3a2e);
    zone.box({ x: -1.6, z: -3.5, w: 0.6, d: 0.45, h: 0.1, y: 1.08, map: tex.solid(0xf0e8d0), collide: false });
    const not = npcAt(zone, { id: 'notary', name: 'LA NOTARIA', kind: 'notary', x: 0, z: -4.9, yaw: 0, voice: { pitch: 260, wave: 'square' } }, 'la Notaria', 'notary', 0.7);
    zone.interact({ id: 'pl_ledger', x: 1.6, z: -2.4, r: 1.5, prompt: () => S.get('registry_done') ? 'Libro de registro (ya está en regla)' : 'Rellenar el libro de registro', act: async (g) => {
      if (S.get('registry_done')) { await g.examine(['El libro está cerrado, sellado y firmado. Por una vez, todo consta.']); return; }
      if (!S.get('notary_met')) { await g.examine(['Un libro de registro enorme, con cinco renglones en blanco. Quizá convenga hablar primero con quien lo guarda.']); return; }
      await g.narrate(['El libro tiene cinco renglones. En cada uno hay un oficio y un hueco: «NOMBRE: __________».']);
      const rest = [...NAMES], pick = [];
      for (const c of CITIZENS) {
        if (rest.length === 1) { pick.push(rest[0]); break; }
        const i = await ask(g, `¿Cómo se llama ${c.label}?`, [...rest, 'Dejarlo para luego.']); if (i >= rest.length) { await g.narrate(['Cierras el libro sin escribir nada. Las etiquetas siguen en blanco.']); return; }
        pick.push(rest.splice(i, 1)[0]);
      }
      const ok = pick.every((n, i) => n === CITIZENS[i].name);
      if (!ok) {
        g.audio.sfx('error'); S.inc('registry_fail'); await g.narrate(['La tinta se retuerce y se borra sola. Las etiquetas parpadean una a una y se apagan.', 'El libro rechaza el conjunto. No dice cuál falla: eso sería ayudar.']);
        if (S.get('registry_fail') === 3) g.mimSays('Lo escrito, no lo dicho: mira el tablón, los carteles, los objetos sin dueño. Lo que cuentan los taburetes... no consta.');
        return;
      }
      S.set('registry_done', 1); g.audio.sfx('secret'); g.renderer.pulse(0.5, 0.9);
      for (const c of CITIZENS) { const n = citizens[c.id]; if (n) n.named = true; }
      await g.narrate(['Cada nombre cae en su sitio como una moneda en una hucha. Sobre las cabezas de cinco vecinos, la etiqueta se llena de letras.']);
      if (!S.get('paid_urgent')) g.secrets.discover('s_names');
      await g.talk('notary_stamped');
    } });
    const citizens = {};
    for (const c of CITIZENS) {
      const [x, z] = CIT_POS[c.id], n = new NPC({ id: 'cit_' + c.id, name: c.id, kind: c.id, x, z, yaw: 0, shadow: 0.4, bob: 0.01 });
      zone.addNpc(n, 0.6); citizens[c.id] = n;
      zone.interact({ id: 'cit_' + c.id, target: n.root.position, r: 1.9, prompt: () => S.get('registry_done') ? 'Saludar (' + c.name + ')' : 'Hablar con ' + c.label.split(' (')[0], act: async (g) => {
        if (S.get('registry_done')) { await g.examine([`«Me llamo ${c.name}. Gracias. Se siente como estrenar zapatos.»`]); return; }
        S.set('cit_' + c.id, 1); await g.examine(CIT_TEXT[c.id]); g.addJournal('notes/registry');
      } });
    }
    zone.onUpdate(() => { for (const c of CITIZENS) { const n = citizens[c.id]; if (n && S.get('registry_done') && !n.rejoiced) { n.rejoiced = true; n.root.scale.setScalar(1.04); } } });
    // tablón de normas
    board(zone, -6.2, -5.4, 'REGISTRO — NORMAS\nLo dicho no consta.\nSólo lo escrito.', { w: 3.0, h: 1.1 });
    zone.interact({ id: 'pl_board', x: -6.2, z: -4.4, r: 1.6, prompt: 'Leer el tablón del Registro', act: async (g) => {
      await g.examine(['REGLAMENTO. 1.º Los nombres se reparten por LONGITUD: el más breve, al más pequeño; el más largo, al que más alto llega.', '2.º «Lo dicho no consta. Sólo consta lo escrito.»', '3.º Nombres disponibles: AURELIO · BRUNA · CASIMIRO · DALIA · ELOY.']);
      S.set('clue_board', 1); g.addJournal('notes/registry');
    } });
    // Gerald, contable
    counter(zone, 6.2, -4.2, 2.6, 0.8, 0x3a2e24);
    npcAt(zone, { id: 'gerald2', name: 'GERALD', kind: 'stool', x: 6.2, z: -5.1, yaw: 0, voice: { pitch: 170, wave: 'sawtooth' }, face: true }, 'Gerald, contable', 'gerald2', 0.7);
    // fuente de los nombres
    const fx = 5.8, fz = 2.6;
    zone.box({ x: fx, z: fz, w: 3.0, d: 3.0, h: 0.5, map: tex.stone(0x6a6a7a), tile: 1 });
    const water = mesh(new THREE.PlaneGeometry(2.4, 2.4, 4, 4), mat(tex.solid(0x4a7aa8), { color: 0xb8d8ff, emissive: 0x102840 }), fx, 0.52, fz); water.rotation.x = -Math.PI / 2; zone.add(water);
    zone.box({ x: fx, z: fz, w: 0.4, d: 0.4, h: 1.2, map: tex.stone(0x6a6a7a), tile: 1, collide: false }); zone.light(fx, 1.8, fz, 0x90c0ff, 6, 0.8, 0.06);
    zone.interact({ id: 'pl_fountain', x: fx - 2.3, z: fz, r: 1.7, prompt: 'Asomarse a la fuente de los nombres', act: async (g) => {
      if (S.get('remembered_name')) { await g.examine(['La fuente murmura «TEO, TEO, TEO» con un eco de agua. Tu nombre, devuelto con intereses.']); return; }
      await g.narrate(['Sobre el agua flotan letras sueltas que se deshacen al tocarlas. Si te asomas, el agua repite lo último que se le dijo: «...bruna... eloy... dalia...».']);
      if (!g.state.hasMemory('mem_drawing')) { S.set('fountain_seen', 1); await g.narrate(['Tienes la sensación de que le falta algo a la fuente: una pista con forma de nombre, quizá un dibujo.']); return; }
      const i = await ask(g, 'En tu mente, un dibujo con un nombre tachado: «T _ _ O». La fuente espera.', ['Susurrar «T _ _ O» a la fuente.', 'Dejarlo estar.']);
      if (i !== 0) return;
      S.set('remembered_name', 1); S.unset('borrowed_name'); S.set('name_in_registry', 1); g.audio.sfx('secret'); g.renderer.pulse(0.8, 1.0); g.secrets.discover('s_fountain');
      await g.narrate(['El agua se queda quieta un instante. Luego dibuja, letra a letra, TEO.', 'Te sientas bien. Después, un poco raro: la Notaria, allá al fondo, alza la vista y apunta algo en su libro.']);
      g.mimSays('...¿Teo? ¿Te llamas Teo? Me sale como si lo hubiera sabido siempre. Ay. Qué cosa más bonita y más rara.');
    } });
    // trigger a las otras zonas
    zone.trigger({ id: 'to_market', x0: 9.4, x1: 11.6, z0: -1.8, z1: 1.8, fn: async (g) => { await g.world.go('market', 'from_plaza'); } });
    zone.trigger({ id: 'to_clocks', x0: -11.6, x1: -9.4, z0: -1.8, z1: 1.8, fn: async (g) => { await g.world.go('clocks', 'from_plaza'); } });
    zone.trigger({ id: 'to_theater', x0: -2, x1: 2, z0: -9, z1: -7.0, fn: async (g) => {
      if (!g.state.has('pase_notaria') || !g.state.has('entrada_teatro')) {
        g.audio.sfx('error'); g.player.pos.set(0, 0, -1.4); g.player.sync(); g.cameraRig.snap(g.player.pos);
        const miss = [!g.state.has('pase_notaria') && 'el PASE sellado de la Notaria', !g.state.has('entrada_teatro') && 'una ENTRADA (un recuerdo, o una buena acción)'].filter(Boolean).join(' y ');
        await g.narrate(['Un portero que nadie recuerda haber visto te cierra el paso con un gesto de la mano.', `Te falta: ${miss}.`]); return;
      }
      await g.world.go('theater', 'from_plaza');
    } });
    mimOf(zone, game);
    zone.listen('name_accepted', () => game.mimSaysSoon(1.5, '¿Eusebio? Te quedaba grande, sí, pero... no me hables como si hubiera olvidado cómo te llamabas. A mí ya me da igual: «Eusebio» tiene una elegancia triste.'));
    zone.listen('casi_one_side', () => game.mimSaysSoon(1.5, 'Has elegido a una. La otra... se ha quedado a medio dibujar. Espero que valiera la pena.'));
  },
  async enter(game, spawn) {
    const S = game.state;
    if (!S.get('ch3_started')) {
      S.set('ch3_started', 1); game.player.lock(true); await game.sleep(500);
      await game.narrate(['Entre las raíces hay una escalera de caracol de adoquines. La bajas. Al final hay una ciudad, y la ciudad no te mira.', 'Olvidanza. Faroles de gas, relojes parados, vecinos con una etiqueta en blanco flotando sobre la cabeza, como un globo de cómic sin letras.', 'Al fondo de la plaza, tras un mostrador, una figura con bombín y sin cara escribe algo en un libro enorme.']);
      game.mimSays('Esta ciudad me da escalofríos. Y yo no tengo piel. Eso es mérito. Y no, no la compres un helado: aquí se paga con recuerdos.'); game.player.lock(false);
    }
  },
};

// ───────────────────────── MERCADO DE RECUERDOS ─────────────────────────
export const market = {
  id: 'market', name: 'MERCADO DE RECUERDOS', floor: 'tile', music: 'city', warp: 0.12, lighting: { ...LIGHT, ambient: 0x8a7484, fog: 0x1a1018 },
  spawns: { default: [-7.4, 0, Math.PI / 2], from_plaza: [-7.4, 0, Math.PI / 2] },
  build(zone, game) {
    const S = game.state;
    ground(zone, 18, 12, 0x443a46); walls(zone, { w: 18, d: 12, gaps: [{ side: 'x-', a: -1.8, b: 1.8 }], base: 0x7a5a5a });
    floatingDebris(zone, 20, 10, 7, [0, 6], [0x4a3446, 0x5a4456, 0x2a2638], 22);
    // toldos y frascos de recuerdos que brillan
    const jar = (x, z, y, c) => { zone.box({ x, z, w: 0.26, d: 0.26, h: 0.34, y, map: tex.solid(c), emissive: c & 0x808080, unlit: true, collide: false }); };
    for (const [x, z, c] of [[-1, -4.5, 0xffe8a0], [0.4, -4.5, 0xa0e0ff], [1.8, -4.5, 0xffb0c0], [-2.4, -4.5, 0xc0ffb0]]) jar(x, z, 1.4, c);
    counter(zone, 0, -3.4, 4.0, 1.0, 0x3a5a4a);
    for (const x of [-2.2, 2.2]) zone.box({ x, z: -3.4, w: 0.2, d: 0.2, h: 2.4, map: tex.wood(0x4a3426), tile: 1, collide: false });
    zone.box({ x: 0, z: -3.4, w: 4.6, d: 1.6, h: 0.14, y: 2.4, map: tex.cloth(0xb04a3a), tile: 1, collide: false });
    zone.light(0, 2.2, -3.0, 0xffd890, 6, 1.0, 0.1);
    npcAt(zone, { id: 'merchant', name: 'MERCADERA', kind: 'merchant', x: 0, z: -4.6, yaw: 0, voice: { pitch: 300, wave: 'sawtooth' } }, 'la Mercadera de Recuerdos', 'merchant', 0.7);
    board(zone, -2.9, -2.4, 'COMPRO RECUERDOS\nVENDO OLVIDOS', { w: 2.4, h: 0.9, y: 1.1 });
    // puesto del pan (clue: nombre de flor)
    counter(zone, 5.6, -3.6, 2.8, 0.9, 0x6a5a3a);
    for (const x of [4.9, 5.6, 6.3]) zone.box({ x, z: -3.6, w: 0.5, d: 0.34, h: 0.22, y: 1.08, map: tex.solid(0xc8903a), collide: false });
    zone.interact({ id: 'mk_bread', x: 5.6, z: -2.4, r: 1.7, prompt: 'Leer el cartel del pan', act: async (g) => {
      await g.examine(['PAN DE LA CASA. Un cartel clavado en la cesta, con letra apretada:', '«Amasado por quien lleva nombre de flor. No pregunten cuál.»', 'Debajo, en letra más pequeña: «Sin la panadera, la ciudad no huele a nada».']);
      S.set('clue_flower', 1); g.addJournal('notes/registry');
    } });
    // las Hermanas Casi
    zone.box({ x: -5.0, z: 3.0, w: 1.4, d: 1.0, h: 0.6, map: tex.wood(0x7a5a3a), tile: 1 });
    for (let i = 0; i < 5; i++) zone.box({ x: -5.5 + (i % 3) * 0.4, z: 3.0 + (i % 2) * 0.25 - 0.1, w: 0.22, d: 0.22, h: 0.18, y: 0.6, map: tex.solid(0xf0d848), collide: false });
    const A = npcAt(zone, { id: 'twinA', name: 'CASI (DORADA)', kind: 'twinA', x: -6.4, z: 2.9, yaw: 1.2, voice: { pitch: 520, wave: 'triangle' } }, 'la Casi dorada', 'twinA', 0.6);
    const B = npcAt(zone, { id: 'twinB', name: 'CASI (AZUL)', kind: 'twinB', x: -3.6, z: 3.1, yaw: -1.2, voice: { pitch: 470, wave: 'triangle' } }, 'la Casi azul', 'twinB', 0.6);
    const fade = () => { const l = S.get('casi_loser'); const [n, o] = [A, B]; for (const [tw, id] of [[A, 'twinA'], [B, 'twinB']]) tw.root.traverse((c) => { if (c.material && 'uniforms' in c.material && c.material.uniforms.uAlpha) { c.material.transparent = true; c.material.uniforms.uAlpha.value = l === id ? 0.45 : 1; } }); };
    fade(); zone.listen('var:casi_loser', fade);
    // el 3.er puesto: fruta, sin conversación
    counter(zone, 6.0, 3.8, 2.4, 0.8, 0x4a3a5a); for (const x of [5.4, 6.0, 6.6]) zone.box({ x, z: 3.8, w: 0.26, d: 0.26, h: 0.22, y: 1.08, map: tex.solid(0xa83a58), collide: false });
    zone.interact({ id: 'mk_fruit', x: 6.0, z: 2.8, r: 1.6, prompt: 'Mirar la fruta', act: async (g) => { await g.examine(['Fruta de cera con un cartel: «PROBABLE». Todo lo que aquí se vende es probable. Casi.']); } });
    mimOf(zone, game);
    zone.trigger({ id: 'to_plaza', x0: -10.6, x1: -8.4, z0: -1.8, z1: 1.8, fn: async (g) => { await g.world.go('plaza', 'from_market'); } });
    lampPost(zone, 8.0, 0);
  },
  async enter(game) { if (!game.state.get('met_market')) { game.state.set('met_market', 1); game.mimSaysSoon(1.5, 'Cada frasquito brilla... son recuerdos de otros. Yo no beberé de ninguno. Uno nunca sabe de quién es la nostalgia.'); } },
};

// ───────────────────────── CALLE DE LOS RELOJES ─────────────────────────
const CLOCK_TIMES = ['3:10', '3:10', '3:10', '3:10', '3:10'];
export const clocks = {
  id: 'clocks', name: 'CALLE DE LOS RELOJES', floor: 'tile', music: 'city', warp: 0.14, lighting: { ...LIGHT, ambient: 0x6a748e, fog: 0x0e1420 },
  spawns: { default: [-7.0, 0, Math.PI / 2], from_plaza: [-7.0, 0, Math.PI / 2] },
  build(zone, game) {
    const S = game.state;
    ground(zone, 16, 10, 0x363c4c); walls(zone, { w: 16, d: 10, gaps: [{ side: 'x-', a: -1.8, b: 1.8 }], base: 0x5a6070 });
    floatingDebris(zone, 18, 10, 6, [0, 6], [0x3a4056, 0x4a5066, 0x2a3042], 23);
    // cinco relojes de pie en la fachada norte: todos marcan la misma hora, y es la que no te suena
    const xs = [-5.6, -3.2, -0.6, 2.2, 5.0];
    xs.forEach((x, i) => {
      zone.box({ x, z: -3.7, w: 0.9, d: 0.5, h: 2.0, map: tex.wood(0x4a3a2a), tile: 1 });
      zone.panel({ x, y: 1.55, z: -3.42, w: 0.7, h: 0.7, map: tex.clock(), unlit: false });
      zone.interact({ id: 'ck_' + i, x, z: -2.6, r: 1.4, prompt: 'Mirar el reloj ' + (i + 1), act: async (g) => {
        const first = !S.get('clock_' + i);
        await g.examine([`Reloj de pie número ${i + 1}. Las agujas están clavadas a las ${CLOCK_TIMES[i]}. Debajo, una placa con un nombre rascado.`, i === 4 ? 'Los cinco marcan las tres y diez. Cinco relojes, una sola hora. Esto no es casualidad: es un luto.' : 'Marca las tres y diez. Pone la oreja el viento y no hace tic.']);
        if (first) { S.set('clock_' + i, 1); S.inc('clocks_seen'); }
        if (S.get('clocks_seen') >= 5 && !S.get('orfeo_gift')) { g.addJournal('notes/clocks_note'); g.toast('Los cinco relojes marcan lo mismo. Pregunta a Orfeo.', 3600); }
      } });
    });
    // banco de trabajo de Orfeo
    counter(zone, 1.4, 1.6, 4.4, 1.0, 0x5a3f2c);
    zone.box({ x: 0.2, z: 1.6, w: 0.3, d: 0.3, h: 0.1, y: 1.08, map: tex.metal(0xb0a070), collide: false });
    npcAt(zone, { id: 'orfeo', name: 'ORFEO', kind: 'orfeo', x: 1.4, z: 2.7, yaw: Math.PI, voice: { pitch: 190, wave: 'triangle' }, face: true }, 'Orfeo el Relojero', 'orfeo', 0.7);
    // caja de objetos sin dueño: el dedal
    zone.box({ x: 5.6, z: 3.4, w: 1.4, d: 0.9, h: 0.7, map: tex.wood(0x6a4a32), tile: 1 });
    zone.box({ x: 5.6, z: 3.4, w: 0.2, d: 0.2, h: 0.12, y: 0.74, map: tex.metal(0xe0e4f0), emissive: 0x303040, collide: false });
    zone.interact({ id: 'ck_thimble', x: 5.6, z: 2.5, r: 1.6, prompt: 'Mirar la caja de objetos sin dueño', act: async (g) => {
      await g.examine(['Una caja de madera con cosas que nadie recogió: un botón, una llave sin puerta, una lupa rota.', 'Y un dedal de plata, con una letra grabada por dentro: una «B» muy bien trazada. Una etiqueta: «Costurera de la plaza. A recoger».']);
      S.set('clue_thimble', 1); g.addJournal('notes/registry');
    } });
    board(zone, -5.4, 3.0, 'ORFEO\nRELOJERO\n(SE ATIENDE AL TACTO)', { w: 2.2, h: 1.0, y: 1.2 });
    lampPost(zone, -2.4, 3.8); lampPost(zone, 7.0, -1.0);
    mimOf(zone, game);
    zone.trigger({ id: 'to_plaza2', x0: -9.6, x1: -7.6, z0: -1.8, z1: 1.8, fn: async (g) => { await g.world.go('plaza', 'from_clocks'); } });
  },
  async enter(game) { if (!game.state.get('met_clocks')) { game.state.set('met_clocks', 1); game.mimSaysSoon(1.5, 'Todos parados. Todos a la misma hora. ¿Eso es un homenaje... o una advertencia? Dímelo tú, que tienes huesos más serios.'); } },
};

// ───────────────────────── TEATRO SIN OBRA ─────────────────────────
export const theater = {
  id: 'theater', name: 'TEATRO SIN OBRA', floor: 'wood', music: 'city', warp: 0.1, lighting: { ambient: 0x4a3a50, sun: 0x504050, sunDir: [0.1, 1, 0.3], fog: 0x0a060e, fogNear: 10, fogFar: 26 },
  spawns: { default: [0, 6.0, Math.PI], from_plaza: [0, 6.0, Math.PI] },
  build(zone, game) {
    const S = game.state;
    zone.floor({ w: 14, d: 16, map: tex.carpet(0x5a2a3a, 0x7a3a4a), tile: 2 }); zone.box({ w: 16, d: 18, h: 0.9, y: -0.93, map: tex.stone(0x1e1a28), tile: 2, collide: false });
    walls(zone, { w: 14, d: 16, gaps: [{ side: 'z+', a: -1.6, b: 1.6 }], h: 3.0, base: 0x4a2a3a });
    // escenario
    zone.box({ x: 0, z: -5.4, w: 10.4, d: 4.2, h: 0.34, map: tex.wood(0x3a2a22), tile: 1, collide: false });
    zone.box({ x: 0, z: -7.4, w: 10, d: 0.4, h: 3.4, map: tex.cloth(0x7a1a2a), tile: 1, collide: false });
    for (const s of [-1, 1]) zone.box({ x: s * 4.6, z: -6.4, w: 1.4, d: 0.6, h: 3.4, map: tex.cloth(0x5a1020), tile: 1, collide: false });
    zone.box({ x: 0, z: -6.4, w: 10.6, d: 0.5, h: 0.5, y: 3.0, map: tex.wood(0x2a1a14), tile: 1, collide: false });
    zone.light(0, 3.6, -4.6, 0xfff0c0, 9, 1.4, 0.05); zone.light(-3.4, 2.6, 1.2, 0xc8a8ff, 7, 0.6);
    // butacas
    for (let r = 0; r < 4; r++) for (const x of [-4.6, -3.0, -1.4, 1.4, 3.0, 4.6]) zone.box({ x, z: -0.6 + r * 1.6, w: 1.0, d: 0.9, h: 0.7, map: tex.cloth(0x7a2a3a), tile: 1 });
    // programa de mano, sobre una butaca
    zone.interact({ id: 'th_program', x: 0, z: 0.8, r: 1.7, prompt: 'Leer el programa de mano', act: async (g) => {
      await g.examine(['PROGRAMA. «EL ESQUELETO QUE OLVIDÓ». Acto único.', 'Dirección: ______ (tachado). Texto: ______ (tachado). Reparto: tú.', 'Debajo, a lápiz, con letra de abuela: «No tengas miedo, que yo estoy en la última fila».']);
      S.set('program_read', 1); g.mimSaysSoon(0.8, '...«La última fila». Mira detrás. No, no mires. Bueno, mira un poquito.');
    } });
    // el apuntador
    zone.box({ x: 0, z: -3.0, w: 1.0, d: 0.6, h: 0.5, map: tex.wood(0x4a3a2e), tile: 1 });
    zone.interact({ id: 'th_prompter', x: 0, z: -2.2, r: 1.6, prompt: 'Asomarse a la concha del apuntador', act: async (g) => {
      await g.examine(['Un guion polvoriento. Todas las páginas están en blanco, menos la última, escrita con tu letra: «Cuando termines de leer, salta».']);
    } });
    // salida: subir al escenario = fin del capítulo
    zone.interact({ id: 'th_stage', x: 0, z: -4.2, r: 1.8, prompt: 'Subir al escenario y salir por la trampilla', act: async (g) => {
      await g.narrate(['El telón se abre solo. Delante no hay butacas: hay una fila de nombres iluminados, uno por cada vecino que registraste.', 'En el suelo del escenario hay una trampilla con forma de puerta. Debajo, el murmullo de otra ciudad, más honda.']);
      if (S.get('remembered_name')) await g.narrate(['Una voz sin dueño dice: «¡Teo!». Sale del patio de butacas, de muy atrás. Es una voz de mujer mayor.']);
      g.audio.sfx('door'); await g.completeChapter(3);
    } });
    zone.trigger({ id: 'th_out', x0: -1.6, x1: 1.6, z0: 8.3, z1: 10, fn: async (g) => { await g.world.go('plaza', 'from_theater'); } });
    mimOf(zone, game);
  },
  async enter(game) { if (!game.state.get('met_theater')) { game.state.set('met_theater', 1); game.mimSaysSoon(1.2, 'Un teatro vacío. Siempre pensé que vacío era mi estado natural... pero este me gana en vacío. Sube cuando quieras.'); } },
};
