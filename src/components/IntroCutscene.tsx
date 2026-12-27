import React, { useEffect, useRef } from 'react';
import { FastForward } from 'lucide-react';
import { sound } from '../game/audio';

const INK = '#3B2414';
const VIRTUAL_W = 960;
const VIRTUAL_H = 540;
const GROUND_Y = 448;
const DURATION = 19.6;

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
  shape: 'star' | 'circle' | 'heart' | 'ring' | 'wood';
}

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

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export const IntroCutscene: React.FC<IntroCutsceneProps> = ({ onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  const completedRef = useRef(false);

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
          life: 0.55 + Math.random() * 0.35,
          maxLife: 0.9,
          shape,
        });
      }
    };

    const spawnRing = (x: number, y: number, color: string, size = 20) => {
      sparks.push({
        x,
        y,
        vx: 0,
        vy: 0,
        size,
        color,
        life: 0.45,
        maxLife: 0.45,
        shape: 'ring',
      });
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

    // Upper-sky comic badge — ALWAYS high above the action, never covers the Borrego!
    const drawSkyBadge = (title: string, subtitle: string, accent: string, popT = 1) => {
      const sc = 0.78 + easeOutCubic(popT) * 0.22;
      ctx.save();
      ctx.translate(VIRTUAL_W / 2, 76);
      ctx.scale(sc, sc);
      ctx.font = 'bold 28px Fredoka, sans-serif';
      const tw = ctx.measureText(title).width;
      ctx.font = 'bold 15px Fredoka, sans-serif';
      const sw = ctx.measureText(subtitle).width;
      const bw = Math.max(260, Math.max(tw, sw) + 56);
      const bh = 62;
      ctx.fillStyle = 'rgba(42, 31, 22, 0.88)';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3.5;
      roundedRect(ctx, -bw / 2, -bh / 2, bw, bh, 18);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'bold 26px Fredoka, sans-serif';
      ctx.fillStyle = accent;
      ctx.fillText(title, 0, -10);
      ctx.font = 'bold 14px Fredoka, sans-serif';
      ctx.fillStyle = '#FFF8E7';
      ctx.fillText(subtitle, 0, 14);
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

    const drawCrate = (x: number, y: number, size: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#C68B53';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      roundedRect(ctx, -size / 2, -size / 2, size, size, 6);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#7A4B22';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-size / 2 + 8, -size / 2 + 8);
      ctx.lineTo(size / 2 - 8, size / 2 - 8);
      ctx.moveTo(size / 2 - 8, -size / 2 + 8);
      ctx.lineTo(-size / 2 + 8, size / 2 - 8);
      ctx.stroke();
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
        ctx.arc(0, 0, 50, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const legSwing = Math.sin(opts.legPhase) * 6;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      for (const [lx, s] of [
        [-18, legSwing],
        [-6, -legSwing],
        [10, legSwing],
        [20, -legSwing],
      ]) {
        ctx.save();
        ctx.translate(lx, 18);
        ctx.rotate((s * Math.PI) / 180);
        ctx.fillStyle = '#E8C6A2';
        ctx.fillRect(-5, 0, 10, 18);
        ctx.strokeRect(-5, 0, 10, 18);
        ctx.fillStyle = '#4A3121';
        ctx.fillRect(-5, 13, 10, 6);
        ctx.restore();
      }

      // Tail
      ctx.fillStyle = opts.isMom ? '#FFF8EE' : '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-34, -2, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Wool body
      const puffs = [
        [-18, -8, 22],
        [2, -16, 24],
        [18, -6, 21],
        [-12, 10, 20],
        [10, 10, 20],
      ];
      for (const [px, py, pr] of puffs) {
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(-18, -8, 22, Math.PI * 0.72, Math.PI * 1.6);
      ctx.arc(2, -16, 24, Math.PI * 1.05, Math.PI * 1.9);
      ctx.arc(18, -6, 21, Math.PI * 1.35, Math.PI * 0.25);
      ctx.arc(10, 10, 20, Math.PI * 0.05, Math.PI * 0.85);
      ctx.arc(-12, 10, 20, Math.PI * 0.25, Math.PI * 1.15);
      ctx.stroke();

      // Head
      ctx.save();
      ctx.translate(28, -10);
      ctx.fillStyle = '#F5CBA7';
      ctx.beginPath();
      ctx.ellipse(-18, -4, 11, 6, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(16, -2, 11, 6, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FDE2CC';
      ctx.beginPath();
      ctx.ellipse(0, 2, 19, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = opts.isMom ? '#FFF8EE' : '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-8, -13, 9, 0, Math.PI * 2);
      ctx.arc(3, -15, 10, 0, Math.PI * 2);
      ctx.arc(12, -11, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (opts.isMom) {
        ctx.save();
        ctx.translate(-12, -16);
        ctx.rotate(-0.35);
        ctx.fillStyle = '#FB7185';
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
        ctx.fillStyle = '#D99B52';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(-11, -18, 6.5, Math.PI * 0.6, Math.PI * 1.9);
        ctx.fill();
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
      ctx.beginPath();
      ctx.ellipse(-8, 6, 4.5, 3, 0, 0, Math.PI * 2);
      ctx.ellipse(12, 6, 4.5, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      if (opts.mood === 'shock' || opts.mood === 'scared') {
        for (const ex of [-4, 10]) {
          ctx.fillStyle = '#FFFFFF';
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
      if (opts.hit) ctx.rotate(Math.sin(t * 36) * 0.45);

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

      ctx.fillStyle = 'rgba(30, 15, 45, 0.55)';
      ctx.beginPath();
      ctx.ellipse(6, 56, 54, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = opts.hit ? '#FFFFFF' : '#2D2B38';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(6, 8, 44, 34, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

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

      ctx.save();
      ctx.translate(-30, -24);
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

      ctx.fillStyle = '#991B1B';
      ctx.beginPath();
      ctx.moveTo(-8, -20);
      ctx.lineTo(-12, -36);
      ctx.lineTo(1, -24);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = opts.hit ? '#FFFFFF' : '#2D2B38';
      ctx.beginPath();
      ctx.ellipse(6, 0, 28, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(-20, 6, 18, 12, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(-34, 2, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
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
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(-4, -3, 2, 0, Math.PI * 2);
        ctx.arc(15, -4, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      if (opts.carryingMom) {
        ctx.save();
        ctx.translate(48, 24);
        ctx.rotate(Math.sin(t * 7) * 0.08);
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-26, -34);
        ctx.lineTo(0, -18);
        ctx.stroke();
        ctx.fillStyle = '#D6B17C';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, 14, 34, 28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawSheep(-14, -18, {
          scale: 0.72,
          mood: 'scared',
          isMom: true,
          legPhase: t * 14,
          tilt: -0.18,
        });
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        roundedRect(ctx, -22, -66, 62, 24, 9);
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

    const drawPowerOrb = (x: number, y: number, r: number, reflected: boolean, t: number, colorOverride?: string) => {
      ctx.save();
      ctx.translate(x, y);
      const halo = r * (1.85 + Math.sin(t * 20) * 0.16);
      const grad = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, halo);
      if (colorOverride) {
        grad.addColorStop(0, 'rgba(255,255,255,0.95)');
        grad.addColorStop(0.5, colorOverride);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
      } else if (reflected) {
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

      ctx.fillStyle = colorOverride ?? (reflected ? '#22D3EE' : '#EC4899');
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.rotate(t * (reflected ? 18 : 10));
      ctx.strokeStyle = reflected ? '#FEF08A' : '#FDF2F8';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.25, r * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      drawStarShape(0, 0, r * 0.55, '#FFFFFF', reflected ? '#0891B2' : '#BE185D');
      ctx.restore();
    };

    const render = (now: number) => {
      if (completedRef.current) return;
      const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      if (hitstop > 0) {
        hitstop -= rawDt;
      } else {
        elapsed += rawDt;
      }

      if (elapsed >= DURATION) {
        finish();
        return;
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${Math.min(100, (elapsed / DURATION) * 100)}%`;
      }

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

      // Timeline SFX & burst cues
      if (elapsed >= 2.4) once('wolf_in', () => sound.playBossAlert());
      if (elapsed >= 3.35) {
        once('snatch', () => {
          sound.playHurt();
          spawnBurst(360, GROUND_Y - 56, '#FCA5A5', 14, 'circle', 220);
        });
      }
      // Demo 1: Infinite Air Jump (3 consecutive jumps!)
      if (elapsed >= 5.2) {
        once('jump1', () => {
          sound.playJump(1);
          spawnRing(265, GROUND_Y - 22, '#7DD3FC', 14);
        });
      }
      if (elapsed >= 5.95) {
        once('jump2', () => {
          sound.playJump(2);
          spawnRing(330, GROUND_Y - 120, '#38BDF8', 16);
        });
      }
      if (elapsed >= 6.7) {
        once('jump3', () => {
          sound.playJump(3);
          spawnRing(395, GROUND_Y - 195, '#FDE047', 18);
        });
      }
      // Demo 2: Spit to evade / neutralize attack
      if (elapsed >= 8.2) once('spit_demo', () => sound.playSpit(false));
      if (elapsed >= 8.95) {
        once('spit_pop', () => {
          sound.playEnemyBonk();
          spawnBurst(535, 345, '#7DD3FC', 16, 'star', 240);
          spawnBurst(535, 345, '#FDE047', 10, 'circle', 180);
        });
      }
      // Demo 3: Ram dash smash
      if (elapsed >= 10.65) once('ram_start', () => sound.playRam());
      if (elapsed >= 11.25) {
        once('crate_smash', () => {
          sound.playSmash(true);
          spawnBurst(560, GROUND_Y - 34, '#C68B53', 18, 'wood', 300);
          spawnBurst(560, GROUND_Y - 34, '#FDE047', 12, 'star', 240);
        });
      }
      // Demo 4: Jump & PARRY returning Wolf's orb!
      if (elapsed >= 12.6) once('orb_shoot', () => sound.playSpit(true));
      if (elapsed >= 13.45) once('parry_jump', () => sound.playJump(2));
      if (elapsed >= 13.95) {
        once('parry_hit', () => {
          sound.playParry();
          hitstop = 0.22;
          spawnBurst(380, 290, '#F472B6', 20, 'star', 340);
          spawnBurst(380, 290, '#22D3EE', 16, 'star', 270);
          spawnRing(380, 290, '#FEF08A', 30);
        });
      }
      if (elapsed >= 14.65) {
        once('wolf_boom', () => {
          sound.playSmash(true);
          sound.playBossHit();
          spawnBurst(755, 240, '#FDE047', 24, 'star', 360);
          spawnBurst(755, 240, '#22D3EE', 18, 'circle', 310);
        });
      }
      if (elapsed >= 15.1) {
        once('heroic', () => {
          sound.playEvolution();
          spawnBurst(265, GROUND_Y - 40, '#4ADE80', 14, 'star', 210);
        });
      }

      for (const sp of sparks) {
        if (sp.shape === 'ring') {
          sp.size += rawDt * 240;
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

      // Sky lighting shifts with story beats
      const darkIn = clamp01((elapsed - 2.3) / 1.0);
      const heroGlow = clamp01((elapsed - 14.9) / 1.2);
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
      const offsetY = (viewH - VIRTUAL_H) * 0.36;

      let shake = 0;
      if (elapsed >= 3.35 && elapsed < 3.75) shake = 7 * (1 - (elapsed - 3.35) / 0.4);
      if (elapsed >= 11.25 && elapsed < 11.55) shake = 8 * (1 - (elapsed - 11.25) / 0.3);
      if (elapsed >= 13.95 && elapsed < 14.35) shake = 11 * (1 - (elapsed - 13.95) / 0.4);
      if (elapsed >= 14.65 && elapsed < 15.1) shake = 14 * (1 - (elapsed - 14.65) / 0.45);
      const sx = shake > 0 ? (Math.random() - 0.5) * shake * 2 : 0;
      const sy = shake > 0 ? (Math.random() - 0.5) * shake * 2 : 0;

      ctx.save();
      ctx.setTransform(drawScale, 0, 0, drawScale, 0, 0);

      const bgGrad = ctx.createLinearGradient(0, offsetY, 0, offsetY + GROUND_Y);
      bgGrad.addColorStop(0, skyTop);
      bgGrad.addColorStop(0.55, skyMid);
      bgGrad.addColorStop(1, skyBottom);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, viewW, viewH);

      ctx.fillStyle = lerpHex('#6B4423', '#3E2723', darkIn * (1 - heroGlow * 0.6));
      ctx.fillRect(0, offsetY + GROUND_Y, viewW, viewH - (offsetY + GROUND_Y) + 10);

      ctx.translate(offsetX + sx, offsetY + sy);

      // Sun / moon
      const sunY = lerp(120, 175, darkIn * (1 - heroGlow));
      const sunGrad = ctx.createRadialGradient(800, sunY, 12, 800, sunY, 115);
      sunGrad.addColorStop(0, darkIn > 0.5 && heroGlow < 0.5 ? '#FEF08A' : '#FFFDE7');
      sunGrad.addColorStop(0.45, 'rgba(253, 224, 71, 0.35)');
      sunGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(800, sunY, 115, 0, Math.PI * 2);
      ctx.fill();

      // Clouds
      const cloudColor = lerpHex('#FFFFFF', '#DDD6FE', darkIn * (1 - heroGlow * 0.8));
      drawCloud(150 + Math.sin(elapsed * 0.35) * 16, 130, 0.95, cloudColor);
      drawCloud(835 + Math.cos(elapsed * 0.3) * 14, 150, 0.82, cloudColor);

      // Hills
      ctx.fillStyle = lerpHex('#84CC16', '#3F6212', darkIn * (1 - heroGlow * 0.65));
      ctx.beginPath();
      ctx.moveTo(-200, GROUND_Y);
      ctx.quadraticCurveTo(180, 315, 480, 382);
      ctx.quadraticCurveTo(790, 300, 1180, GROUND_Y);
      ctx.lineTo(1180, GROUND_Y + 40);
      ctx.lineTo(-200, GROUND_Y + 40);
      ctx.closePath();
      ctx.fill();

      // Grass strip
      ctx.fillStyle = lerpHex('#65A30D', '#365314', darkIn * (1 - heroGlow * 0.6));
      ctx.fillRect(-200, GROUND_Y - 12, VIRTUAL_W + 400, 30);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-200, GROUND_Y - 12);
      ctx.lineTo(VIRTUAL_W + 200, GROUND_Y - 12);
      ctx.stroke();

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
      }

      // === STORY BEATS ===
      // 1. Happy meadow (0 - 2.4s)
      if (elapsed < 2.4) {
        const hopBaby = Math.abs(Math.sin(elapsed * 5.2)) * 22;
        const hopMom = Math.abs(Math.sin(elapsed * 3.0)) * 8;
        drawSheep(360, GROUND_Y - 46 - hopMom, { scale: 1.08, mood: 'happy', isMom: true, legPhase: elapsed * 7 });
        drawSheep(240, GROUND_Y - 34 - hopBaby, { scale: 0.85, mood: 'happy', legPhase: elapsed * 10 });
        for (let i = 0; i < 3; i++) {
          const ht = (elapsed * 0.75 + i * 0.35) % 1;
          ctx.globalAlpha = Math.sin(ht * Math.PI);
          drawHeart(300 + Math.sin(elapsed * 3 + i) * 16, GROUND_Y - 82 - ht * 68, 0.78, '#FB7185');
        }
        ctx.globalAlpha = 1;
      }

      // 2. Wolf kidnaps Mom! (2.4 - 4.9s)
      else if (elapsed < 4.9) {
        const captured = elapsed >= 3.35;
        if (!captured) {
          const tIn = easeOutCubic((elapsed - 2.4) / 0.95);
          drawSheep(360, GROUND_Y - 46, { scale: 1.08, mood: 'shock', isMom: true, legPhase: elapsed * 12 });
          drawVillainWolf(lerp(1100, 410, tIn), lerp(130, 290, tIn), elapsed, { laughing: true });
        } else {
          const tOut = easeInOutQuad((elapsed - 3.35) / 1.55);
          drawVillainWolf(lerp(410, 755, tOut), lerp(290, 232, tOut) + Math.sin(elapsed * 5) * 9, elapsed, {
            laughing: true,
            carryingMom: true,
          });
        }
        drawSheep(240 - (captured ? 14 : 0), GROUND_Y - 34, { scale: 0.85, mood: 'shock', legPhase: 0 });
        drawSkyBadge('¡ROBARON A MAMÁ!', 'El Lobo Malvado se la llevó para la barbacoa', '#FCA5A5', (elapsed - 2.4) / 0.35);
      }

      // 3. Demo 1: Infinite Mid-Air Jump! (4.9 - 7.6s)
      else if (elapsed < 7.6) {
        drawVillainWolf(755, 232 + Math.sin(elapsed * 4.5) * 9, elapsed, { laughing: true, carryingMom: true });
        drawSkyBadge('↑ SALTO INFINITO', '¡Brinca en el aire sin límite para esquivar!', '#7DD3FC', (elapsed - 4.9) / 0.35);

        let bx = 240;
        let by = GROUND_Y - 34;
        if (elapsed < 5.2) {
          bx = 240;
        } else if (elapsed < 5.95) {
          const jt = (elapsed - 5.2) / 0.75;
          bx = lerp(240, 325, jt);
          by = lerp(GROUND_Y - 34, GROUND_Y - 128, easeOutCubic(jt));
        } else if (elapsed < 6.7) {
          const jt = (elapsed - 5.95) / 0.75;
          bx = lerp(325, 410, jt);
          by = lerp(GROUND_Y - 128, GROUND_Y - 210, easeOutCubic(jt));
        } else {
          const jt = clamp01((elapsed - 6.7) / 0.9);
          bx = lerp(410, 260, easeInOutQuad(jt));
          by = lerp(GROUND_Y - 210, GROUND_Y - 34, jt * jt);
        }
        drawSheep(bx, by, { scale: 0.88, mood: 'determined', legPhase: elapsed * 14, glowColor: '#7DD3FC' });

        // Crisp floating air-jump numbers
        for (const [tShow, lx, ly, txt] of [
          [5.2, 260, GROUND_Y - 56, '1'],
          [5.95, 330, GROUND_Y - 150, '2'],
          [6.7, 395, GROUND_Y - 230, '∞'],
        ] as const) {
          if (elapsed >= tShow) {
            ctx.save();
            ctx.globalAlpha = 1 - clamp01((elapsed - tShow - 0.5) / 0.5);
            ctx.font = 'bold 28px Fredoka, sans-serif';
            ctx.textAlign = 'center';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 6;
            ctx.strokeText(txt, lx, ly);
            ctx.fillStyle = '#FEF08A';
            ctx.fillText(txt, lx, ly);
            ctx.restore();
          }
        }
      }

      // 4. Demo 2: Spit to evade & neutralize incoming shots! (7.6 - 10.2s)
      else if (elapsed < 10.2) {
        drawVillainWolf(755, 232 + Math.sin(elapsed * 4.5) * 9, elapsed, { laughing: true, carryingMom: true });
        drawSkyBadge('ESCUPIR · EVADIR', 'Tu escupitajo destruye disparos y enemigos', '#67E8F9', (elapsed - 7.6) / 0.35);

        const duck = elapsed >= 8.2 && elapsed < 9.4 ? Math.sin(((elapsed - 8.2) / 1.2) * Math.PI) * 10 : 0;
        drawSheep(245, GROUND_Y - 34 + duck, {
          scale: 0.88,
          mood: 'determined',
          legPhase: elapsed * 10,
          squashX: duck > 4 ? 1.14 : 1,
          squashY: duck > 4 ? 0.86 : 1,
        });

        // Enemy fire shot coming left until spit hits it at t=8.95
        if (elapsed >= 7.85 && elapsed < 8.95) {
          const et = (elapsed - 7.85) / 1.1;
          drawPowerOrb(lerp(700, 535, et), lerp(255, 345, et), 18, false, elapsed, '#F97316');
        }
        // Borrego cyan spit shot going right until colliding at t=8.95
        if (elapsed >= 8.2 && elapsed < 8.95) {
          const st = (elapsed - 8.2) / 0.75;
          const spx = lerp(290, 535, st);
          const spy = lerp(GROUND_Y - 40, 345, st);
          ctx.fillStyle = '#38BDF8';
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(spx, spy, 17, 10, -0.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        if (elapsed >= 8.95 && elapsed < 9.85) {
          ctx.save();
          ctx.translate(535, 315);
          ctx.globalAlpha = 1 - clamp01((elapsed - 9.4) / 0.45);
          ctx.font = 'bold 34px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 7;
          ctx.strokeText('¡EVADIDO!', 0, 0);
          ctx.fillStyle = '#67E8F9';
          ctx.fillText('¡EVADIDO!', 0, 0);
          ctx.restore();
        }
      }

      // 5. Demo 3: Ram dash smash through a wooden crate! (10.2 - 12.4s)
      else if (elapsed < 12.4) {
        drawVillainWolf(755, 232 + Math.sin(elapsed * 4.5) * 9, elapsed, { laughing: true, carryingMom: true });
        drawSkyBadge('EMBESTIR · ROMPE Y HACE PARRY', '¡La embestida rompe cajas y activa el PARRY!', '#4ADE80', (elapsed - 10.2) / 0.35);

        const crateBroken = elapsed >= 11.25;
        if (!crateBroken) {
          drawCrate(560, GROUND_Y - 36, 58);
        }

        let bx = 245;
        let tilt = 0;
        if (elapsed >= 10.65 && elapsed < 11.55) {
          const dtDash = (elapsed - 10.65) / 0.9;
          bx = lerp(245, 620, easeInOutQuad(dtDash));
          tilt = 0.22;
          // Emerald speed streaks behind sheep
          ctx.strokeStyle = 'rgba(74, 222, 128, 0.72)';
          ctx.lineWidth = 10;
          ctx.lineCap = 'round';
          for (const dy of [-18, 0, 18]) {
            ctx.beginPath();
            ctx.moveTo(bx - 120, GROUND_Y - 36 + dy);
            ctx.lineTo(bx - 28, GROUND_Y - 36 + dy);
            ctx.stroke();
          }
        } else if (elapsed >= 11.55) {
          bx = lerp(620, 240, easeOutCubic((elapsed - 11.55) / 0.85));
        }
        drawSheep(bx, GROUND_Y - 34, {
          scale: 0.92,
          mood: 'determined',
          legPhase: elapsed * 18,
          tilt,
          glowColor: elapsed >= 10.65 && elapsed < 11.6 ? '#4ADE80' : undefined,
        });
        if (crateBroken && elapsed < 12.1) {
          ctx.save();
          ctx.translate(560, GROUND_Y - 96);
          ctx.globalAlpha = 1 - clamp01((elapsed - 11.75) / 0.35);
          ctx.font = 'bold 38px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 7;
          ctx.strokeText('¡CRACK!', 0, 0);
          ctx.fillStyle = '#FDE047';
          ctx.fillText('¡CRACK!', 0, 0);
          ctx.restore();
        }
      }

      // 6. Demo 4: EMBESTIDA + PARRY returning the Wolf's power orb! (12.4 - 15.0s)
      else if (elapsed < 15.0) {
        const wolfHit = elapsed >= 14.65;
        const wolfX = wolfHit ? lerp(755, 1120, easeInOutQuad((elapsed - 14.65) / 0.9)) : 755;
        const wolfY = wolfHit
          ? lerp(232, 95, easeInOutQuad((elapsed - 14.65) / 0.9))
          : 232 + Math.sin(elapsed * 4.5) * 9;
        drawVillainWolf(wolfX, wolfY, elapsed, { hit: wolfHit, carryingMom: true });
        drawSkyBadge('EMBESTIDA = ¡PARRY!', '¡La embestida devuelve el orbe rosa al enemigo!', '#F472B6', (elapsed - 12.4) / 0.35);

        let bx = 240;
        let by = GROUND_Y - 34;
        let tilt = 0;
        if (elapsed >= 13.45 && elapsed < 13.95) {
          const jt = easeOutCubic((elapsed - 13.45) / 0.5);
          bx = lerp(240, 380, jt);
          by = lerp(GROUND_Y - 34, 245, Math.sin(jt * Math.PI * 0.52));
          tilt = -0.2 + jt * 0.4;
        } else if (elapsed >= 13.95) {
          const lt = clamp01((elapsed - 13.95) / 0.95);
          bx = lerp(380, 265, easeOutCubic(lt));
          by = lerp(245, GROUND_Y - 34, lt * lt);
          tilt = (1 - lt) * 0.32;
        }

        if (elapsed >= 12.6 && elapsed < 13.95) {
          const ot = (elapsed - 12.6) / 1.35;
          drawPowerOrb(lerp(700, 380, ot), lerp(248, 290, ot), 25, false, elapsed);
        } else if (elapsed >= 13.95 && elapsed < 14.7) {
          const rt = clamp01((elapsed - 13.95) / 0.7);
          const ox = lerp(380, 755, easeInOutQuad(rt));
          const oy = lerp(290, 232, easeInOutQuad(rt));
          const beamGrad = ctx.createLinearGradient(380, 290, ox, oy);
          beamGrad.addColorStop(0, 'rgba(253, 224, 71, 0.25)');
          beamGrad.addColorStop(1, 'rgba(34, 211, 238, 0.92)');
          ctx.strokeStyle = beamGrad;
          ctx.lineWidth = 34;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(380, 290);
          ctx.lineTo(ox, oy);
          ctx.stroke();
          drawPowerOrb(ox, oy, 30, true, elapsed);
        }

        drawSheep(bx, by, { scale: 0.94, mood: 'determined', legPhase: elapsed * 12, tilt, glowColor: '#67E8F9' });

        if (elapsed >= 13.95 && elapsed < 14.85) {
          ctx.save();
          ctx.translate(380, 198);
          ctx.rotate(-0.08);
          ctx.font = 'bold 48px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 9;
          ctx.strokeText('¡PARRY!', 0, 0);
          ctx.fillStyle = '#F472B6';
          ctx.fillText('¡PARRY!', 0, 0);
          ctx.restore();
        }
        if (elapsed >= 14.65) {
          ctx.save();
          ctx.translate(755, 225);
          ctx.font = 'bold 50px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 9;
          ctx.strokeText('¡BOOM!', 0, 0);
          ctx.fillStyle = '#FDE047';
          ctx.fillText('¡BOOM!', 0, 0);
          ctx.restore();
        }
      }

      // 7. Demo 5: Syringes MUTATE the heroes through 5 evolution phases! (15.0 - 17.8s)
      else if (elapsed < 17.8) {
        drawSkyBadge('JERINGAS · MUTACIÓN', '¡Recoge jeringas para mutar y evolucionar (5 fases)!', '#A3E635', (elapsed - 15.0) / 0.35);
        const grabbed = elapsed >= 16.25;
        const syrX = 470;
        const syrY = GROUND_Y - 125 + Math.sin(elapsed * 6) * 8;

        // Glowing floating green syringe before grab
        if (!grabbed) {
          ctx.save();
          ctx.translate(syrX, syrY);
          ctx.rotate(-0.45);
          ctx.fillStyle = 'rgba(132, 204, 22, 0.32)';
          ctx.beginPath();
          ctx.arc(0, 0, 44 + Math.sin(elapsed * 10) * 6, 0, Math.PI * 2);
          ctx.fill();
          // Needle
          ctx.fillStyle = '#E2E8F0';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(26, -3);
          ctx.lineTo(54, 0);
          ctx.lineTo(26, 3);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Barrel
          ctx.fillStyle = '#F0FDF4';
          roundedRect(ctx, -26, -13, 52, 26, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#22C55E';
          roundedRect(ctx, -22, -9, 34, 18, 4);
          ctx.fill();
          // Plunger
          ctx.fillStyle = '#FACC15';
          roundedRect(ctx, -40, -14, 10, 28, 3);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        } else {
          // Mutation burst ring!
          const bt = clamp01((elapsed - 16.25) / 0.7);
          ctx.save();
          ctx.globalAlpha = 1 - bt;
          ctx.strokeStyle = '#FACC15';
          ctx.lineWidth = 10 * (1 - bt) + 2;
          ctx.beginPath();
          ctx.arc(470, GROUND_Y - 78, 30 + bt * 115, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Borrego dashes/hops into the syringe and mutates BIGGER with golden aura!
        const tMove = clamp01((elapsed - 15.3) / 0.95);
        const bx = grabbed ? lerp(470, 520, clamp01((elapsed - 16.25) / 0.8)) : lerp(245, 470, easeInOutQuad(tMove));
        const by = grabbed
          ? lerp(GROUND_Y - 108, GROUND_Y - 46, easeOutCubic(clamp01((elapsed - 16.25) / 0.7)))
          : lerp(GROUND_Y - 34, GROUND_Y - 110, Math.sin(tMove * Math.PI * 0.65));
        const mutScale = grabbed ? lerp(0.95, 1.38, easeOutCubic(clamp01((elapsed - 16.25) / 0.35))) : 0.92;
        drawSheep(bx, by, {
          scale: mutScale,
          mood: 'determined',
          legPhase: elapsed * 14,
          glowColor: grabbed ? '#FACC15' : '#A3E635',
        });

        if (grabbed) {
          ctx.save();
          ctx.translate(490, GROUND_Y - 155);
          ctx.rotate(-0.06);
          ctx.font = 'bold 40px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 8;
          ctx.strokeText('¡MUTACIÓN!', 0, 0);
          ctx.fillStyle = '#A3E635';
          ctx.fillText('¡MUTACIÓN!', 0, 0);
          ctx.restore();
        }
      }

      // 8. Heroic resolve (17.8 - 19.6s)
      else {
        ctx.save();
        ctx.globalAlpha = 0.72;
        drawVillainWolf(875, 130 + Math.sin(elapsed * 5) * 6, elapsed, { carryingMom: false });
        ctx.restore();
        drawSheep(265, GROUND_Y - 38, { scale: 1.05, mood: 'determined', legPhase: 0, glowColor: '#FDE047' });
        drawSkyBadge('¡A RESCATAR A MAMÁ!', '30 niveles · 3 héroes · ¡Toca para empezar!', '#FDE047', (elapsed - 17.8) / 0.45);
      }

      // Particles
      for (const sp of sparks) {
        const a = clamp01(sp.life / sp.maxLife);
        ctx.save();
        ctx.globalAlpha = a;
        if (sp.shape === 'ring') {
          ctx.strokeStyle = sp.color;
          ctx.lineWidth = Math.max(2, 10 * a);
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
          ctx.stroke();
        } else if (sp.shape === 'heart') {
          drawHeart(sp.x, sp.y, sp.size / 12, sp.color);
        } else if (sp.shape === 'star') {
          drawStarShape(sp.x, sp.y, sp.size, sp.color);
        } else if (sp.shape === 'wood') {
          ctx.translate(sp.x, sp.y);
          ctx.rotate(sp.life * 10);
          ctx.fillStyle = sp.color;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2;
          ctx.fillRect(-sp.size * 0.6, -sp.size * 0.3, sp.size * 1.2, sp.size * 0.6);
          ctx.strokeRect(-sp.size * 0.6, -sp.size * 0.3, sp.size * 1.2, sp.size * 0.6);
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

      if (elapsed >= 13.95 && elapsed < 14.22) {
        const fa = (1 - (elapsed - 13.95) / 0.27) * 0.5;
        ctx.fillStyle = `rgba(255,255,255,${fa})`;
        ctx.fillRect(-300, -300, VIRTUAL_W + 600, VIRTUAL_H + 600);
      }

      if (elapsed > DURATION - 0.5) {
        const fa = clamp01((elapsed - (DURATION - 0.5)) / 0.5);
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

      <div className="pointer-events-none fixed inset-x-0 top-0 z-10 h-1.5 bg-black/35">
        <div
          ref={progressBarRef}
          className="h-full bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300"
          style={{ width: '0%' }}
        />
      </div>

      <div className="pointer-events-none fixed top-[max(0.75rem,env(safe-area-inset-top))] right-[max(0.9rem,env(safe-area-inset-right))] z-10 flex items-center gap-1.5 rounded-xl border-2 border-[#3B2414] bg-[#FFF8E7]/95 px-3 py-1.5 text-xs font-bold text-[#3B2414] shadow-[0_3px_0_#3b2414]">
        <span>Toca para saltar</span>
        <FastForward className="h-3.5 w-3.5 text-amber-600" />
      </div>
    </div>
  );
};
