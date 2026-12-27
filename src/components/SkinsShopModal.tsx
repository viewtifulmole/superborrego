import React, { useEffect, useRef, useState } from 'react';
import { Check, Coins, Home, Lock, ShoppingBag } from 'lucide-react';
import { HERO_META } from '../game/data';
import { drawPlayer } from '../game/renderer';
import { buildPreviewPlayer } from '../game/skinRenderer';
import { drawSkinProjectile } from '../game/skinProjectiles';
import { DEFAULT_SKIN_ID, getSkinsForHero, type HeroSkin } from '../game/skins';
import type { HeroId, SaveData } from '../game/types';

interface SkinsShopModalProps {
  initialHero: HeroId;
  save: SaveData | null;
  totalCoins: number;
  unlockedCapibara: boolean;
  unlockedCheems: boolean;
  isCompactLandscape: boolean;
  onClose: () => void;
  onPurchase: (skinId: string) => boolean;
  onEquip: (hero: HeroId, skinId: string) => boolean;
}

const SkinPreviewCanvas: React.FC<{
  hero: HeroId;
  skinId: string;
  bgGradient: [string, string];
  pixelated?: boolean;
}> = ({ hero, skinId, bgGradient, pixelated }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Subtle gradient card backdrop
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, bgGradient[0]);
      grad.addColorStop(1, bgGradient[1]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Soft ground strip
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, canvas.height - 14, canvas.width, 14);

      const preview = buildPreviewPlayer(hero, skinId);
      preview.x = 46;
      preview.y = 54 + Math.sin(t * 3.8) * 3.2;
      preview.legCycle = t * 5;
      preview.grounded = false;

      ctx.save();
      ctx.imageSmoothingEnabled = !pixelated;
      ctx.translate(preview.x, preview.y);
      ctx.scale(0.84, 0.84);
      ctx.translate(-preview.x, -preview.y);
      drawPlayer(ctx, preview, t);
      ctx.restore();

      // Live preview of the skin's custom projectile flying out!
      const shotPhase = (t * 0.85) % 1;
      const sx = 78 + shotPhase * 48;
      const sy = 50 + Math.sin(t * 3.8) * 2.2;
      ctx.save();
      ctx.globalAlpha = shotPhase > 0.82 ? Math.max(0, (1 - shotPhase) / 0.18) : 1;
      ctx.translate(sx, sy);
      const demoProj = {
        id: 1,
        owner: 'player' as const,
        kind: 'spit' as const,
        shotStyle: 'spiky' as const,
        x: sx,
        y: sy,
        vx: 600,
        vy: 0,
        r: 9,
        damage: 1,
        life: 1,
        parried: false,
        skinId,
      };
      if (!drawSkinProjectile(ctx, demoProj, t)) {
        // Default blue comic spit droplet for classic look
        ctx.fillStyle = '#38BDF8';
        ctx.strokeStyle = '#24140B';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 10, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [hero, skinId, bgGradient, pixelated]);

  return (
    <canvas
      ref={canvasRef}
      width={120}
      height={92}
      className="h-[74px] w-full rounded-xl border-2 border-[#3B2414]/40 object-cover sm:h-[86px]"
      style={pixelated ? { imageRendering: 'pixelated' } : undefined}
    />
  );
};

export const SkinsShopModal: React.FC<SkinsShopModalProps> = ({
  initialHero,
  save,
  totalCoins,
  unlockedCapibara,
  unlockedCheems,
  isCompactLandscape,
  onClose,
  onPurchase,
  onEquip,
}) => {
  const [tabHero, setTabHero] = useState<HeroId>(initialHero);
  const [feedback, setFeedback] = useState<string | null>(null);
  const heroIds: HeroId[] = ['borrego', 'capibara', 'cheems'];

  const isHeroUnlocked = (id: HeroId) =>
    id === 'borrego' ? true : id === 'capibara' ? unlockedCapibara : unlockedCheems;

  const ownedSkins = save?.ownedSkins ?? [];
  const equippedId = save?.selectedSkins?.[tabHero] ?? DEFAULT_SKIN_ID;
  const skins = getSkinsForHero(tabHero);
  const ownedForHero = skins.filter((s) => ownedSkins.includes(s.id)).length;

  const handleAction = (skin: HeroSkin) => {
    if (ownedSkins.includes(skin.id)) {
      const ok = onEquip(tabHero, skin.id);
      if (ok) {
        setFeedback(`¡Equipada: ${skin.name}!`);
        window.setTimeout(() => setFeedback(null), 1600);
      }
      return;
    }
    if (totalCoins < skin.price) {
      setFeedback(`Te faltan ${skin.price - totalCoins} monedas`);
      window.setTimeout(() => setFeedback(null), 1800);
      return;
    }
    const ok = onPurchase(skin.id);
    if (ok) {
      setFeedback(`¡Comprada y equipada: ${skin.name}!`);
      window.setTimeout(() => setFeedback(null), 2000);
    }
  };

  const handleEquipClassic = () => {
    onEquip(tabHero, DEFAULT_SKIN_ID);
    setFeedback('Skin clásica equipada');
    window.setTimeout(() => setFeedback(null), 1500);
  };

  return (
    <div
      className={`fixed inset-0 z-30 flex items-center justify-center bg-[#2A1F16]/55 backdrop-blur-[2px] ${
        isCompactLandscape
          ? 'px-3 pt-2 pb-[max(4rem,calc(env(safe-area-inset-bottom)+3.5rem))]'
          : 'p-3 pb-[max(4.25rem,calc(env(safe-area-inset-bottom)+3.75rem))] sm:p-6 sm:pb-16'
      }`}
    >
      <div
        className={`flex max-h-full w-full max-w-4xl flex-col rounded-3xl border-4 border-[#3B2414] bg-[#FFF8E7] shadow-[0_10px_0_#3b2414] ${
          isCompactLandscape ? 'p-3' : 'p-4 sm:p-6'
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between gap-2 border-b-2 border-[#3B2414]/15 ${
            isCompactLandscape ? 'pb-2' : 'pb-3'
          }`}
        >
          <div className="min-w-0">
            <h2
              className={`flex items-center gap-2 font-display font-bold leading-tight text-[#3B2414] ${
                isCompactLandscape ? 'text-xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              <ShoppingBag className={`${isCompactLandscape ? 'h-5 w-5' : 'h-6 w-6'} text-amber-600`} />
              Tienda de Skins
            </h2>
            {!isCompactLandscape && (
              <p className="text-xs font-medium text-[#7A5230] sm:text-sm">
                10 skins únicas por personaje ({ownedForHero}/10 desbloqueadas para {HERO_META[tabHero].shortName})
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <div
              className={`flex items-center gap-1.5 rounded-xl border-2 border-[#3B2414] bg-amber-200 font-extrabold text-[#3B2414] tabular-nums shadow-[0_2px_0_#3b2414] ${
                isCompactLandscape ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm'
              }`}
            >
              <Coins className="h-4 w-4 text-yellow-600" />
              {totalCoins}
            </div>
            <button
              type="button"
              onClick={onClose}
              className={`flex items-center gap-1.5 rounded-xl border-2 border-[#3B2414] bg-white font-bold text-[#3B2414] shadow-[0_3px_0_#3b2414] whitespace-nowrap ${
                isCompactLandscape ? 'px-3 py-1 text-xs' : 'px-3.5 py-2 text-sm'
              }`}
            >
              <Home className="h-4 w-4" />
              Menú
            </button>
          </div>
        </div>

        {/* Hero tabs + feedback pill */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 ${
            isCompactLandscape ? 'mt-2' : 'mt-3'
          }`}
        >
          <div className="flex flex-wrap items-center gap-2">
            {heroIds.map((id) => {
              const unlocked = isHeroUnlocked(id);
              const selected = tabHero === id;
              const heroOwned = getSkinsForHero(id).filter((s) => ownedSkins.includes(s.id)).length;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTabHero(id)}
                  className={`flex items-center gap-1.5 rounded-xl border-2 border-[#3B2414] font-bold whitespace-nowrap ${
                    isCompactLandscape ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-1.5 text-xs sm:text-sm'
                  } ${
                    selected
                      ? 'bg-amber-300 text-[#3B2414] shadow-[0_3px_0_#3b2414]'
                      : 'bg-white text-[#3B2414] hover:bg-amber-50'
                  }`}
                >
                  {!unlocked && <Lock className="h-3 w-3 opacity-60" />}
                  <span>{HERO_META[id].shortName}</span>
                  <span className="text-[10px] opacity-80 tabular-nums">{heroOwned}/10</span>
                </button>
              );
            })}
          </div>
          {feedback && (
            <span className="rounded-xl border-2 border-[#3B2414] bg-emerald-300 px-3 py-1 text-xs font-extrabold text-[#3B2414]">
              {feedback}
            </span>
          )}
        </div>

        {/* Skin cards grid (Classic + 10 unique skins) */}
        <div
          className={`grid grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4 ${
            isCompactLandscape ? 'mt-2' : 'mt-3.5'
          }`}
        >
          {/* Classic default skin */}
          <div
            className={`flex flex-col justify-between rounded-2xl border-[3px] p-2 ${
              equippedId === DEFAULT_SKIN_ID
                ? 'border-emerald-600 bg-emerald-50 shadow-[0_3px_0_#059669]'
                : 'border-[#3B2414] bg-white shadow-[0_3px_0_#3b2414]'
            }`}
          >
            <SkinPreviewCanvas
              hero={tabHero}
              skinId={DEFAULT_SKIN_ID}
              bgGradient={['#38BDF8', '#86EFAC']}
            />
            <div className="mt-1.5">
              <div className="flex items-center justify-between gap-1">
                <h3 className="font-display text-sm font-bold leading-tight text-[#3B2414]">
                  Clásico
                </h3>
                <span className="rounded bg-stone-200 px-1.5 py-0.5 text-[9px] font-extrabold text-[#5C3A21]">
                  BASE
                </span>
              </div>
              <p className="text-[10px] font-medium text-[#6B4423]">Aspecto original</p>
            </div>
            <button
              type="button"
              disabled={equippedId === DEFAULT_SKIN_ID}
              onClick={handleEquipClassic}
              className={`mt-2 flex w-full items-center justify-center gap-1 rounded-xl border-2 border-[#3B2414] py-1 text-xs font-extrabold ${
                equippedId === DEFAULT_SKIN_ID
                  ? 'bg-emerald-400 text-[#3B2414]'
                  : 'bg-amber-200 text-[#3B2414] hover:bg-amber-300'
              }`}
            >
              {equippedId === DEFAULT_SKIN_ID ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Equipada
                </>
              ) : (
                'Equipar'
              )}
            </button>
          </div>

          {/* 10 unique purchasable skins */}
          {skins.map((skin) => {
            const owned = ownedSkins.includes(skin.id);
            const equipped = equippedId === skin.id;
            const canAfford = totalCoins >= skin.price;

            return (
              <div
                key={skin.id}
                className={`flex flex-col justify-between rounded-2xl border-[3px] p-2 ${
                  equipped
                    ? 'border-emerald-600 bg-emerald-50 shadow-[0_3px_0_#059669]'
                    : owned
                      ? 'border-[#3B2414] bg-amber-50/70 shadow-[0_3px_0_#3b2414]'
                      : 'border-[#3B2414] bg-white shadow-[0_3px_0_#3b2414]'
                }`}
              >
                <SkinPreviewCanvas
                  hero={tabHero}
                  skinId={skin.id}
                  bgGradient={skin.bgGradient}
                  pixelated={skin.pixelated}
                />
                <div className="mt-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <h3 className="truncate font-display text-sm font-bold leading-tight text-[#3B2414]">
                      {skin.name}
                    </h3>
                    <span
                      className="shrink-0 rounded px-1.5 py-0.5 text-[9px] font-extrabold text-white"
                      style={{ backgroundColor: skin.accentColor }}
                    >
                      {skin.tag}
                    </span>
                  </div>
                  <p className="line-clamp-1 text-[10px] font-medium text-[#6B4423]">
                    {skin.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={equipped}
                  onClick={() => handleAction(skin)}
                  className={`mt-2 flex w-full items-center justify-center gap-1 rounded-xl border-2 border-[#3B2414] py-1 text-xs font-extrabold tabular-nums ${
                    equipped
                      ? 'bg-emerald-400 text-[#3B2414]'
                      : owned
                        ? 'bg-amber-200 text-[#3B2414] hover:bg-amber-300'
                        : canAfford
                          ? 'bg-gradient-to-b from-lime-400 to-green-600 text-white active:translate-y-0.5'
                          : 'bg-stone-200 text-stone-500'
                  }`}
                >
                  {equipped ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Equipada
                    </>
                  ) : owned ? (
                    'Equipar'
                  ) : (
                    <>
                      <Coins className={`h-3.5 w-3.5 ${canAfford ? 'text-yellow-200' : 'text-stone-400'}`} />
                      {skin.price}
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
