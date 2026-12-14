import { asset } from '../core/config.js';
import { TRACKS } from './tracks.js';

// AUDIO PROVISIONAL: toda la música y los efectos son síntesis WebAudio original generada en tiempo real.
// Si public/assets/audio/manifest.json lista un archivo para un id, se reproduce el archivo en su lugar.
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

export class AudioManager {
  constructor() {
    this.ctx = null; this.vol = { master: 0.8, music: 0.6, sfx: 0.8 }; this.track = null; this.trackId = null; this.timers = []; this.manifest = { music: {}, sfx: {} };
    this.fileBuffers = {}; this.fileSrc = null; this.noiseBuf = null; this.lastStep = 0; this.muted = false;
  }
  async init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { this.unsupported = true; return; }
    this.ctx = new AC();
    const c = this.ctx;
    this.master = c.createGain(); this.musicBus = c.createGain(); this.sfxBus = c.createGain();
    this.comp = c.createDynamicsCompressor(); this.musicBus.connect(this.comp); this.sfxBus.connect(this.comp); this.comp.connect(this.master); this.master.connect(c.destination);
    // reverb sintética (impulso de ruido decreciente)
    const len = c.sampleRate * 2.2, ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8); }
    this.verb = c.createConvolver(); this.verb.buffer = ir; this.verbGain = c.createGain(); this.verbGain.gain.value = 0.35; this.verb.connect(this.verbGain); this.verbGain.connect(this.musicBus);
    const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0); let last = 0;
    for (let i = 0; i < nd.length; i++) { last = (last + (Math.random() * 2 - 1) * 0.04) / 1.02; nd[i] = last * 8; } this.noiseBuf = nb;
    this.applyVolumes();
    try { const r = await fetch(asset('audio/manifest.json')); if (r.ok) this.manifest = await r.json(); } catch { /* sin manifiesto: sólo síntesis */ }
    if (this.trackId) { const id = this.trackId; this.trackId = null; this.music(id); }
  }
  setVolumes(s) { this.vol = { master: s.volMaster, music: s.volMusic, sfx: s.volSfx }; this.applyVolumes(); }
  applyVolumes() { if (!this.ctx) return; this.master.gain.value = this.vol.master; this.musicBus.gain.value = this.vol.music; this.sfxBus.gain.value = this.vol.sfx; }

  // ---------- música ----------
  music(id) {
    if (id === this.trackId) return;
    this.trackId = id;
    if (!this.ctx) return;
    this._stopTrack(1.2);
    const def = TRACKS[id]; if (!def) return;
    const fileUrl = this.manifest.music?.[id];
    const bus = this.ctx.createGain(); bus.gain.value = 0; bus.connect(this.musicBus);
    bus.gain.linearRampToValueAtTime(1, this.ctx.currentTime + 1.5);
    const tr = { bus, nodes: [], stop: false, def };
    this.track = tr;
    if (fileUrl) { this._playFile(fileUrl, bus, tr); return; }
    def.start?.(this, bus, tr);
    if (def.step) {                           // secuenciador con lookahead
      let beat = 0, next = this.ctx.currentTime + 0.1; const spb = 60 / (def.bpm || 60) / (def.sub || 1);
      const timer = setInterval(() => { while (next < this.ctx.currentTime + 0.25) { def.step(this, bus, next, beat++, spb, tr); next += spb; } }, 80);
      tr.timer = timer;
    }
  }
  async _playFile(url, bus, tr) {
    try {
      const buf = this.fileBuffers[url] || (this.fileBuffers[url] = await this.ctx.decodeAudioData(await (await fetch(asset('audio/' + url))).arrayBuffer()));
      if (tr.stop) return; const s = this.ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(bus); s.start(); tr.nodes.push(s);
    } catch (e) { console.warn('[audio] no se pudo cargar', url, e.message); }
  }
  _stopTrack(fade = 1) {
    const tr = this.track; if (!tr) return; this.track = null; tr.stop = true; clearInterval(tr.timer);
    const t = this.ctx.currentTime; tr.bus.gain.cancelScheduledValues(t); tr.bus.gain.setValueAtTime(tr.bus.gain.value, t); tr.bus.gain.linearRampToValueAtTime(0, t + fade);
    setTimeout(() => { for (const n of tr.nodes) { try { n.stop?.(); n.disconnect?.(); } catch { /* ya parado */ } } try { tr.bus.disconnect(); } catch { /* */ } }, fade * 1000 + 200);
  }
  silence(fade = 0.6) { this.trackId = 'silence'; if (this.ctx) this._stopTrack(fade); }

  // ---------- helpers de síntesis ----------
  osc(type, freq, t, dur, { gain = 0.2, dest, attack = 0.01, rel = 0.1, detune = 0, lp = 0, slide = 0, send = 0 } = {}) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t); o.detune.value = detune;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.setTargetAtTime(0, t + Math.max(attack, dur - rel), rel / 3);
    let out = g; o.connect(g);
    if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; g.connect(f); out = f; }
    out.connect(dest || this.sfxBus); if (send) { const s = c.createGain(); s.gain.value = send; out.connect(s); s.connect(this.verb); }
    o.start(t); o.stop(t + dur + rel); return o;
  }
  noise(t, dur, { gain = 0.2, hp = 0, lp = 0, dest, rate = 1 } = {}) {
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = this.noiseBuf; s.playbackRate.value = rate; s.loop = true;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); let out = s; s.connect(g); out = g;
    if (hp) { const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; out.connect(f); out = f; }
    if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; out.connect(f); out = f; }
    out.connect(dest || this.sfxBus); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  note(m, t, dur, o = {}) { return this.osc(o.type || 'triangle', mtof(m), t, dur, o); }

  // ---------- efectos ----------
  sfx(name, a = {}) {
    if (!this.ctx || this.ctx.state !== 'running') return; const t = this.ctx.currentTime;
    const f = this.manifest.sfx?.[name]; if (f) { this._sfxFile(f); return; }
    switch (name) {
      case 'step': { const fl = a.floor || 'tile', run = a.run; const cfg = { tile: [900, 2600, 0.09], wood: [300, 1300, 0.12], carpet: [150, 700, 0.07], void: [90, 400, 0.05], white: [500, 3200, 0.05], grass: [350, 1400, 0.06] }[fl] || [500, 1800, 0.08];
        this.noise(t, 0.07, { gain: cfg[2] * (run ? 1.3 : 1), hp: cfg[0], lp: cfg[1], rate: 0.8 + Math.random() * 0.5 }); break; }
      case 'select': this.osc('square', 520, t, 0.05, { gain: 0.07, rel: 0.04 }); break;
      case 'confirm': this.osc('square', 440, t, 0.06, { gain: 0.08 }); this.osc('square', 660, t + 0.06, 0.09, { gain: 0.08 }); break;
      case 'back': this.osc('square', 330, t, 0.07, { gain: 0.07 }); break;
      case 'error': this.osc('sawtooth', 120, t, 0.18, { gain: 0.1, lp: 500 }); break;
      case 'pickup': [72, 76, 79].forEach((m, i) => this.note(m, t + i * 0.07, 0.2, { type: 'square', gain: 0.07, send: 0.3 })); break;
      case 'door': this.noise(t, 0.5, { gain: 0.25, lp: 500, hp: 60 }); this.osc('sine', 80, t, 0.4, { gain: 0.25, slide: 0.5 }); break;
      case 'sit': this.noise(t, 0.2, { gain: 0.15, lp: 500 }); break;
      case 'bell': [88, 95].forEach((m) => this.note(m, t, 1.4, { type: 'sine', gain: 0.12, rel: 1.2, send: 0.6 })); break;
      case 'machine': for (let i = 0; i < 7; i++) this.noise(t + i * 0.08, 0.05, { gain: 0.18, hp: 800, lp: 3000 }); this.osc('square', 180, t + 0.6, 0.15, { gain: 0.1 }); break;
      case 'coin': this.note(91, t, 0.3, { type: 'square', gain: 0.08, send: 0.4 }); this.note(96, t + 0.08, 0.5, { type: 'square', gain: 0.08, send: 0.4 }); break;
      case 'memory': [60, 67, 72, 76, 79, 84].forEach((m, i) => this.note(m, t + i * 0.12, 1.6, { type: 'sine', gain: 0.1, rel: 1.4, send: 0.9 })); break;
      case 'secret': [84, 88, 91].forEach((m, i) => this.note(m, t + i * 0.09, 0.8, { type: 'sine', gain: 0.06, rel: 0.7, send: 0.9 })); break;
      case 'glitch': this.noise(t, 0.35, { gain: 0.2, hp: 1500 }); this.osc('sawtooth', 700, t, 0.3, { gain: 0.07, slide: 0.1 }); break;
      case 'whoosh': this.noise(t, 0.5, { gain: 0.12, hp: 300, lp: 1800, rate: 0.5 }); break;
      case 'tall': this.osc('sine', 41, t, 2.5, { gain: 0.25, attack: 0.8, rel: 1.5 }); this.osc('sine', 43.5, t, 2.5, { gain: 0.2, attack: 0.8, rel: 1.5 }); break;
      case 'lamp': this.noise(t, 0.12, { gain: 0.2, hp: 2000 }); this.osc('sine', 120, t, 0.8, { gain: 0.06, attack: 0.3 }); break;
      case 'poof': this.noise(t, 0.3, { gain: 0.2, lp: 1200 }); break;
      case 'creak': this.osc('sawtooth', 160, t, 0.5, { gain: 0.05, slide: 0.6, lp: 600 }); break;
      case 'hum': [57, 60, 64, 62, 60, 57].forEach((m, i) => this.note(m, t + i * 0.9, 1.6, { type: 'sine', gain: 0.09, rel: 1.2, send: 0.9, attack: 0.3 })); break;
      case 'laugh': for (let i = 0; i < 4; i++) this.osc('square', 300 + (i % 2) * 90, t + i * 0.11, 0.08, { gain: 0.05 }); break;
      default: console.warn('[audio] sfx desconocido', name);
    }
  }
  async _sfxFile(url) { try { const buf = this.fileBuffers[url] || (this.fileBuffers[url] = await this.ctx.decodeAudioData(await (await fetch(asset('audio/' + url))).arrayBuffer())); const s = this.ctx.createBufferSource(); s.buffer = buf; s.connect(this.sfxBus); s.start(); } catch { /* */ } }
  // blip de diálogo: cada personaje tiene su voz
  blip(voice = {}) {
    if (!this.ctx || this.ctx.state !== 'running') return; const t = this.ctx.currentTime;
    const p = (voice.pitch || 300) * (0.9 + Math.random() * 0.25);
    this.osc(voice.wave || 'square', p, t, 0.05, { gain: 0.045, rel: 0.03 });
  }
}
