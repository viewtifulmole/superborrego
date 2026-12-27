import React, { useEffect, useRef } from 'react';
import { Flame, Home } from 'lucide-react';
import type { EndingKind } from '../game/types';

const INK = '#3B2414';
const VIRTUAL_W = 960;
const VIRTUAL_H = 540;
const GROUND_Y = 446;

interface EndingCutsceneProps {
  kind: Exclude<EndingKind, 'none'>;
  onClose: () => void;
  onStartHardMode?: () => void;
  isCompactLandscape: boolean;
}

interface Confetti {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rot: number;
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

export const EndingCutscene: React.FC<EndingCutsceneProps> = ({
  kind,
  onClose,
  onStartHardMode,
  isCompactLandscape,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isTrueEnding = kind === 'hard_true';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    let scroll = 0;

    const confetti: Confetti[] = [];
    const colors = ['#FACC15', '#FB7185', '#34D399', '#38BDF8', '#C084FC', '#F97316'];
    if (!isTrueEnding) {
      for (let i = 0; i < 42; i++) {
        confetti.push({
          x: Math.random() * VIRTUAL_W,
          y: Math.random() * VIRTUAL_H - 120,
          vx: (Math.random() - 0.5) * 40,
          vy: 50 + Math.random() * 65,
          size: 6 + Math.random() * 6,
          color: colors[i % colors.length],
          rot: Math.random() * Math.PI,
        });
      }
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
    };
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);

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

    const drawBorrego = (x: number, y: number, t: number, scale = 0.9, isMom = false) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      const leg = Math.sin(t * 7) * 6;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      for (const [lx, s] of [
        [-16, leg],
        [-5, -leg],
        [9, leg],
        [19, -leg],
      ]) {
        ctx.save();
        ctx.translate(lx, 17);
        ctx.rotate((s * Math.PI) / 180);
        ctx.fillStyle = '#E8C6A2';
        ctx.fillRect(-5, 0, 10, 18);
        ctx.strokeRect(-5, 0, 10, 18);
        ctx.fillStyle = '#4A3121';
        ctx.fillRect(-5, 13, 10, 6);
        ctx.restore();
      }
      ctx.fillStyle = isMom ? '#FFF8EE' : '#FFFFFF';
      for (const [px, py, pr] of [
        [-18, -7, 21],
        [2, -15, 23],
        [18, -6, 20],
        [-10, 10, 19],
        [10, 10, 19],
      ]) {
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(-18, -7, 21, Math.PI * 0.72, Math.PI * 1.6);
      ctx.arc(2, -15, 23, Math.PI * 1.05, Math.PI * 1.9);
      ctx.arc(18, -6, 20, Math.PI * 1.35, Math.PI * 0.25);
      ctx.arc(10, 10, 19, Math.PI * 0.05, Math.PI * 0.85);
      ctx.arc(-10, 10, 19, Math.PI * 0.25, Math.PI * 1.15);
      ctx.stroke();

      ctx.save();
      ctx.translate(26, -10);
      ctx.fillStyle = '#FDE2CC';
      ctx.beginPath();
      ctx.ellipse(0, 2, 18, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isMom ? '#FFF8EE' : '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-7, -12, 8.5, 0, Math.PI * 2);
      ctx.arc(3, -14, 9.5, 0, Math.PI * 2);
      ctx.arc(12, -10, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (isMom) {
        ctx.save();
        ctx.translate(-12, -15);
        ctx.rotate(-0.35);
        ctx.fillStyle = '#FB7185';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(-7, 0, 7.5, 5, -0.25, 0, Math.PI * 2);
        ctx.ellipse(7, 0, 7.5, 5, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FDE047';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      // Happy calm smiling eyes
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(-4, 0, 3.8, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(9, 0, 3.8, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(3, 6, 4.2, 0.1, Math.PI - 0.1);
      ctx.stroke();
      ctx.restore();
      ctx.restore();
    };

    const drawCapibara = (x: number, y: number, t: number, scale = 0.92) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      const leg = Math.sin(t * 6 + 1.2) * 5;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      for (const [lx, s] of [
        [-18, leg],
        [-2, -leg],
        [12, leg],
      ]) {
        ctx.save();
        ctx.translate(lx, 14);
        ctx.rotate((s * Math.PI) / 180);
        ctx.fillStyle = '#9F6A3F';
        roundedRect(ctx, -6, 0, 12, 18, 5);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#C48A5A';
      ctx.beginPath();
      ctx.ellipse(-2, 2, 32, 22, -0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#C48A5A';
      roundedRect(ctx, 8, -20, 34, 24, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#8C5E3C';
      roundedRect(ctx, 30, -13, 13, 14, 5);
      ctx.fill();
      ctx.stroke();
      // Chill relaxed eye
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(19, -11);
      ctx.lineTo(27, -10);
      ctx.stroke();
      // Yuzu fruit on top!
      ctx.fillStyle = '#FB923C';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(22, -25, 8.5, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.ellipse(26, -32, 5, 2.5, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    const drawCheems = (x: number, y: number, t: number, scale = 0.9) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      const leg = Math.sin(t * 7.5 + 2.4) * 6;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      // Curled tail
      ctx.fillStyle = '#E8B86D';
      ctx.beginPath();
      ctx.arc(-28, -8, 10, Math.PI * 0.15, Math.PI * 1.85);
      ctx.fill();
      ctx.stroke();
      for (const [lx, s] of [
        [-14, leg],
        [10, -leg],
      ]) {
        ctx.save();
        ctx.translate(lx, 14);
        ctx.rotate((s * Math.PI) / 180);
        ctx.fillStyle = '#E8B86D';
        roundedRect(ctx, -5, 0, 11, 20, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFF8E7';
        roundedRect(ctx, -5, 11, 11, 9, 3);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#E8B86D';
      ctx.beginPath();
      ctx.ellipse(-2, 4, 28, 21, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF8E7';
      ctx.beginPath();
      ctx.ellipse(10, 8, 14, 12, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Head + pointy Akita ears
      ctx.fillStyle = '#E8B86D';
      for (const [ex, rot] of [
        [12, -0.2],
        [30, 0.25],
      ]) {
        ctx.save();
        ctx.translate(ex, -16);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.moveTo(-7, 4);
        ctx.lineTo(0, -14);
        ctx.lineTo(7, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.ellipse(22, -6, 18, 15, -0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF8E7';
      ctx.beginPath();
      ctx.ellipse(26, 0, 13, 8, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1C1917';
      ctx.beginPath();
      ctx.ellipse(36, -3, 4.2, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      // Happy calm smile
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(19, -8, 3.2, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(29, -8, 3.2, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(24, 2);
      ctx.quadraticCurveTo(30, 6, 35, 1);
      ctx.stroke();
      ctx.restore();
    };

    const drawSkyTitle = (title: string, subtitle: string, color: string) => {
      ctx.save();
      ctx.translate(VIRTUAL_W / 2, 92);
      ctx.font = 'bold 44px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 9;
      ctx.strokeText(title, 0, 0);
      ctx.fillStyle = color;
      ctx.fillText(title, 0, 0);
      ctx.font = 'bold 18px Fredoka, sans-serif';
      ctx.lineWidth = 5;
      ctx.strokeText(subtitle, 0, 32);
      ctx.fillStyle = '#FFF8E7';
      ctx.fillText(subtitle, 0, 32);
      ctx.restore();
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dt;
      scroll += dt * (isTrueEnding ? 28 : 0);

      const cw = canvas.width;
      const ch = canvas.height;
      if (cw <= 0 || ch <= 0) {
        rafId = requestAnimationFrame(render);
        return;
      }
      const scale = Math.min(cw / VIRTUAL_W, ch / VIRTUAL_H);
      const drawScale = cw / ch >= VIRTUAL_W / VIRTUAL_H ? ch / VIRTUAL_H : scale;
      const viewW = cw / drawScale;
      const viewH = ch / drawScale;
      const offsetX = (viewW - VIRTUAL_W) * 0.5;
      const offsetY = (viewH - VIRTUAL_H) * 0.34;

      ctx.save();
      ctx.setTransform(drawScale, 0, 0, drawScale, 0, 0);

      if (isTrueEnding) {
        // === SERENE GOLDEN-HOUR PÁRAMO (True Hard Mode Ending!) ===
        const sky = ctx.createLinearGradient(0, offsetY, 0, offsetY + GROUND_Y);
        sky.addColorStop(0, '#3B526E');
        sky.addColorStop(0.42, '#92A8B8');
        sky.addColorStop(0.75, '#E8C59B');
        sky.addColorStop(1, '#FCE7BE');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, viewW, viewH);

        ctx.fillStyle = '#6C6945';
        ctx.fillRect(0, offsetY + GROUND_Y, viewW, viewH - (offsetY + GROUND_Y) + 12);

        ctx.translate(offsetX, offsetY);

        // Soft glowing sunset sun
        const sunGrad = ctx.createRadialGradient(740, 210, 14, 740, 210, 150);
        sunGrad.addColorStop(0, 'rgba(255, 250, 224, 0.95)');
        sunGrad.addColorStop(0.4, 'rgba(253, 215, 130, 0.42)');
        sunGrad.addColorStop(1, 'rgba(253, 215, 130, 0)');
        ctx.fillStyle = sunGrad;
        ctx.beginPath();
        ctx.arc(740, 210, 150, 0, Math.PI * 2);
        ctx.fill();

        // Distant Andean páramo mountains
        ctx.fillStyle = '#5F748A';
        ctx.beginPath();
        ctx.moveTo(-250, GROUND_Y);
        for (let x = -250; x <= 1250; x += 150) {
          ctx.lineTo(x, 260 + Math.sin(x * 0.008 + 1.1) * 44);
        }
        ctx.lineTo(1250, GROUND_Y);
        ctx.closePath();
        ctx.fill();

        // Drifting soft morning mist bands
        ctx.fillStyle = 'rgba(255, 250, 240, 0.25)';
        for (let i = 0; i < 4; i++) {
          const mx = ((i * 340 - scroll * 0.6) % 1300) - 180;
          ctx.beginPath();
          ctx.ellipse(mx, 315 + (i % 2) * 32, 190, 24, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Rolling sage-golden páramo moorland hills
        ctx.fillStyle = '#8C8B58';
        ctx.beginPath();
        ctx.moveTo(-250, GROUND_Y);
        ctx.quadraticCurveTo(220, 325, 520, 380);
        ctx.quadraticCurveTo(840, 310, 1250, GROUND_Y);
        ctx.lineTo(1250, GROUND_Y + 40);
        ctx.lineTo(-250, GROUND_Y + 40);
        ctx.closePath();
        ctx.fill();

        // Calm moorland trail
        ctx.fillStyle = '#9D8E5A';
        ctx.fillRect(-250, GROUND_Y - 12, VIRTUAL_W + 500, 32);
        ctx.strokeStyle = 'rgba(59, 36, 20, 0.45)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-250, GROUND_Y - 12);
        ctx.lineTo(VIRTUAL_W + 250, GROUND_Y - 12);
        ctx.stroke();

        // Gentle passing páramo tufts & golden wildflowers
        for (let i = 0; i < 16; i++) {
          const gx = ((i * 92 - scroll * 1.4 + 2000) % 1360) - 200;
          ctx.fillStyle = i % 3 === 0 ? '#FEF08A' : i % 3 === 1 ? '#D6D3A5' : '#A3A864';
          ctx.beginPath();
          ctx.arc(gx, GROUND_Y + 2, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Floating calm golden fireflies
        for (let i = 0; i < 12; i++) {
          const fx = (i * 97 + Math.sin(elapsed * 0.7 + i) * 35) % VIRTUAL_W;
          const fy = 220 + ((i * 41 + Math.cos(elapsed * 0.8 + i) * 28) % 210);
          ctx.globalAlpha = 0.4 + Math.sin(elapsed * 2 + i) * 0.35;
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath();
          ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // THE 3 HEROES WALKING CALMLY TOGETHER ACROSS THE PÁRAMO!
        const bob1 = Math.abs(Math.sin(elapsed * 3.5)) * 4;
        const bob2 = Math.abs(Math.sin(elapsed * 3.1 + 1)) * 3;
        const bob3 = Math.abs(Math.sin(elapsed * 3.7 + 2)) * 4;
        drawCapibara(310, GROUND_Y - 34 - bob2, elapsed, 0.94);
        drawBorrego(485, GROUND_Y - 35 - bob1, elapsed, 0.95);
        drawCheems(650, GROUND_Y - 34 - bob3, elapsed, 0.92);

        drawSkyTitle('PAZ EN EL PÁRAMO', 'Los 3 héroes vencieron todo en modo HARD', '#FEF08A');
      } else {
        // === NORMAL ENDING: MOM RESCUED + ALL 3 HEROES + HARD MODE UNLOCKED! ===
        const sky = ctx.createLinearGradient(0, offsetY, 0, offsetY + GROUND_Y);
        sky.addColorStop(0, '#2563EB');
        sky.addColorStop(0.55, '#60A5FA');
        sky.addColorStop(1, '#FEF3C7');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, viewW, viewH);

        ctx.fillStyle = '#6B4423';
        ctx.fillRect(0, offsetY + GROUND_Y, viewW, viewH - (offsetY + GROUND_Y) + 12);

        ctx.translate(offsetX, offsetY);

        // Meadow hills & grass
        ctx.fillStyle = '#84CC16';
        ctx.beginPath();
        ctx.moveTo(-250, GROUND_Y);
        ctx.quadraticCurveTo(240, 320, 520, 378);
        ctx.quadraticCurveTo(800, 310, 1250, GROUND_Y);
        ctx.lineTo(1250, GROUND_Y + 40);
        ctx.lineTo(-250, GROUND_Y + 40);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#65A30D';
        ctx.fillRect(-250, GROUND_Y - 12, VIRTUAL_W + 500, 30);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-250, GROUND_Y - 12);
        ctx.lineTo(VIRTUAL_W + 250, GROUND_Y - 12);
        ctx.stroke();

        // Falling celebration confetti
        for (const c of confetti) {
          c.y += c.vy * dt;
          c.x += Math.sin(elapsed * 2 + c.rot) * 18 * dt;
          if (c.y > GROUND_Y + 20) c.y = -20;
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate(c.rot + elapsed * 3);
          ctx.fillStyle = c.color;
          ctx.fillRect(-c.size / 2, -c.size / 3, c.size, c.size * 0.66);
          ctx.restore();
        }

        // All 3 Heroes + Rescued Mom cheering together!
        const hop = Math.abs(Math.sin(elapsed * 5)) * 12;
        drawCapibara(230, GROUND_Y - 34 - hop * 0.6, elapsed, 0.9);
        drawBorrego(400, GROUND_Y - 34 - hop, elapsed, 0.9);
        drawBorrego(510, GROUND_Y - 44 - hop * 0.4, elapsed, 1.06, true);
        drawCheems(695, GROUND_Y - 34 - hop * 0.75, elapsed, 0.9);

        // Floating love hearts between Borrego and Mom
        for (let i = 0; i < 4; i++) {
          const ht = (elapsed * 0.7 + i * 0.25) % 1;
          ctx.globalAlpha = Math.sin(ht * Math.PI);
          drawHeart(455 + Math.sin(elapsed * 3 + i) * 22, GROUND_Y - 88 - ht * 72, 0.85, '#FB7185');
        }
        ctx.globalAlpha = 1;

        drawSkyTitle('¡MAMÁ RESCATADA!', 'Los 3 héroes juntos · ¡MODO HARD desbloqueado!', '#FDE047');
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
  }, [isTrueEnding]);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#2A1F16] select-none">
      <canvas ref={canvasRef} className="block h-full w-full" />

      <div
        className={`fixed inset-x-0 z-10 flex items-center justify-center gap-3 px-4 ${
          isCompactLandscape
            ? 'bottom-[max(4.75rem,calc(env(safe-area-inset-bottom)+4rem))]'
            : 'bottom-[max(5.25rem,calc(env(safe-area-inset-bottom)+4.5rem))]'
        }`}
      >
        {!isTrueEnding && onStartHardMode && (
          <button
            type="button"
            onClick={onStartHardMode}
            className={`flex items-center gap-2 rounded-2xl border-[3px] border-[#3B2414] bg-gradient-to-b from-red-500 to-rose-700 font-display font-bold text-white game-btn-shadow whitespace-nowrap ${
              isCompactLandscape ? 'px-4 py-1.5 text-sm' : 'px-5 py-2.5 text-base'
            }`}
          >
            <Flame className="h-4 w-4 fill-yellow-300 text-yellow-200" />
            Jugar Modo Hard
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className={`flex items-center gap-2 rounded-2xl border-[3px] border-[#3B2414] bg-[#FFF8E7] font-display font-bold text-[#3B2414] shadow-[0_4px_0_#3b2414] whitespace-nowrap active:translate-y-0.5 ${
            isCompactLandscape ? 'px-4 py-1.5 text-sm' : 'px-5 py-2.5 text-base'
          }`}
        >
          <Home className="h-4 w-4" />
          Volver al menú
        </button>
      </div>
    </div>
  );
};
