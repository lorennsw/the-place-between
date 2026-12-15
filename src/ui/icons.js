// Iconos 12x12 pixelados de los objetos (bitmaps definidos por código).
const PAL = { G: '#58a050', V: '#8a58c0', '.': null, k: '#14121c', w: '#f0ecdc', g: '#a8a090', y: '#e8c050', Y: '#a07828', r: '#b03040', R: '#702030', b: '#5878c0', B: '#304880', n: '#8a6a44', N: '#5a4430', p: '#b8a0d8', P: '#6a508a', c: '#a0e0d0', G: '#60a060', s: '#8a8c98' };
const SEED = ['............', '....kkkk....', '...kXXXXk...', '..kXXwXXXk..', '..kXXwXXXk..', '..kXXXXXXk..', '...kXXXXk...', '....kXXk....', '.....kk.....', '............', '............', '............'];
const seedIcon = (ch) => SEED.map((r) => r.replace(/X/g, ch));
const ICONS = {
  seed_rojo: seedIcon('r'), seed_azul: seedIcon('b'), seed_verde: seedIcon('G'), seed_amarillo: seedIcon('y'), seed_violeta: seedIcon('V'),
  button: ['............', '....kkkk....', '...kwwwwk...', '..kwwkkwwk..', '..kwkwwkwk..', '..kwwwwwwk..', '..kwkwwkwk..', '..kwwkkwwk..', '...kwwwwk...', '....kkkk....', '............', '............'].map((l, i) => (i === 2 ? l : l)),
  ticket: ['............', '.kkkkkkkkkk.', '.kyyyyyyyyk.', '.kyYYkkYYyk.', '.kyYkyykYyk.', '.kyYkyykYyk.', '.kyYYkkYYyk.', '.kyyyyyyyyk.', '.kyyyYYyyyk.', '.kkkkkkkkkk.', '............', '............'],
  coin: ['............', '....kkkk....', '...kcccck...', '..kc.kk.ck..', '..kc....ck..', '..kc.kk.ck..', '..kc....ck..', '..kc.kk.ck..', '...kcccck...', '....kkkk....', '............', '............'],
  stamp: ['............', '....kkkk....', '....krrk....', '....krrk....', '...kkrrkk...', '..kRrrrrRk..', '..kRRRRRRk..', '..kkkkkkkk..', '.kNNNNNNNNk.', '.kkkkkkkkkk.', '............', '............'],
  echo: ['............', '...pp..pp...', '..p..pp..p..', '..p.p..p.p..', '..p.p..p.p..', '..p..pp..p..', '...pp..pp...', '....pppp....', '.....pp.....', '............', '............', '............'],
  tuesday: ['.kkkkkkkkkk.', '.kbbbbbbbbk.', '.kwwwwwwwwk.', '.kwkwkwkwkwk', '.kwwwwwwwwk.', '.kwkkwkkwwk.', '.kwwwwwwwwk.', '.kwkwkkwkwk.', '.kwwwwwwwwk.', '.kkkkkkkkkk.', '............', '............'],
  cartridge: ['............', '..kkkkkkkk..', '.kssssssssk.', '.ksggggggsk.', '.ksgwwwwgsk.', '.ksgwkkwgsk.', '.ksgwwwwgsk.', '.ksggggggsk.', '.kssssssssk.', '.kkkkkkkkkk.', '..kyykkyyk..', '............'],
};
export function drawIcon(canvas, id) {
  canvas.width = canvas.height = 12; const c = canvas.getContext('2d'); c.clearRect(0, 0, 12, 12);
  const rows = ICONS[id]; if (!rows) { c.fillStyle = '#ff00ff'; c.fillRect(2, 2, 8, 8); return; }
  rows.forEach((row, y) => [...row].forEach((ch, x) => { const col = PAL[ch]; if (col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); } }));
}
export const ICON_IDS = Object.keys(ICONS);
