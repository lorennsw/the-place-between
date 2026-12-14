// Escenas de los fragmentos de memoria: pintura pixelada procedural 160x100 + texto progresivo.
const rect = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x | 0, y | 0, w | 0, h | 0); };
const glow = (c, cx, cy, r, col, a) => { for (let i = r; i > 0; i -= 2) { c.globalAlpha = a * (1 - i / r) + 0.02; rect(c, cx - i, cy - i * 0.8, i * 2, i * 1.6, col); } c.globalAlpha = 1; };
const PAINT = {
  lamp(c, t) {
    rect(c, 0, 0, 160, 100, '#0a0a18'); rect(c, 0, 78, 160, 22, '#16162a');
    glow(c, 118, 52, 60 + Math.sin(t * 3) * 2, '#d89a48', 0.18); rect(c, 116, 40, 4, 40, '#3a342c'); rect(c, 108, 36, 20, 12, '#e8c070'); rect(c, 110, 38, 16, 8, '#ffe8a8');
    rect(c, 20, 64, 70, 8, '#d8d4e0'); rect(c, 20, 56, 8, 24, '#8a8aa0'); rect(c, 82, 56, 8, 24, '#8a8aa0'); rect(c, 28, 60, 54, 4, '#b8b4c8');
    rect(c, 96, 60, 14, 20, '#4a3a2c'); rect(c, 98, 50, 10, 10, '#4a3a2c'); rect(c, 100, 44, 6, 6, '#caa882');   // figura sentada leyendo
  },
  bunk(c, t) {
    rect(c, 0, 0, 160, 100, '#0c0c1c'); rect(c, 10, 20, 140, 5, '#6a5a44'); rect(c, 10, 58, 140, 5, '#6a5a44'); rect(c, 10, 20, 4, 70, '#6a5a44'); rect(c, 146, 20, 4, 70, '#6a5a44');
    rect(c, 30, 30, 80, 26, '#2a3a6a'); rect(c, 30, 68, 80, 20, '#4a2a5a'); rect(c, 34, 22, 12, 8, '#caa882'); rect(c, 34, 60, 12, 8, '#d0d4f0');
    const on = Math.sin(t * 5) > -0.4; if (on) { glow(c, 100, 50, 28, '#fff2a8', 0.3); rect(c, 98, 48, 6, 4, '#fff8d0'); }
  },
  story(c, t) {
    rect(c, 0, 0, 160, 100, '#0c0a1a'); glow(c, 80, 56, 62, '#e8c880', 0.16 + Math.sin(t * 2) * 0.02);
    rect(c, 36, 40, 44, 34, '#e6dcc0'); rect(c, 80, 40, 44, 34, '#dcd2b4'); rect(c, 79, 38, 2, 38, '#8a7a5a');
    for (let i = 0; i < 6; i++) { rect(c, 42, 46 + i * 5, 32, 2, '#8a7a5a'); rect(c, 86, 46 + i * 5, 32, 2, '#8a7a5a'); }
    rect(c, 70, 20, 8, 8, '#e8dcc0'); rect(c, 72, 22, 1, 2, '#000'); rect(c, 75, 22, 1, 2, '#000'); rect(c, 72, 28, 4, 8, '#e8dcc0');
  },
  drawing(c, t) {
    rect(c, 0, 0, 160, 100, '#0e0c18'); rect(c, 40, 8, 80, 84, '#e6dcc0'); rect(c, 48, 18, 10, 10, '#e0b020');
    rect(c, 58, 44, 14, 14, '#302820'); rect(c, 62, 50, 3, 3, '#e6dcc0'); rect(c, 68, 50, 3, 3, '#e6dcc0'); rect(c, 64, 58, 3, 20, '#302820');
    rect(c, 90, 44, 20, 26, '#aab0d0'); rect(c, 95, 52, 3, 6, '#302820'); rect(c, 103, 52, 3, 6, '#302820'); rect(c, 70, 66, 20, 3, '#302820');
    const k = Math.min(1, (t % 6) / 2); rect(c, 52, 80, 56 * k, 3, '#b03030');   // el tachón, trazo a trazo
  },
};
export function paintMemory(canvas, key, t) { const c = canvas.getContext('2d'); c.imageSmoothingEnabled = false; (PAINT[key] || PAINT.lamp)(c, t); }
