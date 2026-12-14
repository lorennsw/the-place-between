// Retratos pixelados 16x16 generados por código (original). mood: neutral | happy | sad | shock
const P = { // paleta
  bone: '#e8dcc0', boneD: '#b8a888', black: '#14121c', ghost: '#d8dcf0', ghostD: '#9aa0c8', wood: '#7a5a3a', woodD: '#4a3426', white: '#f4f0e0', red: '#7a2230', gold: '#e8c890', door: '#4a3a52', glow: '#cfe8ff',
  g0: '#0f380f', g1: '#306230', g2: '#8bac0f', g3: '#9bbc0f',
};
function eyes(c, mood, x1, x2, y, col = P.black, w = 2) {
  const r = (x, yy, ww, hh, cc = col) => { c.fillStyle = cc; c.fillRect(x, yy, ww, hh); };
  if (mood === 'happy') { for (const x of [x1, x2]) { r(x, y + 1, 1, 1); r(x + 1, y, 1, 1); r(x + 2, y + 1, 1, 1); } }
  else if (mood === 'sad') { for (const x of [x1, x2]) { r(x, y, w, 2); } r(x1 - 1, y - 1, 1, 1); r(x2 + w, y - 1, 1, 1); }
  else if (mood === 'shock') { for (const x of [x1 - 1, x2 - 1]) { r(x, y - 1, 4, 4); r(x + 1, y, 2, 2, '#fff'); } }
  else { for (const x of [x1, x2]) r(x, y, w, 2); }
}
function mouth(c, mood, x, y, w, col = P.black) {
  const r = (xx, yy, ww, hh) => { c.fillStyle = col; c.fillRect(xx, yy, ww, hh); };
  if (mood === 'happy') { r(x, y, 1, 1); r(x + w - 1, y, 1, 1); r(x + 1, y + 1, w - 2, 1); }
  else if (mood === 'sad') { r(x + 1, y, w - 2, 1); r(x, y + 1, 1, 1); r(x + w - 1, y + 1, 1, 1); }
  else if (mood === 'shock') { r(x + 1, y, w - 2, 2); }
  else r(x, y + 1, w, 1);
}
export function drawPortrait(canvas, kind, mood = 'neutral') {
  const c = canvas.getContext('2d'); c.imageSmoothingEnabled = false; c.clearRect(0, 0, 16, 16);
  const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  r(0, 0, 16, 16, kind === 'gbc' ? P.g0 : '#1a1830');
  if (kind === 'skull' || kind === 'pip' || kind === 'gbc') {
    const g = kind === 'gbc', b = g ? P.g3 : P.bone, d = g ? P.g2 : P.boneD, k = g ? P.g0 : P.black;
    r(3, 2, 10, 9, b); r(4, 1, 8, 1, b); r(4, 11, 8, 1, b); r(5, 12, 6, 3, b); r(3, 2, 1, 9, d); r(12, 2, 1, 9, d);
    if (kind === 'pip') { r(7, 0, 1, 2, b); r(8, 0, 2, 1, b); }
    c.fillStyle = k; eyes(c, mood, 5, 9, 5, k, kind === 'pip' ? 3 : 2); r(7, 8, 2, 2, k);
    for (let x = 5; x < 11; x += 2) r(x, 13, 1, 2, k); if (mood !== 'neutral') mouth(c, mood, 6, 12, 4, k); else r(5, 12, 6, 1, d);
  } else if (kind === 'ghost') {
    r(3, 2, 10, 11, P.ghost); r(4, 1, 8, 1, P.ghost); r(2, 4, 1, 9, P.ghostD); r(13, 4, 1, 9, P.ghostD);
    for (const x of [3, 6, 9, 12]) r(x, 13, 2, 2, P.ghost); r(5, 14, 2, 1, P.ghost);
    c.fillStyle = P.black; eyes(c, mood, 5, 9, 5); mouth(c, mood, 6, 9, 4);
  } else if (kind === 'stool') {
    r(2, 3, 12, 8, P.wood); r(2, 3, 12, 1, P.woodD); r(3, 11, 2, 4, P.woodD); r(11, 11, 2, 4, P.woodD);
    r(7, 11, 2, 4, P.red); eyes(c, mood, 4, 9, 5, '#fff', 3); r(5, 6, 1, 1, P.black); r(10, 6, 1, 1, P.black); mouth(c, mood, 5, 9, 6, P.black);
  } else if (kind === 'null') {
    r(3, 0, 10, 2, '#16141f'); r(5, 2, 6, 0, '#16141f'); r(2, 2, 12, 1, '#16141f'); r(4, 3, 8, 10, P.white); r(3, 3, 1, 10, '#cfc8b8');
    r(5, 5, 2, 3, P.black); r(9, 5, 2, 3, P.black); r(6, 6, 1, 1, P.white); r(10, 6, 1, 1, P.white); r(6, 10, 4, 1, P.black); r(2, 13, 12, 3, '#2a2640');
  } else if (kind === 'door') {
    r(3, 1, 10, 14, P.door); r(4, 2, 8, 12, '#5d4660'); r(10, 8, 2, 2, P.gold); r(5, 4, 2, 2, P.glow); r(9, 4, 2, 2, P.glow); r(6, 11, 4, 1, P.black); r(7, 11, 2, 3, P.black);
  }
}
