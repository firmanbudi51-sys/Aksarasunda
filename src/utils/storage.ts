import { CURRICULUM_PUZZLES } from '../data/curriculum';

export type GameMode = 'latihan' | 'tantangan';

export interface AxisScoreSummary {
  phonetic: number;
  structure: number;
  efficiency: number;
}

export interface PersistedProgress {
  studentName: string;
  completedIds: string[];
  bestScores: Record<string, number>;
  preferredMode: GameMode;
  muted: boolean;
  assessmentBestScore: number | null;
  assessmentLastScore: number | null;
  assessmentLastAxes: AxisScoreSummary | null;
  assessmentDate: string | null;
}

export interface TierScoreBreakdown {
  tier: number;
  score: number; // 0 - 20
  maxScore: 20;
  completedCount: number;
  totalCount: number;
}

const STORAGE_KEY = 'rakit_aksara_sunda_v1';

export const DEFAULT_PROGRESS: PersistedProgress = {
  studentName: '',
  completedIds: [],
  bestScores: {},
  preferredMode: 'latihan',
  muted: false,
  assessmentBestScore: null,
  assessmentLastScore: null,
  assessmentLastAxes: null,
  assessmentDate: null,
};

export function loadProgress(): PersistedProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PersistedProgress>;
    return {
      studentName: typeof parsed.studentName === 'string' ? parsed.studentName : '',
      completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
      bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
      preferredMode: parsed.preferredMode === 'tantangan' ? 'tantangan' : 'latihan',
      muted: Boolean(parsed.muted),
      assessmentBestScore:
        typeof parsed.assessmentBestScore === 'number' ? parsed.assessmentBestScore : null,
      assessmentLastScore:
        typeof parsed.assessmentLastScore === 'number' ? parsed.assessmentLastScore : null,
      assessmentLastAxes:
        parsed.assessmentLastAxes && typeof parsed.assessmentLastAxes === 'object'
          ? parsed.assessmentLastAxes
          : null,
      assessmentDate: typeof parsed.assessmentDate === 'string' ? parsed.assessmentDate : null,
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

export function computeTierScores(progress: PersistedProgress): {
  tiers: TierScoreBreakdown[];
  totalCurriculumScore: number; // 0 - 100
} {
  const tiers: TierScoreBreakdown[] = ([1, 2, 3, 4, 5] as const).map((tier) => {
    const tierPuzzles = CURRICULUM_PUZZLES.filter((p) => p.tier === tier);
    const totalCount = tierPuzzles.length || 4;
    const pointsPerWord = 20 / totalCount; // 5 points per word across 4 words = 20 max per tier
    const rawSum = tierPuzzles.reduce((sum, p) => {
      const bestPct = progress.bestScores[p.id] ?? 0; // 0 - 100
      return sum + (bestPct / 100) * pointsPerWord;
    }, 0);
    const roundedScore = Math.min(20, Math.round(rawSum));
    const completedCount = tierPuzzles.filter((p) => progress.completedIds.includes(p.id)).length;
    return {
      tier,
      score: roundedScore,
      maxScore: 20,
      completedCount,
      totalCount,
    };
  });

  const totalCurriculumScore = Math.min(
    100,
    tiers.reduce((sum, t) => sum + t.score, 0)
  );

  return { tiers, totalCurriculumScore };
}

export function computeOverallGameScore(progress: PersistedProgress): {
  tiers: TierScoreBreakdown[];
  totalCurriculumScore: number; // 0 - 100 (sum of 5 tiers x 20)
  qualifyingScore: number; // 0 - 100
  qualifiedVia: 'assessment' | 'curriculum' | 'none';
  canDownloadCertificate: boolean;
} {
  const { tiers, totalCurriculumScore } = computeTierScores(progress);
  const assessScore = progress.assessmentBestScore ?? 0;

  const qualifyingScore = Math.max(totalCurriculumScore, assessScore);
  const canDownloadCertificate = qualifyingScore > 70;

  let qualifiedVia: 'assessment' | 'curriculum' | 'none' = 'none';
  if (canDownloadCertificate) {
    qualifiedVia = assessScore >= totalCurriculumScore && assessScore > 70 ? 'assessment' : 'curriculum';
  }

  return {
    tiers,
    totalCurriculumScore,
    qualifyingScore,
    qualifiedVia,
    canDownloadCertificate,
  };
}
