import { kvGet, kvPut, kvDel, checksum } from './storage.js';
import { SLOTS, DEFAULT_SETTINGS } from '../core/config.js';

const FORMAT = 1;
const wrap = (obj, extra = {}) => { const payload = JSON.stringify(obj); return { f: FORMAT, t: Date.now(), payload, sum: checksum(payload), ...extra }; };
function unwrap(env) {
  if (!env || typeof env.payload !== 'string') return null;
  if (checksum(env.payload) !== env.sum) return null;
  try { return JSON.parse(env.payload); } catch { return null; }
}

export class SaveManager {
  // ---- partidas: ranuras 1..SLOTS y 'auto'
  async write(slot, state, summary) {
    const key = String(slot);
    const old = await kvGet('saves', key);
    if (old) await kvPut('saves', key + '.bak', old);          // copia anterior: protege frente a corrupción
    await kvPut('saves', key, wrap(state.serialize(), { summary }));
  }
  async read(slot) {
    const key = String(slot);
    const env = await kvGet('saves', key);
    if (!env) return { empty: true };
    const data = unwrap(env);
    if (data) return { data, summary: env.summary, t: env.t };
    const bak = await kvGet('saves', key + '.bak');
    const bd = unwrap(bak);
    if (bd) { console.warn('[save] ranura', slot, 'corrupta: recuperada desde copia'); return { data: bd, summary: bak.summary, t: bak.t, recovered: true }; }
    return { corrupt: true, t: env.t };
  }
  async delete(slot) { await kvDel('saves', String(slot)); await kvDel('saves', slot + '.bak'); }
  async list() {
    const out = [];
    for (const s of ['auto', ...Array.from({ length: SLOTS }, (_, i) => i + 1)]) {
      const r = await this.read(s);
      out.push({ slot: s, ...r });
    }
    return out;
  }
  async latest() {
    const l = (await this.list()).filter((s) => s.data).sort((a, b) => b.t - a.t);
    return l[0] || null;
  }
  // ---- datos persistentes entre partidas (nunca se borran al empezar partida nueva)
  async loadMeta() {
    const env = await kvGet('meta', 'main');
    const d = unwrap(env) || unwrap(await kvGet('meta', 'main.bak'));
    return Object.assign(defaultMeta(), d || {});
  }
  async saveMeta(meta) {
    const old = await kvGet('meta', 'main'); if (old) await kvPut('meta', 'main.bak', old);
    await kvPut('meta', 'main', wrap(meta));
  }
  // ---- ajustes del usuario
  async loadSettings() { const s = await kvGet('settings', 'main'); return Object.assign({}, DEFAULT_SETTINGS, s || {}); }
  async saveSettings(s) { await kvPut('settings', 'main', s); }
}

export function defaultMeta() {
  return {
    playCount: 0,          // partidas nuevas iniciadas (alguien "te recuerda" entre partidas)
    totalPlaytime: 0,
    chaptersCompleted: [], // ids de capítulos completados alguna vez
    endingsSeen: [],
    secrets: [],           // ids de secretos descubiertos
    npc: {},               // memoria de NPCs entre partidas: { mim: { lastTrust: n, ... } }
    firstPlayed: Date.now(),
    lastPlayed: Date.now(),
    namesTried: [],        // respuestas dadas a "¿cómo te llamas?" en partidas anteriores
  };
}
