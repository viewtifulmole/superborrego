import type { PlayerState } from '../types';

const INK = '#24140B';

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function legSwing(p: PlayerState, time: number, speed = 1.4, amp = 0.25): number {
  return p.grounded ? Math.sin(p.legCycle * speed) * amp : Math.sin(time * 8) * amp * 0.45;
}

function drawLeg(ctx: CanvasRenderingContext2D, x: number, y: number, ang: number, col: string, shoe: string, ink = INK) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = col;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  rr(ctx, -6, 0, 12, 16, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = shoe;
  rr(ctx, -6.5, 10, 14, 7, 3);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawCapyHeadBase(
  ctx: CanvasRenderingContext2D,
  fur: string,
  snout: string,
  earCol: string,
  ink = INK
) {
  ctx.fillStyle = earCol;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(7, -17, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = fur;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.8;
  rr(ctx, 4, -18, 36, 25, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = snout;
  rr(ctx, 27, -11, 14, 15, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1A0D07';
  ctx.beginPath();
  ctx.ellipse(34, -4, 1.8, 3, -0.25, 0, Math.PI * 2);
  ctx.ellipse(38.5, -4, 1.6, 2.7, 0.2, 0, Math.PI * 2);
  ctx.fill();
}

export function drawCapibaraSkin(ctx: CanvasRenderingContext2D, p: PlayerState, time: number): boolean {
  const sw = legSwing(p, time);

  switch (p.skinId) {
    // 1. SAMURÁI BAMBÚ (Lacquered armor plates, bamboo sode, crossed katanas & wide woven kasa hat!)
    case 'c_samurai': {
      // Crossed katana hilts over back
      ctx.save();
      ctx.translate(-12, -12);
      ctx.rotate(-0.68);
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2;
      rr(ctx, -26, -3, 30, 6, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(0, -7, 4, 14);
      ctx.restore();

      drawLeg(ctx, -18, 15, -sw, '#1E293B', '#7F1D1D');
      drawLeg(ctx, -3, 16, sw, '#1E293B', '#7F1D1D');
      drawLeg(ctx, 12, 15, -sw, '#1E293B', '#7F1D1D');

      // Indigo haori + segmented lacquered samurai armor plates
      ctx.fillStyle = '#1E3A8A';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(-2, 2, 30, 20, -0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Bamboo-green armor shoulder lamellae
      ctx.fillStyle = '#15803D';
      for (const [ax, ay] of [
        [-14, -8],
        [-4, -8],
        [6, -8],
      ]) {
        rr(ctx, ax, ay, 9, 14, 2);
        ctx.fill();
        ctx.stroke();
      }
      // Red obi waist sash + gold crest
      ctx.fillStyle = '#DC2626';
      rr(ctx, -24, 6, 44, 7, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(10, 9.5, 4.2, 0, Math.PI * 2);
      ctx.fill();

      drawCapyHeadBase(ctx, '#B47B48', '#784E2F', '#5C3920');
      // Fierce samurai eye
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(14, -10);
      ctx.lineTo(24, -7);
      ctx.stroke();
      // Wide woven bamboo kasa conical hat + dangling red chin cord!
      ctx.fillStyle = '#EAB308';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-6, -13);
      ctx.quadraticCurveTo(22, -40, 50, -13);
      ctx.quadraticCurveTo(22, -10, -6, -13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Woven radial bamboo lines
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 1.6;
      for (const lx of [6, 14, 22, 30, 38]) {
        ctx.beginPath();
        ctx.moveTo(22, -27);
        ctx.lineTo(lx, -12);
        ctx.stroke();
      }
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(10, -12);
      ctx.quadraticCurveTo(18, 4, 22, 6);
      ctx.stroke();
      return true;
    }

    // 2. PIRATA DEL LAGO (Captain coat, wooden peg-leg, hook, parrot, eyepatch & tricorn hat!)
    case 'c_pirata': {
      // Mini green parrot perched on back!
      ctx.save();
      ctx.translate(-22, -20 + Math.sin(time * 8) * 1.5);
      ctx.fillStyle = '#22C55E';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 9, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.moveTo(6, -3);
      ctx.lineTo(12, 0);
      ctx.lineTo(6, 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(-2, -7, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Wooden peg leg + captain boots
      ctx.save();
      ctx.translate(-16, 16);
      ctx.rotate(-sw);
      ctx.fillStyle = '#92400E';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(4, 0);
      ctx.lineTo(2, 17);
      ctx.lineTo(-2, 17);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawLeg(ctx, 2, 16, sw, '#1E293B', '#0F172A');
      drawLeg(ctx, 14, 15, -sw, '#1E293B', '#0F172A');

      // Navy captain coat with gold trim & crimson sash
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(-2, 2, 30, 20, -0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#DC2626';
      rr(ctx, -20, 6, 40, 8, 3);
      ctx.fill();
      // Gold epaulets
      ctx.fillStyle = '#FACC15';
      rr(ctx, -10, -14, 14, 6, 2);
      ctx.fill();
      // Brass hook sticking out front!
      ctx.strokeStyle = '#EAB308';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(26, 12, 6, Math.PI * 0.8, Math.PI * 2.2);
      ctx.stroke();

      drawCapyHeadBase(ctx, '#A1623B', '#6D3F22', '#4E2D18');
      // Gold hoop earring
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(8, -11, 3.6, 0, Math.PI * 2);
      ctx.stroke();
      // Eyepatch + strap
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(4, -14);
      ctx.lineTo(30, -8);
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.ellipse(21, -9, 5.2, 4.4, 0, 0, Math.PI * 2);
      ctx.fill();
      // Big Tricorn pirate hat with skull & feather!
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-4, -15);
      ctx.quadraticCurveTo(22, -39, 44, -15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.ellipse(0, -25, 11, 4.5, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(21, -21, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(19, -22, 1.5, 1.5);
      ctx.fillRect(22, -22, 1.5, 1.5);
      return true;
    }

    // 3. MAGO ARCANO (Starry violet robes, white wizard beard, floating glowing rune orb & crooked hat!)
    case 'c_mago': {
      // Orbiting arcane crystal orb
      const ox = 42 + Math.cos(time * 5) * 4;
      const oy = -18 + Math.sin(time * 5) * 5;
      ctx.save();
      ctx.shadowColor = '#C4B5FD';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#A78BFA';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ox, oy, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Swirling starry wizard robe body
      ctx.fillStyle = '#3B0764';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-36, 18 + Math.sin(time * 9) * 3);
      ctx.quadraticCurveTo(-28, -16, 4, -16);
      ctx.lineTo(24, 10);
      ctx.lineTo(14, 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Scattered gold stars & crescent moon on robe
      ctx.fillStyle = '#FEF08A';
      for (const [sx, sy] of [
        [-18, 4],
        [-6, -4],
        [4, 10],
        [-10, 14],
      ]) {
        ctx.beginPath();
        ctx.arc(sx, sy, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(-18, -6, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3B0764';
      ctx.beginPath();
      ctx.arc(-16, -7, 4, 0, Math.PI * 2);
      ctx.fill();

      drawCapyHeadBase(ctx, '#8B6F9E', '#5E4670', '#4A3559');
      // Long majestic white wizard beard!
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(14, 2);
      ctx.quadraticCurveTo(22, 22, 34, 18);
      ctx.quadraticCurveTo(38, 8, 34, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing arcane lavender eyes
      ctx.fillStyle = '#C4B5FD';
      ctx.beginPath();
      ctx.arc(20, -9, 3.2, 0, Math.PI * 2);
      ctx.fill();
      // Tall crooked starry wizard hat
      ctx.fillStyle = '#4C1D95';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(22, -16, 26, 6.5, -0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(6, -16);
      ctx.quadraticCurveTo(8, -44, -6, -42);
      ctx.quadraticCurveTo(18, -32, 34, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(16, -24, 3.4, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    // 4. EXPLORADOR JUNGLA (Khaki safari vest, map backpack, pith helmet, binoculars & goggles!)
    case 'c_explorer': {
      // Rolled map tube + canvas explorer backpack
      ctx.fillStyle = '#713F12';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      rr(ctx, -36, -14, 18, 24, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF3C7';
      rr(ctx, -38, -20, 22, 7, 3);
      ctx.fill();
      ctx.stroke();

      drawLeg(ctx, -18, 15, -sw, '#92400E', '#451A03');
      drawLeg(ctx, -3, 16, sw, '#92400E', '#451A03');
      drawLeg(ctx, 12, 15, -sw, '#92400E', '#451A03');

      // Khaki field jacket with pockets & strap
      ctx.fillStyle = '#C2B280';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(-2, 2, 30, 20, -0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-14, -15);
      ctx.lineTo(14, 16);
      ctx.stroke();
      // Gold compass brooch
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(10, 4, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(10, 4, 2, 0, Math.PI * 2);
      ctx.fill();

      drawCapyHeadBase(ctx, '#B0895A', '#785A36', '#5C4326');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(15, -9);
      ctx.lineTo(24, -8.5);
      ctx.stroke();
      // Classic round pith safari helmet + goggles on brim!
      ctx.fillStyle = '#E7E5E4';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(22, -16, 25, 6.5, -0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(22, -17, 15, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#65A30D';
      ctx.fillRect(7, -20, 30, 5);
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(18, -20, 4.5, 0, Math.PI * 2);
      ctx.arc(28, -20, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      return true;
    }

    // 5. CHEF RAMEN (White double-breasted jacket, red apron, wooden chopsticks, steaming bowl & tall toque!)
    case 'c_chef': {
      // Crossed giant chopsticks on back
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-36, -24);
      ctx.lineTo(-4, 6);
      ctx.moveTo(-26, -28);
      ctx.lineTo(-2, 4);
      ctx.stroke();

      // Floating mini steaming ramen bowl ahead!
      ctx.save();
      ctx.translate(42, 4 + Math.sin(time * 5) * 3);
      ctx.fillStyle = '#DC2626';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(-6, -2, 12, 3);
      ctx.restore();

      drawLeg(ctx, -18, 15, -sw, '#1F2937', '#0F172A');
      drawLeg(ctx, -3, 16, sw, '#1F2937', '#0F172A');
      drawLeg(ctx, 12, 15, -sw, '#1F2937', '#0F172A');

      // White chef coat + red ramen apron & double buttons
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(-2, 2, 30, 20, -0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      rr(ctx, -18, 4, 34, 17, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      for (const [bx, by] of [
        [-4, -6],
        [-4, 1],
        [6, -6],
        [6, 1],
      ]) {
        ctx.beginPath();
        ctx.arc(bx, by, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      drawCapyHeadBase(ctx, '#C89262', '#8C5E3C', '#6D4529');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(15, -9);
      ctx.lineTo(24, -8.5);
      ctx.stroke();
      // Towering pleated chef toque hat!
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      rr(ctx, 8, -28, 28, 13, 3);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(13, -31, 8, 0, Math.PI * 2);
      ctx.arc(22, -35, 9.5, 0, Math.PI * 2);
      ctx.arc(31, -30, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(8, -19, 28, 4);
      return true;
    }

    // 6. VIKINGO GLACIAL (Shaggy fur mantle, riveted round shield, braided beard, horned iron helm & frost!)
    case 'c_vikingo': {
      // Viking battle axe behind back
      ctx.save();
      ctx.translate(-14, -12);
      ctx.rotate(-0.6);
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(0, 22);
      ctx.stroke();
      ctx.fillStyle = '#94A3B8';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.quadraticCurveTo(-18, -10, -12, 4);
      ctx.lineTo(0, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      drawLeg(ctx, -18, 15, -sw, '#475569', '#1E293B');
      drawLeg(ctx, -3, 16, sw, '#475569', '#1E293B');
      drawLeg(ctx, 12, 15, -sw, '#475569', '#1E293B');

      // Frost-blue leather tunic + shaggy white snow-fur mantle
      ctx.fillStyle = '#0369A1';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(-2, 2, 30, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath();
      for (const [fx, fy, fr] of [
        [-22, -6, 9],
        [-10, -12, 10],
        [4, -12, 10],
        [14, -6, 8],
      ]) {
        ctx.moveTo(fx + fr, fy);
        ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.stroke();
      // Round riveted Viking wooden shield mounted on side!
      ctx.fillStyle = '#92400E';
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(-6, 5, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(-6, 5, 5, 0, Math.PI * 2);
      ctx.fill();

      drawCapyHeadBase(ctx, '#94A3B8', '#64748B', '#475569');
      // Braided blonde beard
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      rr(ctx, 16, 4, 16, 12, 5);
      ctx.fill();
      ctx.stroke();
      // Iron nasal helm + giant curved ivory horns!
      ctx.fillStyle = '#64748B';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(22, -16, 17, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath();
      ctx.moveTo(7, -18);
      ctx.quadraticCurveTo(-10, -28, -4, -40);
      ctx.lineTo(12, -24);
      ctx.closePath();
      ctx.moveTo(35, -18);
      ctx.quadraticCurveTo(50, -28, 44, -40);
      ctx.lineTo(30, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      return true;
    }

    // 7. ESPÍA TÁCTICO (Stealth ops armor, radio antenna, glowing TRIPLE green night-vision goggles!)
    case 'c_tactical': {
      // Tactical comms antenna + blinking red dot
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-20, -10);
      ctx.lineTo(-26, -34);
      ctx.stroke();
      ctx.fillStyle = Math.sin(time * 12) > 0 ? '#EF4444' : '#22C55E';
      ctx.beginPath();
      ctx.arc(-26, -34, 3.2, 0, Math.PI * 2);
      ctx.fill();

      drawLeg(ctx, -18, 15, -sw, '#0F172A', '#1F2937', '#334155');
      drawLeg(ctx, -3, 16, sw, '#0F172A', '#1F2937', '#334155');
      drawLeg(ctx, 12, 15, -sw, '#0F172A', '#1F2937', '#334155');

      // Matte-charcoal armored vest & green tactical utility pouches
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(-2, 2, 30, 20, -0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#334155';
      rr(ctx, -16, -6, 28, 18, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#16A34A';
      for (const px of [-12, -2, 8]) {
        ctx.fillRect(px, 6, 7, 6);
      }

      drawCapyHeadBase(ctx, '#334155', '#1E293B', '#0F172A', '#020617');
      // Black balaclava band & iconic glowing TRIPLE night-vision goggles!
      ctx.fillStyle = '#020617';
      rr(ctx, 12, -16, 28, 12, 4);
      ctx.fill();
      ctx.save();
      ctx.shadowColor = '#4ADE80';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#4ADE80';
      for (const [gx, gy] of [
        [20, -10],
        [27, -14],
        [34, -10],
      ]) {
        ctx.beginPath();
        ctx.arc(gx, gy, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return true;
    }

    // 8. FARAÓN DORADO (Gold & lapis nemes headdress, cobra uraeus, usekh collar & glowing ankh!)
    case 'c_pharaoh': {
      // Floating glowing turquoise Ankh behind
      ctx.save();
      ctx.translate(-34, -14 + Math.sin(time * 5) * 4);
      ctx.strokeStyle = '#2DD4BF';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(0, -6, 4.5, 6, 0, 0, Math.PI * 2);
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 12);
      ctx.moveTo(-6, 4);
      ctx.lineTo(6, 4);
      ctx.stroke();
      ctx.restore();

      drawLeg(ctx, -18, 15, -sw, '#D97706', '#FACC15');
      drawLeg(ctx, -3, 16, sw, '#D97706', '#FACC15');
      drawLeg(ctx, 12, 15, -sw, '#D97706', '#FACC15');

      // White pleated linen kilt + wide royal beaded gold/lapis usekh collar!
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(-2, 2, 30, 20, -0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1E3A8A';
      rr(ctx, -6, -12, 26, 22, 8);
      ctx.fill();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.fillStyle = '#2DD4BF';
      ctx.beginPath();
      ctx.arc(8, -1, 5, 0, Math.PI * 2);
      ctx.fill();

      drawCapyHeadBase(ctx, '#D97706', '#92400E', '#78350F');
      // Bold kohl eye line
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(14, -9);
      ctx.lineTo(26, -9);
      ctx.stroke();
      // Striped blue-and-gold Nemes royal headdress + golden cobra crest!
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#1E3A8A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(2, 6);
      ctx.lineTo(6, -24);
      ctx.lineTo(36, -24);
      ctx.lineTo(42, -10);
      ctx.lineTo(26, -10);
      ctx.lineTo(14, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#1E3A8A';
      ctx.lineWidth = 3.5;
      for (const ny of [-18, -12, -6]) {
        ctx.beginPath();
        ctx.moveTo(5, ny);
        ctx.lineTo(38, ny);
        ctx.stroke();
      }
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(32, -23, 4.5, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    // 9. MECHA CAPY (Full giant robotic titanium capybara with glowing cyan core, pistons & jet wings!)
    case 'c_mecha': {
      // Swept-back titanium thruster wing + cyan plasma flame
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-14, -8);
      ctx.lineTo(-46, -24);
      ctx.lineTo(-38, -2);
      ctx.lineTo(-14, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#22D3EE';
      ctx.beginPath();
      ctx.moveTo(-38, -2);
      ctx.lineTo(-58 - Math.sin(time * 28) * 6, 4);
      ctx.lineTo(-36, 6);
      ctx.closePath();
      ctx.fill();

      // Hydraulic robot piston legs
      drawLeg(ctx, -18, 15, -sw, '#64748B', '#0F172A', '#0F172A');
      drawLeg(ctx, -3, 16, sw, '#64748B', '#0F172A', '#0F172A');
      drawLeg(ctx, 12, 15, -sw, '#64748B', '#0F172A', '#0F172A');

      // Armored panel-lined titanium mech chassis + glowing cyan reactor core!
      ctx.fillStyle = '#94A3B8';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 3.2;
      rr(ctx, -30, -16, 56, 36, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#334155';
      ctx.fillRect(-20, -8, 12, 20);
      ctx.fillStyle = '#22D3EE';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(8, 2, 7.5 + Math.sin(time * 12) * 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Robotic boxy capy head + antenna + blazing LED scanner slit!
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(14, -18);
      ctx.lineTo(10, -32);
      ctx.stroke();
      ctx.fillStyle = '#22D3EE';
      ctx.beginPath();
      ctx.arc(10, -32, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#CBD5E1';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 3;
      rr(ctx, 6, -20, 36, 26, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      rr(ctx, 14, -15, 25, 10, 3);
      ctx.fill();
      ctx.fillStyle = '#22D3EE';
      ctx.fillRect(17, -12, 20, 4.5);
      // Rivet bolts
      ctx.fillStyle = '#475569';
      ctx.fillRect(9, -17, 3, 3);
      ctx.fillRect(9, 0, 3, 3);
      return true;
    }

    // 10. ESPÍRITU SAKURA (White/pink shrine spirit, shimenawa rope, kitsune mask & cherry blossoms!)
    case 'c_sakura': {
      // Orbiting cherry blossom petals
      ctx.fillStyle = '#F9A8D4';
      for (let i = 0; i < 5; i++) {
        const a = time * 2.8 + (i * Math.PI * 2) / 5;
        ctx.save();
        ctx.translate(Math.cos(a) * 38, Math.sin(a) * 28);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(0, 0, 6, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Blooming sakura branch antlers behind head!
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(8, -14);
      ctx.lineTo(-4, -34);
      ctx.moveTo(-1, -26);
      ctx.lineTo(8, -32);
      ctx.stroke();
      ctx.fillStyle = '#F472B6';
      for (const [bx, by] of [
        [-4, -34],
        [8, -32],
        [2, -22],
      ]) {
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      drawLeg(ctx, -18, 15, -sw, '#FBCFE8', '#DB2777');
      drawLeg(ctx, -3, 16, sw, '#FBCFE8', '#DB2777');
      drawLeg(ctx, 12, 15, -sw, '#FBCFE8', '#DB2777');

      // Ethereal pink-and-white kimono body + sacred shimenawa rope!
      ctx.fillStyle = '#FFF1F2';
      ctx.strokeStyle = '#BE185D';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(-2, 2, 30, 20, -0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F472B6';
      rr(ctx, -26, 6, 48, 9, 4);
      ctx.fill();
      // Twisted gold sacred rope & paper shide zigzags
      ctx.strokeStyle = '#EAB308';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-22, -4);
      ctx.quadraticCurveTo(0, 6, 20, -4);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#BE185D';
      ctx.lineWidth = 1.6;
      ctx.fillRect(-10, 2, 5, 9);
      ctx.strokeRect(-10, 2, 5, 9);
      ctx.fillRect(6, 2, 5, 9);
      ctx.strokeRect(6, 2, 5, 9);

      drawCapyHeadBase(ctx, '#FDE2E8', '#F9A8D4', '#EC4899', '#831843');
      // Sleek painted Kitsune fox mask perched on brow!
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(22, -19, 14, 9.5, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(11, -23);
      ctx.lineTo(8, -36);
      ctx.lineTo(18, -26);
      ctx.moveTo(26, -26);
      ctx.lineTo(35, -36);
      ctx.lineTo(33, -23);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(16, -20);
      ctx.lineTo(20, -17);
      ctx.moveTo(28, -20);
      ctx.lineTo(24, -17);
      ctx.stroke();
      return true;
    }

    default:
      return false;
  }
}
