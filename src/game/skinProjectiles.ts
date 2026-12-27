import type { Projectile } from './types';

function drawPolyStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number,
  fill: string,
  stroke?: string
) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / points - Math.PI / 2;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
}

const SKIN_PARTICLE_COLORS: Record<string, [string, string]> = {
  // Borrego
  b_pixel: ['#4ADE80', '#FACC15'],
  b_tanuki: ['#22C55E', '#D97706'],
  b_xmas: ['#EF4444', '#FFFFFF'],
  b_halloween: ['#F97316', '#A855F7'],
  b_plomero: ['#EF4444', '#FDE047'],
  b_erizo: ['#38BDF8', '#FACC15'],
  b_caballero: ['#F8FAFC', '#94A3B8'],
  b_saiyan: ['#FEF08A', '#F59E0B'],
  b_astronauta: ['#38BDF8', '#E0F2FE'],
  b_neon: ['#EC4899', '#22D3EE'],
  // Capibara
  c_samurai: ['#86EFAC', '#F8FAFC'],
  c_pirata: ['#F97316', '#475569'],
  c_mago: ['#C084FC', '#FEF08A'],
  c_explorer: ['#FACC15', '#84CC16'],
  c_chef: ['#FB7185', '#FFFFFF'],
  c_vikingo: ['#7DD3FC', '#E0F2FE'],
  c_tactical: ['#4ADE80', '#BBF7D0'],
  c_pharaoh: ['#FACC15', '#3B82F6'],
  c_mecha: ['#22D3EE', '#94A3B8'],
  c_sakura: ['#F9A8D4', '#FFFFFF'],
  // Cheems
  k_bonk: ['#F59E0B', '#FEF08A'],
  k_vaquero: ['#FACC15', '#D97706'],
  k_gato_ninja: ['#EF4444', '#CBD5E1'],
  k_cazafantasmas: ['#A3E635', '#ECFCCB'],
  k_vaporwave: ['#EC4899', '#22D3EE'],
  k_dracula: ['#EF4444', '#1E293B'],
  k_super: ['#EF4444', '#FACC15'],
  k_galaxia: ['#A5B4FC', '#FEF08A'],
  k_dorado: ['#FACC15', '#FFFFFF'],
  k_glitch: ['#22D3EE', '#EC4899'],
};

export function getSkinProjectilePalette(skinId?: string): [string, string] | null {
  if (!skinId || skinId === 'classic') return null;
  return SKIN_PARTICLE_COLORS[skinId] ?? null;
}

/**
 * Renders a unique, animated Canvas 2D projectile tailored to each of the 30 skins.
 * Assumes ctx is already translated to (proj.x, proj.y).
 * Returns true if a themed projectile was drawn.
 */
export function drawSkinProjectile(
  ctx: CanvasRenderingContext2D,
  proj: Projectile,
  time: number
): boolean {
  const skinId = proj.skinId;
  if (!skinId || skinId === 'classic') return false;

  const isMutant = proj.kind === 'fire_blast';
  const isMega = proj.kind === 'mega_spit' || isMutant;
  const r = proj.r;
  const spin = time * 14 + proj.id * 1.7;

  // Optional fiery outer shock-halo when mutated so mega blasts stay super readable!
  if (isMutant) {
    ctx.save();
    const fg = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.9);
    fg.addColorStop(0, 'rgba(255,255,255,0.75)');
    fg.addColorStop(0.5, 'rgba(249,115,22,0.5)');
    fg.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();

  switch (skinId) {
    // ======================== BORREGO (10) ========================
    case 'b_pixel': {
      // 8-bit green pixel energy bolt with trailing squares
      const s = Math.max(4, Math.round(r * 0.42));
      ctx.fillStyle = 'rgba(74, 222, 128, 0.55)';
      ctx.fillRect(-s * 4.2, -s * 0.7, s, s);
      ctx.fillRect(-s * 2.8, Math.sin(time * 24 + proj.id) > 0 ? -s : s * 0.2, s * 1.1, s * 1.1);
      // Outer pixel frame
      ctx.fillStyle = '#052E16';
      ctx.fillRect(-s * 1.4, -s * 1.4, s * 3, s * 2.8);
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(-s * 1.1, -s * 1.1, s * 2.4, s * 2.2);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-s * 0.5, -s * 0.6, s * 1.4, s * 1.2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, -s * 0.35, s * 0.7, s * 0.7);
      break;
    }

    case 'b_tanuki': {
      // Spinning enchanted Tanuki leaf with golden wind trail!
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-r * 2.1, -r * 0.3);
      ctx.quadraticCurveTo(-r, -r * 0.7, 0, -r * 0.15);
      ctx.moveTo(-r * 1.8, r * 0.4);
      ctx.quadraticCurveTo(-r * 0.8, r * 0.7, 0, r * 0.2);
      ctx.stroke();

      ctx.rotate(spin * 0.85);
      ctx.fillStyle = '#22C55E';
      ctx.strokeStyle = '#14532D';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.18, r * 0.68, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Leaf notch & stem
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-r * 1.1, r * 0.25);
      ctx.lineTo(-r * 1.55, r * 0.4);
      ctx.stroke();
      ctx.strokeStyle = '#BBF7D0';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-r * 0.8, r * 0.1);
      ctx.lineTo(r * 0.85, -r * 0.12);
      ctx.stroke();
      break;
    }

    case 'b_xmas': {
      // Spinning peppermint candy snowball!
      ctx.fillStyle = 'rgba(224, 242, 254, 0.6)';
      ctx.beginPath();
      ctx.arc(-r * 1.3, 0, r * 0.42, 0, Math.PI * 2);
      ctx.arc(-r * 2.0, Math.sin(time * 22 + proj.id) * 3, r * 0.26, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(spin);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#7F1D1D';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.95, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Red peppermint swirl wedges
      ctx.fillStyle = '#DC2626';
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, r * 0.9, a, a + 0.58);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'b_halloween': {
      // Blazing flying mini jack-o'-lantern pumpkin!
      ctx.fillStyle = 'rgba(168, 85, 247, 0.6)';
      ctx.beginPath();
      ctx.moveTo(r * 0.3, -r * 0.7);
      ctx.lineTo(-r * 2.2, 0);
      ctx.lineTo(r * 0.3, r * 0.7);
      ctx.closePath();
      ctx.fill();

      ctx.rotate(Math.sin(time * 18 + proj.id) * 0.22);
      ctx.fillStyle = '#F97316';
      ctx.strokeStyle = '#3B0764';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.02, r * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Green stem
      ctx.fillStyle = '#15803D';
      ctx.fillRect(-r * 0.2, -r * 1.15, r * 0.4, r * 0.42);
      // Glowing triangle eyes & grin
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.moveTo(-r * 0.42, -r * 0.1);
      ctx.lineTo(-r * 0.18, -r * 0.38);
      ctx.lineTo(-r * 0.02, -r * 0.1);
      ctx.moveTo(r * 0.06, -r * 0.1);
      ctx.lineTo(r * 0.25, -r * 0.38);
      ctx.lineTo(r * 0.48, -r * 0.1);
      ctx.fill();
      ctx.fillRect(-r * 0.4, r * 0.22, r * 0.8, r * 0.22);
      break;
    }

    case 'b_plomero': {
      // Classic spinning arcade fireball!
      ctx.rotate(spin * 1.4);
      ctx.fillStyle = '#EF4444';
      ctx.strokeStyle = '#7F1D1D';
      ctx.lineWidth = 2;
      drawPolyStar(ctx, 0, 0, r * 1.18, r * 0.72, 6, '#EF4444', '#7F1D1D');
      drawPolyStar(ctx, 0, 0, r * 0.82, r * 0.46, 6, '#F97316');
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'b_erizo': {
      // Spinning electric golden ring with cyan speed streaks!
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.8)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-r * 2.2, -r * 0.35);
      ctx.lineTo(-r * 0.5, -r * 0.35);
      ctx.moveTo(-r * 1.9, r * 0.35);
      ctx.lineTo(-r * 0.3, r * 0.35);
      ctx.stroke();

      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = Math.max(5, r * 0.52);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = Math.max(3, r * 0.32);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-r * 0.4, -r * 0.6, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'b_caballero': {
      // Pale silver crescent nail-art slash wave!
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(-r * 0.4, 0, r * 1.2, -Math.PI * 0.48, Math.PI * 0.48);
      ctx.quadraticCurveTo(r * 0.3, 0, -r * 0.4, -r * 1.15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-r * 0.22, 0, r * 0.92, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.quadraticCurveTo(r * 0.28, 0, -r * 0.22, -r * 0.88);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'b_saiyan': {
      // Blazing golden Ki energy blast!
      const kg = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.7);
      kg.addColorStop(0, '#FFFFFF');
      kg.addColorStop(0.45, '#FEF08A');
      kg.addColorStop(0.8, '#F59E0B');
      kg.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = kg;
      ctx.beginPath();
      ctx.ellipse(-r * 0.2, 0, r * 1.9, r * 1.25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(r * 0.1, 0, r * 1.18, r * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(r * 0.25, 0, r * 0.65, r * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'b_astronauta': {
      // Sci-fi cyan plasma photon torpedo!
      ctx.fillStyle = 'rgba(56, 189, 248, 0.5)';
      ctx.fillRect(-r * 2.3, -r * 0.28, r * 2.3, r * 0.56);
      ctx.fillStyle = '#0284C7';
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(r * 1.45, 0);
      ctx.lineTo(-r * 0.6, -r * 0.58);
      ctx.lineTo(-r * 1.0, 0);
      ctx.lineTo(-r * 0.6, r * 0.58);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(r * 0.35, 0, r * 0.55, r * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'b_neon': {
      // Magenta-cyan synthwave laser bolt!
      const ng = ctx.createLinearGradient(-r * 2, 0, r * 1.4, 0);
      ng.addColorStop(0, '#EC4899');
      ng.addColorStop(0.55, '#A855F7');
      ng.addColorStop(1, '#22D3EE');
      ctx.fillStyle = ng;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-r * 1.8, -r * 0.48, r * 3.1, r * 0.96, r * 0.48);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-r * 1.1, -r * 0.14, r * 2.0, r * 0.28);
      break;
    }

    // ======================== CAPIBARA (10) ========================
    case 'c_samurai': {
      // Razor wind bamboo-jade katana slash wave!
      ctx.fillStyle = '#16A34A';
      ctx.strokeStyle = '#ECFDF5';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-r * 0.35, 0, r * 1.22, -Math.PI * 0.52, Math.PI * 0.52);
      ctx.quadraticCurveTo(r * 0.2, 0, -r * 0.35, -r * 1.18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(-r * 0.12, 0, r * 0.9, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.quadraticCurveTo(r * 0.32, 0, -r * 0.12, -r * 0.85);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'c_pirata': {
      // Smoking black iron cannonball with sizzling lit fuse!
      ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.beginPath();
      ctx.arc(-r * 1.2, -r * 0.2, r * 0.46, 0, Math.PI * 2);
      ctx.arc(-r * 1.9, r * 0.15, r * 0.34, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.arc(-r * 0.3, -r * 0.3, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
      // Lit spark fuse
      ctx.strokeStyle = '#D6D3D1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, -r * 0.72);
      ctx.lineTo(-r * 0.95, -r * 1.15);
      ctx.stroke();
      drawPolyStar(ctx, -r * 0.95, -r * 1.15, r * 0.48, r * 0.2, 4, '#FACC15');
      break;
    }

    case 'c_mago': {
      // Swirling arcane violet magic star orb!
      const mg = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.55);
      mg.addColorStop(0, '#FFFFFF');
      mg.addColorStop(0.4, '#C084FC');
      mg.addColorStop(1, 'rgba(109, 40, 217, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate(-spin);
      drawPolyStar(ctx, 0, 0, r * 1.05, r * 0.44, 5, '#FEF08A', '#5B21B6');
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'c_explorer': {
      // Spinning golden explorer boomerang!
      ctx.rotate(spin * 1.25);
      ctx.fillStyle = '#D97706';
      ctx.strokeStyle = '#451A03';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.95, r * 0.55);
      ctx.quadraticCurveTo(-r * 0.2, -r * 1.15, r * 0.95, r * 0.55);
      ctx.quadraticCurveTo(0, -r * 0.15, -r * 0.95, r * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -r * 0.1, r * 0.45, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      break;
    }

    case 'c_chef': {
      // Spinning pink-swirl Narutomaki ramen slice!
      ctx.rotate(spin * 1.1);
      ctx.fillStyle = '#FFFBEB';
      ctx.strokeStyle = '#FB7185';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI * 2) / 16;
        const rad = i % 2 === 0 ? r * 1.02 : r * 0.84;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Iconic pink naruto spiral inside
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let t = 0; t < Math.PI * 3.5; t += 0.3) {
        const sr = (t / (Math.PI * 3.5)) * r * 0.6;
        const sx = Math.cos(t) * sr;
        const sy = Math.sin(t) * sr;
        if (t === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      break;
    }

    case 'c_vikingo': {
      // Spinning glacial ice-crystal rune shard!
      ctx.fillStyle = 'rgba(125, 211, 252, 0.45)';
      ctx.beginPath();
      ctx.moveTo(-r * 2.1, 0);
      ctx.lineTo(0, -r * 0.65);
      ctx.lineTo(0, r * 0.65);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(r * 1.45, 0);
      ctx.lineTo(r * 0.1, -r * 0.72);
      ctx.lineTo(-r * 1.15, 0);
      ctx.lineTo(r * 0.1, r * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(r * 1.0, 0);
      ctx.lineTo(0, -r * 0.3);
      ctx.lineTo(-r * 0.5, 0);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'c_tactical': {
      // Suppressed night-vision emerald tracer dart!
      ctx.fillStyle = 'rgba(74, 222, 128, 0.45)';
      ctx.fillRect(-r * 2.4, -r * 0.18, r * 2.6, r * 0.36);
      ctx.fillStyle = '#1F2937';
      ctx.strokeStyle = '#4ADE80';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(r * 1.5, 0);
      ctx.lineTo(r * 0.3, -r * 0.42);
      ctx.lineTo(-r * 1.2, -r * 0.28);
      ctx.lineTo(-r * 1.2, r * 0.28);
      ctx.lineTo(r * 0.3, r * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#BBF7D0';
      ctx.fillRect(-r * 0.4, -r * 0.12, r * 1.1, r * 0.24);
      break;
    }

    case 'c_pharaoh': {
      // Spinning golden solar sun-disc scarab!
      ctx.rotate(-spin * 0.7);
      const sg = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.2);
      sg.addColorStop(0, '#FEF08A');
      sg.addColorStop(0.7, '#F59E0B');
      sg.addColorStop(1, '#92400E');
      ctx.fillStyle = sg;
      ctx.strokeStyle = '#1E3A8A';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Royal blue lapis diamond core
      drawPolyStar(ctx, 0, 0, r * 0.56, r * 0.24, 4, '#2563EB', '#FEF08A');
      break;
    }

    case 'c_mecha': {
      // Armored mecha micro-rocket with cyan thruster flame!
      ctx.fillStyle = '#22D3EE';
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, -r * 0.35);
      ctx.lineTo(-r * 2.2 - (Math.sin(time * 40) * 3), 0);
      ctx.lineTo(-r * 0.85, r * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#CBD5E1';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(r * 1.45, 0);
      ctx.lineTo(r * 0.45, -r * 0.52);
      ctx.lineTo(-r * 0.95, -r * 0.52);
      ctx.lineTo(-r * 0.95, r * 0.52);
      ctx.lineTo(r * 0.45, r * 0.52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(r * 0.25, -r * 0.45, r * 0.3, r * 0.9);
      break;
    }

    case 'c_sakura': {
      // Swirling cherry blossom sakura flower!
      ctx.rotate(spin * 0.9);
      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 5);
        ctx.fillStyle = i % 2 === 0 ? '#F9A8D4' : '#F472B6';
        ctx.strokeStyle = '#9D174D';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.55, r * 0.36, r * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    // ======================== CHEEMS (10) ========================
    case 'k_bonk': {
      // Spinning miniature wooden BONK bat/hammer!
      ctx.rotate(spin * 1.2);
      ctx.fillStyle = '#D97706';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-r * 0.26, -r * 0.35, r * 0.52, r * 1.35, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#92400E';
      ctx.beginPath();
      ctx.roundRect(-r * 0.85, -r * 1.05, r * 1.7, r * 0.82, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-r * 0.8, -r * 0.72, r * 1.6, r * 0.2);
      break;
    }

    case 'k_vaquero': {
      // Spinning gleaming 5-point sheriff star badge!
      ctx.fillStyle = 'rgba(217, 119, 6, 0.4)';
      ctx.beginPath();
      ctx.arc(-r * 1.25, 0, r * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate(spin);
      drawPolyStar(ctx, 0, 0, r * 1.12, r * 0.48, 5, '#FACC15', '#78350F');
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'k_gato_ninja': {
      // Razor-fast spinning 4-blade crimson-steel shuriken!
      ctx.rotate(spin * 1.8);
      drawPolyStar(ctx, 0, 0, r * 1.22, r * 0.36, 4, '#E2E8F0', '#0F172A');
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'k_cazafantasmas': {
      // Crackling lime-green proton ecto-beam orb!
      const eg = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.55);
      eg.addColorStop(0, '#FFFFFF');
      eg.addColorStop(0.45, '#A3E635');
      eg.addColorStop(1, 'rgba(132, 204, 22, 0)');
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
      ctx.fill();
      // Jagged lightning ring
      ctx.strokeStyle = '#ECFCCB';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 1.9, Math.sin(time * 36) * 4);
      ctx.lineTo(-r * 0.8, -r * 0.5);
      ctx.lineTo(0, r * 0.25);
      ctx.lineTo(r * 0.9, 0);
      ctx.stroke();
      ctx.fillStyle = '#84CC16';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'k_vaporwave': {
      // Flying retro synthwave sunset disc!
      const vg = ctx.createLinearGradient(0, -r, 0, r);
      vg.addColorStop(0, '#FEF08A');
      vg.addColorStop(0.5, '#EC4899');
      vg.addColorStop(1, '#22D3EE');
      ctx.fillStyle = vg;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Horizontal retro slice bars
      ctx.fillStyle = '#1E1B4B';
      ctx.fillRect(-r * 0.9, r * 0.12, r * 1.8, r * 0.14);
      ctx.fillRect(-r * 0.8, r * 0.42, r * 1.6, r * 0.14);
      break;
    }

    case 'k_dracula': {
      // Swooping miniature vampire bat projectile!
      const wf = Math.sin(time * 28 + proj.id) * r * 0.42;
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(r * 0.85, 0);
      ctx.lineTo(-r * 0.2, -r * 0.95 + wf);
      ctx.lineTo(-r * 1.15, -r * 0.35 + wf * 0.5);
      ctx.lineTo(-r * 0.6, r * 0.15);
      ctx.lineTo(-r * 1.15, r * 0.55 - wf * 0.5);
      ctx.lineTo(-r * 0.2, r * 0.95 - wf);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(r * 0.35, -r * 0.15, r * 0.16, 0, Math.PI * 2);
      ctx.arc(r * 0.35, r * 0.15, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'k_super': {
      // Blazing crimson-gold superhero heat-vision laser beam!
      const lg = ctx.createLinearGradient(-r * 2.4, 0, r * 1.6, 0);
      lg.addColorStop(0, 'rgba(239, 68, 68, 0.2)');
      lg.addColorStop(0.5, '#EF4444');
      lg.addColorStop(1, '#FEF08A');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.roundRect(-r * 2.4, -r * 0.46, r * 3.9, r * 0.92, r * 0.46);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(-r * 1.2, -r * 0.2, r * 2.4, r * 0.4, r * 0.2);
      ctx.fill();
      break;
    }

    case 'k_galaxia': {
      // Glowing shooting comet star with lavender dust tail!
      const cg = ctx.createLinearGradient(-r * 2.4, 0, r, 0);
      cg.addColorStop(0, 'rgba(129, 140, 248, 0)');
      cg.addColorStop(1, 'rgba(165, 180, 252, 0.9)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.6);
      ctx.lineTo(-r * 2.5, 0);
      ctx.lineTo(0, r * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.rotate(spin * 0.7);
      drawPolyStar(ctx, 0, 0, r * 1.08, r * 0.42, 4, '#FEF08A', '#818CF8');
      break;
    }

    case 'k_dorado': {
      // Gleaming 24k golden spinning royal coin star!
      ctx.rotate(spin * 0.8);
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#713F12';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawPolyStar(ctx, 0, 0, r * 0.68, r * 0.3, 4, '#FFFFFF', '#CA8A04');
      break;
    }

    case 'k_glitch': {
      // Chromatic RGB-split flickering glitch cube!
      const j = Math.sin(time * 48 + proj.id) * 2.8;
      const sz = r * 1.38;
      ctx.fillStyle = 'rgba(34, 211, 238, 0.75)';
      ctx.fillRect(-sz / 2 - 4 - j, -sz / 2 + 1, sz, sz);
      ctx.fillStyle = 'rgba(236, 72, 153, 0.75)';
      ctx.fillRect(-sz / 2 + 4 + j, -sz / 2 - 1, sz, sz);
      ctx.fillStyle = '#09090B';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
      ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
      ctx.fillStyle = '#22D3EE';
      ctx.fillRect(-sz * 0.32, -sz * 0.16, sz * 0.64, sz * 0.18);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-sz * 0.22, sz * 0.12, sz * 0.44, sz * 0.18);
      break;
    }

    default:
      ctx.restore();
      return false;
  }

  // Subtle glowing core spark on Mega shots for extra punch!
  if (isMega && skinId !== 'b_pixel' && skinId !== 'k_glitch') {
    ctx.globalAlpha = 0.7;
    drawPolyStar(ctx, r * 0.35, -r * 0.35, r * 0.42, r * 0.16, 4, '#FFFFFF');
  }

  ctx.restore();
  return true;
}
