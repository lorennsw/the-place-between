// Mini-lenguaje de condiciones para diálogos, objetos y secretos.
//   "met_pip && !has.button || meta.playCount >= 2"
// Identificadores: variable narrativa | has.<objeto> | mem.<recuerdo> | visited.<zona> | meta.<campo> | chapter | zone
// Literales: números, true, false, 'cadena'.
const TOK = /\s*(&&|\|\||==|!=|>=|<=|[()!<>]|'[^']*'|-?\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_.]*)/y;
const cache = new Map();

function tokenize(src) {
  const out = []; TOK.lastIndex = 0; let m;
  while (TOK.lastIndex < src.length && (m = TOK.exec(src))) out.push(m[1]);
  if (TOK.lastIndex < src.trimEnd().length) throw new Error('Condición inválida: ' + src);
  return out;
}
function parse(src) {
  const t = tokenize(src); let i = 0;
  const peek = () => t[i], next = () => t[i++];
  const primary = () => {
    const x = next();
    if (x === '(') { const e = or(); next(); return e; }
    if (x === '!') { const e = primary(); return (c) => !e(c); }
    if (/^-?\d/.test(x)) { const n = parseFloat(x); return () => n; }
    if (x[0] === "'") { const s = x.slice(1, -1); return () => s; }
    if (x === 'true') return () => true; if (x === 'false') return () => false;
    return (c) => resolve(x, c);
  };
  const cmp = () => {
    let l = primary();
    while (['==', '!=', '>=', '<=', '>', '<'].includes(peek())) {
      const op = next(), r = primary(), a = l;
      l = (c) => { const x = a(c), y = r(c); switch (op) { case '==': return x == y; case '!=': return x != y; case '>=': return x >= y; case '<=': return x <= y; case '>': return x > y; default: return x < y; } };
    }
    return l;
  };
  const and = () => { let l = cmp(); while (peek() === '&&') { next(); const r = cmp(), a = l; l = (c) => a(c) && r(c); } return l; };
  const or = () => { let l = and(); while (peek() === '||') { next(); const r = and(), a = l; l = (c) => a(c) || r(c); } return l; };
  return or();
}
function resolve(id, { state, meta }) {
  if (id.startsWith('has.')) return state.has(id.slice(4));
  if (id.startsWith('mem.')) return state.hasMemory(id.slice(4));
  if (id.startsWith('visited.')) return (state.visits[id.slice(8)] || 0) > 0;
  if (id.startsWith('visits.')) return state.visits[id.slice(7)] || 0;
  if (id.startsWith('meta.')) { let v = meta; for (const p of id.slice(5).split('.')) v = v?.[p]; return Array.isArray(v) ? v.length : (v ?? 0); }
  if (id === 'chapter') return state.chapter;
  if (id === 'zone') return state.zone;
  return state.get(id, 0);
}
export function check(expr, ctx) {
  if (expr === undefined || expr === null || expr === '') return true;
  if (typeof expr === 'function') return !!expr(ctx);
  let f = cache.get(expr); if (!f) { f = parse(expr); cache.set(expr, f); }
  return !!f(ctx);
}
