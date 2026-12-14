// Persistencia: IndexedDB con respaldo a localStorage si IndexedDB no está disponible.
// Tres almacenes separados: 'saves' (partidas), 'meta' (datos persistentes entre partidas), 'settings' (ajustes).
const DB_NAME = 'the-place-between', DB_VER = 1, STORES = ['saves', 'meta', 'settings'];
let dbp = null;
function open() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    if (typeof indexedDB === 'undefined') return rej(new Error('sin IndexedDB'));
    const r = indexedDB.open(DB_NAME, DB_VER);
    r.onupgradeneeded = () => { for (const s of STORES) if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error('bloqueado'));
  }).catch((e) => { console.warn('[save] IndexedDB no disponible, usando localStorage:', e.message); return null; });
  return dbp;
}
const ls = (s, k) => `tpb:${s}:${k}`;
export async function kvGet(store, key) {
  const db = await open();
  if (!db) { try { const v = localStorage.getItem(ls(store, key)); return v ? JSON.parse(v) : undefined; } catch { return undefined; } }
  return new Promise((res, rej) => { const q = db.transaction(store).objectStore(store).get(key); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
}
export async function kvPut(store, key, val) {
  const db = await open();
  if (!db) { localStorage.setItem(ls(store, key), JSON.stringify(val)); return; }
  return new Promise((res, rej) => { const t = db.transaction(store, 'readwrite'); t.objectStore(store).put(val, key); t.oncomplete = () => res(); t.onerror = () => rej(t.error); });
}
export async function kvDel(store, key) {
  const db = await open();
  if (!db) { localStorage.removeItem(ls(store, key)); return; }
  return new Promise((res, rej) => { const t = db.transaction(store, 'readwrite'); t.objectStore(store).delete(key); t.oncomplete = () => res(); t.onerror = () => rej(t.error); });
}
// FNV-1a 32 bits: detecta corrupción/edición accidental del guardado
export function checksum(str) { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16); }
