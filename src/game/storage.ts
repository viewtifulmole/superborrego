import { LEVELS } from './data';
import type { LevelId, SaveData } from './types';

const STORAGE_KEY = 'super_borrego_save_v1';

const createEmptyLevelMap = (): Record<LevelId, number> => {
  const map = {} as Record<LevelId, number>;
  for (const level of LEVELS) {
    map[level.id] = 0;
  }
  return map;
};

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
  soundOn: true,
  musicOn: true,
  selectedHero: 'borrego',
  unlockedCapibara: false,
  unlockedCheems: false,
});

export function loadSaveData(): SaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSaveData();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const base = defaultSaveData();
    return {
      ...base,
      ...parsed,
      levelBest: { ...base.levelBest, ...(parsed.levelBest ?? {}) },
      levelStars: { ...base.levelStars, ...(parsed.levelStars ?? {}) },
    };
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
