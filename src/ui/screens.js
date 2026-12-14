import { Menu } from './Menu.js';
import { drawIcon } from './icons.js';
import { ITEMS, KIND_ORDER } from '../inventory/items.js';
import { MEMORIES } from '../memory/memories.js';
import { JOURNAL, JOURNAL_ORDER } from '../narrative/journalData.js';
import { SECRETS } from '../secrets/secrets.js';
import { RESOLUTIONS, QUALITIES, QUALITY_NAMES, SLOTS, VERSION } from '../core/config.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
export const fmtTime = (s) => { s = Math.floor(s || 0); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, '0')).join(':'); };
const fmtDate = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

export class Screen {
  constructor(ui, { dim = true, cls = '' } = {}) { this.ui = ui; this.game = ui.game; this.el = el('div', 'screen' + (dim ? ' dim' : '') + ' ' + cls); this.panel = null; }
  box(title, w) { this.panel = el('div', 'panel box'); if (w) this.panel.style.minWidth = w; if (title) this.panel.appendChild(el('h1', '', title)); this.el.appendChild(this.panel); return this.panel; }
  close() { this.ui.close(this); }
  key(e) { return false; }
}
class MenuScreen extends Screen {
  setMenu(items, onBack) { this.menu = new Menu(items, { onBack, audio: this.game.audio }); this.panel.appendChild(this.menu.el); }
  key(e) { return this.menu ? this.menu.key(e) : true; }
}

// ---------- TÍTULO ----------
export class TitleScreen extends MenuScreen {
  constructor(ui, hasSaves) {
    super(ui, { dim: false, cls: 'title' }); this.el.id = 'title';
    const g = this.game, m = g.meta;
    const logo = el('div', 'logo'); logo.append(el('div', 'a', 'THE PLACE'), el('div', 'b', 'BETWEEN'), el('div', 'c', this.tagline())); this.el.appendChild(logo);
    this.box(null, '300px');
    const items = [
      { label: 'NEW GAME', action: () => ui.open(new SlotScreen(ui, 'new')) },
      { label: 'CONTINUE', disabled: !hasSaves, action: () => g.continueGame() },
      { label: 'LOAD GAME', disabled: !hasSaves, action: () => ui.open(new SlotScreen(ui, 'load')) },
      { label: 'OPTIONS', action: () => ui.open(new OptionsScreen(ui)) },
      { label: 'CREDITS', action: () => ui.open(new CreditsScreen(ui)) },
    ];
    if (m.chaptersCompleted.length) items.push({ label: '▮ LA PUERTA', action: () => ui.open(new ArchiveScreen(ui)) });   // aparece tras completar un capítulo
    this.setMenu(items);
    this.el.appendChild(el('div', 'foot', `v${VERSION} · prototipo vertical · Cap. 1`));
  }
  tagline() {
    const m = this.game.meta;
    if (m.endingsSeen.length) return 'ALGUIEN TE HA RECORDADO.';
    if (m.chaptersCompleted.length) return 'LA PUERTA SIGUE ABIERTA.';
    if (m.playCount > 0) return 'OTRA VEZ POR AQUÍ...';
    return 'UN JUEGO QUE ALGUIEN OLVIDÓ EN UNA CAJA';
  }
}

// ---------- RANURAS ----------
export class SlotScreen extends MenuScreen {
  constructor(ui, mode) {
    super(ui); this.mode = mode; this.box({ new: 'NUEVA PARTIDA · ELIGE RANURA', load: 'CARGAR PARTIDA', save: 'GUARDAR PARTIDA' }[mode], '540px');
    this.status = el('div', 'help', 'Cargando ranuras...'); this.panel.appendChild(this.status);
  }
  async onOpen() {
    const list = await this.game.saves.list(); const items = [];
    for (const s of list) {
      if (s.slot === 'auto' && this.mode !== 'load') continue;
      const name = s.slot === 'auto' ? 'AUTO' : 'RANURA ' + s.slot;
      let label;
      if (s.empty) label = `${name}\n  — VACÍA —`; else if (s.corrupt) label = `${name}\n  ⚠ DATOS CORRUPTOS`;
      else { const m = s.summary || {}; label = `${name}${s.recovered ? '  (recuperada)' : ''}\n  ${m.zoneName || '?'} · CAP.${m.chapter || 1} · ${fmtTime(m.playtime)} · ${fmtDate(s.t)}`; }
      items.push({ label, disabled: this.mode === 'load' ? (s.empty || s.corrupt) : false, action: () => this.pick(s) });
    }
    items.push({ label: 'VOLVER', action: () => this.close() });
    this.menu?.el.remove(); this.setMenu(items, () => this.close()); this.panel.insertBefore(this.menu.el, this.status);
    this.status.textContent = this.mode === 'new' ? 'Empezar una partida nueva NO borra lo que el Lugar recuerda de ti.' : this.mode === 'save' ? 'El juego también guarda solo al cambiar de zona.' : '';
  }
  async pick(s) {
    const g = this.game;
    if (this.mode === 'new') {
      if (!s.empty) { this.ui.open(new ConfirmScreen(this.ui, '¿SOBRESCRIBIR ESTA RANURA?', [{ label: 'SÍ, EMPEZAR DE CERO', action: () => { this.ui.closeAll(); g.newGame(s.slot); } }, { label: 'NO' }])); return; }
      this.ui.closeAll(); g.newGame(s.slot);
    } else if (this.mode === 'load') { this.ui.closeAll(); g.loadGame(s.slot); }
    else if (this.mode === 'save') {
      const doSave = async () => { await g.save(s.slot); g.ui.toast('Partida guardada'); this.close(); };
      if (!s.empty) this.ui.open(new ConfirmScreen(this.ui, '¿SOBRESCRIBIR?', [{ label: 'SÍ', action: doSave }, { label: 'NO' }])); else doSave();
    }
  }
}
export class ConfirmScreen extends MenuScreen {
  constructor(ui, title, opts) { super(ui); this.box(title, '380px'); this.setMenu(opts.map((o) => ({ label: o.label, action: () => { this.close(); o.action?.(); } })), () => this.close()); }
}

// ---------- OPCIONES ----------
export class OptionsScreen extends MenuScreen {
  constructor(ui) {
    super(ui); this.box('OPCIONES', '600px'); const g = this.game, s = g.settings;
    const pct = (k) => ({ label: { volMaster: 'VOLUMEN GENERAL', volMusic: 'MÚSICA', volSfx: 'EFECTOS' }[k], value: () => `◀ ${Math.round(s[k] * 100)}% ▶`, adjust: (d) => { s[k] = Math.max(0, Math.min(1, Math.round((s[k] + d * 0.1) * 10) / 10)); g.applySettings(); g.audio.sfx('select'); } });
    const cyc = (label, k, arr, fmt) => ({ label, value: () => `◀ ${fmt(s[k])} ▶`, adjust: (d) => { const i = arr.indexOf(s[k]); s[k] = arr[(i + d + arr.length) % arr.length]; g.applySettings(); } });
    const num = (label, k, lo, hi, st) => ({ label, value: () => `◀ ${s[k].toFixed(1)}x ▶`, adjust: (d) => { s[k] = Math.max(lo, Math.min(hi, Math.round((s[k] + d * st) * 10) / 10)); g.applySettings(); } });
    this.setMenu([
      pct('volMaster'), pct('volMusic'), pct('volSfx'),
      cyc('RESOLUCIÓN INTERNA', 'resolution', RESOLUTIONS, (v) => v + 'p'),
      cyc('ESCALADO RETRO', 'scaling', ['fill', '43'], (v) => (v === 'fill' ? 'RELLENAR' : '4:3 + BARRAS')),
      cyc('CALIDAD GRÁFICA', 'quality', QUALITIES, (v) => QUALITY_NAMES[v]),
      num('SENSIBILIDAD MOVIMIENTO', 'moveSens', 0.6, 1.4, 0.1), num('SENSIBILIDAD CÁMARA', 'camSens', 0.5, 2, 0.1), num('VELOCIDAD DE TEXTO', 'textSpeed', 0.5, 3, 0.5),
      { label: 'CONTROLES', action: () => ui.open(new ControlsScreen(ui)) },
      { label: 'IDIOMA', value: () => 'ESPAÑOL', adjust: () => g.ui.toast('Sólo español por ahora') },
      { label: 'VOLVER', action: () => this.close() },
    ], () => this.close());
    this.panel.appendChild(el('div', 'help', 'A/D o ◀ ▶ para cambiar · los cambios se aplican al instante.'));
  }
  onClose() { this.game.saveSettings(); }
}
export class ControlsScreen extends Screen {
  constructor(ui) {
    super(ui); this.box('CONTROLES', '560px');
    for (const [k, v] of [['W A S D', 'Moverse (relativo a la cámara)'], ['MAYÚS', 'Correr'], ['E', 'Interactuar · Examinar · Avanzar texto'], ['← →', 'Girar la cámara'], ['ESC', 'Pausa: inventario, diario, guardado'], ['↑ ↓ / W S', 'Moverte por menús y respuestas'], ['RATÓN', 'Elegir opciones y menús'], ['1 – 9', 'Elegir respuesta rápido en los diálogos']]) {
      const r = el('div', 'menu'); r.style.display = 'flex'; r.style.justifyContent = 'space-between'; r.style.gap = '30px'; r.style.fontSize = '26px'; r.append(el('span', '', k), el('span', '', v)); r.firstChild.style.color = 'var(--acc)'; this.panel.appendChild(r);
    }
    this.panel.appendChild(el('div', 'help', 'ESC · VOLVER'));
  }
  key(e) { if (['Escape', 'Enter', 'KeyE', 'Space'].includes(e.code)) { this.game.audio.sfx('back'); this.close(); } return true; }
}
export class CreditsScreen extends Screen {
  constructor(ui) {
    super(ui); this.box('CRÉDITOS', '640px');
    const lines = ['THE PLACE BETWEEN — prototipo vertical v' + VERSION, '', 'Historia, diseño, código, arte y sonido: originales de este proyecto.', '', 'Protagonista: «PSX Low Poly Skeleton» por Puck (CC0) — puszke.itch.io', 'Fuente: VT323 por Peter Hull (SIL OFL 1.1)', 'Motor 3D: Three.js (MIT) · Empaquetado: Vite (MIT)', '', 'Audio: música y efectos PROVISIONALES generados', 'en tiempo real por síntesis WebAudio (originales).', 'No hay archivos de audio grabados todavía.'];
    for (const l of lines) this.panel.appendChild(el('div', '', l || ' ')).style.fontSize = '24px'; this.panel.appendChild(el('div', 'help', 'ESC · VOLVER'));
  }
  key(e) { if (['Escape', 'Enter', 'KeyE', 'Space'].includes(e.code)) { this.game.audio.sfx('back'); this.close(); } return true; }
}
// El ARCHIVO: la puerta del menú principal. Muestra lo que el Lugar recuerda de ti entre partidas.
export class ArchiveScreen extends Screen {
  constructor(ui) {
    super(ui); const m = this.game.meta; this.box('LA PUERTA · EL ARCHIVO', '700px');
    this.panel.appendChild(el('div', '', `El Lugar Intermedio recuerda que has venido ${m.playCount} ${m.playCount === 1 ? 'vez' : 'veces'}.`));
    this.panel.appendChild(el('div', '', `Tiempo total entre sus paredes: ${fmtTime(m.totalPlaytime)}.`));
    this.panel.appendChild(el('div', '', `Capítulos completados: ${m.chaptersCompleted.length}/6 · Finales vistos: ${m.endingsSeen.length}`));
    this.panel.appendChild(el('div', 'help', ' '));
    const ids = Object.keys(SECRETS), found = ids.filter((i) => m.secrets.includes(i));
    this.panel.appendChild(el('div', '', `✦ Secretos encontrados: ${found.length}`)).style.color = 'var(--acc)';
    for (const id of ids) {
      const s = SECRETS[id], got = m.secrets.includes(id); const d = el('div', '', got ? `  ✦ ${s.title} — ${s.hint}` : `  · ??? [${{ easy: 'fácil', hidden: 'oculto', hard: 'muy difícil', story: 'historia', meta: 'varias partidas' }[s.level]}]`);
      d.style.fontSize = '22px'; if (!got) d.style.color = '#5c5878'; this.panel.appendChild(d);
    }
    this.panel.appendChild(el('div', 'help', 'ESC · VOLVER'));
  }
  key(e) { if (['Escape', 'Enter', 'KeyE', 'Space'].includes(e.code)) { this.game.audio.sfx('back'); this.close(); } return true; }
}

// ---------- PAUSA ----------
export class PauseScreen extends MenuScreen {
  constructor(ui) {
    super(ui); const g = this.game; this.box('PAUSA', '320px');
    this.setMenu([
      { label: 'RESUME', action: () => this.close() },
      { label: 'INVENTORY', action: () => ui.open(new InventoryScreen(ui)) },
      { label: 'JOURNAL', action: () => ui.open(new JournalScreen(ui)) },
      { label: 'SETTINGS', action: () => ui.open(new OptionsScreen(ui)) },
      { label: 'SAVE', action: () => ui.open(new SlotScreen(ui, 'save')) },
      { label: 'MAIN MENU', action: () => ui.open(new ConfirmScreen(ui, '¿VOLVER AL MENÚ PRINCIPAL?', [{ label: 'GUARDAR Y SALIR', action: async () => { await g.autosave(true); this.ui.closeAll(); g.toTitle(); } }, { label: 'SALIR SIN GUARDAR', action: () => { this.ui.closeAll(); g.toTitle(); } }, { label: 'CANCELAR' }])) },
    ], () => this.close());
    this.panel.appendChild(el('div', 'help', `${g.world.zone?.def.name || ''} · ${fmtTime(g.state.playtime)}`));
  }
}

// ---------- INVENTARIO ----------
export class InventoryScreen extends Screen {
  constructor(ui) {
    super(ui); this.box('INVENTARIO', '720px'); this.sel = 0; const S = this.game.state;
    this.items = [...S.items].sort((a, b) => KIND_ORDER.indexOf(ITEMS[a].kind) - KIND_ORDER.indexOf(ITEMS[b].kind));
    const wrap = el('div', 'split'); this.grid = el('div', 'grid'); this.desc = el('div', 'desc box'); this.desc.style.padding = '10px 14px'; wrap.append(this.grid, this.desc); this.panel.appendChild(wrap);
    this.panel.appendChild(el('div', 'help', 'W A S D / ← ↑ → ↓ · MOVER      ESC · VOLVER')); this.render();
  }
  render() {
    this.grid.innerHTML = ''; const N = 12;
    for (let i = 0; i < N; i++) {
      const s = el('div', 'slot' + (i === this.sel ? ' sel' : '')); const id = this.items[i];
      if (id) { const c = document.createElement('canvas'); drawIcon(c, ITEMS[id].icon); s.appendChild(c); }
      s.onmouseenter = () => { if (this.sel !== i) { this.sel = i; this.render(); } }; this.grid.appendChild(s);
    }
    const id = this.items[this.sel]; this.desc.innerHTML = '';
    if (id) { const it = ITEMS[id]; this.desc.append(el('h2', '', it.name), el('div', 'kind', it.kind), el('p', '', it.desc)); }
    else this.desc.append(el('p', '', this.items.length ? '(vacío)' : 'No llevas nada contigo. Por ahora.'));
  }
  key(e) {
    const k = e.code, N = 12;
    if (k === 'Escape' || k === 'KeyI') { this.game.audio.sfx('back'); this.close(); return true; }
    const d = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -4, KeyW: -4, ArrowDown: 4, KeyS: 4 }[k];
    if (d) { const n = this.sel + d; if (n >= 0 && n < N) { this.sel = n; this.game.audio.sfx('select'); this.render(); } return true; }
    return true;
  }
}

// ---------- DIARIO ----------
const TABS = [['characters', 'PERSONAJES'], ['places', 'LUGARES'], ['memories', 'RECUERDOS'], ['notes', 'NOTAS']];
export class JournalScreen extends Screen {
  constructor(ui) { super(ui); this.box('DIARIO', '800px'); this.tab = 0; this.sel = 0; this.tabs = el('div', 'tabs'); const w = el('div', 'split'); this.list = el('div', 'list'); this.desc = el('div', 'desc box'); this.desc.style.width = '420px'; this.desc.style.padding = '10px 14px'; w.append(this.list, this.desc); this.panel.append(this.tabs, w, el('div', 'help', '← → · PESTAÑA    ↑ ↓ · ENTRADA    E · REVIVIR RECUERDO    ESC · VOLVER')); this.render(); }
  entries() {
    const S = this.game.state, key = TABS[this.tab][0];
    if (key === 'memories') return S.memories.map((id) => ({ id, title: MEMORIES[id].title, mem: MEMORIES[id] }));
    return JOURNAL_ORDER[key].filter((id) => S.journal[`${key}/${id}`]).map((id) => ({ id, title: JOURNAL[key][id].title, text: JOURNAL[key][id].text(S, this.game.meta) }));
  }
  render() {
    this.tabs.innerHTML = ''; TABS.forEach(([, n], i) => { const t = el('div', 'tab' + (i === this.tab ? ' sel' : ''), n); t.onclick = () => { this.tab = i; this.sel = 0; this.render(); }; this.tabs.appendChild(t); });
    const es = this.entries(); this.sel = Math.min(this.sel, Math.max(0, es.length - 1)); this.list.innerHTML = '';
    es.forEach((e, i) => { const d = el('div', 'item' + (i === this.sel ? ' sel' : ''), e.title); d.onclick = () => { this.sel = i; this.render(); }; this.list.appendChild(d); });
    if (!es.length) this.list.appendChild(el('div', 'help', 'Nada que anotar todavía.'));
    this.desc.innerHTML = ''; const cur = es[this.sel];
    if (cur) {
      this.desc.appendChild(el('h2', '', cur.title));
      if (cur.mem) {
        this.desc.appendChild(el('p', '', cur.mem.note));
        const S = this.game.state; for (const c of cur.mem.contradicts || []) if (S.hasMemory(c)) this.desc.appendChild(el('p', 'contra', `⚡ No encaja con: «${MEMORIES[c].title}».`));
        this.desc.appendChild(el('div', 'help', '[E] Revivir este recuerdo'));
      } else this.desc.appendChild(el('p', '', cur.text));
    }
    this.cur = cur;
  }
  key(e) {
    const k = e.code;
    if (k === 'Escape' || k === 'KeyJ') { this.game.audio.sfx('back'); this.close(); }
    else if (k === 'ArrowLeft' || k === 'KeyA') { this.tab = (this.tab + TABS.length - 1) % TABS.length; this.sel = 0; this.game.audio.sfx('select'); this.render(); }
    else if (k === 'ArrowRight' || k === 'KeyD') { this.tab = (this.tab + 1) % TABS.length; this.sel = 0; this.game.audio.sfx('select'); this.render(); }
    else if (k === 'ArrowUp' || k === 'KeyW') { this.sel = Math.max(0, this.sel - 1); this.game.audio.sfx('select'); this.render(); }
    else if (k === 'ArrowDown' || k === 'KeyS') { this.sel++; this.game.audio.sfx('select'); this.render(); }
    else if ((k === 'KeyE' || k === 'Enter') && this.cur?.mem) { this.game.audio.sfx('memory'); this.ui.memoryScene(this.cur.mem); }
    return true;
  }
}
