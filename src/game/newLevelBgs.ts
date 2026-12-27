import { getGroundOffset } from './terrain';
import type { LevelConfig } from './types';

const INK = '#24140B';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

// =========================================================================
// 1. RÍO DE AGUAS SUCIAS CON ESPUMA QUÍMICA BLANCA (Capibara #19 `volcano`)
// =========================================================================
export function drawDirtyRiverBg(
  ctx: CanvasRenderingContext2D,
  w: number,
  groundY: number,
  scroll: number,
  time: number
) {
  // Murky smog clouds drifting across polluted sky
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 250 - scroll * 0.08 + time * 10) % (w + 260)) - 130;
    const cy = 58 + (i % 3) * 34;
    ctx.fillStyle = 'rgba(132, 138, 114, 0.36)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 86, 26, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 42, cy - 10, 56, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant industrial factory silhouettes & smokestacks
  const facSpan = 420;
  for (let x = -((scroll * 0.14) % facSpan); x < w + facSpan; x += facSpan) {
    // Smokestacks
    ctx.fillStyle = '#3F4238';
    ctx.strokeStyle = '#1C1E19';
    ctx.lineWidth = 2.4;
    ctx.fillRect(x + 60, groundY - 225, 26, 150);
    ctx.strokeRect(x + 60, groundY - 225, 26, 150);
    ctx.fillRect(x + 115, groundY - 195, 22, 120);
    ctx.strokeRect(x + 115, groundY - 195, 22, 120);
    // Hazard red/white stripes near top
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(x + 61, groundY - 210, 24, 12);
    ctx.fillRect(x + 116, groundY - 182, 20, 10);

    // Puffy rising gray smoke plumes
    for (let s = 0; s < 4; s++) {
      const p = (time * 0.45 + s * 0.25) % 1;
      const sx = x + 73 + p * 75 + Math.sin(time * 2 + s) * 8;
      const sy = groundY - 232 - p * 86;
      ctx.fillStyle = `rgba(115, 120, 108, ${0.42 * (1 - p)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 14 + p * 28, 0, Math.PI * 2);
      ctx.fill();
    }

    // Factory main warehouse block
    ctx.fillStyle = '#4A4E43';
    ctx.beginPath();
    ctx.moveTo(x + 10, groundY - 72);
    ctx.lineTo(x + 10, groundY - 140);
    ctx.lineTo(x + 90, groundY - 165);
    ctx.lineTo(x + 90, groundY - 140);
    ctx.lineTo(x + 170, groundY - 165);
    ctx.lineTo(x + 170, groundY - 140);
    ctx.lineTo(x + 250, groundY - 165);
    ctx.lineTo(x + 250, groundY - 72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing yellow-green toxic windows
    ctx.fillStyle = 'rgba(163, 230, 53, 0.45)';
    for (let wy = 0; wy < 2; wy++) {
      for (let wx = 0; wx < 5; wx++) {
        ctx.fillRect(x + 30 + wx * 42, groundY - 130 + wy * 24, 24, 14);
      }
    }
  }

  // Concrete embankment wall & giant rusty sewer pipes pouring dirty water!
  const wallTop = groundY - 82;
  ctx.fillStyle = '#57534E';
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 3;
  ctx.fillRect(-10, wallTop, w + 20, 48);
  ctx.strokeRect(-10, wallTop, w + 20, 48);

  const pipeSpan = 300;
  for (let x = -((scroll * 0.34) % pipeSpan); x < w + pipeSpan; x += pipeSpan) {
    // Rusty drain pipe mouth
    ctx.fillStyle = '#78350F';
    ctx.strokeStyle = '#1C1917';
    ctx.lineWidth = 2.6;
    ctx.fillRect(x + 60, wallTop + 6, 44, 34);
    ctx.strokeRect(x + 60, wallTop + 6, 44, 34);
    ctx.fillStyle = '#1C1917';
    ctx.beginPath();
    ctx.ellipse(x + 82, wallTop + 26, 17, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pouring muddy chemical stream into river!
    const pourG = ctx.createLinearGradient(0, wallTop + 24, 0, groundY);
    pourG.addColorStop(0, '#4D5A36');
    pourG.addColorStop(0.65, '#6B7250');
    pourG.addColorStop(1, '#F8FAFC');
    ctx.fillStyle = pourG;
    const sway = Math.sin(time * 9 + x * 0.05) * 3;
    ctx.beginPath();
    ctx.moveTo(x + 69, wallTop + 25);
    ctx.lineTo(x + 95, wallTop + 25);
    ctx.lineTo(x + 102 + sway, groundY + 4);
    ctx.lineTo(x + 62 + sway, groundY + 4);
    ctx.closePath();
    ctx.fill();

    // Foamy splash pile where pipe meets dirty river
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.arc(x + 70 + sway, groundY - 26, 12 + Math.sin(time * 12) * 2, 0, Math.PI * 2);
    ctx.arc(x + 86 + sway, groundY - 30, 15 + Math.cos(time * 10) * 2, 0, Math.PI * 2);
    ctx.arc(x + 102 + sway, groundY - 25, 11, 0, Math.PI * 2);
    ctx.fill();
  }

  // Midground churning dirty olive-brown river behind foreground
  const midY = groundY - 38;
  const rGrad = ctx.createLinearGradient(0, midY, 0, groundY);
  rGrad.addColorStop(0, '#4B4429');
  rGrad.addColorStop(0.5, '#3F4A2A');
  rGrad.addColorStop(1, '#2D301E');
  ctx.fillStyle = rGrad;
  ctx.fillRect(-10, midY, w + 20, 44);

  // Drifting white chemical foam rafts along midground water
  const foamSpan = 165;
  for (let x = -((scroll * 0.56) % foamSpan); x < w + foamSpan; x += foamSpan) {
    const fy = midY + 12 + Math.sin(time * 4 + x * 0.05) * 3.5;
    ctx.fillStyle = 'rgba(241, 245, 249, 0.88)';
    ctx.beginPath();
    ctx.ellipse(x + 40, fy, 34, 8, 0, 0, Math.PI * 2);
    ctx.arc(x + 22, fy - 4, 8, 0, Math.PI * 2);
    ctx.arc(x + 48, fy - 6, 10, 0, Math.PI * 2);
    ctx.fill();

    // Floating warning barrel occasionally
    if (Math.abs(Math.floor((x + scroll * 0.56) / foamSpan)) % 2 === 0) {
      ctx.save();
      ctx.translate(x + 115, fy + 2);
      ctx.rotate(Math.sin(time * 3 + x) * 0.2);
      ctx.fillStyle = '#CA8A04';
      ctx.strokeStyle = '#1C1917';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, -10, -10, 20, 18, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1C1917';
      ctx.fillRect(-10, -3, 20, 4);
      ctx.restore();
    }
  }
}

export function drawDirtyRiverGround(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
  scroll: number,
  time: number
) {
  // Deep dirty murky brown-green polluted river body
  const wg = ctx.createLinearGradient(0, groundY, 0, h + 20);
  wg.addColorStop(0, '#4E5332');
  wg.addColorStop(0.35, '#3A3E24');
  wg.addColorStop(1, '#232414');
  ctx.fillStyle = wg;
  ctx.fillRect(-10, groundY, w + 20, h - groundY + 30);

  // Subtle green/oil slick streaks drifting in current
  ctx.fillStyle = 'rgba(132, 204, 22, 0.22)';
  const streakSpan = 140;
  for (let x = -((scroll * 0.9) % streakSpan); x < w + streakSpan; x += streakSpan) {
    ctx.beginPath();
    ctx.ellipse(x + 40, groundY + 38, 42, 7, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 98, groundY + 62, 32, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Thick billowing WHITE CHEMICAL FOAM crest lining the entire river surface!
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.moveTo(-20, groundY + 26);
  for (let x = -20; x <= w + 40; x += 22) {
    const wave = Math.sin((x + scroll) * 0.045 + time * 4) * 5 + Math.cos((x + scroll) * 0.09) * 3;
    ctx.lineTo(x, groundY + wave - 3);
  }
  ctx.lineTo(w + 40, groundY + 26);
  ctx.closePath();
  ctx.fill();

  // Bright pure-white puffy foam bubbles across the surface!
  const bSpan = 44;
  for (let x = -((scroll) % bSpan); x < w + bSpan; x += bSpan) {
    const idx = Math.floor((x + scroll) / bSpan);
    const by = groundY + 2 + Math.sin(time * 5 + idx) * 2.5;
    const br = 8 + (Math.abs(idx * 7) % 7);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x + 12, by, br, 0, Math.PI * 2);
    ctx.arc(x + 28, by + 5, br * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Iridescent chemical bubble shine
    ctx.fillStyle = 'rgba(186, 230, 253, 0.65)';
    ctx.beginPath();
    ctx.arc(x + 9, by - br * 0.32, br * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp top waterline contour
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let x = -10; x <= w + 20; x += 22) {
    const wy = groundY + Math.sin((x + scroll) * 0.045 + time * 4) * 4.5 - 3;
    if (x === -10) ctx.moveTo(x, wy);
    else ctx.lineTo(x, wy);
  }
  ctx.stroke();
}

// =========================================================================
// 2. PIRÁMIDES DE TEOTIHUACÁN (Cheems #28 `museum`)
// =========================================================================
export function drawTeotihuacanBg(
  ctx: CanvasRenderingContext2D,
  w: number,
  groundY: number,
  scroll: number,
  time: number
) {
  // Radiant golden Mexican sunrise sun!
  const sunX = w * 0.72;
  const sunY = groundY * 0.28;
  const sHalo = ctx.createRadialGradient(sunX, sunY, 16, sunX, sunY, 160);
  sHalo.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
  sHalo.addColorStop(0.35, 'rgba(251, 146, 60, 0.5)');
  sHalo.addColorStop(1, 'rgba(251, 146, 60, 0)');
  ctx.fillStyle = sHalo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 160, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FEF9C3';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
  ctx.fill();

  // Warm sunlit clouds
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 290 - scroll * 0.06 + time * 7) % (w + 260)) - 130;
    const cy = 62 + (i % 3) * 32;
    ctx.fillStyle = 'rgba(255, 237, 213, 0.78)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 19, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy - 10, 42, 17, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant Cerro Gordo / Sierra valley mountains
  ctx.fillStyle = '#7C5A63';
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  for (let x = 0; x <= w + 30; x += 28) {
    const y =
      groundY -
      105 -
      Math.sin((x + scroll * 0.08) * 0.0042) * 38 -
      Math.cos((x + scroll * 0.08) * 0.009) * 18;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, groundY);
  ctx.closePath();
  ctx.fill();

  // Monumental Stepped PYRAMID OF THE SUN & PYRAMID OF THE MOON!
  const drawPyramid = (cx: number, baseW: number, height: number, levels: number, tint: string, shade: string) => {
    const tierH = height / levels;
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < levels; i++) {
      const tw = baseW * (1 - i * 0.16);
      const y = groundY - (i + 1) * tierH;
      // Sunlit front stone
      ctx.fillStyle = tint;
      ctx.fillRect(cx - tw / 2, y, tw, tierH + 1);
      // Shaded right talud slope
      ctx.fillStyle = shade;
      ctx.fillRect(cx + tw * 0.08, y, tw * 0.42, tierH + 1);
      // Stone horizontal ledge rim
      ctx.fillStyle = '#F5DEB3';
      ctx.fillRect(cx - tw / 2 - 2, y, tw + 4, 4.5);
      ctx.strokeRect(cx - tw / 2, y, tw, tierH);
    }
    // Iconic wide central ceremonial staircase!
    ctx.fillStyle = '#D6C0A1';
    ctx.beginPath();
    ctx.moveTo(cx - baseW * 0.12, groundY);
    ctx.lineTo(cx - baseW * 0.055, groundY - height);
    ctx.lineTo(cx + baseW * 0.055, groundY - height);
    ctx.lineTo(cx + baseW * 0.12, groundY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Stair steps lines
    ctx.strokeStyle = 'rgba(69, 26, 3, 0.4)';
    ctx.lineWidth = 1.4;
    for (let sy = 12; sy < height; sy += 12) {
      const ratio = sy / height;
      const half = baseW * (0.12 - ratio * 0.065);
      ctx.beginPath();
      ctx.moveTo(cx - half, groundY - sy);
      ctx.lineTo(cx + half, groundY - sy);
      ctx.stroke();
    }
  };

  const pyrSpan = 820;
  for (let x = -((scroll * 0.18) % pyrSpan); x < w + pyrSpan; x += pyrSpan) {
    // Pyramid of the Sun (huge centerpiece!)
    drawPyramid(x + 280, 320, 215, 5, '#C88D5E', '#8C5835');
    // Pyramid of the Moon (slightly smaller companion)
    drawPyramid(x + 630, 215, 145, 4, '#B57B50', '#7A4C2C');
  }

  // Calzada de los Muertos low stone talud-tablero platforms & desert agaves!
  const pSpan = 260;
  for (let x = -((scroll * 0.42) % pSpan); x < w + pSpan; x += pSpan) {
    // Low ancient temple base
    ctx.fillStyle = '#A6754B';
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 2.4;
    ctx.fillRect(x + 40, groundY - 42, 110, 42);
    ctx.strokeRect(x + 40, groundY - 42, 110, 42);
    // Decorative turquoise/terracotta carved panel
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(x + 52, groundY - 34, 86, 16);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(x + 62, groundY - 30, 14, 8);
    ctx.fillRect(x + 88, groundY - 30, 14, 8);
    ctx.fillRect(x + 114, groundY - 30, 14, 8);

    // Desert maguey / agave rosette
    const ax = x + 205;
    ctx.fillStyle = '#4D7C0F';
    ctx.strokeStyle = '#1A2E05';
    ctx.lineWidth = 1.8;
    for (const ang of [-0.95, -0.5, 0, 0.5, 0.95]) {
      ctx.save();
      ctx.translate(ax, groundY - 2);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(0, -34);
      ctx.lineTo(6, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
}

export function drawTeotihuacanGround(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
  scroll: number,
  level: LevelConfig
) {
  // Warm carved volcanic stone causeway
  ctx.fillStyle = level.groundMain;
  ctx.fillRect(-10, groundY, w + 20, h - groundY + 30);
  ctx.fillStyle = level.groundTop;
  ctx.fillRect(-10, groundY, w + 20, 18);

  ctx.strokeStyle = '#451A03';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, groundY);
  ctx.lineTo(w + 10, groundY);
  ctx.stroke();

  // Scrolling carved cobblestone blocks + terracotta greca fret trim
  const span = 64;
  for (let x = -((scroll) % span); x < w + span; x += span) {
    ctx.strokeStyle = 'rgba(69, 26, 3, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, groundY + 20, span - 4, 24);
    ctx.strokeRect(x + 24, groundY + 46, span - 4, 28);
    // Decorative gold-terracotta step fret motif
    ctx.fillStyle = '#B45309';
    ctx.fillRect(x + 14, groundY + 5, 22, 6);
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(x + 18, groundY + 7, 14, 3);
  }
}

// =========================================================================
// 3. CARRETERA DE CICLISTAS (Cheems #29 `space`)
// =========================================================================
function drawParallaxCyclist(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  jersey: string,
  helmet: string,
  time: number,
  speedScale: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  const pedal = time * 14 * speedScale;
  // Two spinning spoked wheels
  for (const wx of [-18, 18]) {
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(wx, 0, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.2;
    for (let s = 0; s < 3; s++) {
      const a = pedal + (s * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(wx + Math.cos(a) * 10, Math.sin(a) * 10);
      ctx.lineTo(wx - Math.cos(a) * 10, -Math.sin(a) * 10);
      ctx.stroke();
    }
  }
  // Sleek diamond bike frame
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(-2, -11);
  ctx.lineTo(14, -12);
  ctx.lineTo(18, 0);
  ctx.moveTo(-2, -11);
  ctx.lineTo(-4, 1);
  ctx.lineTo(14, -12);
  ctx.stroke();
  // Rider torso leaning forward aerodynamically!
  ctx.fillStyle = jersey;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(-2, -20, 10, 6.5, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Rider head + aero helmet
  ctx.fillStyle = '#FDE5D2';
  ctx.beginPath();
  ctx.arc(9, -27, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = helmet;
  ctx.beginPath();
  ctx.moveTo(2, -28);
  ctx.quadraticCurveTo(9, -37, 17, -28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Animated pedaling knee
  const kx = -1 + Math.cos(pedal) * 5;
  const ky = -8 + Math.sin(pedal) * 5;
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-6, -16);
  ctx.lineTo(kx, ky);
  ctx.lineTo(-4, 1);
  ctx.stroke();
  ctx.restore();
}

export function drawCyclistRoadBg(
  ctx: CanvasRenderingContext2D,
  w: number,
  groundY: number,
  scroll: number,
  time: number
) {
  // Bright daylight clouds
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 270 - scroll * 0.08 + time * 12) % (w + 260)) - 130;
    const cy = 58 + (i % 3) * 28;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.arc(cx + 26, cy - 8, 28, 0, Math.PI * 2);
    ctx.arc(cx + 52, cy + 2, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rolling green hills alongside the mountain highway
  ctx.fillStyle = '#4D7C0F';
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  for (let x = 0; x <= w + 28; x += 26) {
    const y = groundY - 98 - Math.sin((x + scroll * 0.14) * 0.005) * 32 - Math.cos((x + scroll * 0.14) * 0.01) * 14;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, groundY);
  ctx.closePath();
  ctx.fill();

  // Midground secondary highway lane + silver guardrails + CICLOVÍA signs!
  const midRoadY = groundY - 40;
  ctx.fillStyle = '#475569';
  ctx.fillRect(-10, midRoadY, w + 20, 44);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(-10, midRoadY + 2, w + 20, 3);
  // Metallic guardrail posts & beam
  ctx.fillStyle = '#CBD5E1';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.fillRect(-10, midRoadY - 12, w + 20, 8);
  ctx.strokeRect(-10, midRoadY - 12, w + 20, 8);

  const postSpan = 90;
  for (let x = -((scroll * 0.45) % postSpan); x < w + postSpan; x += postSpan) {
    ctx.fillStyle = '#64748B';
    ctx.fillRect(x, midRoadY - 12, 6, 18);
  }

  // Green bike-lane highway signs passing by!
  const signSpan = 380;
  for (let x = -((scroll * 0.45) % signSpan); x < w + signSpan; x += signSpan) {
    const sx = x + 180;
    ctx.fillStyle = '#64748B';
    ctx.fillRect(sx - 3, midRoadY - 96, 6, 86);
    ctx.fillStyle = '#15803D';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.6;
    drawRoundedRect(ctx, sx - 44, midRoadY - 128, 88, 38, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 11px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CICLOVÍA', sx, midRoadY - 114);
    ctx.font = '700 10px Outfit, sans-serif';
    ctx.fillStyle = '#FDE047';
    ctx.fillText('KM ' + (12 + Math.abs(Math.floor((x + scroll * 0.45) / signSpan))), sx, midRoadY - 100);
  }

  // Animated peloton of background cyclists riding dynamically along the highway!!
  const riders: [number, string, string, number][] = [
    [0, '#EF4444', '#FFFFFF', 1.1],
    [120, '#06B6D4', '#FACC15', 1.2],
    [235, '#FACC15', '#1E293B', 1.0],
    [350, '#EC4899', '#FFFFFF', 1.25],
    [480, '#22C55E', '#0F172A', 1.15],
  ];
  const cycleW = w + 260;
  for (const [offset, jersey, helmet, spd] of riders) {
    const rx = ((offset + time * 115 * spd - scroll * 0.25) % cycleW + cycleW) % cycleW - 100;
    drawParallaxCyclist(ctx, rx, midRoadY + 18, jersey, helmet, time, spd);
  }
}

export function drawCyclistRoadGround(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
  scroll: number
) {
  // Asphalt highway surface
  const ag = ctx.createLinearGradient(0, groundY, 0, h + 20);
  ag.addColorStop(0, '#334155');
  ag.addColorStop(0.25, '#1E293B');
  ag.addColorStop(1, '#0F172A');
  ctx.fillStyle = ag;
  ctx.fillRect(-10, groundY, w + 20, h - groundY + 30);

  // Crisp white shoulder line & emerald bike-lane ribbon!
  ctx.fillStyle = '#16A34A';
  ctx.fillRect(-10, groundY, w + 20, 14);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(-10, groundY + 14, w + 20, 4);

  // Streaking dashed yellow highway centerline
  ctx.fillStyle = '#FACC15';
  const dashSpan = 104;
  for (let x = -((scroll) % dashSpan); x < w + dashSpan; x += dashSpan) {
    ctx.fillRect(x, groundY + 46, 56, 8);
  }
}

// =========================================================================
// 4. EL AJUSCO — MONTAÑA INCLINADA (Cheems #30 FINAL `memeland`)
// =========================================================================
function drawPineTree(ctx: CanvasRenderingContext2D, x: number, baseY: number, scale: number, col: string) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  // Trunk
  ctx.fillStyle = '#451A03';
  ctx.fillRect(-4, -18, 8, 22);
  // Layered oyamel fir pine boughs
  ctx.fillStyle = col;
  ctx.strokeStyle = '#052E16';
  ctx.lineWidth = 1.6;
  for (let t = 0; t < 3; t++) {
    const ty = -14 - t * 20;
    const tw = 24 - t * 5;
    ctx.beginPath();
    ctx.moveTo(0, ty - 28);
    ctx.lineTo(tw, ty);
    ctx.lineTo(-tw, ty);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function drawAjuscoBg(
  ctx: CanvasRenderingContext2D,
  w: number,
  groundY: number,
  scroll: number,
  time: number
) {
  // High-altitude crisp stars twinkling near the upper alpine sky!
  for (let i = 0; i < 18; i++) {
    const sx = (i * 97 + 23) % w;
    const sy = 16 + ((i * 53) % Math.max(40, Math.floor(groundY * 0.34)));
    ctx.fillStyle = `rgba(254, 249, 195, ${0.45 + Math.sin(time * 3 + i) * 0.35})`;
    ctx.beginPath();
    ctx.arc(sx, sy, i % 3 === 0 ? 2.4 : 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Towering jagged rocky twin peaks of El Ajusco (Pico del Águila & Cruz del Marqués)!
  const peakSpan = 760;
  for (let x = -((scroll * 0.1) % peakSpan); x < w + peakSpan; x += peakSpan) {
    // Back dramatic ridge
    const pGrad = ctx.createLinearGradient(0, groundY - 290, 0, groundY);
    pGrad.addColorStop(0, '#5B21B6');
    pGrad.addColorStop(0.5, '#3730A3');
    pGrad.addColorStop(1, '#1E293B');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.moveTo(x - 100, groundY + 40);
    ctx.lineTo(x + 150, groundY - 245);
    ctx.lineTo(x + 250, groundY - 175);
    ctx.lineTo(x + 370, groundY - 290); // Pico del Águila!
    ctx.lineTo(x + 510, groundY - 180);
    ctx.lineTo(x + 690, groundY + 40);
    ctx.closePath();
    ctx.fill();

    // Warm sunset ridge rim highlight on peak edges
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 150, groundY - 245);
    ctx.lineTo(x + 250, groundY - 175);
    ctx.lineTo(x + 370, groundY - 290);
    ctx.stroke();

    // Snow/frost mist cap on highest peak!
    ctx.fillStyle = 'rgba(241, 245, 249, 0.42)';
    ctx.beginPath();
    ctx.moveTo(x + 370, groundY - 290);
    ctx.lineTo(x + 332, groundY - 248);
    ctx.lineTo(x + 356, groundY - 252);
    ctx.lineTo(x + 382, groundY - 244);
    ctx.lineTo(x + 412, groundY - 252);
    ctx.closePath();
    ctx.fill();
  }

  // Drifting cool mountain mist layer!
  for (let i = 0; i < 4; i++) {
    const mx = ((i * 340 - scroll * 0.16 + time * 14) % (w + 340)) - 170;
    ctx.fillStyle = 'rgba(226, 232, 240, 0.16)';
    ctx.beginPath();
    ctx.ellipse(mx, groundY - 115 + (i % 2) * 28, 170, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rolling distant pine forest hills
  ctx.fillStyle = '#064E3B';
  ctx.beginPath();
  ctx.moveTo(0, groundY + 60);
  for (let x = 0; x <= w + 28; x += 26) {
    const y = groundY - 78 - Math.sin((x + scroll * 0.24) * 0.0045) * 34;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, groundY + 60);
  ctx.closePath();
  ctx.fill();

  // Midground oyamel pine trees anchored to the sloped hillside!
  const treeSpan = 88;
  for (let x = -((scroll * 0.55) % treeSpan); x < w + treeSpan; x += treeSpan) {
    const idx = Math.abs(Math.floor((x + scroll * 0.55) / treeSpan));
    const hillY = groundY - 36 - Math.sin((x + scroll * 0.24) * 0.0045) * 22;
    drawPineTree(ctx, x + 22, hillY + 24, 0.85 + (idx % 3) * 0.22, idx % 2 === 0 ? '#065F46' : '#047857');
  }

  // Wooden mountain trail marker signposts: "AJUSCO 3,937m"
  const signSpan = 460;
  for (let x = -((scroll) % signSpan); x < w + signSpan; x += signSpan) {
    const sy = groundY + getGroundOffset('memeland', scroll, x + 160);
    ctx.fillStyle = '#5C3A21';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fillRect(x + 157, sy - 66, 6, 68);
    ctx.strokeRect(x + 157, sy - 66, 6, 68);
    ctx.fillStyle = '#78350F';
    drawRoundedRect(ctx, x + 114, sy - 86, 92, 26, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.font = '800 10px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('AJUSCO 3,937m', x + 160, sy - 73);
  }
}

export function drawAjuscoGround(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
  scroll: number,
  _time: number
) {
  const step = 18;

  // Deep volcanic mountain earth strata following the exact slope curve!
  const eg = ctx.createLinearGradient(0, groundY - 40, 0, h + 40);
  eg.addColorStop(0, '#3F3F46');
  eg.addColorStop(0.35, '#292524');
  eg.addColorStop(1, '#18181B');
  ctx.fillStyle = eg;
  ctx.beginPath();
  ctx.moveTo(-20, h + 60);
  for (let x = -20; x <= w + 40; x += step) {
    ctx.lineTo(x, groundY + getGroundOffset('memeland', scroll, x));
  }
  ctx.lineTo(w + 40, h + 60);
  ctx.closePath();
  ctx.fill();

  // Lush alpine pine-forest grass shoulder hugging the slope!
  ctx.strokeStyle = '#15803D';
  ctx.lineWidth = 18;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let x = -20; x <= w + 40; x += step) {
    const gy = groundY + getGroundOffset('memeland', scroll, x) + 7;
    if (x === -20) ctx.moveTo(x, gy);
    else ctx.lineTo(x, gy);
  }
  ctx.stroke();

  // Winding dark asphalt mountain road surface ribbon
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 16;
  ctx.beginPath();
  for (let x = -20; x <= w + 40; x += step) {
    const gy = groundY + getGroundOffset('memeland', scroll, x) + 20;
    if (x === -20) ctx.moveTo(x, gy);
    else ctx.lineTo(x, gy);
  }
  ctx.stroke();

  // Crisp white-gold mountain centerline dashes curving along the hill!
  ctx.fillStyle = '#FACC15';
  const dashSpan = 72;
  for (let x = -((scroll) % dashSpan); x < w + dashSpan; x += dashSpan) {
    const gy = groundY + getGroundOffset('memeland', scroll, x + 18) + 20;
    const g2 = groundY + getGroundOffset('memeland', scroll, x + 46) + 20;
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 10, gy);
    ctx.lineTo(x + 42, g2);
    ctx.stroke();
  }

  // Sharp top rim contour matching exact player ground collision line
  ctx.strokeStyle = '#052E16';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  for (let x = -20; x <= w + 40; x += step) {
    const gy = groundY + getGroundOffset('memeland', scroll, x);
    if (x === -20) ctx.moveTo(x, gy);
    else ctx.lineTo(x, gy);
  }
  ctx.stroke();

  // Foreground wild alpine rocks & pine tufts anchored cleanly on the curved hillside
  const rockSpan = 120;
  for (let x = -((scroll) % rockSpan); x < w + rockSpan; x += rockSpan) {
    const idx = Math.abs(Math.floor((x + scroll) / rockSpan));
    const gy = groundY + getGroundOffset('memeland', scroll, x + 30);
    ctx.fillStyle = idx % 2 === 0 ? '#57534E' : '#44403C';
    ctx.strokeStyle = '#1C1917';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x + 30, gy + 54, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

// =========================================================================
// 5. LOS ARCOS DE LOS REMEDIOS — Acueducto Colonial & Torres Caracol (Capibara #18 `market`)
// =========================================================================
function drawCaracolTower(ctx: CanvasRenderingContext2D, cx: number, baseY: number) {
  ctx.save();
  // Square colonial stone plinth
  ctx.fillStyle = '#C99862';
  ctx.strokeStyle = '#451A03';
  ctx.lineWidth = 2.4;
  ctx.fillRect(cx - 24, baseY - 36, 48, 38);
  ctx.strokeRect(cx - 24, baseY - 36, 48, 38);
  // Dark arched window
  ctx.fillStyle = '#3E2723';
  ctx.beginPath();
  ctx.arc(cx, baseY - 18, 7, Math.PI, 0);
  ctx.lineTo(cx + 7, baseY - 6);
  ctx.lineTo(cx - 7, baseY - 6);
  ctx.closePath();
  ctx.fill();

  // Iconic conical helical spiral dome ("El Caracol"!)
  const coneGrad = ctx.createLinearGradient(cx - 22, baseY - 110, cx + 22, baseY - 36);
  coneGrad.addColorStop(0, '#F5DEB3');
  coneGrad.addColorStop(0.55, '#C88D55');
  coneGrad.addColorStop(1, '#8C5835');
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 22, baseY - 36);
  ctx.quadraticCurveTo(cx - 18, baseY - 76, cx, baseY - 112);
  ctx.quadraticCurveTo(cx + 18, baseY - 76, cx + 22, baseY - 36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Carved spiral helical ridges wrapping up the stone tower!
  ctx.strokeStyle = '#5C3A21';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 6; i++) {
    const ry = baseY - 46 - i * 11;
    const hw = 20 * (1 - i * 0.145);
    ctx.beginPath();
    ctx.moveTo(cx - hw, ry + 3);
    ctx.quadraticCurveTo(cx, ry - 4, cx + hw, ry - 5);
    ctx.stroke();
  }

  // Little stone finial & cross on peak
  ctx.fillStyle = '#F5DEB3';
  ctx.beginPath();
  ctx.arc(cx, baseY - 114, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#451A03';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, baseY - 118);
  ctx.lineTo(cx, baseY - 129);
  ctx.moveTo(cx - 4.5, baseY - 124);
  ctx.lineTo(cx + 4.5, baseY - 124);
  ctx.stroke();
  ctx.restore();
}

export function drawArcosRemediosBg(
  ctx: CanvasRenderingContext2D,
  w: number,
  groundY: number,
  scroll: number,
  time: number
) {
  // Warm golden afternoon sun
  const sunX = w * 0.22;
  const sunY = groundY * 0.24;
  const sGrad = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 130);
  sGrad.addColorStop(0, 'rgba(255, 251, 235, 0.92)');
  sGrad.addColorStop(0.4, 'rgba(253, 224, 71, 0.4)');
  sGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = sGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 130, 0, Math.PI * 2);
  ctx.fill();

  // Drifting sunlit clouds
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 280 - scroll * 0.06 + time * 9) % (w + 260)) - 130;
    const cy = 54 + (i % 3) * 30;
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 56, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 32, cy - 9, 38, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant green rolling hills of Naucalpan / Sierra
  ctx.fillStyle = '#3F6212';
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  for (let x = 0; x <= w + 30; x += 26) {
    const y = groundY - 96 - Math.sin((x + scroll * 0.1) * 0.0046) * 28 - Math.cos((x + scroll * 0.1) * 0.009) * 14;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, groundY);
  ctx.closePath();
  ctx.fill();

  // Lush park treeline behind the grand colonial arches!
  const bTreeSpan = 96;
  for (let x = -((scroll * 0.18) % bTreeSpan); x < w + bTreeSpan; x += bTreeSpan) {
    const idx = Math.abs(Math.floor((x + scroll * 0.18) / bTreeSpan));
    ctx.fillStyle = idx % 2 === 0 ? '#15803D' : '#166534';
    ctx.beginPath();
    ctx.arc(x + 28, groundY - 46 - (idx % 3) * 10, 38, 0, Math.PI * 2);
    ctx.fill();
  }

  // MONUMENTAL COLONIAL AQUEDUCT: "LOS ARCOS DE LOS REMEDIOS"!
  const archSpan = 112;
  const deckY = groundY - 178;
  const archRadius = 38;
  const archCenterY = groundY - 98;
  const aqScroll = scroll * 0.28;
  const startIdx = Math.floor(aqScroll / archSpan) - 1;
  const count = Math.ceil(w / archSpan) + 3;

  for (let i = startIdx; i < startIdx + count; i++) {
    const x = i * archSpan - aqScroll;

    // Draw the stone spandrel wall WITH a true cutout semicircular arch hole!
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, deckY, archSpan + 1, groundY - deckY);
    // Cut out the tall colonial arch opening (counter-clockwise for evenodd!)
    const cx = x + archSpan / 2;
    ctx.moveTo(cx - archRadius, groundY);
    ctx.lineTo(cx - archRadius, archCenterY);
    ctx.arc(cx, archCenterY, archRadius, Math.PI, 0, false);
    ctx.lineTo(cx + archRadius, groundY);
    ctx.closePath();
    const stoneG = ctx.createLinearGradient(x, deckY, x + archSpan, groundY);
    stoneG.addColorStop(0, '#E6BE8A');
    stoneG.addColorStop(0.55, '#C88D55');
    stoneG.addColorStop(1, '#9A6337');
    ctx.fillStyle = stoneG;
    ctx.fill('evenodd');

    // Dark outline around pier edges and inner arch keystone rim
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - archRadius, groundY);
    ctx.lineTo(cx - archRadius, archCenterY);
    ctx.arc(cx, archCenterY, archRadius, Math.PI, 0, false);
    ctx.lineTo(cx + archRadius, groundY);
    ctx.stroke();

    // Inner stone voussoir arch bevel accent
    ctx.strokeStyle = '#FDE68A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, archCenterY, archRadius + 4, Math.PI, 0, false);
    ctx.stroke();

    // Subtle masonry lines on stone piers
    ctx.strokeStyle = 'rgba(69, 26, 3, 0.25)';
    ctx.lineWidth = 1.6;
    for (let my = deckY + 26; my < groundY; my += 22) {
      ctx.beginPath();
      ctx.moveTo(x + 2, my);
      ctx.lineTo(x + 17, my);
      ctx.moveTo(x + archSpan - 17, my);
      ctx.lineTo(x + archSpan - 2, my);
      ctx.stroke();
    }

    // Pier base molding pedestals
    ctx.fillStyle = '#A67240';
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 2;
    ctx.fillRect(x - 2, groundY - 22, 22, 24);
    ctx.strokeRect(x - 2, groundY - 22, 22, 24);
    ctx.fillRect(x + archSpan - 20, groundY - 22, 22, 24);
    ctx.strokeRect(x + archSpan - 20, groundY - 22, 22, 24);

    // Every 4th pier carries one of the iconic spiral CARACOL towers!
    if (Math.abs(i) % 4 === 1) {
      drawCaracolTower(ctx, x, deckY);
    }
    ctx.restore();
  }

  // Top aqueduct water channel cornice running cleanly across all arches!
  ctx.fillStyle = '#A67240';
  ctx.strokeStyle = '#451A03';
  ctx.lineWidth = 2.6;
  ctx.fillRect(-10, deckY - 12, w + 20, 16);
  ctx.strokeRect(-10, deckY - 12, w + 20, 16);
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(-10, deckY - 10, w + 20, 4);

  // Foreground park lanterns & historic heritage signpost
  const lSpan = 340;
  for (let x = -((scroll * 0.56) % lSpan); x < w + lSpan; x += lSpan) {
    const idx = Math.abs(Math.floor((x + scroll * 0.56) / lSpan));
    // Wrought-iron colonial lamppost
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(x + 60, groundY - 82, 5, 84);
    ctx.fillStyle = '#FEF08A';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 62.5, groundY - 86, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Warm heritage plaque sign every other span
    if (idx % 2 === 0) {
      ctx.fillStyle = '#5C3A21';
      ctx.fillRect(x + 218, groundY - 62, 6, 64);
      ctx.fillStyle = '#78350F';
      ctx.strokeStyle = '#FDE68A';
      ctx.lineWidth = 2.2;
      drawRoundedRect(ctx, x + 152, groundY - 86, 138, 28, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF3C7';
      ctx.font = '800 9.5px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ARCOS DE LOS REMEDIOS', x + 221, groundY - 72);
    }
  }
}

export function drawArcosRemediosGround(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
  scroll: number,
  level: LevelConfig
) {
  // Historic stone adoquín park walkway
  ctx.fillStyle = level.groundMain;
  ctx.fillRect(-10, groundY, w + 20, h - groundY + 30);
  // Warm golden stone curb top + thin park grass edge
  ctx.fillStyle = '#15803D';
  ctx.fillRect(-10, groundY, w + 20, 6);
  ctx.fillStyle = level.groundTop;
  ctx.fillRect(-10, groundY + 6, w + 20, 14);

  ctx.strokeStyle = '#3E2C1E';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, groundY);
  ctx.lineTo(w + 10, groundY);
  ctx.stroke();

  // Scrolling staggered cobblestone blocks
  const span = 54;
  ctx.strokeStyle = 'rgba(62, 44, 30, 0.42)';
  ctx.lineWidth = 2;
  for (let x = -((scroll) % span); x < w + span; x += span) {
    ctx.strokeRect(x, groundY + 22, span - 4, 22);
    ctx.strokeRect(x + 26, groundY + 46, span - 4, 26);
    // Occasional green grass tuft peeking along edge
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.moveTo(x + 12, groundY + 7);
    ctx.lineTo(x + 17, groundY - 2);
    ctx.lineTo(x + 22, groundY + 7);
    ctx.fill();
  }
}
