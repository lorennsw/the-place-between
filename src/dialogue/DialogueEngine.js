import { check } from '../narrative/conditions.js';
import { run } from '../narrative/effects.js';
import { SPEAKERS } from './speakers.js';
import mim from './data/mim.js';
import pip from './data/pip.js';
import gerald from './data/gerald.js';
import nullc from './data/null.js';
import door from './data/door.js';
import gbc from './data/gbc.js';
import { fox, snail, crowA, crowB, crowC, root } from './data/forest.js';
import { notary, notary_stamped, gerald2, merchant, twinA, twinB, orfeo } from './data/city.js';

const CONVS = { mim, pip, gerald, null: nullc, door, gbc, fox, snail, crowA, crowB, crowC, root, notary, notary_stamped, gerald2, merchant, twinA, twinB, orfeo };
// Motor de diálogo basado en datos: nodos {lines, fx, after, branch, choices, go}. Las líneas pueden llevar condición (if), emoción (m) y hablante (s).
export class DialogueEngine {
  constructor(game) { this.game = game; this.active = false; }
  ctx() { return { state: this.game.state, meta: this.game.meta, game: this.game }; }
  async start(id) {
    const conv = CONVS[id]; if (!conv) { console.error('[diálogo] conversación desconocida', id); return; }
    const g = this.game, ctx = this.ctx(); this.active = true; g.ui.dialogue.open();
    try {
      let cur = (conv.entry.find((e) => check(e.if, ctx)) || {}).go;
      let guard = 0;
      while (cur && guard++ < 200) {
        let node = conv.nodes[cur];
        if (!node) { console.error('[diálogo] nodo inexistente', id, cur); break; }
        const br = node.branch?.find((b) => check(b.if, ctx));
        if (br) { cur = br.go; continue; }
        await run(node.fx, ctx);
        for (const ln of node.lines || []) {
          const l = typeof ln === 'string' ? { t: ln } : ln; if (!check(l.if, ctx)) continue;
          const who = l.s || conv.who; await this.say(who, l.t, l.m); if (l.fx) await run(l.fx, ctx);
        }
        await run(node.after, ctx);
        const opts = (node.choices || []).filter((c) => check(c.if, ctx));
        if (opts.length) {
          const i = await g.ui.dialogue.choose(opts.map((o) => o.t));
          const ch = opts[i]; await run(ch.fx, ctx); cur = ch.go;
        } else cur = node.go;
      }
    } finally { g.ui.dialogue.close(); this.active = false; }
  }
  async say(who, text, mood = 'neutral') {
    const sp = SPEAKERS[who] || SPEAKERS.narr; const name = sp.name(this.game.state);
    await this.game.ui.dialogue.say({ who, name, text, mood, portrait: sp.portrait, portrait3d: sp.portrait3d, color: sp.color, voice: sp.voice });
  }
  has(id) { return !!CONVS[id]; }
}
