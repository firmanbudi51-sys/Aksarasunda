export type GameMode = 'latihan' | 'tantangan';

export interface PersistedProgress {
  completedIds: string[];
  bestScores: Record<string, number>;
  preferredMode: GameMode;
  muted: boolean;
}

const STORAGE_KEY = 'rakit_aksara_sunda_v1';

const DEFAULT_PROGRESS: PersistedProgress = {
  completedIds: [],
  bestScores: {},
  preferredMode: 'latihan',
  muted: false,
};

export function loadProgress(): PersistedProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PersistedProgress>;
    return {
      completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
      bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
      preferredMode: parsed.preferredMode === 'tantangan' ? 'tantangan' : 'latihan',
      muted: Boolean(parsed.muted),
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: PersistedProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}
