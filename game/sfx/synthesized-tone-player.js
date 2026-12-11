export function createTonePlayer() {
  let context = null;
  function unlock() {
    if (!context) {
      try { context = new (window.AudioContext || window.webkitAudioContext)(); }
      catch { context = null; }
    }
    if (context?.state === 'suspended') context.resume();
    return context;
  }
  function tone(fromHz, toHz, seconds, type = 'square', gain = 0.05) {
    const audio = unlock();
    if (!audio) return;
    const start = audio.currentTime;
    const osc = audio.createOscillator(), env = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(fromHz, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, toHz), start + seconds);
    env.gain.setValueAtTime(gain, start);
    env.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(env).connect(audio.destination);
    osc.start(start); osc.stop(start + seconds);
  }
  return { unlock, tone };
}
