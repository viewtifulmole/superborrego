import type { BossState, Enemy, PlayerState } from './types';

const INK = '#2A180D';

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/**
 * Draws Capibara body (when not mutant) + head, or just head when mutant (on top of muscular winged body).
 */
export function drawCapibaraBody(ctx: CanvasRenderingContext2D, p: PlayerState, time: number) {
  const palettes = {
    1: { fur: '#C48A5A', shade: '#9F6A3F', hi: '#E4B284', ink: INK },
    2: { fur: '#A97142', shade: '#7F522D', hi: '#C99568', ink: INK },
    3: { fur: '#7B4F2B', shade: '#58371D', hi: '#9C6D44', ink: '#24140B' },
    4: { fur: '#432B1D', shade: '#2A1A11', hi: '#66432F', ink: '#170E09' },
    5: { fur: '#1A161E', shade: '#0B090D', hi: '#3C354A', ink: '#08070A' },
  } as const;
  const pal = palettes[p.phase];

  // Stocky potato-shaped capybara legs
  const legSwing = p.grounded ? Math.sin(p.legCycle * 1.4) * 8 : Math.sin(time * 8) * 4;
  const drawLeg = (lx: number, ly: number, ang: number) => {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang);
    ctx.fillStyle = pal.shade;
    ctx.strokeStyle = p.phase === 5 ? '#F59E0B' : pal.ink;
    ctx.lineWidth = 2.6;
    roundRect(ctx, -6, 0, 12, 16, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };
  drawLeg(-20, 14, p.grounded ? -legSwing * 0.04 : 0.38);
  drawLeg(-4, 16, p.grounded ? legSwing * 0.04 : 0.18);
  drawLeg(12, 15, p.grounded ? -legSwing * 0.04 : -0.32);

  // Iconic chunky capsule capybara body
  ctx.fillStyle = pal.fur;
  ctx.strokeStyle = p.phase === 5 ? '#FACC15' : p.phase === 4 ? '#FB923C' : pal.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(-2, 2, 30, 20, -0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Back highlight + belly shade
  ctx.fillStyle = pal.hi;
  ctx.beginPath();
  ctx.ellipse(-6, -8, 16, 6, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.shade;
  ctx.beginPath();
  ctx.ellipse(-2, 12, 22, 8, 0, 0, Math.PI);
  ctx.fill();

  // Golden champion sash on phase 5
  if (p.phase === 5) {
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2.2;
    ctx.save();
    ctx.rotate(-0.3);
    ctx.fillRect(-10, -2, 26, 6);
    ctx.strokeRect(-10, -2, 26, 6);
    ctx.restore();
  }
}

export function drawCapibaraHead(ctx: CanvasRenderingContext2D, p: PlayerState, time: number, isMutant: boolean) {
  const palettes = {
    1: { fur: '#C48A5A', snout: '#8C5E3C', ear: '#6D4529', ink: INK },
    2: { fur: '#A97142', snout: '#784E2F', ear: '#5C3920', ink: INK },
    3: { fur: '#7B4F2B', snout: '#57361E', ear: '#412714', ink: '#24140B' },
    4: { fur: '#432B1D', snout: '#2B1B12', ear: '#1E120B', ink: '#170E09' },
    5: { fur: '#1A161E', snout: '#0F0C12', ear: '#272030', ink: '#08070A' },
  } as const;
  const pal = isMutant
    ? { fur: '#2D1418', snout: '#1A0B0E', ear: '#3F1820', ink: '#0C0507' }
    : palettes[p.phase];

  // Tiny rounded capybara ear
  ctx.fillStyle = pal.ear;
  ctx.strokeStyle = isMutant ? '#FACC15' : p.phase === 5 ? '#F59E0B' : pal.ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(8, -17, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Iconic boxy flat-topped capybara head & big rectangular snout!
  ctx.fillStyle = pal.fur;
  ctx.strokeStyle = isMutant ? '#FACC15' : p.phase === 5 ? '#F59E0B' : pal.ink;
  ctx.lineWidth = 2.8;
  roundRect(ctx, 4, -18, 36, 25, 10);
  ctx.fill();
  ctx.stroke();

  // Darker snout tip
  ctx.fillStyle = pal.snout;
  roundRect(ctx, 27, -11, 14, 15, 6);
  ctx.fill();
  ctx.stroke();

  // Wide nostrils
  ctx.fillStyle = isMutant ? '#FEF08A' : '#1A0D07';
  ctx.beginPath();
  ctx.ellipse(34, -4, 1.8, 3, -0.25, 0, Math.PI * 2);
  ctx.ellipse(38.5, -4, 1.6, 2.7, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Iconic Yuzu / Tangerine fruit sitting chill on the head (Phases 1-3)!
  if (!isMutant && p.phase <= 3) {
    ctx.save();
    ctx.translate(18, -22 + Math.sin(time * 7) * 1.1);
    ctx.fillStyle = '#FB923C';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8.5, 6.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Leaf
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.ellipse(4, -7, 5, 2.5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Headband on Phase 4
  if (!isMutant && p.phase === 4) {
    ctx.fillStyle = '#10B981';
    ctx.strokeStyle = pal.ink;
    roundRect(ctx, 4, -16, 30, 6.5, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Eyes: ultra chill horizontal slit (1-3) -> glowing fierce (4-5 / mutant!)
  if (isMutant) {
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.arc(20, -9, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(20.5, -9, 3.8, 2.5, -0.15, 0, Math.PI * 2);
    ctx.fill();
    // Fiery roaring mouth
    ctx.fillStyle = '#F97316';
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(29, 4, 6.5, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (p.phase >= 4) {
    ctx.fillStyle = p.phase === 5 ? '#EF4444' : '#F59E0B';
    ctx.beginPath();
    ctx.arc(20, -9, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.ellipse(20.5, -9, 3.1, 2.1, -0.2, 0, Math.PI * 2);
    ctx.fill();
    // Determined brow
    ctx.strokeStyle = p.phase === 5 ? '#FACC15' : pal.ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(13, -14);
    ctx.lineTo(25, -11);
    ctx.stroke();
  } else {
    // Classic chill relaxed capybara eye!
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(15, -9.5);
    ctx.lineTo(23, -8.5);
    ctx.stroke();
    ctx.fillStyle = 'rgba(244, 114, 140, 0.42)';
    ctx.beginPath();
    ctx.ellipse(22, -2, 4, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draws Cheems (Akita meme dog) body & head!
 */
export function drawCheemsBody(ctx: CanvasRenderingContext2D, p: PlayerState, time: number) {
  const palettes = {
    1: { fur: '#E8B86D', belly: '#FFF8E7', shade: '#C69249', ink: INK },
    2: { fur: '#D99E4E', belly: '#FDF3DC', shade: '#B27A34', ink: INK },
    3: { fur: '#A86E31', belly: '#EAD1A8', shade: '#7A4B1F', ink: '#24140B' },
    4: { fur: '#4B3121', belly: '#A8866C', shade: '#2D1C12', ink: '#170E09' },
    5: { fur: '#19161E', belly: '#3F3A4E', shade: '#0B090D', ink: '#08070A' },
  } as const;
  const pal = palettes[p.phase];

  // Iconic curled fluffy Shiba/Akita tail!
  ctx.save();
  ctx.translate(-26, -6);
  ctx.fillStyle = pal.fur;
  ctx.strokeStyle = p.phase === 5 ? '#FACC15' : pal.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, -4, 11, Math.PI * 0.2, Math.PI * 1.85);
  ctx.lineTo(2, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Legs
  const legSwing = p.grounded ? Math.sin(p.legCycle * 1.5) * 10 : Math.sin(time * 9) * 5;
  const drawLeg = (lx: number, ly: number, ang: number) => {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang);
    ctx.fillStyle = pal.fur;
    ctx.strokeStyle = p.phase === 5 ? '#F59E0B' : pal.ink;
    ctx.lineWidth = 2.6;
    roundRect(ctx, -5, 0, 10, 18, 4);
    ctx.fill();
    ctx.stroke();
    // White socks
    ctx.fillStyle = pal.belly;
    roundRect(ctx, -5, 11, 10, 8, 3);
    ctx.fill();
    ctx.restore();
  };
  drawLeg(-16, 15, p.grounded ? -legSwing * 0.04 : 0.45);
  drawLeg(-4, 16, p.grounded ? legSwing * 0.04 : 0.22);
  drawLeg(12, 16, p.grounded ? -legSwing * 0.04 : -0.35);

  // Chunky seated/flying Cheems meme torso
  ctx.fillStyle = pal.fur;
  ctx.strokeStyle = p.phase === 5 ? '#FACC15' : p.phase === 4 ? '#EC4899' : pal.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(-2, 4, 26, 20, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cream chest tuft
  ctx.fillStyle = pal.belly;
  ctx.beginPath();
  ctx.ellipse(8, 8, 15, 13, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // Bonk wooden bat strapped on back on Phases 3-5!
  if (p.phase >= 3) {
    ctx.save();
    ctx.translate(-8, -14);
    ctx.rotate(-0.65);
    ctx.fillStyle = '#D99B52';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    roundRect(ctx, -18, -3.5, 34, 7, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

export function drawCheemsHead(ctx: CanvasRenderingContext2D, p: PlayerState, time: number, isMutant: boolean) {
  const palettes = {
    1: { fur: '#E8B86D', cream: '#FFF8E7', nose: '#1C1917', ink: INK },
    2: { fur: '#D99E4E', cream: '#FDF3DC', nose: '#1C1917', ink: INK },
    3: { fur: '#A86E31', cream: '#EAD1A8', nose: '#1C1917', ink: '#24140B' },
    4: { fur: '#4B3121', cream: '#B8977A', nose: '#09090B', ink: '#170E09' },
    5: { fur: '#19161E', cream: '#524B64', nose: '#F59E0B', ink: '#08070A' },
  } as const;
  const pal = isMutant
    ? { fur: '#2B1116', cream: '#F97316', nose: '#FEF08A', ink: '#0C0507' }
    : palettes[p.phase];

  // Pointed triangular Akita ears!
  const drawEar = (ex: number, ey: number, rot: number) => {
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(rot);
    ctx.fillStyle = pal.fur;
    ctx.strokeStyle = isMutant ? '#FACC15' : p.phase === 5 ? '#F59E0B' : pal.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-7, 4);
    ctx.lineTo(0, -14);
    ctx.lineTo(7, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isMutant ? '#EF4444' : '#F4B6C2';
    ctx.beginPath();
    ctx.moveTo(-3.5, 2);
    ctx.lineTo(0, -8);
    ctx.lineTo(3.5, 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
  drawEar(28, -14, 0.25);
  drawEar(10, -15, -0.2);

  // Round fluffy Shiba/Akita head
  ctx.fillStyle = pal.fur;
  ctx.strokeStyle = isMutant ? '#FACC15' : p.phase === 5 ? '#F59E0B' : pal.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(20, -4, 18, 15, -0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cream cheeks & muzzle (iconic Doge/Cheems urajiro markings!)
  ctx.fillStyle = pal.cream;
  ctx.beginPath();
  ctx.ellipse(24, 2, 13, 8.5, -0.05, 0, Math.PI * 2);
  ctx.fill();

  // Shiny black nose
  ctx.fillStyle = pal.nose;
  ctx.beginPath();
  ctx.ellipse(34, -2, 4.2, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Red ninja/meme headband on Phase 4
  if (!isMutant && p.phase === 4) {
    ctx.fillStyle = '#EC4899';
    ctx.strokeStyle = pal.ink;
    roundRect(ctx, 4, -15, 31, 6, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Iconic side-eye meme expression -> glowing laser eyes in Phase 5 / Mutant!
  if (isMutant) {
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.arc(17, -6, 5.2, 0, Math.PI * 2);
    ctx.arc(28, -6, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(18, -6, 2.8, 0, Math.PI * 2);
    ctx.arc(29, -6, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // Roaring fiery mouth
    ctx.fillStyle = '#F97316';
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(27, 6, 6.2, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (p.phase === 5) {
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(17, -6, 4.4, 0, Math.PI * 2);
    ctx.arc(28, -6, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(17.5, -6, 2.4, 0, Math.PI * 2);
    ctx.arc(28.5, -6, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Classic funny Cheems side-eye!
    for (const [ex, ey] of [
      [17, -6],
      [27, -6],
    ]) {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(ex, ey, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1C1917';
      ctx.beginPath();
      ctx.arc(ex + 1.1, ey - 0.3, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
    // Slight Cheems meme smirk
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(22, 4);
    ctx.quadraticCurveTo(28, 7 + Math.sin(time * 3) * 0.5, 33, 2);
    ctx.stroke();
  }
}

/**
 * Draws the 12 new enemy species for Capibara & Cheems worlds!
 */
export function drawExtraEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number): boolean {
  const { kind } = e;
  ctx.save();
  ctx.translate(e.x, e.y);

  if (kind === 'caiman') {
    const snap = Math.abs(Math.sin(time * 7 + e.phase)) * 0.25;
    ctx.fillStyle = '#15803D';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    // Tail
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(42, -8 + Math.sin(time * 10 + e.phase) * 5);
    ctx.lineTo(36, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Body
    ctx.beginPath();
    ctx.ellipse(2, 2, 24, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Jaw facing left
    ctx.save();
    ctx.translate(-14, 0);
    ctx.rotate(-snap);
    ctx.fillStyle = '#166534';
    roundRect(ctx, -20, -7, 22, 8, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#16A34A';
    roundRect(ctx, -32, 1, 20, 7, 3);
    ctx.fill();
    ctx.stroke();
    // Eye
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(-8, -9, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-10, -11, 2.2, 5);
    ctx.restore();
    return true;
  }

  if (kind === 'toucan') {
    const flap = Math.sin(time * 14 + e.phase) * 10;
    // Wing
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(6, -6 + flap * 0.4, 14, 9, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Body
    ctx.beginPath();
    ctx.ellipse(4, 2, 18, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Yellow chest
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.ellipse(-6, 5, 8, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Huge colorful toucan beak!
    ctx.fillStyle = '#F97316';
    roundRect(ctx, -36, -6, 26, 12, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(-33, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-8, -3, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(-9, -3, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return true;
  }

  if (kind === 'crab') {
    const scuttle = Math.sin(time * 14 + e.phase) * 3;
    ctx.fillStyle = '#EF4444';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    // Claws
    ctx.beginPath();
    ctx.arc(-20, -10 + scuttle, 8, 0.4, Math.PI * 1.9);
    ctx.lineTo(-20, -10 + scuttle);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(20, -10 - scuttle, 8, 0.4, Math.PI * 1.9);
    ctx.lineTo(20, -10 - scuttle);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Shell
    ctx.beginPath();
    ctx.ellipse(0, 2, 19, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Eyes on stalks
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-7, -12, 4.2, 0, Math.PI * 2);
    ctx.arc(7, -12, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(-8, -12, 2, 0, Math.PI * 2);
    ctx.arc(6, -12, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return true;
  }

  if (kind === 'snake') {
    ctx.strokeStyle = '#65A30D';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 5; i++) {
      const sx = -18 + i * 9;
      const sy = Math.sin(time * 9 + e.phase + i * 0.9) * 8;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    // Head
    ctx.fillStyle = '#84CC16';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(-20, Math.sin(time * 9 + e.phase) * 8, 10, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Red forked tongue
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 2;
    const hy = Math.sin(time * 9 + e.phase) * 8;
    ctx.beginPath();
    ctx.moveTo(-29, hy);
    ctx.lineTo(-37, hy - 3);
    ctx.moveTo(-29, hy);
    ctx.lineTo(-37, hy + 3);
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(-22, hy - 2.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return true;
  }

  if (kind === 'jaguar') {
    ctx.fillStyle = '#EAB308';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    // Tail
    ctx.beginPath();
    ctx.moveTo(18, -2);
    ctx.quadraticCurveTo(34, -14, 38, -4);
    ctx.stroke();
    // Body
    ctx.beginPath();
    ctx.ellipse(2, 2, 23, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Head
    ctx.beginPath();
    ctx.arc(-18, -4, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Spots
    ctx.fillStyle = '#1C1917';
    for (const [sx, sy] of [[0, -2], [10, 3], [-6, 6], [6, -6]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#4ADE80';
    ctx.beginPath();
    ctx.arc(-21, -6, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return true;
  }

  if (kind === 'frog') {
    ctx.fillStyle = '#22C55E';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 4, 19, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(-7, -10, 6.2, 0, Math.PI * 2);
    ctx.arc(7, -10, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(-8, -10, 2.8, 0, Math.PI * 2);
    ctx.arc(6, -10, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return true;
  }

  if (kind === 'cat' || kind === 'shiba_ninja') {
    const isNinja = kind === 'shiba_ninja';
    ctx.fillStyle = isNinja ? '#1E1B4B' : '#94A3B8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    // Tail
    ctx.beginPath();
    ctx.moveTo(16, 4);
    ctx.quadraticCurveTo(32, -16 + Math.sin(time * 9 + e.phase) * 5, 24, -18);
    ctx.stroke();
    // Body
    ctx.beginPath();
    ctx.ellipse(2, 4, 19, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Head + triangular ears
    ctx.beginPath();
    ctx.arc(-14, -4, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-22, -13); ctx.lineTo(-19, -24); ctx.lineTo(-12, -15);
    ctx.moveTo(-10, -14); ctx.lineTo(-6, -24); ctx.lineTo(-3, -12);
    ctx.fill();
    ctx.stroke();
    if (isNinja) {
      ctx.fillStyle = '#EF4444';
      roundRect(ctx, -27, -11, 25, 5.5, 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = isNinja ? '#F43F5E' : '#FACC15';
    ctx.beginPath();
    ctx.arc(-18, -5, 3.2, 0, Math.PI * 2);
    ctx.arc(-10, -5, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return true;
  }

  if (kind === 'pigeon') {
    const flap = Math.sin(time * 16 + e.phase) * 9;
    ctx.fillStyle = '#64748B';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(4, -5 + flap * 0.4, 13, 7, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#94A3B8';
    ctx.beginPath();
    ctx.ellipse(0, 2, 16, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Iridescent green neck patch
    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.arc(-11, -3, 7, 0, Math.PI * 2);
    ctx.fill();
    // Beak
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(-17, -4); ctx.lineTo(-27, -1); ctx.lineTo(-17, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(-13, -5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return true;
  }

  if (kind === 'squirrel') {
    ctx.fillStyle = '#B45309';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    // Huge fluffy tail
    ctx.beginPath();
    ctx.ellipse(16, -6, 11, 18, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#D97706';
    ctx.beginPath();
    ctx.ellipse(-2, 4, 15, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-14, -4, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-17, -6, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(-18, -6, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return true;
  }

  if (kind === 'robot') {
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 2.6;
    roundRect(ctx, -18, -14, 36, 26, 8);
    ctx.fill();
    ctx.stroke();
    // Visor
    ctx.fillStyle = '#0F172A';
    roundRect(ctx, -14, -7, 28, 10, 4);
    ctx.fill();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(-6 + Math.sin(time * 8 + e.phase) * 5, -2, 3.8, 0, Math.PI * 2);
    ctx.fill();
    // Antenna
    ctx.strokeStyle = '#22D3EE';
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.lineTo(0, -24);
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, -25, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return true;
  }

  if (kind === 'hamster') {
    ctx.fillStyle = '#FDBA74';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 2, 18, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.ellipse(-6, 6, 10, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.arc(-10, -12, 5, 0, Math.PI * 2);
    ctx.arc(8, -12, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(-10, -2, 2.8, 0, Math.PI * 2);
    ctx.arc(-1, -2, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return true;
  }

  ctx.restore();
  return false;
}

/**
 * Draws the 2 new Boss species: 'caiman' and 'cat'!
 */
export function drawExtraBoss(ctx: CanvasRenderingContext2D, b: BossState, time: number): boolean {
  const { species, bodyColor, accentColor } = b.config;
  if (species !== 'caiman' && species !== 'cat') return false;

  ctx.save();
  ctx.translate(b.x, b.y);
  const pulse = 1 + Math.sin(time * (b.phase === 2 ? 10 : 4)) * 0.04;
  ctx.scale(pulse, pulse);

  const flash = b.hitFlash > 0;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 4;

  if (species === 'caiman') {
    // Huge fierce thermal caiman boss
    ctx.fillStyle = flash ? '#FFFFFF' : bodyColor;
    // Spiked tail
    ctx.beginPath();
    ctx.moveTo(42, 0);
    ctx.lineTo(86, -18 + Math.sin(time * 8) * 10);
    ctx.lineTo(74, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Main armored body
    ctx.beginPath();
    ctx.ellipse(4, 4, 52, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Jaws facing left
    const jawOpen = b.phase === 2 ? 0.34 : 0.18 + Math.abs(Math.sin(time * 6)) * 0.16;
    ctx.save();
    ctx.translate(-32, 0);
    ctx.rotate(-jawOpen);
    roundRect(ctx, -44, -18, 48, 18, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(-32, 4);
    ctx.rotate(jawOpen * 0.7);
    roundRect(ctx, -42, 0, 44, 15, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    // Crown
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.moveTo(-20, -28); ctx.lineTo(-10, -52); ctx.lineTo(0, -34); ctx.lineTo(12, -52); ctx.lineTo(22, -28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Glowing fierce eye
    ctx.fillStyle = b.phase === 2 ? '#EF4444' : '#FEF08A';
    ctx.beginPath();
    ctx.arc(-18, -14, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-20, -19, 4, 11);
    ctx.restore();
    return true;
  }

  // Mega Meme Cat Boss!
  ctx.fillStyle = flash ? '#FFFFFF' : bodyColor;
  // Ears
  ctx.beginPath();
  ctx.moveTo(-36, -24); ctx.lineTo(-26, -64); ctx.lineTo(-4, -36);
  ctx.moveTo(4, -36); ctx.lineTo(26, -64); ctx.lineTo(36, -24);
  ctx.fill();
  ctx.stroke();
  // Round boss head/body
  ctx.beginPath();
  ctx.ellipse(0, 4, 52, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Crown
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.moveTo(-24, -38); ctx.lineTo(-12, -62); ctx.lineTo(0, -44); ctx.lineTo(12, -62); ctx.lineTo(24, -38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Laser glowing eyes
  ctx.fillStyle = b.phase === 2 ? '#EF4444' : accentColor;
  ctx.beginPath();
  ctx.arc(-20, -6, 11, 0, Math.PI * 2);
  ctx.arc(14, -6, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-20, -6, 5, 0, Math.PI * 2);
  ctx.arc(14, -6, 5, 0, Math.PI * 2);
  ctx.fill();
  // Whiskers
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-32, 8); ctx.lineTo(-62, 2);
  ctx.moveTo(-32, 16); ctx.lineTo(-62, 22);
  ctx.moveTo(28, 8); ctx.lineTo(58, 2);
  ctx.moveTo(28, 16); ctx.lineTo(58, 22);
  ctx.stroke();
  ctx.restore();
  return true;
}
