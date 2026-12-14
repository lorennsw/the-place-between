// Identidad de cada voz: nombre mostrado, retrato, color y voz del "blip".
export const SPEAKERS = {
  proto: { name: (S) => (S.get('remembered_name') ? 'TEO' : '???'), portrait: 'skull', portrait3d: 'skull', color: '#e8dcc0', voice: { pitch: 330, wave: 'square' } },
  mim: { name: () => 'MIM', portrait: 'ghost', portrait3d: 'ghost', color: '#bcc4ff', voice: { pitch: 520, wave: 'triangle' } },
  pip: { name: () => 'PIP', portrait: 'pip', portrait3d: 'pip', color: '#ffd89a', voice: { pitch: 640, wave: 'square' } },
  gerald: { name: () => 'GERALD', portrait: 'stool', portrait3d: 'stool', color: '#d6a66a', voice: { pitch: 170, wave: 'sawtooth' } },
  null: { name: () => 'MR. NULL', portrait: 'null', portrait3d: 'witch', color: '#e0c8ff', voice: { pitch: 110, wave: 'square' } },
  door: { name: () => 'LA PUERTA', portrait: 'door', portrait3d: 'door', color: '#cfe8ff', voice: { pitch: 70, wave: 'sawtooth' } },
  gbc: { name: () => 'PIXEL', portrait: 'gbc', portrait3d: 'gbc', color: '#9bbc0f', voice: { pitch: 880, wave: 'square' } },
  machine: { name: () => 'MÁQUINA', portrait: null, color: '#7aff8a', voice: { pitch: 200, wave: 'square' } },
  narr: { name: () => '', portrait: null, color: '#cfc8e0', voice: null },
};
