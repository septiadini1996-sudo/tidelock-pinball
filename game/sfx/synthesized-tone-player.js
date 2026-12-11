// Synthesized tones, no audio assets: one oscillator sweep per
// effect through a short gain envelope.
export function createTonePlayer() {
  let context = null;
  function unlock() {
    if (context) {
      if (context.state === 'suspended') context.resume();
      return context;
    }
    try {
      context = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      context = null;
    }
    return context;
  }
  function tone(fromHz, toHz, seconds, type = 'square', gain = 0.05) {
    const audio = unlock();
    if (!audio) return;
    const start = audio.currentTime;
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(fromHz, start);
    oscillator.frequency.exponentialRampToValueAtTime(
      Math.max(30, toHz), start + seconds,
    );
    envelope.gain.setValueAtTime(gain, start);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(envelope).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds);
  }
  return { unlock, tone };
}
