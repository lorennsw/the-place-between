// Lista de menú genérica estilo PS1: teclado (W/S/↑/↓, E/Enter/Espacio, A/D/←/→ para ajustar) y ratón.
export class Menu {
  constructor(items, { onBack, audio } = {}) {
    this.items = items; this.idx = Math.max(0, items.findIndex((i) => !i.disabled)); this.onBack = onBack; this.audio = audio;
    this.el = document.createElement('ul'); this.el.className = 'menu'; this.render();
  }
  render() {
    this.el.innerHTML = '';
    this.items.forEach((it, i) => {
      const li = document.createElement('li'); if (i === this.idx) li.classList.add('sel'); if (it.disabled) li.classList.add('off');
      const l = document.createElement('span'); l.textContent = typeof it.label === 'function' ? it.label() : it.label; li.appendChild(l);
      if (it.value) { const v = document.createElement('span'); v.className = 'val'; v.textContent = it.value(); li.appendChild(v); }
      li.onmouseenter = () => { if (!it.disabled && this.idx !== i) { this.idx = i; this.audio?.sfx('select'); this.render(); } };
      li.onclick = (e) => { if (it.disabled) { this.audio?.sfx('error'); return; } this.idx = i; if (it.adjust && it.value) { const r = li.getBoundingClientRect(); this.adjust(e.clientX > r.left + r.width / 2 ? 1 : -1); } else this.activate(); };
      this.el.appendChild(li);
    });
  }
  move(d) { let i = this.idx; for (let n = 0; n < this.items.length; n++) { i = (i + d + this.items.length) % this.items.length; if (!this.items[i].disabled) break; } if (i !== this.idx) { this.idx = i; this.audio?.sfx('select'); this.render(); } }
  adjust(d) { const it = this.items[this.idx]; if (it.adjust) { it.adjust(d); this.audio?.sfx('select'); this.render(); } }
  activate() { const it = this.items[this.idx]; if (!it || it.disabled) return; this.audio?.sfx('confirm'); it.action?.(); }
  key(e) {
    const k = e.code;
    if (k === 'ArrowUp' || k === 'KeyW') this.move(-1); else if (k === 'ArrowDown' || k === 'KeyS') this.move(1);
    else if (k === 'ArrowLeft' || k === 'KeyA') this.adjust(-1); else if (k === 'ArrowRight' || k === 'KeyD') this.adjust(1);
    else if (k === 'Enter' || k === 'Space' || k === 'KeyE') { const it = this.items[this.idx]; if (it?.adjust && !it.action) this.adjust(1); else this.activate(); }
    else if (k === 'Escape' || k === 'Backspace') { if (this.onBack) { this.audio?.sfx('back'); this.onBack(); } else return false; }
    else return false;
    return true;
  }
}
