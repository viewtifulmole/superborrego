import type { PlayerState } from '../types';

const INK = '#24140B';

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function legSwing(p: PlayerState, time: number, speed = 1.4, amp = 0.28): number {
  return p.grounded ? Math.sin(p.legCycle * speed) * amp : Math.sin(time * 8) * amp * 0.5;
}

function drawCheemsLeg(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  ang: number,
  w: number,
  h: number,
  bodyCol: string,
  bootCol: string,
  trimCol?: string,
  ink = INK
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = bodyCol;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.4;
  rr(ctx, -w / 2, 0, w, h, Math.min(w / 2, 4));
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = bootCol;
  rr(ctx, -w / 2 - 1, h - 8.5, w + 4, 9, 3);
  ctx.fill();
  ctx.stroke();

  if (trimCol) {
    ctx.fillStyle = trimCol;
    ctx.fillRect(-w / 2 - 0.5, h - 8.5, w + 3, 2.5);
  }
  ctx.restore();
}

function drawShibaEar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  ang: number,
  outerCol: string,
  innerCol: string,
  ink = INK,
  scale = 1
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(scale, scale);
  ctx.fillStyle = outerCol;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-6, 4);
  ctx.quadraticCurveTo(-4, -12, 1, -14);
  ctx.quadraticCurveTo(6, -10, 7, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = innerCol;
  ctx.beginPath();
  ctx.moveTo(-2.5, 2);
  ctx.quadraticCurveTo(-1, -7, 1.2, -9);
  ctx.quadraticCurveTo(3.5, -6, 3.8, 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCurledTail(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerCol: string,
  tipCol: string,
  time: number,
  ink = INK
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.35 + Math.sin(time * 9) * 0.16);
  ctx.fillStyle = outerCol;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(-7, -6, 10, 0.35, Math.PI * 1.78);
  ctx.quadraticCurveTo(2, -10, 3, -1);
  ctx.quadraticCurveTo(1, 5, -7, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = tipCol;
  ctx.beginPath();
  ctx.arc(-11, -10, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number,
  fill: string,
  stroke?: string
) {
  ctx.save();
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
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCheemsSkin(ctx: CanvasRenderingContext2D, p: PlayerState, time: number): boolean {
  const sw = legSwing(p, time);
  const bob = Math.sin(time * 6) * 1.6;
  const blink = p.blinkTimer > 0 && p.blinkTimer < 0.11;

  switch (p.skinId) {
    // 1. CABALLERO BONK — Riveted Silver Armor + Crimson Cape + Visored Helm + Bonk Hammer!
    case 'k_bonk': {
      const ink = '#0F172A';
      ctx.save();

      // Billowing crimson knight cape
      const flap = Math.sin(time * 12) * 5;
      const capeGrad = ctx.createLinearGradient(-4, -12, -52, 22);
      capeGrad.addColorStop(0, '#DC2626');
      capeGrad.addColorStop(1, '#7F1D1D');
      ctx.fillStyle = capeGrad;
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(4, -10);
      ctx.quadraticCurveTo(-24, -18 + flap * 0.5, -52, -2 + flap);
      ctx.lineTo(-42, 19 + flap * 0.7);
      ctx.quadraticCurveTo(-18, 15, 2, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Armored legs & steel sabatons
      drawCheemsLeg(ctx, -14, 14, -sw, 10, 17, '#64748B', '#CBD5E1', '#FACC15', ink);
      drawCheemsLeg(ctx, -2, 16, sw * 0.9, 10, 17, '#475569', '#94A3B8', '#FACC15', ink);
      drawCheemsLeg(ctx, 10, 15, -sw * 0.85, 10, 17, '#64748B', '#CBD5E1', '#FACC15', ink);

      // Steel cuirass torso
      const armGrad = ctx.createLinearGradient(-20, -14, 18, 20);
      armGrad.addColorStop(0, '#F1F5F9');
      armGrad.addColorStop(0.5, '#94A3B8');
      armGrad.addColorStop(1, '#475569');
      ctx.fillStyle = armGrad;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.8;
      rr(ctx, -22, -10, 38, 29, 12);
      ctx.fill();
      ctx.stroke();

      // Crimson cross surcoat stripe + belt
      ctx.fillStyle = '#B91C1C';
      ctx.fillRect(-10, -8, 6, 25);
      ctx.fillRect(-20, 4, 34, 6);
      ctx.fillStyle = '#FACC15';
      rr(ctx, -4, 3.5, 9, 7, 1.5);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Riveted pauldron shoulder guard
      ctx.fillStyle = '#CBD5E1';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(-2, -6, 11, Math.PI * 0.85, Math.PI * 2.15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(-8, -7, 1.6, 0, Math.PI * 2);
      ctx.arc(4, -7, 1.6, 0, Math.PI * 2);
      ctx.fill();

      // Armored head + Shiba ears poking out
      drawShibaEar(ctx, 13, -24, -0.25, '#D97706', '#FDE68A', ink, 0.82);
      drawShibaEar(ctx, 27, -23, 0.25, '#B45309', '#FDE68A', ink, 0.82);

      // Tan Shiba snout peeking under visor
      ctx.fillStyle = '#E5B06C';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(24, -1, 13, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cream muzzle
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.ellipse(29, 2, 7.5, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Nose
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.ellipse(34, 0, 2.8, 2.1, 0, 0, Math.PI * 2);
      ctx.fill();

      // Bascinet steel knight helm + hinged visor
      const hGrad = ctx.createLinearGradient(8, -28, 32, -2);
      hGrad.addColorStop(0, '#F8FAFC');
      hGrad.addColorStop(0.6, '#94A3B8');
      hGrad.addColorStop(1, '#334155');
      ctx.fillStyle = hGrad;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(19, -12, 16, Math.PI * 0.92, Math.PI * 2.08);
      ctx.lineTo(35, -3);
      ctx.lineTo(20, -2);
      ctx.lineTo(4, -5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing visor eye slit
      ctx.fillStyle = '#0F172A';
      rr(ctx, 18, -11, 16, 6, 2);
      ctx.fill();
      ctx.fillStyle = blink ? '#64748B' : '#FEF08A';
      ctx.fillRect(21, -9.2, 4, 2.5);
      ctx.fillRect(28, -9.2, 4, 2.5);

      // Tall flowing crimson helmet plume
      const plumeW = Math.sin(time * 13) * 3.5;
      ctx.fillStyle = '#DC2626';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(18, -27);
      ctx.quadraticCurveTo(4, -40 + plumeW, -16, -24 + plumeW);
      ctx.quadraticCurveTo(2, -23, 12, -25);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // ICONIC WOODEN BONK BAT/HAMMER raised forward!
      ctx.save();
      ctx.translate(16, 6);
      ctx.rotate(-0.45 + Math.sin(time * 7) * 0.16);
      // Gauntlet hand
      ctx.fillStyle = '#CBD5E1';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Wooden bat handle -> chunky bonk head
      ctx.fillStyle = '#D97706';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      rr(ctx, 0, -22, 7.5, 22, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#92400E';
      rr(ctx, -6, -34, 19.5, 13, 4);
      ctx.fill();
      ctx.stroke();
      // Gold band & sheen
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-5, -28.5, 17.5, 3);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(-3, -32.5, 12, 2);
      ctx.restore();

      ctx.restore();
      return true;
    }

    // 2. VAQUERO DEL OESTE — Stetson Hat, Fringed Suede Vest, Sheriff Star, Lasso & Spurs!
    case 'k_vaquero': {
      ctx.save();
      drawCurledTail(ctx, -23, 1, '#D97706', '#FEF3C7', time);

      // Coiled golden lasso hanging at hip
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(-18, 12 + bob * 0.4, 7, 10, 0.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(-18, 12 + bob * 0.4, 7, 10, 0.2, 0, Math.PI * 2);
      ctx.stroke();

      // Leather boots with golden spurs!
      drawCheemsLeg(ctx, -14, 14, -sw, 9.5, 17, '#78350F', '#451A03', '#D97706');
      drawCheemsLeg(ctx, -1, 15, sw * 0.9, 9.5, 17, '#92400E', '#451A03', '#D97706');
      drawCheemsLeg(ctx, 11, 14, -sw * 0.85, 9.5, 17, '#78350F', '#451A03', '#D97706');
      // Tiny spinning spur star on back boot
      drawStar(ctx, -20, 27, 4, 1.8, 6, '#FACC15', '#78350F');

      // Plaid western shirt torso
      ctx.fillStyle = '#EF4444';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      rr(ctx, -21, -9, 38, 26, 11);
      ctx.fill();
      ctx.stroke();
      // Subtle plaid lines
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.5)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-12, -8);
      ctx.lineTo(-12, 16);
      ctx.moveTo(0, -8);
      ctx.lineTo(0, 16);
      ctx.moveTo(-20, 2);
      ctx.lineTo(16, 2);
      ctx.stroke();

      // Fringed brown suede vest over shirt
      ctx.fillStyle = '#A16207';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      rr(ctx, -18, -9, 30, 21, 7);
      ctx.fill();
      ctx.stroke();
      // Vest fringes
      for (let fx = -16; fx <= 8; fx += 5) {
        ctx.beginPath();
        ctx.moveTo(fx, 12);
        ctx.lineTo(fx, 16.5);
        ctx.stroke();
      }
      // Gleaming 5-point gold sheriff star badge!
      drawStar(ctx, 3, 1, 6.2, 2.7, 5, '#FACC15', '#78350F');

      // Fluttering crimson bandana scarf
      const bw = Math.sin(time * 11) * 4;
      ctx.fillStyle = '#DC2626';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(6, -6);
      ctx.lineTo(-16, -2 + bw);
      ctx.lineTo(-13, 6 + bw * 0.7);
      ctx.lineTo(8, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(6, -6);
      ctx.lineTo(23, -3);
      ctx.lineTo(16, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Shiba head
      drawShibaEar(ctx, 11, -18, -0.35, '#D97706', '#FEF3C7', INK, 0.9);
      drawShibaEar(ctx, 27, -18, 0.35, '#B45309', '#FEF3C7', INK, 0.9);
      const furG = ctx.createRadialGradient(20, -10, 4, 20, -7, 17);
      furG.addColorStop(0, '#F59E0B');
      furG.addColorStop(1, '#B45309');
      ctx.fillStyle = furG;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(21, -8, 15.5, 13.5, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cream cheeks & snout
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.ellipse(25, -2.5, 11.5, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      // Cool squinting cowboy eyes
      if (blink) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(16, -10);
        ctx.lineTo(21, -10);
        ctx.moveTo(25, -10);
        ctx.lineTo(30, -10);
        ctx.stroke();
      } else {
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.ellipse(18.5, -9.5, 2.8, 2.1, 0.12, 0, Math.PI * 2);
        ctx.ellipse(28, -9.5, 2.6, 2.0, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(17.2, -10.8, 1.5, 1.5);
        ctx.fillRect(26.7, -10.8, 1.5, 1.5);
      }
      // Nose & toothpick smirk!
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(32.5, -4, 3, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FDE68A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(27, -0.5);
      ctx.lineTo(37, -3.5);
      ctx.stroke();

      // Giant curled tan Stetson cowboy hat!
      const hatGrad = ctx.createLinearGradient(0, -34, 36, -12);
      hatGrad.addColorStop(0, '#F59E0B');
      hatGrad.addColorStop(0.5, '#B45309');
      hatGrad.addColorStop(1, '#78350F');
      ctx.fillStyle = hatGrad;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      // Wide curled brim
      ctx.beginPath();
      ctx.moveTo(-4, -18);
      ctx.quadraticCurveTo(18, -11, 44, -20);
      ctx.quadraticCurveTo(36, -11, 18, -10);
      ctx.quadraticCurveTo(0, -10, -4, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // High pinched crown
      ctx.beginPath();
      ctx.moveTo(7, -15);
      ctx.lineTo(10, -32);
      ctx.quadraticCurveTo(19, -28, 28, -33);
      ctx.lineTo(31, -15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Braided dark band + gold buckle
      ctx.fillStyle = '#451A03';
      ctx.fillRect(8, -20, 22, 4.5);
      ctx.fillStyle = '#FACC15';
      rr(ctx, 18, -20.5, 6, 5.5, 1.5);
      ctx.fill();

      ctx.restore();
      return true;
    }

    // 3. GATO SOMBRAS (NINJA) — Sleek Obsidian Suit, Cat Ears, Bandages, Crimson Scarf & Shuriken!
    case 'k_gato_ninja': {
      const ink = '#020617';
      ctx.save();

      // Flowing tattered crimson shinobi scarf!
      const sf = Math.sin(time * 15) * 6;
      ctx.fillStyle = '#DC2626';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(6, -8);
      ctx.quadraticCurveTo(-22, -16 + sf * 0.5, -52, -8 + sf);
      ctx.lineTo(-46, 0 + sf * 0.9);
      ctx.lineTo(-55, 6 + sf * 0.7);
      ctx.quadraticCurveTo(-22, 6, 8, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sleek curved ninja cat tail with crimson tip!
      ctx.save();
      ctx.translate(-22, 6);
      ctx.rotate(-0.2 + Math.sin(time * 10) * 0.25);
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-18, -8, -14, -22);
      ctx.stroke();
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-15, -16);
      ctx.lineTo(-14, -22);
      ctx.stroke();
      ctx.restore();

      // Ninja legs wrapped in crisp crimson/white bandages
      drawCheemsLeg(ctx, -13, 14, -sw * 1.1, 9, 17, '#0F172A', '#1E293B', '#DC2626', ink);
      drawCheemsLeg(ctx, 1, 15, sw, 9, 17, '#1E293B', '#0F172A', '#DC2626', ink);
      drawCheemsLeg(ctx, 12, 13, -sw * 0.95, 9, 17, '#0F172A', '#1E293B', '#DC2626', ink);

      // Sleek obsidian bodysuit torso
      const suitG = ctx.createLinearGradient(-20, -10, 18, 18);
      suitG.addColorStop(0, '#334155');
      suitG.addColorStop(0.5, '#0F172A');
      suitG.addColorStop(1, '#020617');
      ctx.fillStyle = suitG;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.6;
      rr(ctx, -21, -10, 38, 27, 11);
      ctx.fill();
      ctx.stroke();
      // Diagonal crimson weapon strap
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-14, -8);
      ctx.lineTo(12, 14);
      ctx.stroke();
      // Kunai pouches on waist
      ctx.fillStyle = '#475569';
      rr(ctx, -10, 7, 6, 7, 1.5);
      ctx.fill();
      rr(ctx, -2, 7, 6, 7, 1.5);
      ctx.fill();

      // Tall pointed stealth cat ears emerging from cowl!
      drawShibaEar(ctx, 10, -21, -0.28, '#0F172A', '#DC2626', '#EF4444', 1.15);
      drawShibaEar(ctx, 27, -21, 0.25, '#0F172A', '#DC2626', '#EF4444', 1.15);

      // Masked ninja head
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(20, -9, 15.5, 13.5, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Narrow pale eye band window revealing fierce glowing red cat eyes!
      ctx.fillStyle = '#CBD5E1';
      rr(ctx, 12, -13.5, 22, 7, 3);
      ctx.fill();
      // Crimson headband metal plate above
      ctx.fillStyle = '#DC2626';
      rr(ctx, 5, -19.5, 29, 5.5, 2);
      ctx.fill();
      ctx.fillStyle = '#94A3B8';
      rr(ctx, 18, -19.2, 10, 5, 1.5);
      ctx.fill();
      // Fierce glowing red slit eyes!
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.ellipse(18.5, -10, 3.6, 2.4, 0.22, 0, Math.PI * 2);
      ctx.ellipse(28.5, -10, 3.6, 2.4, -0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(18, -11.5, 1.3, 3);
      ctx.fillRect(28, -11.5, 1.3, 3);

      // Spinning metallic 4-point shuriken held near front paw!
      ctx.save();
      ctx.translate(22, 12);
      ctx.rotate(time * 9);
      drawStar(ctx, 0, 0, 9.5, 3, 4, '#E2E8F0', '#0F172A');
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.restore();
      return true;
    }

    // 4. CAZAFANTASMAS — Tan Jumpsuit, Proton Pack, Glowing Neutrona Wand & Cute Ghost Buddy!
    case 'k_cazafantasmas': {
      ctx.save();

      // Cute floating translucent lime-green ghost buddy behind!
      ctx.save();
      const gy = -22 + Math.sin(time * 6.5) * 4.5;
      ctx.translate(-34, gy);
      ctx.fillStyle = 'rgba(163, 230, 53, 0.78)';
      ctx.strokeStyle = '#365314';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 7.5, Math.PI, 0);
      ctx.lineTo(7.5, 8);
      ctx.lineTo(3, 5);
      ctx.lineTo(0, 8.5);
      ctx.lineTo(-3.5, 5);
      ctx.lineTo(-7.5, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1A2E05';
      ctx.beginPath();
      ctx.arc(-2.5, -1, 1.4, 0, Math.PI * 2);
      ctx.arc(2.5, -1, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Chunky detailed Proton Pack on back!
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.4;
      rr(ctx, -35, -15, 19, 28, 4);
      ctx.fill();
      ctx.stroke();
      // Copper coil & blinking cyclotron red LEDs
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-32, -8);
      ctx.lineTo(-20, -8);
      ctx.moveTo(-32, -3);
      ctx.lineTo(-20, -3);
      ctx.stroke();
      ctx.fillStyle = Math.sin(time * 16) > 0 ? '#EF4444' : '#7F1D1D';
      ctx.beginPath();
      ctx.arc(-26, 6, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#84CC16';
      ctx.fillRect(-31, -12, 10, 3);

      // Combat boots & tan utility legs
      drawCheemsLeg(ctx, -13, 14, -sw, 10, 17, '#D6D3D1', '#1F2937', '#FACC15', '#1F2937');
      drawCheemsLeg(ctx, -1, 15, sw * 0.9, 10, 17, '#A8A29E', '#111827', '#FACC15', '#1F2937');
      drawCheemsLeg(ctx, 11, 14, -sw * 0.85, 10, 17, '#D6D3D1', '#1F2937', '#FACC15', '#1F2937');

      // Tan jumpsuits torso + shoulder harness + hazard stripes
      ctx.fillStyle = '#D6D3D1';
      ctx.strokeStyle = '#1F2937';
      ctx.lineWidth = 2.5;
      rr(ctx, -21, -10, 38, 27, 11);
      ctx.fill();
      ctx.stroke();
      // Harness straps
      ctx.fillStyle = '#374151';
      ctx.fillRect(-13, -10, 5, 26);
      ctx.fillRect(3, -10, 5, 26);
      ctx.fillRect(-20, 7, 36, 5);
      // Yellow/red hazard patch
      ctx.fillStyle = '#FACC15';
      rr(ctx, -7, -2, 8, 7, 2);
      ctx.fill();
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.arc(-3, 1.5, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Shiba head
      drawShibaEar(ctx, 11, -19, -0.35, '#E5B06C', '#FEF3C7', '#1F2937', 0.9);
      drawShibaEar(ctx, 27, -19, 0.35, '#C88D48', '#FEF3C7', '#1F2937', 0.9);
      ctx.fillStyle = '#E5B06C';
      ctx.strokeStyle = '#1F2937';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(21, -9, 15.5, 13.5, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.ellipse(25, -3.5, 11, 6.8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Eyes & determined mouth
      if (blink) {
        ctx.strokeStyle = '#1F2937';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(16, -9);
        ctx.lineTo(20.5, -9);
        ctx.moveTo(25, -9);
        ctx.lineTo(29.5, -9);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#1F2937';
        ctx.beginPath();
        ctx.arc(18.5, -9, 2.7, 0, Math.PI * 2);
        ctx.arc(28, -9, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(17.7, -10, 1, 0, Math.PI * 2);
        ctx.arc(27.2, -10, 1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#1F2937';
      ctx.beginPath();
      ctx.ellipse(32.5, -4.5, 2.8, 2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Green Ecto-Visor Goggles perched over brow!
      ctx.fillStyle = '#111827';
      ctx.strokeStyle = '#84CC16';
      ctx.lineWidth = 2;
      rr(ctx, 10, -21, 24, 9.5, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#A3E635';
      ctx.beginPath();
      ctx.arc(17.5, -16.2, 3.2, 0, Math.PI * 2);
      ctx.arc(26.5, -16.2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ECFCCB';
      ctx.fillRect(16, -18, 2, 1.4);
      ctx.fillRect(25, -18, 2, 1.4);

      // Ribbed black cable + Neutrona wand firing sparks!
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-18, 8);
      ctx.quadraticCurveTo(-4, 22, 14, 11);
      ctx.stroke();
      ctx.fillStyle = '#1F2937';
      rr(ctx, 12, 7, 17, 6, 2);
      ctx.fill();
      ctx.strokeStyle = '#84CC16';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // Glowing ecto spark burst at tip
      const sr = 4.5 + Math.sin(time * 24) * 1.5;
      ctx.fillStyle = '#A3E635';
      ctx.beginPath();
      ctx.arc(32, 10, sr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(32, 10, sr * 0.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      return true;
    }

    // 5. VAPORWAVE 90S — Synth Jacket, Sunset Aviator Shades, Mint/Pink Fur & High-Tops!
    case 'k_vaporwave': {
      ctx.save();

      // Floating glowing retro wireframe diamond behind!
      ctx.save();
      ctx.translate(-30, -14 + Math.sin(time * 5) * 4);
      ctx.rotate(time * 0.8);
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(10, 0);
      ctx.lineTo(0, 10);
      ctx.lineTo(-10, 0);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      // Soft magenta/cyan aura ring
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.55)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(-2, 26, 26, 5.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Pastel cyan legs + 90s pink/white chunky high-top sneakers!
      drawCheemsLeg(ctx, -13, 14, -sw, 10, 17, '#67E8F9', '#EC4899', '#FFFFFF', '#312E81');
      drawCheemsLeg(ctx, -1, 15, sw * 0.9, 10, 17, '#A78BFA', '#22D3EE', '#FFFFFF', '#312E81');
      drawCheemsLeg(ctx, 11, 14, -sw * 0.85, 10, 17, '#67E8F9', '#EC4899', '#FFFFFF', '#312E81');

      drawCurledTail(ctx, -22, 2, '#F472B6', '#67E8F9', time, '#312E81');

      // 90s gradient windbreaker jacket with zigzag trim
      const jGrad = ctx.createLinearGradient(-22, -10, 18, 18);
      jGrad.addColorStop(0, '#EC4899');
      jGrad.addColorStop(0.5, '#8B5CF6');
      jGrad.addColorStop(1, '#22D3EE');
      ctx.fillStyle = jGrad;
      ctx.strokeStyle = '#1E1B4B';
      ctx.lineWidth = 2.5;
      rr(ctx, -21, -10, 38, 27, 11);
      ctx.fill();
      ctx.stroke();
      // Retro neon zigzag stripe
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-18, 4);
      ctx.lineTo(-10, -2);
      ctx.lineTo(-2, 6);
      ctx.lineTo(6, -1);
      ctx.lineTo(14, 5);
      ctx.stroke();

      // Mini palm emblem
      ctx.fillStyle = '#1E1B4B';
      ctx.fillRect(-10, 9, 2.4, 6);
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.ellipse(-9, 9, 5, 2, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // Pastel mint/cyan Shiba head
      drawShibaEar(ctx, 11, -20, -0.32, '#22D3EE', '#FBCFE8', '#1E1B4B', 0.95);
      drawShibaEar(ctx, 27, -20, 0.32, '#F472B6', '#CFFAFE', '#1E1B4B', 0.95);
      const vHead = ctx.createLinearGradient(8, -22, 34, 6);
      vHead.addColorStop(0, '#A5F3FC');
      vHead.addColorStop(1, '#F9A8D4');
      ctx.fillStyle = vHead;
      ctx.strokeStyle = '#1E1B4B';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(21, -9, 15.5, 13.5, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(25, -3, 10.5, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
      // Nose & chill smile
      ctx.fillStyle = '#701A75';
      ctx.beginPath();
      ctx.ellipse(32, -4.5, 2.8, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#701A75';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(26, -2, 3.5, 0.15, Math.PI * 0.85);
      ctx.stroke();

      // Huge retro sunset-striped aviator shutter shades!
      const sunG = ctx.createLinearGradient(11, -15, 34, -4);
      sunG.addColorStop(0, '#FEF08A');
      sunG.addColorStop(0.5, '#EC4899');
      sunG.addColorStop(1, '#22D3EE');
      ctx.fillStyle = sunG;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      rr(ctx, 11, -14.5, 24.5, 9.5, 3);
      ctx.fill();
      ctx.stroke();
      // Horizontal shutter slats
      ctx.strokeStyle = '#1E1B4B';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(12, -11.5);
      ctx.lineTo(35, -11.5);
      ctx.moveTo(12, -8.5);
      ctx.lineTo(35, -8.5);
      ctx.stroke();

      ctx.restore();
      return true;
    }

    // 6. CONDE CHEEMS (DRACULA) — High-Collar Crimson Cape, Tuxedo, Ruby Eyes, Fangs & Bat!
    case 'k_dracula': {
      const ink = '#020617';
      ctx.save();

      // Tiny fluttering bat companion!
      ctx.save();
      const bx = -32 + Math.cos(time * 3.5) * 6;
      const by = -22 + Math.sin(time * 7) * 5;
      const wf = Math.sin(time * 22) * 4;
      ctx.translate(bx, by);
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-9, -6 + wf);
      ctx.lineTo(-5, 3);
      ctx.lineTo(0, 2);
      ctx.lineTo(5, 3);
      ctx.lineTo(9, -6 + wf);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(-2, -1, 1.4, 1.4);
      ctx.fillRect(1, -1, 1.4, 1.4);
      ctx.restore();

      // Flowing obsidian & crimson satin cape + towering collar!
      const cf = Math.sin(time * 10) * 5;
      ctx.fillStyle = '#991B1B';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(8, -12);
      ctx.quadraticCurveTo(-24, -18 + cf * 0.5, -52, -2 + cf);
      ctx.lineTo(-42, 20 + cf * 0.7);
      ctx.quadraticCurveTo(-18, 16, 4, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dark outer mantle
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.moveTo(6, -12);
      ctx.quadraticCurveTo(-18, -14 + cf * 0.4, -38, -2 + cf * 0.8);
      ctx.lineTo(-32, 10 + cf * 0.6);
      ctx.quadraticCurveTo(-14, 4, 2, 2);
      ctx.closePath();
      ctx.fill();

      // Dress trousers & polished shoes
      drawCheemsLeg(ctx, -13, 14, -sw, 9.5, 17, '#1E293B', '#020617', '#DC2626', ink);
      drawCheemsLeg(ctx, -1, 15, sw * 0.9, 9.5, 17, '#0F172A', '#020617', '#DC2626', ink);
      drawCheemsLeg(ctx, 11, 14, -sw * 0.85, 9.5, 17, '#1E293B', '#020617', '#DC2626', ink);

      // Tailored tuxedo waistcoat + white shirt front + gold buttons
      ctx.fillStyle = '#1E1B4B';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.6;
      rr(ctx, -20, -10, 36, 27, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.moveTo(2, -9);
      ctx.lineTo(14, -9);
      ctx.lineTo(10, 12);
      ctx.lineTo(5, 12);
      ctx.closePath();
      ctx.fill();
      // Gold buttons & ruby medallion
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(-4, 2, 2, 0, Math.PI * 2);
      ctx.arc(-4, 9, 2, 0, Math.PI * 2);
      ctx.fill();
      // Crimson bow tie
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.moveTo(10, -6);
      ctx.lineTo(3, -10);
      ctx.lineTo(3, -2);
      ctx.closePath();
      ctx.moveTo(10, -6);
      ctx.lineTo(17, -10);
      ctx.lineTo(17, -2);
      ctx.closePath();
      ctx.fill();

      // Dramatic tall high vampire collar!
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(12, -6);
      ctx.lineTo(2, -26);
      ctx.lineTo(18, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pale moonlight vampire Shiba head
      drawShibaEar(ctx, 11, -21, -0.3, '#E2E8F0', '#991B1B', ink, 0.92);
      drawShibaEar(ctx, 27, -21, 0.3, '#CBD5E1', '#991B1B', ink, 0.92);
      ctx.fillStyle = '#E2E8F0';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(21, -10, 15.5, 13.5, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Sleek dark widow's-peak hair
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(20, -16, 13, Math.PI * 1.05, Math.PI * 1.95);
      ctx.lineTo(22, -14);
      ctx.closePath();
      ctx.fill();
      // Glowing ruby eyes
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.ellipse(18.5, -9, 3, 2.5, 0.15, 0, Math.PI * 2);
      ctx.ellipse(28, -9, 2.8, 2.4, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FEE2E2';
      ctx.fillRect(17.5, -10.5, 1.3, 1.3);
      ctx.fillRect(27, -10.5, 1.3, 1.3);
      // Nose & sharp twin vampire fangs!
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.ellipse(32.5, -4, 2.8, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(32, -1);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(24, -0.5);
      ctx.lineTo(25.5, 4.5);
      ctx.lineTo(27, -0.5);
      ctx.moveTo(29, -0.5);
      ctx.lineTo(30.5, 4.5);
      ctx.lineTo(32, -1);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
      return true;
    }

    // 7. SÚPER CAPA — Cobalt Bodysuit, Crimson Cape & Briefs, Gold Belt, Diamond 'C' Emblem & Curl!
    case 'k_super': {
      const ink = '#0F172A';
      ctx.save();

      // Dynamic billowing scarlet superhero cape!
      const cf = Math.sin(time * 16) * 6;
      const scGrad = ctx.createLinearGradient(0, -14, -56, 20);
      scGrad.addColorStop(0, '#EF4444');
      scGrad.addColorStop(1, '#991B1B');
      ctx.fillStyle = scGrad;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(6, -12);
      ctx.quadraticCurveTo(-24, -22 + cf * 0.4, -58, -6 + cf);
      ctx.lineTo(-48, 18 + cf * 0.8);
      ctx.quadraticCurveTo(-20, 14, 4, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Blue legs + tall crimson superhero boots!
      drawCheemsLeg(ctx, -13, 14, -sw, 10.5, 17, '#2563EB', '#DC2626', '#FACC15', ink);
      drawCheemsLeg(ctx, -1, 15, sw * 0.9, 10.5, 17, '#1D4ED8', '#B91C1C', '#FACC15', ink);
      drawCheemsLeg(ctx, 11, 14, -sw * 0.85, 10.5, 17, '#2563EB', '#DC2626', '#FACC15', ink);

      // Muscular cobalt bodysuit torso
      const suitGrad = ctx.createLinearGradient(-20, -12, 18, 18);
      suitGrad.addColorStop(0, '#60A5FA');
      suitGrad.addColorStop(0.5, '#2563EB');
      suitGrad.addColorStop(1, '#1E3A8A');
      ctx.fillStyle = suitGrad;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.6;
      rr(ctx, -22, -11, 40, 28, 12);
      ctx.fill();
      ctx.stroke();

      // Classic crimson briefs + gleaming gold utility belt!
      ctx.fillStyle = '#DC2626';
      rr(ctx, -21, 9, 26, 8, 4);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 1.6;
      rr(ctx, -21, 7, 36, 4.5, 2);
      ctx.fill();
      ctx.stroke();
      rr(ctx, -4, 6.2, 8, 6, 1.5);
      ctx.fill();
      ctx.stroke();

      // Iconic diamond superhero chest shield emblem with 'C'
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-6, -6);
      ctx.lineTo(10, -6);
      ctx.lineTo(13, -1);
      ctx.lineTo(2, 7);
      ctx.lineTo(-9, -1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#DC2626';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('C', 2, 0.2);

      // Proud Shiba head + heroic dark forehead curl
      drawShibaEar(ctx, 11, -21, -0.32, '#E5B06C', '#FEF3C7', ink, 0.94);
      drawShibaEar(ctx, 27, -21, 0.32, '#C88D48', '#FEF3C7', ink, 0.94);
      ctx.fillStyle = '#E5B06C';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(21, -10, 15.5, 13.5, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.ellipse(25, -4, 11, 6.6, 0, 0, Math.PI * 2);
      ctx.fill();
      // Gleaming sky-blue determined hero eyes
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(18.5, -10, 3.1, 0, Math.PI * 2);
      ctx.arc(28, -10, 2.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(19, -9.8, 1.9, 0, Math.PI * 2);
      ctx.arc(28.5, -9.8, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(17.7, -11, 1.1, 0, Math.PI * 2);
      ctx.arc(27.2, -11, 1.1, 0, Math.PI * 2);
      ctx.fill();
      // Heroic grin & forehead curl
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.ellipse(32.5, -5, 2.8, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(22, -23);
      ctx.quadraticCurveTo(28, -19, 24, -14.5);
      ctx.stroke();

      // Golden speed sparkle!
      drawStar(ctx, -38, -22 + Math.sin(time * 9) * 3, 5, 2, 4, '#FEF08A');

      ctx.restore();
      return true;
    }

    // 8. GUARDIÁN GALAXIA — Nebula Starfield Body, 3D Planetary Ring, Crescent Pauldrons & Halo!
    case 'k_galaxia': {
      ctx.save();

      // Back half of glowing Saturn-style planetary ring!
      ctx.save();
      ctx.translate(2, 4);
      ctx.rotate(-0.28);
      ctx.strokeStyle = 'rgba(165, 180, 252, 0.8)';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 36, 9, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Orbiting twinkling star moons!
      for (let i = 0; i < 3; i++) {
        const a = time * 2.8 + (i * Math.PI * 2) / 3;
        drawStar(ctx, Math.cos(a) * 36, Math.sin(a) * 24, 4.5, 2, 4, '#FEF08A');
      }

      // Cosmic legs fading into indigo stardust
      drawCheemsLeg(ctx, -13, 14, -sw, 9.5, 17, '#312E81', '#818CF8', '#FEF08A', '#020617');
      drawCheemsLeg(ctx, -1, 15, sw * 0.9, 9.5, 17, '#1E1B4B', '#6366F1', '#FEF08A', '#020617');
      drawCheemsLeg(ctx, 11, 14, -sw * 0.85, 9.5, 17, '#312E81', '#818CF8', '#FEF08A', '#020617');

      drawCurledTail(ctx, -23, 1, '#4338CA', '#FEF08A', time, '#020617');

      // Deep nebula starfield body
      const neb = ctx.createRadialGradient(-6, -2, 4, -2, 4, 28);
      neb.addColorStop(0, '#7C3AED');
      neb.addColorStop(0.55, '#312E81');
      neb.addColorStop(1, '#020617');
      ctx.fillStyle = neb;
      ctx.strokeStyle = '#A5B4FC';
      ctx.lineWidth = 2.4;
      rr(ctx, -21, -10, 38, 27, 12);
      ctx.fill();
      ctx.stroke();

      // Hand-placed twinkling stars inside body!
      const stars: [number, number, number][] = [
        [-12, -2, 1.8],
        [-3, 6, 2.2],
        [5, -3, 1.6],
        [-10, 10, 1.5],
        [9, 8, 1.8],
      ];
      for (let i = 0; i < stars.length; i++) {
        const [sx, sy, sr] = stars[i];
        ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#E0E7FF';
        ctx.beginPath();
        ctx.arc(sx, sy, sr + Math.sin(time * 8 + i * 2) * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crescent moon pauldron badge
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.arc(-4, -3, 7, 0.3, Math.PI * 1.7);
      ctx.quadraticCurveTo(-8, -3, -4 + Math.cos(0.3) * 7, -3 + Math.sin(0.3) * 7);
      ctx.fill();

      // Front half of Saturn planetary ring (true 3D wrap!)
      ctx.save();
      ctx.translate(2, 4);
      ctx.rotate(-0.28);
      ctx.strokeStyle = '#C7D2FE';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 36, 9, 0, 0, Math.PI);
      ctx.stroke();
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 33, 7.5, 0, 0, Math.PI);
      ctx.stroke();
      ctx.restore();

      // Celestial Shiba head
      drawShibaEar(ctx, 11, -21, -0.32, '#4338CA', '#FDE047', '#C7D2FE', 0.96);
      drawShibaEar(ctx, 27, -21, 0.32, '#312E81', '#FDE047', '#C7D2FE', 0.96);
      const hNeb = ctx.createRadialGradient(18, -12, 3, 21, -10, 17);
      hNeb.addColorStop(0, '#6366F1');
      hNeb.addColorStop(0.65, '#1E1B4B');
      hNeb.addColorStop(1, '#020617');
      ctx.fillStyle = hNeb;
      ctx.strokeStyle = '#A5B4FC';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(21, -10, 15.5, 13.5, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Luminous constellation eyes
      drawStar(ctx, 18.5, -10, 4.2, 1.8, 4, '#FEF08A');
      drawStar(ctx, 28, -10, 4, 1.7, 4, '#A5F3FC');
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(32.5, -4.5, 2.4, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Floating glowing celestial halo crown!
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(20, -29 + bob * 0.8, 17, 4.5, -0.1, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
      return true;
    }

    // 9. REY MEME ORO — Burnished 24k Gold Shiba, Ermine Velvet Robe, Jeweled Crown & Scepter!
    case 'k_dorado': {
      const ink = '#713F12';
      ctx.save();

      // Royal purple velvet robe with white ermine trim!
      const rf = Math.sin(time * 10) * 4.5;
      ctx.fillStyle = '#6B21A8';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(6, -12);
      ctx.quadraticCurveTo(-24, -18 + rf * 0.5, -52, 0 + rf);
      ctx.lineTo(-42, 20 + rf * 0.7);
      ctx.quadraticCurveTo(-18, 15, 4, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // White ermine collar & spots
      ctx.fillStyle = '#FFFFFF';
      rr(ctx, -4, -12, 22, 8.5, 4);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, -9, 2, 2.5);
      ctx.fillRect(7, -8, 2, 2.5);
      ctx.fillRect(13, -9.5, 2, 2.5);

      // Solid 24k golden metallic legs!
      drawCheemsLeg(ctx, -13, 14, -sw, 10, 17, '#EAB308', '#CA8A04', '#FEF08A', ink);
      drawCheemsLeg(ctx, -1, 15, sw * 0.9, 10, 17, '#FACC15', '#A16207', '#FEF08A', ink);
      drawCheemsLeg(ctx, 11, 14, -sw * 0.85, 10, 17, '#EAB308', '#CA8A04', '#FEF08A', ink);

      // Burnished gold torso with bright specular sheen!
      const gGrad = ctx.createLinearGradient(-22, -12, 18, 18);
      gGrad.addColorStop(0, '#FEF08A');
      gGrad.addColorStop(0.35, '#FACC15');
      gGrad.addColorStop(0.75, '#CA8A04');
      gGrad.addColorStop(1, '#854D0E');
      ctx.fillStyle = gGrad;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.6;
      rr(ctx, -21, -10, 38, 27, 11);
      ctx.fill();
      ctx.stroke();
      // Metallic highlight stripe
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.ellipse(-6, -3, 10, 3.8, -0.35, 0, Math.PI * 2);
      ctx.fill();

      // Golden Shiba head
      drawShibaEar(ctx, 11, -20, -0.3, '#FACC15', '#FEF9C3', ink, 0.92);
      drawShibaEar(ctx, 27, -20, 0.3, '#EAB308', '#FEF9C3', ink, 0.92);
      const hgGrad = ctx.createRadialGradient(17, -14, 3, 21, -10, 17);
      hgGrad.addColorStop(0, '#FEF9C3');
      hgGrad.addColorStop(0.45, '#FACC15');
      hgGrad.addColorStop(1, '#B45309');
      ctx.fillStyle = hgGrad;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(21, -10, 15.5, 13.5, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath();
      ctx.ellipse(25, -4, 10.5, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
      // Proud smug royal eyes + tiny gold nose
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.ellipse(18.5, -9.5, 2.7, 2.2, 0.1, 0, Math.PI * 2);
      ctx.ellipse(28, -9.5, 2.5, 2.1, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FEF9C3';
      ctx.fillRect(17.5, -11, 1.3, 1.3);
      ctx.fillRect(27, -11, 1.3, 1.3);
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.ellipse(32.5, -4.5, 2.8, 2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Towering jeweled royal gold crown!
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(8, -19);
      ctx.lineTo(7, -34);
      ctx.lineTo(14.5, -26);
      ctx.lineTo(20.5, -38);
      ctx.lineTo(26.5, -26);
      ctx.lineTo(34, -34);
      ctx.lineTo(33, -19);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Ruby, sapphire & emerald jewels
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(20.5, -24, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3B82F6';
      ctx.beginPath();
      ctx.arc(12.5, -23.5, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#10B981';
      ctx.beginPath();
      ctx.arc(28.5, -23.5, 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Hovering golden orb scepter spinning softly in front!
      ctx.save();
      ctx.translate(31, 11 + Math.sin(time * 6) * 2.5);
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-8, 12);
      ctx.lineTo(2, -3);
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(3, -5, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(1.5, -6.8, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Gleaming sparkles around King Cheems
      drawStar(ctx, -28, -22 + Math.sin(time * 8) * 3, 5, 1.8, 4, '#FEF08A');
      drawStar(ctx, 38, -24 - Math.sin(time * 7) * 3, 4.2, 1.6, 4, '#FFFFFF');

      ctx.restore();
      return true;
    }

    // 10. GLITCH ARCADE — RGB Chromatic Aberration CRT Cheems, Flaking Pixels & Glitch Shades!
    case 'k_glitch': {
      ctx.save();
      const jitter = Math.sin(time * 42) > 0.65 ? Math.sin(time * 91) * 4 : 0;

      // Helper draws blocky cyberpunk Shiba silhouette for RGB chromatic split
      const drawGhost = (ox: number, oy: number, col: string, alpha: number) => {
        ctx.save();
        ctx.translate(ox, oy);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = col;
        ctx.fillRect(-22, -10, 38, 26);
        ctx.fillRect(6, -23, 29, 25);
        ctx.fillRect(10, -33, 8, 11);
        ctx.fillRect(24, -33, 8, 11);
        ctx.restore();
      };
      // Offset cyan & magenta chromatic ghosts!
      drawGhost(-4 - jitter * 0.8, 1, '#22D3EE', 0.58);
      drawGhost(4 + jitter * 0.6, -1.5, '#EC4899', 0.55);

      // Flaking glitch pixel shards drifting off back
      for (let i = 0; i < 6; i++) {
        const px = -34 - ((time * 28 + i * 9) % 18);
        const py = -16 + i * 6.5 + Math.sin(time * 18 + i) * 2;
        ctx.fillStyle = i % 3 === 0 ? '#22D3EE' : i % 3 === 1 ? '#EC4899' : '#FACC15';
        ctx.fillRect(px, py, 4.5, 4.5);
      }

      // Blocky chrome/dark glitch legs
      const lo = p.grounded ? Math.round(Math.sin(p.legCycle * 1.6) * 3) : 2;
      ctx.fillStyle = '#09090B';
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 2;
      ctx.fillRect(-18, 14 + lo, 9, 17);
      ctx.strokeRect(-18, 14 + lo, 9, 17);
      ctx.fillStyle = '#EC4899';
      ctx.fillRect(-18, 26 + lo, 11, 5);

      ctx.fillStyle = '#09090B';
      ctx.strokeStyle = '#EC4899';
      ctx.fillRect(-4, 15 - lo, 9, 17);
      ctx.strokeRect(-4, 15 - lo, 9, 17);
      ctx.fillStyle = '#22D3EE';
      ctx.fillRect(-4, 27 - lo, 11, 5);

      ctx.fillStyle = '#09090B';
      ctx.strokeStyle = '#22D3EE';
      ctx.fillRect(10, 14 + lo, 9, 17);
      ctx.strokeRect(10, 14 + lo, 9, 17);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(10, 26 + lo, 11, 5);

      // Core blocky dark-chrome body with horizontal RGB tear slice
      ctx.fillStyle = '#09090B';
      ctx.strokeStyle = '#E4E4E7';
      ctx.lineWidth = 2.2;
      ctx.fillRect(-21, -10, 38, 26);
      ctx.strokeRect(-21, -10, 38, 26);
      // Glitch tear bands across torso
      ctx.fillStyle = '#22D3EE';
      ctx.fillRect(-20 + jitter * 0.5, -2, 36, 3);
      ctx.fillStyle = '#EC4899';
      ctx.fillRect(-18 - jitter * 0.5, 6, 34, 3);
      ctx.fillStyle = '#4ADE80';
      ctx.fillRect(-10, -7, 8, 3);

      // Blocky pixel Shiba ears with neon inner glow
      ctx.fillStyle = '#18181B';
      ctx.strokeStyle = '#22D3EE';
      ctx.fillRect(9, -32, 9, 11);
      ctx.strokeRect(9, -32, 9, 11);
      ctx.strokeStyle = '#EC4899';
      ctx.fillRect(24, -32, 9, 11);
      ctx.strokeRect(24, -32, 9, 11);

      // Sharp blocky head
      ctx.fillStyle = '#09090B';
      ctx.strokeStyle = '#F4F4F5';
      ctx.lineWidth = 2.2;
      ctx.fillRect(7, -22, 28, 24);
      ctx.strokeRect(7, -22, 28, 24);

      // Glowing CRT horizontal scanlines over face
      ctx.fillStyle = 'rgba(34, 211, 238, 0.25)';
      for (let sy = -20; sy <= 0; sy += 4) {
        ctx.fillRect(8, sy, 26, 1.5);
      }

      // Holographic offset glitch glasses with asymmetric error eyes!
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 2;
      ctx.strokeRect(10, -16, 25, 9);
      ctx.strokeStyle = '#22D3EE';
      ctx.strokeRect(12 + jitter * 0.3, -14, 25, 9);
      // Left 'X' glitch eye
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(15, -13);
      ctx.lineTo(20, -8);
      ctx.moveTo(20, -13);
      ctx.lineTo(15, -8);
      ctx.stroke();
      // Right glowing cyan bar eye
      ctx.fillStyle = '#22D3EE';
      ctx.fillRect(25, -12, 7, 3.5);

      // Digital glitch snout/mouth line
      ctx.fillStyle = '#EC4899';
      ctx.fillRect(29, -4, 5, 3);
      ctx.fillStyle = '#22D3EE';
      ctx.fillRect(19, -2, 9, 2);

      ctx.restore();
      return true;
    }

    default:
      return false;
  }
}
