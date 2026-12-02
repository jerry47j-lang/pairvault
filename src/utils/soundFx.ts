/**
 * Ultra-refined, zero-dependency Web Audio API tactile sound synthesizer.
 * Features a crisp vintage cash-register "Ka-Ching!" bell when saving money into dreams,
 * warm chime on ledger saves, and celebratory chord at 100% completion.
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
  type: OscillatorType = 'sine'
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** 1. Warm Apple-Pay-like two-note chime when saving an entry or updating balance */
export function playSaveChime() {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, 523.25, 0, 0.18, 0.09, 'sine');
  playTone(ctx, 783.99, 0.08, 0.28, 0.1, 'sine');
  playTone(ctx, 1567.98, 0.08, 0.22, 0.025, 'triangle');
}

/** 2. Crisp Vintage Mechanical Cash-Register "Ka-Ching!" when saving money into a Dream Goal */
export function playDepositPop() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Mechanical cash-drawer "Ka-" click (filtered short noise burst)
  const bufSize = Math.floor(ctx.sampleRate * 0.045);
  const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.25));
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buf;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(2400, now);
  filter.Q.setValueAtTime(2.5, now);

  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.2, now);
  nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

  noise.connect(filter);
  filter.connect(nGain);
  nGain.connect(ctx.destination);
  noise.start(now);

  // Classic metallic cash-register twin bell "-CHING!"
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

/** 3. Lush celebratory cash-register + warm chord when a Dream Goal hits 100% completion */
export function playGoalCelebrate() {
  const ctx = getCtx();
  if (!ctx) return;
  playDepositPop();
  const notes = [523.25, 659.25, 783.99, 1046.5, 1174.66];
  notes.forEach((n, i) => {
    playTone(ctx, n, 0.16 + i * 0.075, 0.55, 0.07, 'sine');
  });
}
