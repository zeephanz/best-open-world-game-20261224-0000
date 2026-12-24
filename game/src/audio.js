// Procedural WebAudio: soft vale ambience, pickup chimes and quest fanfares. No audio files.
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambientTimer = 0;
  }

  ensure() {
    if (this.ctx || typeof window === 'undefined') return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.startWind();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  startWind() {
    const ctx = this.ctx;
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer; src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 420;
    const gain = ctx.createGain(); gain.gain.value = 0.05;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain); lfoGain.connect(gain.gain);
    src.connect(filter); filter.connect(gain); gain.connect(this.master);
    src.start(); lfo.start();
  }

  tone(freq, dur = 0.25, type = 'sine', vol = 0.16, delay = 0, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain); gain.connect(this.master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  pickup() { this.tone(1180, 0.22, 'sine', 0.14); this.tone(1760, 0.3, 'sine', 0.1, 0.07); }
  discover() { [523, 659, 784].forEach((f, i) => this.tone(f, 0.5, 'triangle', 0.13, i * 0.11)); }
  questDone() { [392, 523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.65, 'triangle', 0.15, i * 0.13)); }
  talk() { this.tone(660, 0.12, 'triangle', 0.08); this.tone(880, 0.14, 'triangle', 0.07, 0.09); }
  splash() { this.tone(300, 0.3, 'sine', 0.06, 0, 140); }
  cartBell() { this.tone(1568, 0.5, 'sine', 0.1); this.tone(2093, 0.4, 'sine', 0.06, 0.05); }

  // Gentle pentatonic plucks and distant gull cries while exploring.
  ambientTick(dt) {
    if (!this.ctx || this.muted) return;
    this.ambientTimer -= dt;
    if (this.ambientTimer > 0) return;
    this.ambientTimer = 2.6 + Math.random() * 3.4;
    const scale = [392, 440, 523, 587, 659, 784];
    const note = scale[Math.floor(Math.random() * scale.length)];
    this.tone(note, 1.4, 'triangle', 0.045);
    this.tone(note * 2, 0.9, 'sine', 0.018, 0.04);
    if (Math.random() < 0.22) this.tone(1450, 0.34, 'sine', 0.025, 0.5, 980);
  }
}
