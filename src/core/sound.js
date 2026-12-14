let ctx = null;
let enabled = true, volume = 0.6, hapticsOn = true;

export function configureSound(o) {
  if ('enabled' in o) enabled = !!o.enabled;
  if ('volume' in o) volume = Math.min(1, Math.max(0, Number(o.volume) || 0));
  if ('haptics' in o) hapticsOn = !!o.haptics;
}

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.2, slideTo) {
  const c = ctx, t0 = c.currentTime + at;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * volume), t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(c.destination);
  o.start(t0); o.stop(t0 + dur + 0.03);
}

const SFX = {
  click: () => tone(560, 0, 0.05, 'triangle', 0.12),
  select: () => tone(740, 0, 0.07, 'triangle', 0.14),
  move: () => tone(240, 0, 0.1, 'triangle', 0.26, 150),
  capture: () => { tone(190, 0, 0.13, 'square', 0.12, 90); tone(330, 0.05, 0.1, 'triangle', 0.18); },
  king: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.07, 0.2, 'triangle', 0.17)),
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.09, 0.24, 'triangle', 0.18)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, i * 0.12, 0.26, 'sine', 0.18)),
  draw: () => { tone(440, 0, 0.18, 'sine', 0.16); tone(440, 0.2, 0.18, 'sine', 0.16); },
  error: () => tone(160, 0, 0.14, 'square', 0.1, 120),
};

export function playSfx(name) {
  if (!enabled || volume <= 0 || !SFX[name]) return;
  if (!audio()) return;
  try { SFX[name](); } catch { /* ignore */ }
}

export function vibrate(pattern = 12) {
  if (!hapticsOn || typeof navigator === 'undefined' || !navigator.vibrate) return;
  try { navigator.vibrate(pattern); } catch { /* ignore */ }
}
