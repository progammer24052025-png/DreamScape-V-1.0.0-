/**
 * DreamScape — tiny synth sound engine (no audio files, works offline).
 */

type Note = { freq: number; start: number; duration: number; gain: number; type: OscillatorType };

const PATCHES: Record<string, Note[]> = {
  tap: [{ freq: 620, start: 0, duration: 0.09, gain: 0.05, type: 'sine' }],
  place: [
    { freq: 330, start: 0, duration: 0.12, gain: 0.06, type: 'triangle' },
    { freq: 494, start: 0.05, duration: 0.16, gain: 0.04, type: 'sine' },
  ],
  care: [
    { freq: 523, start: 0, duration: 0.12, gain: 0.05, type: 'sine' },
    { freq: 659, start: 0.08, duration: 0.14, gain: 0.05, type: 'sine' },
    { freq: 784, start: 0.16, duration: 0.24, gain: 0.04, type: 'sine' },
  ],
  discover: [
    { freq: 392, start: 0, duration: 0.16, gain: 0.05, type: 'triangle' },
    { freq: 587, start: 0.1, duration: 0.18, gain: 0.05, type: 'triangle' },
    { freq: 880, start: 0.22, duration: 0.4, gain: 0.04, type: 'sine' },
  ],
  reward: [
    { freq: 659, start: 0, duration: 0.14, gain: 0.05, type: 'sine' },
    { freq: 988, start: 0.12, duration: 0.3, gain: 0.04, type: 'sine' },
  ],
};

export type SoundName = keyof typeof PATCHES;

let context: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (context) return context;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  context = new Ctor();
  return context;
}

export function playSound(name: SoundName, enabled: boolean) {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    void ctx.resume();
  }
  const now = ctx.currentTime;
  PATCHES[name].forEach((note) => {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = note.type;
    oscillator.frequency.setValueAtTime(note.freq, now + note.start);
    gain.gain.setValueAtTime(0.0001, now + note.start);
    gain.gain.exponentialRampToValueAtTime(note.gain, now + note.start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + note.start + note.duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(now + note.start);
    oscillator.stop(now + note.start + note.duration + 0.02);
  });
}
