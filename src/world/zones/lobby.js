import * as THREE from 'three';
import { tex } from '../../engine/Textures.js';
import { mat, mesh, boxGeo } from '../builders.js';
import { chair, bench, armchair, desk, pillar, plant, doorFrame, floatingDebris } from '../props.js';
import { NPC } from '../../characters/NPC.js';
import { buildGem } from '../../characters/Props.js';
import { spawnMim } from '../companions.js';

// ZONA 2 — EL VESTÍBULO OLVIDADO. Sala de espera dimensional flotando en el vacío. Colores cálidos = seguridad.
const TALL_SPOTS = [[-5.5, -21.5], [-3.5, -16.5], [-6, -13.8]];
export default {
  id: 'lobby', name: 'VESTÍBULO OLVIDADO', floor: 'carpet', music: 'lobby', warp: 0.12,
  lighting: { ambient: 0x76664e, sun: 0x4a3c2c, sunDir: [0.2, 1, 0.5], fog: 0x120f1c, fogNear: 14, fogFar: 44 },
  spawns: { default: [-11.2, 4.2, -Math.PI / 2 + Math.PI], from_awakening: [-11.4, 4.3, Math.PI / 2], from_annex: [11.4, -1.5, -Math.PI / 2], from_quiet: [-11.4, -4.4, Math.PI / 2] },
  build(zone, game) {
    const S = game.state, W = 13.2, N = -10.2;
    const wallpaper = tex.wallpaper(0xb8a98a, 0xa6966f), wood = tex.wood(0x5a3f2c);
    // --- suelo, losa flotante y rug
    zone.floor({ w: 26.4, d: 19.2, x: 0, z: -0.6, map: tex.carpet(0x44503a, 0x56644a), tile: 2, seg: 1.5 });
    zone.box({ x: 0, z: -0.6, w: 26.4, d: 19.2, h: 0.8, y: -0.83, map: tex.void(0x1c1a26), collide: false });
    zone.floor({ w: 10, d: 5.5, x: 0, z: 2.5, y: 0.03, map: tex.cloth(0x6a2e34), tile: 1.5, seg: 1.5 });
    zone.collide(0, 9.9, 29, 1.2);
    // --- muros
    const seg = (x0, x1, y0, y1) => zone.box({ x: (x0 + x1) / 2, z: N, w: x1 - x0, d: 0.4, h: y1 - y0, y: y0, map: wallpaper, tile: 2.2, collide: false });
    seg(-13.4, -8, 0, 4.4); seg(-4.6, -2.2, 0, 4.4); seg(2.2, 4.6, 0, 4.4); seg(8, 13.4, 0, 4.4);
    for (const [a, b] of [[-8, -4.6], [4.6, 8]]) { seg(a, b, 0, 1.1); seg(a, b, 2.9, 4.4); }
    seg(-2.2, 2.2, 3.4, 4.4);
    seg(-2.2, -1.0, 0, 3.4); seg(1.0, 2.2, 0, 3.4);   // flancos: la Puerta Flotante queda enmarcada en el muro, no suelta en un agujero
    zone.collide(0, -10.4, 28, 0.8);
    zone.box({ x: -W, z: -0.6, w: 0.4, d: 19.4, h: 1.5, map: wallpaper, tile: 2.2, collide: false }); zone.collide(-13.4, -0.6, 0.8, 21);
    zone.box({ x: W, z: -6.5, w: 0.4, d: 7.4, h: 1.5, map: wallpaper, tile: 2.2, collide: false }); zone.box({ x: W, z: 4.5, w: 0.4, d: 9.4, h: 1.5, map: wallpaper, tile: 2.2, collide: false });
    zone.box({ x: W, z: -1.5, w: 0.4, d: 2.6, h: 0.3, y: 1.5, map: wallpaper, tile: 2.2, collide: false });
    zone.collide(13.4, -6.5, 0.8, 7.4); zone.collide(13.4, 4.5, 0.8, 9.4);
    for (const [x0, x1] of [[-13, -8], [-4.6, -2.2], [2.2, 4.6], [8, 13]]) zone.box({ x: (x0 + x1) / 2, z: N + 0.24, w: x1 - x0, d: 0.1, h: 1.1, map: wood, tile: 1.5, collide: false });
    zone.box({ x: -W + 0.24, z: -0.6, w: 0.1, d: 19, h: 1.1, map: wood, tile: 1.5, collide: false });
    // --- vacío exterior visible por las ventanas
    zone.panel({ x: 0, y: 4, z: -30, w: 90, h: 40, unlit: true, color: 0x100d1e, map: null });
    const stars = new THREE.Group(); let s = 11; const R = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 90; i++) { const m = mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), mat(null, { color: i % 5 ? 0xb8b4d8 : 0xe8c890, unlit: true }), (R() - 0.5) * 50, R() * 16 - 3, -14 - R() * 14); stars.add(m); }
    zone.add(stars);
    floatingDebris(zone, 26, 18, 8, [0, 9], [0x4a4658, 0x6a5a58, 0x585a6a], 3);
    zone.listenerOffs = [];
    // --- ventanas (marcos)
    for (const cx of [-6.3, 6.3]) { zone.box({ x: cx, z: N + 0.05, w: 3.5, d: 0.12, h: 0.1, y: 1.1, map: wood, collide: false }); zone.box({ x: cx, z: N + 0.05, w: 0.1, d: 0.12, h: 1.8, y: 1.1, map: wood, collide: false }); }
    // --- recepción
    desk(zone, -7, -8.0, 6.4, 1.3, 1.05); zone.panel({ x: -7, y: 3.4, z: N + 0.22, w: 3.2, h: 0.9, map: tex.sign('RECEPCIÓN', { w: 64, h: 18, size: 14, bg: 0x2a2438, fg: 0xe8dcc0 }), unlit: true, color: 0xd8d0c0 });
    zone.panel({ x: -7, y: 1.5, z: -7.36, w: 2.3, h: 1.0, map: tex.sign('VUELVO\nENSEGUIDA', { w: 64, h: 28, size: 13, bg: 0x6a2e34, fg: 0xf0e0c0 }), unlit: false });
    const number = tex.sign('TURNO ACTUAL\n0', { w: 48, h: 28, size: 13, bg: 0x101010, fg: 0xff9a3a });
    zone.panel({ x: -3.6, y: 3.0, z: N + 0.22, w: 1.7, h: 1.0, map: number, emissive: 0x402008, unlit: false });
    const bell = zone.box({ x: -9.2, z: -7.9, w: 0.3, d: 0.3, h: 0.16, y: 1.13, map: tex.metal(0xb89a50), collide: false });
    zone.interact({ id: 'lb_bell', x: -9.2, z: -7.4, r: 1.7, prompt: 'Tocar la campanilla', act: async (g) => {
      g.audio.sfx('bell'); const n = S.inc('bell_rung'); g.player.actor.play('reach', 0.6);
      if (n === 5) { g.audio.sfx('secret'); await g.narrate(['Un ding por cada vez que alguien esperó. Al quinto, desde detrás del mostrador, una voz lejana dice: «¡Ya va!».', 'No viene nadie. Pero el cartel de "TURNO ACTUAL" ha parpadeado... y vuelve a poner 0.']); g.secrets.discover('s_bell'); }
      else await g.narrate(n === 1 ? ['Ding. Nadie responde. Cabe esperar que, tarde o temprano, alguien lo haga.'] : n < 5 ? ['Ding.'] : ['Ding. Es la costumbre.']);
    } });
    zone.interact({ id: 'lb_sign_back', x: -7, z: -6.6, r: 1.6, prompt: 'Leer el cartel', act: (g) => g.examine(['«VUELVO ENSEGUIDA».', 'El cartel está amarillento. La tinta ha empezado a desvanecerse, igual que el recepcionista, probablemente.'], 'mim:Lleva así desde que llegué. Es muy profesional: nunca ha mentido sobre cuánto tardaría. "Enseguida" es relativo.') });
    // --- mobiliario de espera (todo desparejado a propósito)
    bench(zone, -9.5, -3.4, Math.PI); bench(zone, -5.4, -3.4, Math.PI, 2.4, { wood: 0x6b4a32 }); armchair(zone, -2.4, -3.4, Math.PI, 0x4a5a6a);
    const tub = zone.box({ x: 1.8, z: -3.5, w: 2.2, d: 1.0, h: 0.6, map: tex.tiles(0xe0dccc, 0xd0ccbc), tile: 1 }); zone.box({ x: 1.8, z: -3.5, w: 1.8, d: 0.7, h: 0.05, y: 0.6, map: tex.solid(0x4a5a6a), collide: false });
    bench(zone, -9.5, 0.8, Math.PI, 2.4, { wood: 0x4a3426 }); chair(zone, -6.0, 0.8, Math.PI); chair(zone, -5.0, 0.8, Math.PI, { wood: 0x8a6a3a }); chair(zone, -4.0, 0.8, Math.PI, { wood: 0x4a4a52 });
    pillar(zone, -2, -0.5); pillar(zone, 8.5, 0.5); plant(zone, 11.5, 7);
    zone.interact({ id: 'lb_tub', x: 1.8, z: -2.5, r: 1.5, prompt: 'Examinar la bañera', act: (g) => g.examine(['Una bañera con respaldo de sala de espera. Alguien le ha puesto un cojín.', 'Está vacía, pero tiene marca de agua. Y marca de alguien que esperó mucho en remojo.'], 'mim:Es el asiento más cotizado. Todo el mundo quiere la bañera. Yo la pillé una vez. Fue... húmedo.') });
    zone.interact({ id: 'lb_plant', x: 11.5, z: 6.2, r: 1.5, prompt: 'Examinar la planta', act: (g) => g.examine(['Una planta de interior. Completamente seca.', 'En la maceta, una etiqueta: «Regar cada 3 días». Alguien ha tachado "días".'], 'mim:Esa planta lleva muerta desde que llegué. Yo creo que sigue esperando que alguien se acuerde de regarla. Eso es lo más vivo que ha hecho.') });
    // --- reloj sin manecillas y carteles
    zone.panel({ x: 3.4, y: 3.2, z: N + 0.22, w: 1.1, h: 1.1, map: tex.clock(), unlit: false });
    zone.interact({ id: 'lb_clock', x: 3.4, z: -9.0, r: 1.8, prompt: 'Mirar el reloj', act: async (g) => { await g.examine(['Un reloj sin manecillas. La esfera marca la hora de nadie.', 'Y aun así, por un instante, tienes la sensación de que son las 4 y diez.']); g.secrets.discover('s_clock'); } });
    zone.panel({ x: 13.0, y: 2.4, z: 6.0, w: 2.2, h: 1.3, rotY: -Math.PI / 2, map: tex.sign('SE RUEGA OLVIDAR\nEL NOMBRE EN\nRECEPCIÓN', { w: 64, h: 40, size: 12, bg: 0x2a2438, fg: 0xe8dcc0 }), unlit: false });
    zone.interact({ id: 'lb_poster1', x: 12.2, z: 6.0, r: 1.6, prompt: 'Leer el cartel', act: (g) => g.examine(['«SE RUEGA OLVIDAR EL NOMBRE EN RECEPCIÓN».', 'Debajo, a lápiz: «Ya está hecho. Gracias.»'], 'mim:A mí me lo pidieron. Lo olvidé. Y mira, no echo nada de menos. ...Bueno, eso no es del todo cierto.') });
    zone.panel({ x: -13.0, y: 2.6, z: -0.6, w: 2.6, h: 1.3, rotY: Math.PI / 2, map: tex.sign('LOS RECUERDOS\nNO SE DEVUELVEN', { w: 64, h: 32, size: 14, bg: 0x2a2438, fg: 0xe8dcc0 }), unlit: false });
    zone.interact({ id: 'lb_poster2', x: -12.2, z: -0.6, r: 1.6, prompt: 'Leer el cartel', act: (g) => g.examine(['«LOS RECUERDOS NO SE DEVUELVEN. SE ENTREGAN A CAMBIO DE OTRO RECUERDO, QUE TAMPOCO SE DEVOLVERÁ».']) });
    // --- puerta de despertar (oeste)
    zone.box({ x: -W, z: 4.2, w: 0.42, d: 2.2, h: 2.7, map: wallpaper, tile: 2.2, collide: false });   // el muro sube hasta la altura de la puerta
    doorFrame(zone, -13.0, 4.2, { w: 1.3, h: 2.3, rotY: Math.PI / 2, light: 0x2a2c48, wood: 0x3e3028, onWall: true });
    zone.interact({ id: 'lb_backdoor', x: -12.0, z: 4.2, r: 1.5, prompt: 'Volver a La Habitación', act: async (g) => { await g.narrate(['Detrás de la puerta, la habitación vacía espera con paciencia. Siempre espera.']); g.audio.sfx('door'); await g.world.go('awakening', 'from_lobby'); } });
    // --- panel con la textura rota (error intencionado) -> sala silenciosa
    const missing = zone.panel({ x: -12.98, y: 1.6, z: -5.6, w: 2.2, h: 2.2, rotY: Math.PI / 2, map: tex.missing(), unlit: true });
    zone.box({ x: -W, z: -5.6, w: 0.42, d: 2.4, h: 2.7, map: wallpaper, tile: 2.2, collide: false });
    const qdoor = doorFrame(zone, -13.0, -5.6, { w: 1.2, h: 2.3, rotY: Math.PI / 2, light: 0xeeeeee, closed: false, onWall: true }); qdoor.visible = false;
    const glitchOpen = () => { missing.visible = false; qdoor.visible = true; };
    if (S.get('opened_hidden_door')) glitchOpen();
    zone.onUpdate((dt, t) => { if (!S.get('opened_hidden_door')) missing.visible = (Math.sin(t * 9) * Math.sin(t * 3.3) > -0.55); });
    zone.interact({ id: 'lb_missing', x: -12.0, z: -5.6, r: 1.7, prompt: 'Examinar la pared', if: () => !S.get('opened_hidden_door'),
      act: async (g) => {
        const n = S.inc('glitch_touch'); g.audio.sfx('glitch'); g.renderer.pulse(0.6, 0.6);
        if (n === 1) await g.examine(['Un trozo de pared que parpadea en magenta y negro. Como si el mundo no tuviera ganas de dibujarlo.', 'Al tocarlo: «TEXTURE NOT FOUND». En un papel doblado, alguien ha añadido: «(Es a propósito)».']);
        else if (n === 2) await g.examine(['La pared se estremece. Detrás se oye un silencio muy particular. Un silencio *que ocupa sitio*.']);
        else { S.set('opened_hidden_door', 1); g.renderer.pulse(1.1, 1.4); g.camera.shake(0.6); await g.sleep(500); glitchOpen(); g.secrets.discover('s_glitch'); g.addJournal('places/quiet'); await g.narrate(['La pared se disuelve en cuadraditos y deja ver una puerta blanca. No suena nada al otro lado.']); }
      } });
    zone.interact({ id: 'lb_quiet', x: -12.0, z: -5.6, r: 1.6, prompt: 'Entrar en la sala blanca', if: () => !!S.get('opened_hidden_door'), act: async (g) => { g.audio.sfx('door'); await g.world.go('quiet', 'default'); } });
    // --- máquina de turnos
    zone.box({ x: 7.6, z: -9.2, w: 1.4, d: 0.9, h: 2.1, map: tex.metal(0x6a6e78), tile: 1 });
    zone.panel({ x: 7.6, y: 1.8, z: -8.73, w: 1.0, h: 0.4, map: tex.sign('TURNO', { w: 32, h: 12, size: 13, bg: 0x101010, fg: 0x7aff8a }), emissive: 0x103010 });
    zone.box({ x: 7.6, z: -8.7, w: 0.4, d: 0.06, h: 0.1, y: 1.2, map: tex.solid(0x0a0a0a), collide: false });
    zone.interact({ id: 'lb_machine', x: 7.6, z: -7.9, r: 1.7, prompt: 'Usar la máquina de turnos', act: async (g) => {
      if (S.has('ticket') || S.get('ticket_printed')) { await g.examine(['La máquina te mira con su luz verde. «YA TIENE TURNO. GRACIAS POR ESPERAR».']); return; }
      if (!S.has('null_coin')) { g.audio.sfx('error'); await g.examine(['«INTRODUZCA MONEDA». Sólo hay una ranura, y una nota pegada:', '«SOLO SE ACEPTAN MONEDAS INEXISTENTES. LAS EXISTENTES SE DEVUELVEN CON UN SERMÓN».'], 'mim:Es verdad. Lo del sermón. Duró cuarenta minutos y tenía tres partes. Lo peor es que la tercera estaba bien.'); S.set('machine_known', 1); g.addJournal('notes/machine'); return; }
      g.player.actor.play('reach', 0.7); await g.sleep(300); g.audio.sfx('coin'); S.take('null_coin'); await g.sleep(500); g.audio.sfx('machine'); await g.sleep(900);
      S.set('ticket_printed', 1); g.giveItem('ticket'); g.addJournal('notes/ticket');
      await g.narrate(['La máquina traga la moneda que no existe con enorme dificultad. Tiembla. Tose. Escupe una ficha:', '«TURNO Nº 0 — VÁLIDO PARA: PUERTA».'], {});
      g.mimSays('¿Cero? ¡Eso es increíble! Hacía mil años que no se veía un cero. ¡Te van a atender YA!');
    } });
    // --- la Puerta Flotante
    for (let i = 0; i < 3; i++) zone.box({ x: 0, z: -6.7 - i * 0.45, w: 3.2 - i * 0.4, d: 0.45, h: 0.18 * (i + 1) + 0.04, map: tex.stone(0x6a6258), tile: 1.5 });
    const fd = doorFrame(zone, 0, -9.4, { w: 1.5, h: 2.7, light: 0xcfe8ff, wood: 0x3a3a4a }); fd.position.y = 0.75;
    zone.collide(0, -9.4, 2.0, 0.6);   // la puerta tiene volumen: se puede rodear y pasar entre ella y los escalones, pero no meterse dentro
    zone.onUpdate((dt, t) => { fd.position.y = 0.8 + Math.sin(t * 1.1) * 0.08; });
    zone.interact({ id: 'lb_door', x: 0, z: -8.4, r: 1.9, prompt: 'Hablar con la Puerta', act: (g) => g.talk('door') });
    // --- reja del anexo (este)
    const gate = zone.box({ x: 12.9, z: -1.5, w: 0.2, d: 2.6, h: 1.8, map: tex.metal(0x4a4640), tile: 1, collide: false });
    const gateCol = zone.collide(12.9, -1.5, 0.6, 2.6); const sync = () => { const open = !!S.get('annex_open'); gate.visible = !open; gateCol.off = open; };
    sync(); zone.listen('var:annex_open', sync);
    zone.panel({ x: 13.0, y: 3.3, z: -1.5, w: 2.4, h: 0.9, rotY: -Math.PI / 2, map: tex.sign('OBJETOS PERDIDOS\n(y encontrados a veces)', { w: 64, h: 24, size: 11, bg: 0x2a2438, fg: 0xe8dcc0 }), unlit: false });
    zone.interact({ id: 'lb_gate', x: 11.8, z: -1.5, r: 1.6, prompt: 'Examinar la reja', if: () => !S.get('annex_open'), act: (g) => g.examine(['Una reja corredera. Un cartel: «CERRADO. VUELVO EN: ∞».', 'Detrás, por entre los barrotes, se adivina luz cálida y el ruido de alguien ordenando cosas que no están.']) });
    zone.trigger({ id: 'to_annex', x0: 12.4, x1: 14, z0: -2.7, z1: -0.3, if: () => !!S.get('annex_open'), fn: async (g) => { g.audio.sfx('door'); await g.world.go('annex', 'from_lobby'); } });
    // --- luces
    zone.light(-7, 3.0, -2, 0xffc890, 11, 0.9); zone.light(5, 3.0, -2, 0xffc890, 11, 0.9); zone.light(0, 1.8, -7.8, 0xbfe0ff, 8, 1.0, 0.05);
    zone.light(7.6, 1.8, -7.6, 0x7aff8a, 4.5, 0.6); zone.light(-7, 1.9, -7.0, 0xffa860, 6, 0.8, 0.35); zone.light(-11, 2.2, 4.2, 0xffb070, 7, 0.5);
    // --- el sello tímido (sólo existe cuando no lo miras)
    zone.box({ x: 5.8, z: 5.2, w: 0.9, d: 0.9, h: 0.6, map: tex.wood(0x7a5a3a), tile: 1 });
    const stamp = new THREE.Group(); stamp.position.set(5.8, 0.62, 5.2);
    stamp.add(mesh(new THREE.BoxGeometry(0.22, 0.1, 0.22), mat(tex.solid(0x7a2230), { emissive: 0x200808 }), 0, 0.05, 0)); stamp.add(mesh(new THREE.BoxGeometry(0.08, 0.14, 0.08), mat(tex.solid(0x2a2020)), 0, 0.17, 0));
    const stampMat = stamp.children.map((c) => c.material); zone.add(stamp);
    const gem = buildGem(0xff9aa8); gem.position.set(5.8, 1.2, 5.2); zone.add(gem); zone.markers.push(gem);
    const behind = () => { const p = game.player.pos, dx = 5.8 - p.x, dz = 5.2 - p.z, d = Math.hypot(dx, dz) || 1, yaw = game.player.yaw; return (Math.sin(yaw) * dx + Math.cos(yaw) * dz) / d < -0.15; };
    zone.stampVisible = () => !S.get('taken_stamp') && behind();
    zone.onUpdate(() => {
      const near = Math.hypot(game.player.pos.x - 5.8, game.player.pos.z - 5.2) < 4.2, gone = !!S.get('taken_stamp'), b = behind();
      stamp.visible = !gone && near; gem.visible = !gone && near && b;
      for (const m of stampMat) m.uniforms.uAlpha.value = b ? 1 : 0.22;
    });
    zone.interact({ id: 'lb_stamp', x: 5.8, z: 5.2, r: 1.9, prompt: 'Coger el sello', if: () => zone.stampVisible() && Math.hypot(game.player.pos.x - 5.8, game.player.pos.z - 5.2) < 1.9,
      act: async (g) => { S.set('taken_stamp', 1); g.player.actor.play('pickup', 0.8); await g.sleep(420); g.giveItem('shy_stamp'); await g.sleep(400); await g.narrate(['En cuanto te das la vuelta, ahí está: un sello de oficina, rojo, con la goma gastada.', 'Si lo miras de frente, parece que se ruboriza.']); } });
    // --- PNJ
    const mim = spawnMim(zone, game, -9.5, 2.2); mim.setVisible(!!S.get('met_mim')); if (S.get('met_mim')) { mim.root.position.set(game.player.pos.x + 1.2, 0, game.player.pos.z + 1.2); }
    zone.mimSays = (t) => game.bark(mim.root, t);
    const pip = new NPC({ id: 'pip', name: 'PIP', kind: 'skeleton', texture: 'variant2', scale: 0.55, x: -9.3, z: -3.4, y: 0.3, yaw: Math.PI, anim: 'sit', convId: 'pip', voice: { pitch: 640, wave: 'square' }, shadow: 0.001, radius: 1.8 });
    pip.pending.then(() => pip.actor.setState('sit')); zone.addNpc(pip); zone.pip = pip;
    zone.interact({ id: 'npc_pip', target: pip.root.position, r: 1.9, prompt: 'Hablar con Pip', act: (g) => g.talk('pip') });
    let pst = 0;   // mirada fija a Pip: secreto «contacto visual»
    zone.onUpdate((dt) => {
      const p = game.player; if (game.cutscene || p.seat || !S.get('met_pip')) { pst = 0; return; }
      const dx = pip.root.position.x - p.pos.x, dz = pip.root.position.z - p.pos.z, d = Math.hypot(dx, dz) || 1, facing = (Math.sin(p.yaw) * dx + Math.cos(p.yaw) * dz) / d;
      if (d < 3.6 && facing > 0.75 && p.speed < 0.1) {
        pst += dt;
        if (pst > 12 && !S.get('pip_stare1')) { S.set('pip_stare1', 1); game.bark(pip.root, '¿...pasa algo?'); }
        if (pst > 25 && !S.get('pip_stare2')) { S.set('pip_stare2', 1); game.bark(pip.root, '...vale. Me gusta que me mires. Es raro. Pero me gusta.', 5200); pip.actor?.play('wave', 1.6); pip.actor?.setState('wave'); setTimeout(() => pip.actor?.setState('sit'), 1700); game.secrets.discover('s_stare'); }
      } else pst = Math.max(0, pst - dt * 2);
    });
    const gerald = new NPC({ id: 'gerald', name: 'GERALD', kind: 'stool', x: -1.2, z: 0.9, yaw: Math.PI, convId: 'gerald', voice: { pitch: 170, wave: 'sawtooth' }, shadow: 0.4, face: false });
    zone.addNpc(gerald, 0.8); zone.interact({ id: 'npc_gerald', target: gerald.root.position, r: 1.9, prompt: 'Hablar con Gerald', act: (g) => g.talk('gerald') });
    const geraldBack = (v) => gerald.root.traverse((o) => { if (o.name === 'stool_back') o.visible = v; });   // sentado en él, no se le ve el respaldo (taparía al esqueleto)
    zone.onStand = (g, seat) => { if (seat === 'gerald') geraldBack(true); };
    zone.listen('sit_gerald', async () => { S.set('sat_gerald', 1); geraldBack(false); await game.player.sitOn({ id: 'gerald', x: -1.2, z: 0.9, yaw: Math.PI, h: 0.8 }); game.audio.sfx('creak'); game.bark(gerald.root, '¡¡MI PUESTO!!'); game.secrets.discover('s_gerald'); });
    // La Alta: aparece fuera, lejos; cada visita está más cerca
    const tall = new NPC({ id: 'tall', name: 'LA ALTA', kind: 'tall', x: 0, z: -22, shadow: 0.5, bob: 0.05 }); tall.faceRange = 99;
    const visit = Math.min(Math.max((S.visits.lobby || 1) - 1, 0), TALL_SPOTS.length - 1);
    tall.root.position.set(TALL_SPOTS[visit][0], 0, TALL_SPOTS[visit][1]); tall.x = TALL_SPOTS[visit][0]; tall.z = TALL_SPOTS[visit][1]; zone.addNpc(tall);
    const island = mesh(boxGeo(5, 0.8, 5, 2), mat(tex.stone(0x3a3646)), tall.x, -0.5, tall.z); zone.add(island);
    tall.setVisible(!S.get('tall_gone_' + (S.visits.lobby || 1)));
    let stare = 0;
    zone.onUpdate((dt) => {
      if (!tall.visible) return; const p = game.player.pos;
      if (p.z < -3 && Math.hypot(p.x - tall.x, p.z - tall.z) < 24) {
        if (!S.get('tall_noticed')) { S.set('tall_noticed', 1); game.audio.sfx('tall'); game.addJournal('characters/tall'); game.mimSaysSoon(2.5, 'No lo mires. No es que sea peligroso. Es que... no lo mires.'); }
        if ((S.visits.lobby || 1) >= 3) game.secrets.discover('s_tall3');
        if (Math.abs(p.x - tall.x) < 9) stare += dt; else stare = Math.max(0, stare - dt);
        if (stare > 7) { tall.setVisible(false); island.visible = false; S.set('tall_gone_' + (S.visits.lobby || 1), 1); game.audio.sfx('tall'); game.renderer.pulse(0.35, 0.8); S.inc('tall_vanished'); }
      }
    });
    zone.tall = tall;
  },
  async enter(game, from) {
    const S = game.state, z = game.world.zone;
    if (!S.get('met_mim') && from === 'from_awakening') {
      game.player.lock(true); await game.sleep(900);
      const mim = z.mim; mim.setVisible(true); mim.root.position.set(game.player.pos.x + 2.6, 0, game.player.pos.z - 0.4); game.audio.sfx('poof'); game.audio.sfx('whoosh');
      game.camera.shake(0.25); game.player.actor.play('shock', 0.9); await game.sleep(900);
      game.player.lock(false); await game.talk('mim');
    }
  },
};
