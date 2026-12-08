// Tiny WebAudio sound effects: no audio files, just oscillator blips shaped
// per event. The context is created lazily on the first user gesture, and
// every call is safe before that (silent) or if WebAudio is unavailable.

export function createSfx() {
  let ctx = null;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function blip(freqA, freqB, seconds, type = 'square', gain = 0.05) {
    const ac = ensure();
    if (!ac) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqA, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqB), t + seconds);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    osc.connect(amp).connect(ac.destination);
    osc.start(t);
    osc.stop(t + seconds);
  }

  return {
    unlock: ensure,
    flipper: () => blip(220, 90, 0.06, 'square', 0.03),
    bumper: () => blip(660, 330, 0.09, 'square', 0.06),
    sling: () => blip(330, 180, 0.06, 'square', 0.04),
    lane: () => blip(880, 880, 0.07, 'sine', 0.06),
    spinner: () => blip(1200, 900, 0.04, 'sine', 0.03),
    ramp: () => { blip(440, 880, 0.18, 'sawtooth', 0.04); },
    lock: () => { blip(520, 520, 0.08, 'square', 0.05); setTimeout(() => blip(780, 780, 0.1, 'square', 0.05), 70); },
    jackpot: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, f, 0.16, 'square', 0.06), i * 90)); },
    gate: () => { blip(392, 392, 0.1, 'sine', 0.06); setTimeout(() => blip(587, 587, 0.14, 'sine', 0.06), 100); },
    plunger: () => blip(140, 420, 0.16, 'sawtooth', 0.05),
    drain: () => blip(300, 60, 0.35, 'sawtooth', 0.05),
    tilt: () => blip(160, 40, 0.5, 'sawtooth', 0.08),
    nudge: () => blip(120, 80, 0.05, 'square', 0.04),
  };
}
