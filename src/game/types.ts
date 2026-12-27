export type GameScreen =
  | 'TITLE_MENU'
  | 'LEVEL_SELECT'
  | 'PHASES_GUIDE'
  | 'SKINS_SHOP'
  | 'PLAYING'
  | 'PAUSED'
  | 'LEVEL_COMPLETE'
  | 'GAME_OVER';

export type GameMode = 'STORY' | 'ENDLESS';

export type GameDifficulty = 'NORMAL' | 'HARD';

export type EndingKind = 'none' | 'normal_rescue' | 'hard_true';

export type HeroId = 'borrego' | 'capibara' | 'cheems';

export type LevelId =
  | 'meadow'
  | 'warehouse'
  | 'gym'
  | 'cdmx'
  | 'bikes'
  | 'office'
  | 'trailer'
  | 'clouds'
  | 'orange_racks'
  | 'restaurant'
  // Capibara (11-20)
  | 'swamp'
  | 'hotsprings'
  | 'jungle'
  | 'river'
  | 'beach'
  | 'waterfall'
  | 'bamboo'
  | 'market'
  | 'volcano'
  | 'spa_palace'
  // Cheems (21-30)
  | 'park'
  | 'tokyo'
  | 'arcade'
  | 'cyber'
  | 'bakery'
  | 'rooftop'
  | 'subway'
  | 'museum'
  | 'space'
  | 'memeland';

export type ObstacleKind = 'crate' | 'sack' | 'sack_stack' | 'overhead_beam';

export type EnemyKind =
  | 'rat'
  | 'bat'
  | 'pig'
  | 'wolf'
  | 'raccoon'
  | 'eagle'
  // Capibara enemies
  | 'caiman'
  | 'toucan'
  | 'crab'
  | 'snake'
  | 'jaguar'
  | 'frog'
  // Cheems enemies
  | 'cat'
  | 'pigeon'
  | 'squirrel'
  | 'shiba_ninja'
  | 'robot'
  | 'hamster';

export type ShotStyle = 'spiky' | 'chile' | 'bone' | 'fork' | 'fireball' | 'taco' | 'bbq_sauce';

export interface GroundHazard {
  id: number;
  kind: 'bbq_puddle' | 'embers' | 'consomme';
  x: number;
  w: number;
  phase: number;
}

export type ItemKind =
  | 'coin'
  | 'clover'
  | 'star'
  | 'syringe'
  | 'heart'
  | 'magnet'
  | 'shield';

export interface EvolutionPhase {
  phase: 1 | 2 | 3 | 4 | 5;
  name: string;
  shortName: string;
  subtitle: string;
  scale: number;
  syringesNeeded: number;
  canBreakSacks: boolean;
  canBreakCrates: boolean;
  canBreakEnemies: boolean;
  ramCooldown: number;
  ramDuration: number;
  ramSpeedBonus: number;
  hornColor: string;
  hornTipColor: string;
  accentColor: string;
  badgeColor: string;
  maxHearts: number;
  pointBonus: number;
}

export type ProjectileOwner = 'player' | 'enemy' | 'reflected';

export type ProjectileKind = 'spit' | 'mega_spit' | 'fire_blast' | 'enemy_shot' | 'parry_orb';

export interface BossConfig {
  levelId: LevelId;
  name: string;
  title: string;
  species: 'pig' | 'rat' | 'bat' | 'grill' | 'caiman' | 'cat' | 'syringe' | 'wolf' | 'hydra_sheep' | 'godin_vamp';
  maxHp: number;
  bodyColor: string;
  accentColor: string;
  accessory: 'crown' | 'hardhat' | 'headband' | 'aztec' | 'helmet' | 'tie' | 'cap' | 'cloud' | 'rack' | 'grill';
  fireInterval: number;
  speed: number;
}

export interface BossState {
  active: boolean;
  config: BossConfig;
  x: number;
  y: number;
  baseY: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  vy: number;
  phase: 1 | 2;
  fireTimer: number;
  moveTimer: number;
  hitFlash: number;
  entering: boolean;
  defeated: boolean;
  defeatTimer: number;
  attackCount: number;
}

export interface Projectile {
  id: number;
  owner: ProjectileOwner;
  kind: ProjectileKind;
  shotStyle: ShotStyle;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  damage: number;
  life: number;
  parried: boolean;
  skinId?: string;
}

export interface LevelConfig {
  id: LevelId;
  hero: HeroId;
  index: number;
  name: string;
  shortName: string;
  description: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  groundTop: string;
  groundMain: string;
  groundEdge: string;
  accent: string;
  badgeBg: string;
  baseSpeed: number;
  maxSpeed: number;
  distanceGoal: number;
  spawnInterval: number;
  enemyChance: number;
  ratWeight: number;
  batWeight: number;
  pigWeight: number;
  wolfWeight: number;
  raccoonWeight: number;
  eagleWeight: number;
  enemyPool?: EnemyKind[];
  crateStyle: 'wood' | 'steel' | 'gym' | 'cardboard' | 'bike' | 'office' | 'pallet' | 'cloud' | 'orange' | 'restaurant';
  starThresholds: [number, number, number];
}

export interface PlayerState {
  hero: HeroId;
  skinId?: string;
  x: number;
  y: number;
  vy: number;
  radius: number;
  phase: 1 | 2 | 3 | 4 | 5;
  syringesInPhase: number;
  totalSyringes: number;
  hearts: number;
  maxHearts: number;
  spitAmmo: number;
  maxSpitAmmo: number;
  spitCooldown: number;
  grounded: boolean;
  onObstacle: boolean;
  jumpCount: number;
  rotation: number;
  squashX: number;
  squashY: number;
  legCycle: number;
  blinkTimer: number;
  invulnTimer: number;
  ramTimer: number;
  ramCooldown: number;
  maxRamCooldown: number;
  magnetTimer: number;
  cloverTimer: number;
  shieldActive: boolean;
  evolutionFlash: number;
  overloadTimer: number;
  flapTrailTimer: number;
  parryAnimTimer: number;
  parryStreak: number;
  mutantTimer: number;
}

export interface Obstacle {
  id: number;
  kind: ObstacleKind;
  x: number;
  y: number;
  w: number;
  h: number;
  glyph: number;
  grainColor: string;
  hp: number;
  broken: boolean;
  hitFlash: number;
}

export interface Enemy {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  baseY: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  phase: number;
  alive: boolean;
  helmet: boolean;
  hopTimer: number;
  fireTimer: number;
  variantName?: string;
  accessory?: string;
  accentColor?: string;
  secondaryColor?: string;
  hueFilter?: string;
  shotStyle?: ShotStyle;
}

export interface Collectible {
  id: number;
  kind: ItemKind;
  x: number;
  y: number;
  baseY: number;
  r: number;
  bobOffset: number;
  collected: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  outline?: string;
  life: number;
  maxLife: number;
  gravity: number;
  rotation: number;
  vRot: number;
  shape: 'circle' | 'spark' | 'wood' | 'dust' | 'star' | 'wool' | 'ring';
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export interface HudSnapshot {
  screen: GameScreen;
  mode: GameMode;
  difficulty: GameDifficulty;
  hardModeUnlocked: boolean;
  trueEndingUnlocked: boolean;
  pendingEnding: EndingKind;
  hero: HeroId;
  selectedSkinId: string;
  unlockedCapibara: boolean;
  unlockedCheems: boolean;
  newlyUnlockedHero: HeroId | null;
  levelId: LevelId;
  levelIndex: number;
  levelName: string;
  score: number;
  bestScore: number;
  coinsRun: number;
  totalCoins: number;
  hearts: number;
  maxHearts: number;
  phase: 1 | 2 | 3 | 4 | 5;
  phaseName: string;
  syringesInPhase: number;
  syringesNeeded: number;
  totalSyringes: number;
  spitAmmo: number;
  maxSpitAmmo: number;
  ramReadyPct: number;
  ramActive: boolean;
  parryNearby: boolean;
  parriesCount: number;
  parryStreak: number;
  mutantActive: boolean;
  mutantTimer: number;
  canBreakCrates: boolean;
  canBreakSacks: boolean;
  combo: number;
  comboTimerPct: number;
  cloverActive: boolean;
  magnetActive: boolean;
  shieldActive: boolean;
  progressPct: number;
  distance: number;
  distanceGoal: number;
  smashedCount: number;
  enemiesDefeated: number;
  bossActive: boolean;
  bossName: string;
  bossHp: number;
  bossMaxHp: number;
  bossPhase: 1 | 2;
  bossDefeated: boolean;
  starsEarned: number;
  bannerText: string | null;
  bannerSub: string | null;
  bannerColor: string;
  soundOn: boolean;
  musicOn: boolean;
  isNewBest: boolean;
}

export interface SaveData {
  bestScore: number;
  totalCoins: number;
  maxPhaseReached: number;
  totalCratesSmashed: number;
  totalEnemiesDefeated: number;
  totalParries: number;
  totalBossesDefeated: number;
  totalRuns: number;
  levelBest: Record<LevelId, number>;
  levelStars: Record<LevelId, number>;
  completedLevels: Record<LevelId, boolean>;
  hardLevelBest: Record<LevelId, number>;
  hardLevelStars: Record<LevelId, number>;
  hardCompletedLevels: Record<LevelId, boolean>;
  hardModeUnlocked: boolean;
  trueEndingUnlocked: boolean;
  soundOn: boolean;
  musicOn: boolean;
  selectedHero: HeroId;
  lastLevelId?: LevelId;
  selectedDifficulty?: GameDifficulty;
  ownedSkins: string[];
  selectedSkins: Record<HeroId, string>;
  unlockedCapibara: boolean;
  unlockedCheems: boolean;
}
