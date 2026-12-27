import { sound } from './audio';
import { hapticHit, hapticParry, hapticRam, hapticShield } from './haptics';
import { getBossConfig, getHeroPhaseConfig, getLevelConfig, getPhaseConfig, HERO_META, HYDRA_SHEEP_BOSS, LEVELS } from './data';
import { getLevelEnemySpec } from './levelEnemies';
import { renderGameWorld } from './renderer';
import { DEFAULT_SKIN_ID, getSkinById } from './skins';
import { getSkinProjectilePalette } from './skinProjectiles';
import {
  areAllHardLevelsCompleted,
  areAllNormalLevelsCompleted,
  getFurthestUnlockedLevelId,
  getHeroCompletedCount,
  isHeroUnlocked,
  isLevelUnlocked,
  loadSaveData,
  writeSaveData,
} from './storage';
import { getGroundSlope, getGroundY } from './terrain';
import type {
  BossConfig,
  BossState,
  Collectible,
  EndingKind,
  Enemy,
  FloatingText,
  GameDifficulty,
  GameMode,
  GameScreen,
  GroundHazard,
  HeroId,
  HudSnapshot,
  LevelConfig,
  LevelId,
  Obstacle,
  Particle,
  PlayerState,
  Projectile,
  SaveData,
  ShotStyle,
} from './types';

const VIRTUAL_H = 540;
const MIN_VIEW_W = 860;
const GROUND_H = 84;
const GROUND_Y = VIRTUAL_H - GROUND_H;
const GRAVITY = 1580;
const JUMP_VELOCITY = -540;
const MAX_FALL_SPEED = 860;
const COMBO_DURATION = 4.6;
const PARRY_RANGE = 52;

export class SuperBorregoEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onHudUpdate: (snapshot: HudSnapshot) => void;

  private rafId: number | null = null;
  private lastTs = 0;
  private time = 0;
  private hudEmitAccum = 0;

  private viewW = 960;
  private viewH = VIRTUAL_H;
  private renderScale = 1;
  private renderOffsetY = 0;
  private dpr = 1;

  private screen: GameScreen = 'TITLE_MENU';
  private mode: GameMode = 'STORY';
  private difficulty: GameDifficulty = 'NORMAL';
  private hydraSpawned = false;
  private pendingEnding: EndingKind = 'none';
  private hero: HeroId = 'borrego';
  private newlyUnlockedHero: HeroId | null = null;
  private level: LevelConfig = LEVELS[0];
  private save: SaveData;

  private scroll = 0;
  private distance = 0;
  private score = 0;
  private coinsRun = 0;
  private smashedCount = 0;
  private enemiesDefeated = 0;
  private parriesCount = 0;
  private isNewBest = false;

  private combo = 1;
  private comboTimer = 0;
  private spawnTimer = 1.2;
  private syringeCooldown = 2.8;
  private bossItemTimer = 4.5;
  private bossHazardTimer = 4.2;
  private nextEntityId = 1;
  private lastSpawnedWasFlying = false;
  private finishX: number | null = null;
  private endlessStageIndex = 0;
  private endlessNextSwitch = 1800;

  private hitstopTimer = 0;
  private shakeMag = 0;
  private bannerText: string | null = null;
  private bannerSub: string | null = null;
  private bannerColor = '#FACC15';
  private bannerTimer = 0;

  private player: PlayerState;
  private boss: BossState | null = null;
  private obstacles: Obstacle[] = [];
  private hazards: GroundHazard[] = [];
  private enemies: Enemy[] = [];
  private items: Collectible[] = [];
  private projectiles: Projectile[] = [];
  private particles: Particle[] = [];
  private texts: FloatingText[] = [];

  private resizeHandler: () => void;

  constructor(canvas: HTMLCanvasElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not initialize Canvas 2D context');
    this.ctx = context;
    this.onHudUpdate = onHudUpdate;

    this.save = loadSaveData();
    this.save.unlockedCapibara = isHeroUnlocked(this.save, 'capibara');
    this.save.unlockedCheems = isHeroUnlocked(this.save, 'cheems');
    this.save.hardModeUnlocked = areAllNormalLevelsCompleted(this.save);
    this.save.trueEndingUnlocked = areAllHardLevelsCompleted(this.save);
    this.difficulty = this.save.selectedDifficulty === 'HARD' && this.save.hardModeUnlocked ? 'HARD' : 'NORMAL';
    this.hero = this.save.selectedHero || 'borrego';
    if (!isHeroUnlocked(this.save, this.hero)) {
      this.hero = this.save.unlockedCapibara ? 'capibara' : 'borrego';
    }
    const resumeId =
      this.save.lastLevelId && isLevelUnlocked(this.save, this.save.lastLevelId, this.difficulty)
        ? this.save.lastLevelId
        : getFurthestUnlockedLevelId(this.save, this.hero, this.difficulty);
    this.level = getLevelConfig(resumeId);
    this.hero = this.level.hero;
    this.save.selectedHero = this.hero;
    this.save.lastLevelId = this.level.id;
    this.save.selectedDifficulty = this.difficulty;
    sound.setSoundEnabled(this.save.soundOn);
    sound.setMusicEnabled(this.save.musicOn);

    this.player = this.createPlayer();
    this.seedTitleDemo();

    this.resizeHandler = () => this.resize();
    window.addEventListener('resize', this.resizeHandler);
    window.addEventListener('orientationchange', this.resizeHandler);
    this.resize();
    this.emitHud();
    this.startLoop();
  }

  private getSelectedSkinId(hero: HeroId = this.hero): string {
    const id = this.save.selectedSkins?.[hero] ?? DEFAULT_SKIN_ID;
    if (id === DEFAULT_SKIN_ID) return DEFAULT_SKIN_ID;
    const valid = getSkinById(id);
    return valid && valid.hero === hero && this.save.ownedSkins.includes(id) ? id : DEFAULT_SKIN_ID;
  }

  private createPlayer(): PlayerState {
    const phaseCfg = getPhaseConfig(1);
    return {
      hero: this.hero,
      skinId: this.getSelectedSkinId(this.hero),
      x: Math.max(125, Math.min(230, this.viewW * 0.22)),
      y: GROUND_Y - 34,
      vy: 0,
      radius: 26 * phaseCfg.scale,
      phase: 1,
      syringesInPhase: 0,
      totalSyringes: 0,
      hearts: phaseCfg.maxHearts,
      maxHearts: phaseCfg.maxHearts,
      spitAmmo: 6,
      maxSpitAmmo: 16,
      spitCooldown: 0,
      grounded: true,
      onObstacle: false,
      jumpCount: 0,
      rotation: 0,
      squashX: 1,
      squashY: 1,
      legCycle: 0,
      blinkTimer: 2,
      invulnTimer: 0,
      ramTimer: 0,
      ramCooldown: 0,
      maxRamCooldown: phaseCfg.ramCooldown,
      magnetTimer: 0,
      cloverTimer: 0,
      shieldActive: false,
      evolutionFlash: 0,
      overloadTimer: 0,
      flapTrailTimer: 0,
      parryAnimTimer: 0,
      parryStreak: 0,
      mutantTimer: 0,
    };
  }

  private seedTitleDemo() {
    this.obstacles = [
      { id: this.nextEntityId++, kind: 'crate', x: 460, y: GROUND_Y - 56, w: 56, h: 56, glyph: 0, grainColor: '#E5B84B', hp: 1, broken: false, hitFlash: 0 },
      { id: this.nextEntityId++, kind: 'sack', x: 522, y: GROUND_Y - 52, w: 48, h: 52, glyph: 0, grainColor: '#F3E3B6', hp: 1, broken: false, hitFlash: 0 },
      { id: this.nextEntityId++, kind: 'crate', x: 760, y: GROUND_Y - 56, w: 56, h: 56, glyph: 1, grainColor: '#E5B84B', hp: 1, broken: false, hitFlash: 0 },
      { id: this.nextEntityId++, kind: 'sack_stack', x: 762, y: GROUND_Y - 94, w: 52, h: 38, glyph: 0, grainColor: '#E5B84B', hp: 1, broken: false, hitFlash: 0 },
    ];
    this.items = [
      { id: this.nextEntityId++, kind: 'coin', x: 430, y: GROUND_Y - 120, baseY: GROUND_Y - 120, r: 16, bobOffset: 0, collected: false },
      { id: this.nextEntityId++, kind: 'clover', x: 640, y: GROUND_Y - 145, baseY: GROUND_Y - 145, r: 18, bobOffset: 1.4, collected: false },
      { id: this.nextEntityId++, kind: 'syringe', x: 710, y: GROUND_Y - 190, baseY: GROUND_Y - 190, r: 20, bobOffset: 2.3, collected: false },
      { id: this.nextEntityId++, kind: 'star', x: 860, y: GROUND_Y - 170, baseY: GROUND_Y - 170, r: 19, bobOffset: 3.1, collected: false },
    ];
    this.enemies = [];
    this.hazards = [];
    this.projectiles = [];
    this.boss = null;
    this.player.phase = 3;
    this.player.y = GROUND_Y - 135;
    this.player.grounded = false;
  }

  resize() {
    const parent = this.canvas.parentElement;
    const cssW = parent ? parent.clientWidth : window.innerWidth;
    const cssH = parent ? parent.clientHeight : window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.max(1, Math.floor(cssW * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(cssH * this.dpr));
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;

    this.viewH = VIRTUAL_H;
    const rawViewW = (cssW / Math.max(1, cssH)) * VIRTUAL_H;
    if (rawViewW < MIN_VIEW_W) {
      // On narrow / portrait screens, fit MIN_VIEW_W horizontally so enemies,
      // bosses, and incoming shots are always visible with full reaction time.
      this.viewW = MIN_VIEW_W;
      this.renderScale = this.canvas.width / MIN_VIEW_W;
      const visibleWorldH = this.canvas.height / Math.max(0.0001, this.renderScale);
      // Place the playfield slightly above vertical center so touch buttons sit below the ground.
      this.renderOffsetY = Math.max(0, (visibleWorldH - VIRTUAL_H) * 0.36);
    } else {
      // Widescreen / landscape: full-bleed vertical fit.
      this.viewW = rawViewW;
      this.renderScale = this.canvas.height / VIRTUAL_H;
      this.renderOffsetY = 0;
    }
    this.player.x = Math.max(115, Math.min(230, this.viewW * 0.21));
  }

  destroy() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('resize', this.resizeHandler);
    window.removeEventListener('orientationchange', this.resizeHandler);
    sound.stopMusic();
  }

  getSaveData(): SaveData {
    return {
      ...this.save,
      levelBest: { ...this.save.levelBest },
      levelStars: { ...this.save.levelStars },
      completedLevels: { ...this.save.completedLevels },
      hardLevelBest: { ...this.save.hardLevelBest },
      hardLevelStars: { ...this.save.hardLevelStars },
      hardCompletedLevels: { ...this.save.hardCompletedLevels },
      ownedSkins: [...this.save.ownedSkins],
      selectedSkins: { ...this.save.selectedSkins },
    };
  }

  setScreen(screen: GameScreen) {
    this.screen = screen;
    if (screen === 'TITLE_MENU' && this.save.lastLevelId && isLevelUnlocked(this.save, this.save.lastLevelId, this.difficulty)) {
      const lastLvl = getLevelConfig(this.save.lastLevelId);
      this.level = lastLvl;
      this.hero = lastLvl.hero;
      this.player.hero = lastLvl.hero;
      this.player.skinId = this.getSelectedSkinId(lastLvl.hero);
    }
    if (screen !== 'PLAYING') {
      sound.stopMusic();
    }
    this.emitHud();
  }

  setDifficulty(diff: GameDifficulty) {
    if (diff === 'HARD' && !this.save.hardModeUnlocked) return;
    this.difficulty = diff;
    this.save.selectedDifficulty = diff;
    if (!isLevelUnlocked(this.save, this.level.id, diff)) {
      this.level = getLevelConfig(getFurthestUnlockedLevelId(this.save, this.hero, diff));
    } else if (diff === 'HARD') {
      this.level = getLevelConfig(getFurthestUnlockedLevelId(this.save, this.hero, diff));
    }
    this.hero = this.level.hero;
    this.player.hero = this.hero;
    this.player.skinId = this.getSelectedSkinId(this.hero);
    this.save.selectedHero = this.hero;
    this.save.lastLevelId = this.level.id;
    writeSaveData(this.save);
    this.emitHud();
  }

  clearPendingEnding() {
    this.pendingEnding = 'none';
    this.emitHud();
  }

  replayEnding(kind: Exclude<EndingKind, 'none'>) {
    if (kind === 'normal_rescue' && !this.save.hardModeUnlocked) return;
    if (kind === 'hard_true' && !this.save.trueEndingUnlocked) return;
    this.pendingEnding = kind;
    this.emitHud();
  }

  selectHero(hero: HeroId) {
    if (!isHeroUnlocked(this.save, hero)) return;
    this.hero = hero;
    this.player.hero = hero;
    this.player.skinId = this.getSelectedSkinId(hero);
    this.save.selectedHero = hero;
    const resumeId = getFurthestUnlockedLevelId(this.save, hero, this.difficulty);
    this.level = getLevelConfig(resumeId);
    this.save.lastLevelId = this.level.id;
    writeSaveData(this.save);
    this.emitHud();
  }

  selectLevel(levelId: LevelId) {
    if (!isLevelUnlocked(this.save, levelId, this.difficulty)) return;
    const lvl = getLevelConfig(levelId);
    this.level = lvl;
    this.hero = lvl.hero;
    this.player.hero = lvl.hero;
    this.player.skinId = this.getSelectedSkinId(lvl.hero);
    this.save.selectedHero = lvl.hero;
    this.save.lastLevelId = lvl.id;
    writeSaveData(this.save);
    this.emitHud();
  }

  purchaseSkin(skinId: string): boolean {
    const skin = getSkinById(skinId);
    if (!skin) return false;
    if (this.save.ownedSkins.includes(skinId)) {
      return this.equipSkin(skin.hero, skinId);
    }
    if (this.save.totalCoins < skin.price) return false;
    this.save.totalCoins -= skin.price;
    this.save.ownedSkins.push(skinId);
    this.save.selectedSkins[skin.hero] = skinId;
    if (this.hero === skin.hero) {
      this.player.skinId = skinId;
    }
    sound.unlock();
    sound.playEvolution();
    writeSaveData(this.save);
    this.emitHud();
    return true;
  }

  equipSkin(hero: HeroId, skinId: string): boolean {
    if (skinId !== DEFAULT_SKIN_ID) {
      const skin = getSkinById(skinId);
      if (!skin || skin.hero !== hero || !this.save.ownedSkins.includes(skinId)) {
        return false;
      }
    }
    this.save.selectedSkins[hero] = skinId;
    if (this.hero === hero) {
      this.player.skinId = skinId;
    }
    sound.unlock();
    sound.playCoin(3);
    writeSaveData(this.save);
    this.emitHud();
    return true;
  }

  setMode(mode: GameMode) {
    this.mode = mode;
    this.emitHud();
  }

  toggleSound() {
    this.save.soundOn = !this.save.soundOn;
    sound.setSoundEnabled(this.save.soundOn);
    writeSaveData(this.save);
    this.emitHud();
  }

  toggleMusic() {
    this.save.musicOn = !this.save.musicOn;
    sound.setMusicEnabled(this.save.musicOn);
    if (this.save.musicOn && this.screen === 'PLAYING') {
      sound.startMusic();
    }
    writeSaveData(this.save);
    this.emitHud();
  }

  startRun(levelId?: LevelId, mode?: GameMode, difficulty?: GameDifficulty) {
    sound.unlock();
    const effectiveMode = mode ?? this.mode;
    const requestedDiff = difficulty ?? this.difficulty;
    const effectiveDiff: GameDifficulty =
      requestedDiff === 'HARD' && this.save.hardModeUnlocked ? 'HARD' : 'NORMAL';
    this.difficulty = effectiveDiff;
    this.save.selectedDifficulty = effectiveDiff;

    if (levelId) {
      if (effectiveMode === 'STORY' && !isLevelUnlocked(this.save, levelId, effectiveDiff)) {
        return;
      }
      const nextLvl = getLevelConfig(levelId);
      if (effectiveMode === 'ENDLESS' && !isHeroUnlocked(this.save, nextLvl.hero)) {
        return;
      }
      this.level = nextLvl;
      this.hero = nextLvl.hero;
      this.save.selectedHero = nextLvl.hero;
    } else if (effectiveMode === 'STORY' && !isLevelUnlocked(this.save, this.level.id, effectiveDiff)) {
      this.level = getLevelConfig(getFurthestUnlockedLevelId(this.save, this.hero, effectiveDiff));
    }
    if (effectiveMode === 'STORY') {
      this.save.lastLevelId = this.level.id;
      writeSaveData(this.save);
    }
    if (mode) this.mode = mode;
    this.newlyUnlockedHero = null;
    this.hydraSpawned = false;
    this.pendingEnding = 'none';

    this.screen = 'PLAYING';
    this.scroll = 0;
    this.distance = 0;
    this.score = 0;
    this.coinsRun = 0;
    this.smashedCount = 0;
    this.enemiesDefeated = 0;
    this.parriesCount = 0;
    this.isNewBest = false;
    this.combo = 1;
    this.comboTimer = 0;
    this.spawnTimer = 1.05;
    this.syringeCooldown = 4.2;
    this.bossItemTimer = 3.5;
    this.finishX = null;
    this.hitstopTimer = 0;
    this.shakeMag = 0;
    this.endlessStageIndex = this.level.index - 1;
    this.endlessNextSwitch = 1800;

    this.boss = null;
    this.obstacles = [];
    this.hazards = [];
    this.enemies = [];
    this.items = [];
    this.projectiles = [];
    this.particles = [];
    this.texts = [];
    this.bossHazardTimer = 4.2;
    this.player = this.createPlayer();
    this.player.y = GROUND_Y - 120;
    this.player.grounded = false;

    // Immediate welcoming coin trail + 1st syringe so the player sees instant evolution right away!
    this.items.push(
      { id: this.nextEntityId++, kind: 'coin', x: this.viewW * 0.56, y: GROUND_Y - 115, baseY: GROUND_Y - 115, r: 16, bobOffset: 0, collected: false },
      { id: this.nextEntityId++, kind: 'coin', x: this.viewW * 0.65, y: GROUND_Y - 145, baseY: GROUND_Y - 145, r: 16, bobOffset: 0.7, collected: false },
      { id: this.nextEntityId++, kind: 'syringe', x: this.viewW * 0.78, y: GROUND_Y - 160, baseY: GROUND_Y - 160, r: 22, bobOffset: 1.4, collected: false }
    );

    this.showBanner(
      this.mode === 'ENDLESS' ? 'MODO INFINITO' : `NIVEL ${this.level.index}`,
      this.level.name.toUpperCase(),
      this.level.accent,
      2.2
    );

    if (this.save.musicOn) sound.startMusic();
    this.emitHud();
  }

  togglePause() {
    if (this.screen === 'PLAYING') {
      this.setPaused(true);
    } else if (this.screen === 'PAUSED') {
      this.setPaused(false);
    }
  }

  setPaused(paused: boolean) {
    if (paused && this.screen === 'PLAYING') {
      this.screen = 'PAUSED';
      sound.stopMusic();
      this.emitHud();
    } else if (!paused && this.screen === 'PAUSED') {
      this.screen = 'PLAYING';
      this.lastTs = performance.now();
      if (this.save.musicOn) sound.startMusic();
      this.emitHud();
    }
  }

  jump() {
    if (this.screen !== 'PLAYING') return;
    sound.unlock();
    const p = this.player;
    const ceilingY = 66;
    if (p.y <= ceilingY) return;

    p.vy = JUMP_VELOCITY;
    p.grounded = false;
    p.onObstacle = false;
    p.jumpCount++;
    p.squashX = 0.84;
    p.squashY = 1.22;
    p.flapTrailTimer = 0.24;

    sound.playJump(p.phase);

    for (let i = 0; i < 6; i++) {
      this.particles.push({
        x: p.x - 20 + (Math.random() - 0.5) * 14,
        y: p.y + 12 + (Math.random() - 0.5) * 10,
        vx: -110 - Math.random() * 110,
        vy: 30 + (Math.random() - 0.5) * 60,
        size: i % 2 === 0 ? 7 + Math.random() * 4 : 6,
        color: i % 2 === 0 ? '#FFFBEB' : '#FDE047',
        life: 0.34 + Math.random() * 0.16,
        maxLife: 0.5,
        gravity: 60,
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 6,
        shape: i % 2 === 0 ? 'circle' : 'spark',
      });
    }
  }

  spit() {
    if (this.screen !== 'PLAYING') return;
    sound.unlock();
    const p = this.player;
    if (p.spitCooldown > 0) return;

    const isMutant = p.mutantTimer > 0;
    if (!isMutant && p.spitAmmo <= 0) {
      this.spawnText(p.x + 12, p.y - 38, '¡HAZ PARRY!', '#F472B6', 18);
      return;
    }

    if (!isMutant) {
      p.spitAmmo--;
    }
    p.spitCooldown = isMutant ? 0.13 : 0.2;
    p.squashX = 1.18;
    p.squashY = 0.88;

    const isMega = isMutant || p.phase >= 4 || p.overloadTimer > 0;
    const cfg = getPhaseConfig(p.phase);
    sound.playSpit(isMega);

    this.projectiles.push({
      id: this.nextEntityId++,
      owner: 'player',
      kind: isMutant ? 'fire_blast' : isMega ? 'mega_spit' : 'spit',
      shotStyle: isMutant ? 'fireball' : 'spiky',
      x: p.x + 34 * cfg.scale,
      y: p.y + (isMutant ? -2 : 2),
      vx: isMutant ? 860 : isMega ? 760 : 650,
      vy: 0,
      r: isMutant ? 19 : isMega ? 15 : 11,
      damage: isMutant ? 3 : isMega ? 2 : 1,
      life: 2.0,
      parried: false,
      skinId: p.skinId,
    });

    // Spit / Flame / Skin-themed splash particles
    const skinColors = getSkinProjectilePalette(p.skinId);
    for (let i = 0; i < (isMutant ? 7 : 4); i++) {
      this.particles.push({
        x: p.x + 30 * cfg.scale,
        y: p.y,
        vx: 140 + Math.random() * 120,
        vy: (Math.random() - 0.5) * 110,
        size: (isMutant ? 6 : 4) + Math.random() * 4,
        color: skinColors
          ? i % 2 === 0
            ? skinColors[0]
            : skinColors[1]
          : isMutant
            ? i % 2 === 0
              ? '#FEF08A'
              : '#F97316'
            : isMega
              ? '#FEF08A'
              : '#7DD3FC',
        life: 0.26,
        maxLife: 0.26,
        gravity: isMutant || skinColors ? -35 : 200,
        rotation: 0,
        vRot: 0,
        shape: isMutant || skinColors ? 'spark' : 'circle',
      });
    }
    this.emitHud();
  }

  ram() {
    if (this.screen !== 'PLAYING') return;
    sound.unlock();
    const p = this.player;

    // 1. Check for PARRY first! Always responds immediately even if ram is cooling down!
    if (this.tryParry(PARRY_RANGE)) {
      return;
    }

    if (p.ramCooldown > 0 || p.ramTimer > 0) return;

    const cfg = getPhaseConfig(p.phase);
    p.ramTimer = cfg.ramDuration;
    p.ramCooldown = cfg.ramCooldown;
    p.maxRamCooldown = cfg.ramCooldown;
    p.vy = Math.min(p.vy, 60) * 0.25;
    p.squashX = 1.28;
    p.squashY = 0.78;
    this.shakeMag = Math.max(this.shakeMag, p.phase >= 4 ? 7 : 3);
    sound.playRam();
    hapticRam();

    this.particles.push({
      x: p.x + 24,
      y: p.y,
      vx: 60,
      vy: 0,
      size: 26 * cfg.scale,
      color: p.phase >= 4 ? '#FDE047' : '#FFFFFF',
      life: 0.25,
      maxLife: 0.25,
      gravity: 0,
      rotation: 0,
      vRot: 0,
      shape: 'ring',
    });

    if (p.phase >= 4) {
      this.spawnText(p.x + 20, p.y - 46, '¡EMBESTIDA!', '#FDE047', 22);
    }
  }

  private tryParry(range: number): boolean {
    const p = this.player;
    let closest: Projectile | null = null;
    let bestDist = Infinity;

    for (const proj of this.projectiles) {
      if (proj.owner !== 'enemy' || proj.kind !== 'parry_orb' || proj.parried) continue;
      const d = Math.hypot(proj.x - p.x, proj.y - p.y);
      // Must be right about to hit the sheep (just-in-time ram parry!)
      if (d <= p.radius + proj.r + range && d < bestDist) {
        bestDist = d;
        closest = proj;
      }
    }

    if (!closest) return false;
    // Also trigger the ram lunge visual briefly so it feels like a physical horn parry!
    p.ramTimer = Math.max(p.ramTimer, 0.16);
    this.executeParry(closest);
    return true;
  }

  private executeParry(orb: Projectile) {
    const p = this.player;
    orb.parried = true;
    orb.owner = 'reflected';
    orb.vx = 840;
    orb.damage = 3;
    orb.life = 2.6;

    // Aim straight toward the active boss if present!
    if (this.boss && this.boss.active && !this.boss.defeated) {
      const dx = this.boss.x - orb.x;
      const dy = this.boss.y - orb.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      orb.vx = (dx / len) * 860;
      orb.vy = (dy / len) * 860;
    } else {
      orb.vy = 0;
    }

    // Generous Parry Rewards!
    this.parriesCount++;
    this.save.totalParries++;
    const ammoGain = 3;
    p.spitAmmo = Math.min(p.maxSpitAmmo, p.spitAmmo + ammoGain);
    p.ramCooldown = 0;
    p.parryAnimTimer = 0.35;
    p.invulnTimer = Math.max(p.invulnTimer, 0.38);
    p.vy = -340;
    p.squashX = 0.85;
    p.squashY = 1.25;

    this.bumpCombo();
    const pts = Math.round(150 * this.combo * (p.cloverTimer > 0 ? 2 : 1));
    this.score += pts;

    this.hitstopTimer = 0.068;
    this.shakeMag = Math.max(this.shakeMag, 9);
    sound.playParry();
    hapticParry();

    this.spawnStarBurst(orb.x, orb.y, '#F472B6', 14);
    this.spawnStarBurst(orb.x, orb.y, '#22D3EE', 10);
    this.particles.push({
      x: orb.x,
      y: orb.y,
      vx: 0,
      vy: 0,
      size: 38,
      color: '#FFFFFF',
      life: 0.28,
      maxLife: 0.28,
      gravity: 0,
      rotation: 0,
      vRot: 0,
      shape: 'ring',
    });

    // Track consecutive parries without taking damage for BORREGOMUTADO!
    p.parryStreak++;
    if (p.parryStreak >= 3) {
      this.triggerMutant();
    } else {
      this.spawnText(
        p.x + 10,
        p.y - 46,
        `¡PARRY ${p.parryStreak}/3! +${ammoGain} DISPAROS`,
        '#F472B6',
        22
      );
    }
    this.emitHud();
  }

  private triggerMutant() {
    const p = this.player;
    p.parryStreak = 0;
    p.mutantTimer = 10.0;
    p.invulnTimer = Math.max(p.invulnTimer, 0.9);
    p.spitAmmo = p.maxSpitAmmo;
    p.ramCooldown = 0;
    p.squashX = 1.3;
    p.squashY = 0.76;
    this.score += 500;
    this.hitstopTimer = 0.085;
    this.shakeMag = Math.max(this.shakeMag, 15);
    sound.playEvolution();

    this.spawnStarBurst(p.x, p.y, '#F97316', 22);
    this.spawnStarBurst(p.x, p.y, '#FEF08A', 16);
    this.particles.push({
      x: p.x,
      y: p.y,
      vx: 0,
      vy: 0,
      size: 74,
      color: '#F97316',
      life: 0.55,
      maxLife: 0.55,
      gravity: 0,
      rotation: 0,
      vRot: 0,
      shape: 'ring',
    });
    this.showBanner(`¡${HERO_META[this.hero].mutantName}!`, '10 SEGUNDOS · ALAS, MÚSCULOS Y FUEGO', '#FB923C', 2.8);
  }

  private hasParryNearby(): boolean {
    const p = this.player;
    for (const proj of this.projectiles) {
      if (proj.owner !== 'enemy' || proj.kind !== 'parry_orb' || proj.parried) continue;
      if (Math.hypot(proj.x - p.x, proj.y - p.y) <= p.radius + proj.r + PARRY_RANGE + 14) {
        return true;
      }
    }
    return false;
  }

  nextLevel() {
    const nextIdx = this.level.index % LEVELS.length;
    const candidate = LEVELS[nextIdx];
    if (isLevelUnlocked(this.save, candidate.id, this.difficulty)) {
      this.startRun(candidate.id, 'STORY', this.difficulty);
      return;
    }
    const completedMap = this.difficulty === 'HARD' ? this.save.hardCompletedLevels : this.save.completedLevels;
    const fallback =
      LEVELS.find((l) => isLevelUnlocked(this.save, l.id, this.difficulty) && !completedMap[l.id]) ??
      getLevelConfig(HERO_META[this.hero].firstLevelId);
    this.startRun(fallback.id, 'STORY', this.difficulty);
  }

  private showBanner(text: string, sub: string | null, color: string, duration = 2.1) {
    this.bannerText = text;
    this.bannerSub = sub;
    this.bannerColor = color;
    this.bannerTimer = duration;
  }

  private startLoop() {
    this.lastTs = performance.now();
    const tick = (ts: number) => {
      const rawDt = (ts - this.lastTs) / 1000;
      this.lastTs = ts;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      this.update(dt);
      this.render();

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private getCurrentSpeed(): number {
    const hardMult = this.difficulty === 'HARD' ? 1.26 : 1;
    if (this.boss && this.boss.active) {
      return this.level.baseSpeed * 0.62 * (this.difficulty === 'HARD' ? 1.12 : 1);
    }
    const progress =
      this.mode === 'STORY'
        ? Math.min(1, this.distance / this.level.distanceGoal)
        : Math.min(1, this.distance / 4200);
    let speed = (this.level.baseSpeed + (this.level.maxSpeed - this.level.baseSpeed) * progress) * hardMult;
    if (this.player.ramTimer > 0) {
      speed += getPhaseConfig(this.player.phase).ramSpeedBonus;
    }
    if (this.player.overloadTimer > 0) {
      speed += 120;
    }
    return speed;
  }

  private spawnBoss(overrideCfg?: BossConfig) {
    const baseCfg = overrideCfg ?? getBossConfig(this.level.id);
    const isHardScale = this.difficulty === 'HARD' && !overrideCfg;
    const cfg: BossConfig = isHardScale
      ? {
          ...baseCfg,
          maxHp: Math.round(baseCfg.maxHp * 1.45),
          fireInterval: Math.max(0.32, baseCfg.fireInterval * 0.72),
          speed: Math.round(baseCfg.speed * 1.2),
        }
      : baseCfg;
    const isHydra = cfg.species === 'hydra_sheep';
    this.boss = {
      active: true,
      config: cfg,
      x: this.viewW + 150,
      y: GROUND_Y - (isHydra ? 165 : 150),
      baseY: GROUND_Y - (isHydra ? 165 : 150),
      w: isHydra ? 156 : 118,
      h: isHydra ? 132 : 98,
      hp: cfg.maxHp,
      maxHp: cfg.maxHp,
      vy: 0,
      phase: 1,
      fireTimer: isHydra ? 1.1 : 1.5,
      moveTimer: 0,
      hitFlash: 0,
      entering: true,
      defeated: false,
      defeatTimer: 0,
      attackCount: 0,
    };
    // Clear remaining floor clutter so the boss duel feels clean & focused!
    this.obstacles = [];
    this.hazards = [];
    this.enemies = [];
    this.projectiles = [];
    this.bossItemTimer = isHydra ? 2.6 : 3.2;
    this.bossHazardTimer = 3.8;

    // Give a small spit ammo refill so player can start blasting right away!
    this.player.spitAmmo = Math.max(this.player.spitAmmo, isHydra ? 12 : 6);

    sound.playBossAlert();
    this.shakeMag = isHydra ? 16 : 10;
    this.showBanner(
      isHydra ? '¡JEFE SECRETO HARD!' : this.difficulty === 'HARD' ? '¡JEFE MODO HARD!' : '¡JEFE FINAL!',
      `${cfg.name.toUpperCase()} · ${cfg.title}`,
      isHydra ? '#84CC16' : '#F87171',
      isHydra ? 3.6 : 2.8
    );
    this.emitHud();
  }

  private update(dt: number) {
    this.time += dt;

    if (this.screen === 'PAUSED' || this.screen === 'GAME_OVER' || this.screen === 'LEVEL_COMPLETE') {
      this.updateParticles(dt * 0.45);
      return;
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.shakeMag *= 0.9;
      return;
    }

    if (this.screen !== 'PLAYING') {
      this.updateTitleDemo(dt);
      return;
    }

    const speed = this.getCurrentSpeed();
    this.scroll += speed * dt;
    if (!this.boss?.active) {
      this.distance += speed * dt * 0.14;
    }

    const mult = getPhaseConfig(this.player.phase).pointBonus * (this.player.cloverTimer > 0 ? 2 : 1);
    this.score += dt * 11 * mult;

    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) {
        this.bannerText = null;
        this.bannerSub = null;
      }
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 1;
      }
    }

    this.shakeMag = Math.max(0, this.shakeMag - dt * 28);

    // Update Player
    const p = this.player;
    const pCfg = getPhaseConfig(p.phase);
    p.radius = 25 * pCfg.scale;
    p.blinkTimer -= dt;
    if (p.blinkTimer < -0.1) p.blinkTimer = 2.2 + Math.random() * 2.4;
    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (p.ramTimer > 0) p.ramTimer -= dt;
    if (p.ramCooldown > 0) p.ramCooldown = Math.max(0, p.ramCooldown - dt);
    if (p.spitCooldown > 0) p.spitCooldown = Math.max(0, p.spitCooldown - dt);
    if (p.magnetTimer > 0) p.magnetTimer -= dt;
    if (p.cloverTimer > 0) p.cloverTimer -= dt;
    if (p.evolutionFlash > 0) p.evolutionFlash = Math.max(0, p.evolutionFlash - dt * 1.4);
    if (p.overloadTimer > 0) p.overloadTimer = Math.max(0, p.overloadTimer - dt);
    if (p.flapTrailTimer > 0) p.flapTrailTimer -= dt;
    if (p.parryAnimTimer > 0) p.parryAnimTimer = Math.max(0, p.parryAnimTimer - dt);
    if (p.mutantTimer > 0) {
      const prevMutant = p.mutantTimer;
      p.mutantTimer = Math.max(0, p.mutantTimer - dt);
      if (prevMutant > 0 && p.mutantTimer === 0) {
        this.spawnText(p.x, p.y - 48, 'FIN DE MUTACIÓN', '#FDE047', 19);
      }
      // Blazing wing embers trailing behind Borregomutado!
      if (Math.random() < 0.85) {
        this.particles.push({
          x: p.x - 24 * pCfg.scale + (Math.random() - 0.5) * 28,
          y: p.y + (Math.random() - 0.5) * 34,
          vx: -speed * 0.45 - Math.random() * 80,
          vy: -40 - Math.random() * 60,
          size: 6 + Math.random() * 6,
          color: Math.random() < 0.5 ? '#FEF08A' : Math.random() < 0.5 ? '#F97316' : '#EF4444',
          life: 0.36 + Math.random() * 0.16,
          maxLife: 0.52,
          gravity: -120,
          rotation: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 8,
          shape: Math.random() < 0.5 ? 'spark' : 'circle',
        });
      }
    }

    p.squashX += (1 - p.squashX) * Math.min(1, dt * 12);
    p.squashY += (1 - p.squashY) * Math.min(1, dt * 12);

    const prevY = p.y;
    const prevBottom = prevY + p.radius * 0.88;
    const gravityMult = p.ramTimer > 0 ? 0.25 : p.mutantTimer > 0 ? 0.68 : 1;
    p.vy = Math.min(MAX_FALL_SPEED, p.vy + GRAVITY * gravityMult * dt);
    p.y += p.vy * dt;

    const ceilingY = 58;
    if (p.y < ceilingY) {
      p.y = ceilingY;
      if (p.vy < 0) p.vy = 0;
    }

    const localGroundY = this.getGroundY(p.x);
    const footY = localGroundY - p.radius * 0.88;
    p.grounded = false;
    p.onObstacle = false;
    if (p.y >= footY) {
      if (p.vy > 240) {
        p.squashX = 1.18;
        p.squashY = 0.84;
        this.spawnDust(p.x, localGroundY - 2, 4);
      }
      p.y = footY;
      p.vy = 0;
      p.grounded = true;
      p.jumpCount = 0;
    }

    p.legCycle += speed * dt * 0.045;
    const slopeTilt = p.grounded ? getGroundSlope(this.level.id, this.scroll, p.x) : 0;
    const targetRot = p.ramTimer > 0 ? 0.14 : p.grounded ? slopeTilt : Math.max(-0.34, Math.min(0.32, p.vy * 0.00055));
    p.rotation += (targetRot - p.rotation) * Math.min(1, dt * 10);

    if (!p.grounded && p.flapTrailTimer > 0 && Math.random() < 0.7) {
      this.particles.push({
        x: p.x - 24 * pCfg.scale,
        y: p.y + (Math.random() - 0.5) * 18,
        vx: -speed * 0.35,
        vy: 15,
        size: 5 + Math.random() * 4,
        color: p.mutantTimer > 0 ? '#F97316' : p.phase >= 4 ? '#FDE047' : '#FFFBEB',
        life: 0.28,
        maxLife: 0.28,
        gravity: 20,
        rotation: 0,
        vRot: 4,
        shape: 'spark',
      });
    }

    // Trigger Final Boss at end of level distance!
    if (!this.boss?.active && this.mode === 'STORY' && this.distance >= this.level.distanceGoal) {
      this.spawnBoss();
    } else if (!this.boss?.active && this.mode === 'ENDLESS' && this.distance >= this.endlessNextSwitch) {
      this.spawnBoss();
    }

    // Spawner (only during runner phase before boss)
    if (!this.boss?.active) {
      this.spawnTimer -= dt;
      this.syringeCooldown -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnPattern();
        const speedFactor = this.level.baseSpeed / Math.max(250, speed);
        const hardSpawnMult = this.difficulty === 'HARD' ? 0.76 : 1;
        this.spawnTimer =
          this.level.spawnInterval * hardSpawnMult * (0.8 + Math.random() * 0.32) * Math.max(0.62, speedFactor);
      }
    } else {
      // Spawn helpful pickups during the Boss Duel!
      this.updateBoss(dt);
    }

    this.updateObstacles(dt, speed, prevBottom);
    this.updateHazards(dt, speed);
    this.updateEnemies(dt, speed, prevBottom);
    this.updateProjectiles(dt);
    this.updateItems(dt, speed);
    this.updateParticles(dt);
    this.updateTexts(dt);

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.05) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  }

  private updateBoss(dt: number) {
    const b = this.boss;
    if (!b || !b.active) return;

    if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);

    if (b.defeated) {
      b.defeatTimer += dt;
      if (Math.random() < 0.65) {
        this.spawnStarBurst(
          b.x + (Math.random() - 0.5) * 90,
          b.y + (Math.random() - 0.5) * 80,
          Math.random() < 0.5 ? '#FDE047' : '#F472B6',
          6
        );
      }
      if (b.defeatTimer >= 1.55) {
        if (this.mode === 'ENDLESS') {
          // Advance seamlessly to next world in Endless Mode!
          this.boss = null;
          this.projectiles = [];
          this.endlessStageIndex = (this.endlessStageIndex + 1) % LEVELS.length;
          this.level = LEVELS[this.endlessStageIndex];
          this.endlessNextSwitch = this.distance + 1800;
          this.score += 1000;
          this.save.totalBossesDefeated++;
          this.showBanner('¡JEFE DERROTADO!', `SIGUIENTE: ${this.level.name.toUpperCase()}`, '#FDE047', 2.8);
          sound.playLevelComplete();
        } else if (
          this.difficulty === 'HARD' &&
          this.level.id === 'memeland' &&
          !this.hydraSpawned &&
          b.config.species === 'wolf'
        ) {
          // Secret Hard Mode Mega Final Boss right after defeating El Lobo!
          this.hydraSpawned = true;
          this.score += 1500;
          this.save.totalBossesDefeated++;
          this.player.hearts = Math.min(this.player.maxHearts, this.player.hearts + 1);
          this.player.invulnTimer = Math.max(this.player.invulnTimer, 1.4);
          this.spawnStarBurst(b.x, b.y, '#84CC16', 32);
          this.spawnBoss(HYDRA_SHEEP_BOSS);
        } else {
          this.completeLevel();
        }
      }
      return;
    }

    // Enter arena from right edge
    const targetX = this.viewW - Math.max(115, this.viewW * 0.16);
    if (b.entering) {
      b.x += (targetX - b.x) * Math.min(1, dt * 3.2);
      if (Math.abs(b.x - targetX) < 12) {
        b.entering = false;
      }
      return;
    }

    // Vertical patrolling movement (faster in Phase 2!)
    b.moveTimer += dt * (b.phase === 2 ? 1.55 : 1.0);
    const minY = 128;
    const maxY = this.getGroundY(b.x) - 78;
    const midY = (minY + maxY) / 2;
    const amp = (maxY - minY) * 0.44;
    b.y = midY + Math.sin(b.moveTimer * 1.45) * amp;
    b.x = targetX + Math.cos(b.moveTimer * 0.9) * 24;

    // Fire attacks (alternates normal spiky shots + bright pink PARRY ORBS!)
    b.fireTimer -= dt;
    if (b.fireTimer <= 0) {
      b.attackCount++;
      const isHydra = b.config.species === 'hydra_sheep';
      const isHard = this.difficulty === 'HARD';
      const interval = b.config.fireInterval * (b.phase === 2 ? 0.72 : 1);
      b.fireTimer = interval;

      // Guarantee a parryable pink orb roughly every 2nd attack!
      const isParry = b.attackCount % 2 === 0;
      const aimX = this.player.x - b.x;
      const aimY = this.player.y - b.y;
      const len = Math.max(1, Math.hypot(aimX, aimY));
      const baseSpeed = (b.phase === 2 ? 430 : 355) * (isHard ? 1.15 : 1) * (isHydra ? 1.1 : 1);

      const isGrill = b.config.species === 'grill';
      const normalPool: ShotStyle[] = isHydra
        ? ['fireball', 'spiky', 'fireball', 'chile']
        : isGrill
          ? ['fireball', 'chile', 'fork', 'fireball']
          : ['spiky', 'chile', 'bone', 'fork', 'taco', 'fireball'];
      const pickNormal = (): ShotStyle => normalPool[Math.floor(Math.random() * normalPool.length)];
      const parryStyle: ShotStyle = isGrill || this.level.id === 'restaurant' || Math.random() < 0.45 ? 'bbq_sauce' : 'spiky';

      if (isParry) {
        this.projectiles.push({
          id: this.nextEntityId++,
          owner: 'enemy',
          kind: 'parry_orb',
          shotStyle: parryStyle,
          x: b.x - 46,
          y: b.y + 4,
          vx: (aimX / len) * (baseSpeed * 0.92),
          vy: (aimY / len) * (baseSpeed * 0.65),
          r: 18,
          damage: 1,
          life: 5,
          parried: false,
        });
        // Enraged Phase 2 / Hard / Hydra also adds flanking shots alongside the parry orb!
        if (b.phase === 2 || isHard || isHydra) {
          this.projectiles.push({
            id: this.nextEntityId++,
            owner: 'enemy',
            kind: 'enemy_shot',
            shotStyle: pickNormal(),
            x: b.x - 46,
            y: b.y - 20,
            vx: -baseSpeed * 0.92,
            vy: -135,
            r: 13,
            damage: 1,
            life: 5,
            parried: false,
          });
        }
        if (isHydra) {
          this.projectiles.push({
            id: this.nextEntityId++,
            owner: 'enemy',
            kind: 'enemy_shot',
            shotStyle: 'fireball',
            x: b.x - 46,
            y: b.y + 24,
            vx: -baseSpeed * 0.92,
            vy: 135,
            r: 13,
            damage: 1,
            life: 5,
            parried: false,
          });
        }
      } else {
        this.projectiles.push({
          id: this.nextEntityId++,
          owner: 'enemy',
          kind: 'enemy_shot',
          shotStyle: pickNormal(),
          x: b.x - 48,
          y: b.y + 6,
          vx: (aimX / len) * baseSpeed,
          vy: (aimY / len) * (baseSpeed * 0.65),
          r: 14,
          damage: 1,
          life: 5,
          parried: false,
        });

        // Second angled shot for aggressive bosses & Hard Mode!
        if (b.phase === 2 || isHard || isHydra || b.attackCount % 3 === 1) {
          this.projectiles.push({
            id: this.nextEntityId++,
            owner: 'enemy',
            kind: 'enemy_shot',
            shotStyle: pickNormal(),
            x: b.x - 48,
            y: b.y - 12,
            vx: -baseSpeed * 0.95,
            vy: b.phase === 2 || isHydra ? -120 : -85,
            r: 13,
            damage: 1,
            life: 5,
            parried: false,
          });
        }

        // Triple fan burst (3 heads for Hydra, or Phase 2 fury)!
        if (isHydra || (b.phase === 2 && (isHard || b.attackCount % 4 === 3))) {
          this.projectiles.push({
            id: this.nextEntityId++,
            owner: 'enemy',
            kind: 'enemy_shot',
            shotStyle: pickNormal(),
            x: b.x - 48,
            y: b.y + 22,
            vx: -baseSpeed * 0.92,
            vy: isHydra ? 130 : 115,
            r: 13,
            damage: 1,
            life: 5,
            parried: false,
          });
        }
      }
    }

    // Grill boss periodically leaves sizzling BBQ sauce / ember puddles on the floor
    if (b.config.species === 'grill') {
      this.bossHazardTimer -= dt;
      if (this.bossHazardTimer <= 0 && this.hazards.length < 2) {
        this.bossHazardTimer = b.phase === 2 ? 3.2 : 4.4;
        this.hazards.push({
          id: this.nextEntityId++,
          kind: Math.random() < 0.6 ? 'bbq_puddle' : 'embers',
          x: this.viewW + 30,
          w: 84 + Math.random() * 34,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    // Spawn periodic syringe/heart/star pickups during boss duel
    this.bossItemTimer -= dt;
    if (this.bossItemTimer <= 0) {
      this.bossItemTimer = 5.0 + Math.random() * 2.0;
      const r = Math.random();
      const kind: Collectible['kind'] =
        this.player.hearts < this.player.maxHearts && r < 0.36
          ? 'heart'
          : this.player.phase < 5 && r < 0.68
            ? 'syringe'
            : r < 0.85
              ? 'star'
              : 'shield';
      const by = GROUND_Y - (100 + Math.random() * 190);
      this.items.push({
        id: this.nextEntityId++,
        kind,
        x: this.viewW + 40,
        y: by,
        baseY: by,
        r: 20,
        bobOffset: Math.random() * 4,
        collected: false,
      });
    }

    // Direct collision with Boss (Ram deals big damage!)
    const p = this.player;
    const dist = Math.hypot(p.x - b.x, p.y - b.y);
    if (dist < p.radius + 48) {
      if (p.ramTimer > 0 || p.overloadTimer > 0) {
        this.damageBoss(p.phase >= 4 ? 2 : 1, true);
        p.ramTimer = 0;
        p.vy = -260;
        p.invulnTimer = Math.max(p.invulnTimer, 0.7);
      } else {
        this.damagePlayer(b.x, b.y);
      }
    }
  }

  private damageBoss(dmg: number, fromRam = false) {
    const b = this.boss;
    if (!b || !b.active || b.defeated) return;

    b.hp = Math.max(0, b.hp - dmg);
    b.hitFlash = 0.16;
    this.score += dmg * 45 * Math.min(4, this.combo);
    this.shakeMag = Math.max(this.shakeMag, dmg >= 3 ? 11 : 6);
    sound.playBossHit();

    this.spawnStarBurst(b.x - 16, b.y, dmg >= 3 ? '#22D3EE' : '#FDE047', dmg >= 3 ? 12 : 7);
    this.spawnText(
      b.x,
      b.y - 54,
      fromRam ? `¡EMBESTIDA -${dmg}!` : dmg >= 3 ? `¡CONTRAATAQUE -${dmg}!` : `-${dmg}`,
      dmg >= 3 ? '#22D3EE' : '#FDE047',
      dmg >= 3 ? 25 : 21
    );

    if (b.phase === 1 && b.hp > 0 && b.hp <= b.maxHp * 0.5) {
      b.phase = 2;
      this.shakeMag = 12;
      sound.playBossAlert();
      this.showBanner('¡MODO FURIA!', b.config.name.toUpperCase(), '#EF4444', 2.0);
    }

    if (b.hp <= 0) {
      b.defeated = true;
      b.defeatTimer = 0;
      this.projectiles = [];
      this.hitstopTimer = 0.12;
      this.shakeMag = 16;
      sound.playBossDefeat();
      this.spawnStarBurst(b.x, b.y, '#FDE047', 28);
      this.spawnStarBurst(b.x, b.y, '#F472B6', 18);
      this.showBanner('¡JEFE VENCIDO!', '+1000 PUNTOS', '#FDE047', 2.2);
    }
    this.emitHud();
  }

  private updateProjectiles(dt: number) {
    const p = this.player;
    const b = this.boss;

    for (const proj of this.projectiles) {
      proj.x += proj.vx * dt;
      proj.y += proj.vy * dt;
      proj.life -= dt;

      if (proj.owner === 'player' || proj.owner === 'reflected') {
        // Hit enemies!
        for (const e of this.enemies) {
          if (!e.alive) continue;
          if (Math.hypot(proj.x - e.x, proj.y - e.y) < proj.r + Math.min(e.w, e.h) * 0.65) {
            e.alive = false;
            this.enemiesDefeated++;
            this.bumpCombo();
            const pts = Math.round(75 * this.combo * (p.cloverTimer > 0 ? 2 : 1));
            this.score += pts;
            sound.playEnemyBonk();
            this.spawnStarBurst(e.x, e.y, proj.kind === 'fire_blast' ? '#F97316' : '#38BDF8', 10);
            this.spawnText(
              e.x,
              e.y - 20,
              proj.kind === 'fire_blast' ? `¡QUEMADO! +${pts}` : `¡SPLASH! +${pts}`,
              proj.kind === 'fire_blast' ? '#FB923C' : '#7DD3FC',
              20
            );
            if (proj.kind !== 'mega_spit' && proj.kind !== 'fire_blast' && proj.owner !== 'reflected') {
              proj.life = 0;
            }
            break;
          }
        }

        // Hit Final Boss!
        if (b && b.active && !b.defeated && proj.life > 0) {
          if (Math.hypot(proj.x - b.x, proj.y - b.y) < proj.r + 52) {
            this.damageBoss(proj.damage);
            proj.life = 0;
          }
        }

        // Spit / Fire blast can neutralize normal enemy shots mid-air!
        if (proj.owner === 'player' && proj.life > 0) {
          for (const other of this.projectiles) {
            if (other.owner === 'enemy' && other.kind === 'enemy_shot' && other.life > 0) {
              if (Math.hypot(proj.x - other.x, proj.y - other.y) < proj.r + other.r + 6) {
                other.life = 0;
                if (proj.kind !== 'fire_blast') {
                  proj.life = 0;
                }
                this.spawnStarBurst(other.x, other.y, proj.kind === 'fire_blast' ? '#FDE047' : '#BAE6FD', 6);
                break;
              }
            }
          }
        }
      } else if (proj.owner === 'enemy') {
        const dist = Math.hypot(proj.x - p.x, proj.y - p.y);
        if (dist < proj.r + p.radius * 0.85) {
          if (proj.kind === 'parry_orb') {
            // Strict Parry rules:
            // 1) Fall/stomp from ABOVE onto the projectile (landing on top)
            const landedOnTop = p.vy > 25 && p.y < proj.y - proj.r * 0.1;
            // 2) Active RAM dash timed at the moment of impact
            const ramParry = p.ramTimer > 0;

            if (landedOnTop || ramParry) {
              this.executeParry(proj);
            } else {
              // Missed the parry! Take damage.
              this.damagePlayer(proj.x, proj.y);
              proj.life = 0;
            }
          } else {
            this.damagePlayer(proj.x, proj.y);
            proj.life = 0;
          }
        }
      }
    }

    this.projectiles = this.projectiles.filter(
      (pr) => pr.life > 0 && pr.x > -80 && pr.x < this.viewW + 120 && pr.y > -80 && pr.y < VIRTUAL_H + 80
    );
  }

  private updateTitleDemo(dt: number) {
    const speed = 155;
    this.scroll += speed * dt;
    const p = this.player;
    p.legCycle += speed * dt * 0.04;
    p.y = GROUND_Y - 125 + Math.sin(this.time * 3.1) * 34;
    p.rotation = Math.cos(this.time * 3.1) * 0.14;
    p.blinkTimer -= dt;
    if (p.blinkTimer < -0.1) p.blinkTimer = 2.6;

    for (const obs of this.obstacles) {
      obs.x -= speed * dt;
      if (obs.x + obs.w < -60) obs.x += this.viewW + 260;
    }
    for (const item of this.items) {
      item.x -= speed * dt;
      if (item.x < -50) item.x += this.viewW + 240;
    }
    if (Math.random() < 0.25) {
      this.particles.push({
        x: p.x - 28,
        y: p.y + (Math.random() - 0.5) * 16,
        vx: -100,
        vy: 15,
        size: 5 + Math.random() * 4,
        color: Math.random() < 0.5 ? '#FEF08A' : '#FFFFFF',
        life: 0.4,
        maxLife: 0.4,
        gravity: 10,
        rotation: 0,
        vRot: 5,
        shape: 'spark',
      });
    }
    this.updateParticles(dt);
  }

  private spawnPattern() {
    const startX = this.viewW + 90;
    const grainColors = ['#EAB308', '#FDE68A', '#9A6B42'];
    const rand = Math.random();

    const addCrate = (x: number, yBottom: number, w = 54, h = 54) => {
      this.obstacles.push({
        id: this.nextEntityId++,
        kind: 'crate',
        x,
        y: yBottom - h,
        w,
        h,
        glyph: Math.floor(Math.random() * 3),
        grainColor: '#EAB308',
        hp: 1,
        broken: false,
        hitFlash: 0,
      });
    };

    const addSack = (x: number, yBottom: number, stacked = false) => {
      const h = stacked ? 40 : 50;
      const w = stacked ? 56 : 48;
      this.obstacles.push({
        id: this.nextEntityId++,
        kind: stacked ? 'sack_stack' : 'sack',
        x,
        y: yBottom - h,
        w,
        h,
        glyph: 0,
        grainColor: grainColors[Math.floor(Math.random() * grainColors.length)],
        hp: 1,
        broken: false,
        hitFlash: 0,
      });
    };

    const addCoinArc = (cx: number, peakY: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const t = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
        this.items.push({
          id: this.nextEntityId++,
          kind: 'coin',
          x: cx + t * 56,
          y: peakY + t * t * 38,
          baseY: peakY + t * t * 38,
          r: 15,
          bobOffset: i * 0.45,
          collected: false,
        });
      }
    };

    const baseGy = (x: number) => this.getGroundY(x);
    if (rand < 0.2) {
      const gx = baseGy(startX + 28);
      addSack(startX - 52, baseGy(startX - 52));
      addCrate(startX, baseGy(startX));
      addCrate(startX + 56, baseGy(startX + 56));
      addCrate(startX + 28, gx - 54);
      addCoinArc(startX + 28, gx - 178, 3);
    } else if (rand < 0.38) {
      const gx = baseGy(startX + 28);
      addCrate(startX, baseGy(startX));
      addCrate(startX + 56, baseGy(startX + 56));
      addCrate(startX + 28, gx - 54);
      addSack(startX + 27, gx - 108, true);
      this.items.push({
        id: this.nextEntityId++,
        kind: 'clover',
        x: startX + 55,
        y: gx - 196,
        baseY: gx - 196,
        r: 18,
        bobOffset: Math.random() * 4,
        collected: false,
      });
    } else if (rand < 0.58) {
      const g1 = baseGy(startX);
      const g2 = baseGy(startX + 56);
      addCrate(startX, g1);
      addCrate(startX + 56, g2);
      addSack(startX, g1 - 54);
      addCrate(startX + 56, g2 - 54);
      addCrate(startX + 56, g2 - 108);
      this.items.push({
        id: this.nextEntityId++,
        kind: 'star',
        x: startX + 83,
        y: g2 - 210,
        baseY: g2 - 210,
        r: 19,
        bobOffset: Math.random() * 3,
        collected: false,
      });
    } else if (rand < 0.74) {
      const gx = baseGy(startX + 56);
      addCrate(startX, baseGy(startX));
      addCrate(startX + 56, gx);
      addCrate(startX + 112, baseGy(startX + 112));
      addCrate(startX + 56, gx - 54);
      addCoinArc(startX + 56, gx - 165, 4);
    } else if (rand < 0.88) {
      const beamY = GROUND_Y - 200;
      this.obstacles.push({
        id: this.nextEntityId++,
        kind: 'overhead_beam',
        x: startX,
        y: beamY - 56,
        w: 102,
        h: 56,
        glyph: 0,
        grainColor: '#EAB308',
        hp: 1,
        broken: false,
        hitFlash: 0,
      });
      addCoinArc(startX + 50, GROUND_Y - 92, 3);
    } else {
      addSack(startX, GROUND_Y);
      addSack(startX + 56, GROUND_Y, true);
      addCrate(startX + 114, GROUND_Y);
      addCoinArc(startX + 60, GROUND_Y - 150, 3);
    }

    // Generous syringes for instant visible phase transformation!
    if (this.syringeCooldown <= 0) {
      const syrY = GROUND_Y - (125 + Math.random() * 115);
      this.items.push({
        id: this.nextEntityId++,
        kind: 'syringe',
        x: startX + 175,
        y: syrY,
        baseY: syrY,
        r: 22,
        bobOffset: Math.random() * 5,
        collected: false,
      });
      this.syringeCooldown = this.player.phase < 5 ? 6.2 + Math.random() * 2.2 : 9.0 + Math.random() * 2.5;
    } else if (Math.random() < 0.28) {
      let bonusKind: Collectible['kind'] = 'clover';
      const pr = Math.random();
      if (this.player.hearts < this.player.maxHearts && pr < 0.34) {
        bonusKind = 'heart';
      } else if (!this.player.shieldActive && pr < 0.56) {
        bonusKind = 'shield';
      } else if (this.player.magnetTimer <= 0 && pr < 0.78) {
        bonusKind = 'magnet';
      } else {
        bonusKind = 'star';
      }
      const by = GROUND_Y - (110 + Math.random() * 110);
      this.items.push({
        id: this.nextEntityId++,
        kind: bonusKind,
        x: startX + 185,
        y: by,
        baseY: by,
        r: 19,
        bobOffset: Math.random() * 5,
        collected: false,
      });
    }

    // Spawn Ground Hazards (bubbling BBQ sauce, consomé, hot embers!)
    const hazardChance = this.level.id === 'restaurant' ? 0.68 : 0.25 + this.level.index * 0.035;
    if (Math.random() < hazardChance) {
      const hr = Math.random();
      const hKind: GroundHazard['kind'] =
        this.level.id === 'restaurant'
          ? hr < 0.45
            ? 'bbq_puddle'
            : hr < 0.78
              ? 'embers'
              : 'consomme'
          : hr < 0.45
            ? 'bbq_puddle'
            : hr < 0.76
              ? 'consomme'
              : 'embers';
      this.hazards.push({
        id: this.nextEntityId++,
        kind: hKind,
        x: startX + 215 + Math.random() * 55,
        w: 76 + Math.random() * 38,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Spawn BOTH a unique ground AND a unique flying enemy tailored to this level (60 unique total!)
    const effectiveEnemyChance = Math.min(0.99, this.level.enemyChance + (this.difficulty === 'HARD' ? 0.14 : 0));
    if (Math.random() < effectiveEnemyChance) {
      const wantFlying = Math.random() < 0.8 ? !this.lastSpawnedWasFlying : this.lastSpawnedWasFlying;
      this.lastSpawnedWasFlying = wantFlying;
      const spec = getLevelEnemySpec(this.level.id, wantFlying);
      const kind = spec.baseKind;
      const ex = startX + 205 + Math.random() * 85;
      const eFloor = this.getGroundY(ex);
      const ey = spec.isFlying
        ? eFloor - (140 + Math.random() * 125)
        : eFloor - (kind === 'pig' || kind === 'wolf' || kind === 'caiman' || kind === 'jaguar' ? 24 : 18);

      this.enemies.push({
        id: this.nextEntityId++,
        kind,
        x: ex,
        y: ey,
        baseY: ey,
        w: spec.w,
        h: spec.h,
        vx: spec.vx,
        vy: 0,
        phase: Math.random() * Math.PI * 2,
        alive: true,
        helmet: false,
        hopTimer: 0.9 + Math.random() * 0.75,
        fireTimer: 0.28 + Math.random() * 0.45,
        variantName: spec.name,
        accessory: spec.accessory,
        accentColor: spec.accent,
        secondaryColor: spec.secondary,
        hueFilter: spec.hueFilter,
        shotStyle: spec.shotStyle,
      });
    }
  }

  private getGroundY(screenX: number): number {
    return getGroundY(this.level.id, GROUND_Y, this.scroll, screenX);
  }

  private updateObstacles(dt: number, speed: number, prevBottom: number) {
    const p = this.player;
    const pCfg = getPhaseConfig(p.phase);
    const pr = p.radius * 0.8;

    for (const obs of this.obstacles) {
      if (obs.broken) continue;
      const prevFloor = this.getGroundY(obs.x + obs.w * 0.5);
      obs.x -= speed * dt;
      if (obs.kind !== 'overhead_beam') {
        obs.y += this.getGroundY(obs.x + obs.w * 0.5) - prevFloor;
      }
      if (obs.hitFlash > 0) obs.hitFlash -= dt;

      const pLeft = p.x - pr;
      const pRight = p.x + pr;
      const pTop = p.y - pr * 0.85;
      const pBottom = p.y + p.radius * 0.88;

      if (pRight > obs.x + 4 && pLeft < obs.x + obs.w - 4 && pBottom > obs.y + 4 && pTop < obs.y + obs.h - 4) {
        const isSack = obs.kind === 'sack' || obs.kind === 'sack_stack';
        const ramActive = p.ramTimer > 0 || p.overloadTimer > 0 || p.mutantTimer > 0;
        const canSmash =
          p.mutantTimer > 0 ||
          (ramActive && ((isSack && pCfg.canBreakSacks) || (!isSack && pCfg.canBreakCrates)));
        const passiveTitanSmash = p.phase === 5 && isSack && p.vy > -100;

        if (canSmash || passiveTitanSmash) {
          this.smashObstacle(obs);
          continue;
        }

        if (prevBottom <= obs.y + 18 && p.vy >= 0 && obs.kind !== 'overhead_beam') {
          p.y = obs.y - p.radius * 0.88;
          p.vy = 0;
          p.grounded = true;
          p.onObstacle = true;
          p.jumpCount = 0;
          continue;
        }

        this.damagePlayer(obs.x + obs.w / 2, obs.y + obs.h / 2);
        obs.broken = true;
        this.spawnWoodBurst(obs.x + obs.w / 2, obs.y + obs.h / 2, isSack ? '#E5C690' : '#C99358', 8);
      }
    }

    this.obstacles = this.obstacles.filter((o) => !o.broken && o.x + o.w > -100);
  }

  private updateHazards(dt: number, speed: number) {
    const p = this.player;
    const pBottom = p.y + p.radius * 0.88;

    for (const h of this.hazards) {
      h.x -= speed * dt;
      // Trigger damage when player steps into bubbling BBQ sauce, hot embers, or consomé
      const hzGroundY = this.getGroundY(h.x + h.w * 0.5);
      const onFloor = pBottom >= hzGroundY - 10;
      const overlapX = p.x + p.radius * 0.55 > h.x + 8 && p.x - p.radius * 0.55 < h.x + h.w - 8;
      if (onFloor && overlapX && p.ramTimer <= 0 && p.overloadTimer <= 0 && p.mutantTimer <= 0) {
        this.damagePlayer(p.x, hzGroundY - 8);
        const label =
          h.kind === 'bbq_puddle' ? '¡SALSA BBQ!' : h.kind === 'embers' ? '¡BRASAS!' : '¡CONSOMÉ!';
        const color = h.kind === 'bbq_puddle' ? '#FB923C' : h.kind === 'embers' ? '#F87171' : '#FDE047';
        this.spawnText(p.x, p.y - 54, label, color, 20);
      }
    }

    this.hazards = this.hazards.filter((h) => h.x + h.w > -120);
  }

  private smashObstacle(obs: Obstacle) {
    obs.broken = true;
    this.smashedCount++;
    this.bumpCombo();

    const isSack = obs.kind === 'sack' || obs.kind === 'sack_stack';
    const basePts = isSack ? 40 : 65;
    const pts = Math.round(basePts * this.combo * (this.player.cloverTimer > 0 ? 2 : 1));
    this.score += pts;

    sound.playSmash(!isSack);
    this.hitstopTimer = isSack ? 0.025 : 0.042;
    this.shakeMag = Math.max(this.shakeMag, isSack ? 6 : 10);

    const cx = obs.x + obs.w / 2;
    const cy = obs.y + obs.h / 2;
    this.spawnWoodBurst(cx, cy, isSack ? '#E5C690' : '#D99B52', isSack ? 12 : 16);
    this.spawnText(cx, cy - 18, `+${pts}`, '#FDE047', 22);

    if (Math.random() < 0.72) {
      this.items.push({
        id: this.nextEntityId++,
        kind: 'coin',
        x: cx,
        y: cy - 30,
        baseY: cy - 30,
        r: 15,
        bobOffset: Math.random() * 4,
        collected: false,
      });
    }
  }

  private updateEnemies(dt: number, speed: number, prevBottom: number) {
    const p = this.player;
    const pCfg = getPhaseConfig(p.phase);

    for (const e of this.enemies) {
      if (!e.alive) continue;
      e.x -= (speed + e.vx) * dt;

      const eGroundY = this.getGroundY(e.x);
      if (e.kind === 'bat' || e.kind === 'pigeon' || e.kind === 'robot') {
        e.y = e.baseY + Math.sin(this.time * 4.2 + e.phase) * 38;
      } else if (e.kind === 'eagle' || e.kind === 'toucan') {
        // Swooping sine-wave flight for eagles & toucans!
        e.y = e.baseY + Math.sin(this.time * 3.1 + e.phase) * 56;
      } else if (e.kind === 'pig' || e.kind === 'frog') {
        e.hopTimer -= dt;
        if (e.hopTimer <= 0 && e.y >= eGroundY - 24) {
          e.vy = e.kind === 'frog' ? -360 : -290;
          e.hopTimer = 1.35 + Math.random() * 0.9;
        }
        e.vy += 980 * dt;
        e.y += e.vy * dt;
        if (e.y >= eGroundY - 24) {
          e.y = eGroundY - 24;
          e.vy = 0;
        }
      } else if (e.kind === 'wolf' || e.kind === 'jaguar' || e.kind === 'shiba_ninja' || e.kind === 'cat') {
        // Fierce lunging leaps!
        e.hopTimer -= dt;
        if (e.hopTimer <= 0 && e.y >= eGroundY - 24) {
          e.vy = -345;
          e.hopTimer = 1.1 + Math.random() * 0.65;
        }
        e.vy += 1080 * dt;
        e.y += e.vy * dt;
        if (e.y >= eGroundY - 24) {
          e.y = eGroundY - 24;
          e.vy = 0;
        }
      } else if (e.kind === 'raccoon' || e.kind === 'squirrel' || e.kind === 'hamster') {
        // Quick scampering skips
        e.hopTimer -= dt;
        if (e.hopTimer <= 0 && e.y >= eGroundY - 20) {
          e.vy = -220;
          e.hopTimer = 0.85 + Math.random() * 0.65;
        }
        e.vy += 1020 * dt;
        e.y += e.vy * dt;
        if (e.y >= eGroundY - 20) {
          e.y = eGroundY - 20;
          e.vy = 0;
        }
      } else {
        // Non-hopping ground enemies (rat, caiman, crab, snake) hug the slope smoothly!
        e.y = eGroundY - 18;
      }

      // Enemies fire diverse food/BBQ projectiles aggressively while on screen (including parryable shots!)
      e.fireTimer -= dt;
      if (e.fireTimer <= 0 && e.x > p.x + 125 && e.x < this.viewW - 20) {
        // Faster reload on higher levels!
        const lvlFactor = Math.max(0.55, 1 - (this.level.index - 1) * 0.048);
        e.fireTimer = (0.98 + Math.random() * 0.62) * lvlFactor;
        const isParry = Math.random() < 0.48;
        const dx = p.x - e.x;
        const dy = p.y - e.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        const pSpeed = speed + 185;

        const pickStyle = (): ShotStyle => {
          if (e.kind === 'wolf') return Math.random() < 0.55 ? 'bone' : 'fork';
          if (e.kind === 'raccoon') return Math.random() < 0.55 ? 'taco' : 'chile';
          if (e.kind === 'eagle') return Math.random() < 0.5 ? 'chile' : 'bone';
          const pool: ShotStyle[] = ['spiky', 'chile', 'taco', 'fork', 'fireball'];
          return pool[Math.floor(Math.random() * pool.length)];
        };
        const shotStyle: ShotStyle = isParry
          ? this.level.id === 'restaurant' || e.kind === 'raccoon' || Math.random() < 0.55
            ? 'bbq_sauce'
            : 'spiky'
          : e.shotStyle ?? pickStyle();

        this.projectiles.push({
          id: this.nextEntityId++,
          owner: 'enemy',
          kind: isParry ? 'parry_orb' : 'enemy_shot',
          shotStyle,
          x: e.x - 18,
          y: e.y,
          vx: Math.min(-290, (dx / len) * pSpeed),
          vy: (dy / len) * (pSpeed * 0.42),
          r: isParry ? 17 : 12,
          damage: 1,
          life: 4.0,
          parried: false,
        });

        // Tough helmet pigs, wolves, eagles, or level 4+ bats can fire a second angled shot!
        if (
          (e.helmet || e.kind === 'wolf' || e.kind === 'eagle' || (e.kind === 'bat' && this.level.index >= 4)) &&
          Math.random() < 0.45
        ) {
          this.projectiles.push({
            id: this.nextEntityId++,
            owner: 'enemy',
            kind: 'enemy_shot',
            shotStyle: pickStyle(),
            x: e.x - 18,
            y: e.y - 10,
            vx: -pSpeed * 0.92,
            vy: -95,
            r: 11,
            damage: 1,
            life: 4.0,
            parried: false,
          });
        }
      }

      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const dist = Math.hypot(dx, dy);
      const hitDist = p.radius * 0.78 + Math.min(e.w, e.h) * 0.52;

      if (dist < hitDist) {
        const isRamming =
          (p.ramTimer > 0 && pCfg.canBreakEnemies) || p.overloadTimer > 0 || p.phase === 5 || p.mutantTimer > 0;
        const isStomp = p.vy > 40 && prevBottom < e.y + 8 && !e.helmet;

        if (isRamming || isStomp) {
          e.alive = false;
          this.enemiesDefeated++;
          this.bumpCombo();
          const basePts =
            e.kind === 'wolf' || e.kind === 'eagle' ? 110 : e.kind === 'pig' ? 95 : e.kind === 'raccoon' ? 85 : 65;
          const pts = Math.round(basePts * this.combo * (p.cloverTimer > 0 ? 2 : 1));
          this.score += pts;
          sound.playEnemyBonk();
          this.hitstopTimer = 0.032;
          this.shakeMag = Math.max(this.shakeMag, 8);
          if (isStomp && !isRamming) {
            p.vy = -420;
            p.squashX = 0.85;
            p.squashY = 1.2;
          }
          const burstColor =
            e.kind === 'bat'
              ? '#C084FC'
              : e.kind === 'pig'
                ? '#F9A8D4'
                : e.kind === 'wolf'
                  ? '#94A3B8'
                  : e.kind === 'raccoon'
                    ? '#A8A29E'
                    : e.kind === 'eagle'
                      ? '#F59E0B'
                      : '#9CA3AF';
          this.spawnStarBurst(e.x, e.y, burstColor, 12);
          this.spawnText(e.x, e.y - 24, isRamming ? `¡BOOM! +${pts}` : `+${pts}`, '#FDE047', 21);
        } else {
          this.damagePlayer(e.x, e.y);
          e.alive = false;
          this.spawnDust(e.x, e.y, 6);
        }
      }
    }

    this.enemies = this.enemies.filter((e) => e.alive && e.x > -90);
  }

  private updateItems(dt: number, speed: number) {
    const p = this.player;
    const magnetRange = p.magnetTimer > 0 ? 240 : p.phase === 5 ? 140 : 0;

    for (const item of this.items) {
      if (item.collected) continue;
      item.x -= speed * dt;

      if (magnetRange > 0 && item.kind === 'coin') {
        const dx = p.x - item.x;
        const dy = p.y - item.baseY;
        const dist = Math.hypot(dx, dy);
        if (dist < magnetRange && dist > 1) {
          const pull = 560 * dt;
          item.x += (dx / dist) * pull;
          item.baseY += (dy / dist) * pull;
        }
      }

      const dx = p.x - item.x;
      const dy = p.y - item.baseY;
      if (Math.hypot(dx, dy) < p.radius + item.r + 8) {
        item.collected = true;
        this.collectItem(item);
      }
    }

    this.items = this.items.filter((i) => !i.collected && i.x > -70);
  }

  private collectItem(item: Collectible) {
    const p = this.player;
    const cloverMult = p.cloverTimer > 0 ? 2 : 1;

    switch (item.kind) {
      case 'coin': {
        this.coinsRun++;
        this.save.totalCoins++;
        const pts = Math.round(15 * Math.min(4, 1 + (this.combo - 1) * 0.25) * cloverMult);
        this.score += pts;
        this.comboTimer = Math.max(this.comboTimer, COMBO_DURATION * 0.7);
        sound.playCoin(this.combo);
        this.spawnStarBurst(item.x, item.baseY, '#FDE047', 6);
        break;
      }
      case 'clover': {
        p.cloverTimer = 7.5;
        this.bumpCombo();
        const pts = 55 * cloverMult;
        this.score += pts;
        sound.playClover();
        this.spawnStarBurst(item.x, item.baseY, '#4ADE80', 10);
        this.spawnText(item.x, item.baseY - 22, '¡SUERTE x2!', '#4ADE80', 22);
        break;
      }
      case 'star': {
        const pts = 120 * cloverMult;
        this.score += pts;
        this.bumpCombo();
        p.ramCooldown = 0;
        p.spitAmmo = Math.min(p.maxSpitAmmo, p.spitAmmo + 2);
        sound.playStar();
        this.spawnStarBurst(item.x, item.baseY, '#FEF08A', 14);
        this.spawnText(item.x, item.baseY - 22, `¡ESTRELLA +2 DISPAROS!`, '#FDE047', 20);
        break;
      }
      case 'syringe': {
        p.totalSyringes++;
        p.ramCooldown = 0;
        p.spitAmmo = Math.min(p.maxSpitAmmo, p.spitAmmo + 4);
        this.score += 120 * cloverMult;
        sound.playSyringe();
        this.spawnStarBurst(item.x, item.baseY, '#34D399', 14);

        // IMMEDIATE evolution on EVERY syringe!
        if (p.phase < 5) {
          this.evolvePlayer();
        } else {
          p.overloadTimer = 4.2;
          p.shieldActive = true;
          this.score += 220;
          this.hitstopTimer = 0.05;
          this.shakeMag = 8;
          this.spawnText(p.x, p.y - 46, '¡SOBRECARGA TITÁN +4!', '#FDE047', 24);
        }
        break;
      }
      case 'heart': {
        p.hearts = Math.min(p.maxHearts, p.hearts + 1);
        sound.playHeart();
        this.spawnStarBurst(item.x, item.baseY, '#F87171', 10);
        this.spawnText(item.x, item.baseY - 22, '+1 VIDA', '#FCA5A5', 20);
        break;
      }
      case 'magnet': {
        p.magnetTimer = 8.5;
        sound.playStar();
        this.spawnStarBurst(item.x, item.baseY, '#38BDF8', 10);
        this.spawnText(item.x, item.baseY - 22, '¡IMÁN!', '#7DD3FC', 22);
        break;
      }
      case 'shield': {
        p.shieldActive = true;
        sound.playClover();
        this.spawnStarBurst(item.x, item.baseY, '#FACC15', 10);
        this.spawnText(item.x, item.baseY - 22, '¡ESCUDO!', '#FDE047', 22);
        break;
      }
    }
  }

  private evolvePlayer() {
    const p = this.player;
    const nextPhase = Math.min(5, p.phase + 1) as 1 | 2 | 3 | 4 | 5;
    p.phase = nextPhase;
    p.syringesInPhase = 0;
    const newCfg = getPhaseConfig(nextPhase);
    p.maxHearts = newCfg.maxHearts;
    p.hearts = Math.min(p.maxHearts, p.hearts + 1);
    p.maxRamCooldown = newCfg.ramCooldown;
    p.ramCooldown = 0;
    p.evolutionFlash = 1.0;
    p.squashX = 1.48;
    p.squashY = 1.48;
    this.hitstopTimer = 0.085;
    this.shakeMag = 12;
    this.score += 200 * nextPhase;

    if (nextPhase > this.save.maxPhaseReached) {
      this.save.maxPhaseReached = nextPhase;
    }

    sound.playEvolution();
    this.spawnStarBurst(p.x, p.y, '#FDE047', 24);
    this.spawnStarBurst(p.x, p.y, '#34D399', 16);
    this.particles.push({
      x: p.x,
      y: p.y,
      vx: 0,
      vy: 0,
      size: 56,
      color: '#FDE047',
      life: 0.5,
      maxLife: 0.5,
      gravity: 0,
      rotation: 0,
      vRot: 0,
      shape: 'ring',
    });

    const subMsg =
      nextPhase === 2
        ? '¡Creciste al instante! +4 disparos'
        : nextPhase === 3
          ? '¡Ya rompe costales y ratas al embestir!'
          : nextPhase === 4
            ? '¡ROMPE CAJAS Y MEGA ESCUPITAJOS!'
            : '¡PODER MÁXIMO! DESTRUCCIÓN TOTAL';
    this.showBanner(`¡EVOLUCIÓN! FASE ${nextPhase}: ${newCfg.name.toUpperCase()}`, subMsg, newCfg.accentColor, 2.5);
  }

  private damagePlayer(hx: number, hy: number) {
    const p = this.player;
    if (p.invulnTimer > 0) return;

    if (p.shieldActive) {
      p.shieldActive = false;
      p.invulnTimer = 1.0;
      sound.playSmash(false);
      hapticShield();
      this.shakeMag = 8;
      this.spawnStarBurst(p.x, p.y, '#FACC15', 14);
      this.spawnText(p.x, p.y - 36, '¡ESCUDO!', '#FDE047', 21);
      return;
    }

    p.hearts = Math.max(0, p.hearts - 1);
    p.parryStreak = 0;
    p.invulnTimer = 1.45;
    p.vy = -290;
    this.combo = 1;
    this.comboTimer = 0;
    this.shakeMag = 16;
    this.hitstopTimer = 0.065;
    sound.playHurt();
    hapticHit();
    this.spawnText(p.x, p.y - 34, '¡OUCH!', '#F87171', 24);
    this.spawnDust(hx, hy, 8);

    if (p.hearts <= 0) {
      this.finishRun(false);
    }
  }

  private completeLevel() {
    this.save.totalBossesDefeated++;
    this.score += (this.difficulty === 'HARD' ? 1600 : 1000) + this.player.hearts * 120;

    const wasHardUnlocked = this.save.hardModeUnlocked;
    const wasTrueEndingUnlocked = this.save.trueEndingUnlocked;
    if (this.difficulty === 'HARD') {
      this.save.hardCompletedLevels[this.level.id] = true;
    } else {
      this.save.completedLevels[this.level.id] = true;
    }

    const wasCapUnlocked = this.save.unlockedCapibara;
    const wasCheemsUnlocked = this.save.unlockedCheems;
    this.save.unlockedCapibara = isHeroUnlocked(this.save, 'capibara');
    this.save.unlockedCheems = isHeroUnlocked(this.save, 'cheems');
    this.save.hardModeUnlocked = areAllNormalLevelsCompleted(this.save);
    this.save.trueEndingUnlocked = areAllHardLevelsCompleted(this.save);

    // Remember the next unlocked level as the player's resume point!
    const nextCandidate = LEVELS[this.level.index % LEVELS.length];
    if (this.level.index < LEVELS.length && isLevelUnlocked(this.save, nextCandidate.id, this.difficulty)) {
      this.save.lastLevelId = nextCandidate.id;
      this.save.selectedHero = nextCandidate.hero;
    } else {
      this.save.lastLevelId = this.level.id;
    }

    // Trigger endings!
    if (
      this.difficulty === 'HARD' &&
      (this.hydraSpawned || (!wasTrueEndingUnlocked && this.save.trueEndingUnlocked))
    ) {
      this.pendingEnding = 'hard_true';
      this.showBanner('¡PAZ EN EL PÁRAMO!', 'Derrotaste al Borrego Mutado de 3 Cabezas', '#FDE047', 3.6);
    } else if (
      this.difficulty === 'NORMAL' &&
      (this.level.id === 'memeland' || (!wasHardUnlocked && this.save.hardModeUnlocked))
    ) {
      this.pendingEnding = 'normal_rescue';
      this.showBanner(
        '¡MAMÁ RESCATADA!',
        this.save.hardModeUnlocked ? '¡MODO HARD DESBLOQUEADO!' : '¡Los 3 héroes vencieron al Lobo!',
        '#F472B6',
        3.6
      );
    } else if (!wasCapUnlocked && this.save.unlockedCapibara) {
      // Strictly unlock next hero only when ALL 10 levels of the previous hero are completed!
      this.newlyUnlockedHero = 'capibara';
      this.showBanner('¡NUEVO PERSONAJE: CAPIBARA!', 'Completaste los 10 niveles de Borrego (1–10)', '#10B981', 3.4);
    } else if (!wasCheemsUnlocked && this.save.unlockedCheems) {
      this.newlyUnlockedHero = 'cheems';
      this.showBanner('¡NUEVO PERSONAJE: CHEEMS!', 'Completaste los 10 niveles de Capibara (11–20)', '#EC4899', 3.4);
    } else if (this.difficulty === 'NORMAL' && this.level.hero === 'borrego' && !this.save.unlockedCapibara) {
      const done = getHeroCompletedCount(this.save, 'borrego', 'NORMAL');
      if (this.level.index === 10) {
        this.showBanner(`Borrego: ${done}/10 niveles`, 'Completa todos para desbloquear a Capibara', '#F59E0B', 3.0);
      }
    } else if (this.difficulty === 'NORMAL' && this.level.hero === 'capibara' && !this.save.unlockedCheems) {
      const done = getHeroCompletedCount(this.save, 'capibara', 'NORMAL');
      if (this.level.index === 20) {
        this.showBanner(`Capibara: ${done}/10 niveles`, 'Completa todos para desbloquear a Cheems', '#EC4899', 3.0);
      }
    }

    sound.playLevelComplete();
    this.spawnStarBurst(this.player.x, this.player.y, '#FDE047', 28);
    this.finishRun(true);
  }

  private finishRun(cleared: boolean) {
    const finalScore = Math.round(this.score);
    this.score = finalScore;
    sound.stopMusic();

    this.save.totalRuns++;
    this.save.totalCratesSmashed += this.smashedCount;
    this.save.totalEnemiesDefeated += this.enemiesDefeated;

    if (finalScore > this.save.bestScore) {
      this.save.bestScore = finalScore;
      this.isNewBest = true;
    }
    const bestMap = this.difficulty === 'HARD' ? this.save.hardLevelBest : this.save.levelBest;
    const starMap = this.difficulty === 'HARD' ? this.save.hardLevelStars : this.save.levelStars;
    if (finalScore > (bestMap[this.level.id] ?? 0)) {
      bestMap[this.level.id] = finalScore;
    }

    const stars = this.computeStars(finalScore, cleared);
    if (stars > (starMap[this.level.id] ?? 0)) {
      starMap[this.level.id] = stars;
    }

    writeSaveData(this.save);
    this.screen = cleared ? 'LEVEL_COMPLETE' : 'GAME_OVER';
    if (!cleared) sound.playGameOver();
    this.emitHud();
  }

  private computeStars(score: number, cleared: boolean): number {
    const [t1, t2, t3] = this.level.starThresholds;
    if (cleared && score >= t3) return 3;
    if (cleared && score >= t2) return 2;
    if (cleared || score >= t1) return 1;
    return 0;
  }

  private bumpCombo() {
    this.combo = Math.min(10, this.combo + 1);
    this.comboTimer = COMBO_DURATION;
  }

  private spawnDust(x: number, y: number, count: number) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 20,
        y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 160,
        vy: -40 - Math.random() * 90,
        size: 6 + Math.random() * 6,
        color: '#F5EAD2',
        life: 0.35 + Math.random() * 0.2,
        maxLife: 0.55,
        gravity: 160,
        rotation: 0,
        vRot: 0,
        shape: 'circle',
      });
    }
  }

  private spawnWoodBurst(x: number, y: number, color: string, count: number) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 140 + Math.random() * 260;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp + 80,
        vy: Math.sin(a) * sp - 120,
        size: 6 + Math.random() * 7,
        color: i % 3 === 0 ? '#FEF08A' : color,
        life: 0.5 + Math.random() * 0.28,
        maxLife: 0.78,
        gravity: 780,
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 14,
        shape: i % 4 === 0 ? 'star' : 'wood',
      });
    }
  }

  private spawnStarBurst(x: number, y: number, color: string, count: number) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const sp = 90 + Math.random() * 210;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 60,
        size: 6 + Math.random() * 6,
        color,
        life: 0.42 + Math.random() * 0.24,
        maxLife: 0.66,
        gravity: 340,
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 10,
        shape: i % 2 === 0 ? 'star' : 'spark',
      });
    }
  }

  private spawnText(x: number, y: number, text: string, color: string, size = 20) {
    this.texts.push({
      x,
      y,
      vy: -68,
      text,
      color,
      size,
      life: 0.98,
      maxLife: 0.98,
    });
  }

  private updateParticles(dt: number) {
    for (const pt of this.particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += pt.gravity * dt;
      pt.rotation += pt.vRot * dt;
      pt.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  private updateTexts(dt: number) {
    for (const ft of this.texts) {
      ft.y += ft.vy * dt;
      ft.vy *= 0.94;
      ft.life -= dt;
    }
    this.texts = this.texts.filter((t) => t.life > 0);
  }

  private render() {
    const scale = this.renderScale;
    const offsetY = this.renderOffsetY;
    this.ctx.save();
    this.ctx.setTransform(scale, 0, 0, scale, 0, 0);

    const visibleWorldH = this.canvas.height / Math.max(0.0001, scale);
    if (offsetY > 0 || visibleWorldH > VIRTUAL_H + 1) {
      // Seamless themed bands above and below the horizontal playfield on portrait screens
      this.ctx.fillStyle = this.level.skyTop;
      this.ctx.fillRect(0, 0, this.viewW, offsetY + 4);
      this.ctx.fillStyle = this.level.groundMain;
      this.ctx.fillRect(0, offsetY + VIRTUAL_H - 4, this.viewW, visibleWorldH - (offsetY + VIRTUAL_H) + 12);
    }

    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.rect(0, offsetY, this.viewW, VIRTUAL_H);
    this.ctx.clip();
    this.ctx.translate(0, offsetY);

    const shakeX = this.shakeMag > 0 ? (Math.random() - 0.5) * this.shakeMag * 2 : 0;
    const shakeY = this.shakeMag > 0 ? (Math.random() - 0.5) * this.shakeMag * 2 : 0;

    renderGameWorld({
      ctx: this.ctx,
      w: this.viewW,
      h: this.viewH,
      groundY: GROUND_Y,
      scroll: this.scroll,
      time: this.time,
      level: this.level,
      player: this.player,
      obstacles: this.obstacles,
      hazards: this.hazards,
      enemies: this.enemies,
      items: this.items,
      projectiles: this.projectiles,
      boss: this.boss,
      particles: this.particles,
      texts: this.texts,
      finishX: this.finishX,
      shakeX,
      shakeY,
    });

    this.ctx.restore();
    this.ctx.restore();
  }

  private emitHud() {
    const p = this.player;
    const pCfg = getHeroPhaseConfig(this.hero, p.phase);
    const ramReadyPct =
      p.ramCooldown <= 0 ? 100 : Math.round((1 - p.ramCooldown / p.maxRamCooldown) * 100);
    const progressPct =
      this.boss?.active
        ? 100
        : this.mode === 'STORY'
          ? Math.min(100, Math.round((this.distance / this.level.distanceGoal) * 100))
          : Math.min(100, Math.round(((this.distance % 1800) / 1800) * 100));

    this.onHudUpdate({
      screen: this.screen,
      mode: this.mode,
      difficulty: this.difficulty,
      hardModeUnlocked: this.save.hardModeUnlocked,
      trueEndingUnlocked: this.save.trueEndingUnlocked,
      pendingEnding: this.pendingEnding,
      hero: this.hero,
      selectedSkinId: this.getSelectedSkinId(this.hero),
      unlockedCapibara: this.save.unlockedCapibara,
      unlockedCheems: this.save.unlockedCheems,
      newlyUnlockedHero: this.newlyUnlockedHero,
      levelId: this.level.id,
      levelIndex: this.level.index,
      levelName: this.level.name,
      score: Math.round(this.score),
      bestScore: Math.max(this.save.bestScore, Math.round(this.score)),
      coinsRun: this.coinsRun,
      totalCoins: this.save.totalCoins,
      hearts: p.hearts,
      maxHearts: p.maxHearts,
      phase: p.phase,
      phaseName: pCfg.name,
      syringesInPhase: p.syringesInPhase,
      syringesNeeded: pCfg.syringesNeeded,
      totalSyringes: p.totalSyringes,
      spitAmmo: p.spitAmmo,
      maxSpitAmmo: p.maxSpitAmmo,
      ramReadyPct,
      ramActive: p.ramTimer > 0 || p.overloadTimer > 0,
      parryNearby: this.hasParryNearby(),
      parriesCount: this.parriesCount,
      parryStreak: p.parryStreak,
      mutantActive: p.mutantTimer > 0,
      mutantTimer: p.mutantTimer,
      canBreakCrates: pCfg.canBreakCrates,
      canBreakSacks: pCfg.canBreakSacks,
      combo: this.combo,
      comboTimerPct: this.combo > 1 ? Math.max(0, Math.min(100, (this.comboTimer / COMBO_DURATION) * 100)) : 0,
      cloverActive: p.cloverTimer > 0,
      magnetActive: p.magnetTimer > 0,
      shieldActive: p.shieldActive,
      progressPct,
      distance: Math.round(this.distance),
      distanceGoal: this.level.distanceGoal,
      smashedCount: this.smashedCount,
      enemiesDefeated: this.enemiesDefeated,
      bossActive: Boolean(this.boss?.active),
      bossName: this.boss?.config.name ?? '',
      bossHp: this.boss?.hp ?? 0,
      bossMaxHp: this.boss?.maxHp ?? 1,
      bossPhase: this.boss?.phase ?? 1,
      bossDefeated: Boolean(this.boss?.defeated),
      starsEarned: this.computeStars(Math.round(this.score), this.screen === 'LEVEL_COMPLETE'),
      bannerText: this.bannerText,
      bannerSub: this.bannerSub,
      bannerColor: this.bannerColor,
      soundOn: this.save.soundOn,
      musicOn: this.save.musicOn,
      isNewBest: this.isNewBest,
    });
  }
}
