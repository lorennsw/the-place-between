import * as THREE from 'three';
import { Emitter } from './events.js';
import { Input } from './input.js';
import { DEFAULT_SETTINGS } from './config.js';
import { SaveManager } from '../save/SaveManager.js';
import { GameState } from '../narrative/state.js';
import { check } from '../narrative/conditions.js';
import { PS1Renderer } from '../engine/Renderer.js';
import { CameraRig } from '../engine/CameraRig.js';
import { AudioManager } from '../audio/Audio.js';
import { Player } from '../characters/Player.js';
import { World } from '../world/World.js';
import { ZONES } from '../world/zones/index.js';
import { UI } from '../ui/UI.js';
import { TitleScreen, PauseScreen, fmtTime } from '../ui/screens.js';
import { DialogueEngine } from '../dialogue/DialogueEngine.js';
import { SecretSystem } from '../secrets/SecretSystem.js';
import { ITEMS } from '../inventory/items.js';
import { MEMORIES } from '../memory/memories.js';
import { JOURNAL } from '../narrative/journalData.js';
import { TitleScene } from '../scenes/TitleScene.js';
import { resolve as resolveCollision } from '../world/collision.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export class Game {
  constructor() {
    this.events = new Emitter(); this.state = new GameState(); this.saves = new SaveManager(); this.audio = new AudioManager(); this.input = new Input();
    this.mode = 'boot'; this.cutscene = false; this.time = 0; this.idleTime = 0; this.autosaveTimer = 0; this.saving = false;
  }
  async boot() {
    this.settings = await this.saves.loadSettings(); this.meta = await this.saves.loadMeta();
    this.renderer = new PS1Renderer(document.getElementById('stage')); this.renderer.apply(this.settings);
    this.cameraRig = this.camera = new CameraRig(); this.audio.setVolumes(this.settings);
    this.ui = new UI(this); this.player = new Player(this); await this.player.init(); this.world = new World(this);
    this.dialogueEngine = new DialogueEngine(this); this.secrets = new SecretSystem(this);
    this.state.on('var', (k, v) => this.events.emit('var:' + k, v));
    this.events.on('name_try', (kind) => { this.meta.namesTried.push(kind); this.saveMeta(); });
    this.events.on('sit_gerald', () => {});
    this.titleScene = new TitleScene(this); await this.titleScene.init();
    const unlock = () => { this.audio.init().then(() => { if (this.mode === 'title') this.audio.music('title'); }); };
    addEventListener('pointerdown', unlock); addEventListener('keydown', unlock);
    addEventListener('beforeunload', () => { this.meta.totalPlaytime += 0; });
    document.getElementById('boot').remove();
    await this.showTitle(); this.last = performance.now(); requestAnimationFrame((t) => this.frame(t));
  }
  // ---------- ajustes ----------
  applySettings() { this.renderer.apply(this.settings); this.audio.setVolumes(this.settings); }
  saveSettings() { return this.saves.saveSettings(this.settings); }
  saveMeta() { this.meta.lastPlayed = Date.now(); return this.saves.saveMeta(this.meta); }
  // ---------- flujo ----------
  async showTitle() {
    this.mode = 'title'; this.ui.clearBarks(); this.ui.setPrompt(null); this.ui.setFade(0);
    const saves = await this.saves.list(); this.ui.closeAll(); this.titleScene = new TitleScene(this); await this.titleScene.init();
    this.ui.open(new TitleScreen(this.ui, saves.some((s) => s.data))); this.audio.music('title');
  }
  async toTitle() { await this.ui.fade(1, 400); this.world.unload(); this.cutscene = false; this.player.lock(false); await this.showTitle(); this.ui.fade(0, 500); }
  async newGame(slot) {
    await this.ui.fade(1, 500); this.state.reset(); this.state.slot = slot; this.meta.playCount++; await this.saveMeta();
    this.mode = 'play'; this.cutscene = true; this.idleTime = 0; this.ui.closeAll(); await this.world.load('awakening', 'default');
    this.player.lock(true); await this.save(slot);
    try { await ZONES.awakening.intro(this); } finally { this.cutscene = false; this.player.lock(false); }
    this.autosave();
  }
  async loadGame(slot) {
    const r = await this.saves.read(slot);
    if (!r.data) { this.ui.toast(r.corrupt ? 'La partida está corrupta.' : 'Ranura vacía.'); return false; }
    await this.ui.fade(1, 400); this.state.load(r.data); this.state.slot = slot; this.mode = 'play'; this.cutscene = false; this.ui.closeAll();
    const st = this.state; const pos = st.pos ? [st.pos[0], st.pos[1], st.pos[2]] : null;
    this.world.unload(); await this.world.load(st.zone, st.spawn || 'default', { restore: pos });
    this.player.lock(false); await this.ui.fade(0, 500);
    if (r.recovered) this.ui.toast('Partida recuperada de la copia de seguridad.', 4500);
    return true;
  }
  async continueGame() { const l = await this.saves.latest(); if (l) { this.ui.closeAll(); await this.loadGame(l.slot); } }
  summary() { const z = this.world.zone; return { zoneName: z?.def.name || '', chapter: this.state.chapter, playtime: this.state.playtime, items: this.state.items.length }; }
  async save(slot) {
    if (this.saving) return; this.saving = true;
    try { const S = this.state; S.pos = [this.player.pos.x, this.player.pos.z, this.player.yaw]; await this.saves.write(slot, S, this.summary()); }
    catch (e) { console.error('[save]', e); this.ui.toast('No se pudo guardar.'); } finally { this.saving = false; }
  }
  async autosave(force = false) { if (this.mode !== 'play' || (this.cutscene && !force)) return; await this.save('auto'); this.meta.totalPlaytime += 0; this.autosaveTimer = 0; }
  // ---------- narración / diálogos ----------
  sleep(ms) { return sleep(ms); }
  fadeOut(ms) { return this.ui.fade(1, ms); } fadeIn(ms) { return this.ui.fade(0, ms); } setFade(v) { this.ui.setFade(v); }
  hint(t, ms) { this.ui.hint(t, ms); } toast(t, ms) { this.ui.toast(t, ms); }
  bark(obj, text, ms) { this.ui.bark(obj, text, ms); }
  mimSays(text) { const m = this.world.zone?.mim; if (m?.visible && this.state.get('met_mim')) this.bark(m.root, text, 4600); }
  mimSaysSoon(sec, text) { setTimeout(() => this.mimSays(text), sec * 1000); }
  async say(who, text, mood) { const d = this.ui.dialogue; d.open(); try { await this.dialogueEngine.say(who, text, mood); } finally { d.close(); } }
  async narrate(lines) { const d = this.ui.dialogue; d.open(); try { for (const l of lines) await this.dialogueEngine.say('narr', l); } finally { d.close(); } }
  async examine(lines, mimLine) {
    await this.narrate(lines); this.player.actor.play('examine', 0.01);
    if (mimLine?.startsWith('mim:')) setTimeout(() => this.mimSays(mimLine.slice(4)), 500);
  }
  async talk(id) {
    const own = !this.cutscene; this.cutscene = true; const z = this.world.zone;
    try {
      const npc = z.npcs.find((n) => n.convId === id); if (npc) { const p = this.player; p.yaw = Math.atan2(npc.root.position.x - p.pos.x, npc.root.position.z - p.pos.z); p.sync(); this.player.actor.lookAt(0); }
      await this.dialogueEngine.start(id);
    } finally { if (own) this.cutscene = false; }
  }
  // ---------- inventario, memoria, diario ----------
  giveItem(id) { if (!ITEMS[id]) { console.error('[objeto] desconocido', id); return; } if (this.state.give(id)) { this.audio.sfx('pickup'); this.toast('Recibes: ' + ITEMS[id].name); } }
  memTitle(id) { return MEMORIES[id]?.title; }
  takeItem(id) { this.state.take(id); }
  async giveMemory(id) {
    const m = MEMORIES[id]; if (!m) { console.error('[memoria] desconocida', id); return; }
    if (!this.state.addMemory(id)) return;
    this.audio.sfx('memory'); this.renderer.pulse(0.4, 0.8); await sleep(700); await this.ui.memoryScene(m); this.toast('✦ Recuerdo anotado en el DIARIO', 3200);
  }
  addJournal(path) { if (this.state.addJournal(path)) { const [c, i] = path.split('/'); if (JOURNAL[c]?.[i]) { this.toast('DIARIO: ' + JOURNAL[c][i].title, 2400); } } }
  rememberNpc(npc, k, v) { (this.meta.npc[npc] ||= {})[k] = v; this.saveMeta(); }
  async onEnterZone(id, spawn, prev) {
    const def = ZONES[id]; if (def.enter) { this.cutscene = true; try { await def.enter(this, spawn, prev); } finally { this.cutscene = false; } }
    this.addJournal('places/' + id);
  }
  onStand(seatId) { this.world.zone?.def.onStand?.call?.(null, this, seatId) ?? this.world.zone?.onStand?.(this, seatId); }
  async completeChapter(n) {
    this.cutscene = true; const S = this.state, m = this.meta;
    if (!m.chaptersCompleted.includes(n)) m.chaptersCompleted.push(n); m.totalPlaytime += 0; await this.saveMeta();
    const TITLES = { 1: 'THE FORGOTTEN LOBBY', 2: 'THE UPSIDE FOREST', 3: 'THE CITY THAT FORGOT' }, NEXT = { 1: ['glade', 'default', 'THE UPSIDE FOREST', '«Aquí los árboles crecen hacia abajo. Mira dónde pisas.»'], 2: ['plaza', 'default', 'THE CITY THAT FORGOT', '«Aquí nadie recuerda su nombre. Procura no regalar el tuyo.»'] };
    await this.ui.fade(1, 1400); this.audio.silence(1);
    await this.ui.card(`CAPÍTULO ${n} COMPLETADO`, TITLES[n] || '', `Tiempo: ${fmtTime(S.playtime)}  ·  Recuerdos: ${S.memories.length}  ·  Objetos: ${S.items.length}  ·  Secretos: ${m.secrets.length}`);
    S.set('ch' + n + '_done', 1);
    if (NEXT[n]) {   // el capítulo siguiente existe: pasamos a él
      const [zone, spawn, title, quote] = NEXT[n]; await this.ui.card(`CAPÍTULO ${n + 1}`, title, quote);
      this.world.transitioning = true; try { await this.world.load(zone, spawn); this.player.lock(true); await this.onEnterZone(zone, spawn, null); } finally { this.world.transitioning = false; }
      await this.ui.fade(0, 900); this.cutscene = false; this.player.lock(false); await this.autosave(true); return;
    }
    await this.ui.card(`FIN DEL CAPÍTULO ${n}`, 'GRACIAS POR JUGAR', `Has llegado al final de la parte jugable de esta versión. El Capítulo ${n + 1} todavía no existe: tras este punto hay un hueco con forma de ciudad que aún se está recordando.\n\nPuedes seguir explorando lo que quede por descubrir: secretos, recuerdos y rincones de los capítulos ya jugados.`);
    if (n >= 6) { await this.ui.endCredits(); }   // créditos finales tras el último capítulo
    this.audio.music(this.world.zone.def.music); await this.ui.fade(0, 900); this.cutscene = false; await this.autosave(true);
  }
  // ---------- bucle ----------
  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now; this.time += dt;
    try {
      if (this.diorama) { this.diorama.update(dt, this.time); this.renderer.render(this.diorama.scene, this.diorama.camera, dt, this.time); }
      else if (this.mode === 'title') { this.titleScene.update(dt, this.time); this.renderer.render(this.titleScene.scene, this.titleScene.camera, dt, this.time); }
      else if (this.mode === 'play') {
        this.updatePlay(dt); this.renderer.render(this.world.scene, this.cameraRig.cam, dt, this.time);
        this.ui.dialogue.port3d.render(dt, this.time);
        const cv = this.renderer.canvas; this.ui.updateBarks(this.cameraRig.cam, cv.clientWidth, cv.clientHeight);
      }
    } catch (e) { console.error('[frame]', e); }
    this.input.endFrame(); requestAnimationFrame((t) => this.frame(t));
  }
  updatePlay(dt) {
    const zone = this.world.zone; if (!zone) return;
    if (this.ui.modal) { this.ui.setPrompt(null); return; }
    const inp = this.input, S = this.state, p = this.player;
    S.playtime += dt; this.meta.totalPlaytime += dt; this.autosaveTimer += dt;
    this.idleTime = (p.speed < 0.1 && !inp.held('KeyW', 'KeyA', 'KeyS', 'KeyD') && !this.ui.dialogue.depth) ? this.idleTime + dt : 0;
    if (!inp.modal && !this.cutscene && !this.world.transitioning && inp.hit('Escape')) { this.audio.sfx('confirm'); this.ui.open(new PauseScreen(this.ui)); return; }
    if (!inp.modal && !this.cutscene) { if (inp.held('ArrowLeft')) this.cameraRig.rotate(-1, this.settings.camSens, dt); if (inp.held('ArrowRight')) this.cameraRig.rotate(1, this.settings.camSens, dt); }
    p.update(dt, inp, this.cameraRig, zone, this.settings);
    this.cameraRig.update(dt, p.pos, p.vel, this.settings.camSens);
    zone.update(dt, this.time);
    for (const m of zone.markers) { m.rotation.y += dt * 2; m.position.y += Math.sin(this.time * 3) * dt * 0.1; }
    // interacción
    const ctx = { state: S, meta: this.meta, game: this }; let best = null, bd = 1e9;
    if (!this.cutscene && !inp.modal && !this.world.transitioning) {
      for (const i of zone.interactables) {
        if (i.if !== undefined && !check(i.if, ctx)) continue; const t = i.target || i; const d = Math.hypot(t.x - p.pos.x, t.z - p.pos.z);
        if (d < i.r && d < bd) { best = i; bd = d; }
      }
      if (p.seat) this.ui.setPrompt('Levantarse'); else this.ui.setPrompt(best ? (typeof best.prompt === 'function' ? best.prompt() : best.prompt) : null);
      if (best && !p.seat && inp.hit('KeyE')) this.runInteract(best);
      for (const t of zone.triggers) {
        const inside = p.pos.x > t.x0 && p.pos.x < t.x1 && p.pos.z > t.z0 && p.pos.z < t.z1 && (t.if === undefined || check(t.if, ctx));
        if (inside && !t.inside && !p.seat) { t.inside = true; this.runTrigger(t); } else if (!inside) t.inside = false;
      }
    } else this.ui.setPrompt(null);
    if (this.autosaveTimer > 180 && !this.cutscene) this.autosave();
  }
  async runInteract(i) {
    if (this.cutscene) return; this.cutscene = true; this.ui.setPrompt(null);
    try { await i.act(this, i); } catch (e) { console.error('[interacción]', i.id, e); } finally { this.cutscene = false; }
  }
  async runTrigger(t) {
    if (this.cutscene) return; this.cutscene = true;
    try { await t.fn(this, t); } catch (e) { console.error('[trigger]', t.id, e); } finally { this.cutscene = false; }
  }
}
