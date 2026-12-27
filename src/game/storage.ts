import { getLevelsForHero, LEVELS } from './data';
import type { HeroId, LevelId, SaveData } from './types';

const STORAGE_KEY = 'super_borrego_save_v1';

const createEmptyLevelMap = (): Record<LevelId, number> => {
  const map = {} as Record<LevelId, number>;
  for (const level of LEVELS) {
    map[level.id] = 0;
  }
  return map;
};

const createEmptyCompletedMap = (): Record<LevelId, boolean> => {
  const map = {} as Record<LevelId, boolean>;
  for (const level of LEVELS) {
    map[level.id] = false;
  }
  return map;
};

export function getHeroCompletedCount(save: SaveData, hero: HeroId): number {
  return getLevelsForHero(hero).filter((lvl) => Boolean(save.completedLevels?.[lvl.id])).length;
}

export function areHeroLevelsCompleted(save: SaveData, hero: HeroId): boolean {
  return getLevelsForHero(hero).every((lvl) => Boolean(save.completedLevels?.[lvl.id]));
}

export function isHeroUnlocked(save: SaveData, hero: HeroId): boolean {
  if (hero === 'borrego') return true;
  if (hero === 'capibara') return areHeroLevelsCompleted(save, 'borrego');
  return areHeroLevelsCompleted(save, 'borrego') && areHeroLevelsCompleted(save, 'capibara');
}

export function isLevelCompleted(save: SaveData, levelId: LevelId): boolean {
  return Boolean(save.completedLevels?.[levelId]);
}

export function isLevelUnlocked(save: SaveData, levelId: LevelId): boolean {
  const lvl = LEVELS.find((l) => l.id === levelId);
  if (!lvl) return false;
  if (!isHeroUnlocked(save, lvl.hero)) return false;
  const heroLevels = getLevelsForHero(lvl.hero);
  const idxInHero = heroLevels.findIndex((l) => l.id === levelId);
  if (idxInHero <= 0) return true;
  return Boolean(save.completedLevels?.[heroLevels[idxInHero - 1].id]);
}

export function getFurthestUnlockedLevelId(save: SaveData, hero: HeroId): LevelId {
  const heroLevels = getLevelsForHero(hero);
  let furthest = heroLevels[0].id;
  for (const lvl of heroLevels) {
    if (isLevelUnlocked(save, lvl.id)) {
      furthest = lvl.id;
    } else {
      break;
    }
  }
  return furthest;
}

export const defaultSaveData = (): SaveData => ({
  bestScore: 0,
  totalCoins: 0,
  maxPhaseReached: 1,
  totalCratesSmashed: 0,
  totalEnemiesDefeated: 0,
  totalParries: 0,
  totalBossesDefeated: 0,
  totalRuns: 0,
  levelBest: createEmptyLevelMap(),
  levelStars: createEmptyLevelMap(),
  completedLevels: createEmptyCompletedMap(),
  soundOn: true,
  musicOn: true,
  selectedHero: 'borrego',
  lastLevelId: 'meadow',
  unlockedCapibara: false,
  unlockedCheems: false,
});

export function loadSaveData(): SaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSaveData();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const base = defaultSaveData();
    const completedLevels: Record<LevelId, boolean> = {
      ...base.completedLevels,
      ...(parsed.completedLevels ?? {}),
    };
    // Enforce strict sequential progression: hero unlocks ALWAYS derive from completing all 10 levels!
    const normalized: SaveData = {
      ...base,
      ...parsed,
      levelBest: { ...base.levelBest, ...(parsed.levelBest ?? {}) },
      levelStars: { ...base.levelStars, ...(parsed.levelStars ?? {}) },
      completedLevels,
      unlockedCapibara: false,
      unlockedCheems: false,
    };
    normalized.unlockedCapibara = isHeroUnlocked(normalized, 'capibara');
    normalized.unlockedCheems = isHeroUnlocked(normalized, 'cheems');
    if (normalized.selectedHero === 'capibara' && !normalized.unlockedCapibara) {
      normalized.selectedHero = 'borrego';
    }
    if (normalized.selectedHero === 'cheems' && !normalized.unlockedCheems) {
      normalized.selectedHero = normalized.unlockedCapibara ? 'capibara' : 'borrego';
    }
    if (!normalized.lastLevelId || !isLevelUnlocked(normalized, normalized.lastLevelId)) {
      normalized.lastLevelId = getFurthestUnlockedLevelId(normalized, normalized.selectedHero);
    } else {
      const lastLvl = LEVELS.find((l) => l.id === normalized.lastLevelId);
      if (lastLvl) {
        normalized.selectedHero = lastLvl.hero;
      }
    }
    return normalized;
  } catch {
    return defaultSaveData();
  }
}

export function writeSaveData(data: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}
