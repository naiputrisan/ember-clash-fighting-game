// Ember Clash — synthesized WebAudio sound effects. No audio files, no
// network: every sound is an oscillator or a short noise burst. Everything
// is guarded so a missing AudioContext can never break the game.
export class Sfx {
  constructor() {
    this.ctx = null;
    this.noiseBuf = null;
  }

  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        const len = this.ctx.sampleRate * 0.25;
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      this.ctx = null;
    }
  }

  tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
    if (!this.ctx) return;
    try {
      const t0 = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch { /* silence is fine */ }
  }

  noise(dur, vol = 0.25, filterFreq = 1200, delay = 0) {
    if (!this.ctx || !this.noiseBuf) return;
    try {
      const t0 = this.ctx.currentTime + delay;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = filterFreq;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(filter).connect(gain).connect(this.ctx.destination);
      src.start(t0);
      src.stop(t0 + dur + 0.02);
    } catch { /* silence is fine */ }
  }

  punch() { this.noise(0.09, 0.3, 900); this.tone(160, 0.1, 'sine', 0.35, 60); }
  kick() { this.noise(0.13, 0.35, 600); this.tone(110, 0.14, 'sine', 0.4, 45); }
  block() { this.tone(1250, 0.06, 'square', 0.1, 900); this.noise(0.05, 0.12, 4000); }
  specialHit() {
    this.noise(0.3, 0.4, 1800);
    this.tone(220, 0.3, 'sawtooth', 0.22, 55);
    this.tone(880, 0.18, 'sine', 0.16, 1760, 0.02);
  }
  jump() { this.tone(300, 0.12, 'sine', 0.08, 520); }
  select() { this.tone(660, 0.07, 'square', 0.1); this.tone(990, 0.09, 'square', 0.1, null, 0.07); }
  confirm() { this.tone(523, 0.1, 'square', 0.12); this.tone(784, 0.14, 'square', 0.12, null, 0.09); }
  bell() { this.tone(1175, 0.5, 'sine', 0.2); this.tone(1568, 0.4, 'sine', 0.12, null, 0.05); }
  ko() {
    this.noise(0.5, 0.5, 500);
    this.tone(90, 0.5, 'sine', 0.5, 30);
    this.tone(180, 0.3, 'sawtooth', 0.2, 40, 0.05);
  }
}
