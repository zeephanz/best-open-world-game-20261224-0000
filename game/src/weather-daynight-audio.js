// Living sky: a day/night cycle, drifting weather with real wind, and a
// fully synthesized soundtrack — no audio files, no network.
export function createWeather() {
  return { kind:'clear', t:55, windX:0.35, windY:0.08, dayT:0.34, // 0 dawn … 0.5 dusk … 1 dawn
    rain: [], birds: Array.from({length:14}, (_, i) => ({ x:Math.random()*4400, y:Math.random()*3200, p:i*1.7 })) };
}
const KINDS = ['clear','clear','breeze','rain','clear','storm','breeze'];
export function updateDayNightWeather(G, dt) {
  const w = G.weather;
  if (!G.shot) w.dayT = (w.dayT + dt / 420) % 1; // a seven-minute day
  w.t -= dt;
  if (w.t <= 0 && !G.shot) {
    w.kind = KINDS[Math.floor(Math.random() * KINDS.length)];
    w.t = 45 + Math.random() * 55;
    const a = Math.random() * Math.PI * 2, str = w.kind === 'storm' ? 1.5 : w.kind === 'breeze' ? 0.9 : 0.4;
    w.windX = Math.cos(a) * str; w.windY = Math.sin(a) * str * 0.5;
    if (w.kind === 'storm') G.toast('⛈ A storm rolls over the isles — gliders beware');
    if (w.kind === 'rain') G.toast('🌧 Rain over the cloud sea');
  }
  for (const b of w.birds) {
    b.x += (26 + w.windX * 30) * dt; b.y += Math.sin(G.time * 0.7 + b.p) * 9 * dt;
    if (b.x > 4500) { b.x = -60; b.y = Math.random() * 3200; }
  }
}
export const daylight = w => { // 1 at noon, 0 at midnight
  const s = Math.sin(w.dayT * Math.PI * 2 - Math.PI / 2) * -1; // dayT .25 = noon-ish
  return Math.max(0, Math.min(1, 0.5 + Math.cos((w.dayT - 0.25) * Math.PI * 2) * 0.62));
};
export function skyPalette(w) {
  const d = daylight(w);
  const mix = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * d));
  const top = mix([10,18,48], [62,140,220]), mid = mix([24,36,82], [140,200,245]), low = mix([52,52,104], [255,236,200]);
  const css = c => `rgb(${c[0]},${c[1]},${c[2]})`;
  return { top:css(top), mid:css(mid), low:css(low), d, night: 1 - d };
}
// ---- synthesized audio -------------------------------------------------
let AC = null, musicTimer = null, muted = false;
export function initAudio() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  const scale = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
  let step = 0;
  const pluck = (f, t, vol, dur, type='triangle') => {
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur);
  };
  musicTimer = setInterval(() => {
    if (muted || !AC) return;
    const t = AC.currentTime + 0.05;
    const chord = [0, 3, 4, 2][Math.floor(step / 8) % 4];
    if (step % 8 === 0) pluck(scale[chord] / 2, t, 0.055, 3.4, 'sine');
    if (step % 2 === 0) pluck(scale[(chord + [0,2,4,7,4,2][step % 6]) % 8] * (step % 16 < 8 ? 1 : 2), t, 0.032, 1.6);
    step++;
  }, 430);
}
export function toggleMute() { muted = !muted; return muted; }
export function playSfx(kind) {
  if (!AC || muted) return;
  const t = AC.currentTime;
  const tone = (f0, f1, dur, vol, type='triangle') => {
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur);
  };
  const noise = (dur, vol, freq) => {
    const buf = AC.createBuffer(1, AC.sampleRate * dur, AC.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
    const src = AC.createBufferSource(); src.buffer = buf;
    const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = AC.createGain(); g.gain.value = vol;
    src.connect(f).connect(g).connect(AC.destination); src.start(t);
  };
  ({ swing:() => noise(0.14, 0.10, 1800), hit:() => tone(220, 90, 0.14, 0.14, 'square'),
     hurt:() => tone(320, 140, 0.2, 0.13, 'sawtooth'), shot:() => noise(0.16, 0.07, 3200),
     zap:() => tone(1400, 220, 0.22, 0.09, 'sawtooth'), slam:() => tone(90, 38, 0.5, 0.3, 'sine'),
     bell:() => { tone(880, 876, 1.4, 0.10, 'sine'); tone(1318, 1312, 1.1, 0.05, 'sine'); },
     coin:() => { tone(1180, 1180, 0.09, 0.08, 'square'); setTimeout(() => tone(1560, 1560, 0.16, 0.08, 'square'), 70); },
     level:() => [523,659,784,1046].forEach((f, i) => setTimeout(() => tone(f, f, 0.5, 0.10), i * 110)),
     quest:() => [392,523,659].forEach((f, i) => setTimeout(() => tone(f, f, 0.55, 0.10), i * 120)),
     glide:() => noise(0.5, 0.06, 700), land:() => noise(0.12, 0.08, 400),
     drink:() => tone(500, 900, 0.25, 0.07), boss:() => tone(110, 55, 1.4, 0.24, 'sawtooth'),
     discover:() => [659, 880].forEach((f, i) => setTimeout(() => tone(f, f, 0.7, 0.09, 'sine'), i * 140)),
  }[kind] || (() => {}))();
}
