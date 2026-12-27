import { getPhaseConfig } from './data';
import {
  drawCapibaraBody,
  drawCapibaraHead,
  drawCheemsBody,
  drawCheemsHead,
  drawExtraBoss,
  drawExtraEnemy,
} from './heroRenderer';
import { drawEnemyAccessory } from './levelEnemies';
import {
  drawAjuscoBg,
  drawAjuscoGround,
  drawArcosRemediosBg,
  drawArcosRemediosGround,
  drawCyclistRoadBg,
  drawCyclistRoadGround,
  drawDirtyRiverBg,
  drawDirtyRiverGround,
  drawTeotihuacanBg,
  drawTeotihuacanGround,
} from './newLevelBgs';
import { drawRedesignedSkin } from './skinRenderer';
import { drawSkinProjectile } from './skinProjectiles';
import { getSkinById } from './skins';
import { getGroundY } from './terrain';
import type {
  BossState,
  Collectible,
  Enemy,
  FloatingText,
  GroundHazard,
  LevelConfig,
  Obstacle,
  Particle,
  PlayerState,
  Projectile,
} from './types';

const INK = '#3B2414';

export interface RenderContext {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  groundY: number;
  scroll: number;
  time: number;
  level: LevelConfig;
  player: PlayerState;
  obstacles: Obstacle[];
  enemies: Enemy[];
  items: Collectible[];
  projectiles: Projectile[];
  hazards: GroundHazard[];
  boss: BossState | null;
  particles: Particle[];
  texts: FloatingText[];
  finishX: number | null;
  shakeX: number;
  shakeY: number;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function renderGameWorld(rc: RenderContext) {
  const { ctx, w, h, groundY, scroll, time, level, shakeX, shakeY } = rc;
  ctx.save();
  ctx.translate(shakeX, shakeY);

  // Sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
  skyGrad.addColorStop(0, level.skyTop);
  skyGrad.addColorStop(0.55, level.skyMid);
  skyGrad.addColorStop(1, level.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-20, -20, w + 40, groundY + 40);

  // Background themed parallax
  switch (level.id) {
    case 'meadow':
      drawMeadowBg(ctx, w, groundY, scroll, time);
      break;
    case 'warehouse':
      drawWarehouseBg(ctx, w, groundY, scroll, time);
      break;
    case 'gym':
      drawGymBg(ctx, w, groundY, scroll, time);
      break;
    case 'cdmx':
      drawCdmxBg(ctx, w, groundY, scroll, time);
      break;
    case 'bikes':
      drawBikesBg(ctx, w, groundY, scroll, time);
      break;
    case 'office':
      drawOfficeBg(ctx, w, groundY, scroll, time);
      break;
    case 'trailer':
      drawTrailerBg(ctx, w, groundY, scroll, time);
      break;
    case 'clouds':
      drawCloudsBg(ctx, w, groundY, scroll, time);
      break;
    case 'orange_racks':
      drawOrangeRacksBg(ctx, w, groundY, scroll, time);
      break;
    case 'restaurant':
      drawRestaurantBg(ctx, w, groundY, scroll, time);
      break;
    case 'market':
      drawArcosRemediosBg(ctx, w, groundY, scroll, time);
      break;
    case 'volcano':
      drawDirtyRiverBg(ctx, w, groundY, scroll, time);
      break;
    case 'museum':
      drawTeotihuacanBg(ctx, w, groundY, scroll, time);
      break;
    case 'space':
      drawCyclistRoadBg(ctx, w, groundY, scroll, time);
      break;
    case 'memeland':
      drawAjuscoBg(ctx, w, groundY, scroll, time);
      break;
  }

  // Ground strip (curved sloped road for El Ajusco, foaming dirty river, asphalt, stone causeway!)
  drawGround(ctx, w, h, groundY, scroll, time, level);

  // Ground Hazards (bubbling BBQ sauce puddles, embers, consomé!)
  for (const hz of rc.hazards) {
    if (hz.x + hz.w < -40 || hz.x > w + 40) continue;
    drawGroundHazard(ctx, hz, getGroundY(level.id, groundY, scroll, hz.x + hz.w / 2), time);
  }

  // Finish gate if approaching
  if (rc.finishX !== null && rc.finishX < w + 160 && rc.finishX > -160) {
    drawFinishGate(ctx, rc.finishX, getGroundY(level.id, groundY, scroll, rc.finishX), time);
  }

  // Obstacles
  for (const obs of rc.obstacles) {
    if (obs.broken) continue;
    if (obs.x + obs.w < -40 || obs.x > w + 40) continue;
    drawObstacle(ctx, obs, level, time);
  }

  // Items
  for (const item of rc.items) {
    if (item.collected) continue;
    if (item.x < -50 || item.x > w + 50) continue;
    drawCollectible(ctx, item, time);
  }

  // Enemies (each level 1..30 renders its own unique palette + accessory!)
  for (const enemy of rc.enemies) {
    if (!enemy.alive) continue;
    if (enemy.x + enemy.w < -60 || enemy.x > w + 60) continue;
    if (enemy.hueFilter && enemy.hueFilter !== 'none') {
      ctx.save();
      try {
        ctx.filter = enemy.hueFilter;
      } catch {
        // Ignore unsupported canvas filter
      }
      drawEnemy(ctx, enemy, time);
      ctx.restore();
    } else {
      drawEnemy(ctx, enemy, time);
    }
    if (enemy.accessory) {
      drawEnemyAccessory(ctx, enemy, time);
    }
  }

  // Final Boss!
  if (rc.boss && rc.boss.active) {
    drawBoss(ctx, rc.boss, time);
  }

  // Speed lines when ramming or high speed
  if (rc.player.ramTimer > 0 || rc.player.overloadTimer > 0) {
    drawSpeedLines(ctx, w, h, time, rc.player.phase >= 4 ? '#FDE68A' : '#FFFFFF');
  }

  // Projectiles (spit shots, enemy shots, bright pink parry orbs, reflected blasts)
  for (const proj of rc.projectiles) {
    drawProjectile(ctx, proj, time);
  }

  // Player Sheep/Ram
  drawPlayer(ctx, rc.player, time);

  // Particles
  drawParticles(ctx, rc.particles);

  // Floating Texts
  drawFloatingTexts(ctx, rc.texts);

  // Right-edge warning indicators so players always see where enemies and shots come from
  drawIncomingWarnings(ctx, w, groundY, rc.enemies, rc.projectiles, time);

  // Evolution flash overlay
  if (rc.player.evolutionFlash > 0) {
    ctx.fillStyle = `rgba(255, 245, 175, ${Math.min(0.42, rc.player.evolutionFlash * 0.5)})`;
    ctx.fillRect(-20, -20, w + 40, h + 40);
  }

  ctx.restore();
}

function drawIncomingWarnings(
  ctx: CanvasRenderingContext2D,
  w: number,
  groundY: number,
  enemies: Enemy[],
  projectiles: Projectile[],
  time: number
) {
  const indicators: Array<{ y: number; color: string; isParry: boolean }> = [];

  for (const e of enemies) {
    if (!e.alive) continue;
    if (e.x > w - 16 && e.x < w + 260) {
      indicators.push({
        y: Math.max(48, Math.min(groundY - 28, e.y)),
        color: '#EF4444',
        isParry: false,
      });
    }
  }

  for (const p of projectiles) {
    if (p.owner !== 'enemy' || p.parried) continue;
    if (p.x > w - 12 && p.x < w + 220) {
      const isParry = p.kind === 'parry_orb';
      indicators.push({
        y: Math.max(48, Math.min(groundY - 28, p.y)),
        color: isParry ? '#F472B6' : '#F59E0B',
        isParry,
      });
    }
  }

  if (indicators.length === 0) return;

  // Deduplicate indicators that sit very close vertically
  const merged: Array<{ y: number; color: string; isParry: boolean }> = [];
  for (const ind of indicators) {
    const existing = merged.find((m) => Math.abs(m.y - ind.y) < 38);
    if (!existing) {
      merged.push(ind);
    } else if (ind.isParry) {
      existing.isParry = true;
      existing.color = '#F472B6';
    }
  }

  const pulse = 0.88 + Math.sin(time * 16) * 0.12;
  for (const ind of merged.slice(0, 4)) {
    const cx = w - 26;
    const cy = ind.y;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);

    // Rounded warning pill badge
    ctx.fillStyle = ind.color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pointer chevron pointing right (source direction)
    ctx.beginPath();
    ctx.moveTo(13, -7);
    ctx.lineTo(22, 0);
    ctx.lineTo(13, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crisp exclamation mark
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 18px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ind.isParry ? '★' : '!', 0, 1);

    ctx.restore();
  }
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, fill = '#FFFFFF', outline = 'rgba(59,36,20,0.08)') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.arc(-26, 8, 19, 0, Math.PI * 2);
  ctx.arc(28, 7, 21, 0, Math.PI * 2);
  ctx.arc(48, 12, 14, 0, Math.PI * 2);
  ctx.arc(-44, 14, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-44, 6, 92, 18);
  if (outline !== 'none') {
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-44, 24);
    ctx.lineTo(48, 24);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMeadowBg(ctx: CanvasRenderingContext2D, w: number, groundY: number, scroll: number, time: number) {
  // Soft sun glow
  const sunX = w * 0.82;
  const sunY = groundY * 0.22;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 120);
  sunGrad.addColorStop(0, 'rgba(255, 250, 200, 0.95)');
  sunGrad.addColorStop(0.3, 'rgba(255, 236, 150, 0.35)');
  sunGrad.addColorStop(1, 'rgba(255, 236, 150, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 120, 0, Math.PI * 2);
  ctx.fill();

  // Puffy clouds
  const cloudPeriod = w + 320;
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 310 - scroll * 0.12) % cloudPeriod + cloudPeriod) % cloudPeriod - 140;
    const cy = 62 + (i % 3) * 44;
    drawCloud(ctx, cx, cy, 0.8 + (i % 2) * 0.3);
  }

  // Horizon puffy white clouds peeking above hills
  const hSpan = 260;
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  for (let x = -((scroll * 0.08) % hSpan) - hSpan; x < w + hSpan; x += hSpan) {
    ctx.beginPath();
    ctx.arc(x + 60, groundY - 70, 88, Math.PI, 0);
    ctx.arc(x + 170, groundY - 60, 72, Math.PI, 0);
    ctx.fill();
  }

  // Far hills
  ctx.fillStyle = '#9AD967';
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  for (let x = 0; x <= w + 40; x += 40) {
    const y = groundY - 96 - Math.sin((x + scroll * 0.14) * 0.0055) * 32 - Math.cos((x + scroll * 0.14) * 0.011) * 14;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, groundY);
  ctx.closePath();
  ctx.fill();

  // Windmill + Barn parallax
  const farmPeriod = 760;
  for (let i = 0; i < Math.ceil(w / farmPeriod) + 2; i++) {
    const fx = i * farmPeriod - ((scroll * 0.22) % farmPeriod) + 120;
    const baseY = groundY - 76;
    // Red barn
    ctx.save();
    ctx.fillStyle = '#C96A55';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fillRect(fx + 52, baseY - 26, 42, 30);
    ctx.strokeRect(fx + 52, baseY - 26, 42, 30);
    ctx.fillStyle = '#9D4635';
    ctx.beginPath();
    ctx.moveTo(fx + 48, baseY - 25);
    ctx.lineTo(fx + 73, baseY - 42);
    ctx.lineTo(fx + 98, baseY - 25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Windmill tower
    ctx.fillStyle = '#EAE0CC';
    ctx.beginPath();
    ctx.moveTo(fx - 12, baseY + 6);
    ctx.lineTo(fx - 5, baseY - 56);
    ctx.lineTo(fx + 9, baseY - 56);
    ctx.lineTo(fx + 16, baseY + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Blades
    ctx.translate(fx + 2, baseY - 52);
    ctx.rotate(time * 0.9 + i);
    for (let b = 0; b < 4; b++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#F5EAD2';
      ctx.fillRect(-3, -34, 6, 30);
      ctx.strokeRect(-3, -34, 6, 30);
    }
    ctx.restore();
  }

  // Mid hills
  ctx.fillStyle = '#7DC748';
  ctx.strokeStyle = '#538E2C';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  for (let x = 0; x <= w + 32; x += 32) {
    const y = groundY - 54 - Math.sin((x + scroll * 0.28) * 0.0085 + 1.2) * 20;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, groundY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Trees
  const treePeriod = 340;
  for (let i = 0; i < Math.ceil(w / treePeriod) + 2; i++) {
    const tx = i * treePeriod - ((scroll * 0.42) % treePeriod) + 80;
    const ty = groundY - 22;
    ctx.fillStyle = '#8C5B35';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fillRect(tx - 6, ty - 48, 12, 52);
    ctx.strokeRect(tx - 6, ty - 48, 12, 52);
    ctx.fillStyle = i % 2 === 0 ? '#559D36' : '#65B23E';
    ctx.beginPath();
    ctx.arc(tx, ty - 62, 26, 0, Math.PI * 2);
    ctx.arc(tx - 18, ty - 48, 18, 0, Math.PI * 2);
    ctx.arc(tx + 18, ty - 48, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Wooden ranch fence
  const fenceSpan = 56;
  const fOffset = -((scroll * 0.65) % fenceSpan);
  ctx.fillStyle = '#B88450';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillRect(0, groundY - 34, w, 7);
  ctx.fillRect(0, groundY - 19, w, 7);
  ctx.strokeRect(-2, groundY - 34, w + 4, 7);
  ctx.strokeRect(-2, groundY - 19, w + 4, 7);
  for (let x = fOffset; x < w + fenceSpan; x += fenceSpan) {
    ctx.fillStyle = '#A4713E';
    ctx.fillRect(x, groundY - 42, 9, 44);
    ctx.strokeRect(x, groundY - 42, 9, 44);
  }
}

function drawWarehouseBg(ctx: CanvasRenderingContext2D, w: number, groundY: number, scroll: number, time: number) {
  // Metal corrugated wall lines
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  const wallStep = 44;
  for (let x = -((scroll * 0.15) % wallStep); x < w; x += wallStep) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, groundY);
    ctx.stroke();
  }

  // Steel roof trusses
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 36);
  ctx.lineTo(w, 36);
  ctx.stroke();
  const trussSpan = 120;
  for (let x = -((scroll * 0.28) % trussSpan); x < w + trussSpan; x += trussSpan) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + trussSpan / 2, 36);
    ctx.lineTo(x + trussSpan, 0);
    ctx.stroke();
  }

  // Hanging warm industrial lamps
  const lampSpan = 260;
  for (let x = -((scroll * 0.35) % lampSpan); x < w + lampSpan; x += lampSpan) {
    const sway = Math.sin(time * 1.4 + x * 0.01) * 3;
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 36);
    ctx.lineTo(x + sway, 94);
    ctx.stroke();

    // Light cone
    const cone = ctx.createLinearGradient(x + sway, 98, x + sway, groundY);
    cone.addColorStop(0, 'rgba(254, 240, 138, 0.28)');
    cone.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(x + sway - 24, 102);
    ctx.lineTo(x + sway - 110, groundY);
    ctx.lineTo(x + sway + 110, groundY);
    ctx.lineTo(x + sway + 24, 102);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#475569';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + sway - 22, 102);
    ctx.lineTo(x + sway - 10, 86);
    ctx.lineTo(x + sway + 10, 86);
    ctx.lineTo(x + sway + 22, 102);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Background shelves & boxes
  const baySpan = 240;
  for (let x = -((scroll * 0.38) % baySpan); x < w + baySpan; x += baySpan) {
    ctx.fillStyle = '#334155';
    ctx.fillRect(x, groundY - 210, 10, 210);
    ctx.fillRect(x + 170, groundY - 210, 10, 210);
    ctx.fillStyle = '#475569';
    ctx.fillRect(x, groundY - 140, 180, 9);
    ctx.fillRect(x, groundY - 75, 180, 9);

    ctx.fillStyle = '#C28E5C';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fillRect(x + 20, groundY - 178, 46, 38);
    ctx.strokeRect(x + 20, groundY - 178, 46, 38);
    ctx.fillRect(x + 80, groundY - 186, 56, 46);
    ctx.strokeRect(x + 80, groundY - 186, 56, 46);
    ctx.fillRect(x + 30, groundY - 112, 54, 37);
    ctx.strokeRect(x + 30, groundY - 112, 54, 37);
  }

  // Yellow/black caution stripe along base wall
  const stripeW = 24;
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(0, groundY - 18, w, 18);
  ctx.fillStyle = '#1E293B';
  for (let x = -((scroll * 0.65) % (stripeW * 2)) - stripeW; x < w + stripeW; x += stripeW * 2) {
    ctx.beginPath();
    ctx.moveTo(x, groundY);
    ctx.lineTo(x + stripeW, groundY - 18);
    ctx.lineTo(x + stripeW * 1.9, groundY - 18);
    ctx.lineTo(x + stripeW * 0.9, groundY);
    ctx.closePath();
    ctx.fill();
  }
}

function drawGymBg(ctx: CanvasRenderingContext2D, w: number, groundY: number, scroll: number, time: number) {
  // Large gym mirror panels
  const panelSpan = 200;
  for (let x = -((scroll * 0.22) % panelSpan); x < w + panelSpan; x += panelSpan) {
    ctx.fillStyle = 'rgba(186, 230, 253, 0.14)';
    ctx.fillRect(x + 12, 66, panelSpan - 24, groundY - 96);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 12, 66, panelSpan - 24, groundY - 96);
    // Diagonal sheen
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.moveTo(x + 30, 66);
    ctx.lineTo(x + 70, 66);
    ctx.lineTo(x + 24, groundY - 30);
    ctx.lineTo(x + 12, groundY - 30);
    ctx.closePath();
    ctx.fill();
  }

  // Hanging punching bags
  const bagSpan = 310;
  for (let x = -((scroll * 0.4) % bagSpan); x < w + bagSpan; x += bagSpan) {
    const sway = Math.sin(time * 2.1 + x * 0.02) * 0.05;
    ctx.save();
    ctx.translate(x + 60, 0);
    ctx.rotate(sway);
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 92);
    ctx.stroke();
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, -20, 90, 40, 108, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(-19, 134, 38, 12);
    ctx.restore();

    // Background barbell rack silhouette
    const rx = x + 180;
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(rx, groundY - 96, 8, 96);
    ctx.fillRect(rx + 64, groundY - 96, 8, 96);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(rx - 14, groundY - 82, 100, 6);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(rx - 10, groundY - 102, 10, 46);
    ctx.fillRect(rx + 72, groundY - 102, 10, 46);
  }

  // Motivational stripes
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(0, groundY - 14, w, 6);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, groundY - 8, w, 4);
}

function drawCdmxBg(ctx: CanvasRenderingContext2D, w: number, groundY: number, scroll: number, time: number) {
  // Golden sunset sun
  const sunGrad = ctx.createRadialGradient(w * 0.5, groundY - 40, 20, w * 0.5, groundY - 40, 220);
  sunGrad.addColorStop(0, '#FEF08A');
  sunGrad.addColorStop(0.5, 'rgba(251, 146, 60, 0.35)');
  sunGrad.addColorStop(1, 'rgba(251, 146, 60, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(w * 0.5, groundY - 40, 220, 0, Math.PI * 2);
  ctx.fill();

  // Far CDMX Skyline + Torre Latinoamericana
  const citySpan = 560;
  for (let i = 0; i < Math.ceil(w / citySpan) + 2; i++) {
    const cx = i * citySpan - ((scroll * 0.16) % citySpan);
    ctx.fillStyle = '#7C2D12';
    ctx.fillRect(cx + 10, groundY - 140, 56, 140);
    ctx.fillRect(cx + 76, groundY - 180, 44, 180);
    // Torre Latino
    ctx.fillRect(cx + 140, groundY - 170, 52, 170);
    ctx.fillRect(cx + 148, groundY - 224, 36, 54);
    ctx.fillRect(cx + 162, groundY - 260, 8, 38);
    // Monumento a la Revolución dome
    ctx.fillRect(cx + 240, groundY - 98, 22, 98);
    ctx.fillRect(cx + 292, groundY - 98, 22, 98);
    ctx.fillRect(cx + 236, groundY - 118, 82, 24);
    ctx.beginPath();
    ctx.arc(cx + 277, groundY - 118, 32, Math.PI, 0);
    ctx.fill();

    // More buildings
    ctx.fillStyle = '#9A3412';
    ctx.fillRect(cx + 350, groundY - 160, 62, 160);
    ctx.fillRect(cx + 426, groundY - 120, 48, 120);
    ctx.fillRect(cx + 486, groundY - 190, 58, 190);
  }

  // Ángel de la Independencia parallax landmark
  const angelSpan = 680;
  for (let i = 0; i < Math.ceil(w / angelSpan) + 2; i++) {
    const ax = i * angelSpan - ((scroll * 0.3) % angelSpan) + 220;
    ctx.save();
    ctx.fillStyle = '#E7E5E4';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fillRect(ax - 24, groundY - 34, 48, 34);
    ctx.strokeRect(ax - 24, groundY - 34, 48, 34);
    ctx.fillRect(ax - 9, groundY - 190, 18, 156);
    ctx.strokeRect(ax - 9, groundY - 190, 18, 156);
    ctx.fillRect(ax - 15, groundY - 196, 30, 12);
    ctx.strokeRect(ax - 15, groundY - 196, 30, 12);
    // Golden winged angel statue
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(ax, groundY - 210, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(ax, groundY - 210);
    ctx.lineTo(ax - 16, groundY - 226);
    ctx.lineTo(ax - 4, groundY - 216);
    ctx.lineTo(ax + 16, groundY - 224);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Jacaranda trees (purple blossoms!)
  const treeSpan = 260;
  for (let i = 0; i < Math.ceil(w / treeSpan) + 2; i++) {
    const tx = i * treeSpan - ((scroll * 0.48) % treeSpan) + 60;
    ctx.fillStyle = '#6B4423';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fillRect(tx - 6, groundY - 56, 12, 56);
    ctx.strokeRect(tx - 6, groundY - 56, 12, 56);
    ctx.fillStyle = i % 2 === 0 ? '#A855F7' : '#C084FC';
    ctx.beginPath();
    ctx.arc(tx, groundY - 72, 28, 0, Math.PI * 2);
    ctx.arc(tx - 20, groundY - 58, 18, 0, Math.PI * 2);
    ctx.arc(tx + 20, groundY - 58, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Festive papel picado banner overhead
  const colors = ['#EC4899', '#FACC15', '#22C55E', '#38BDF8', '#A855F7'];
  const flagSpan = 42;
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 62);
  ctx.lineTo(w, 62);
  ctx.stroke();
  for (let i = -1; i < w / flagSpan + 2; i++) {
    const fx = i * flagSpan - ((scroll * 0.52) % flagSpan);
    const wave = Math.sin(time * 4 + i * 0.7) * 3;
    ctx.fillStyle = colors[((i % colors.length) + colors.length) % colors.length];
    ctx.beginPath();
    ctx.moveTo(fx, 62);
    ctx.lineTo(fx + 32, 62);
    ctx.lineTo(fx + 30 + wave, 88);
    ctx.lineTo(fx + 16 + wave, 80);
    ctx.lineTo(fx + 2 + wave, 88);
    ctx.closePath();
    ctx.fill();
  }
}

function drawBikesBg(ctx: CanvasRenderingContext2D, w: number, groundY: number, scroll: number, time: number) {
  // Workshop pegboards
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  const boardSpan = 260;
  for (let x = -((scroll * 0.25) % boardSpan); x < w + boardSpan; x += boardSpan) {
    ctx.fillRect(x + 20, 74, 180, groundY - 120);
    // Hanging bike wheels spinning gently
    for (let j = 0; j < 2; j++) {
      const wx = x + 68 + j * 88;
      const wy = 132;
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(time * (j === 0 ? 1.5 : -1.2));
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2;
      for (let s = 0; s < 6; s++) {
        const a = (s * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 26, Math.sin(a) * 26);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Hanging bicycle frame
    const bx = x + 64;
    const by = groundY - 82;
    ctx.strokeStyle = '#F43F5E';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + 36, by - 30);
    ctx.lineTo(bx + 78, by - 30);
    ctx.lineTo(bx + 42, by);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(bx, by, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bx + 86, by, 20, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Painted bike lane stripe
  ctx.fillStyle = '#0D9488';
  ctx.fillRect(0, groundY - 12, w, 12);
}

function drawOfficeBg(ctx: CanvasRenderingContext2D, w: number, groundY: number, scroll: number, time: number) {
  // Huge glass office windows showing distant skyscrapers
  const winSpan = 220;
  for (let x = -((scroll * 0.14) % winSpan); x < w + winSpan; x += winSpan) {
    ctx.fillStyle = '#93C5FD';
    ctx.fillRect(x + 20, 26, 70, groundY - 80);
    ctx.fillStyle = '#60A5FA';
    ctx.fillRect(x + 110, 62, 60, groundY - 116);
    // Window frame mullions
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 6;
    ctx.strokeRect(x, 0, winSpan, groundY - 56);
  }

  // Office cubicles, desks, monitors & whiteboards
  const deskSpan = 290;
  for (let x = -((scroll * 0.36) % deskSpan); x < w + deskSpan; x += deskSpan) {
    // Whiteboard with growth chart
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 3;
    ctx.fillRect(x + 26, 110, 96, 62);
    ctx.strokeRect(x + 26, 110, 96, 62);
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 36, 160);
    ctx.lineTo(x + 58, 146);
    ctx.lineTo(x + 80, 152);
    ctx.lineTo(x + 110, 122);
    ctx.stroke();

    // Desk & monitor
    ctx.fillStyle = '#F5F5F4';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fillRect(x + 148, groundY - 52, 102, 10);
    ctx.strokeRect(x + 148, groundY - 52, 102, 10);
    ctx.fillRect(x + 158, groundY - 42, 8, 42);
    ctx.fillRect(x + 232, groundY - 42, 8, 42);
    // Computer monitor
    ctx.fillStyle = '#334155';
    ctx.fillRect(x + 178, groundY - 88, 44, 30);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(x + 182, groundY - 84, 36, 22);
    ctx.fillStyle = '#475569';
    ctx.fillRect(x + 196, groundY - 58, 8, 6);

    // Office clock spinning
    const clockX = x + 235;
    const clockY = 82;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(clockX, clockY, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(clockX, clockY);
    ctx.lineTo(clockX + Math.cos(time * 2) * 10, clockY + Math.sin(time * 2) * 10);
    ctx.stroke();
  }
}

function drawTrailerBg(ctx: CanvasRenderingContext2D, w: number, groundY: number, scroll: number, time: number) {
  // Open rear trailer doorway on the right side showing bright highway rushing by!
  const doorW = Math.min(260, w * 0.28);
  const doorX = w - doorW;
  const roadGrad = ctx.createLinearGradient(doorX, 0, w, groundY);
  roadGrad.addColorStop(0, '#7DD3FC');
  roadGrad.addColorStop(0.58, '#E0F2FE');
  roadGrad.addColorStop(0.6, '#4B5563');
  roadGrad.addColorStop(1, '#1F2937');
  ctx.fillStyle = roadGrad;
  ctx.fillRect(doorX, 24, doorW, groundY - 24);

  // Dashed highway lines zooming past
  ctx.fillStyle = '#FACC15';
  const dashSpan = 64;
  for (let x = doorX - ((scroll * 1.4) % dashSpan); x < w; x += dashSpan) {
    ctx.fillRect(x, groundY - 24, 34, 6);
  }
  // Dramatic light rays entering the trailer
  const rayGrad = ctx.createLinearGradient(doorX, 0, doorX - 240, groundY);
  rayGrad.addColorStop(0, 'rgba(255, 248, 210, 0.35)');
  rayGrad.addColorStop(1, 'rgba(255, 248, 210, 0)');
  ctx.fillStyle = rayGrad;
  ctx.beginPath();
  ctx.moveTo(doorX, 24);
  ctx.lineTo(doorX - 280, groundY);
  ctx.lineTo(doorX, groundY);
  ctx.closePath();
  ctx.fill();

  // Trailer interior metal wall ribs
  const ribSpan = 68;
  for (let x = -((scroll * 0.5) % ribSpan); x < doorX; x += ribSpan) {
    ctx.fillStyle = '#5F534A';
    ctx.fillRect(x, 0, 14, groundY);
    ctx.fillStyle = '#7C6E63';
    ctx.fillRect(x + 14, 0, 4, groundY);
  }

  // Ceiling steel crossbars + overhead dome lights
  ctx.fillStyle = '#29221D';
  ctx.fillRect(0, 0, w, 26);
  const lightSpan = 210;
  for (let x = -((scroll * 0.5) % lightSpan); x < doorX; x += lightSpan) {
    const flicker = 0.8 + Math.sin(time * 8 + x) * 0.1;
    ctx.fillStyle = `rgba(254, 240, 138, ${flicker})`;
    ctx.fillRect(x + 60, 18, 36, 9);
  }

  // Doorframe metal trim
  ctx.fillStyle = '#3B322C';
  ctx.fillRect(doorX - 10, 0, 14, groundY);
}

function drawCloudsBg(ctx: CanvasRenderingContext2D, w: number, groundY: number, scroll: number, time: number) {
  // Rainbow arch!
  const rainbowColors = ['#F87171', '#FB923C', '#FACC15', '#4ADE80', '#38BDF8', '#A78BFA'];
  ctx.save();
  ctx.globalAlpha = 0.42;
  rainbowColors.forEach((c, i) => {
    ctx.strokeStyle = c;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(w * 0.5, groundY + 40, Math.min(w, groundY) * 0.9 - i * 10, Math.PI, 0);
    ctx.stroke();
  });
  ctx.restore();

  // Hot air balloons
  const balSpan = 420;
  for (let i = 0; i < Math.ceil(w / balSpan) + 2; i++) {
    const bx = i * balSpan - ((scroll * 0.14) % balSpan) + 110;
    const by = 92 + (i % 2) * 48 + Math.sin(time * 1.1 + i * 2) * 12;
    ctx.save();
    ctx.translate(bx, by);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    // Basket
    ctx.fillStyle = '#B45309';
    ctx.fillRect(-7, 26, 14, 11);
    ctx.strokeRect(-7, 26, 14, 11);
    ctx.beginPath();
    ctx.moveTo(-6, 18);
    ctx.lineTo(-5, 26);
    ctx.moveTo(6, 18);
    ctx.lineTo(5, 26);
    ctx.stroke();
    // Balloon dome
    ctx.fillStyle = i % 2 === 0 ? '#F43F5E' : '#F59E0B';
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Rolling sea of clouds
  const cSpan = 160;
  for (let x = -((scroll * 0.25) % cSpan) - cSpan; x < w + cSpan; x += cSpan) {
    drawCloud(ctx, x, groundY - 46, 1.35, 'rgba(255,255,255,0.88)', 'none');
  }
}

function drawOrangeRacksBg(ctx: CanvasRenderingContext2D, w: number, groundY: number, scroll: number, time: number) {
  // Huge iconic bright ORANGE industrial pallet racks with blue uprights!
  const bayW = 240;
  const start = -((scroll * 0.42) % bayW);

  // Overhead warehouse ceiling glow
  const lightSpan = 260;
  for (let x = -((scroll * 0.22) % lightSpan); x < w + lightSpan; x += lightSpan) {
    const glow = ctx.createRadialGradient(x + 80, 14, 6, x + 80, 14, 140);
    glow.addColorStop(0, 'rgba(255, 237, 213, 0.35)');
    glow.addColorStop(1, 'rgba(255, 237, 213, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x + 80, 14, 140, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF7ED';
    ctx.fillRect(x + 48, 8, 64, 7);
  }

  for (let x = start - bayW; x < w + bayW; x += bayW) {
    // Blue steel uprights with diagonal cross-bracing
    ctx.fillStyle = '#1D4ED8';
    ctx.fillRect(x, 26, 16, groundY - 26);
    ctx.fillRect(x + bayW - 22, 26, 16, groundY - 26);

    // Bright ORANGE horizontal beams
    const beamLevels = [groundY - 76, groundY - 152, groundY - 228, groundY - 304];
    for (const by of beamLevels) {
      if (by < 24) continue;
      ctx.fillStyle = '#F97316';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.fillRect(x, by, bayW - 6, 15);
      ctx.strokeRect(x, by, bayW - 6, 15);
      // Orange highlight strip
      ctx.fillStyle = '#FB923C';
      ctx.fillRect(x + 2, by + 2, bayW - 10, 4);

      // Pallets & cargo sitting on racks
      ctx.fillStyle = '#B45309';
      ctx.fillRect(x + 24, by - 8, 82, 8);
      ctx.fillRect(x + 124, by - 8, 82, 8);

      ctx.fillStyle = '#D97706';
      ctx.fillRect(x + 28, by - 46, 36, 38);
      ctx.strokeRect(x + 28, by - 46, 36, 38);
      ctx.fillStyle = '#EAB308';
      ctx.fillRect(x + 68, by - 38, 34, 30);
      ctx.strokeRect(x + 68, by - 38, 34, 30);
      ctx.fillStyle = '#C2410C';
      ctx.fillRect(x + 130, by - 48, 68, 40);
      ctx.strokeRect(x + 130, by - 48, 68, 40);
    }
  }

  // Faint amber safety beacons blinking softly
  const pulse = 0.5 + 0.5 * Math.sin(time * 5);
  ctx.fillStyle = `rgba(249, 115, 22, ${0.12 + pulse * 0.12})`;
  ctx.fillRect(0, groundY - 12, w, 12);
}

function drawRestaurantBg(ctx: CanvasRenderingContext2D, w: number, groundY: number, scroll: number, time: number) {
  // Subtle warm tile backsplash pattern
  const tile = 44;
  ctx.strokeStyle = 'rgba(255, 237, 213, 0.14)';
  ctx.lineWidth = 2;
  for (let x = -((scroll * 0.18) % tile); x < w; x += tile) {
    ctx.beginPath();
    ctx.moveTo(x, 70);
    ctx.lineTo(x, groundY);
    ctx.stroke();
  }
  for (let y = 100; y < groundY; y += tile) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Red & white striped taquería awning across the top
  const stripeW = 46;
  for (let i = -1; i < w / stripeW + 2; i++) {
    const sx = i * stripeW - ((scroll * 0.28) % (stripeW * 2));
    ctx.fillStyle = Math.abs(i) % 2 === 0 ? '#DC2626' : '#FEF3C7';
    ctx.fillRect(sx, 0, stripeW, 56);
    ctx.beginPath();
    ctx.arc(sx + stripeW / 2, 56, stripeW / 2, 0, Math.PI);
    ctx.fill();
  }

  // Hanging warm Edison string lights
  const bulbSpan = 74;
  ctx.strokeStyle = '#29150A';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 78);
  ctx.lineTo(w, 78);
  ctx.stroke();
  for (let x = -((scroll * 0.34) % bulbSpan); x < w + bulbSpan; x += bulbSpan) {
    const glow = ctx.createRadialGradient(x, 86, 2, x, 86, 26);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
    glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, 86, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(x, 86, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Chalkboard menu signs + chrome kitchen hoods + checkered tables in parallax
  const baySpan = 340;
  for (let x = -((scroll * 0.38) % baySpan); x < w + baySpan; x += baySpan) {
    // Chalkboard menu
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 5;
    roundRectPath(ctx, x + 26, 118, 136, 78, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FDE68A';
    ctx.font = '700 16px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BARBACOA', x + 94, 146);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 12px Outfit, sans-serif';
    ctx.fillText('TACOS · CONSOMÉ', x + 94, 168);
    ctx.fillStyle = '#FCA5A5';
    ctx.fillText('SALSA PICANTE', x + 94, 184);

    // Table with classic red/white checkered cloth
    const tx = x + 195;
    ctx.fillStyle = '#78350F';
    ctx.fillRect(tx + 44, groundY - 46, 10, 46);
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fillRect(tx, groundY - 56, 98, 22);
    ctx.strokeRect(tx, groundY - 56, 98, 22);
    ctx.fillStyle = '#FEF3C7';
    for (let cx = 0; cx < 98; cx += 24) {
      ctx.fillRect(tx + cx, groundY - 56, 12, 11);
      ctx.fillRect(tx + cx + 12, groundY - 45, 12, 11);
    }

    // Rising aroma steam wisps!
    ctx.strokeStyle = 'rgba(255, 251, 235, 0.32)';
    ctx.lineWidth = 3;
    const sw = Math.sin(time * 3 + x) * 6;
    ctx.beginPath();
    ctx.moveTo(tx + 34, groundY - 62);
    ctx.quadraticCurveTo(tx + 24 + sw, groundY - 94, tx + 38 - sw, groundY - 122);
    ctx.stroke();
  }
}

function drawGroundHazard(ctx: CanvasRenderingContext2D, hz: GroundHazard, groundY: number, time: number) {
  ctx.save();
  const isEmbers = hz.kind === 'embers';
  const isConsomme = hz.kind === 'consomme';
  const mainCol = isEmbers ? '#EA580C' : isConsomme ? '#D97706' : '#5B1A0E';
  const hiCol = isEmbers ? '#FDE047' : isConsomme ? '#FDE68A' : '#B91C1C';

  // Glossy bubbling sauce / ember pool on top of the floor!
  ctx.fillStyle = mainCol;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(hz.x + hz.w / 2, groundY + 3, hz.w / 2, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bright top rim shine
  ctx.fillStyle = hiCol;
  ctx.globalAlpha = 0.65;
  ctx.beginPath();
  ctx.ellipse(hz.x + hz.w * 0.45, groundY - 1, hz.w * 0.34, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Animated boiling bubbles / flickering flames!
  for (let i = 0; i < 4; i++) {
    const t = (time * (isEmbers ? 6 : 3.2) + hz.phase + i * 1.4) % 1;
    const bx = hz.x + hz.w * (0.2 + i * 0.2);
    if (isEmbers) {
      const fh = 10 + (1 - t) * 16;
      ctx.fillStyle = i % 2 === 0 ? '#F97316' : '#FDE047';
      ctx.beginPath();
      ctx.moveTo(bx - 6, groundY + 2);
      ctx.quadraticCurveTo(bx, groundY - fh, bx + 6, groundY + 2);
      ctx.closePath();
      ctx.fill();
    } else {
      const by = groundY - t * 14;
      const br = 3 + Math.sin(t * Math.PI) * 3.5;
      ctx.fillStyle = hiCol;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawGround(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
  scroll: number,
  time: number,
  level: LevelConfig
) {
  if (level.id === 'market') {
    drawArcosRemediosGround(ctx, w, h, groundY, scroll, level);
    return;
  }
  if (level.id === 'volcano') {
    drawDirtyRiverGround(ctx, w, h, groundY, scroll, time);
    return;
  }
  if (level.id === 'museum') {
    drawTeotihuacanGround(ctx, w, h, groundY, scroll, level);
    return;
  }
  if (level.id === 'space') {
    drawCyclistRoadGround(ctx, w, h, groundY, scroll);
    return;
  }
  if (level.id === 'memeland') {
    drawAjuscoGround(ctx, w, h, groundY, scroll, time);
    return;
  }

  // Ground body
  ctx.fillStyle = level.groundMain;
  ctx.fillRect(0, groundY, w, h - groundY + 20);

  // Top grass/floor lip
  ctx.fillStyle = level.groundTop;
  ctx.fillRect(0, groundY, w, 16);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, groundY);
  ctx.lineTo(w + 10, groundY);
  ctx.stroke();

  if (level.id === 'meadow') {
    // Grass tufts + colorful wildflowers like the reference image!
    const tuftSpan = 48;
    const flowerColors = ['#FFFFFF', '#FDE047', '#F472B6', '#FB923C', '#C084FC'];
    for (let x = -((scroll) % tuftSpan); x < w + tuftSpan; x += tuftSpan) {
      const idx = Math.floor((x + scroll) / tuftSpan);
      ctx.fillStyle = '#539A27';
      ctx.beginPath();
      ctx.moveTo(x, groundY + 14);
      ctx.lineTo(x + 6, groundY - 3);
      ctx.lineTo(x + 12, groundY + 14);
      ctx.fill();
      if (Math.abs(idx) % 2 === 0) {
        const fy = groundY + 24 + (Math.abs(idx) % 3) * 14;
        ctx.fillStyle = flowerColors[Math.abs(idx) % flowerColors.length];
        ctx.beginPath();
        ctx.arc(x + 22, fy, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(x + 22, fy, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (level.id === 'clouds') {
    // Fluffy white cloud floor bumps
    const bumpSpan = 64;
    for (let x = -((scroll) % bumpSpan); x < w + bumpSpan; x += bumpSpan) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x, groundY + 6, 30, Math.PI, 0);
      ctx.fill();
    }
  } else {
    // Scrolling floor seam tiles / wood planks
    const tileSpan = 72;
    ctx.strokeStyle = level.groundEdge;
    ctx.lineWidth = 2.5;
    for (let x = -((scroll) % tileSpan); x < w + tileSpan; x += tileSpan) {
      ctx.beginPath();
      ctx.moveTo(x, groundY + 16);
      ctx.lineTo(x - 16, h + 10);
      ctx.stroke();
    }
  }
}

function drawFinishGate(ctx: CanvasRenderingContext2D, x: number, groundY: number, time: number) {
  ctx.save();
  // Tall wooden/orange checkered arch posts
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.fillRect(x - 8, groundY - 220, 16, 220);
  ctx.strokeRect(x - 8, groundY - 220, 16, 220);

  // Checkered banner flag
  const bannerY = groundY - 214;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 6; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#111827' : '#FFFFFF';
      ctx.fillRect(x - 42 + c * 14, bannerY + r * 14, 14, 14);
    }
  }
  ctx.strokeRect(x - 42, bannerY, 84, 28);

  // Floating META sign
  const bob = Math.sin(time * 5) * 4;
  ctx.fillStyle = '#FACC15';
  roundRectPath(ctx, x - 48, bannerY - 40 + bob, 96, 32, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = '700 18px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('META', x, bannerY - 24 + bob);
  ctx.restore();
}

function getCratePalette(style: LevelConfig['crateStyle']) {
  switch (style) {
    case 'orange':
      return { base: '#F97316', trim: '#C2410C', light: '#FB923C' };
    case 'cardboard':
      return { base: '#C89B6C', trim: '#9A6F44', light: '#E0B88A' };
    case 'gym':
      return { base: '#475569', trim: '#1E293B', light: '#64748B' };
    case 'bike':
      return { base: '#0EA5E9', trim: '#0369A1', light: '#38BDF8' };
    case 'office':
      return { base: '#94A3B8', trim: '#475569', light: '#CBD5E1' };
    case 'cloud':
      return { base: '#FDE68A', trim: '#D97706', light: '#FEF3C7' };
    case 'pallet':
      return { base: '#B57B48', trim: '#7A4F2B', light: '#D19A68' };
    case 'restaurant':
      return { base: '#DC2626', trim: '#991B1B', light: '#FEF3C7' };
    default:
      return { base: '#C99358', trim: '#8F5F30', light: '#E2B177' };
  }
}

function drawObstacle(ctx: CanvasRenderingContext2D, obs: Obstacle, level: LevelConfig, _time: number) {
  ctx.save();
  if (obs.hitFlash > 0) {
    ctx.translate((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4);
  }

  if (obs.kind === 'crate' || obs.kind === 'overhead_beam') {
    const p = getCratePalette(level.crateStyle);
    const { x, y, w, h } = obs;
    // Outer wooden box
    ctx.fillStyle = p.trim;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundRectPath(ctx, x, y, w, h, 5);
    ctx.fill();
    ctx.stroke();

    // Inner recessed planks
    const pad = 7;
    ctx.fillStyle = p.base;
    ctx.fillRect(x + pad, y + pad, w - pad * 2, h - pad * 2);
    ctx.strokeRect(x + pad, y + pad, w - pad * 2, h - pad * 2);

    // Top highlight plank
    ctx.fillStyle = p.light;
    ctx.fillRect(x + 3, y + 3, w - 6, 5);

    if (obs.kind === 'overhead_beam') {
      // Hazard stripes for overhead hanging beams
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(x + pad, y + h - 14, w - pad * 2, 8);
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.25, 0);
      ctx.lineTo(x + w * 0.25, y);
      ctx.moveTo(x + w * 0.75, 0);
      ctx.lineTo(x + w * 0.75, y);
      ctx.stroke();
    } else if (obs.glyph === 0) {
      // Diagonal brace (classic crate from the reference image!)
      ctx.fillStyle = p.trim;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x + pad, y + pad, w - pad * 2, h - pad * 2);
      ctx.clip();
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate(-Math.PI / 4);
      ctx.fillRect(-w, -5, w * 2, 10);
      ctx.strokeRect(-w, -5, w * 2, 10);
      ctx.restore();
    } else if (obs.glyph === 1) {
      // Horizontal slats + wheat emblem
      ctx.strokeStyle = 'rgba(59,36,20,0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + pad, y + h * 0.38);
      ctx.lineTo(x + w - pad, y + h * 0.38);
      ctx.moveTo(x + pad, y + h * 0.66);
      ctx.lineTo(x + w - pad, y + h * 0.66);
      ctx.stroke();
      // Carved wheat stem
      ctx.fillStyle = '#734824';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h / 2, 10, 5, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Carved honey/grain pot emblem
      ctx.fillStyle = '#734824';
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h / 2 + 2, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x + w / 2 - 7, y + h / 2 - 10, 14, 5);
    }

    // Corner nails
    ctx.fillStyle = INK;
    const nails = [
      [x + 4, y + 4],
      [x + w - 4, y + 4],
      [x + 4, y + h - 4],
      [x + w - 4, y + h - 4],
    ];
    for (const [nx, ny] of nails) {
      ctx.beginPath();
      ctx.arc(nx, ny, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (obs.kind === 'sack') {
    // Open burlap grain sack (matching the image!)
    const { x, y, w, h } = obs;
    ctx.fillStyle = '#D4B483';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 14);
    ctx.quadraticCurveTo(x - 4, y + h * 0.65, x + 4, y + h);
    ctx.lineTo(x + w - 4, y + h);
    ctx.quadraticCurveTo(x + w + 4, y + h * 0.65, x + w - 6, y + 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Grain mound visible on top
    ctx.fillStyle = obs.grainColor;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 10, w * 0.36, 10, 0, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    // Little grain dots
    ctx.fillStyle = 'rgba(59,36,20,0.3)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(x + w * 0.28 + i * (w * 0.085), y + 6 + (i % 2) * 3, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rolled sack collar
    ctx.fillStyle = '#C4A06C';
    roundRectPath(ctx, x + 4, y + 9, w - 8, 9, 4);
    ctx.fill();
    ctx.stroke();

    // Stitch marks
    ctx.strokeStyle = '#7A5B36';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.3, y + h * 0.58);
    ctx.lineTo(x + w * 0.7, y + h * 0.58);
    ctx.moveTo(x + w * 0.35, y + h * 0.72);
    ctx.lineTo(x + w * 0.65, y + h * 0.72);
    ctx.stroke();
  } else if (obs.kind === 'sack_stack') {
    // Stacked horizontal flour/grain sacks!
    const count = Math.max(2, Math.round(obs.h / 18));
    const sh = obs.h / count;
    for (let i = 0; i < count; i++) {
      const sy = obs.y + i * sh;
      ctx.fillStyle = i % 2 === 0 ? '#D8BA8B' : '#C8A774';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      roundRectPath(ctx, obs.x - (i % 2) * 2, sy, obs.w + (i % 2) * 4, sh + 1, 9);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#8C6B42';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(obs.x + 10, sy + sh * 0.5);
      ctx.lineTo(obs.x + obs.w - 10, sy + sh * 0.5);
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function drawPlayer(ctx: CanvasRenderingContext2D, p: PlayerState, time: number) {
  const cfg = getPhaseConfig(p.phase);
  const s = cfg.scale;
  const activeSkin = getSkinById(p.skinId);

  // Phase visual evolution palette: Cream -> Light Brown -> Chocolate -> Dark Espresso -> Obsidian Black Titan!
  const palettes = {
    1: {
      wool: '#FFFDF5',
      woolShade: '#F3EAD4',
      woolHighlight: '#FFFFFF',
      face: '#FDE5D2',
      earInner: '#F7B7B7',
      leg: '#FDE4CF',
      hoof: '#7C4B2A',
      ink: INK,
    },
    2: {
      wool: '#E8CFAF',
      woolShade: '#CBA982',
      woolHighlight: '#F7E7CE',
      face: '#EFCBA5',
      earInner: '#E7A39B',
      leg: '#E6BF98',
      hoof: '#5E3A21',
      ink: INK,
    },
    3: {
      wool: '#9E693F',
      woolShade: '#734828',
      woolHighlight: '#BC8558',
      face: '#C28E63',
      earInner: '#B8726B',
      leg: '#B07B52',
      hoof: '#3E2514',
      ink: '#2A180D',
    },
    4: {
      wool: '#462E22',
      woolShade: '#2C1C14',
      woolHighlight: '#694735',
      face: '#6B4836',
      earInner: '#8E4B49',
      leg: '#523628',
      hoof: '#1E1815',
      ink: '#1A110C',
    },
    5: {
      wool: '#1A171E',
      woolShade: '#0C0A0F',
      woolHighlight: '#3A3347',
      face: '#292430',
      earInner: '#7F1D1D',
      leg: '#221E28',
      hoof: '#F59E0B',
      ink: '#09080C',
    },
  } as const;
  const basePal = palettes[p.phase];
  const pal =
    p.mutantTimer > 0
      ? {
          wool: '#230F14',
          woolShade: '#12070A',
          woolHighlight: '#EA580C',
          face: '#31151B',
          earInner: '#EF4444',
          leg: '#271419',
          hoof: '#FACC15',
          ink: '#0C0507',
        }
      : activeSkin
        ? {
            ...basePal,
            wool: activeSkin.woolTint ?? basePal.wool,
            woolShade: activeSkin.shadeTint ?? basePal.woolShade,
            face: activeSkin.faceTint ?? basePal.face,
          }
        : basePal;

  ctx.save();
  ctx.translate(p.x, p.y);

  // Blink gently when invulnerable
  if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 14) % 2 === 0) {
    ctx.globalAlpha = 0.55;
  }

  // Aura glow for Phase 4 & 5 OR blazing inferno for BORREGOMUTADO!
  const isMutant = p.mutantTimer > 0;
  if (isMutant) {
    const auraR = 86 * s + Math.sin(time * 18) * 9;
    const auraGrad = ctx.createRadialGradient(0, 0, 12 * s, 0, 0, auraR);
    auraGrad.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
    auraGrad.addColorStop(0.38, 'rgba(249, 115, 22, 0.62)');
    auraGrad.addColorStop(0.72, 'rgba(220, 38, 38, 0.34)');
    auraGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.fill();

    // Roaring flame tongues ringing the Borregomutado aura
    ctx.save();
    for (let i = 0; i < 8; i++) {
      const a = time * 5.2 + (i * Math.PI * 2) / 8;
      const dist = 48 * s + Math.sin(time * 22 + i) * 7;
      const fx = Math.cos(a) * dist;
      const fy = Math.sin(a) * dist;
      ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#FB923C';
      ctx.beginPath();
      ctx.arc(fx, fy, 7 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (p.phase >= 4 || p.overloadTimer > 0) {
    const auraR = (p.phase === 5 ? 64 : 50) * s + Math.sin(time * 10) * 5;
    const auraGrad = ctx.createRadialGradient(0, 0, 12 * s, 0, 0, auraR);
    if (p.phase === 5) {
      auraGrad.addColorStop(0, 'rgba(250, 204, 21, 0.58)');
      auraGrad.addColorStop(0.5, 'rgba(239, 68, 68, 0.28)');
      auraGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
    } else {
      auraGrad.addColorStop(0, 'rgba(251, 146, 60, 0.4)');
      auraGrad.addColorStop(1, 'rgba(251, 146, 60, 0)');
    }
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.fill();

    // Subtle lightning arcs around Phase 5 Black Titan!
    if (p.phase === 5) {
      ctx.save();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 3; i++) {
        const a = time * 4 + (i * Math.PI * 2) / 3;
        const rx = Math.cos(a) * 44 * s;
        const ry = Math.sin(a) * 34 * s;
        ctx.beginPath();
        ctx.moveTo(rx - 5, ry - 4);
        ctx.lineTo(rx + 2, ry);
        ctx.lineTo(rx - 2, ry + 6);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Clover luck green trail glow
  if (p.cloverTimer > 0) {
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.7)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 42 * s, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Ram energy cone when dashing!
  if (p.ramTimer > 0) {
    ctx.save();
    const coneColor =
      p.phase === 5
        ? 'rgba(250, 204, 21, 0.85)'
        : p.phase === 4
          ? 'rgba(251, 146, 60, 0.78)'
          : 'rgba(255, 255, 255, 0.65)';
    const coneGrad = ctx.createLinearGradient(0, 0, 74 * s, 0);
    coneGrad.addColorStop(0, coneColor);
    coneGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(68 * s, 0);
    ctx.lineTo(-10 * s, -36 * s);
    ctx.lineTo(-10 * s, 36 * s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Rotate & squash-stretch (extra heroic scale boost when BORREGOMUTADO!)
  ctx.rotate(p.rotation);
  const mutantScale = isMutant ? Math.max(1.22, 1.15) : 1;
  ctx.scale(p.squashX * s * mutantScale, p.squashY * s * mutantScale);

  // BORREGOMUTADO GIANT FLAPPING DRAGON/PHOENIX WINGS!
  if (isMutant) {
    const wingBeat = Math.sin(time * 22) * 0.42;
    const drawWing = (flipY: number, back: boolean) => {
      ctx.save();
      ctx.translate(-10, -8);
      ctx.rotate((back ? -0.45 : -0.15) + wingBeat * flipY);
      const wg = ctx.createLinearGradient(0, 0, -68, -46);
      wg.addColorStop(0, back ? '#7F1D1D' : '#B91C1C');
      wg.addColorStop(0.55, back ? '#EA580C' : '#F97316');
      wg.addColorStop(1, '#FDE047');
      ctx.fillStyle = wg;
      ctx.strokeStyle = '#1C0A05';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-24, -46, -64, -52);
      ctx.lineTo(-50, -24);
      ctx.lineTo(-68, -18);
      ctx.lineTo(-42, 0);
      ctx.lineTo(-54, 14);
      ctx.quadraticCurveTo(-22, 16, 0, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Wing bone rib lines
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-2, -2);
      ctx.lineTo(-56, -42);
      ctx.moveTo(-2, 0);
      ctx.lineTo(-58, -14);
      ctx.stroke();
      ctx.restore();
    };
    drawWing(-0.6, true);
    drawWing(1, false);
  }

  // Full-body custom Canvas 2D skin redesign (replaces base silhouette entirely for all 30 skins!)
  const usedCustomSkin =
    !isMutant && p.skinId && p.skinId !== 'classic' && drawRedesignedSkin(ctx, p, time);
  if (!usedCustomSkin) {

  // Champion Obsidian & Crimson Cape on Phase 5 (when not mutated)!
  if (p.phase === 5 && !isMutant) {
    const flap = Math.sin(time * 18) * 9;
    ctx.fillStyle = '#991B1B';
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, -12);
    ctx.quadraticCurveTo(-38, -20 + flap, -64, 4 + flap);
    ctx.lineTo(-52, 24 + flap * 0.7);
    ctx.quadraticCurveTo(-24, 15, -4, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#450A0A';
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.lineTo(-54, 8 + flap * 0.8);
    ctx.lineTo(-48, 17 + flap * 0.7);
    ctx.closePath();
    ctx.fill();
  }

  // Back fluffy tail (fiery tuft when mutated or Borrego!)
  const isBorrego = p.hero === 'borrego';
  if (isBorrego || isMutant) {
    ctx.fillStyle = isMutant ? '#F97316' : pal.wool;
    ctx.strokeStyle = isMutant ? '#FEF08A' : p.phase === 5 ? '#F59E0B' : pal.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-34, -2, isMutant ? 12 : 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Draw Capibara or Cheems body when NOT mutated (Borrego & Mutant share legs/muscular body below)
  if (!isMutant && p.hero === 'capibara') {
    drawCapibaraBody(ctx, p, time);
    drawCapibaraHead(ctx, p, time, false);
  } else if (!isMutant && p.hero === 'cheems') {
    drawCheemsBody(ctx, p, time);
    drawCheemsHead(ctx, p, time, false);
  } else {

  // Legs & hooves (massive clawed/armored golden hooves when mutated!)
  const legSwing = p.grounded ? Math.sin(p.legCycle * 1.4) * 10 : Math.sin(time * 8) * 5;
  const drawLeg = (lx: number, ly: number, ang: number) => {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang);
    ctx.fillStyle = isMutant ? '#271419' : pal.leg;
    ctx.strokeStyle = isMutant ? '#F97316' : pal.ink;
    ctx.lineWidth = 2.8;
    roundRectPath(ctx, isMutant ? -7 : -5, 0, isMutant ? 14 : 10, isMutant ? 20 : 17, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isMutant ? '#FACC15' : pal.hoof;
    roundRectPath(ctx, isMutant ? -7.5 : -5.5, isMutant ? 13 : 11, isMutant ? 15 : 11, 9, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };
  drawLeg(-18, 16, p.grounded ? -legSwing * 0.04 : 0.45);
  drawLeg(-6, 18, p.grounded ? legSwing * 0.04 : 0.25);
  if (!isMutant) {
    drawLeg(10, 18, p.grounded ? -legSwing * 0.04 : -0.35);
    drawLeg(20, 15, p.grounded ? legSwing * 0.04 : -0.55);
  }

  if (isMutant) {
    // HEROIC MUSCULAR BODY & BROAD CHEST (BORREGOMUTADO!)
    // Back arm flexing
    ctx.save();
    ctx.fillStyle = '#3B181E';
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(22, 12, 12, 7.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Muscular V-taper torso
    const bodyGrad = ctx.createLinearGradient(-22, -22, 24, 22);
    bodyGrad.addColorStop(0, '#181018');
    bodyGrad.addColorStop(0.55, '#3F1218');
    bodyGrad.addColorStop(1, '#7F1D1D');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-28, -8);
    ctx.quadraticCurveTo(-18, -28, 10, -24);
    ctx.quadraticCurveTo(26, -16, 24, 8);
    ctx.quadraticCurveTo(10, 26, -14, 22);
    ctx.quadraticCurveTo(-30, 14, -28, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted pectorals & glowing magma core veins
    ctx.strokeStyle = '#FB923C';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(8, -4, 11, 0.2, Math.PI * 0.9);
    ctx.moveTo(-4, 6);
    ctx.lineTo(14, 6);
    ctx.moveTo(-2, 13);
    ctx.lineTo(12, 13);
    ctx.stroke();

    // Glowing fiery power core in center of chest
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(8, -3, 4.5 + Math.sin(time * 18) * 1.1, 0, Math.PI * 2);
    ctx.fill();

    // Huge front muscular shoulder & flexing bicep arm!
    ctx.save();
    ctx.translate(-2, 4);
    ctx.rotate(-0.18 + Math.sin(time * 12) * 0.08);
    ctx.fillStyle = '#2B1116';
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 3;
    // Bicep + deltoid
    ctx.beginPath();
    ctx.ellipse(-2, -4, 14, 11, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Forearm punch forward
    ctx.beginPath();
    ctx.ellipse(14, 2, 13, 8.5, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Gold fiery gauntlet bracer + fist
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = '#1C0A05';
    ctx.lineWidth = 2.4;
    roundRectPath(ctx, 18, -6, 12, 15, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else {
    // Fluffy wool body shifting from Cream -> Brown -> Obsidian Black!
    ctx.fillStyle = pal.wool;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    const puffs: [number, number, number][] = [
      [-22, 4, 15],
      [-16, -12, 16],
      [-2, -19, 17],
      [13, -15, 15],
      [-10, 16, 15],
      [6, 17, 15],
      [20, 6, 14],
      [0, 0, 22],
    ];
    for (const [px, py, pr] of puffs) {
      ctx.moveTo(px + pr, py);
      ctx.arc(px, py, pr, 0, Math.PI * 2);
    }
    ctx.fill();

    // Crisp metallic/gold rim light on Phase 4 & 5 so the dark/black ram pops dramatically!
    ctx.strokeStyle = p.phase === 5 ? '#FACC15' : p.phase === 4 ? '#FB923C' : pal.ink;
    ctx.lineWidth = p.phase >= 4 ? 3 : 3.2;
    ctx.beginPath();
    ctx.arc(-22, 4, 15, Math.PI * 0.5, Math.PI * 1.35);
    ctx.arc(-16, -12, 16, Math.PI * 0.9, Math.PI * 1.7);
    ctx.arc(-2, -19, 17, Math.PI * 1.1, Math.PI * 1.9);
    ctx.arc(13, -15, 15, Math.PI * 1.25, Math.PI * 2.1);
    ctx.stroke();

    // Subtle sheen puff on top back for 3D pro volume on dark wool
    ctx.fillStyle = pal.woolHighlight;
    ctx.beginPath();
    ctx.ellipse(-6, -14, 13, 6, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Interior belly shade
    ctx.fillStyle = pal.woolShade;
    ctx.beginPath();
    ctx.ellipse(-2, 11, 24, 12, 0, 0, Math.PI);
    ctx.fill();

    // Gold champion chest belt on Phase 5!
    if (p.phase === 5) {
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 2.2;
      ctx.save();
      ctx.rotate(-0.35);
      ctx.fillRect(-10, -2, 26, 6);
      ctx.strokeRect(-10, -2, 26, 6);
      ctx.restore();
    }
  }

  if (isMutant && p.hero === 'capibara') {
    drawCapibaraHead(ctx, p, time, true);
  } else if (isMutant && p.hero === 'cheems') {
    drawCheemsHead(ctx, p, time, true);
  } else {
  // Back ear
  ctx.fillStyle = pal.face;
  ctx.strokeStyle = p.phase === 5 ? '#52525B' : pal.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(30, -10, 9, 4.5, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Face oval
  ctx.fillStyle = pal.face;
  ctx.strokeStyle = p.phase === 5 ? '#F59E0B' : pal.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(21, -2, 16, 14, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Champion Headband on Phase 4!
  if (p.phase === 4) {
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = pal.ink;
    roundRectPath(ctx, 4, -14, 30, 7, 3);
    ctx.fill();
    ctx.stroke();
    const rw = Math.sin(time * 14) * 4;
    ctx.beginPath();
    ctx.moveTo(4, -11);
    ctx.lineTo(-14, -17 + rw);
    ctx.lineTo(-11, -10 + rw);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Front wool bangs on forehead
  ctx.fillStyle = pal.wool;
  ctx.strokeStyle = p.phase === 5 ? '#F59E0B' : pal.ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(12, -16, 9, 0, Math.PI * 2);
  ctx.arc(21, -17, 9.5, 0, Math.PI * 2);
  ctx.arc(29, -14, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Front ear
  ctx.fillStyle = pal.face;
  ctx.strokeStyle = pal.ink;
  ctx.beginPath();
  ctx.ellipse(5, -6, 10, 5, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = pal.earInner;
  ctx.beginPath();
  ctx.ellipse(5, -6, 6, 2.5, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Horns scaling across the 5 evolution phases (or blazing titan horns when Borregomutado!)
  drawHorns(
    ctx,
    isMutant ? 5 : p.phase,
    isMutant ? '#EA580C' : cfg.hornColor,
    isMutant ? '#FEF08A' : cfg.hornTipColor,
    time
  );

  // Rosy cheeks only in Phases 1–3 (hidden when Borregomutado!); battle scar in Phase 5 or mutant!
  if (!isMutant && p.phase <= 3) {
    ctx.fillStyle = p.phase === 1 ? 'rgba(244, 114, 140, 0.48)' : 'rgba(244, 114, 140, 0.28)';
    ctx.beginPath();
    ctx.ellipse(15, 3, 4.5, 2.6, 0, 0, Math.PI * 2);
    ctx.ellipse(30, 2, 4, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (isMutant || p.phase === 5) {
    // Cool glowing gold battle mark across cheek!
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(27, -9);
    ctx.lineTo(29, 4);
    ctx.stroke();
  }

  // Eyes (cute dark shiny -> fiery glowing gold/amber -> blazing white-fire in Borregomutado!)
  const isBlink = !isMutant && p.blinkTimer > 0 && p.blinkTimer < 0.11;
  if (isBlink) {
    ctx.strokeStyle = p.phase >= 4 ? '#FACC15' : pal.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(15, -3);
    ctx.lineTo(20, -3);
    ctx.moveTo(25, -3);
    ctx.lineTo(30, -3);
    ctx.stroke();
  } else {
    for (const [ex, ey, er] of [
      [18, -3, isMutant ? 4.8 : p.phase === 1 ? 4.4 : 3.9],
      [28, -3, isMutant ? 4.5 : p.phase === 1 ? 4.1 : 3.6],
    ]) {
      if (isMutant) {
        ctx.fillStyle = '#F97316';
        ctx.beginPath();
        ctx.arc(ex, ey, er + 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(ex + 0.5, ey, er * 0.95, er * 0.68, -0.18, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.phase === 5) {
        // Blazing intimidating golden-crimson Titan eyes!
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(ex, ey, er + 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.ellipse(ex + 0.5, ey, er, er * 0.72, -0.15, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.phase === 4) {
        // Fierce amber eyes!
        ctx.fillStyle = '#1A110C';
        ctx.beginPath();
        ctx.arc(ex, ey, er + 0.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.arc(ex + 0.3, ey, er * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(ex - 0.9, ey - 1.1, er * 0.3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#2B180E';
        ctx.beginPath();
        ctx.arc(ex, ey, er, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(ex - 1.2, ey - 1.3, er * 0.38, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Fierce hero eyebrows for Phase 3 (light), 4 & 5 / Mutant (aggressive pro!)
  if (isMutant || p.phase >= 3 || p.ramTimer > 0) {
    ctx.strokeStyle = isMutant ? '#FEF08A' : p.phase === 5 ? '#FACC15' : pal.ink;
    ctx.lineWidth = isMutant ? 3.8 : p.phase >= 4 ? 3.2 : 2.2;
    ctx.beginPath();
    ctx.moveTo(12, isMutant || p.phase >= 4 ? -10 : -8.5);
    ctx.lineTo(21, -6.2);
    ctx.moveTo(34, isMutant || p.phase >= 4 ? -10 : -8.5);
    ctx.lineTo(25, -6.2);
    ctx.stroke();
  }

  // Mouth: fiery roaring mouth in Borregomutado -> pacifier (1) -> smile (2-3) -> fierce grin (4-5)!
  if (isMutant) {
    ctx.fillStyle = '#F97316';
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(26, 6, 7.5, 5, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.ellipse(27, 6, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.phase === 1) {
    ctx.fillStyle = '#60A5FA';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(25, 6, 6.2, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#93C5FD';
    ctx.beginPath();
    ctx.arc(25, 6, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#60A5FA';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(25, 10, 3.8, 0, Math.PI * 2);
    ctx.stroke();
  } else if (p.phase >= 4) {
    // Fierce confident smirk!
    ctx.strokeStyle = p.phase === 5 ? '#F8FAFC' : pal.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(18, 6);
    ctx.quadraticCurveTo(25, 8, 31, 3.5);
    ctx.stroke();
    if (p.phase === 5) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(26, 6);
      ctx.lineTo(28, 10);
      ctx.lineTo(30, 5);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#E16F7C';
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(24, 3, 4, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
  }
  } // end Borrego head
  } // end Borrego/Mutant branch

  } // end default hero body/skin branch

  ctx.restore();

  // Golden shield bubble around player
  if (p.shieldActive) {
    ctx.save();
    ctx.translate(p.x, p.y);
    const sr = 42 * s + Math.sin(time * 7) * 2;
    ctx.fillStyle = 'rgba(250, 204, 21, 0.14)';
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, sr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Magnet ring pulse
  if (p.magnetTimer > 0) {
    ctx.save();
    ctx.translate(p.x, p.y);
    const mr = 50 * s + ((time * 80) % 30);
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.5 - ((time * 80) % 30) / 60})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, mr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Parry flash aura right after hitting a parry orb!
  if (p.parryAnimTimer > 0) {
    ctx.save();
    ctx.translate(p.x, p.y);
    const pr = (46 + (0.35 - p.parryAnimTimer) * 120) * s;
    ctx.strokeStyle = `rgba(244, 114, 182, ${Math.min(1, p.parryAnimTimer * 3)})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, pr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawProjectile(ctx: CanvasRenderingContext2D, proj: Projectile, time: number) {
  ctx.save();
  ctx.translate(proj.x, proj.y);

  // Custom skin-themed player shot (all 30 skins!)
  if (
    proj.owner === 'player' &&
    proj.skinId &&
    proj.skinId !== 'classic' &&
    (proj.kind === 'spit' || proj.kind === 'mega_spit' || proj.kind === 'fire_blast') &&
    drawSkinProjectile(ctx, proj, time)
  ) {
    ctx.restore();
    return;
  }

  if (proj.kind === 'fire_blast') {
    // Roaring Borregomutado Fire Blast!
    const flicker = 1 + Math.sin(time * 36 + proj.id) * 0.14;
    const fg = ctx.createRadialGradient(2, 0, 3, 0, 0, proj.r * 2.1);
    fg.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    fg.addColorStop(0.35, 'rgba(253, 224, 71, 0.85)');
    fg.addColorStop(0.7, 'rgba(249, 115, 22, 0.55)');
    fg.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(0, 0, proj.r * 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Swept flame tail pointing left
    ctx.fillStyle = '#EA580C';
    ctx.strokeStyle = '#7F1D1D';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(proj.r * 1.15, 0);
    ctx.quadraticCurveTo(-proj.r * 0.3, -proj.r * 1.15 * flicker, -proj.r * 2.5, -proj.r * 0.25);
    ctx.lineTo(-proj.r * 1.7, 0);
    ctx.lineTo(-proj.r * 2.4, proj.r * 0.35);
    ctx.quadraticCurveTo(-proj.r * 0.3, proj.r * 1.15 * flicker, proj.r * 1.15, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner bright yellow-white core
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.ellipse(proj.r * 0.25, 0, proj.r * 0.78, proj.r * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(proj.r * 0.45, 0, proj.r * 0.32, 0, Math.PI * 2);
    ctx.fill();
  } else if (proj.kind === 'spit' || proj.kind === 'mega_spit') {
    const isMega = proj.kind === 'mega_spit';
    // Trailing bubbles
    ctx.fillStyle = isMega ? 'rgba(253, 224, 71, 0.55)' : 'rgba(125, 211, 252, 0.55)';
    ctx.beginPath();
    ctx.arc(-proj.r * 1.1, Math.sin(time * 24 + proj.id) * 3, proj.r * 0.48, 0, Math.PI * 2);
    ctx.arc(-proj.r * 1.85, Math.cos(time * 20 + proj.id) * 2, proj.r * 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Main comic spit blob
    ctx.fillStyle = isMega ? '#FDE047' : '#38BDF8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, proj.r * 1.25, proj.r * 0.86, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bright glossy droplet highlight
    ctx.fillStyle = isMega ? '#FEF9C3' : '#E0F2FE';
    ctx.beginPath();
    ctx.ellipse(proj.r * 0.25, -proj.r * 0.26, proj.r * 0.48, proj.r * 0.24, -0.2, 0, Math.PI * 2);
    ctx.fill();

    if (isMega) {
      drawMiniStar(ctx, 0, 0, proj.r * 0.72, '#FFFFFF');
    }
  } else if (proj.kind === 'parry_orb') {
    const pulse = 1 + Math.sin(time * 16 + proj.id) * 0.14;
    ctx.scale(pulse, pulse);
    const isBbq = proj.shotStyle === 'bbq_sauce';

    // Outer hot pink parry halo (super clear cue!)
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, proj.r * 2.35);
    glow.addColorStop(0, isBbq ? 'rgba(244, 114, 182, 0.95)' : 'rgba(244, 114, 182, 0.9)');
    glow.addColorStop(0.55, isBbq ? 'rgba(234, 88, 12, 0.45)' : 'rgba(236, 72, 153, 0.42)');
    glow.addColorStop(1, 'rgba(236, 72, 153, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, proj.r * 2.35, 0, Math.PI * 2);
    ctx.fill();

    // Spinning dashed ring signaling "PARRY!"
    ctx.save();
    ctx.rotate(time * 6);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, proj.r + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    if (isBbq) {
      // Glowing BBQ Sauce Bottle / Splash Parry Orb!
      ctx.rotate(-0.4 + Math.sin(time * 10 + proj.id) * 0.25);
      ctx.fillStyle = proj.owner === 'reflected' ? '#06B6D4' : '#DB2777';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.8;
      roundRectPath(ctx, -10, -10, 20, 24, 6);
      ctx.fill();
      ctx.stroke();
      // Sauce bottle nozzle cap
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-5, -18, 10, 9);
      ctx.strokeRect(-5, -18, 10, 9);
      // Label
      ctx.fillStyle = '#FFFBEB';
      ctx.fillRect(-8, -2, 16, 10);
      ctx.fillStyle = '#7C2D12';
      ctx.font = '800 7px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('BBQ', 0, 3);
    } else {
      ctx.fillStyle = proj.owner === 'reflected' ? '#22D3EE' : '#EC4899';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, proj.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawMiniStar(ctx, 0, 0, proj.r * 0.65, '#FDF2F8');
    }
  } else if (proj.shotStyle === 'chile') {
    // Spinning spicy red chili pepper!
    ctx.rotate(time * -9 + proj.id);
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.quadraticCurveTo(0, -11, 14, -4);
    ctx.quadraticCurveTo(6, 11, -14, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#16A34A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(12, -3);
    ctx.lineTo(18, -9);
    ctx.stroke();
  } else if (proj.shotStyle === 'bone') {
    // Spinning cartoon bone!
    ctx.rotate(time * -11 + proj.id);
    ctx.fillStyle = '#FFFBEB';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.fillRect(-10, -4, 20, 8);
    ctx.strokeRect(-10, -4, 20, 8);
    for (const [bx, by] of [
      [-11, -4],
      [-11, 4],
      [11, -4],
      [11, 4],
    ]) {
      ctx.beginPath();
      ctx.arc(bx, by, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (proj.shotStyle === 'fork') {
    // Flying silver fork!
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(-2, -2.5, 18, 5);
    ctx.strokeRect(-2, -2.5, 18, 5);
    ctx.fillRect(-10, -7, 10, 14);
    ctx.strokeRect(-10, -7, 10, 14);
    ctx.beginPath();
    ctx.moveTo(-10, -5);
    ctx.lineTo(-18, -5);
    ctx.moveTo(-10, 0);
    ctx.lineTo(-18, 0);
    ctx.moveTo(-10, 5);
    ctx.lineTo(-18, 5);
    ctx.stroke();
  } else if (proj.shotStyle === 'fireball') {
    // Blazing BBQ Grill Fireball!
    const flicker = 1 + Math.sin(time * 24 + proj.id) * 0.16;
    ctx.scale(flicker, flicker);
    const fg = ctx.createRadialGradient(0, 0, 2, 0, 0, proj.r * 1.9);
    fg.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
    fg.addColorStop(0.5, 'rgba(249, 115, 22, 0.7)');
    fg.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(0, 0, proj.r * 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#EA580C';
    ctx.strokeStyle = '#7C2D12';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, proj.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(-2, -1, proj.r * 0.52, 0, Math.PI * 2);
    ctx.fill();
  } else if (proj.shotStyle === 'taco') {
    // Spinning crispy taco projectile!
    ctx.rotate(time * -8 + proj.id);
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 6, 13, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(-10, 2, 20, 4);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(-7, 1, 6, 3);
  } else {
    // Classic dark spiky projectile
    ctx.rotate(time * -8 + proj.id);
    ctx.fillStyle = '#4C1D95';
    ctx.strokeStyle = '#F87171';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? proj.r * 1.2 : proj.r * 0.72;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(0, 0, proj.r * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawBoss(ctx: CanvasRenderingContext2D, b: BossState, time: number) {
  if (
    b.config.species === 'caiman' ||
    b.config.species === 'cat' ||
    b.config.species === 'syringe' ||
    b.config.species === 'wolf' ||
    b.config.species === 'hydra_sheep' ||
    b.config.species === 'godin_vamp'
  ) {
    ctx.save();
    if (b.defeated) {
      ctx.translate(b.x, b.y);
      ctx.rotate(Math.sin(time * 24) * 0.28);
      ctx.globalAlpha = Math.max(0, 1 - b.defeatTimer * 0.9);
      ctx.scale(1 + b.defeatTimer * 0.35, 1 - b.defeatTimer * 0.15);
      ctx.translate(-b.x, -b.y);
    }
    drawExtraBoss(ctx, b, time);
    ctx.restore();
    return;
  }
  const cfg = b.config;
  ctx.save();
  ctx.translate(b.x, b.y);

  if (b.defeated) {
    ctx.rotate(Math.sin(time * 24) * 0.28);
    ctx.globalAlpha = Math.max(0, 1 - b.defeatTimer * 0.9);
    ctx.scale(1 + b.defeatTimer * 0.35, 1 - b.defeatTimer * 0.15);
  } else if (b.hitFlash > 0) {
    ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
  }

  // Enraged Phase 2 fiery aura!
  if (b.phase === 2 && !b.defeated) {
    const r = 82 + Math.sin(time * 12) * 8;
    const g = ctx.createRadialGradient(0, 0, 22, 0, 0, r);
    g.addColorStop(0, 'rgba(239, 68, 68, 0.55)');
    g.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const fillBody = b.hitFlash > 0.05 ? '#FFFFFF' : cfg.bodyColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;

  // FINAL BOSS #10: LA PARRILLA DE BARBACOA!
  if (cfg.species === 'grill') {
    const flameBoost = b.phase === 2 ? 1.38 : 1;
    // Roaring fire flames erupting from top grates!
    for (let i = 0; i < 6; i++) {
      const fx = -42 + i * 17;
      const fh = (26 + Math.sin(time * 18 + i * 1.7) * 14) * flameBoost;
      ctx.fillStyle = i % 2 === 0 ? '#EF4444' : '#F97316';
      ctx.beginPath();
      ctx.moveTo(fx - 11, -10);
      ctx.quadraticCurveTo(fx, -12 - fh, fx + 11, -10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.moveTo(fx - 5, -10);
      ctx.quadraticCurveTo(fx, -10 - fh * 0.55, fx + 5, -10);
      ctx.closePath();
      ctx.fill();
    }

    // Iron grill legs & wheels
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-34, 34);
    ctx.lineTo(-42, 66);
    ctx.moveTo(34, 34);
    ctx.lineTo(42, 66);
    ctx.stroke();
    ctx.fillStyle = '#374151';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-42, 68, 12, 0, Math.PI * 2);
    ctx.arc(42, 68, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Open hinged grill lid in back!
    ctx.fillStyle = b.hitFlash > 0.05 ? '#FFFFFF' : '#374151';
    ctx.beginPath();
    ctx.arc(14, -40, 52, Math.PI * 1.05, Math.PI * 1.98);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Smokestack chimney puffing steam
    ctx.fillStyle = '#1F2937';
    ctx.fillRect(36, -98, 18, 36);
    ctx.strokeRect(36, -98, 18, 36);

    // Massive charcoal barrel body
    ctx.fillStyle = fillBody;
    roundRectPath(ctx, -60, -16, 120, 56, 20);
    ctx.fill();
    ctx.stroke();

    // Glowing red-hot grill grates strip
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(-52, -16, 104, 12);
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 2.4;
    for (let gx = -44; gx <= 44; gx += 11) {
      ctx.beginPath();
      ctx.moveTo(gx, -16);
      ctx.lineTo(gx, -4);
      ctx.stroke();
    }

    // Wooden side shelf with BBQ sauce bottle icon
    ctx.fillStyle = '#B45309';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.fillRect(58, 0, 26, 10);
    ctx.strokeRect(58, 0, 26, 10);

    // Angry glowing ember eyes & wide fiery mouth!
    for (const ex of [-28, 12]) {
      ctx.fillStyle = '#FEF08A';
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(ex, 10, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.arc(ex - 3, 10, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Fiery jaw grate
    ctx.fillStyle = '#F97316';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundRectPath(ctx, -36, 24, 58, 11, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (cfg.species === 'bat') {
    const flap = Math.sin(time * (b.phase === 2 ? 16 : 11)) * 28;
    // Giant bat wings
    ctx.fillStyle = '#3B0764';
    ctx.beginPath();
    ctx.moveTo(-20, -4);
    ctx.quadraticCurveTo(-76, -54 + flap, -104, -6 + flap * 0.7);
    ctx.lineTo(-68, 22 + flap * 0.3);
    ctx.lineTo(-22, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(20, -4);
    ctx.quadraticCurveTo(76, -54 + flap, 104, -6 + flap * 0.7);
    ctx.lineTo(68, 22 + flap * 0.3);
    ctx.lineTo(22, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = fillBody;
    ctx.beginPath();
    ctx.ellipse(0, 0, 48, 44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pointy ears
    ctx.beginPath();
    ctx.moveTo(-32, -26);
    ctx.lineTo(-42, -62);
    ctx.lineTo(-10, -36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(32, -26);
    ctx.lineTo(42, -62);
    ctx.lineTo(10, -36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (cfg.species === 'rat') {
    // Giant curly tail
    ctx.strokeStyle = '#F48FB1';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(46, 12);
    ctx.quadraticCurveTo(84, -18 + Math.sin(time * 9) * 14, 92, 26);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;

    ctx.fillStyle = fillBody;
    ctx.beginPath();
    ctx.ellipse(0, 4, 58, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Big round ears
    for (const ex of [-22, 14]) {
      ctx.fillStyle = fillBody;
      ctx.beginPath();
      ctx.arc(ex, -34, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F9A8D4';
      ctx.beginPath();
      ctx.arc(ex, -34, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // Snout facing left
    ctx.fillStyle = '#F472B6';
    ctx.beginPath();
    ctx.arc(-58, 6, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Giant Pig / Boar Boss!
    ctx.strokeStyle = '#F472B6';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(58, -4, 14, 0, Math.PI * 1.6);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;

    // Thick legs
    const leg = Math.sin(time * 12) * 8;
    ctx.fillStyle = fillBody;
    roundRectPath(ctx, -34 + leg, 30, 18, 24, 6);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, 16 - leg, 30, 18, 24, 6);
    ctx.fill();
    ctx.stroke();

    // Massive body
    ctx.fillStyle = fillBody;
    ctx.beginPath();
    ctx.ellipse(0, 0, 58, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ears
    ctx.fillStyle = cfg.accentColor;
    ctx.beginPath();
    ctx.ellipse(-26, -42, 13, 18, -0.4, 0, Math.PI * 2);
    ctx.ellipse(14, -42, 13, 18, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Big snout
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.ellipse(-52, 6, 18, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-57, 6, 4, 0, Math.PI * 2);
    ctx.arc(-46, 6, 4, 0, Math.PI * 2);
    ctx.fill();

    // Tusks!
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.moveTo(-48, 18);
    ctx.lineTo(-64, 6);
    ctx.lineTo(-42, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Expressive angry boss eyes
  const eyeColor = b.phase === 2 ? '#FEF08A' : '#FFFFFF';
  for (const [ex, ey] of [
    [-26, -12],
    [2, -12],
  ]) {
    ctx.fillStyle = eyeColor;
    ctx.beginPath();
    ctx.arc(ex, ey, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = b.phase === 2 ? '#DC2626' : '#1F2937';
    ctx.beginPath();
    ctx.arc(ex - 3, ey, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fierce brows
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-38, -26);
  ctx.lineTo(-14, -18);
  ctx.moveTo(14, -26);
  ctx.lineTo(-8, -18);
  ctx.stroke();

  // Boss Signature Accessory!
  ctx.lineWidth = 3;
  if (cfg.accessory === 'crown' || cfg.accessory === 'rack') {
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(-28, -42);
    ctx.lineTo(-34, -74);
    ctx.lineTo(-12, -56);
    ctx.lineTo(0, -82);
    ctx.lineTo(14, -56);
    ctx.lineTo(34, -74);
    ctx.lineTo(28, -42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (cfg.accessory === 'rack') {
      ctx.fillStyle = '#1D4ED8';
      ctx.fillRect(-52, 24, 104, 14);
      ctx.strokeRect(-52, 24, 104, 14);
    }
  } else if (cfg.accessory === 'hardhat' || cfg.accessory === 'helmet') {
    ctx.fillStyle = cfg.accentColor;
    ctx.beginPath();
    ctx.arc(-6, -34, 34, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-44, -36, 76, 9);
    ctx.strokeRect(-44, -36, 76, 9);
  } else if (cfg.accessory === 'headband') {
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(-42, -32, 84, 14);
    ctx.strokeRect(-42, -32, 84, 14);
  } else if (cfg.accessory === 'aztec') {
    const feathers = ['#EF4444', '#FACC15', '#22C55E', '#38BDF8', '#FACC15'];
    feathers.forEach((fc, i) => {
      ctx.fillStyle = fc;
      ctx.beginPath();
      ctx.ellipse(-28 + i * 14, -62, 7, 22, (i - 2) * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  } else if (cfg.accessory === 'tie') {
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(-26, 20);
    ctx.lineTo(-14, 20);
    ctx.lineTo(-10, 56);
    ctx.lineTo(-20, 68);
    ctx.lineTo(-30, 56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (cfg.accessory === 'cap') {
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(-4, -34, 30, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-52, -38, 42, 9);
    ctx.strokeRect(-52, -38, 42, 9);
  } else if (cfg.accessory === 'cloud') {
    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath();
    ctx.arc(-18, -44, 18, 0, Math.PI * 2);
    ctx.arc(4, -50, 22, 0, Math.PI * 2);
    ctx.arc(24, -44, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawHorns(
  ctx: CanvasRenderingContext2D,
  phase: number,
  hornColor: string,
  tipColor: string,
  time: number
) {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;

  if (phase === 1) {
    // Tiny cute horn buds
    ctx.fillStyle = hornColor;
    ctx.beginPath();
    ctx.ellipse(10, -21, 4, 5, -0.3, 0, Math.PI * 2);
    ctx.ellipse(27, -21, 3.8, 4.8, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (phase === 2) {
    // Small curved horns
    ctx.fillStyle = hornColor;
    ctx.beginPath();
    ctx.moveTo(8, -18);
    ctx.quadraticCurveTo(0, -32, 14, -30);
    ctx.quadraticCurveTo(10, -23, 14, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Classic spiral ram horns growing larger & shinier from phase 3 -> 4 -> 5!
    const hs = phase === 3 ? 1.0 : phase === 4 ? 1.25 : 1.45;
    ctx.save();
    ctx.translate(9, -18);
    ctx.scale(hs, hs);
    ctx.fillStyle = hornColor;
    ctx.beginPath();
    ctx.arc(0, -6, 11, Math.PI * 0.25, Math.PI * 1.9, false);
    ctx.lineTo(4, -2);
    ctx.arc(-1, -5, 4.5, Math.PI * 1.9, Math.PI * 0.3, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Horn tip ridges
    ctx.strokeStyle = tipColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-2, -6, 8, Math.PI * 0.7, Math.PI * 1.5);
    ctx.stroke();
    ctx.restore();

    // Front right side horn curl
    ctx.save();
    ctx.translate(27, -18);
    ctx.scale(hs * 0.85, hs * 0.85);
    ctx.fillStyle = hornColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(2, -6, 9.5, Math.PI * 1.1, Math.PI * 2.6, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Sparkling crown shimmer on Phase 5 Titan!
    if (phase === 5) {
      const tw = 0.75 + Math.sin(time * 12) * 0.25;
      drawMiniStar(ctx, 4, -36, 7 * tw, '#FEF08A');
      drawMiniStar(ctx, 29, -35, 6 * tw, '#FDE047');
    }
  }

  ctx.restore();
}

function drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number) {
  if (drawExtraEnemy(ctx, e, time)) {
    return;
  }
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;

  if (e.kind === 'rat') {
    const bob = Math.abs(Math.sin(time * 16 + e.phase)) * 3;
    ctx.translate(0, -bob);
    // Curly pink tail
    ctx.strokeStyle = '#F48FB1';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(18, 4);
    ctx.quadraticCurveTo(32, -4 + Math.sin(time * 14) * 5, 36, 8);
    ctx.stroke();
    // Body
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.fillStyle = '#6B7280';
    ctx.beginPath();
    ctx.ellipse(0, 2, 20, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Ear
    ctx.fillStyle = '#6B7280';
    ctx.beginPath();
    ctx.arc(-8, -10, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F9A8D4';
    ctx.beginPath();
    ctx.arc(-8, -10, 4, 0, Math.PI * 2);
    ctx.fill();
    // Snout facing left
    ctx.fillStyle = '#F472B6';
    ctx.beginPath();
    ctx.arc(-20, 2, 3.5, 0, Math.PI * 2);
    ctx.fill();
    // Angry eye
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-11, -1, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(-12, -1, 2, 0, Math.PI * 2);
    ctx.fill();
    // Little running feet
    const step = Math.sin(time * 22 + e.phase) * 4;
    ctx.fillStyle = '#F9A8D4';
    ctx.fillRect(-10 + step, 12, 7, 4);
    ctx.fillRect(6 - step, 12, 7, 4);
  } else if (e.kind === 'bat') {
    const flap = Math.sin(time * 18 + e.phase) * 14;
    // Left & right wings
    ctx.fillStyle = '#581C87';
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.quadraticCurveTo(-24, -18 + flap, -34, -2 + flap * 0.7);
    ctx.lineTo(-20, 8 + flap * 0.3);
    ctx.lineTo(-6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.quadraticCurveTo(24, -18 + flap, 34, -2 + flap * 0.7);
    ctx.lineTo(20, 8 + flap * 0.3);
    ctx.lineTo(6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Round fuzzy body
    ctx.fillStyle = '#7E22CE';
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pointy ears
    ctx.beginPath();
    ctx.moveTo(-11, -10);
    ctx.lineTo(-14, -24);
    ctx.lineTo(-3, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(11, -10);
    ctx.lineTo(14, -24);
    ctx.lineTo(3, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing yellow eyes & fangs
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(-5, -2, 3.6, 0, Math.PI * 2);
    ctx.arc(5, -2, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-6, -2, 1.6, 0, Math.PI * 2);
    ctx.arc(4, -2, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-5, 6);
    ctx.lineTo(-3, 11);
    ctx.lineTo(-1, 6);
    ctx.moveTo(1, 6);
    ctx.lineTo(3, 11);
    ctx.lineTo(5, 6);
    ctx.fill();
  } else if (e.kind === 'pig') {
    const bounce = Math.abs(Math.sin(time * 12 + e.phase)) * 4;
    ctx.translate(0, -bounce);
    // Curly tail
    ctx.strokeStyle = '#F472B6';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(24, -2, 6, 0, Math.PI * 1.6);
    ctx.stroke();
    // Legs
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    const leg = Math.sin(time * 16 + e.phase) * 5;
    ctx.fillStyle = '#F9A8D4';
    roundRectPath(ctx, -16 + leg, 12, 9, 13, 3);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, 8 - leg, 12, 9, 13, 3);
    ctx.fill();
    ctx.stroke();
    // Plump pink pig body
    ctx.fillStyle = '#F9A8D4';
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Ears
    ctx.fillStyle = '#F472B6';
    ctx.beginPath();
    ctx.ellipse(-10, -18, 6, 8, -0.4, 0, Math.PI * 2);
    ctx.ellipse(4, -18, 6, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Big snout facing left
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.ellipse(-22, 3, 8, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-24, 3, 1.8, 0, Math.PI * 2);
    ctx.arc(-19, 3, 1.8, 0, Math.PI * 2);
    ctx.fill();
    // Angry eye + brow
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-12, -5, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-13, -5, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-17, -12);
    ctx.lineTo(-8, -9);
    ctx.stroke();
    // Hard hat helmet for tougher pigs on higher levels!
    if (e.helmet) {
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(-2, -13, 16, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(-20, -15, 36, 5);
      ctx.strokeRect(-20, -15, 36, 5);
    }
  } else if (e.kind === 'wolf') {
    // Fierce gray-slate WOLF!
    const run = Math.sin(time * 18 + e.phase) * 5;
    // Bushy tail
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.ellipse(24, 0, 12, 6, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Legs
    ctx.fillStyle = '#334155';
    ctx.fillRect(-14 + run, 10, 7, 13);
    ctx.strokeRect(-14 + run, 10, 7, 13);
    ctx.fillRect(8 - run, 10, 7, 13);
    ctx.strokeRect(8 - run, 10, 7, 13);
    // Muscular body
    ctx.fillStyle = '#64748B';
    ctx.beginPath();
    ctx.ellipse(0, 2, 22, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Sharp ears
    ctx.beginPath();
    ctx.moveTo(-16, -8);
    ctx.lineTo(-18, -24);
    ctx.lineTo(-6, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Snarling snout facing left
    ctx.fillStyle = '#94A3B8';
    ctx.beginPath();
    ctx.moveTo(-16, -5);
    ctx.lineTo(-32, 2);
    ctx.lineTo(-16, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Fang
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-24, 5);
    ctx.lineTo(-22, 11);
    ctx.lineTo(-19, 5);
    ctx.fill();
    // Fierce yellow eye
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(-13, -3, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (e.kind === 'raccoon') {
    // Plump striped-tail RACCOON with bandit mask!
    const bob = Math.abs(Math.sin(time * 15 + e.phase)) * 3;
    ctx.translate(0, -bob);
    // Striped fluffy tail
    ctx.fillStyle = '#94A3B8';
    ctx.beginPath();
    ctx.ellipse(23, 2, 12, 7, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(19, -4, 4, 12);
    ctx.fillRect(27, -3, 4, 10);
    // Round body
    ctx.fillStyle = '#9CA3AF';
    ctx.beginPath();
    ctx.ellipse(0, 2, 20, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Ears
    ctx.beginPath();
    ctx.arc(-12, -12, 5.5, 0, Math.PI * 2);
    ctx.arc(0, -13, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Iconic black bandit mask!
    ctx.fillStyle = '#1E293B';
    roundRectPath(ctx, -20, -6, 18, 9, 4);
    ctx.fill();
    // Bright eyes inside mask
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-14, -2, 2.4, 0, Math.PI * 2);
    ctx.arc(-7, -2, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(-15, -2, 1.2, 0, Math.PI * 2);
    ctx.arc(-8, -2, 1.2, 0, Math.PI * 2);
    ctx.fill();
    // Little nose
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(-22, 3, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'eagle') {
    // Soaring golden-brown EAGLE!
    const flap = Math.sin(time * 14 + e.phase) * 16;
    ctx.fillStyle = '#78350F';
    ctx.beginPath();
    ctx.moveTo(-4, -2);
    ctx.quadraticCurveTo(10, -28 + flap, 34, -8 + flap * 0.6);
    ctx.lineTo(14, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Body
    ctx.fillStyle = '#92400E';
    ctx.beginPath();
    ctx.ellipse(0, 2, 20, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // White eagle head
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.arc(-16, -4, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hooked golden beak
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(-25, -5);
    ctx.lineTo(-34, 1);
    ctx.lineTo(-23, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Fierce eye
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-18, -6, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawCollectible(ctx: CanvasRenderingContext2D, item: Collectible, time: number) {
  const bob = Math.sin(time * 4.5 + item.bobOffset) * 6;
  ctx.save();
  ctx.translate(item.x, item.baseY + bob);

  if (item.kind === 'coin') {
    const spin = 0.78 + Math.abs(Math.cos(time * 3.8 + item.bobOffset)) * 0.22;
    ctx.scale(spin, 1);
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    drawMiniStar(ctx, 0, 0, 7, '#FFFBEB');
  } else if (item.kind === 'clover') {
    ctx.rotate(Math.sin(time * 3 + item.bobOffset) * 0.22);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    // Stem
    ctx.fillStyle = '#15803D';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-5, 16, -9, 18);
    ctx.stroke();
    // Four bright green leaves
    ctx.fillStyle = '#22C55E';
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2 + Math.PI / 4);
      ctx.beginPath();
      ctx.arc(0, -9, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#86EFAC';
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.kind === 'star') {
    const pulse = 1 + Math.sin(time * 7 + item.bobOffset) * 0.1;
    ctx.scale(pulse, pulse);
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 26);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
    glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    drawMiniStar(ctx, 0, 0, 18, '#FACC15', INK, 2.8);
    drawMiniStar(ctx, 0, -2, 8, '#FEF9C3');
  } else if (item.kind === 'syringe') {
    // Glowing green/cyan EVOLUTION SYRINGE ("jeringa de crecimiento")!
    const pulse = 1 + Math.sin(time * 8 + item.bobOffset) * 0.1;
    ctx.scale(pulse, pulse);
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 30);
    glow.addColorStop(0, 'rgba(52, 211, 153, 0.8)');
    glow.addColorStop(1, 'rgba(52, 211, 153, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(-0.68);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    // Needle tip
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(29, 0);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    // Glass barrel
    ctx.fillStyle = '#F0FDF4';
    roundRectPath(ctx, -14, -8, 30, 16, 4);
    ctx.fill();
    ctx.stroke();
    // Glowing serum liquid inside!
    ctx.fillStyle = '#10B981';
    ctx.fillRect(-10, -5.5, 22, 11);
    ctx.fillStyle = '#6EE7B7';
    ctx.fillRect(-10, -4.5, 20, 4);
    // Measurement tick marks
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    for (let tx = -6; tx <= 8; tx += 5) {
      ctx.beginPath();
      ctx.moveTo(tx, -8);
      ctx.lineTo(tx, -2);
      ctx.stroke();
    }
    // Plunger rod + cap
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(-23, -3, 9, 6);
    ctx.strokeRect(-23, -3, 9, 6);
    ctx.fillStyle = '#34D399';
    roundRectPath(ctx, -26, -10, 5, 20, 2);
    ctx.fill();
    ctx.stroke();
    // Barrel collar flange
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(-15, -12, 4, 24);
    ctx.strokeRect(-15, -12, 4, 24);
    // Tip cone
    ctx.fillStyle = '#94A3B8';
    ctx.beginPath();
    ctx.moveTo(16, -4);
    ctx.lineTo(21, -2);
    ctx.lineTo(21, 2);
    ctx.lineTo(16, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (item.kind === 'heart') {
    const pulse = 1 + Math.sin(time * 7) * 0.08;
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#EF4444';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 13);
    ctx.bezierCurveTo(-18, 2, -18, -14, 0, -5);
    ctx.bezierCurveTo(18, -14, 18, 2, 0, 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FCA5A5';
    ctx.beginPath();
    ctx.arc(-5.5, -4, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.kind === 'magnet') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(0, 0, 14, Math.PI, 0, false);
    ctx.lineTo(14, 10);
    ctx.lineTo(6, 10);
    ctx.lineTo(6, 0);
    ctx.arc(0, 0, 6, 0, Math.PI, true);
    ctx.lineTo(-6, 10);
    ctx.lineTo(-14, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(-14, 5, 8, 7);
    ctx.fillRect(6, 5, 8, 7);
    ctx.strokeRect(-14, 5, 8, 7);
    ctx.strokeRect(6, 5, 8, 7);
  } else if (item.kind === 'shield') {
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(14, -10);
    ctx.lineTo(12, 5);
    ctx.lineTo(0, 16);
    ctx.lineTo(-12, 5);
    ctx.lineTo(-14, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FEF9C3';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(7, -6);
    ctx.lineTo(6, 3);
    ctx.lineTo(0, 9);
    ctx.lineTo(-6, 3);
    ctx.lineTo(-7, -6);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function drawMiniStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  fill: string,
  stroke?: string,
  lineWidth = 2
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.48;
    const ang = (i * Math.PI) / 5 - Math.PI / 2;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

function drawSpeedLines(ctx: CanvasRenderingContext2D, w: number, h: number, time: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const y = ((i * 89 + time * 120) % (h - 40)) + 20;
    const x = w - (((time * 1400 + i * 230) % (w + 220)));
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 90, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  for (const pt of particles) {
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.rotation);

    if (pt.shape === 'ring') {
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, pt.size * (1.8 - alpha * 0.8), 0, Math.PI * 2);
      ctx.stroke();
    } else if (pt.shape === 'wood') {
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = pt.outline ?? INK;
      ctx.lineWidth = 1.6;
      ctx.fillRect(-pt.size, -pt.size * 0.4, pt.size * 2, pt.size * 0.8);
      ctx.strokeRect(-pt.size, -pt.size * 0.4, pt.size * 2, pt.size * 0.8);
    } else if (pt.shape === 'star') {
      drawMiniStar(ctx, 0, 0, pt.size, pt.color, pt.outline, 1.5);
    } else if (pt.shape === 'spark') {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.moveTo(0, -pt.size);
      ctx.lineTo(pt.size * 0.35, -pt.size * 0.35);
      ctx.lineTo(pt.size, 0);
      ctx.lineTo(pt.size * 0.35, pt.size * 0.35);
      ctx.lineTo(0, pt.size);
      ctx.lineTo(-pt.size * 0.35, pt.size * 0.35);
      ctx.lineTo(-pt.size, 0);
      ctx.lineTo(-pt.size * 0.35, -pt.size * 0.35);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

function drawFloatingTexts(ctx: CanvasRenderingContext2D, texts: FloatingText[]) {
  for (const ft of texts) {
    const alpha = Math.min(1, (ft.life / ft.maxLife) * 1.6);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `700 ${ft.size}px Fredoka, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = INK;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
}
