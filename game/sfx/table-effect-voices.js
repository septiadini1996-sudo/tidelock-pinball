// Table effect voices: flipper snap, bumper thock, lane chime,
// ramp rise, lock clunk, jackpot arpeggio and the drain fall.
export function tableVoices(tone) {
  return {
    flipper: () => tone(220, 90, 0.06, 'square', 0.03),
    bumper: () => tone(660, 330, 0.09, 'square', 0.06),
    sling: () => tone(330, 180, 0.06, 'square', 0.04),
    lane: () => tone(880, 880, 0.07, 'sine', 0.06),
    spinner: () => tone(1200, 900, 0.04, 'sine', 0.03),
    ramp: () => tone(440, 880, 0.18, 'sawtooth', 0.04),
    lock: () => {
      tone(520, 520, 0.08, 'square', 0.05);
      setTimeout(() => tone(780, 780, 0.1, 'square', 0.05), 70);
    },
    jackpot: () => {
      [523, 659, 784, 1046].forEach((hz, i) => {
        setTimeout(() => tone(hz, hz, 0.16, 'square', 0.06), 90 * i);
      });
    },
    gate: () => {
      tone(392, 392, 0.1, 'sine', 0.06);
      setTimeout(() => tone(587, 587, 0.14, 'sine', 0.06), 100);
    },
    plunger: () => tone(140, 420, 0.16, 'sawtooth', 0.05),
    drain: () => tone(300, 60, 0.35, 'sawtooth', 0.05),
    tilt: () => tone(160, 40, 0.5, 'sawtooth', 0.08),
    nudge: () => tone(120, 80, 0.05, 'square', 0.04),
  };
}
