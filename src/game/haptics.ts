/**
 * Safe browser Vibration API helper for mobile tactile feedback.
 * Silently no-ops on browsers/devices without haptic support (e.g. iOS Safari or desktop).
 */
function vibrate(pattern: number | number[]): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore restricted/unsupported vibration calls
  }
}

/** Crisp micro-vibration when touching gameplay controls (Saltar, Escupir, Embestir). */
export function hapticTap(): void {
  vibrate(12);
}

/** Slightly firmer pulse when executing an embestida/ram dash. */
export function hapticRam(): void {
  vibrate(24);
}

/** Celebratory double-pulse on a successful parry! */
export function hapticParry(): void {
  vibrate([20, 22, 28]);
}

/** Medium impact vibration when the golden shield absorbs a hit. */
export function hapticShield(): void {
  vibrate([45, 25, 38]);
}

/** Strong impact vibration when the player takes damage! */
export function hapticHit(): void {
  vibrate([95, 38, 140]);
}
