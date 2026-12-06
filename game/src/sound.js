// Sound, synthesised, no audio files: a soft click for a step, a bright two-note chime for a
// pickup, a low thunk for the lock, and a warm rising chord when the lamp catches. Everything
// is an oscillator through a gain envelope, created lazily on the first user gesture so the
// browser's autoplay rules are never in the way.

export function createSound() {
  let audio = null;

  function context() {
    if (audio !== null) return audio;
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      audio = new Ctor();
    } catch {
      return null;
    }
    return audio;
  }

  function tone(freq, start, length, type, volume) {
    const ctx = context();
    if (ctx === null) return;
    try {
      if (ctx.state === 'suspended') void ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, ctx.currentTime + start);
      gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + length + 0.05);
    } catch {
      // Sound is garnish: a failure here never stops the game.
    }
  }

  return {
    step() {
      tone(180, 0, 0.07, 'sine', 0.03);
    },
    pickup() {
      tone(660, 0, 0.14, 'triangle', 0.08);
      tone(990, 0.09, 0.2, 'triangle', 0.08);
    },
    locked() {
      tone(140, 0, 0.12, 'square', 0.05);
      tone(110, 0.1, 0.14, 'square', 0.05);
    },
    unlock() {
      tone(330, 0, 0.1, 'triangle', 0.07);
      tone(494, 0.08, 0.16, 'triangle', 0.07);
    },
    lamp() {
      tone(392, 0, 0.3, 'sine', 0.09);
      tone(494, 0.12, 0.3, 'sine', 0.09);
      tone(587, 0.24, 0.5, 'sine', 0.09);
    },
  };
}
