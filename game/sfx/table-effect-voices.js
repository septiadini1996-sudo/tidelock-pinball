const VOICES = {
  flipper: [220, 90, .06, 'square', .03], bumper: [660, 330, .09, 'square', .06],
  sling: [330, 180, .06, 'square', .04], lane: [880, 880, .07, 'sine', .06],
  spinner: [1200, 900, .04, 'sine', .03], ramp: [440, 880, .18, 'sawtooth', .04],
  plunger: [140, 420, .16, 'sawtooth', .05], drain: [300, 60, .35, 'sawtooth', .05],
  tilt: [160, 40, .5, 'sawtooth', .08], nudge: [120, 80, .05, 'square', .04],
};
export function tableVoices(tone) {
  const voices = {};
  for (const [name, args] of Object.entries(VOICES)) voices[name] = () => tone(...args);
  const later = (hz, ms, type = 'square') => setTimeout(() => tone(hz, hz, .14, type, .05), ms);
  voices.lock = () => { tone(520, 520, .08, 'square', .05); later(780, 70); };
  voices.gate = () => { tone(392, 392, .1, 'sine', .06); later(587, 100, 'sine'); };
  voices.jackpot = () => [523, 659, 784, 1046].forEach((hz, i) => later(hz, 90 * i));
  return voices;
}
