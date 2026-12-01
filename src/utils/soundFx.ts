/**
 * Ultra-refined, zero-dependency Web Audio API tactile sound synthesizer.
 * Inspired by Apple Pay & MUJI calm chimes — warm, subtle, never annoying.
 * Triggered ONLY on meaningful rewarding moments (save, deposit, 100% goal).
 */

let audioCtx: AudioContext | null = null;
let soundEnabled = true;

export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled;
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

function getCtx(): AudioContext | null {
  if (!soundEnabled || typeof window === 'undefined') return null;
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  peakGain: number,
  type: OscillatorType = 'sine'
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** 1. Warm Apple-Pay-like two-note chime when saving an entry or aligning balance */
export function playSaveChime() {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, 523.25, 0, 0.18, 0.09, 'sine'); // C5
  playTone(ctx, 783.99, 0.08, 0.28, 0.1, 'sine'); // G5
  playTone(ctx, 1567.98, 0.08, 0.22, 0.025, 'triangle'); // subtle harmonic shimmer
}

/** 2. Uplifting crystal-drop arpeggio when depositing into a Dream Goal or Daily Micro-Win */
export function playDepositPop() {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, 587.33, 0, 0.16, 0.08, 'sine'); // D5
  playTone(ctx, 739.99, 0.07, 0.2, 0.085, 'sine'); // F#5
  playTone(ctx, 880.0, 0.14, 0.34, 0.1, 'sine'); // A5
}

/** 3. Lush warm chord when a Dream Goal hits 100% completion */
export function playGoalCelebrate() {
  const ctx = getCtx();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1174.66]; // C5 E5 G5 C6 D6
  notes.forEach((n, i) => {
    playTone(ctx, n, i * 0.075, 0.55, 0.075, 'sine');
  });
}
