import { Emitter } from '../core/events.js';

// Datos de la PARTIDA ACTUAL. Todo es serializable. Variables narrativas flexibles: basta con set('nombre', valor).
export class GameState extends Emitter {
  constructor() { super(); this.reset(); }
  reset() {
    this.vars = {}; this.items = []; this.memories = []; this.journal = {};
    this.zone = 'awakening'; this.spawn = null; this.chapter = 1; this.playtime = 0;
    this.createdAt = Date.now(); this.visits = {}; this.pos = null;
  }
  get(k, d = 0) { return k in this.vars ? this.vars[k] : d; }
  set(k, v) { const o = this.vars[k]; this.vars[k] = v; if (o !== v) this.emit('var', k, v, o); }
  inc(k, n = 1) { this.set(k, this.get(k, 0) + n); return this.vars[k]; }
  unset(k) { delete this.vars[k]; }
  has(item) { return this.items.includes(item); }
  give(id) { if (!this.has(id)) { this.items.push(id); this.emit('item', id, true); return true; } return false; }
  take(id) { const i = this.items.indexOf(id); if (i >= 0) { this.items.splice(i, 1); this.emit('item', id, false); } }
  hasMemory(id) { return this.memories.includes(id); }
  removeMemory(id) { const i = this.memories.indexOf(id); if (i >= 0) { this.memories.splice(i, 1); this.emit('memory_lost', id); return true; } return false; }
  addMemory(id) { if (!this.hasMemory(id)) { this.memories.push(id); this.emit('memory', id); return true; } return false; }
  addJournal(path) { if (!this.journal[path]) { this.journal[path] = this.playtime || 1; this.emit('journal', path); return true; } return false; }
  serialize() {
    return { v: 1, vars: this.vars, items: this.items, memories: this.memories, journal: this.journal, zone: this.zone, spawn: this.spawn,
      chapter: this.chapter, playtime: this.playtime, createdAt: this.createdAt, visits: this.visits, pos: this.pos };
  }
  load(d) {
    this.reset();
    for (const k of ['vars', 'items', 'memories', 'journal', 'zone', 'spawn', 'chapter', 'playtime', 'createdAt', 'visits', 'pos']) if (d[k] !== undefined) this[k] = d[k];
  }
}
