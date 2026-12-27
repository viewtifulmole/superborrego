import type { PlayerState } from '../types';

const INK = '#24140B';

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function legSwing(p: PlayerState, time: number, speed = 1.4, amp = 0.28): number {
  return p.grounded ? Math.sin(p.legCycle * speed) * amp : Math.sin(time * 8) * amp * 0.5;
}

function drawLimb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  ang: number,
  w: number,
  h: number,
  bodyCol: string,
  bootCol: string,
  ink = INK
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = bodyCol;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  rr(ctx, -w / 2, 0, w, h, Math.min(w / 2, 4));
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = bootCol;
  rr(ctx, -w / 2 - 1, h - 8, w + 3, 9, 3);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawBorregoSkin(ctx: CanvasRenderingContext2D, p: PlayerState, time: number): boolean {
  const sw = legSwing(p, time);
  const bob = Math.sin(time * 6) * 2;

  switch (p.skinId) {
    // 1. TRUE 8-BIT PIXEL-ART SHEEP
    case 'b_pixel': {
      ctx.save();
      const s = 4.2;
      const px = (x: number, y: number, w: number, h: number, col: string) => {
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(x * s), Math.round(y * s), Math.round(w * s), Math.round(h * s));
      };
      // Floating retro arcade pixel sparkles
      ctx.fillStyle = '#4ADE80';
      const sy = Math.sin(time * 8) * 3;
      ctx.fillRect(-38, -22 + sy, 5, 5);
      ctx.fillRect(36, -24 - sy, 5, 5);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-32, 16 - sy, 4, 4);

      // Step legs
      const lo = p.grounded ? Math.round(Math.sin(p.legCycle * 1.6) * 1.2) : 1;
      px(-5, 3 + lo, 2, 4, '#22C55E');
      px(-5, 6 + lo, 2, 1.4, '#14532D');
      px(-1, 3 - lo, 2, 4, '#16A34A');
      px(-1, 6 - lo, 2, 1.4, '#14532D');
      px(3, 3 + lo, 2, 4, '#22C55E');
      px(3, 6 + lo, 2, 1.4, '#14532D');

      // Blocky pixel outline body
      px(-8, -5, 13, 9, '#052E16');
      px(-7, -6, 11, 11, '#052E16');
      // Wool layers (classic 8-bit sheep greens/creams)
      px(-7, -5, 11, 9, '#ECFDF5');
      px(-6, -6, 9, 1.5, '#FFFFFF');
      px(-7, 2, 11, 2, '#86EFAC');
      px(-8, -2, 2, 3, '#BBF7D0');
      // Pixel horns
      px(2, -7.5, 4, 2, '#FACC15');
      px(1, -6.5, 1.5, 2, '#CA8A04');
      // Pixel face
      px(2, -4, 6.5, 5.5, '#052E16');
      px(3, -3, 5, 4, '#FDE5D2');
      // Classic bright green arcade visor eyes
      px(4, -2, 1.5, 1.5, '#052E16');
      px(6.5, -2, 1.5, 1.5, '#052E16');
      px(4.2, -1.8, 0.7, 0.7, '#4ADE80');
      px(6.7, -1.8, 0.7, 0.7, '#4ADE80');
      // Pixel rosy cheek & mouth
      px(3.5, 0, 1, 0.8, '#FB7185');
      px(6, 0.2, 1.5, 0.7, '#052E16');
      // Pixel tail
      px(-9.5, -1, 2, 2, '#FFFFFF');
      // Mini floating 8-bit heart
      ctx.fillStyle = '#EF4444';
      const hx = -18;
      const hy = -34 + Math.sin(time * 6) * 3;
      ctx.fillRect(hx, hy, 4, 4);
      ctx.fillRect(hx + 6, hy, 4, 4);
      ctx.fillRect(hx - 2, hy + 2, 14, 4);
      ctx.fillRect(hx, hy + 6, 10, 3);
      ctx.fillRect(hx + 3, hy + 9, 4, 3);
      ctx.restore();
      return true;
    }

    // 2. GATO TANUKI (Full raccoon-cat suit, striped bushy tail, leaf, mask & whiskers!)
    case 'b_tanuki': {
      // Giant bouncing striped Tanuki tail!
      ctx.save();
      ctx.translate(-22, 4);
      ctx.rotate(-0.35 + Math.sin(time * 9) * 0.18);
      ctx.fillStyle = '#92400E';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(-20, 0, 22, 13, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(-14, -15, 7, 30);
      ctx.fillRect(-29, -15, 7, 30);
      ctx.fillStyle = '#451A03';
      ctx.fillRect(-43, -15, 8, 30);
      ctx.restore();
      ctx.beginPath();
      ctx.ellipse(-20, 0, 22, 13, -0.05, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Cute tanuki paws
      drawLimb(ctx, -15, 16, -sw, 11, 17, '#78350F', '#451A03');
      drawLimb(ctx, -2, 17, sw, 11, 16, '#92400E', '#451A03');
      drawLimb(ctx, 13, 16, -sw, 11, 17, '#78350F', '#451A03');

      // Plump raccoon-cat tanuki body suit
      ctx.fillStyle = '#B45309';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(-2, 2, 28, 22, -0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cream belly pouch
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.ellipse(3, 9, 17, 13, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Red ribbon collar + golden bell!
      ctx.fillStyle = '#DC2626';
      rr(ctx, 4, -8, 22, 6, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(21, -2, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Full cat/tanuki hooded head
      ctx.save();
      ctx.translate(18, -10);
      // Pointed furry ears
      ctx.fillStyle = '#78350F';
      ctx.beginPath();
      ctx.moveTo(-14, -8);
      ctx.lineTo(-16, -26);
      ctx.lineTo(-2, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4, -14);
      ctx.lineTo(14, -27);
      ctx.lineTo(16, -7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FDE68A';
      ctx.beginPath();
      ctx.moveTo(-12, -11);
      ctx.lineTo(-13, -21);
      ctx.lineTo(-6, -13);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(7, -13);
      ctx.lineTo(12, -21);
      ctx.lineTo(13, -10);
      ctx.closePath();
      ctx.fill();

      // Round plush tanuki head
      ctx.fillStyle = '#B45309';
      ctx.beginPath();
      ctx.ellipse(0, 0, 19, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cream muzzle cheeks
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.ellipse(4, 5, 13, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      // Iconic dark bandit tanuki eye patches!
      ctx.fillStyle = '#451A03';
      ctx.beginPath();
      ctx.ellipse(-2, -2, 6.2, 5.2, -0.15, 0, Math.PI * 2);
      ctx.ellipse(10, -2, 5.8, 5, 0.15, 0, Math.PI * 2);
      ctx.fill();
      // Sparkly big golden cat eyes
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(-1, -2, 3.2, 0, Math.PI * 2);
      ctx.arc(9.5, -2, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.ellipse(-0.5, -2, 1.3, 2.6, 0, 0, Math.PI * 2);
      ctx.ellipse(10, -2, 1.2, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-2, -3.4, 1.2, 0, Math.PI * 2);
      ctx.arc(8.5, -3.4, 1.1, 0, Math.PI * 2);
      ctx.fill();
      // Cute pink cat nose & whiskers
      ctx.fillStyle = '#FB7185';
      ctx.beginPath();
      ctx.arc(6, 3.5, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-1, 5);
      ctx.lineTo(-10, 3);
      ctx.moveTo(-1, 7.5);
      ctx.lineTo(-9, 8.5);
      ctx.moveTo(13, 5);
      ctx.lineTo(22, 3);
      ctx.moveTo(13, 7.5);
      ctx.lineTo(21, 8.5);
      ctx.stroke();

      // Magic green transformation leaf perched on head!
      ctx.save();
      ctx.translate(-2, -16 + Math.sin(time * 7) * 1.4);
      ctx.rotate(-0.28);
      ctx.fillStyle = '#22C55E';
      ctx.strokeStyle = '#14532D';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 5.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-11, 0);
      ctx.lineTo(10, 0);
      ctx.stroke();
      ctx.restore();
      ctx.restore();
      return true;
    }

    // 3. NAVIDEÑO (Santa Borrego in full red velvet coat, holly hat, beard, gold belt & jingle bells!)
    case 'b_xmas': {
      // Twinkling miniature gift sack behind back
      ctx.fillStyle = '#15803D';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(-28, -4, 15, 18, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-35, -18, 12, 4);

      drawLimb(ctx, -14, 16, -sw, 11, 17, '#B91C1C', '#1C1917');
      drawLimb(ctx, 2, 17, sw, 11, 16, '#DC2626', '#1C1917');
      drawLimb(ctx, 14, 16, -sw, 11, 17, '#B91C1C', '#1C1917');

      // Red velvet Santa coat body
      ctx.fillStyle = '#DC2626';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(-2, 2, 28, 22, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Fluffy white fur coat trim along bottom & center
      ctx.fillStyle = '#FFFFFF';
      rr(ctx, -26, 12, 48, 10, 5);
      ctx.fill();
      ctx.stroke();
      // Black belt + big gold buckle
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-27, 0, 52, 8);
      ctx.fillStyle = '#FACC15';
      rr(ctx, 0, -2, 14, 12, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(4, 1, 6, 6);

      // Head with curly fluffy white Santa beard!
      ctx.save();
      ctx.translate(18, -8);
      ctx.fillStyle = '#FDE5D2';
      ctx.beginPath();
      ctx.ellipse(2, -1, 16, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Fluffy cloud beard
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-6, 9, 8, 0, Math.PI * 2);
      ctx.arc(3, 12, 9, 0, Math.PI * 2);
      ctx.arc(12, 8, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Rosy cold cheeks & joyful eyes
      ctx.fillStyle = '#FB7185';
      ctx.beginPath();
      ctx.arc(0, 2, 3.5, 0, Math.PI * 2);
      ctx.arc(13, 1, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(2, -4, 3, 0, Math.PI * 2);
      ctx.arc(11, -4, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(1, -5, 1.1, 0, Math.PI * 2);
      ctx.arc(10, -5, 1, 0, Math.PI * 2);
      ctx.fill();
      // Big drooping red Santa hat with holly & glowing bell!
      ctx.fillStyle = '#DC2626';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-16, -9);
      ctx.quadraticCurveTo(-8, -36, 12, -26);
      ctx.lineTo(-22, -20 + Math.sin(time * 8) * 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      rr(ctx, -18, -14, 34, 8, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-23, -19 + Math.sin(time * 8) * 3, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Holly leaves + red berries
      ctx.fillStyle = '#16A34A';
      ctx.beginPath();
      ctx.ellipse(-8, -14, 6, 3, -0.5, 0, Math.PI * 2);
      ctx.ellipse(-2, -16, 6, 3, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(-5, -14, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Floating twinkling snow crystals
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.arc(-32, -26 + bob, 2.5, 0, Math.PI * 2);
      ctx.arc(38, -22 - bob, 2.2, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    // 4. HALLOWEEN (Glowing carved Jack-o'-lantern body, bat wings, witch cap & floating ghost!)
    case 'b_halloween': {
      // Flapping bat wings behind!
      const wf = Math.sin(time * 16) * 0.35;
      ctx.save();
      ctx.translate(-8, -6);
      ctx.rotate(-0.2 + wf);
      ctx.fillStyle = '#3B0764';
      ctx.strokeStyle = '#A855F7';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-24, -26, -42, -12);
      ctx.lineTo(-32, 0);
      ctx.lineTo(-40, 12);
      ctx.quadraticCurveTo(-18, 10, 0, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Tiny glowing mini ghost floating behind
      ctx.save();
      ctx.translate(-34, -26 + Math.sin(time * 5) * 5);
      ctx.fillStyle = 'rgba(248,250,252,0.88)';
      ctx.strokeStyle = '#6B21A8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 7, Math.PI, 0);
      ctx.lineTo(7, 8);
      ctx.lineTo(2, 5);
      ctx.lineTo(-2, 8);
      ctx.lineTo(-7, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-3, -2, 2, 2.5);
      ctx.fillRect(1, -2, 2, 2.5);
      ctx.restore();

      // Spooky skeletal/shadow legs
      drawLimb(ctx, -12, 16, -sw, 9, 17, '#1E1B4B', '#F97316');
      drawLimb(ctx, 2, 17, sw, 9, 16, '#1E1B4B', '#F97316');
      drawLimb(ctx, 14, 16, -sw, 9, 17, '#1E1B4B', '#F97316');

      // Carved glowing JACK-O'-LANTERN body!
      const pg = ctx.createRadialGradient(2, 2, 4, 0, 2, 30);
      pg.addColorStop(0, '#FDBA74');
      pg.addColorStop(0.55, '#F97316');
      pg.addColorStop(1, '#9A3412');
      ctx.fillStyle = pg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(-2, 3, 28, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Pumpkin vertical ribs
      ctx.strokeStyle = '#9A3412';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(-2, 3, 18, 21.5, 0, 0, Math.PI * 2);
      ctx.ellipse(-2, 3, 8, 21.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Carved head with blazing golden jack-o'-lantern eyes & grin
      ctx.save();
      ctx.translate(18, -8);
      ctx.fillStyle = '#EA580C';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.shadowColor = '#FEF08A';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#FEF08A';
      // Triangle glowing eyes
      ctx.beginPath();
      ctx.moveTo(-6, -2);
      ctx.lineTo(-1, -9);
      ctx.lineTo(3, -2);
      ctx.closePath();
      ctx.moveTo(6, -2);
      ctx.lineTo(10, -9);
      ctx.lineTo(14, -2);
      ctx.closePath();
      ctx.fill();
      // Jagged carved grin
      ctx.beginPath();
      ctx.moveTo(-8, 6);
      ctx.lineTo(-4, 10);
      ctx.lineTo(0, 6);
      ctx.lineTo(4, 10);
      ctx.lineTo(8, 6);
      ctx.lineTo(12, 9);
      ctx.lineTo(14, 5);
      ctx.lineTo(8, 12);
      ctx.lineTo(-2, 12);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      // Crooked purple witch hat with glowing green band!
      ctx.fillStyle = '#4C1D95';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, -12, 22, 6, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-12, -13);
      ctx.lineTo(-8, -36);
      ctx.lineTo(10, -13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#84CC16';
      ctx.fillRect(-10, -16, 20, 4);
      ctx.restore();
      return true;
    }

    // 5. PLOMERO ESTRELLA (Classic red/blue overalls, big mustache, B-cap, spinning gold star!)
    case 'b_plomero': {
      // Orbiting invincible golden star!
      const sa = time * 4;
      ctx.save();
      ctx.translate(-34 + Math.cos(sa) * 8, -20 + Math.sin(sa) * 10);
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 9 : 4;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      drawLimb(ctx, -14, 16, -sw, 11, 17, '#1D4ED8', '#78350F');
      drawLimb(ctx, 2, 17, sw, 11, 16, '#2563EB', '#78350F');
      drawLimb(ctx, 14, 16, -sw, 11, 17, '#1D4ED8', '#78350F');

      // Red shirt + plump blue denim overalls
      ctx.fillStyle = '#DC2626';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(-2, 1, 26, 21, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2563EB';
      rr(ctx, -20, -2, 34, 24, 10);
      ctx.fill();
      ctx.stroke();
      // Overall straps & big shiny brass buttons
      ctx.fillRect(-10, -14, 7, 16);
      ctx.strokeRect(-10, -14, 7, 16);
      ctx.fillRect(5, -14, 7, 16);
      ctx.strokeRect(5, -14, 7, 16);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(-6.5, 0, 3.6, 0, Math.PI * 2);
      ctx.arc(8.5, 0, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Classic white glove punching forward!
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(24, 4, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Head with iconic nose, thick mustache & red B cap
      ctx.save();
      ctx.translate(18, -11);
      ctx.fillStyle = '#FDE5D2';
      ctx.beginPath();
      ctx.ellipse(0, 0, 17, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Big friendly eyes
      ctx.fillStyle = '#2563EB';
      ctx.beginPath();
      ctx.ellipse(1, -4, 3.4, 4.4, 0, 0, Math.PI * 2);
      ctx.ellipse(9, -4, 3.2, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(2, -4, 1.8, 0, Math.PI * 2);
      ctx.arc(10, -4, 1.6, 0, Math.PI * 2);
      ctx.fill();
      // Iconic thick curly brown mustache!
      ctx.fillStyle = '#451A03';
      ctx.beginPath();
      ctx.ellipse(2, 6, 6, 4, -0.2, 0, Math.PI * 2);
      ctx.ellipse(10, 6, 6.5, 4, 0.2, 0, Math.PI * 2);
      ctx.ellipse(16, 4, 4.5, 3, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Round nose
      ctx.fillStyle = '#FCA5A5';
      ctx.beginPath();
      ctx.ellipse(9, 1, 5.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Red plumber cap + white 'B' badge
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.ellipse(-1, -11, 18, 12, -0.05, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      rr(ctx, 2, -13, 21, 6, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(1, -16, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#EF4444';
      ctx.font = 'bold 9px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('B', 1, -15.5);
      ctx.restore();
      return true;
    }

    // 6. ERIZO VELOZ (Full sleek cobalt-blue hedgehog with giant sweeping quills & speed sneakers!)
    case 'b_erizo': {
      // Supersonic gold ring trail
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(-38, 2, 6, 13, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Big iconic red/white speed sneakers with gold buckle!
      const drawSneaker = (x: number, y: number, ang: number) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        rr(ctx, -5, 0, 10, 12, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#EF4444';
        rr(ctx, -9, 9, 24, 11, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 9, 6, 11);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(-1, 13, 4, 4);
        ctx.restore();
      };
      drawSneaker(-14, 14, -sw * 1.4);
      drawSneaker(10, 14, sw * 1.4);

      // 4 dramatic cobalt speed quills sweeping back!
      ctx.fillStyle = '#2563EB';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.8;
      for (const [qx, qy, ang, len] of [
        [2, -20, -0.45, 36],
        [-2, -10, -0.22, 42],
        [-4, 2, -0.05, 38],
        [-2, 12, 0.14, 30],
      ]) {
        ctx.save();
        ctx.translate(qx, qy);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(8, -9);
        ctx.quadraticCurveTo(-len * 0.5, -10, -len, 0);
        ctx.quadraticCurveTo(-len * 0.5, 10, 8, 9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Sleek blue body + peach belly oval
      ctx.fillStyle = '#2563EB';
      ctx.beginPath();
      ctx.ellipse(-2, 4, 22, 18, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FED7AA';
      ctx.beginPath();
      ctx.ellipse(6, 7, 11, 11, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // White gloved fist
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(20, 10, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Fierce slanted hedgehog head & mono-eye!
      ctx.save();
      ctx.translate(16, -12);
      ctx.fillStyle = '#2563EB';
      ctx.beginPath();
      ctx.ellipse(0, 0, 17, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Pointed ear
      ctx.beginPath();
      ctx.moveTo(-6, -14);
      ctx.lineTo(-2, -26);
      ctx.lineTo(5, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Peach muzzle
      ctx.fillStyle = '#FED7AA';
      ctx.beginPath();
      ctx.ellipse(6, 6, 12, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Iconic bold white mono-eye with fierce emerald pupils!
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(5, -4, 11, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#16A34A';
      ctx.beginPath();
      ctx.ellipse(3, -3, 3, 4.5, 0, 0, Math.PI * 2);
      ctx.ellipse(10, -3, 2.8, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.ellipse(3.5, -3, 1.4, 2.6, 0, 0, Math.PI * 2);
      ctx.ellipse(10.5, -3, 1.3, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      // Confident brow + tiny dark nose
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-5, -10);
      ctx.lineTo(14, -7);
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.ellipse(18, 3, 3.6, 2.4, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    }

    // 7. CABALLERO HUECO (Ivory horned vessel mask, moth cloak, gleaming nail sword & soul motes!)
    case 'b_caballero': {
      // Gleaming steel nail sword strapped diagonally across back!
      ctx.save();
      ctx.translate(-8, -4);
      ctx.rotate(-0.62);
      ctx.fillStyle = '#E2E8F0';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-36, 0);
      ctx.lineTo(22, -6);
      ctx.lineTo(22, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#475569';
      rr(ctx, 20, -4, 14, 8, 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Floating glowing pale soul motes
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.arc(-34, -18 + Math.sin(time * 5) * 5, 3.2, 0, Math.PI * 2);
      ctx.arc(-20, -28 + Math.cos(time * 6) * 4, 2.4, 0, Math.PI * 2);
      ctx.fill();

      // Tiny dark void legs
      drawLimb(ctx, -8, 16, -sw, 8, 16, '#0F172A', '#020617', '#475569');
      drawLimb(ctx, 6, 16, sw, 8, 16, '#0F172A', '#020617', '#475569');

      // Dramatic tattered layered slate moth cloak!
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(16, -6);
      ctx.quadraticCurveTo(-8, -14, -42, 4 + Math.sin(time * 10) * 4);
      ctx.lineTo(-28, 12);
      ctx.lineTo(-36, 22 + Math.cos(time * 9) * 3);
      ctx.lineTo(-8, 18);
      ctx.lineTo(14, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Lighter cloak fold lines
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(10, -2);
      ctx.lineTo(-20, 12);
      ctx.moveTo(8, 6);
      ctx.lineTo(-10, 18);
      ctx.stroke();

      // Full iconic pale carved ivory horned vessel mask!
      ctx.save();
      ctx.translate(16, -12);
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 3;
      // Twin curved shell horns
      ctx.beginPath();
      ctx.moveTo(-10, -10);
      ctx.quadraticCurveTo(-20, -34, -4, -36);
      ctx.quadraticCurveTo(-10, -22, -2, -13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(6, -12);
      ctx.quadraticCurveTo(16, -34, 24, -26);
      ctx.quadraticCurveTo(16, -18, 12, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Smooth rounded ivory mask
      ctx.beginPath();
      ctx.ellipse(2, 0, 18, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Deep black void eyes
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.ellipse(-2, 0, 5.2, 6.8, -0.08, 0, Math.PI * 2);
      ctx.ellipse(11, 0, 4.8, 6.4, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    }

    // 8. GUERRERO DORADO (Blazing Super Saiyan aura, orange gi, blue sash & giant spiky gold hair!)
    case 'b_saiyan': {
      // Crackling blazing golden ki aura!
      ctx.save();
      const ar = 42 + Math.sin(time * 22) * 5;
      const g = ctx.createRadialGradient(0, -2, 8, 0, -2, ar);
      g.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
      g.addColorStop(0.55, 'rgba(250, 204, 21, 0.45)');
      g.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(2, -4, ar * 1.15, ar * 0.95, 0, 0, Math.PI * 2);
      ctx.fill();
      // Jagged lightning spark bolts
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 2; i++) {
        const lx = i === 0 ? -30 : 32;
        const ly = -22 + ((time * 40 + i * 17) % 24);
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx - 6, ly + 8);
        ctx.lineTo(lx + 4, ly + 12);
        ctx.lineTo(lx - 4, ly + 22);
        ctx.stroke();
      }
      ctx.restore();

      // Flowing blue martial-arts sash tails
      ctx.fillStyle = '#1D4ED8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-14, 8);
      ctx.lineTo(-38, 4 + Math.sin(time * 16) * 5);
      ctx.lineTo(-34, 15 + Math.sin(time * 16) * 5);
      ctx.lineTo(-10, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawLimb(ctx, -14, 16, -sw, 11, 17, '#EA580C', '#1D4ED8');
      drawLimb(ctx, 2, 17, sw, 11, 16, '#F97316', '#1D4ED8');
      drawLimb(ctx, 14, 16, -sw, 11, 17, '#EA580C', '#1D4ED8');

      // Orange martial-arts gi torso + blue undershirt & belt
      ctx.fillStyle = '#F97316';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(-2, 2, 26, 20, -0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1D4ED8';
      rr(ctx, -26, 2, 50, 7, 3);
      ctx.fill();
      ctx.stroke();
      // White dojo chest kanji circle emblem
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(8, -5, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('悟', 8, -4.5);

      // Dramatic golden warrior head + 7 giant electric hair spikes!
      ctx.save();
      ctx.translate(18, -11);
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-18, 2);
      ctx.lineTo(-32, -8);
      ctx.lineTo(-18, -14);
      ctx.lineTo(-24, -30);
      ctx.lineTo(-6, -20);
      ctx.lineTo(0, -38);
      ctx.lineTo(10, -19);
      ctx.lineTo(24, -30);
      ctx.lineTo(18, -12);
      ctx.lineTo(28, -6);
      ctx.lineTo(14, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Determined face
      ctx.fillStyle = '#FDE5D2';
      ctx.strokeStyle = INK;
      ctx.beginPath();
      ctx.ellipse(2, 1, 15, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Fierce teal/cyan warrior eyes!
      ctx.fillStyle = '#14B8A6';
      ctx.beginPath();
      ctx.ellipse(0, -1, 3.6, 3.2, -0.15, 0, Math.PI * 2);
      ctx.ellipse(10, -1, 3.4, 3, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-7, -7);
      ctx.lineTo(4, -3);
      ctx.moveTo(15, -7);
      ctx.lineTo(6, -3);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    // 9. ASTRO ESPACIAL (Chunky white EVA space suit, jetpack flames, glass helmet & gold visor!)
    case 'b_astronauta': {
      // Twin-nozzle EVA jetpack with blazing blue thruster flame!
      ctx.fillStyle = '#CBD5E1';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.6;
      rr(ctx, -37, -18, 17, 30, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(-34, -10, 11, 5);
      // Thruster flame
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.moveTo(-36, 12);
      ctx.lineTo(-29, 28 + Math.sin(time * 28) * 5);
      ctx.lineTo(-22, 12);
      ctx.closePath();
      ctx.fill();

      drawLimb(ctx, -14, 16, -sw, 13, 17, '#F1F5F9', '#475569', '#0F172A');
      drawLimb(ctx, 2, 17, sw, 13, 16, '#E2E8F0', '#475569', '#0F172A');
      drawLimb(ctx, 14, 16, -sw, 13, 17, '#F1F5F9', '#475569', '#0F172A');

      // Pressurized chunky white suit body + orange mission stripes & chest pack
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(-2, 2, 27, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F97316';
      ctx.fillRect(-26, 2, 48, 6);
      ctx.fillStyle = '#0284C7';
      rr(ctx, 0, -8, 16, 13, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.arc(5, -2, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(11, -2, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Full spherical fishbowl space helmet + reflective gold visor!
      ctx.save();
      ctx.translate(18, -10);
      // Helmet antenna
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-6, -21);
      ctx.lineTo(-12, -34);
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(-12, -34, 3.6, 0, Math.PI * 2);
      ctx.fill();
      // White helmet shell
      ctx.fillStyle = '#FFFFFF';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Metallic dark-gold curved visor
      const vg = ctx.createLinearGradient(-4, -12, 16, 12);
      vg.addColorStop(0, '#FEF08A');
      vg.addColorStop(0.5, '#F59E0B');
      vg.addColorStop(1, '#78350F');
      ctx.fillStyle = vg;
      ctx.beginPath();
      ctx.ellipse(5, 0, 14, 12, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Crisp sky reflection streak
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.ellipse(1, -5, 6, 2.6, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    }

    // 10. CYBER SYNTH (Obsidian neon mech-sheep with magenta/cyan circuit veins, hover hooves & visor!)
    case 'b_neon': {
      // Holographic neon wing fins behind
      ctx.fillStyle = 'rgba(236, 72, 153, 0.35)';
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.lineTo(-42, -24);
      ctx.lineTo(-34, -2);
      ctx.lineTo(-44, 10);
      ctx.lineTo(-10, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Hover plasma thruster legs!
      for (const lx of [-14, 0, 14]) {
        ctx.fillStyle = '#0F172A';
        ctx.strokeStyle = '#22D3EE';
        ctx.lineWidth = 2.2;
        rr(ctx, lx - 5, 16, 10, 12, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#22D3EE';
        ctx.beginPath();
        ctx.ellipse(lx, 31 + Math.sin(time * 24 + lx) * 2, 5, 3, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Angular obsidian synth chassis
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-26, -2);
      ctx.lineTo(-14, -18);
      ctx.lineTo(14, -18);
      ctx.lineTo(26, 0);
      ctx.lineTo(16, 18);
      ctx.lineTo(-18, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing cyan circuit traces across torso
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-18, -4);
      ctx.lineTo(-4, -4);
      ctx.lineTo(4, 6);
      ctx.lineTo(16, 6);
      ctx.stroke();
      ctx.fillStyle = '#F472B6';
      ctx.beginPath();
      ctx.arc(-4, -4, 3, 0, Math.PI * 2);
      ctx.arc(4, 6, 3, 0, Math.PI * 2);
      ctx.fill();

      // Sleek cyber helmet head + animated equalizer visor!
      ctx.save();
      ctx.translate(18, -10);
      // Glowing neon angular ram horns
      ctx.fillStyle = '#22D3EE';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, -12);
      ctx.lineTo(-22, -26);
      ctx.lineTo(-2, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1E1B4B';
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-16, -10);
      ctx.lineTo(10, -14);
      ctx.lineTo(20, 0);
      ctx.lineTo(12, 12);
      ctx.lineTo(-14, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing neon sunset visor with equalizer bar!
      const ng = ctx.createLinearGradient(-4, -6, 16, 4);
      ng.addColorStop(0, '#EC4899');
      ng.addColorStop(1, '#22D3EE');
      ctx.fillStyle = ng;
      rr(ctx, -4, -6, 22, 9, 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      const eq = 2 + Math.abs(Math.sin(time * 18)) * 4;
      ctx.fillRect(0, -1 - eq / 2, 3, eq);
      ctx.fillRect(6, -1 - (6 - eq) / 2, 3, 6 - eq + 1);
      ctx.fillRect(12, -1 - eq / 2, 3, eq);
      ctx.restore();
      return true;
    }

    default:
      return false;
  }
}
