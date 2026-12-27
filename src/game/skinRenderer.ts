import { drawBorregoSkin } from './skins/borregoSkins';
import { drawCapibaraSkin } from './skins/capibaraSkins';
import { drawCheemsSkin } from './skins/cheemsSkins';
import { getSkinById } from './skins';
import type { HeroId, PlayerState } from './types';

/**
 * Draws a full-body custom Canvas 2D redesign for any of the 30 purchasable skins.
 * Returns true if the skin rendered a complete custom silhouette (so the caller skips
 * drawing the default hero body, tail, ears, face, and Phase 5 cape).
 */
export function drawRedesignedSkin(
  ctx: CanvasRenderingContext2D,
  p: PlayerState,
  time: number
): boolean {
  const skin = getSkinById(p.skinId);
  if (!skin) return false;

  ctx.save();

  // Optional soft glowing ambient aura behind the redesigned hero
  if (skin.auraColor) {
    ctx.save();
    const r = 42 + Math.sin(time * 7) * 5;
    const g = ctx.createRadialGradient(0, 0, 10, 0, 0, r);
    g.addColorStop(0, `${skin.auraColor}58`);
    g.addColorStop(1, `${skin.auraColor}00`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  let drawn = false;
  if (p.hero === 'borrego') {
    drawn = drawBorregoSkin(ctx, p, time);
  } else if (p.hero === 'capibara') {
    drawn = drawCapibaraSkin(ctx, p, time);
  } else if (p.hero === 'cheems') {
    drawn = drawCheemsSkin(ctx, p, time);
  }

  ctx.restore();
  return drawn;
}

/**
 * Helper used in the Skin Shop cards to render a crisp live animated character preview.
 */
export function buildPreviewPlayer(hero: HeroId, skinId: string): PlayerState {
  return {
    hero,
    skinId,
    x: 56,
    y: 52,
    vy: 0,
    radius: 26,
    phase: 2,
    syringesInPhase: 0,
    totalSyringes: 0,
    hearts: 3,
    maxHearts: 3,
    spitAmmo: 6,
    maxSpitAmmo: 16,
    spitCooldown: 0,
    grounded: true,
    onObstacle: false,
    jumpCount: 0,
    rotation: 0,
    squashX: 1,
    squashY: 1,
    legCycle: 0,
    blinkTimer: 5,
    invulnTimer: 0,
    ramTimer: 0,
    ramCooldown: 0,
    maxRamCooldown: 2,
    magnetTimer: 0,
    cloverTimer: 0,
    shieldActive: false,
    evolutionFlash: 0,
    overloadTimer: 0,
    flapTrailTimer: 0,
    parryAnimTimer: 0,
    parryStreak: 0,
    mutantTimer: 0,
  };
}
