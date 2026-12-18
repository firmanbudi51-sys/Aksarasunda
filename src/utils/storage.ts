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

const STORAGE_KEY = 'rakit_aksara_sunda_v1';

const DEFAULT_PROGRESS: PersistedProgress = {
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

export function computeOverallGameScore(progress: PersistedProgress): {
  curriculumAvg: number;
  qualifyingScore: number;
  qualifiedVia: 'assessment' | 'curriculum' | 'none';
  canDownloadCertificate: boolean;
} {
  const bestValues = Object.values(progress.bestScores);
  const curriculumAvg =
    bestValues.length > 0
      ? Math.round(bestValues.reduce((sum, val) => sum + val, 0) / bestValues.length)
      : 0;

  const assessScore = progress.assessmentBestScore ?? 0;
  const hasMinCurriculum = bestValues.length >= 5 && curriculumAvg > 70;
  const hasPassingAssessment = assessScore > 70;

  if (hasPassingAssessment && assessScore >= (hasMinCurriculum ? curriculumAvg : 0)) {
    return {
      curriculumAvg,
      qualifyingScore: assessScore,
      qualifiedVia: 'assessment',
      canDownloadCertificate: true,
    };
  }

  if (hasMinCurriculum) {
    return {
      curriculumAvg,
      qualifyingScore: curriculumAvg,
      qualifiedVia: 'curriculum',
      canDownloadCertificate: true,
    };
  }

  const bestAttempt = Math.max(assessScore, bestValues.length >= 5 ? curriculumAvg : 0);
  return {
    curriculumAvg,
    qualifyingScore: bestAttempt || curriculumAvg,
    qualifiedVia: 'none',
    canDownloadCertificate: false,
  };
}
