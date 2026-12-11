/**
 * YOGESHWARI DAIRY ERP - SYNTHETIC AUDIO FEEDBACK UTILITIES
 * Pure Web Audio API synthetic beeps with zero external assets or MP3 dependencies.
 * Handles mobile/browser autoplay restrictions by unlocking AudioContext on user gesture
 * and awaiting ctx.resume() before scheduling tones when suspended.
 */

let audioCtx: AudioContext | null = null;
let hasUserInteracted = false;
let lastBeepAt = 0;

function getRawAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
}

/**
 * Unlocks AudioContext upon user interaction (e.g., tapping Scan button, clicking, typing).
 * Crucial on Mobile Chrome / Android WebView / iOS Safari so async camera callbacks can beep.
 */
export function unlockAudioFeedback(): void {
  hasUserInteracted = true;
  try {
    const ctx = getRawAudioContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    // Play a tiny silent buffer on first unlock for strict iOS/Android WebViews
    if (ctx.state === 'running') {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    }
  } catch {
    // Ignore audio context unlock errors
  }
}

// Automatically unlock audio on first user gesture anywhere in the app
if (typeof window !== 'undefined') {
  const handleFirstGesture = () => {
    unlockAudioFeedback();
    window.removeEventListener('pointerdown', handleFirstGesture);
    window.removeEventListener('touchstart', handleFirstGesture);
    window.removeEventListener('keydown', handleFirstGesture);
    window.removeEventListener('click', handleFirstGesture);
  };
  window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
  window.addEventListener('touchstart', handleFirstGesture, { passive: true });
  window.addEventListener('keydown', handleFirstGesture, { passive: true });
  window.addEventListener('click', handleFirstGesture, { passive: true });
}

function runWithRunningContext(fn: (ctx: AudioContext) => void): void {
  try {
    const ctx = getRawAudioContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      void ctx.resume().then(() => {
        fn(ctx);
      }).catch(() => {});
    } else {
      fn(ctx);
    }
  } catch {
    // Ignore audio autoplay restrictions
  }
}

/**
 * Crisp, loud POS barcode scanner beep (2000Hz crisp tone, 110ms) + light haptic buzz.
 * Works reliably on mobile speakers, desktop speakers, and Capacitor Android WebView.
 */
export function playBeepSound(): void {
  const nowMs = Date.now();
  if (nowMs - lastBeepAt < 120) return;
  lastBeepAt = nowMs;

  if (hasUserInteracted && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(55);
    } catch {
      // Ignore vibration errors
    }
  }

  runWithRunningContext((ctx) => {
    const now = ctx.currentTime;
    const duration = 0.11;

    // Primary crisp POS scanner beep (2000 Hz)
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(2000, now);
    osc.frequency.setValueAtTime(2200, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.45, now + 0.008);
    gain.gain.setValueAtTime(0.42, now + 0.07);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  });
}

/**
 * Pleasant 2-tone chime (523.25Hz -> 659.25Hz) for sale completion / success
 */
export function playSuccessChime(): void {
  runWithRunningContext((ctx) => {
    const now = ctx.currentTime;

    // First tone (C5)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, now);
    gain1.gain.setValueAtTime(0.2, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.15);

    // Second tone (E5)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(659.25, now + 0.08);
    gain2.gain.setValueAtTime(0.22, now + 0.08);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.08);
    osc2.stop(now + 0.3);
  });
}

/**
 * Soft low-pitch alert tone (330Hz) for stock alert or cancel
 */
export function playWarningBeep(): void {
  runWithRunningContext((ctx) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(330, now);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.18);
  });
}
