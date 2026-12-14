export class Emitter {
  constructor() { this._h = {}; }
  on(e, fn) { (this._h[e] ||= new Set()).add(fn); return () => this.off(e, fn); }
  off(e, fn) { this._h[e]?.delete(fn); }
  emit(e, ...a) { this._h[e]?.forEach((f) => f(...a)); }
}
