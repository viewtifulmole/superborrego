import { getSkinById } from './skins';
import type { HeroId, PlayerState } from './types';

const INK = '#2A180D';

function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/**
 * Draws behind-body costume elements (auras, striped Tanuki tail, capes, backpacks, petals).
 */
export function drawSkinBack(ctx: CanvasRenderingContext2D, hero: HeroId, skinId: string | undefined, time: number) {
  const skin = getSkinById(skinId);
  if (!skin) return;

  ctx.save();

  // Optional soft glowing aura behind hero
  if (skin.auraColor) {
    ctx.save();
    const r = 40 + Math.sin(time * 7) * 5;
    const g = ctx.createRadialGradient(0, 0, 10, 0, 0, r);
    g.addColorStop(0, `${skin.auraColor}66`);
    g.addColorStop(1, `${skin.auraColor}00`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  switch (skin.id) {
    // === BORREGO BACKS ===
    case 'b_tanuki': {
      // Fluffy striped Tanuki raccoon-dog tail wagging!
      ctx.save();
      ctx.translate(-30, 4);
      ctx.rotate(-0.45 + Math.sin(time * 9) * 0.2);
      ctx.fillStyle = '#92400E';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(-14, 0, 18, 9.5, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Stripes
      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(-10, -7, 5, 14);
      ctx.fillRect(-20, -6.5, 5, 13);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(-14, 0, 18, 9.5, -0.1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'b_halloween': {
      // Flowing purple/orange vampire-pumpkin cape
      ctx.fillStyle = '#581C87';
      ctx.strokeStyle = '#F97316';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(8, -10);
      ctx.quadraticCurveTo(-24, -18, -50, -2 + Math.sin(time * 10) * 6);
      ctx.lineTo(-42, 16 + Math.cos(time * 10) * 5);
      ctx.quadraticCurveTo(-18, 12, 4, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'b_caballero': {
      // Moth cloak flowing behind
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(10, -10);
      ctx.quadraticCurveTo(-28, -14, -52, 4 + Math.sin(time * 11) * 5);
      ctx.lineTo(-38, 18);
      ctx.quadraticCurveTo(-16, 12, 6, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'b_erizo': {
      // Electric blue speed quills shooting back
      ctx.fillStyle = '#2563EB';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.4;
      for (const [qx, qy, ang] of [
        [-18, -16, -0.35],
        [-24, -4, -0.15],
        [-20, 8, 0.08],
      ]) {
        ctx.save();
        ctx.translate(qx, qy);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(10, -7);
        ctx.lineTo(-18, 0);
        ctx.lineTo(10, 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      break;
    }
    case 'b_astronauta': {
      // White moon backpack + glowing blue jet puff
      ctx.fillStyle = '#E2E8F0';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.6;
      rrect(ctx, -36, -16, 16, 28, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(-38, 4 + Math.sin(time * 20) * 2, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    // === CAPIBARA BACKS ===
    case 'c_vikingo': {
      ctx.fillStyle = '#1E3A8A';
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(6, -10);
      ctx.lineTo(-46, 0 + Math.sin(time * 9) * 5);
      ctx.lineTo(-36, 16);
      ctx.lineTo(4, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'c_mecha': {
      // Thruster wing
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-16, -6);
      ctx.lineTo(-44, -22);
      ctx.lineTo(-38, -2);
      ctx.lineTo(-16, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'c_sakura': {
      // Orbiting cherry blossom petals
      ctx.fillStyle = '#F9A8D4';
      for (let i = 0; i < 4; i++) {
        const a = time * 2.5 + (i * Math.PI) / 2;
        ctx.save();
        ctx.translate(Math.cos(a) * 34, Math.sin(a) * 26);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.5, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    // === CHEEMS BACKS ===
    case 'k_bonk':
    case 'k_dracula':
    case 'k_super':
    case 'k_dorado': {
      const capeColor =
        skin.id === 'k_bonk'
          ? '#B91C1C'
          : skin.id === 'k_dracula'
            ? '#991B1B'
            : skin.id === 'k_super'
              ? '#DC2626'
              : '#7E22CE';
      ctx.fillStyle = capeColor;
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(8, -10);
      ctx.quadraticCurveTo(-24, -14, -52, 2 + Math.sin(time * 12) * 6);
      ctx.lineTo(-42, 18 + Math.cos(time * 10) * 4);
      ctx.quadraticCurveTo(-18, 14, 4, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'k_cazafantasmas': {
      // Proton pack!
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.5;
      rrect(ctx, -34, -15, 16, 28, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#84CC16';
      ctx.beginPath();
      ctx.arc(-26, -6, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(-26, 4, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'k_galaxia': {
      ctx.fillStyle = '#FEF08A';
      for (let i = 0; i < 4; i++) {
        const a = time * 3 + (i * Math.PI) / 2;
        const sx = Math.cos(a) * 38;
        const sy = Math.sin(a) * 28;
        ctx.beginPath();
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    default:
      break;
  }

  // Silence unused hero lint while keeping signature clear for future hero-specific backs
  void hero;
  ctx.restore();
}

/**
 * Draws distinctive front costume details (hats, hoods, masks, visors, scarves, pixel overlay).
 */
export function drawSkinOverlay(ctx: CanvasRenderingContext2D, hero: HeroId, skinId: string | undefined, time: number) {
  const skin = getSkinById(skinId);
  if (!skin) return;

  ctx.save();
  // Head center differs slightly per hero silhouette
  const hx = hero === 'borrego' ? 21 : hero === 'capibara' ? 22 : 20;
  const hy = hero === 'borrego' ? -18 : hero === 'capibara' ? -20 : -21;

  switch (skin.id) {
    // === BORREGO ===
    case 'b_pixel': {
      // Crisp 8-bit green/amber arcade pixel badge + retro visor blocks
      ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
      for (let px = -24; px <= 16; px += 8) {
        for (let py = -16; py <= 16; py += 8) {
          if ((Math.abs(px + py) / 8) % 2 === 0) {
            ctx.fillRect(px, py, 7, 7);
          }
        }
      }
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(14, -7, 16, 7);
      ctx.fillStyle = '#4ADE80';
      ctx.fillRect(16, -5, 4, 3);
      ctx.fillRect(23, -5, 4, 3);
      // Floating 8-bit crown pixel
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(hx - 6, hy - 12, 4, 6);
      ctx.fillRect(hx - 1, hy - 16, 4, 10);
      ctx.fillRect(hx + 4, hy - 12, 4, 6);
      break;
    }
    case 'b_tanuki': {
      // Tanuki raccoon-dog ears + forehead leaf!
      ctx.fillStyle = '#92400E';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      // Rounded tanuki ears
      ctx.beginPath();
      ctx.arc(hx - 10, hy - 3, 7.5, 0, Math.PI * 2);
      ctx.arc(hx + 10, hy - 3, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.arc(hx - 10, hy - 3, 3.8, 0, Math.PI * 2);
      ctx.arc(hx + 10, hy - 3, 3.8, 0, Math.PI * 2);
      ctx.fill();
      // Classic green tanuki leaf perched on head!
      ctx.save();
      ctx.translate(hx, hy - 9 + Math.sin(time * 8) * 1.2);
      ctx.rotate(-0.25);
      ctx.fillStyle = '#22C55E';
      ctx.strokeStyle = '#14532D';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      // Dark cute tanuki bandit mask strip around eyes
      ctx.fillStyle = 'rgba(120, 53, 15, 0.55)';
      rrect(ctx, 11, -9, 24, 10, 4);
      ctx.fill();
      break;
    }
    case 'b_xmas': {
      // Festive red Santa hat with white fluff & pom-pom!
      ctx.fillStyle = '#DC2626';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(hx - 15, hy + 2);
      ctx.quadraticCurveTo(hx - 4, hy - 26, hx + 18, hy - 14);
      ctx.lineTo(hx + 14, hy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      rrect(ctx, hx - 16, hy - 1, 32, 7.5, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx + 18, hy - 13, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Red scarf + golden bell
      ctx.fillStyle = '#DC2626';
      rrect(ctx, -4, 6, 28, 7, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(16, 13, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'b_halloween': {
      // Glowing pumpkin stem cap + jack-o'-lantern smile patch
      ctx.fillStyle = '#F97316';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(hx, hy - 2, 16, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#15803D';
      rrect(ctx, hx - 3, hy - 17, 6, 8, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.moveTo(hx - 6, hy - 5);
      ctx.lineTo(hx - 3, hy - 1);
      ctx.lineTo(hx - 9, hy - 1);
      ctx.closePath();
      ctx.moveTo(hx + 6, hy - 5);
      ctx.lineTo(hx + 9, hy - 1);
      ctx.lineTo(hx + 3, hy - 1);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'b_plomero': {
      // Iconic red plumber cap with white circle emblem 'B' + blue straps
      ctx.fillStyle = '#EF4444';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(hx, hy - 2, 16, 11, -0.08, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      rrect(ctx, hx + 2, hy - 5, 19, 6, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(hx + 1, hy - 7, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#EF4444';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('B', hx + 1, hy - 6.5);
      // Blue overalls strap
      ctx.fillStyle = '#2563EB';
      ctx.fillRect(-10, 4, 24, 14);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(8, 7, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'b_erizo': {
      // Red & white speedy racing headband + shoe glint
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 3;
      rrect(ctx, hx - 14, hy + 2, 28, 6, 3);
      ctx.fill();
      ctx.stroke();
      // Classic red-white racing sneakers at bottom
      ctx.fillStyle = '#EF4444';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      rrect(ctx, -20, 28, 15, 7, 3);
      ctx.fill();
      ctx.stroke();
      rrect(ctx, 10, 28, 15, 7, 3);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'b_caballero': {
      // Pale horned bug-knight mask over face!
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(22, -4, 15, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Curved twin pale horns
      ctx.beginPath();
      ctx.moveTo(14, -14);
      ctx.quadraticCurveTo(8, -32, 16, -34);
      ctx.lineTo(19, -15);
      ctx.closePath();
      ctx.moveTo(26, -15);
      ctx.quadraticCurveTo(32, -32, 34, -26);
      ctx.lineTo(31, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Void black eye hollows
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.ellipse(18, -3, 3.6, 5.2, 0, 0, Math.PI * 2);
      ctx.ellipse(28, -3, 3.6, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'b_saiyan': {
      // Spiky golden aura hair!
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(hx - 16, hy + 2);
      ctx.lineTo(hx - 20, hy - 14);
      ctx.lineTo(hx - 8, hy - 10);
      ctx.lineTo(hx - 4, hy - 28);
      ctx.lineTo(hx + 6, hy - 12);
      ctx.lineTo(hx + 16, hy - 24);
      ctx.lineTo(hx + 16, hy - 6);
      ctx.lineTo(hx + 22, hy - 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'b_astronauta': {
      // Glossy glass helmet bubble + reflective gold visor!
      ctx.fillStyle = 'rgba(186, 230, 253, 0.34)';
      ctx.strokeStyle = '#F8FAFC';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(21, -5, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0EA5E9';
      ctx.beginPath();
      ctx.ellipse(25, -4, 11, 8, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.ellipse(22, -7, 5, 2.2, -0.35, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'b_neon': {
      // Neon magenta-cyan synthwave visor sunglasses!
      const ng = ctx.createLinearGradient(12, -8, 34, 0);
      ng.addColorStop(0, '#EC4899');
      ng.addColorStop(1, '#22D3EE');
      ctx.fillStyle = ng;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      rrect(ctx, 11, -8, 25, 9, 2);
      ctx.fill();
      ctx.stroke();
      // Glowing synth collar
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(20, 8);
      ctx.stroke();
      break;
    }

    // === CAPIBARA ===
    case 'c_samurai': {
      // Iconic wide conical kasa straw hat!
      ctx.fillStyle = '#EAB308';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(hx - 24, hy + 4);
      ctx.lineTo(hx, hy - 18);
      ctx.lineTo(hx + 24, hy + 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(-2, 4, 24, 6);
      break;
    }
    case 'c_pirata': {
      // Pirate tricorn hat + skull dot + eyepatch
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(hx - 20, hy + 2);
      ctx.quadraticCurveTo(hx, hy - 22, hx + 20, hy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.arc(hx, hy - 6, 3.8, 0, Math.PI * 2);
      ctx.fill();
      // Eyepatch
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.ellipse(26, -6, 4.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'c_mago': {
      // Pointy starry purple wizard hat
      ctx.fillStyle = '#6D28D9';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(hx, hy + 3, 21, 5.5, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(hx - 12, hy + 2);
      ctx.lineTo(hx - 4, hy - 26);
      ctx.lineTo(hx + 12, hy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(hx - 2, hy - 10, 3.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'c_explorer': {
      // Safari pith helmet + strap
      ctx.fillStyle = '#D6D3D1';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(hx, hy + 2, 20, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx, hy + 1, 13, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#65A30D';
      ctx.fillRect(hx - 13, hy - 2, 26, 4);
      break;
    }
    case 'c_chef': {
      // Tall puffy white ramen chef toque
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      rrect(ctx, hx - 12, hy - 10, 24, 13, 3);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx - 7, hy - 13, 7, 0, Math.PI * 2);
      ctx.arc(hx + 1, hy - 16, 8, 0, Math.PI * 2);
      ctx.arc(hx + 8, hy - 12, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(-6, 5, 22, 6);
      break;
    }
    case 'c_vikingo': {
      // Iron helm with curved ivory horns
      ctx.fillStyle = '#64748B';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(hx, hy + 2, 14, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath();
      ctx.moveTo(hx - 12, hy - 2);
      ctx.quadraticCurveTo(hx - 24, hy - 12, hx - 18, hy - 22);
      ctx.lineTo(hx - 10, hy - 8);
      ctx.closePath();
      ctx.moveTo(hx + 12, hy - 2);
      ctx.quadraticCurveTo(hx + 24, hy - 12, hx + 18, hy - 22);
      ctx.lineTo(hx + 10, hy - 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'c_tactical': {
      // Triple glowing green night-vision goggles!
      ctx.fillStyle = '#0F172A';
      rrect(ctx, 13, -12, 24, 10, 4);
      ctx.fill();
      ctx.fillStyle = '#4ADE80';
      for (const [gx, gy] of [
        [19, -8],
        [25, -5],
        [31, -8],
      ]) {
        ctx.beginPath();
        ctx.arc(gx, gy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'c_pharaoh': {
      // Striped gold & lapis royal nemes headdress
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#1E3A8A';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(hx - 18, hy + 12);
      ctx.lineTo(hx - 12, hy - 12);
      ctx.lineTo(hx + 14, hy - 12);
      ctx.lineTo(hx + 16, hy + 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#1E3A8A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(hx - 14, hy - 4);
      ctx.lineTo(hx + 14, hy - 4);
      ctx.moveTo(hx - 16, hy + 3);
      ctx.lineTo(hx + 12, hy + 3);
      ctx.stroke();
      break;
    }
    case 'c_mecha': {
      // Metallic visor plate with glowing cyan slit
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.4;
      rrect(ctx, 10, -14, 28, 12, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#22D3EE';
      ctx.fillRect(14, -10, 22, 4.5);
      break;
    }
    case 'c_sakura': {
      // Tiny kitsune side mask perched on forehead
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(hx, hy - 3, 12, 8.5, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(hx - 9, hy - 7);
      ctx.lineTo(hx - 12, hy - 17);
      ctx.lineTo(hx - 2, hy - 9);
      ctx.moveTo(hx + 9, hy - 7);
      ctx.lineTo(hx + 12, hy - 17);
      ctx.lineTo(hx + 2, hy - 9);
      ctx.fill();
      ctx.stroke();
      break;
    }

    // === CHEEMS ===
    case 'k_bonk': {
      // Shining medieval knight helmet + red plume
      ctx.fillStyle = '#94A3B8';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(hx, hy + 2, 15, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.ellipse(hx - 4, hy - 16, 12, 5, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'k_vaquero': {
      // Wide tan cowboy hat + sheriff bandana
      ctx.fillStyle = '#A16207';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(hx, hy + 2, 22, 5.5, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      rrect(ctx, hx - 11, hy - 13, 22, 15, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#DC2626';
      rrect(ctx, 2, 4, 22, 6, 2);
      ctx.fill();
      break;
    }
    case 'k_gato_ninja': {
      // Stealth cat ears + crimson ninja headband
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(hx - 14, hy + 2);
      ctx.lineTo(hx - 10, hy - 17);
      ctx.lineTo(hx - 1, hy - 1);
      ctx.closePath();
      ctx.moveTo(hx + 2, hy - 1);
      ctx.lineTo(hx + 12, hy - 17);
      ctx.lineTo(hx + 15, hy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#DC2626';
      rrect(ctx, hx - 15, hy + 1, 30, 5.5, 2);
      ctx.fill();
      break;
    }
    case 'k_cazafantasmas': {
      // Green ecto-visor goggles on forehead
      ctx.fillStyle = '#1F2937';
      ctx.strokeStyle = '#84CC16';
      ctx.lineWidth = 2.2;
      rrect(ctx, hx - 12, hy - 5, 26, 9, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#A3E635';
      ctx.beginPath();
      ctx.arc(hx - 4, hy - 0.5, 3.2, 0, Math.PI * 2);
      ctx.arc(hx + 6, hy - 0.5, 3.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'k_vaporwave': {
      // Sunset striped retro shutter shades
      const vg = ctx.createLinearGradient(12, -10, 34, 0);
      vg.addColorStop(0, '#FDE047');
      vg.addColorStop(0.5, '#EC4899');
      vg.addColorStop(1, '#22D3EE');
      ctx.fillStyle = vg;
      ctx.strokeStyle = '#1E1B4B';
      ctx.lineWidth = 2;
      rrect(ctx, 12, -10, 24, 9, 3);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'k_dracula': {
      // Classic red vampire bow tie + small fang grin
      ctx.fillStyle = '#DC2626';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(14, 10);
      ctx.lineTo(6, 5);
      ctx.lineTo(6, 15);
      ctx.closePath();
      ctx.moveTo(14, 10);
      ctx.lineTo(22, 5);
      ctx.lineTo(22, 15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(28, 2);
      ctx.lineTo(30, 7);
      ctx.lineTo(32, 2);
      ctx.fill();
      break;
    }
    case 'k_super': {
      // Hero golden belt + chest shield badge
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(10, -2);
      ctx.lineTo(18, -2);
      ctx.lineTo(20, 4);
      ctx.lineTo(14, 10);
      ctx.lineTo(8, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'k_galaxia': {
      // Floating cosmic halo ring
      ctx.strokeStyle = '#A5B4FC';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(hx, hy - 11 + Math.sin(time * 6) * 2, 18, 5, -0.1, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'k_dorado': {
      // Jeweled royal golden crown
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(hx - 13, hy + 2);
      ctx.lineTo(hx - 13, hy - 13);
      ctx.lineTo(hx - 5, hy - 5);
      ctx.lineTo(hx, hy - 16);
      ctx.lineTo(hx + 6, hy - 5);
      ctx.lineTo(hx + 13, hy - 13);
      ctx.lineTo(hx + 13, hy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(hx, hy - 4, 2.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'k_glitch': {
      // CRT cyan/magenta scanlines + glitch glasses
      ctx.fillStyle = 'rgba(34, 211, 238, 0.25)';
      for (let gy = -20; gy <= 20; gy += 6) {
        ctx.fillRect(-26, gy, 56, 2);
      }
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(11, -11, 24, 9);
      ctx.strokeStyle = '#22D3EE';
      ctx.strokeRect(13, -9, 24, 9);
      break;
    }
    default:
      break;
  }

  ctx.restore();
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
