import * as THREE from 'three';
// Texturas procedurales de baja resolución (32/64 px), filtradas nearest, paletas limitadas por zona.
const cache = new Map();
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
function hash(str) { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
const hex = (c) => '#' + c.toString(16).padStart(6, '0');
function shade(c, f) { const r = Math.min(255, ((c >> 16) & 255) * f) | 0, g = Math.min(255, ((c >> 8) & 255) * f) | 0, b = Math.min(255, (c & 255) * f) | 0; return (r << 16) | (g << 8) | b; }
export { shade };

function make(key, w, h, draw, { repeat = true } = {}) {
  if (cache.has(key)) return cache.get(key);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const R = rng(hash(key));
  const px = (x, y, c, ww = 1, hh = 1) => { g.fillStyle = hex(c); g.fillRect(x, y, ww, hh); };
  draw({ g, px, R, w, h });
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.NoColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  cache.set(key, t); return t;
}
const noisy = (px, R, w, h, base, amt) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px(x, y, shade(base, 1 + (R() - 0.5) * amt)); };

export const tex = {
  tiles(a, b, grout = 0x1a1a1e) {
    return make(`tiles${a}${b}${grout}`, 32, 32, ({ px, R }) => {
      for (let ty = 0; ty < 2; ty++) for (let tx = 0; tx < 2; tx++) {
        const base = (tx + ty) % 2 ? a : b;
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(tx * 16 + x, ty * 16 + y, x === 0 || y === 0 ? grout : shade(base, 1 + (R() - 0.5) * 0.16));
      }
    });
  },
  wood(base = 0x6b4a32) {
    return make(`wood${base}`, 32, 32, ({ px, R }) => {
      for (let y = 0; y < 32; y++) { const row = shade(base, 0.85 + ((y >> 3) % 2) * 0.12); for (let x = 0; x < 32; x++) px(x, y, y % 8 === 0 ? shade(base, 0.5) : shade(row, 1 + (R() - 0.5) * 0.22)); }
      for (let i = 0; i < 18; i++) px((R() * 32) | 0, (R() * 32) | 0, shade(base, 0.6), 3, 1);
    });
  },
  carpet(base = 0x3d4a35, pat = 0x4f5c40) {
    return make(`carpet${base}${pat}`, 32, 32, ({ px, R }) => {
      noisy(px, R, 32, 32, base, 0.14);
      for (let y = 0; y < 32; y += 8) for (let x = 0; x < 32; x += 8) { px(x + 3, y + 3, pat, 2, 2); px(x + 2, y + 4, pat); px(x + 5, y + 4, pat); }
    });
  },
  wallpaper(base = 0xb8a98a, stripe = 0xa3946f) {
    return make(`wp${base}${stripe}`, 32, 32, ({ px, R }) => {
      for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) px(x, y, shade(x % 8 < 2 ? stripe : base, 1 + (R() - 0.5) * 0.1));
      for (let y = 4; y < 32; y += 12) for (let x = 4; x < 32; x += 8) px(x, y, shade(base, 0.7), 2, 2);
      for (let i = 0; i < 40; i++) px((R() * 32) | 0, (R() * 32) | 0, shade(base, 0.75)); // manchas de humedad
    });
  },
  plaster(base = 0x8a8f86) { return make(`pl${base}`, 32, 32, ({ px, R }) => { noisy(px, R, 32, 32, base, 0.18); for (let i = 0; i < 12; i++) px((R() * 30) | 0, (R() * 32) | 0, shade(base, 0.7), 2, 1); }); },
  stone(base = 0x4a4656) {
    return make(`st${base}`, 32, 32, ({ px, R }) => {
      noisy(px, R, 32, 32, base, 0.2);
      for (let y = 0; y < 32; y += 8) { px(0, y, shade(base, 0.45), 32, 1); const o = (y / 8) % 2 ? 8 : 0; for (let x = o; x < 32; x += 16) px(x, y, shade(base, 0.45), 1, 8); }
    });
  },
  // el "suelo" del bosque del revés es una copa de árbol: hojas apretadas
  canopy(base = 0x3f5a34) { return make(`canopy${base}`, 32, 32, ({ px, R }) => { noisy(px, R, 32, 32, base, 0.22); for (let i = 0; i < 40; i++) { const x = (R() * 30) | 0, y = (R() * 30) | 0, c = shade(base, R() < 0.5 ? 0.7 : 1.3); px(x, y, c, 2, 1); px(x + 1, y + 1, c, 1, 2); } }); },
  bark(base = 0x4a3426) { return make(`bark${base}`, 32, 32, ({ px, R }) => { for (let x = 0; x < 32; x++) { const col = shade(base, 0.75 + ((x >> 2) % 2) * 0.22); for (let y = 0; y < 32; y++) px(x, y, shade(col, 1 + (R() - 0.5) * 0.2)); } for (let i = 0; i < 14; i++) px((R() * 32) | 0, (R() * 28) | 0, shade(base, 0.45), 1, 4); }); },
  void(base = 0x14121c) { return make(`void${base}`, 32, 32, ({ px, R }) => { noisy(px, R, 32, 32, base, 0.3); }); },
  metal(base = 0x6a6e78) { return make(`mt${base}`, 32, 32, ({ px, R }) => { noisy(px, R, 32, 32, base, 0.12); px(0, 0, shade(base, 0.5), 32, 1); px(0, 0, shade(base, 0.5), 1, 32); px(3, 3, shade(base, 1.3), 2, 2); px(27, 3, shade(base, 1.3), 2, 2); px(3, 27, shade(base, 1.3), 2, 2); px(27, 27, shade(base, 1.3), 2, 2); }); },
  solid(c) { return make(`solid${c}`, 8, 8, ({ px, R }) => noisy(px, R, 8, 8, c, 0.08)); },
  cloth(base = 0x7a3b3b) { return make(`cl${base}`, 32, 32, ({ px, R }) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) px(x, y, shade(base, ((x + y) % 4 < 2 ? 0.92 : 1.05) * (1 + (R() - 0.5) * 0.1))); }); },
  // "textura no encontrada": error visual intencionado
  missing() { return make('missing', 16, 16, ({ px }) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(x, y, ((x >> 2) + (y >> 2)) % 2 ? 0xff00ff : 0x101010); }); },
  // rótulo con texto pixelado (fuente cargada previamente)
  sign(text, { w = 64, h = 32, bg = 0x2a2438, fg = 0xe8dcc0, size = 14, border = true, lines = null } = {}) {
    return make(`sign${text}${w}${h}${bg}${fg}`, w, h, ({ g, px }) => {
      px(0, 0, bg, w, h); if (border) { px(0, 0, fg, w, 1); px(0, h - 1, fg, w, 1); px(0, 0, fg, 1, h); px(w - 1, 0, fg, 1, h); }
      const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h; const tg = tmp.getContext('2d');
      tg.fillStyle = '#fff'; tg.textAlign = 'center'; tg.textBaseline = 'middle';
      const ls = lines || text.split('\n'); let fs = size;   // ajustar el tamaño de letra para que ninguna línea se corte ni se salga
      const fits = () => { tg.font = `${fs}px VT323, monospace`; return ls.every((l) => tg.measureText(l).width <= w - 6) && ls.length * fs * 0.9 <= h - 2; };
      while (fs > 6 && !fits()) fs--; tg.font = `${fs}px VT323, monospace`;
      ls.forEach((l, i) => tg.fillText(l, w / 2, h / 2 + (i - (ls.length - 1) / 2) * (fs * 0.9)));
      const d = tg.getImageData(0, 0, w, h).data;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 110) px(x, y, fg);
    }, { repeat: false });
  },
  // cara fija para figuras: ojos / máscara
  // cara de la bruja (Mr. Null): proyección plana frontal sobre la malla de la cara; 32x32
  witchFace() {
    return make('witchface', 32, 32, ({ px, R }) => {
      noisy(px, R, 32, 32, 0xc09c84, 0.06);
      px(0, 0, 0xb89880, 32, 2); px(0, 0, 0xb89880, 2, 32); px(30, 0, 0xb89880, 2, 32);                         // sombra en los bordes
      px(7, 4, 0x4a4660, 8, 2); px(18, 4, 0x4a4660, 8, 2); px(6, 5, 0x4a4660, 2, 1); px(25, 5, 0x4a4660, 2, 1);   // cejas gruesas, caídas
      px(8, 9, 0xf4f0e0, 6, 3); px(19, 9, 0xf4f0e0, 6, 3); px(10, 9, 0x1a1624, 3, 3); px(21, 9, 0x1a1624, 3, 3);   // ojos
      px(10, 9, 0xffffff, 1, 1); px(21, 9, 0xffffff, 1, 1); px(8, 12, 0xa88878, 6, 1); px(19, 12, 0xa88878, 6, 1);  // brillo y ojeras
      px(15, 10, 0xb08c78, 2, 9); px(14, 18, 0xc07868, 4, 2);                                                    // nariz y punta rojiza
      px(11, 23, 0x6a3040, 10, 1); px(12, 24, 0x7a4050, 8, 1); px(10, 22, 0x6a3040, 1, 1); px(21, 22, 0x6a3040, 1, 1); // boca torcida
      px(5, 17, 0xd09888, 4, 3); px(23, 17, 0xd09888, 4, 3);                                                     // mejillas
    });
  },
  face(kind) {
    return make('face' + kind, 16, 16, ({ px }) => {
      px(0, 0, 0xe9e2d0, 16, 16);
      if (kind === 'null') { px(2, 2, 0x111111, 3, 3); px(11, 2, 0x111111, 3, 3); px(3, 8, 0x111111, 10, 1); px(5, 6, 0x111111, 6, 1); }
      if (kind === 'ghost') { px(0, 0, 0xd8dcf0, 16, 16); px(3, 5, 0x181828, 3, 4); px(10, 5, 0x181828, 3, 4); px(6, 11, 0x181828, 4, 2); }
      if (kind === 'stool') { px(0, 0, 0x7a5a3a, 16, 16); px(3, 5, 0xf0f0e0, 3, 3); px(10, 5, 0xf0f0e0, 3, 3); px(4, 6, 0x111111, 1, 1); px(11, 6, 0x111111, 1, 1); px(5, 11, 0x111111, 6, 1); }
      if (kind === 'root') { px(0, 0, 0x5a4230, 16, 16); for (let y = 0; y < 16; y += 3) px(0, y, 0x3e2c20, 16, 1); px(2, 4, 0x1a120c, 4, 1); px(10, 4, 0x1a120c, 4, 1); px(3, 5, 0xe8d8a0, 2, 1); px(11, 5, 0xe8d8a0, 2, 1); px(7, 7, 0x3e2c20, 2, 3); px(4, 12, 0x1a120c, 8, 1); px(3, 11, 0x1a120c, 1, 1); px(12, 11, 0x1a120c, 1, 1); }
      if (kind === 'blank') { px(0, 0, 0xcfc8b8, 16, 16); }
    });
  },
  clock() { return make('clock', 16, 16, ({ px }) => { px(0, 0, 0x2a2438, 16, 16); px(1, 1, 0xd8cfae, 14, 14); px(2, 2, 0x2a2438, 12, 12); px(3, 3, 0xcfc6a6, 10, 10); for (const [x, y] of [[7, 3], [7, 12], [3, 7], [12, 7]]) px(x, y, 0x2a2438, 2, 1); px(7, 7, 0x2a2438, 2, 2); }, { repeat: false }); },
  drawing() {   // dibujo infantil: un esqueleto y un fantasma cogidos de la mano, un sol, y un nombre tachado
    return make('drawing', 32, 32, ({ px }) => {
      px(0, 0, 0xe6dcc0, 32, 32); px(0, 0, 0xb8a888, 32, 1); px(0, 31, 0xb8a888, 32, 1); px(0, 0, 0xb8a888, 1, 32); px(31, 0, 0xb8a888, 1, 32);
      px(4, 4, 0xe0b020, 4, 4); px(3, 5, 0xe0b020, 1, 2); px(8, 5, 0xe0b020, 1, 2); px(5, 3, 0xe0b020, 2, 1); px(5, 8, 0xe0b020, 2, 1);
      const k = 0x302820; px(8, 14, k, 5, 5); px(9, 16, 0xe6dcc0, 1, 1); px(11, 16, 0xe6dcc0, 1, 1); px(10, 19, k, 1, 7); px(7, 21, k, 7, 1); px(9, 26, k, 1, 3); px(11, 26, k, 1, 3);
      px(14, 21, k, 4, 1); px(18, 14, 0xaab0d0, 6, 8); px(18, 22, 0xaab0d0, 2, 2); px(22, 22, 0xaab0d0, 2, 2); px(19, 16, k, 1, 2); px(22, 16, k, 1, 2); px(20, 19, k, 2, 1);
      px(2, 28, k, 28, 1); px(5, 25, 0x48803a, 1, 3); px(24, 25, 0x48803a, 1, 3);
      px(4, 29, 0x805040, 1, 2); px(6, 29, 0x805040, 1, 2); px(8, 29, 0x805040, 4, 1); px(14, 29, 0x805040, 1, 2); px(2, 30, 0xb03030, 15, 1);   // «T _ _ O» tachado
    }, { repeat: false });
  },
  blob() { return make('blob', 16, 16, ({ px }) => { px(0, 0, 0x000000, 16, 16); }); },
};
