import { getLevelsForHero, LEVELS } from './data';
import type { GameDifficulty, HeroId, LevelId, SaveData } from './types';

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

export function getHeroCompletedCount(
  save: SaveData,
  hero: HeroId,
  difficulty: GameDifficulty = 'NORMAL'
): number {
  const map = difficulty === 'HARD' ? save.hardCompletedLevels : save.completedLevels;
  return getLevelsForHero(hero).filter((lvl) => Boolean(map?.[lvl.id])).length;
}

export function getTotalCompletedCount(
  save: SaveData,
  difficulty: GameDifficulty = 'NORMAL'
): number {
  const map = difficulty === 'HARD' ? save.hardCompletedLevels : save.completedLevels;
  return LEVELS.filter((lvl) => Boolean(map?.[lvl.id])).length;
}

export function areHeroLevelsCompleted(
  save: SaveData,
  hero: HeroId,
  difficulty: GameDifficulty = 'NORMAL'
): boolean {
  const map = difficulty === 'HARD' ? save.hardCompletedLevels : save.completedLevels;
  return getLevelsForHero(hero).every((lvl) => Boolean(map?.[lvl.id]));
}

export function areAllNormalLevelsCompleted(save: SaveData): boolean {
  return LEVELS.every((lvl) => Boolean(save.completedLevels?.[lvl.id]));
}

export function areAllHardLevelsCompleted(save: SaveData): boolean {
  return LEVELS.every((lvl) => Boolean(save.hardCompletedLevels?.[lvl.id]));
}

export function isHeroUnlocked(save: SaveData, hero: HeroId): boolean {
  if (hero === 'borrego') return true;
  if (hero === 'capibara') return areHeroLevelsCompleted(save, 'borrego', 'NORMAL');
  return areHeroLevelsCompleted(save, 'borrego', 'NORMAL') && areHeroLevelsCompleted(save, 'capibara', 'NORMAL');
}

export function isLevelCompleted(
  save: SaveData,
  levelId: LevelId,
  difficulty: GameDifficulty = 'NORMAL'
): boolean {
  const map = difficulty === 'HARD' ? save.hardCompletedLevels : save.completedLevels;
  return Boolean(map?.[levelId]);
}

export function isLevelUnlocked(
  save: SaveData,
  levelId: LevelId,
  difficulty: GameDifficulty = 'NORMAL'
): boolean {
  const lvl = LEVELS.find((l) => l.id === levelId);
  if (!lvl) return false;
  // Once Hard Mode is unlocked (all 30 Normal levels completed), all 30 levels can be replayed in HARD!
  if (difficulty === 'HARD') {
    return Boolean(save.hardModeUnlocked || areAllNormalLevelsCompleted(save));
  }
  if (!isHeroUnlocked(save, lvl.hero)) return false;
  const heroLevels = getLevelsForHero(lvl.hero);
  const idxInHero = heroLevels.findIndex((l) => l.id === levelId);
  if (idxInHero <= 0) return true;
  return Boolean(save.completedLevels?.[heroLevels[idxInHero - 1].id]);
}

export function getFurthestUnlockedLevelId(
  save: SaveData,
  hero: HeroId,
  difficulty: GameDifficulty = 'NORMAL'
): LevelId {
  const heroLevels = getLevelsForHero(hero);
  if (difficulty === 'HARD') {
    const firstIncomplete = heroLevels.find((l) => !save.hardCompletedLevels?.[l.id]);
    return (firstIncomplete ?? heroLevels[heroLevels.length - 1]).id;
  }
  let furthest = heroLevels[0].id;
  for (const lvl of heroLevels) {
    if (isLevelUnlocked(save, lvl.id, 'NORMAL')) {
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
  hardLevelBest: createEmptyLevelMap(),
  hardLevelStars: createEmptyLevelMap(),
  hardCompletedLevels: createEmptyCompletedMap(),
  hardModeUnlocked: false,
  trueEndingUnlocked: false,
  soundOn: true,
  musicOn: true,
  selectedHero: 'borrego',
  lastLevelId: 'meadow',
  selectedDifficulty: 'NORMAL',
  ownedSkins: [],
  selectedSkins: {
    borrego: 'classic',
    capibara: 'classic',
    cheems: 'classic',
  },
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
    const hardCompletedLevels: Record<LevelId, boolean> = {
      ...base.hardCompletedLevels,
      ...(parsed.hardCompletedLevels ?? {}),
    };
    const normalized: SaveData = {
      ...base,
      ...parsed,
      levelBest: { ...base.levelBest, ...(parsed.levelBest ?? {}) },
      levelStars: { ...base.levelStars, ...(parsed.levelStars ?? {}) },
      completedLevels,
      hardLevelBest: { ...base.hardLevelBest, ...(parsed.hardLevelBest ?? {}) },
      hardLevelStars: { ...base.hardLevelStars, ...(parsed.hardLevelStars ?? {}) },
      hardCompletedLevels,
      ownedSkins: Array.isArray(parsed.ownedSkins) ? [...new Set(parsed.ownedSkins)] : [],
      selectedSkins: {
        ...base.selectedSkins,
        ...(parsed.selectedSkins ?? {}),
      },
      unlockedCapibara: false,
      unlockedCheems: false,
      hardModeUnlocked: false,
      trueEndingUnlocked: false,
    };
    normalized.unlockedCapibara = isHeroUnlocked(normalized, 'capibara');
    normalized.unlockedCheems = isHeroUnlocked(normalized, 'cheems');
    normalized.hardModeUnlocked = areAllNormalLevelsCompleted(normalized);
    normalized.trueEndingUnlocked = areAllHardLevelsCompleted(normalized);

    if (normalized.selectedDifficulty === 'HARD' && !normalized.hardModeUnlocked) {
      normalized.selectedDifficulty = 'NORMAL';
    }
    if (normalized.selectedHero === 'capibara' && !normalized.unlockedCapibara) {
      normalized.selectedHero = 'borrego';
    }
    if (normalized.selectedHero === 'cheems' && !normalized.unlockedCheems) {
      normalized.selectedHero = normalized.unlockedCapibara ? 'capibara' : 'borrego';
    }
    const diff = normalized.selectedDifficulty ?? 'NORMAL';
    if (!normalized.lastLevelId || !isLevelUnlocked(normalized, normalized.lastLevelId, diff)) {
      normalized.lastLevelId = getFurthestUnlockedLevelId(normalized, normalized.selectedHero, diff);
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
