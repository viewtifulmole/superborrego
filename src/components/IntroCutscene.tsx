import React, { useEffect, useRef, useState } from 'react';
import { FastForward } from 'lucide-react';
import { sound } from '../game/audio';

const INK = '#3B2414';
const VIRTUAL_W = 960;
const VIRTUAL_H = 540;
const GROUND_Y = 448;
const DURATION = 14.0;

interface IntroCutsceneProps {
  onComplete: () => void;
  isCompactLandscape: boolean;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  shape: 'star' | 'circle' | 'heart' | 'ring';
}

interface CaptionBeat {
  start: number;
  end: number;
  text: string;
  accent: string;
}

const CAPTIONS: CaptionBeat[] = [
  {
    start: 0.0,
    end: 2.8,
    text: 'Un día feliz en la pradera, Borrego y su mamá vivían en paz...',
    accent: '#FEF08A',
  },
  {
    start: 2.8,
    end: 5.9,
    text: '¡Hasta que el Lobo Malvado robó a su mamá para la barbacoa!',
    accent: '#FCA5A5',
  },
  {
    start: 5.9,
    end: 8.2,
    text: 'Y lanzó un rayo de poder para detener al pequeño borrego...',
    accent: '#F9A8D4',
  },
  {
    start: 8.2,
    end: 11.4,
    text: '¡Borrego brincó e hizo PARRY para regresar todo el poder!',
    accent: '#67E8F9',
  },
  {
    start: 11.4,
    end: 14.0,
    text: '¡Ahora deberá superar 30 niveles, crecer y rescatar a su mamá!',
    accent: '#FDE047',
  },
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutQuad(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

function lerpHex(hexA: string, hexB: string, t: number): string {
  const c = clamp01(t);
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * c);
  const g = Math.round(ag + (bg - ag) * c);
  const bl = Math.round(ab + (bb - ab) * c);
  return `rgb(${r},${g},${bl})`;
}

export const IntroCutscene: React.FC<IntroCutsceneProps> = ({ onComplete, isCompactLandscape }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  const completedRef = useRef(false);
  const [captionIndex, setCaptionIndex] = useState(0);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const finish = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    try {
      sound.unlock();
    } catch {
      // Ignore audio unlock errors
    }
    onCompleteRef.current();
  };

  // Allow skipping with Space / Enter / Escape (attached once)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    let lastCaptionIdx = -1;
    let hitstop = 0;
    const fired = new Set<string>();
    const sparks: Spark[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = window.innerWidth;
      const cssH = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(cssW * dpr));
      canvas.height = Math.max(1, Math.floor(cssH * dpr));
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
    };
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);

    const spawnBurst = (
      x: number,
      y: number,
      color: string,
      count: number,
      shape: Spark['shape'] = 'star',
      speed = 260
    ) => {
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + Math.random() * 0.35;
        const sp = speed * (0.45 + Math.random() * 0.75);
        sparks.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 40,
          size: shape === 'heart' ? 10 : 7 + Math.random() * 8,
          color,
          life: 0.6 + Math.random() * 0.35,
          maxLife: 0.95,
          shape,
        });
      }
    };

    const drawHeart = (x: number, y: number, s: number, fill: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.fillStyle = fill;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.bezierCurveTo(-10, -2, -10, -10, 0, -4);
      ctx.bezierCurveTo(10, -10, 10, -2, 0, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    const drawStarShape = (x: number, y: number, r: number, fill: string, stroke = INK) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r : r * 0.44;
        const ang = (i * Math.PI) / 5 - Math.PI / 2;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    const drawCloud = (x: number, y: number, s: number, fill: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.arc(-25, 8, 18, 0, Math.PI * 2);
      ctx.arc(28, 7, 20, 0, Math.PI * 2);
      ctx.arc(46, 13, 14, 0, Math.PI * 2);
      ctx.arc(-42, 14, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawSheep = (
      x: number,
      y: number,
      opts: {
        scale: number;
        mood: 'happy' | 'shock' | 'determined' | 'scared';
        isMom?: boolean;
        legPhase: number;
        tilt?: number;
        squashX?: number;
        squashY?: number;
        glowColor?: string;
      }
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(opts.tilt ?? 0);
      ctx.scale(opts.scale * (opts.squashX ?? 1), opts.scale * (opts.squashY ?? 1));

      if (opts.glowColor) {
        ctx.save();
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = opts.glowColor;
        ctx.beginPath();
        ctx.arc(0, 0, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Legs
      const legSwing = Math.sin(opts.legPhase) * 6;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.fillStyle = '#E8C6A2';
      for (const [lx, s] of [
        [-18, legSwing],
        [-6, -legSwing],
        [10, legSwing],
        [20, -legSwing],
      ]) {
        ctx.save();
        ctx.translate(lx, 18);
        ctx.rotate((s * Math.PI) / 180);
        ctx.fillRect(-5, 0, 10, 18);
        ctx.strokeRect(-5, 0, 10, 18);
        ctx.fillStyle = '#4A3121';
        ctx.fillRect(-5, 13, 10, 6);
        ctx.restore();
        ctx.fillStyle = '#E8C6A2';
      }

      // Fluffy wool tail
      ctx.fillStyle = opts.isMom ? '#FFF8EE' : '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-34, -2, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Fluffy wool body
      const puffs = [
        [-18, -8, 22],
        [2, -16, 24],
        [18, -6, 21],
        [-12, 10, 20],
        [10, 10, 20],
      ];
      ctx.fillStyle = opts.isMom ? '#FFF8EE' : '#FFFFFF';
      for (const [px, py, pr] of puffs) {
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-18, -8, 22, Math.PI * 0.72, Math.PI * 1.6);
      ctx.arc(2, -16, 24, Math.PI * 1.05, Math.PI * 1.9);
      ctx.arc(18, -6, 21, Math.PI * 1.35, Math.PI * 0.25);
      ctx.arc(10, 10, 20, Math.PI * 0.05, Math.PI * 0.85);
      ctx.arc(-12, 10, 20, Math.PI * 0.25, Math.PI * 1.15);
      ctx.stroke();

      // Soft bottom shading
      ctx.fillStyle = 'rgba(180,145,110,0.18)';
      ctx.beginPath();
      ctx.ellipse(0, 14, 24, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Head
      ctx.save();
      ctx.translate(28, -10);

      // Ears
      ctx.fillStyle = '#F5CBA7';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(-18, -4, 11, 6, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(16, -2, 11, 6, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Face oval
      ctx.fillStyle = '#FDE2CC';
      ctx.beginPath();
      ctx.ellipse(0, 2, 19, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Fluffy wool bangs
      ctx.fillStyle = opts.isMom ? '#FFF8EE' : '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-8, -13, 9, 0, Math.PI * 2);
      ctx.arc(3, -15, 10, 0, Math.PI * 2);
      ctx.arc(12, -11, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Mom's signature coral-pink bow / flower
      if (opts.isMom) {
        ctx.save();
        ctx.translate(-12, -16);
        ctx.rotate(-0.35);
        ctx.fillStyle = '#FB7185';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(-8, 0, 8, 5.5, -0.25, 0, Math.PI * 2);
        ctx.ellipse(8, 0, 8, 5.5, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FDE047';
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else {
        // Baby sheep cute curved mini horns
        ctx.strokeStyle = INK;
        ctx.fillStyle = '#D99B52';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(-11, -18, 6.5, Math.PI * 0.6, Math.PI * 1.9);
        ctx.fill();
        ctx.stroke();
      }

      // Rosy cheeks
      ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
      ctx.beginPath();
      ctx.ellipse(-8, 6, 4.5, 3, 0, 0, Math.PI * 2);
      ctx.ellipse(12, 6, 4.5, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      ctx.fillStyle = INK;
      if (opts.mood === 'shock' || opts.mood === 'scared') {
        for (const ex of [-4, 10]) {
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ex, 0, 5.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(ex + 1, 0, 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        for (const ex of [-4, 10]) {
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.ellipse(ex, 0, 3.6, 4.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(ex - 1, -1.6, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Eyebrows for determined heroic mood!
      if (opts.mood === 'determined') {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-10, -8);
        ctx.lineTo(0, -4);
        ctx.moveTo(15, -8);
        ctx.lineTo(5, -4);
        ctx.stroke();
      }

      // Mouth
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      if (opts.mood === 'happy') {
        ctx.beginPath();
        ctx.arc(3, 7, 4.5, 0.1, Math.PI - 0.1);
        ctx.stroke();
      } else if (opts.mood === 'shock' || opts.mood === 'scared') {
        ctx.fillStyle = '#7F1D1D';
        ctx.beginPath();
        ctx.ellipse(3, 9, 4.2, 5.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(-2, 9);
        ctx.lineTo(9, 8);
        ctx.stroke();
      }

      ctx.restore();
      ctx.restore();
    };

    const drawVillainWolf = (
      x: number,
      y: number,
      t: number,
      opts: { hit?: boolean; laughing?: boolean; carryingMom?: boolean }
    ) => {
      ctx.save();
      ctx.translate(x, y);
      if (opts.hit) {
        ctx.rotate(Math.sin(t * 36) * 0.45);
      }

      // Dramatic billowing crimson cape behind wolf
      ctx.fillStyle = '#B91C1C';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(18, -28);
      ctx.quadraticCurveTo(75 + Math.sin(t * 14) * 10, -18, 92 + Math.cos(t * 12) * 14, 24);
      ctx.quadraticCurveTo(56, 36 + Math.sin(t * 16) * 8, 22, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Hovering shadow cloud beneath wolf
      ctx.fillStyle = 'rgba(30, 15, 45, 0.55)';
      ctx.beginPath();
      ctx.ellipse(6, 56, 54, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Dark wolf torso
      ctx.fillStyle = opts.hit ? '#FFFFFF' : '#2D2B38';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(6, 8, 44, 34, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Fluffy jagged grey chest mane
      ctx.fillStyle = opts.hit ? '#FEF08A' : '#4B475C';
      ctx.beginPath();
      ctx.moveTo(-26, -4);
      ctx.lineTo(-10, -14);
      ctx.lineTo(-14, 6);
      ctx.lineTo(-2, -6);
      ctx.lineTo(-6, 16);
      ctx.lineTo(-22, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Wolf head (facing left toward Borrego)
      ctx.save();
      ctx.translate(-30, -24);

      // Sharp wolf ears
      ctx.fillStyle = opts.hit ? '#FFFFFF' : '#2D2B38';
      ctx.beginPath();
      ctx.moveTo(-8, -16);
      ctx.lineTo(-16, -44);
      ctx.lineTo(6, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(10, -18);
      ctx.lineTo(20, -48);
      ctx.lineTo(28, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner pink-red ear
      ctx.fillStyle = '#991B1B';
      ctx.beginPath();
      ctx.moveTo(-8, -20);
      ctx.lineTo(-12, -36);
      ctx.lineTo(1, -24);
      ctx.closePath();
      ctx.fill();

      // Snout & head shape
      ctx.fillStyle = opts.hit ? '#FFFFFF' : '#2D2B38';
      ctx.beginPath();
      ctx.ellipse(6, 0, 28, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(-20, 6, 18, 12, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Evil nose
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(-34, 2, 6, 0, Math.PI * 2);
      ctx.fill();

      // Tooth grin
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      const mouthOpen = opts.laughing ? 7 + Math.sin(t * 22) * 3 : 4;
      ctx.beginPath();
      ctx.moveTo(-30, 12);
      ctx.lineTo(-8, 11);
      ctx.lineTo(-10, 12 + mouthOpen);
      ctx.lineTo(-28, 12 + mouthOpen);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing red eyes (or dizzy X eyes when hit!)
      if (opts.hit) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.5;
        for (const ex of [-4, 12]) {
          ctx.beginPath();
          ctx.moveTo(ex - 5, -9);
          ctx.lineTo(ex + 5, 1);
          ctx.moveTo(ex + 5, -9);
          ctx.lineTo(ex - 5, 1);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = '#EF4444';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-11, -9);
        ctx.lineTo(4, -3);
        ctx.lineTo(-8, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(10, -10);
        ctx.lineTo(24, -4);
        ctx.lineTo(12, 1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Glowing iris dots
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(-4, -3, 2, 0, Math.PI * 2);
        ctx.arc(15, -4, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Captured Mom Sheep held in a rope sack behind the wolf!
      if (opts.carryingMom) {
        ctx.save();
        ctx.translate(48, 24);
        ctx.rotate(Math.sin(t * 7) * 0.08);
        // Rope
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-26, -34);
        ctx.lineTo(0, -18);
        ctx.stroke();
        // Sack bag
        ctx.fillStyle = '#D6B17C';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, 14, 34, 28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Mom peeking out of the top calling for help!
        drawSheep(-14, -18, {
          scale: 0.72,
          mood: 'scared',
          isMom: true,
          legPhase: t * 14,
          tilt: -0.18,
        });
        // Little SOS speech bubble (cross-browser rounded rect)
        const bx = -22;
        const by = -66;
        const bw = 62;
        const bh = 24;
        const br = 9;
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(bx + br, by);
        ctx.arcTo(bx + bw, by, bx + bw, by + bh, br);
        ctx.arcTo(bx + bw, by + bh, bx, by + bh, br);
        ctx.arcTo(bx, by + bh, bx, by, br);
        ctx.arcTo(bx, by, bx + bw, by, br);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#DC2626';
        ctx.font = 'bold 13px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('¡AYUDA!', 9, -54);
        ctx.restore();
      }

      ctx.restore();
    };

    const drawPowerOrb = (x: number, y: number, r: number, reflected: boolean, t: number) => {
      ctx.save();
      ctx.translate(x, y);

      // Outer pulsing energy halo
      const halo = r * (1.85 + Math.sin(t * 20) * 0.16);
      const grad = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, halo);
      if (reflected) {
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
        grad.addColorStop(0.4, 'rgba(34, 211, 238, 0.9)');
        grad.addColorStop(0.75, 'rgba(250, 204, 21, 0.55)');
        grad.addColorStop(1, 'rgba(34, 211, 238, 0)');
      } else {
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        grad.addColorStop(0.4, 'rgba(244, 114, 182, 0.92)');
        grad.addColorStop(0.75, 'rgba(217, 70, 239, 0.5)');
        grad.addColorStop(1, 'rgba(244, 114, 182, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, halo, 0, Math.PI * 2);
      ctx.fill();

      // Core orb
      ctx.fillStyle = reflected ? '#22D3EE' : '#EC4899';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Spinning energy ring
      ctx.save();
      ctx.rotate(t * (reflected ? 18 : 10));
      ctx.strokeStyle = reflected ? '#FEF08A' : '#FDF2F8';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.25, r * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Crisp inner star symbol
      drawStarShape(0, 0, r * 0.55, '#FFFFFF', reflected ? '#0891B2' : '#BE185D');
      ctx.restore();
    };

    const render = (now: number) => {
      if (completedRef.current) return;
      const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      let dt = rawDt;
      if (hitstop > 0) {
        hitstop -= rawDt;
        dt = 0;
      } else {
        elapsed += rawDt;
      }

      if (elapsed >= DURATION) {
        finish();
        return;
      }

      // Sync React caption only on beat changes; update progress bar directly via DOM ref (no 60fps re-renders)
      const idx = CAPTIONS.findIndex((c) => elapsed >= c.start && elapsed < c.end);
      const safeIdx = idx === -1 ? CAPTIONS.length - 1 : idx;
      if (safeIdx !== lastCaptionIdx) {
        lastCaptionIdx = safeIdx;
        setCaptionIndex(safeIdx);
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${Math.min(100, (elapsed / DURATION) * 100)}%`;
      }

      // Trigger story beat SFX & particle bursts once each (safe against blocked AudioContext)
      const once = (key: string, fn: () => void) => {
        if (!fired.has(key)) {
          fired.add(key);
          try {
            fn();
          } catch {
            // Ignore audio errors
          }
        }
      };

      if (elapsed >= 2.8) once('wolf_in', () => sound.playBossAlert());
      if (elapsed >= 3.85) {
        once('snatch', () => {
          sound.playHurt();
          spawnBurst(360, GROUND_Y - 56, '#FCA5A5', 14, 'circle', 220);
        });
      }
      if (elapsed >= 6.0) once('orb_shoot', () => sound.playSpit(true));
      if (elapsed >= 8.2) once('jump', () => sound.playJump(1));
      if (elapsed >= 8.85) {
        once('parry_hit', () => {
          sound.playParry();
          hitstop = 0.24;
          spawnBurst(365, 290, '#F472B6', 20, 'star', 340);
          spawnBurst(365, 290, '#22D3EE', 16, 'star', 270);
          sparks.push({
            x: 365,
            y: 290,
            vx: 0,
            vy: 0,
            size: 32,
            color: '#FEF08A',
            life: 0.45,
            maxLife: 0.45,
            shape: 'ring',
          });
        });
      }
      if (elapsed >= 9.65) {
        once('wolf_boom', () => {
          sound.playSmash(true);
          sound.playBossHit();
          spawnBurst(745, 235, '#FDE047', 24, 'star', 360);
          spawnBurst(745, 235, '#22D3EE', 18, 'circle', 310);
          spawnBurst(745, 235, '#FB7185', 12, 'circle', 260);
        });
      }
      if (elapsed >= 11.4) {
        once('heroic', () => {
          sound.playEvolution();
          spawnBurst(255, GROUND_Y - 42, '#4ADE80', 14, 'star', 210);
        });
      }

      // Update sparks
      for (const sp of sparks) {
        if (sp.shape === 'ring') {
          sp.size += rawDt * 420;
        } else {
          sp.x += sp.vx * rawDt;
          sp.y += sp.vy * rawDt;
          sp.vy += sp.shape === 'heart' ? -40 * rawDt : 380 * rawDt;
        }
        sp.life -= rawDt;
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        if (sparks[i].life <= 0) sparks.splice(i, 1);
      }

      // Compute sky drama mood based on timeline
      const darkIn = clamp01((elapsed - 2.6) / 1.1);
      const heroGlow = clamp01((elapsed - 10.6) / 1.4);
      const skyTop =
        heroGlow > 0
          ? lerpHex('#3B1D5E', '#2563EB', heroGlow)
          : lerpHex('#4BA3E3', '#3B1D5E', darkIn);
      const skyMid =
        heroGlow > 0
          ? lerpHex('#7E22CE', '#60A5FA', heroGlow)
          : lerpHex('#8BD3FF', '#7E22CE', darkIn);
      const skyBottom =
        heroGlow > 0
          ? lerpHex('#F97316', '#FDE68A', heroGlow)
          : lerpHex('#DFF5FF', '#F97316', darkIn);

      // Fit VIRTUAL_W x VIRTUAL_H seamlessly on both landscape & portrait!
      const cw = canvas.width;
      const ch = canvas.height;
      if (cw <= 0 || ch <= 0) {
        rafId = requestAnimationFrame(render);
        return;
      }
      const scale = Math.min(cw / VIRTUAL_W, ch / VIRTUAL_H);
      const drawScale = cw / ch >= VIRTUAL_W / VIRTUAL_H ? ch / VIRTUAL_H : scale;
      if (drawScale <= 0 || !Number.isFinite(drawScale)) {
        rafId = requestAnimationFrame(render);
        return;
      }
      const viewW = cw / drawScale;
      const viewH = ch / drawScale;
      const offsetX = (viewW - VIRTUAL_W) * 0.5;
      const offsetY = (viewH - VIRTUAL_H) * 0.34;

      // Subtle camera shake during kidnapping, parry, and wolf blast
      let shake = 0;
      if (elapsed >= 3.85 && elapsed < 4.25) shake = 7 * (1 - (elapsed - 3.85) / 0.4);
      if (elapsed >= 8.85 && elapsed < 9.35) shake = 12 * (1 - (elapsed - 8.85) / 0.5);
      if (elapsed >= 9.65 && elapsed < 10.15) shake = 14 * (1 - (elapsed - 9.65) / 0.5);
      const sx = shake > 0 ? (Math.random() - 0.5) * shake * 2 : 0;
      const sy = shake > 0 ? (Math.random() - 0.5) * shake * 2 : 0;

      ctx.save();
      ctx.setTransform(drawScale, 0, 0, drawScale, 0, 0);

      // Full-bleed sky & ground backgrounds (no black bars on portrait phones!)
      const bgGrad = ctx.createLinearGradient(0, offsetY, 0, offsetY + GROUND_Y);
      bgGrad.addColorStop(0, skyTop);
      bgGrad.addColorStop(0.55, skyMid);
      bgGrad.addColorStop(1, skyBottom);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, viewW, viewH);

      // Ground fill below scene
      ctx.fillStyle = lerpHex('#6B4423', '#3E2723', darkIn * (1 - heroGlow * 0.6));
      ctx.fillRect(0, offsetY + GROUND_Y, viewW, viewH - (offsetY + GROUND_Y) + 10);

      ctx.translate(offsetX + sx, offsetY + sy);

      // Sun / dramatic moon
      const sunY = lerp(110, 165, darkIn * (1 - heroGlow));
      const sunX = 770;
      const sunGrad = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 115);
      sunGrad.addColorStop(0, darkIn > 0.5 && heroGlow < 0.5 ? '#FEF08A' : '#FFFDE7');
      sunGrad.addColorStop(0.45, 'rgba(253, 224, 71, 0.35)');
      sunGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 115, 0, Math.PI * 2);
      ctx.fill();

      // Clouds
      const cloudColor = lerpHex('#FFFFFF', '#DDD6FE', darkIn * (1 - heroGlow * 0.8));
      drawCloud(180 + Math.sin(elapsed * 0.35) * 18, 96, 1.05, cloudColor);
      drawCloud(500 - Math.sin(elapsed * 0.25) * 20, 74, 0.9, cloudColor);
      drawCloud(835 + Math.cos(elapsed * 0.3) * 14, 130, 0.85, cloudColor);

      // Rolling hills
      ctx.fillStyle = lerpHex('#84CC16', '#3F6212', darkIn * (1 - heroGlow * 0.65));
      ctx.beginPath();
      ctx.moveTo(-200, GROUND_Y);
      ctx.quadraticCurveTo(180, 310, 480, 378);
      ctx.quadraticCurveTo(790, 295, 1180, GROUND_Y);
      ctx.lineTo(1180, GROUND_Y + 40);
      ctx.lineTo(-200, GROUND_Y + 40);
      ctx.closePath();
      ctx.fill();

      // Distant windmill silhouette
      ctx.save();
      ctx.translate(650, 344);
      ctx.fillStyle = lerpHex('#A16207', '#451A03', darkIn * (1 - heroGlow * 0.5));
      ctx.beginPath();
      ctx.moveTo(-16, 42);
      ctx.lineTo(-9, -12);
      ctx.lineTo(9, -12);
      ctx.lineTo(16, 42);
      ctx.closePath();
      ctx.fill();
      ctx.save();
      ctx.translate(0, -10);
      ctx.rotate(elapsed * 0.9);
      ctx.fillStyle = '#FEF3C7';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.fillRect(-3, 2, 6, 30);
        ctx.strokeRect(-3, 2, 6, 30);
      }
      ctx.restore();
      ctx.restore();

      // Ground top grass band
      const grassColor = lerpHex('#65A30D', '#365314', darkIn * (1 - heroGlow * 0.6));
      ctx.fillStyle = grassColor;
      ctx.fillRect(-200, GROUND_Y - 12, VIRTUAL_W + 400, 30);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-200, GROUND_Y - 12);
      ctx.lineTo(VIRTUAL_W + 200, GROUND_Y - 12);
      ctx.stroke();

      // Cute flowers on grass
      for (const [fx, fc] of [
        [110, '#F472B6'],
        [430, '#FDE047'],
        [560, '#FB7185'],
        [720, '#FFFFFF'],
        [860, '#FBBF24'],
      ] as const) {
        ctx.fillStyle = fc;
        ctx.beginPath();
        ctx.arc(fx, GROUND_Y + 2, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(fx, GROUND_Y + 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // === CHARACTER ACTING BY TIMELINE ===
      // 1. Happy meadow (0 - 2.8s)
      if (elapsed < 2.8) {
        const hopBaby = Math.abs(Math.sin(elapsed * 5.2)) * 22;
        const hopMom = Math.abs(Math.sin(elapsed * 3.0)) * 8;
        drawSheep(360, GROUND_Y - 46 - hopMom, {
          scale: 1.08,
          mood: 'happy',
          isMom: true,
          legPhase: elapsed * 7,
        });
        drawSheep(240, GROUND_Y - 34 - hopBaby, {
          scale: 0.85,
          mood: 'happy',
          legPhase: elapsed * 10,
        });
        // Floating love hearts between Borrego and Mom
        for (let i = 0; i < 3; i++) {
          const ht = (elapsed * 0.7 + i * 0.35) % 1;
          ctx.globalAlpha = Math.sin(ht * Math.PI);
          drawHeart(300 + Math.sin(elapsed * 3 + i) * 16, GROUND_Y - 82 - ht * 68, 0.78, '#FB7185');
        }
        ctx.globalAlpha = 1;
      }

      // 2. Wolf swoops in and kidnaps Mom! (2.8 - 5.9s)
      else if (elapsed < 5.9) {
        const momCaptured = elapsed >= 3.85;
        if (!momCaptured) {
          const tIn = easeOutCubic((elapsed - 2.8) / 1.05);
          const wx = lerp(1100, 410, tIn);
          const wy = lerp(130, 290, tIn);
          drawSheep(360, GROUND_Y - 46, {
            scale: 1.08,
            mood: 'shock',
            isMom: true,
            legPhase: elapsed * 12,
          });
          drawVillainWolf(wx, wy, elapsed, { laughing: true });
        } else {
          const tOut = easeInOutQuad((elapsed - 3.85) / 1.85);
          const wx = lerp(410, 745, tOut);
          const wy = lerp(290, 230, tOut) + Math.sin(elapsed * 5) * 10;
          drawVillainWolf(wx, wy, elapsed, { laughing: true, carryingMom: true });
        }

        // Shocked baby Borrego
        const recoil = elapsed >= 3.85 ? -18 * clamp01((elapsed - 3.85) / 0.3) : 0;
        drawSheep(240 + recoil, GROUND_Y - 34, {
          scale: 0.85,
          mood: 'shock',
          legPhase: 0,
          squashX: elapsed >= 3.85 && elapsed < 4.1 ? 0.88 : 1,
          squashY: elapsed >= 3.85 && elapsed < 4.1 ? 1.14 : 1,
        });

        // Dramatic comic exclamation mark
        if (elapsed >= 3.2) {
          ctx.save();
          ctx.translate(250 + recoil, GROUND_Y - 96);
          const pop = 1 + Math.sin((elapsed - 3.2) * 14) * 0.08;
          ctx.scale(pop, pop);
          ctx.fillStyle = '#EF4444';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 4;
          ctx.font = 'bold 44px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.strokeText('!', 0, 0);
          ctx.fillText('!', 0, 0);
          ctx.restore();
        }
      }

      // 3. Wolf fires glowing hot-pink parry orb! (5.9 - 8.2s)
      else if (elapsed < 8.2) {
        const wy = 230 + Math.sin(elapsed * 4.5) * 10;
        drawVillainWolf(745, wy, elapsed, { laughing: true, carryingMom: true });

        const orbT = (elapsed - 6.0) / 2.2;
        const orbX = lerp(690, 420, easeInOutQuad(orbT));
        const orbY = lerp(240, 315, easeInOutQuad(orbT));
        // Pink energy trail
        ctx.strokeStyle = 'rgba(244, 114, 182, 0.5)';
        ctx.lineWidth = 18;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(orbX + 75, orbY - 12);
        ctx.lineTo(orbX, orbY);
        ctx.stroke();
        drawPowerOrb(orbX, orbY, 24, false, elapsed);

        // Determined crouch getting ready to jump!
        const crouch = clamp01((elapsed - 7.55) / 0.6);
        drawSheep(222, GROUND_Y - 34 + crouch * 8, {
          scale: 0.85,
          mood: 'determined',
          legPhase: 0,
          squashX: 1 + crouch * 0.16,
          squashY: 1 - crouch * 0.18,
          glowColor: crouch > 0.2 ? '#FDE047' : undefined,
        });
      }

      // 4. HEROIC JUMP, PARRY, AND REFLECTED POWER BLAST! (8.2 - 11.4s)
      else if (elapsed < 11.4) {
        const wolfHit = elapsed >= 9.65;
        const wolfX = wolfHit ? lerp(745, 1120, easeInOutQuad((elapsed - 9.75) / 1.45)) : 745;
        const wolfY = wolfHit
          ? lerp(230, 80, easeInOutQuad((elapsed - 9.75) / 1.45))
          : 230 + Math.sin(elapsed * 4.5) * 10;
        drawVillainWolf(wolfX, wolfY, elapsed, {
          hit: wolfHit,
          carryingMom: true,
        });

        // Borrego jump arc right onto the parry orb!
        let bx = 222;
        let by = GROUND_Y - 34;
        let tilt = 0;
        let squashX = 1;
        let squashY = 1;

        if (elapsed < 8.85) {
          const jt = easeOutCubic((elapsed - 8.2) / 0.65);
          bx = lerp(222, 360, jt);
          by = lerp(GROUND_Y - 34, 242, Math.sin(jt * Math.PI * 0.52));
          tilt = -0.25 + jt * 0.45;
          squashX = 0.88;
          squashY = 1.16;
          // Heroic cyan motion arc
          ctx.strokeStyle = 'rgba(255,255,255,0.65)';
          ctx.lineWidth = 10;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(222, GROUND_Y - 34);
          ctx.quadraticCurveTo(275, 250, bx, by);
          ctx.stroke();
        } else {
          const lt = clamp01((elapsed - 8.85) / 1.0);
          bx = lerp(360, 255, easeOutCubic(lt));
          by = lerp(242, GROUND_Y - 34, lt * lt);
          tilt = (1 - lt) * 0.35;
          if (lt > 0.92) {
            squashX = 1.16;
            squashY = 0.84;
          }
        }

        // Power orb incoming -> PARRIED -> reflected beam into Wolf!
        if (elapsed < 8.85) {
          const ox = lerp(420, 365, (elapsed - 8.2) / 0.65);
          const oy = lerp(315, 290, (elapsed - 8.2) / 0.65);
          drawPowerOrb(ox, oy, 26, false, elapsed);
        } else if (elapsed < 9.7) {
          const rt = clamp01((elapsed - 8.85) / 0.8);
          const ox = lerp(365, 745, easeInOutQuad(rt));
          const oy = lerp(290, 232, easeInOutQuad(rt));
          // HUGE electric cyan-gold reflected power beam!
          const beamGrad = ctx.createLinearGradient(365, 290, ox, oy);
          beamGrad.addColorStop(0, 'rgba(253, 224, 71, 0.25)');
          beamGrad.addColorStop(1, 'rgba(34, 211, 238, 0.92)');
          ctx.strokeStyle = beamGrad;
          ctx.lineWidth = 34;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(365, 290);
          ctx.lineTo(ox, oy);
          ctx.stroke();
          drawPowerOrb(ox, oy, 30, true, elapsed);
        }

        drawSheep(bx, by, {
          scale: 0.92,
          mood: 'determined',
          legPhase: elapsed * 12,
          tilt,
          squashX,
          squashY,
          glowColor: '#67E8F9',
        });

        // Comic ¡PARRY! burst caption!
        if (elapsed >= 8.85 && elapsed < 10.1) {
          const pt = clamp01((elapsed - 8.85) / 0.25);
          const sc = pt < 1 ? 0.4 + easeOutCubic(pt) * 0.9 : 1.18 + Math.sin(elapsed * 22) * 0.06;
          ctx.save();
          ctx.translate(365, 196);
          ctx.scale(sc, sc);
          ctx.rotate(-0.08);
          ctx.font = 'bold 54px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 10;
          ctx.strokeText('¡PARRY!', 0, 0);
          ctx.fillStyle = '#F472B6';
          ctx.fillText('¡PARRY!', 0, 0);
          ctx.fillStyle = '#FEF08A';
          ctx.font = 'bold 18px Fredoka, sans-serif';
          ctx.lineWidth = 5;
          ctx.strokeText('¡PODER DEVUELTO!', 0, 28);
          ctx.fillText('¡PODER DEVUELTO!', 0, 28);
          ctx.restore();
        }

        // Massive BOOM at wolf impact
        if (elapsed >= 9.65 && elapsed < 10.55) {
          const bt = clamp01((elapsed - 9.65) / 0.35);
          ctx.save();
          ctx.translate(745, 225);
          ctx.scale(0.6 + bt * 0.85, 0.6 + bt * 0.85);
          ctx.globalAlpha = 1 - clamp01((elapsed - 10.1) / 0.45);
          ctx.font = 'bold 52px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 9;
          ctx.strokeText('¡BOOM!', 0, 0);
          ctx.fillStyle = '#FDE047';
          ctx.fillText('¡BOOM!', 0, 0);
          ctx.restore();
        }
      }

      // 5. Heroic resolve — ¡A RESCATAR A MAMÁ! (11.4 - 14.0s)
      else {
        // Distant tiny silhouette of fleeing wolf + ribbon
        ctx.save();
        ctx.globalAlpha = 0.72;
        drawVillainWolf(875, 118 + Math.sin(elapsed * 5) * 6, elapsed, { carryingMom: false });
        ctx.restore();

        // Heroic glowing Borrego standing tall!
        drawSheep(265, GROUND_Y - 38, {
          scale: 1.05,
          mood: 'determined',
          legPhase: 0,
          glowColor: '#FDE047',
        });

        // Bold animated mission title
        const tt = easeOutCubic((elapsed - 11.4) / 0.5);
        ctx.save();
        ctx.translate(VIRTUAL_W / 2, 168);
        ctx.scale(0.75 + tt * 0.25, 0.75 + tt * 0.25);
        ctx.font = 'bold 56px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 11;
        ctx.strokeText('¡A RESCATAR A MAMÁ!', 0, 0);
        ctx.fillStyle = '#FDE047';
        ctx.fillText('¡A RESCATAR A MAMÁ!', 0, 0);
        ctx.restore();
      }

      // Draw sparks / stars / shockwave rings
      for (const sp of sparks) {
        const a = clamp01(sp.life / sp.maxLife);
        ctx.save();
        ctx.globalAlpha = a;
        if (sp.shape === 'ring') {
          ctx.strokeStyle = sp.color;
          ctx.lineWidth = Math.max(2, 12 * a);
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
          ctx.stroke();
        } else if (sp.shape === 'heart') {
          drawHeart(sp.x, sp.y, sp.size / 12, sp.color);
        } else if (sp.shape === 'star') {
          drawStarShape(sp.x, sp.y, sp.size, sp.color);
        } else {
          ctx.fillStyle = sp.color;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // Brief bright parry impact flash
      if (elapsed >= 8.85 && elapsed < 9.15) {
        const fa = (1 - (elapsed - 8.85) / 0.3) * 0.55;
        ctx.fillStyle = `rgba(255,255,255,${fa})`;
        ctx.fillRect(-300, -300, VIRTUAL_W + 600, VIRTUAL_H + 600);
      }

      // Soft fade-out into Title Menu during final 0.5s
      if (elapsed > DURATION - 0.55) {
        const fa = clamp01((elapsed - (DURATION - 0.55)) / 0.55);
        ctx.fillStyle = `rgba(42, 31, 22, ${fa * 0.85})`;
        ctx.fillRect(-300, -300, VIRTUAL_W + 600, VIRTUAL_H + 600);
      }

      ctx.restore();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', resize);
    };
  }, []);

  const activeCaption = CAPTIONS[captionIndex] ?? CAPTIONS[0];

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Cinemática de inicio. Toca o presiona cualquier tecla para saltar."
      onPointerDown={finish}
      onClick={finish}
      className="fixed inset-0 z-50 cursor-pointer overflow-hidden bg-[#2A1F16] select-none touch-none"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />

      {/* Thin top progress bar (updated smoothly via DOM ref) */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-10 h-1.5 bg-black/35">
        <div
          ref={progressBarRef}
          className="h-full bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300"
          style={{ width: '0%' }}
        />
      </div>

      {/* Skip hint pill in top-right */}
      <div className="pointer-events-none fixed top-[max(0.75rem,env(safe-area-inset-top))] right-[max(0.9rem,env(safe-area-inset-right))] z-10 flex items-center gap-1.5 rounded-xl border-2 border-[#3B2414] bg-[#FFF8E7]/95 px-3 py-1.5 text-xs font-bold text-[#3B2414] shadow-[0_3px_0_#3b2414]">
        <span>Toca para saltar</span>
        <FastForward className="h-3.5 w-3.5 text-amber-600" />
      </div>

      {/* Story subtitle caption (kept cleanly above Powered by Netlify badge!) */}
      <div
        className={`pointer-events-none fixed inset-x-0 z-10 flex justify-center px-4 ${
          isCompactLandscape
            ? 'bottom-[max(4.75rem,calc(env(safe-area-inset-bottom)+4rem))]'
            : 'bottom-[max(5.25rem,calc(env(safe-area-inset-bottom)+4.5rem))]'
        }`}
      >
        <div
          className={`max-w-2xl rounded-2xl border-[3px] border-[#3B2414] bg-[#2A1F16]/88 text-center shadow-[0_4px_0_#1a120b] backdrop-blur-[2px] ${
            isCompactLandscape ? 'px-3.5 py-1.5' : 'px-5 py-2.5'
          }`}
        >
          <p
            className={`font-display font-bold leading-snug tracking-wide ${
              isCompactLandscape ? 'text-sm' : 'text-base sm:text-xl'
            }`}
            style={{ color: activeCaption.accent }}
          >
            {activeCaption.text}
          </p>
        </div>
      </div>
    </div>
  );
};
