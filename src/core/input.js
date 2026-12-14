// Teclado centralizado. Los menús/diálogos registran manejadores en una pila;
// el juego sólo lee el estado cuando la pila está vacía.
const PREVENT = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab']);
export class Input {
  constructor() {
    this.down = new Set(); this.pressed = new Set(); this.handlers = [];
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (PREVENT.has(e.code)) e.preventDefault();
      const top = this.handlers[this.handlers.length - 1];
      if (top) { if (!e.repeat || top.repeat) top.fn(e); return; }
      if (!e.repeat) this.pressed.add(e.code);
      this.down.add(e.code);
    });
    addEventListener('keyup', (e) => this.down.delete(e.code));
    addEventListener('blur', () => this.down.clear());
  }
  push(fn, repeat = false) { const h = { fn, repeat }; this.handlers.push(h); this.down.clear(); return h; }
  pop(h) { const i = this.handlers.indexOf(h); if (i >= 0) this.handlers.splice(i, 1); this.down.clear(); this.pressed.clear(); }
  held(...codes) { return codes.some((c) => this.down.has(c)); }
  hit(...codes) { return codes.some((c) => this.pressed.has(c)); }
  endFrame() { this.pressed.clear(); }
  get modal() { return this.handlers.length > 0; }
}
