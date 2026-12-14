import { drawPortrait } from './portraits.js';
import { paintMemory } from '../memory/MemoryScene.js';

const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export class DialogueUI {
  constructor(ui) {
    this.ui = ui; this.box = $('dlg'); this.name = $('dlg-name'); this.text = $('dlg-text'); this.choices = $('dlg-choices'); this.more = $('dlg-more'); this.port = $('portrait');
    this.depth = 0; this.handler = null; this.mode = 'none'; this.skip = false; this.resolve = null;
    this.box.addEventListener('click', () => { if (this.mode === 'typing' || this.mode === 'wait') this.advance(); });
  }
  open() { if (this.depth++ === 0) { this.box.classList.remove('hidden'); this.handler = this.ui.game.input.push((e) => this.key(e), false); } }
  close() { if (--this.depth <= 0) { this.depth = 0; this.box.classList.add('hidden'); if (this.handler) this.ui.game.input.pop(this.handler); this.handler = null; this.mode = 'none'; } }
  key(e) {
    const ok = ['KeyE', 'Enter', 'Space'].includes(e.code);
    if (this.mode === 'typing' && ok) this.skip = true;
    else if (this.mode === 'wait' && ok) this.advance();
    else if (this.mode === 'choose') {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') this.moveSel(-1); else if (e.code === 'ArrowDown' || e.code === 'KeyS') this.moveSel(1); else if (ok) this.pick(this.sel);
      else if (/^Digit[1-9]$/.test(e.code)) { const n = +e.code.slice(5) - 1; if (n < this.opts.length) this.pick(n); }
    }
  }
  advance() { if (this.mode === 'typing') { this.skip = true; return; } if (this.mode === 'wait') { this.mode = 'none'; this.more.style.display = 'none'; this.ui.game.audio.sfx('select'); this.resolve?.(); } }
  async say({ name, text, mood, portrait, color, voice }) {
    this.choices.innerHTML = ''; this.more.style.display = 'none';
    this.box.classList.toggle('narr', !name); this.box.classList.toggle('noport', !portrait);
    this.name.textContent = name || ''; this.name.style.color = color || '#fff'; this.text.style.color = '';
    if (portrait) drawPortrait(this.port, portrait, mood);
    this.text.textContent = ''; this.mode = 'typing'; this.skip = false;
    const speed = 42 * (this.ui.game.settings.textSpeed || 1); let i = 0, acc = 0, last = performance.now();
    await new Promise((res) => {
      const tick = () => {
        const now = performance.now(); acc += ((now - last) / 1000) * speed; last = now;
        const n = this.skip ? text.length : Math.min(text.length, Math.floor(acc));
        if (n > i) { if (voice && (n % 2 === 0) && /\S/.test(text[n - 1])) this.ui.game.audio.blip(voice); i = n; this.text.textContent = text.slice(0, i); }
        if (i >= text.length) res(); else requestAnimationFrame(tick);
      }; tick();
    });
    this.mode = 'wait'; this.more.style.display = 'block';
    await new Promise((r) => { this.resolve = r; });
  }
  choose(options) {
    this.opts = options; this.sel = 0; this.mode = 'choose'; this.more.style.display = 'none'; this.render();
    return new Promise((r) => { this.resolve = r; });
  }
  render() {
    this.choices.innerHTML = '';
    this.opts.forEach((o, i) => { const d = document.createElement('div'); d.className = 'choice' + (i === this.sel ? ' sel' : ''); d.textContent = o; d.onmouseenter = () => { if (this.sel !== i) { this.sel = i; this.ui.game.audio.sfx('select'); this.render(); } }; d.onclick = (e) => { e.stopPropagation(); this.pick(i); }; this.choices.appendChild(d); });
  }
  moveSel(d) { this.sel = (this.sel + d + this.opts.length) % this.opts.length; this.ui.game.audio.sfx('select'); this.render(); }
  pick(i) { if (this.mode !== 'choose') return; this.mode = 'none'; this.ui.game.audio.sfx('confirm'); this.choices.innerHTML = ''; const o = this.opts[i]; this.text.textContent = '» ' + o; this.resolve?.(i); }
}

// UI general: toasts, pistas, barks, tarjetas, fundido, pila de pantallas.
export class UI {
  constructor(game) {
    this.game = game; this.dialogue = new DialogueUI(this); this.screens = []; this.barks = [];
    this.fadeEl = $('fade'); this.prompt = $('prompt'); this.hintEl = $('hint'); this.cardEl = $('card'); this.zc = $('zonecard');
  }
  get modal() { return this.screens.length > 0; }
  // ---- pantallas apiladas
  open(screen) {
    const root = $('screens'); root.appendChild(screen.el); screen.handler = this.game.input.push((e) => { if (!screen.key(e)) { /* absorbe */ } }, true); this.screens.push(screen); screen.onOpen?.();
  }
  close(screen) {
    const i = this.screens.indexOf(screen); if (i < 0) return; this.screens.splice(i, 1); screen.el.remove(); this.game.input.pop(screen.handler); screen.onClose?.();
  }
  closeAll() { [...this.screens].reverse().forEach((s) => this.close(s)); }
  // ---- fundido
  fade(to, ms) { this.fadeEl.style.transition = `opacity ${ms}ms linear`; this.fadeEl.style.opacity = String(to); return sleep(ms + 20); }
  setFade(v) { this.fadeEl.style.transition = 'none'; this.fadeEl.style.opacity = String(v); }
  // ---- avisos
  toast(text, ms = 2600) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = text; $('toasts').appendChild(t);
    setTimeout(() => t.classList.add('out'), ms); setTimeout(() => t.remove(), ms + 600);
  }
  hint(text, ms = 5000) { this.hintEl.textContent = text; this.hintEl.classList.add('show'); clearTimeout(this._h); this._h = setTimeout(() => this.hintEl.classList.remove('show'), ms); }
  zoneCard(name) { this.zc.textContent = name; this.zc.classList.add('show'); clearTimeout(this._z); this._z = setTimeout(() => this.zc.classList.remove('show'), 3200); }
  setPrompt(text) { if (text) { this.prompt.innerHTML = `<b>[E]</b> ${text}`; this.prompt.style.display = 'block'; } else this.prompt.style.display = 'none'; }
  bark(obj, text, ms = 3200) {
    const el = document.createElement('div'); el.className = 'bark'; el.textContent = text; $('barks').appendChild(el);
    const b = { el, obj, until: performance.now() + ms }; this.barks.push(b);
  }
  updateBarks(camera, w, h) {
    const now = performance.now();
    for (const b of [...this.barks]) {
      if (now > b.until) { b.el.remove(); this.barks.splice(this.barks.indexOf(b), 1); continue; }
      const v = b.obj.position.clone ? b.obj.position.clone() : b.obj.clone(); v.y += b.obj.userData?.barkY ?? 1.9; v.project(camera);
      b.el.style.left = ((v.x * 0.5 + 0.5) * w) + 'px'; b.el.style.top = ((-v.y * 0.5 + 0.5) * h) + 'px'; b.el.style.display = v.z < 1 ? 'block' : 'none';
    }
  }
  clearBarks() { for (const b of this.barks) b.el.remove(); this.barks = []; }
  // ---- tarjeta a pantalla completa
  async card(t1, t2, t3, { hint = 'E / ENTER · CONTINUAR' } = {}) {
    this.cardEl.innerHTML = `<div class="t1"></div><div class="t2"></div><div class="t3"></div><div class="help"></div>`;
    this.cardEl.children[0].textContent = t1; this.cardEl.children[1].textContent = t2; this.cardEl.children[2].textContent = t3; this.cardEl.children[3].textContent = hint;
    this.cardEl.classList.remove('hidden');
    await new Promise((res) => { const h = this.game.input.push((e) => { if (['KeyE', 'Enter', 'Space', 'Escape'].includes(e.code)) { this.game.input.pop(h); res(); } }); this.cardEl.onclick = () => { this.game.input.pop(h); res(); }; });
    this.cardEl.classList.add('hidden');
  }
  // ---- escena de fragmento de memoria
  async memoryScene(mem) {
    const el = $('memscene'), cv = $('memcv'), tt = $('memtitle'), tx = $('memtext'); el.classList.remove('hidden'); tt.textContent = '✦ FRAGMENTO DE MEMORIA · ' + mem.title.toUpperCase();
    let alive = true; const t0 = performance.now(); const loop = () => { if (!alive) return; paintMemory(cv, mem.scene, (performance.now() - t0) / 1000); requestAnimationFrame(loop); }; loop();
    for (const line of mem.lines) {
      tx.textContent = ''; let i = 0, skip = false;
      const h = this.game.input.push((e) => { if (['KeyE', 'Enter', 'Space'].includes(e.code)) skip = true; });
      el.onclick = () => { skip = true; };
      await new Promise((res) => { const tick = () => { i = skip ? line.length : i + 0.9; tx.textContent = line.slice(0, Math.floor(i)); if (i >= line.length) res(); else setTimeout(tick, 24); }; tick(); });
      await sleep(150);
      await new Promise((res) => { this.game.input.pop(h); const h2 = this.game.input.push((e) => { if (['KeyE', 'Enter', 'Space'].includes(e.code)) { this.game.input.pop(h2); res(); } }); el.onclick = () => { this.game.input.pop(h2); res(); }; });
      this.game.audio.sfx('select');
    }
    alive = false; el.classList.add('hidden');
  }
}
