/**
 * PairVault Tactile Acoustic Engine
 * Japanese minimalist sound design inspired by Dieter Rams hardware, ceramic tiles,
 * wooden marimba pebbles, and real vintage cash-register mechanics.
 *
 * Hierarchy (zero clash via semantic timestamp priority):
 *  1. playTapClick()       — Subtle matte ceramic micro-tick for everyday buttons & cards
 *  2. playPrimaryPress()   — Deeper matte mechanical thock for primary CTA actions
 *  3. playToggleSwitch()   — Two-tone precision switch for tabs, spaces, dark/privacy toggles
 *  4. playNumpadKey()      — Organic mechanical calculator key click with subtle pitch variation
 *  5. playPebblePop()      — Warm pentatonic wood/marimba pebble pop for chips & categories
 *  6. playSaveChime()      — Tactile click + shimmering warm Apple-Pay-like confirmation chime
 *  7. playDepositPop()     — Real MotionElements Cash-Register "Cha-Ching!" (./sfx-kaching.mp3)
 *  8. playGoalCelebrate()  — Real Cash-Register "Cha-Ching!" + warm ascending celebratory chord
 *  9. playSoftDelete()     — Gentle muted downward low-pass breath for deletions
 */

const STORAGE_KEY = 'pairvault_sound_enabled';
const KACHING_SFX_URL = './sfx-kaching.mp3';

let audioCtx: AudioContext | null = null;
let kachingAudio: HTMLAudioElement | null = null;
let lastSemanticSfxAt = 0;

function readInitialEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === null ? true : saved === 'true';
  } catch {
    return true;
  }
}

let soundEnabled = readInitialEnabled();

function getKachingAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!kachingAudio) {
    kachingAudio = new Audio(KACHING_SFX_URL);
    kachingAudio.preload = 'auto';
    kachingAudio.volume = 0.65;
  }
  return kachingAudio;
}

if (typeof window !== 'undefined') {
  getKachingAudio();
}

export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(enabled));
    } catch {
      // Ignore storage quota errors
    }
  }
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

function markSemanticSfx() {
  lastSemanticSfxAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
}

function pulseHaptic(ms = 5) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(ms);
    } catch {
      // Unsupported on iOS Safari — silently ignore
    }
  }
}

function getCtx(): AudioContext | null {
  if (!soundEnabled || typeof window === 'undefined') return null;
  try {
    if (!audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
  type: OscillatorType = 'sine',
  endFreq?: number
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq && endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + Math.min(0.008, duration * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.015);
}

function playFilteredBurst(
  ctx: AudioContext,
  durationSec: number,
  centerFreq: number,
  q: number,
  peakGain: number,
  decayRatio = 0.28
) {
  const now = ctx.currentTime;
  const bufSize = Math.max(16, Math.floor(ctx.sampleRate * durationSec));
  const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * decayRatio));
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buf;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(centerFreq, now);
  filter.Q.setValueAtTime(q, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(peakGain, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
}

/** 1. Matte ceramic micro-tick for everyday buttons, cards, calendar cells, modal controls */
export function playTapClick() {
  const ctx = getCtx();
  if (!ctx) return;
  markSemanticSfx();
  // Soft resonant pitch drop + feather-light crisp contact tick
  playTone(ctx, 680, 0, 0.022, 0.045, 'sine', 300);
  playFilteredBurst(ctx, 0.012, 2600, 2.2, 0.055, 0.25);
  pulseHaptic(4);
}

/** 2. Deeper matte mechanical key press for primary dark CTA buttons */
export function playPrimaryPress() {
  const ctx = getCtx();
  if (!ctx) return;
  markSemanticSfx();
  playTone(ctx, 440, 0, 0.032, 0.075, 'triangle', 190);
  playTone(ctx, 920, 0.002, 0.018, 0.03, 'sine', 520);
  playFilteredBurst(ctx, 0.016, 1900, 1.8, 0.07, 0.3);
  pulseHaptic(8);
}

/** 3. Crisp precision toggle switch for nav tabs, space switcher, dark/privacy mode */
export function playToggleSwitch(forward = true) {
  const ctx = getCtx();
  if (!ctx) return;
  markSemanticSfx();
  if (forward) {
    playTone(ctx, 510, 0, 0.028, 0.055, 'sine', 740);
    playTone(ctx, 1020, 0.012, 0.026, 0.022, 'triangle', 1240);
    playFilteredBurst(ctx, 0.01, 3000, 2.5, 0.045, 0.22);
  } else {
    playTone(ctx, 690, 0, 0.03, 0.052, 'sine', 450);
    playFilteredBurst(ctx, 0.01, 2100, 2.2, 0.04, 0.22);
  }
  pulseHaptic(6);
}

/** 4. Mechanical Braun-style calculator key press with subtle organic pitch variation */
export function playNumpadKey(key: string) {
  const ctx = getCtx();
  if (!ctx) return;
  markSemanticSfx();

  if (key === 'DEL') {
    playTone(ctx, 360, 0, 0.035, 0.06, 'sine', 210);
    playFilteredBurst(ctx, 0.014, 1500, 1.8, 0.045, 0.28);
    pulseHaptic(5);
    return;
  }

  if (key === '+' || key === '-') {
    playTone(ctx, 620, 0, 0.032, 0.058, 'triangle', 820);
    playFilteredBurst(ctx, 0.011, 2800, 2.4, 0.045, 0.22);
    pulseHaptic(6);
    return;
  }

  // Slight musical lift across 0-9 so typing an amount feels organically tactile
  const digit = Number(key);
  const ratio = Number.isNaN(digit) ? 1 : 0.94 + (digit % 10) * 0.016;
  playTone(ctx, 560 * ratio, 0, 0.026, 0.06, 'sine', 290 * ratio);
  playFilteredBurst(ctx, 0.011, 2400 * ratio, 2.4, 0.055, 0.24);
  pulseHaptic(5);
}

const PENTATONIC_HZ = [523.25, 587.33, 659.25, 783.99, 880.0];

/** 5. Warm marimba / wood pebble pop for quick-amount chips, categories, reactions */
export function playPebblePop(step = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  markSemanticSfx();
  const baseFreq = PENTATONIC_HZ[Math.abs(step) % PENTATONIC_HZ.length];
  playTone(ctx, baseFreq * 0.92, 0, 0.075, 0.075, 'sine', baseFreq * 1.04);
  playTone(ctx, baseFreq * 2, 0, 0.035, 0.018, 'triangle');
  playFilteredBurst(ctx, 0.01, 2700, 2.6, 0.038, 0.2);
  pulseHaptic(6);
}

/** 6. Gentle muted low-pass breath when deleting or removing an item */
export function playSoftDelete() {
  const ctx = getCtx();
  if (!ctx) return;
  markSemanticSfx();
  playTone(ctx, 310, 0, 0.065, 0.065, 'sine', 165);
  playFilteredBurst(ctx, 0.02, 1100, 1.4, 0.035, 0.35);
  pulseHaptic(7);
}

/** Synthesized cash-register fallback in case offline before ./sfx-kaching.mp3 is cached */
function playSynthKaChing() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  playFilteredBurst(ctx, 0.045, 2400, 2.5, 0.2, 0.25);

  const bell = (start: number, freqs: number[], vol: number, dur: number) => {
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(vol / (idx + 1), start + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur / (idx * 0.4 + 1));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    });
  };

  bell(now + 0.045, [1567.98, 3135.96, 4703.9], 0.13, 0.34);
  bell(now + 0.115, [2093.0, 4186.01, 6279.0], 0.16, 0.7);
}

/** 7. Crisp click attack + warm Apple-Pay-like two-note chime when saving entries or updates */
export function playSaveChime() {
  const ctx = getCtx();
  if (!ctx) return;
  markSemanticSfx();
  playFilteredBurst(ctx, 0.012, 2600, 2.2, 0.045, 0.25);
  playTone(ctx, 523.25, 0, 0.18, 0.09, 'sine');
  playTone(ctx, 783.99, 0.075, 0.29, 0.105, 'sine');
  playTone(ctx, 1567.98, 0.075, 0.22, 0.026, 'triangle');
  pulseHaptic(10);
}

/** 8. Real Cash-Register "Cha-Ching!" SFX when saving money into a Dream Goal or Payday routine */
export function playDepositPop() {
  if (!soundEnabled || typeof window === 'undefined') return;
  markSemanticSfx();
  pulseHaptic(14);
  const audio = getKachingAudio();
  if (!audio) {
    playSynthKaChing();
    return;
  }

  try {
    audio.volume = 0.65;
    audio.currentTime = 0;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        playSynthKaChing();
      });
    }
  } catch {
    playSynthKaChing();
  }
}

/** 9. Real Cash-Register "Cha-Ching!" + warm celebratory chord when a Dream Goal hits 100% */
export function playGoalCelebrate() {
  if (!soundEnabled || typeof window === 'undefined') return;
  playDepositPop();
  const ctx = getCtx();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1174.66];
  notes.forEach((n, i) => {
    playTone(ctx, n, 0.24 + i * 0.075, 0.55, 0.065, 'sine');
  });
}

/**
 * Global zero-boilerplate tactile feedback delegation.
 * Runs in the bubbling phase on `document` (strictly AFTER React 18's #root onClick handlers),
 * so if a component already fired a bespoke semantic SFX, this listener skips cleanly with zero overlap.
 */
export function installGlobalTactileSound(): () => void {
  if (typeof document === 'undefined') return () => {};

  const INTERACTIVE_SELECTOR =
    'button, a, [role="button"], [role="tab"], [role="switch"], summary, input[type="checkbox"], input[type="radio"]';

  const onDocumentClick = (e: MouseEvent) => {
    if (!soundEnabled) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    // Skip if a bespoke semantic sound already fired during this click
    if (now - lastSemanticSfxAt < 85) return;

    const rawTarget = e.target as HTMLElement | null;
    if (!rawTarget || typeof rawTarget.closest !== 'function') return;

    const el = rawTarget.closest(INTERACTIVE_SELECTOR) as HTMLElement | null;
    if (!el) return;
    if ((el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true') return;

    const explicit = el.getAttribute('data-sfx');
    if (explicit === 'none') return;
    if (explicit === 'pop') {
      playPebblePop(0);
      return;
    }
    if (explicit === 'switch') {
      playToggleSwitch(true);
      return;
    }
    if (explicit === 'primary') {
      playPrimaryPress();
      return;
    }

    // Auto-classify by semantic role & styling for crisp, cohesive tactile feel
    const role = el.getAttribute('role');
    const inNav = Boolean(el.closest('nav'));
    if (role === 'tab' || role === 'switch' || inNav || el.tagName === 'INPUT') {
      playToggleSwitch(true);
      return;
    }

    const cls = typeof el.className === 'string' ? el.className : '';
    if (cls.includes('bg-charcoal-900') || cls.includes('bg-sage-600')) {
      playPrimaryPress();
      return;
    }

    playTapClick();
  };

  document.addEventListener('click', onDocumentClick, false);
  return () => {
    document.removeEventListener('click', onDocumentClick, false);
  };
}
