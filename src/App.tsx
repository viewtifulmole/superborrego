import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Coins,
  Droplet,
  Flame,
  Heart,
  Home,
  Infinity as InfinityIcon,
  Lock,
  Map,
  Maximize2,
  Minimize2,
  Music,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Skull,
  Smartphone,
  Sparkles,
  Star,
  Syringe,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { PWAInstallButton } from './components/PWAInstallButton';
import { BOSSES, getHeroPhases, getLevelsForHero, HERO_META } from './game/data';
import { SuperBorregoEngine } from './game/engine';
import type { HeroId, HudSnapshot, LevelId, SaveData } from './game/types';
import { useMobileOrientation } from './hooks/useMobileOrientation';

const HERO_ART_SRC = '/assets/aistudio/Gemini_Generated_Image_0f0fcc2e928d1974_4ef371ef.jpeg';

const INITIAL_HUD: HudSnapshot = {
  screen: 'TITLE_MENU',
  mode: 'STORY',
  hero: 'borrego',
  unlockedCapibara: false,
  unlockedCheems: false,
  newlyUnlockedHero: null,
  levelId: 'meadow',
  levelIndex: 1,
  levelName: 'La Pradera',
  score: 0,
  bestScore: 0,
  coinsRun: 0,
  totalCoins: 0,
  hearts: 3,
  maxHearts: 3,
  phase: 1,
  phaseName: 'Borrego Bebé',
  syringesInPhase: 0,
  syringesNeeded: 1,
  totalSyringes: 0,
  spitAmmo: 6,
  maxSpitAmmo: 16,
  ramReadyPct: 100,
  ramActive: false,
  parryNearby: false,
  parriesCount: 0,
  parryStreak: 0,
  mutantActive: false,
  mutantTimer: 0,
  canBreakCrates: false,
  canBreakSacks: false,
  combo: 1,
  comboTimerPct: 0,
  cloverActive: false,
  magnetActive: false,
  shieldActive: false,
  progressPct: 0,
  distance: 0,
  distanceGoal: 2400,
  smashedCount: 0,
  enemiesDefeated: 0,
  bossActive: false,
  bossName: '',
  bossHp: 0,
  bossMaxHp: 1,
  bossPhase: 1,
  bossDefeated: false,
  starsEarned: 0,
  bannerText: null,
  bannerSub: null,
  bannerColor: '#FACC15',
  soundOn: true,
  musicOn: true,
  isNewBest: false,
};

function formatScore(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(4, '0');
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<SuperBorregoEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [save, setSave] = useState<SaveData | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [allowPortrait, setAllowPortrait] = useState(false);
  const [rotateHint, setRotateHint] = useState<string | null>(null);
  const autoPausedByPortraitRef = useRef(false);
  const orientation = useMobileOrientation();
  const showRotateOverlay = orientation.isMobile && orientation.isPortrait && !allowPortrait;

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Reset manual rotate hint when the player rotates to landscape
  useEffect(() => {
    if (!orientation.isPortrait) {
      setRotateHint(null);
    }
  }, [orientation.isPortrait]);

  // Auto-pause while the rotate prompt is covering active gameplay
  useEffect(() => {
    if (showRotateOverlay && hud.screen === 'PLAYING') {
      autoPausedByPortraitRef.current = true;
      engineRef.current?.setPaused(true);
    } else if (!showRotateOverlay && autoPausedByPortraitRef.current) {
      autoPausedByPortraitRef.current = false;
      if (hud.screen === 'PAUSED') {
        engineRef.current?.setPaused(false);
      }
    }
  }, [showRotateOverlay, hud.screen]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new SuperBorregoEngine(canvas, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;
    setSave(engine.getSaveData());

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  // Refresh saved data snapshot when entering menus
  useEffect(() => {
    if (
      engineRef.current &&
      (hud.screen === 'LEVEL_SELECT' ||
        hud.screen === 'TITLE_MENU' ||
        hud.screen === 'LEVEL_COMPLETE' ||
        hud.screen === 'GAME_OVER')
    ) {
      setSave(engineRef.current.getSaveData());
    }
  }, [hud.screen]);

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine) return;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (hud.screen === 'PLAYING') engine.jump();
        else if (hud.screen === 'TITLE_MENU') engine.startRun(hud.levelId, 'STORY');
      } else if (
        e.code === 'ShiftLeft' ||
        e.code === 'ShiftRight' ||
        e.code === 'KeyE' ||
        e.code === 'KeyD' ||
        e.code === 'ArrowRight'
      ) {
        e.preventDefault();
        if (hud.screen === 'PLAYING') engine.ram();
      } else if (
        e.code === 'KeyF' ||
        e.code === 'KeyX' ||
        e.code === 'KeyZ' ||
        e.code === 'KeyJ'
      ) {
        e.preventDefault();
        if (hud.screen === 'PLAYING') engine.spit();
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        if (hud.screen === 'PLAYING' || hud.screen === 'PAUSED') {
          engine.togglePause();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hud.screen, hud.levelId]);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (hud.screen !== 'PLAYING') return;
    if (e.button === 2) {
      e.preventDefault();
      engineRef.current?.spit();
      return;
    }
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    engineRef.current?.jump();
  };

  const startWithMobileLandscape = (levelId: LevelId, mode: 'STORY' | 'ENDLESS') => {
    if (orientation.isMobile && (orientation.isPortrait || !orientation.isFullscreen)) {
      void orientation.tryLockLandscape();
    }
    engineRef.current?.startRun(levelId, mode);
  };

  const handlePlayLevel = (levelId: LevelId) => {
    startWithMobileLandscape(levelId, 'STORY');
  };

  const handleRequestLandscape = async () => {
    const locked = await orientation.tryLockLandscape();
    if (!locked && window.innerHeight > window.innerWidth) {
      setRotateHint('Si tu teléfono no giró solo, activa el giro automático y voltéalo horizontal.');
    } else {
      setRotateHint(null);
    }
  };

  const heroIds: HeroId[] = ['borrego', 'capibara', 'cheems'];
  const isHeroUnlocked = (id: HeroId) =>
    id === 'borrego' ? true : id === 'capibara' ? hud.unlockedCapibara : hud.unlockedCheems;
  const activeHeroMeta = HERO_META[hud.hero];
  const heroLevels = getLevelsForHero(hud.hero);
  const heroPhases = getHeroPhases(hud.hero);
  const bossHpPct = hud.bossMaxHp > 0 ? Math.max(0, Math.round((hud.bossHp / hud.bossMaxHp) * 100)) : 0;

  return (
    <div
      className="relative h-dvh w-screen overflow-hidden bg-[#2A1F16]"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Live Game Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        className="block h-full w-full cursor-pointer touch-none"
      />

      {/* ACTIVE GAMEPLAY HUD */}
      {hud.screen === 'PLAYING' && (
        <>
          <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between gap-2 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] pt-[max(0.5rem,env(safe-area-inset-top))] sm:pl-[max(1.25rem,env(safe-area-inset-left))] sm:pr-[max(1.25rem,env(safe-area-inset-right))] sm:pt-[max(0.75rem,env(safe-area-inset-top))]">
            {/* Left: Hearts + Best Score + Coins */}
            <div className="flex flex-col gap-0.5 sm:gap-1">
              <div className="flex items-center gap-0.5 sm:gap-1" aria-label={`Vidas: ${hud.hearts} de ${hud.maxHearts}`}>
                {Array.from({ length: hud.maxHearts }).map((_, idx) => (
                  <Heart
                    key={idx}
                    className={`drop-shadow-[0_2px_0_#3b2414] ${
                      orientation.isCompactLandscape ? 'h-4 w-4' : 'h-5 w-5 sm:h-6 sm:w-6'
                    } ${
                      idx < hud.hearts
                        ? 'fill-red-500 text-[#3B2414]'
                        : 'fill-stone-800/45 text-[#3B2414]/60'
                    }`}
                    strokeWidth={2.5}
                  />
                ))}
              </div>
              <div className={`flex items-center gap-1.5 font-bold tracking-wide text-amber-100 text-outline-sm tabular-nums ${orientation.isCompactLandscape ? 'text-[10px]' : 'text-xs sm:text-sm'}`}>
                <span className="flex items-center gap-1">
                  <Coins className="h-3.5 w-3.5 text-yellow-300 sm:h-4 sm:w-4" />
                  {hud.coinsRun}
                </span>
                <span aria-hidden="true">·</span>
                <span>RÉC: {formatScore(hud.bestScore)}</span>
              </div>
            </div>

            {/* Center: Score + Level Progress + Active Buffs */}
            <div className="flex flex-col items-center">
              <div className={`font-display leading-none font-bold tracking-wider text-white text-outline-dark tabular-nums ${orientation.isCompactLandscape ? 'text-xl' : 'text-2xl sm:text-4xl'}`}>
                <span className="hidden sm:inline">PUNTOS: </span>
                <span className="text-yellow-300">{formatScore(hud.score)}</span>
              </div>
              <div className="mt-1 flex items-center gap-1.5 sm:mt-1.5 sm:gap-2">
                <span className="text-[10px] font-bold text-white text-outline-sm sm:text-xs whitespace-nowrap">
                  {hud.mode === 'ENDLESS' ? hud.levelName : `N${hud.levelIndex} · ${hud.levelName}`}
                </span>
                <div className="h-2 w-16 overflow-hidden rounded-full border-2 border-[#3B2414] bg-stone-900/55 sm:h-2.5 sm:w-36">
                  <div
                    className="h-full bg-gradient-to-r from-lime-400 to-yellow-300 transition-all duration-150"
                    style={{ width: `${hud.progressPct}%` }}
                  />
                </div>
              </div>
              {(hud.combo > 1 || hud.cloverActive || hud.magnetActive || hud.shieldActive) && (
                <div className="mt-0.5 flex items-center gap-2 text-[10px] font-extrabold text-outline-sm sm:mt-1 sm:text-xs">
                  {hud.combo > 1 && <span className="text-amber-300 tabular-nums">Racha x{hud.combo}</span>}
                  {hud.cloverActive && <span className="text-emerald-300">Suerte x2</span>}
                  {hud.magnetActive && <span className="text-sky-300">Imán</span>}
                  {hud.shieldActive && <span className="text-yellow-200">Escudo</span>}
                </div>
              )}
            </div>

            {/* Right: Evolution Phase Meter + Pause / Audio / Fullscreen */}
            <div className="flex flex-col items-end gap-1 sm:gap-1.5">
              <div className="flex items-center gap-1 pointer-events-auto sm:gap-1.5">
                {orientation.isMobile && (
                  <button
                    type="button"
                    onClick={() => void orientation.toggleFullscreen()}
                    aria-label={orientation.isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa horizontal'}
                    className={`flex items-center justify-center rounded-xl border-2 border-[#3B2414] bg-amber-100/95 text-[#3B2414] shadow-[0_3px_0_#3b2414] transition-transform active:translate-y-0.5 ${
                      orientation.isCompactLandscape ? 'h-8 w-8' : 'h-9 w-9 sm:h-10 sm:w-10'
                    }`}
                  >
                    {orientation.isFullscreen ? (
                      <Minimize2 className="h-4 w-4 sm:h-5 sm:w-5" />
                    ) : (
                      <Maximize2 className="h-4 w-4 sm:h-5 sm:w-5" />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => engineRef.current?.toggleSound()}
                  aria-label={hud.soundOn ? 'Silenciar sonido' : 'Activar sonido'}
                  className={`flex items-center justify-center rounded-xl border-2 border-[#3B2414] bg-amber-100/95 text-[#3B2414] shadow-[0_3px_0_#3b2414] transition-transform active:translate-y-0.5 ${
                    orientation.isCompactLandscape ? 'h-8 w-8' : 'h-9 w-9 sm:h-10 sm:w-10'
                  }`}
                >
                  {hud.soundOn ? <Volume2 className="h-4 w-4 sm:h-5 sm:w-5" /> : <VolumeX className="h-4 w-4 sm:h-5 sm:w-5" />}
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.togglePause()}
                  aria-label="Pausar juego"
                  className={`flex items-center justify-center rounded-xl border-2 border-[#3B2414] bg-amber-100/95 text-[#3B2414] shadow-[0_3px_0_#3b2414] transition-transform active:translate-y-0.5 ${
                    orientation.isCompactLandscape ? 'h-8 w-8' : 'h-9 w-9 sm:h-10 sm:w-10'
                  }`}
                >
                  <Pause className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>
              </div>
              <div className="flex flex-col items-end gap-0.5">
                <div className="flex items-center gap-1 text-[11px] font-bold text-white text-outline-sm sm:text-xs whitespace-nowrap">
                  {hud.mutantActive ? (
                    <>
                      <Flame className="h-3.5 w-3.5 fill-orange-400 text-yellow-200" />
                      <span className="text-orange-300">
                        {activeHeroMeta.mutantName} · {hud.mutantTimer.toFixed(1)}s
                      </span>
                    </>
                  ) : (
                    <>
                      <Syringe className="h-3.5 w-3.5 text-emerald-300" />
                      <span>
                        Fase {hud.phase}/5 · {hud.phaseName}
                      </span>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-2 text-[11px] font-bold text-sky-200 text-outline-sm tabular-nums sm:text-xs">
                  <span className="flex items-center gap-1">
                    {hud.mutantActive ? (
                      <>
                        <Flame className="h-3.5 w-3.5 fill-orange-400 text-yellow-300" />
                        <span className="text-yellow-200">∞</span>
                      </>
                    ) : (
                      <>
                        <Droplet className="h-3.5 w-3.5 fill-sky-300 text-sky-200" />
                        {hud.spitAmmo}/{hud.maxSpitAmmo}
                      </>
                    )}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="flex items-center gap-0.5" title="Racha de parrys para Borregomutado">
                    {[0, 1, 2].map((idx) => (
                      <Flame
                        key={idx}
                        className={`h-3.5 w-3.5 ${
                          hud.mutantActive || idx < hud.parryStreak
                            ? 'fill-pink-400 text-yellow-200'
                            : 'fill-stone-800/60 text-stone-400/60'
                        }`}
                      />
                    ))}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* BORREGOMUTADO 10s POWER BAR */}
          {hud.mutantActive && (
            <div
              className={`pointer-events-none fixed inset-x-0 z-20 flex flex-col items-center px-4 ${
                orientation.isCompactLandscape ? 'top-[58px]' : 'top-[72px] sm:top-[82px]'
              }`}
            >
              <div className="flex w-full max-w-xs flex-col gap-0.5">
                <div className="flex items-center justify-between text-[11px] font-extrabold tracking-wide text-yellow-200 text-outline-sm sm:text-xs">
                  <span className="flex items-center gap-1">
                    <Flame className="h-3.5 w-3.5 fill-orange-400 text-yellow-200" />
                    {activeHeroMeta.mutantName}
                  </span>
                  <span className="tabular-nums">{hud.mutantTimer.toFixed(1)}s</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full border-2 border-[#3B2414] bg-stone-900/80 shadow-[0_2px_0_#3b2414] sm:h-3">
                  <div
                    className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-yellow-300 transition-all duration-100"
                    style={{ width: `${Math.min(100, (hud.mutantTimer / 10) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* BOSS HEALTH BAR */}
          {hud.bossActive && !hud.bossDefeated && (
            <div
              className={`pointer-events-none fixed inset-x-0 z-20 flex flex-col items-center px-4 ${
                hud.mutantActive
                  ? orientation.isCompactLandscape
                    ? 'top-[90px]'
                    : 'top-[108px] sm:top-[118px]'
                  : orientation.isCompactLandscape
                    ? 'top-[58px]'
                    : 'top-[74px] sm:top-[84px]'
              }`}
            >
              <div className="flex w-full max-w-md flex-col gap-1">
                <div className="flex items-center justify-between text-xs font-extrabold tracking-wide text-white text-outline-sm sm:text-sm">
                  <span className="flex items-center gap-1.5">
                    <Skull className="h-4 w-4 text-red-400" />
                    {hud.bossName}
                    {hud.bossPhase === 2 && <span className="text-red-300">· FURIA</span>}
                  </span>
                  <span className="tabular-nums text-yellow-200">
                    {hud.bossHp}/{hud.bossMaxHp}
                  </span>
                </div>
                <div className="h-3.5 w-full overflow-hidden rounded-full border-[3px] border-[#3B2414] bg-stone-900/80 shadow-[0_3px_0_#3b2414] sm:h-4">
                  <div
                    className={`h-full transition-all duration-150 ${
                      hud.bossPhase === 2
                        ? 'bg-gradient-to-r from-red-600 via-orange-500 to-yellow-300'
                        : 'bg-gradient-to-r from-rose-500 to-amber-400'
                    }`}
                    style={{ width: `${bossHpPct}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Center Celebration Banner (Evolution / Level Start / New World) */}
          {hud.bannerText && (
            <div className={`pointer-events-none fixed inset-x-0 z-30 flex flex-col items-center px-4 text-center ${orientation.isCompactLandscape ? 'top-16' : 'top-24 sm:top-28'}`}>
              <div
                className={`font-display font-bold tracking-wide text-outline-dark ${orientation.isCompactLandscape ? 'text-xl' : 'text-2xl sm:text-4xl'}`}
                style={{ color: hud.bannerColor }}
              >
                {hud.bannerText}
              </div>
              {hud.bannerSub && (
                <div className="mt-0.5 text-xs font-extrabold tracking-wide text-white text-outline-sm sm:text-sm">
                  {hud.bannerSub}
                </div>
              )}
            </div>
          )}

          {/* Tactile Touch Controls (Raised above bottom-right hosting badges + safe-area insets) */}
          <div
            className={`pointer-events-none fixed inset-x-0 z-20 flex items-end justify-between pl-[max(0.9rem,env(safe-area-inset-left))] pr-[max(0.9rem,env(safe-area-inset-right))] sm:pl-[max(1.75rem,env(safe-area-inset-left))] sm:pr-[max(1.75rem,env(safe-area-inset-right))] ${
              orientation.isPortrait
                ? 'bottom-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.5rem))]'
                : orientation.isCompactLandscape
                  ? 'bottom-[max(3.85rem,calc(env(safe-area-inset-bottom)+3.35rem))]'
                  : 'bottom-[max(4.5rem,calc(env(safe-area-inset-bottom)+3.75rem))] sm:bottom-[max(4.75rem,calc(env(safe-area-inset-bottom)+3.75rem))]'
            }`}
          >
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                engineRef.current?.jump();
              }}
              className={`pointer-events-auto flex flex-col items-center justify-center rounded-2xl border-[3px] border-[#3B2414] bg-gradient-to-b from-sky-300 to-sky-500 text-white game-btn-shadow transition-transform ${
                orientation.isPortrait ? 'h-22 w-22' : orientation.isCompactLandscape ? 'h-16 w-16' : 'h-18 w-18 sm:h-20 sm:w-20'
              }`}
              aria-label="Saltar"
            >
              <ArrowUp className={`${orientation.isPortrait ? 'h-9 w-9' : 'h-7 w-7 sm:h-8 sm:w-8'} drop-shadow-[0_2px_0_#3b2414]`} strokeWidth={3} />
              <span className="font-display text-[11px] font-bold tracking-wide text-outline-sm leading-none">
                SALTAR
              </span>
            </button>

            <div className="pointer-events-auto flex items-end gap-2.5 sm:gap-3">
              {/* ESCUPIR / FUEGO (Unlimited fire blasts while Borregomutado!) */}
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  engineRef.current?.spit();
                }}
                className={`relative flex flex-col items-center justify-center rounded-2xl border-[3px] border-[#3B2414] text-white game-btn-shadow transition-transform ${
                  orientation.isPortrait
                    ? 'h-20 w-20'
                    : orientation.isCompactLandscape
                      ? 'h-14 w-14'
                      : 'h-16 w-16 sm:h-18 sm:w-18'
                } ${
                  hud.mutantActive
                    ? 'scale-105 bg-gradient-to-b from-yellow-300 via-orange-500 to-red-600 ring-2 ring-yellow-200'
                    : hud.spitAmmo > 0
                      ? hud.phase >= 4
                        ? 'bg-gradient-to-b from-yellow-300 to-amber-500'
                        : 'bg-gradient-to-b from-cyan-300 to-teal-500'
                      : 'bg-stone-600/80 opacity-80'
                }`}
                aria-label={hud.mutantActive ? 'Lanzar fuego' : 'Escupir'}
              >
                {hud.mutantActive ? (
                  <Flame className={`${orientation.isCompactLandscape ? 'h-5 w-5' : 'h-6 w-6'} fill-yellow-200 drop-shadow-[0_2px_0_#3b2414]`} strokeWidth={2.5} />
                ) : (
                  <Droplet className={`${orientation.isCompactLandscape ? 'h-5 w-5' : 'h-6 w-6'} fill-white drop-shadow-[0_2px_0_#3b2414]`} strokeWidth={2.5} />
                )}
                <span className="font-display text-[10px] font-bold tracking-wide text-outline-sm leading-none">
                  {hud.mutantActive ? 'FUEGO' : 'ESCUPIR'}
                </span>
                <span className="absolute -top-2 -right-2 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-[#3B2414] bg-white px-1 font-display text-xs font-bold text-[#3B2414] tabular-nums">
                  {hud.mutantActive ? '∞' : hud.spitAmmo}
                </span>
              </button>

              {/* EMBESTIR / PARRY (Lights up HOT PINK when a parry orb is close!) */}
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  engineRef.current?.ram();
                }}
                disabled={!hud.parryNearby && hud.ramReadyPct < 100}
                className={`relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border-[3px] border-[#3B2414] text-white game-btn-shadow transition-transform ${
                  orientation.isPortrait
                    ? 'h-22 w-22'
                    : orientation.isCompactLandscape
                      ? 'h-16 w-16'
                      : 'h-18 w-18 sm:h-20 sm:w-20'
                } ${
                  hud.parryNearby
                    ? 'scale-110 bg-gradient-to-b from-pink-400 via-fuchsia-500 to-pink-600 ring-4 ring-white/85'
                    : hud.ramReadyPct >= 100
                      ? hud.phase >= 4
                        ? 'bg-gradient-to-b from-yellow-300 via-amber-400 to-orange-500'
                        : 'bg-gradient-to-b from-emerald-300 to-emerald-500'
                      : 'bg-stone-600/80 opacity-85'
                }`}
                aria-label="Embestir o Parry"
              >
                {!hud.parryNearby && (
                  <div
                    className="absolute inset-x-0 bottom-0 bg-amber-400/45 transition-all duration-100"
                    style={{ height: `${hud.ramReadyPct}%` }}
                  />
                )}
                <Zap
                  className="relative z-10 h-7 w-7 fill-white drop-shadow-[0_2px_0_#3b2414]"
                  strokeWidth={2.5}
                />
                <span className="relative z-10 font-display text-[10px] font-bold tracking-wide text-outline-sm leading-none">
                  {hud.parryNearby
                    ? '¡PARRY!'
                    : hud.phase >= 4
                      ? 'EMBESTIR'
                      : hud.phase === 3
                        ? 'ROMPER'
                        : 'IMPULSO'}
                </span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* TITLE MENU */}
      {hud.screen === 'TITLE_MENU' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#2A1F16]/35 p-2.5 backdrop-blur-[2px] sm:p-4">
          <div
            className={`flex max-h-[94dvh] w-full max-w-2xl flex-col items-center overflow-y-auto rounded-3xl border-4 border-[#3B2414] bg-[#FFF8E7]/95 shadow-[0_10px_0_#3b2414,0_20px_40px_rgba(0,0,0,0.45)] ${
              orientation.isCompactLandscape ? 'p-3.5' : 'p-5 sm:p-7'
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2 sm:gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#6B4423] tabular-nums sm:gap-3 sm:text-sm">
                <span className="flex items-center gap-1">
                  <Trophy className="h-4 w-4 text-amber-500" />
                  Récord {formatScore(save?.bestScore ?? hud.bestScore)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="flex items-center gap-1">
                  <Coins className="h-4 w-4 text-yellow-500" />
                  {save?.totalCoins ?? hud.totalCoins}
                </span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <PWAInstallButton />
                {orientation.isMobile && (
                  <button
                    type="button"
                    onClick={() => void orientation.toggleFullscreen()}
                    aria-label={orientation.isFullscreen ? 'Salir de pantalla completa' : 'Abrir en horizontal'}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#3B2414] bg-sky-200 text-[#3B2414]"
                  >
                    {orientation.isFullscreen ? (
                      <Minimize2 className="h-4 w-4" />
                    ) : (
                      <Maximize2 className="h-4 w-4" />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => engineRef.current?.toggleMusic()}
                  aria-label="Música"
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#3B2414] ${
                    hud.musicOn ? 'bg-amber-300 text-[#3B2414]' : 'bg-stone-200 text-stone-500'
                  }`}
                >
                  <Music className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.toggleSound()}
                  aria-label="Sonido"
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#3B2414] ${
                    hud.soundOn ? 'bg-amber-300 text-[#3B2414]' : 'bg-stone-200 text-stone-500'
                  }`}
                >
                  {hud.soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className={`mt-2.5 flex w-full items-center gap-3.5 sm:mt-3 sm:flex-row sm:items-stretch sm:gap-6 ${orientation.isCompactLandscape ? 'flex-row items-stretch' : 'flex-col'}`}>
              {/* Illustration Preview Card */}
              <div
                className={`relative shrink-0 overflow-hidden rounded-2xl border-[3px] border-[#3B2414] bg-sky-200 shadow-inner ${
                  orientation.isCompactLandscape ? 'w-[175px]' : 'w-full max-w-[260px] sm:w-[250px]'
                }`}
              >
                {!heroImgFailed ? (
                  <img
                    src={HERO_ART_SRC}
                    alt="Súper Borrego brincando cajas y costales en la pradera"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className={`${orientation.isCompactLandscape ? 'h-full max-h-[210px]' : 'h-36 sm:h-full'} w-full object-cover`}
                  />
                ) : (
                  <div className={`${orientation.isCompactLandscape ? 'h-full' : 'h-36 sm:h-full'} flex w-full flex-col items-center justify-center bg-gradient-to-b from-sky-300 to-lime-300 p-4 text-center`}>
                    <Sparkles className="h-10 w-10 text-yellow-500" />
                    <span className="font-display mt-2 text-lg font-bold text-[#3B2414]">
                      Súper Borrego
                    </span>
                  </div>
                )}
              </div>

              {/* Title + CTA Stack */}
              <div className={`flex flex-1 flex-col justify-center ${orientation.isCompactLandscape ? 'items-start text-left' : 'items-center text-center sm:items-start sm:text-left'}`}>
                <h1 className={`font-display leading-none font-bold tracking-tight text-amber-400 text-outline-dark ${orientation.isCompactLandscape ? 'text-3xl' : 'text-4xl sm:text-5xl'}`}>
                  {activeHeroMeta.name}
                </h1>
                <p className={`mt-1.5 max-w-sm leading-snug font-medium text-[#5C3A21] ${orientation.isCompactLandscape ? 'text-xs' : 'text-sm sm:mt-2 sm:text-base'}`}>
                  {activeHeroMeta.tagline}
                </p>

                {/* Hero Switcher Tabs (Borrego / Capibara / Cheems) */}
                <div className={`mt-2.5 flex w-full flex-wrap items-center gap-1.5 ${orientation.isCompactLandscape ? 'justify-start' : 'justify-center sm:justify-start'}`}>
                  {heroIds.map((id) => {
                    const unlocked = isHeroUnlocked(id);
                    const selected = hud.hero === id;
                    const meta = HERO_META[id];
                    return (
                      <button
                        key={id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => engineRef.current?.selectHero(id)}
                        title={unlocked ? meta.levelRange : meta.unlockHint}
                        className={`flex items-center gap-1 rounded-xl border-2 border-[#3B2414] px-2.5 py-1 text-xs font-bold transition-transform whitespace-nowrap ${
                          selected
                            ? 'bg-amber-300 text-[#3B2414] shadow-[0_2px_0_#3b2414]'
                            : unlocked
                              ? 'bg-white text-[#3B2414] hover:bg-amber-50'
                              : 'bg-stone-200/80 text-stone-500 opacity-85 cursor-not-allowed'
                        }`}
                      >
                        {!unlocked && <Lock className="h-3 w-3" />}
                        {meta.shortName}
                      </button>
                    );
                  })}
                </div>

                <div className={`mt-2.5 flex w-full flex-wrap items-center gap-2 sm:mt-3.5 sm:gap-2.5 ${orientation.isCompactLandscape ? 'justify-start' : 'justify-center sm:justify-start'}`}>
                  <button
                    type="button"
                    onClick={() => startWithMobileLandscape(hud.levelId, 'STORY')}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-2xl border-[3px] border-[#3B2414] bg-gradient-to-b from-lime-400 to-green-600 font-display font-bold text-white game-btn-shadow whitespace-nowrap sm:flex-none ${
                      orientation.isCompactLandscape ? 'px-5 py-2 text-lg' : 'px-6 py-3 text-xl'
                    }`}
                  >
                    <Play className="h-5 w-5 fill-white" />
                    Jugar
                  </button>
                  <button
                    type="button"
                    onClick={() => startWithMobileLandscape(activeHeroMeta.firstLevelId, 'ENDLESS')}
                    className={`flex items-center justify-center gap-1.5 rounded-2xl border-[3px] border-[#3B2414] bg-gradient-to-b from-amber-300 to-orange-500 font-display font-bold text-white game-btn-shadow whitespace-nowrap ${
                      orientation.isCompactLandscape ? 'px-3.5 py-2 text-sm' : 'px-4 py-3 text-base'
                    }`}
                  >
                    <InfinityIcon className="h-5 w-5" />
                    Infinito
                  </button>
                </div>
                <div className={`mt-2.5 flex w-full items-center gap-2 sm:mt-3 sm:gap-2.5 ${orientation.isCompactLandscape ? 'justify-start' : 'justify-center sm:justify-start'}`}>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.setScreen('LEVEL_SELECT')}
                    className="flex items-center gap-1.5 rounded-xl border-2 border-[#3B2414] bg-white px-3.5 py-1.5 text-xs font-bold text-[#3B2414] shadow-[0_3px_0_#3b2414] active:translate-y-0.5 whitespace-nowrap sm:px-4 sm:py-2 sm:text-sm"
                  >
                    <Map className="h-4 w-4 text-sky-600" />
                    30 Niveles
                  </button>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.setScreen('PHASES_GUIDE')}
                    className="flex items-center gap-1.5 rounded-xl border-2 border-[#3B2414] bg-white px-3.5 py-1.5 text-xs font-bold text-[#3B2414] shadow-[0_3px_0_#3b2414] active:translate-y-0.5 whitespace-nowrap sm:px-4 sm:py-2 sm:text-sm"
                  >
                    <Syringe className="h-4 w-4 text-emerald-600" />
                    5 Fases
                  </button>
                </div>
              </div>
            </div>

            {!orientation.isCompactLandscape && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t-2 border-[#3B2414]/10 pt-3 text-xs font-semibold text-[#7A5230]">
                <span>Espacio / Tocar: Saltar</span>
                <span aria-hidden="true">·</span>
                <span>F / X: Escupir</span>
                <span aria-hidden="true">·</span>
                <span>Shift / E: Embestir y Parry</span>
                <span aria-hidden="true">·</span>
                <span>P: Pausar</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* LEVEL SELECTOR (All 30 Levels across 3 Heroes!) */}
      {hud.screen === 'LEVEL_SELECT' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#2A1F16]/45 p-3 backdrop-blur-[2px] sm:p-6">
          <div className="flex max-h-[92dvh] w-full max-w-4xl flex-col rounded-3xl border-4 border-[#3B2414] bg-[#FFF8E7] p-4 shadow-[0_10px_0_#3b2414] sm:p-6">
            <div className="flex flex-col gap-3 pb-3 border-b-2 border-[#3B2414]/15 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#3B2414] sm:text-3xl">
                  {activeHeroMeta.name} · {activeHeroMeta.levelRange}
                </h2>
                <p className="text-xs font-medium text-[#7A5230] sm:text-sm">
                  Enemigos: {activeHeroMeta.enemySummary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => engineRef.current?.setScreen('TITLE_MENU')}
                className="flex self-end items-center gap-1.5 rounded-xl border-2 border-[#3B2414] bg-white px-3.5 py-2 text-sm font-bold text-[#3B2414] shadow-[0_3px_0_#3b2414] whitespace-nowrap sm:self-auto"
              >
                <Home className="h-4 w-4" />
                Menú
              </button>
            </div>

            {/* Hero Tabs inside Level Select */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {heroIds.map((id) => {
                const unlocked = isHeroUnlocked(id);
                const selected = hud.hero === id;
                const meta = HERO_META[id];
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => engineRef.current?.selectHero(id)}
                    className={`flex items-center gap-1.5 rounded-xl border-2 border-[#3B2414] px-3.5 py-1.5 text-xs font-bold whitespace-nowrap sm:text-sm ${
                      selected
                        ? 'bg-amber-300 text-[#3B2414] shadow-[0_3px_0_#3b2414]'
                        : unlocked
                          ? 'bg-white text-[#3B2414] hover:bg-amber-50'
                          : 'bg-stone-200 text-stone-500 cursor-not-allowed'
                    }`}
                  >
                    {!unlocked && <Lock className="h-3.5 w-3.5" />}
                    <span>{meta.shortName}</span>
                    <span className="text-[11px] opacity-80">({meta.levelRange.replace('Niveles ', 'N')})</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
              {heroLevels.map((lvl) => {
                const stars = save?.levelStars[lvl.id] ?? 0;
                const best = save?.levelBest[lvl.id] ?? 0;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => handlePlayLevel(lvl.id)}
                    className="group flex flex-col overflow-hidden rounded-2xl border-[3px] border-[#3B2414] bg-white text-left shadow-[0_4px_0_#3b2414] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
                  >
                    <div
                      className="flex h-16 w-full items-center justify-between px-3.5"
                      style={{
                        background: `linear-gradient(135deg, ${lvl.skyTop} 0%, ${lvl.skyMid} 60%, ${lvl.groundTop} 100%)`,
                      }}
                    >
                      <span className="font-display text-2xl font-bold text-white text-outline-sm tabular-nums">
                        {lvl.index}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`h-5 w-5 ${
                              s <= stars
                                ? 'fill-yellow-300 text-[#3B2414]'
                                : 'fill-stone-900/25 text-[#3B2414]/60'
                            }`}
                            strokeWidth={2.2}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-3">
                      <div>
                        <h3 className="font-display text-lg leading-tight font-bold text-[#3B2414]">
                          {lvl.name}
                        </h3>
                        <p className="mt-1 text-xs leading-snug text-[#6B4423]">{lvl.description}</p>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between text-xs font-bold text-[#7A5230] tabular-nums">
                        <span className="truncate pr-2">Jefe: {BOSSES[lvl.id].name}</span>
                        <span className="whitespace-nowrap">{formatScore(best)}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 5 EVOLUTION PHASES GUIDE */}
      {hud.screen === 'PHASES_GUIDE' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#2A1F16]/45 p-3 backdrop-blur-[2px] sm:p-6">
          <div className="flex max-h-[92dvh] w-full max-w-3xl flex-col rounded-3xl border-4 border-[#3B2414] bg-[#FFF8E7] p-4 shadow-[0_10px_0_#3b2414] sm:p-6">
            <div className="flex items-center justify-between gap-4 pb-3 border-b-2 border-[#3B2414]/15">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#3B2414] sm:text-3xl">
                  Las 5 Fases de Evolución
                </h2>
                <p className="text-xs font-medium text-[#7A5230] sm:text-sm">
                  Recoge jeringas durante el recorrido para crecer hasta Carnero Titán.
                </p>
              </div>
              <button
                type="button"
                onClick={() => engineRef.current?.setScreen('TITLE_MENU')}
                className="flex items-center gap-1.5 rounded-xl border-2 border-[#3B2414] bg-white px-3.5 py-2 text-sm font-bold text-[#3B2414] shadow-[0_3px_0_#3b2414] whitespace-nowrap"
              >
                <Home className="h-4 w-4" />
                Menú
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-2.5 overflow-y-auto pr-1">
              {heroPhases.map((ph) => (
                <div
                  key={ph.phase}
                  className="flex flex-col gap-2 rounded-2xl border-[3px] border-[#3B2414] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 font-display text-xl font-bold ${
                        ph.phase === 5
                          ? 'border-yellow-400 text-yellow-300 shadow-[0_0_12px_rgba(250,204,21,0.5)]'
                          : 'border-[#3B2414] text-white'
                      }`}
                      style={{ backgroundColor: ph.badgeColor }}
                    >
                      {ph.phase}
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#3B2414] leading-tight">
                        {ph.name}
                      </h3>
                      <p className="text-xs font-medium text-[#6B4423] sm:text-sm">{ph.subtitle}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-bold text-[#5C3A21] tabular-nums whitespace-nowrap">
                    <span className="flex items-center gap-1">
                      <Heart className="h-3.5 w-3.5 fill-red-500 text-red-600" />
                      {ph.maxHearts}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="flex items-center gap-1">
                      <Syringe className="h-3.5 w-3.5 text-emerald-600" />
                      {ph.phase < 5 ? `${ph.syringesNeeded}` : 'MAX'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="flex items-center gap-1">
                      <Flame className="h-3.5 w-3.5 text-amber-500" />
                      x{ph.pointBonus}
                    </span>
                    {ph.canBreakCrates && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="flex items-center gap-1 text-orange-600">
                          <Shield className="h-3.5 w-3.5" />
                          Rompe cajas
                        </span>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PAUSED */}
      {hud.screen === 'PAUSED' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#2A1F16]/50 p-4 backdrop-blur-[2px]">
          <div className="flex w-full max-w-sm flex-col items-center rounded-3xl border-4 border-[#3B2414] bg-[#FFF8E7] p-6 text-center shadow-[0_10px_0_#3b2414]">
            <h2 className="font-display text-3xl font-bold text-[#3B2414]">Pausa</h2>
            <p className="mt-1 text-sm font-semibold text-[#7A5230]">
              {hud.levelName} · Fase {hud.phase} ({hud.phaseName})
            </p>
            <div className="mt-5 flex w-full flex-col gap-2.5">
              <button
                type="button"
                onClick={() => engineRef.current?.togglePause()}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border-[3px] border-[#3B2414] bg-gradient-to-b from-lime-400 to-green-600 py-3 font-display text-xl font-bold text-white game-btn-shadow"
              >
                <Play className="h-5 w-5 fill-white" />
                Continuar
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.startRun(hud.levelId, hud.mode)}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#3B2414] bg-amber-200 py-2.5 font-display text-base font-bold text-[#3B2414] shadow-[0_3px_0_#3b2414]"
              >
                <RotateCcw className="h-4 w-4" />
                Reiniciar nivel
              </button>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => engineRef.current?.setScreen('LEVEL_SELECT')}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-[#3B2414] bg-white py-2.5 text-sm font-bold text-[#3B2414] shadow-[0_3px_0_#3b2414]"
                >
                  <Map className="h-4 w-4" />
                  Niveles
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.setScreen('TITLE_MENU')}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-[#3B2414] bg-white py-2.5 text-sm font-bold text-[#3B2414] shadow-[0_3px_0_#3b2414]"
                >
                  <Home className="h-4 w-4" />
                  Menú
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LEVEL COMPLETE / GAME OVER */}
      {(hud.screen === 'LEVEL_COMPLETE' || hud.screen === 'GAME_OVER') && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#2A1F16]/55 p-4 backdrop-blur-[2px]">
          <div className="flex w-full max-w-md flex-col items-center rounded-3xl border-4 border-[#3B2414] bg-[#FFF8E7] p-6 text-center shadow-[0_10px_0_#3b2414]">
            <h2
              className={`font-display text-3xl font-bold text-outline-dark sm:text-4xl ${
                hud.screen === 'LEVEL_COMPLETE' ? 'text-yellow-300' : 'text-red-400'
              }`}
            >
              {hud.screen === 'LEVEL_COMPLETE' ? '¡Nivel Completado!' : '¡Fin de la Ronda!'}
            </h2>
            <p className="mt-1 text-sm font-bold text-[#7A5230]">
              {hud.levelName}
              {hud.isNewBest && ' · ¡Nuevo récord!'}
            </p>

            {/* Stars Earned */}
            <div className="mt-3 flex items-center gap-2">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`h-10 w-10 ${
                    s <= hud.starsEarned
                      ? 'fill-yellow-300 text-[#3B2414] drop-shadow-[0_3px_0_#3b2414]'
                      : 'fill-stone-300 text-[#3B2414]/40'
                  }`}
                  strokeWidth={2.4}
                />
              ))}
            </div>

            {/* Stats Summary */}
            <div className="mt-4 grid w-full grid-cols-2 gap-2.5 rounded-2xl border-2 border-[#3B2414]/20 bg-white p-3.5 text-left tabular-nums">
              <div>
                <div className="text-xs font-semibold text-[#7A5230]">Puntaje</div>
                <div className="font-display text-2xl font-bold text-[#3B2414]">
                  {formatScore(hud.score)}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#7A5230]">Mejor</div>
                <div className="font-display text-2xl font-bold text-amber-600">
                  {formatScore(hud.bestScore)}
                </div>
              </div>
              <div className="text-xs font-bold text-[#5C3A21]">
                Fase alcanzada: {hud.phase}/5 ({hud.phaseName})
              </div>
              <div className="text-xs font-bold text-[#5C3A21]">
                Monedas: +{hud.coinsRun}
              </div>
              <div className="text-xs font-bold text-[#5C3A21]">
                Cajas/costales rotos: {hud.smashedCount}
              </div>
              <div className="text-xs font-bold text-[#5C3A21]">
                Parrys perfectos: {hud.parriesCount}
              </div>
            </div>

            {/* Newly Unlocked Hero Celebration Card */}
            {hud.screen === 'LEVEL_COMPLETE' && hud.newlyUnlockedHero && (
              <div className="mt-3 w-full rounded-2xl border-[3px] border-[#3B2414] bg-gradient-to-r from-amber-200 via-yellow-100 to-emerald-200 p-3 text-center">
                <div className="font-display text-base font-bold text-[#3B2414]">
                  ¡Desbloqueaste a {HERO_META[hud.newlyUnlockedHero].name}!
                </div>
                <div className="text-xs font-semibold text-[#5C3A21]">
                  {HERO_META[hud.newlyUnlockedHero].levelRange} con nuevos enemigos y jefes.
                </div>
              </div>
            )}

            <div className="mt-5 flex w-full flex-col gap-2.5">
              {hud.screen === 'LEVEL_COMPLETE' && hud.newlyUnlockedHero && (
                <button
                  type="button"
                  onClick={() =>
                    engineRef.current?.startRun(HERO_META[hud.newlyUnlockedHero!].firstLevelId, 'STORY')
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border-[3px] border-[#3B2414] bg-gradient-to-b from-emerald-400 to-teal-600 py-3 font-display text-lg font-bold text-white game-btn-shadow"
                >
                  <Sparkles className="h-5 w-5" />
                  Jugar con {HERO_META[hud.newlyUnlockedHero].shortName}
                </button>
              )}
              {hud.screen === 'LEVEL_COMPLETE' && (
                <button
                  type="button"
                  onClick={() => engineRef.current?.nextLevel()}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border-[3px] border-[#3B2414] bg-gradient-to-b from-lime-400 to-green-600 py-3 font-display text-xl font-bold text-white game-btn-shadow"
                >
                  <Play className="h-5 w-5 fill-white" />
                  Siguiente Nivel
                </button>
              )}
              <button
                type="button"
                onClick={() => engineRef.current?.startRun(hud.levelId, hud.mode)}
                className={`flex w-full items-center justify-center gap-2 rounded-2xl border-[3px] border-[#3B2414] py-3 font-display text-lg font-bold game-btn-shadow ${
                  hud.screen === 'GAME_OVER'
                    ? 'bg-gradient-to-b from-lime-400 to-green-600 text-white'
                    : 'bg-amber-200 text-[#3B2414]'
                }`}
              >
                <RotateCcw className="h-5 w-5" />
                Jugar de nuevo
              </button>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => engineRef.current?.setScreen('LEVEL_SELECT')}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-[#3B2414] bg-white py-2.5 text-sm font-bold text-[#3B2414] shadow-[0_3px_0_#3b2414]"
                >
                  <Map className="h-4 w-4" />
                  Niveles
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.setScreen('TITLE_MENU')}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-[#3B2414] bg-white py-2.5 text-sm font-bold text-[#3B2414] shadow-[0_3px_0_#3b2414]"
                >
                  <Home className="h-4 w-4" />
                  Menú
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FRIENDLY MOBILE PORTRAIT -> LANDSCAPE PROMPT */}
      {showRotateOverlay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A1F16]/92 p-5 backdrop-blur-sm">
          <div className="flex w-full max-w-sm flex-col items-center rounded-3xl border-4 border-[#3B2414] bg-[#FFF8E7] p-6 text-center shadow-[0_10px_0_#3b2414]">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-[3px] border-[#3B2414] bg-gradient-to-b from-sky-300 to-sky-500 text-white shadow-[0_4px_0_#3b2414]">
              <Smartphone className="h-11 w-11 animate-rotate-phone" strokeWidth={2.4} />
            </div>
            <h2 className="font-display mt-4 text-2xl font-bold leading-tight text-[#3B2414]">
              Gira tu celular a horizontal
            </h2>
            <p className="mt-2 text-sm leading-snug font-medium text-[#6B4423]">
              Así ves claramente los enemigos, disparos y jefes finales desde que aparecen.
            </p>
            {rotateHint && (
              <p className="mt-2.5 rounded-xl border-2 border-amber-400 bg-amber-100 px-3 py-1.5 text-xs font-bold text-[#5C3A21]">
                {rotateHint}
              </p>
            )}
            <div className="mt-5 flex w-full flex-col gap-2.5">
              <button
                type="button"
                onClick={() => void handleRequestLandscape()}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border-[3px] border-[#3B2414] bg-gradient-to-b from-lime-400 to-green-600 py-3 font-display text-lg font-bold text-white game-btn-shadow"
              >
                <Maximize2 className="h-5 w-5" />
                Girar a horizontal
              </button>
              <button
                type="button"
                onClick={() => {
                  setAllowPortrait(true);
                  setRotateHint(null);
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-[#3B2414] bg-white py-2.5 text-sm font-bold text-[#3B2414] shadow-[0_3px_0_#3b2414] active:translate-y-0.5"
              >
                Jugar en vertical (vista amplia)
              </button>
            </div>
          </div>
        </div>
      )}

      {!isOnline && (
        <div className="pointer-events-none fixed bottom-3 left-1/2 z-40 -translate-x-1/2 flex items-center gap-2 rounded-xl border-2 border-[#3B2414] bg-amber-300 px-3 py-1 text-xs font-bold text-[#3B2414] shadow-[0_3px_0_#3b2414] whitespace-nowrap">
          <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
          Modo sin conexión · Avance guardado
        </div>
      )}
    </div>
  );
}
