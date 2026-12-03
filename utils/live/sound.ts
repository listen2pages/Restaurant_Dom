'use client';

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctx();
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playTone(freq: number, startOffset: number, duration: number, volume = 0.14, type: OscillatorType = 'sine') {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Audio playback may be restricted until user interaction.
  }
}

/** Crisp 3-note ascending chime for new incoming kitchen orders. */
export function playNewOrderChime() {
  playTone(587.33, 0, 0.22, 0.15, 'triangle'); // D5
  playTone(783.99, 0.12, 0.24, 0.15, 'triangle'); // G5
  playTone(1046.5, 0.24, 0.38, 0.16, 'sine'); // C6
}

/** Distinct double-ping alert when a table calls the waiter. */
export function playWaiterCallChime() {
  playTone(880, 0, 0.18, 0.14, 'sine'); // A5
  playTone(1174.66, 0.16, 0.3, 0.14, 'sine'); // D6
}

/** Soft descending chime when a table asks for the bill. */
export function playBillRequestChime() {
  playTone(783.99, 0, 0.2, 0.13, 'sine'); // G5
  playTone(659.25, 0.16, 0.3, 0.13, 'sine'); // E5
}
