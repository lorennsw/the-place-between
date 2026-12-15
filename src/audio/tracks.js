// Pistas generativas PROVISIONALES (originales). Cada pista: start(audio,bus,tr) para capas continuas y step(...) para notas.
const R = (a) => a[(Math.random() * a.length) | 0];
function drone(a, bus, tr, freqs, { gain = 0.05, lp = 400, wobble = 0.15 } = {}) {
  for (const f of freqs) {
    const o = a.ctx.createOscillator(), g = a.ctx.createGain(), l = a.ctx.createBiquadFilter(), lfo = a.ctx.createOscillator(), lg = a.ctx.createGain();
    o.type = 'sawtooth'; o.frequency.value = f; g.gain.value = gain; l.type = 'lowpass'; l.frequency.value = lp;
    lfo.frequency.value = 0.07 + Math.random() * 0.08; lg.gain.value = wobble * f * 0.01; lfo.connect(lg); lg.connect(o.detune); lg.gain.value = 12;
    o.connect(l); l.connect(g); g.connect(bus); o.start(); lfo.start(); tr.nodes.push(o, lfo);
  }
}
function air(a, bus, tr, { gain = 0.05, lp = 500 } = {}) {
  const s = a.ctx.createBufferSource(), g = a.ctx.createGain(), f = a.ctx.createBiquadFilter();
  s.buffer = a.noiseBuf; s.loop = true; g.gain.value = gain; f.type = 'lowpass'; f.frequency.value = lp; s.connect(f); f.connect(g); g.connect(bus); s.start(); tr.nodes.push(s);
}
export const TRACKS = {
  silence: {},
  title: {
    bpm: 66, sub: 2,
    start(a, bus, tr) { drone(a, bus, tr, [55, 82.4, 110.2], { gain: 0.035, lp: 320 }); air(a, bus, tr, { gain: 0.03, lp: 380 }); },
    step(a, bus, t, n, spb) { const m = [50, 53, 57, 60, 57, 53][n % 6]; if (n % 2 === 0) a.note(m + 12, t, spb * 3, { type: 'triangle', gain: 0.07, dest: bus, send: 0.7, rel: 1.0 }); if (n % 12 === 6) a.note(m + 24, t, 2, { type: 'sine', gain: 0.05, dest: bus, send: 1 }); },
  },
  awakening: {
    start(a, bus, tr) { drone(a, bus, tr, [36.7, 55], { gain: 0.05, lp: 200 }); air(a, bus, tr, { gain: 0.05, lp: 260 }); },
    bpm: 20, sub: 1,
    step(a, bus, t, n) { if (Math.random() < 0.5) a.note(R([74, 77, 81, 69, 86]), t, 3, { type: 'sine', gain: 0.05, dest: bus, send: 1, rel: 2 }); },
  },
  lobby: {   // hilo musical de sala de espera: piano eléctrico "wow & flutter", acordes menores 7 y bajo perezoso
    bpm: 68, sub: 1,
    start(a, bus, tr) { air(a, bus, tr, { gain: 0.018, lp: 900 }); },
    step(a, bus, t, n, spb) {
      const prog = [[50, 53, 57, 60], [46, 50, 53, 57], [55, 58, 62, 65], [52, 55, 59, 62]], bar = Math.floor(n / 4) % 4, ch = prog[bar], b = n % 4;
      if (b === 0) { a.note(ch[0] - 12, t, spb * 3.5, { type: 'sine', gain: 0.1, dest: bus, lp: 400 }); ch.forEach((m, i) => a.note(m + 12, t + i * 0.03, spb * 2.5, { type: 'triangle', gain: 0.035, dest: bus, detune: (Math.random() - 0.5) * 30, lp: 1800, send: 0.4 })); }
      if (b === 2) a.note(ch[0] - 5, t, spb, { type: 'sine', gain: 0.06, dest: bus, lp: 400 });
      if (Math.random() < 0.45) a.note(R(ch) + 24 + R([0, 0, 2, -2]), t + spb * R([0, 0.5]), spb * 1.5, { type: 'square', gain: 0.018, dest: bus, lp: 1500, send: 0.6, detune: (Math.random() - 0.5) * 40 });
    },
  },
  annex: {   // cajita de música descentrada
    bpm: 92, sub: 1,
    start(a, bus, tr) { drone(a, bus, tr, [65.4, 98], { gain: 0.03, lp: 260 }); },
    step(a, bus, t, n, spb) { const sc = [60, 62, 66, 67, 69, 71, 74]; if (n % 3 !== 2 || Math.random() < 0.3) a.note(R(sc) + R([0, 12]), t, spb * 1.2, { type: 'sine', gain: 0.06, dest: bus, send: 0.8, rel: 0.6 }); if (n % 8 === 0) a.note(36, t, spb * 3, { type: 'triangle', gain: 0.09, dest: bus, lp: 300 }); },
  },
  forest: {   // bosque del revés: flauta hueca sobre un bordón; entre frases se cuela la nana de seis notas (la misma de la Sala Blanca)
    bpm: 62, sub: 1,
    start(a, bus, tr) { drone(a, bus, tr, [49, 73.4], { gain: 0.035, lp: 300 }); air(a, bus, tr, { gain: 0.03, lp: 700 }); },
    step(a, bus, t, n, spb) {
      const nana = [67, 71, 74, 71, 69, 66], k = n % 16;
      if (k < 6) a.note(nana[k] + 12, t, spb * 1.8, { type: 'sine', gain: 0.055, dest: bus, send: 0.9, rel: 1.4 });
      else if (k === 8 && Math.random() < 0.7) a.note(R([55, 59, 62]), t, spb * 4, { type: 'triangle', gain: 0.05, dest: bus, lp: 600, send: 0.5 });
      else if (Math.random() < 0.18) a.note(R([79, 83, 86, 74]), t, spb * 1.2, { type: 'sine', gain: 0.03, dest: bus, send: 1, rel: 1.2 });
    },
  },
  city: {   // Olvidanza: acordeón de tres notas que no recuerda la cuarta, bajo un tic-tac apagado
    bpm: 84, sub: 1,
    start(a, bus, tr) { drone(a, bus, tr, [55, 82.4], { gain: 0.03, lp: 280 }); },
    step(a, bus, t, n, spb) {
      const mel = [62, 65, 69, null, 62, 65, 67, null], k = n % 8;
      if (mel[k]) a.note(mel[k] + (n % 32 < 16 ? 0 : -5), t, spb * 1.6, { type: 'sawtooth', gain: 0.03, dest: bus, lp: 900, send: 0.6, rel: 0.8 });
      if (n % 2 === 0) a.note(110, t, 0.04, { type: 'square', gain: 0.018, dest: bus, lp: 1800 });
      if (k === 4 && Math.random() < 0.5) a.note(R([50, 55, 57]), t, spb * 3, { type: 'triangle', gain: 0.05, dest: bus, lp: 500, send: 0.5 });
    },
  },
};
