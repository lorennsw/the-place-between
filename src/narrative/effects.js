// Efectos de diálogo/eventos como cadenas: "set trust_mim 1", "give button", "mem mem_lamp", "journal characters/mim"...
// Añadir un comando nuevo = añadir una entrada en COMMANDS. No hay que tocar el motor de diálogo.
const val = (s) => (s === 'true' ? true : s === 'false' ? false : s !== '' && !isNaN(s) ? Number(s) : s);
const COMMANDS = {
  set: (c, [k, v]) => c.state.set(k, val(v ?? 'true')),
  unset: (c, [k]) => c.state.unset(k),
  inc: (c, [k, n]) => c.state.inc(k, n === undefined ? 1 : Number(n)),
  give: (c, [id]) => c.game.giveItem(id),
  take: (c, [id]) => c.game.takeItem(id),
  mem: (c, [id]) => c.game.giveMemory(id),
  journal: (c, [p]) => c.game.addJournal(p),
  secret: (c, [id]) => c.game.secrets.discover(id),
  sfx: (c, [n]) => c.game.audio.sfx(n),
  emit: (c, [n, ...a]) => c.game.events.emit(n, ...a),
  zone: (c, [z, sp]) => c.game.world.go(z, sp),
  toast: (c, a) => c.game.ui.toast(a.join(' ')),
  meta: (c, [k, v]) => { c.game.meta[k] = val(v); c.game.saveMeta(); },
  npcmem: (c, [npc, k, v]) => c.game.rememberNpc(npc, k, v === undefined ? c.state.get(k) : val(v)),
  warp: (c, [n, t]) => c.game.renderer.pulse(Number(n), Number(t || 1)),
  sellmem: async (c, [id]) => { if (c.state.removeMemory(id)) { c.state.inc('mem_sold'); c.state.set('sold_' + id, 1); c.game.audio.sfx('error'); c.game.renderer.pulse(0.5, 0.8); c.game.ui.toast('Has perdido un recuerdo: ' + (c.game.memTitle?.(id) || id), 3600); c.game.mimSaysSoon?.(2.0, c.state.get('mem_sold') === 1 ? 'Oye... ¿y esa sensación de que algo falta? ...No. Ya se me ha ido. Qué raro.' : 'Otra vez. Siento un hueco con tu forma. Y yo no tengo forma. Deberíamos dejar de hacer esto.'); } },
  chapter_done: (c, [n]) => c.game.completeChapter(Number(n)),
};
export async function run(fx, ctx) {
  if (!fx) return;
  for (const e of Array.isArray(fx) ? fx : [fx]) {
    const [cmd, ...args] = e.trim().split(/\s+/);
    const f = COMMANDS[cmd];
    if (!f) { console.error('[efectos] comando desconocido:', e); continue; }
    await f(ctx, args);
  }
}
