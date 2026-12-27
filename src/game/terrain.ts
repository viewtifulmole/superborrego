import type { LevelId } from './types';

/**
 * Computes the vertical ground offset (in virtual pixels) for sloped mountain levels.
 * Negative values raise the road (uphill), positive values lower it (downhill).
 * Shared pixel-for-pixel between physics (engine.ts) and rendering (renderer.ts).
 */
export function getGroundOffset(levelId: LevelId, scroll: number, screenX: number): number {
  if (levelId !== 'memeland') return 0;
  const wx = scroll + screenX;
  return -Math.sin(wx * 0.0029) * 32 - Math.sin(wx * 0.0063 + 1.2) * 14;
}

export function getGroundY(
  levelId: LevelId,
  baseGroundY: number,
  scroll: number,
  screenX: number
): number {
  return baseGroundY + getGroundOffset(levelId, scroll, screenX);
}

/**
 * Approximate road slope angle (radians) so runners, bikes and hazards pitch naturally on El Ajusco.
 */
export function getGroundSlope(levelId: LevelId, scroll: number, screenX: number): number {
  if (levelId !== 'memeland') return 0;
  const dx = 8;
  const y1 = getGroundOffset(levelId, scroll, screenX - dx);
  const y2 = getGroundOffset(levelId, scroll, screenX + dx);
  return Math.max(-0.24, Math.min(0.24, Math.atan2(y2 - y1, dx * 2)));
}
