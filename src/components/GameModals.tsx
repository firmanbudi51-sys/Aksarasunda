import React, { useState } from 'react';
import { Volume2, CheckCircle2, AlertTriangle, ArrowRight, RotateCcw, Home, X, Layers, Award } from 'lucide-react';
import { RARANGKEN_BLOCKS, SWARA_BLOCKS } from '../data/aksara';
import { CURRICULUM_PUZZLES, TIER_METADATA, VocabularyPuzzle } from '../data/curriculum';
import { EvaluationResult } from '../utils/evaluator';
import { GameMode, PersistedProgress, computeOverallGameScore } from '../utils/storage';

interface PauseGuideModalProps {
  isOpen: boolean;
  initialTab: 'menu' | 'guide';
  mode: GameMode;
  currentTier: number;
  isFromTitle: boolean;
  onClose: () => void;
  onSwitchMode: (mode: GameMode) => void;
  onJumpTier: (tier: number) => void;
  onResetWord: () => void;
  onOpenAssessment: () => void;
  onReturnTitle: () => void;
}

export const PauseGuideModal: React.FC<PauseGuideModalProps> = ({
  isOpen,
  initialTab,
  mode,
  currentTier,
  isFromTitle,
  onClose,
  onSwitchMode,
  onJumpTier,
  onResetWord,
  onOpenAssessment,
  onReturnTitle,
}) => {
  const [tab, setTab] = useState<'menu' | 'guide'>(initialTab);

  React.useEffect(() => {
    setTab(initialTab);
  }, [initialTab, isOpen]);

  if (!isOpen) return null;

  const luhurList = Object.values(RARANGKEN_BLOCKS).filter((r) => r.zone === 'luhur');
  const handapList = Object.values(RARANGKEN_BLOCKS).filter((r) => r.zone === 'handap');
  const gigirList = Object.values(RARANGKEN_BLOCKS).filter((r) => r.zone === 'gigir');
  const swaraList = Object.values(SWARA_BLOCKS);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Jeda dan Panduan Soket Aksara"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#192023] text-[#F4F1EA] shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-2 rounded-lg bg-[#121618] p-1">
            {!isFromTitle && (
              <button
                type="button"
                onClick={() => setTab('menu')}
                className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  tab === 'menu' ? 'bg-[#E59A2B] text-[#121618]' : 'text-[#CEC8BC] hover:text-white'
                }`}
              >
                Menu Jeda
              </button>
            )}
            <button
              type="button"
              onClick={() => setTab('guide')}
              className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
                tab === 'guide' ? 'bg-[#E59A2B] text-[#121618]' : 'text-[#CEC8BC] hover:text-white'
              }`}
            >
              Panduan Soket &amp; Rarangkén
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#CEC8BC] transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'menu' && !isFromTitle ? (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#F4F1EA]">Permainan Dijeda</h2>
                <p className="mt-1 text-sm text-[#B8B2A6]">
                  Ubah mode latihan, pindah tingkat materi, atau ulangi perakitan kata saat ini.
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-[#A8A296]">Mode Perakitan</div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => onSwitchMode('latihan')}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      mode === 'latihan'
                        ? 'border-[#E59A2B] bg-[#242D31]'
                        : 'border-white/10 bg-[#141A1C] hover:border-white/25'
                    }`}
                  >
                    <div className="text-sm font-semibold text-[#F4F1EA]">Mode Latihan</div>
                    <div className="mt-0.5 text-xs text-[#A8A296]">
                      Tampilkan batas suku kata &amp; garis bantu posisi rarangkén
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSwitchMode('tantangan')}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      mode === 'tantangan'
                        ? 'border-[#E59A2B] bg-[#242D31]'
                        : 'border-white/10 bg-[#141A1C] hover:border-white/25'
                    }`}
                  >
                    <div className="text-sm font-semibold text-[#F4F1EA]">Mode Tantangan</div>
                    <div className="mt-0.5 text-xs text-[#A8A296]">
                      Batas suku kata tersembunyi; urai kata secara mandiri
                    </div>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-[#A8A296]">Pindah Tingkat Kurikulum</div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {TIER_METADATA.map((t) => (
                    <button
                      key={t.tier}
                      type="button"
                      onClick={() => {
                        onJumpTier(t.tier);
                        onClose();
                      }}
                      className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm transition-colors ${
                        currentTier === t.tier
                          ? 'border-[#E59A2B] bg-[#242D31] text-[#E59A2B]'
                          : 'border-white/10 bg-[#141A1C] text-[#F4F1EA] hover:border-white/25'
                      }`}
                    >
                      <span className="font-medium">Tingkat {t.tier} · {t.focus}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[42px] rounded-xl bg-[#E59A2B] px-5 py-2 text-sm font-bold text-[#121618] hover:bg-[#F0A83C]"
                >
                  Lanjutkan Main
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetWord();
                    onClose();
                  }}
                  className="flex min-h-[42px] items-center gap-2 rounded-xl border border-white/15 bg-[#141A1C] px-4 py-2 text-sm font-medium text-[#F4F1EA] hover:bg-white/10"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Ulangi Kata Ini</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAssessment();
                  }}
                  className="flex min-h-[42px] items-center gap-2 rounded-xl border border-[#E59A2B]/40 bg-[#141A1C] px-4 py-2 text-sm font-medium text-[#E59A2B] hover:bg-[#242D31]"
                >
                  <Award className="h-4 w-4" />
                  <span>Asesmen &amp; Sertifikat</span>
                </button>
                <button
                  type="button"
                  onClick={onReturnTitle}
                  className="flex min-h-[42px] items-center gap-2 rounded-xl border border-white/15 bg-[#141A1C] px-4 py-2 text-sm font-medium text-[#CEC8BC] hover:bg-white/10 hover:text-white"
                >
                  <Home className="h-4 w-4" />
                  <span>Menu Utama</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#F4F1EA]">
                  Arsitektur 4 Soket Suku Kata
                </h2>
                <p className="mt-1 text-sm text-[#B8B2A6]">
                  Aksara <strong className="text-[#F4F1EA]">Swara</strong> adalah blok vokal mandiri sehingga mengunci seluruh soket rarangkén.{' '}
                  <strong className="text-[#F4F1EA]">Rarangkén</strong> hanya dapat dikaitkan pada{' '}
                  <strong className="text-[#F4F1EA]">Ngalagena</strong>.
                </p>
              </div>

              {/* Swara Reference */}
              <div className="rounded-xl border border-white/10 bg-[#141A1C] p-4">
                <div className="mb-2 text-xs font-semibold text-[#10B981]">
                  Aksara Swara (Soket Utama · Mengunci Rarangkén)
                </div>
                <div className="flex flex-wrap gap-2">
                  {swaraList.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#1E2629] px-3 py-1.5"
                    >
                      <span className="font-sunda text-xl text-[#F4F1EA]">{s.glyph}</span>
                      <span className="text-xs font-semibold text-[#D6CFC2]">{s.latin}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3 Rarangkén Zones */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-[#141A1C] p-3.5">
                  <div className="mb-2 text-xs font-semibold text-[#E59A2B]">Soket Atas (Luhur)</div>
                  <div className="space-y-1.5">
                    {luhurList.map((r) => (
                      <div key={r.id} className="flex items-center justify-between text-xs">
                        <span className="text-[#F4F1EA]">
                          <span className="font-sunda mr-1.5 text-base">{`\u25CC${r.glyph}`}</span>
                          {r.name}
                        </span>
                        <span className="font-mono-tabular text-[#A8A296]">{r.latin}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#141A1C] p-3.5">
                  <div className="mb-2 text-xs font-semibold text-[#E59A2B]">Soket Bawah (Handap)</div>
                  <div className="space-y-1.5">
                    {handapList.map((r) => (
                      <div key={r.id} className="flex items-center justify-between text-xs">
                        <span className="text-[#F4F1EA]">
                          <span className="font-sunda mr-1.5 text-base">{`\u25CC${r.glyph}`}</span>
                          {r.name}
                        </span>
                        <span className="font-mono-tabular text-[#A8A296]">{r.latin}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#141A1C] p-3.5">
                  <div className="mb-2 text-xs font-semibold text-[#E59A2B]">Soket Samping (Gigir)</div>
                  <div className="space-y-1.5">
                    {gigirList.map((r) => (
                      <div key={r.id} className="flex items-center justify-between text-xs">
                        <span className="text-[#F4F1EA]">
                          <span className="font-sunda mr-1.5 text-base">{`\u25CC${r.glyph}`}</span>
                          {r.name}
                        </span>
                        <span className="font-mono-tabular text-[#A8A296]">{r.latin}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface RoundSummaryModalProps {
  isOpen: boolean;
  puzzle: VocabularyPuzzle;
  result: EvaluationResult | null;
  hasNextPuzzle: boolean;
  isAssessmentSession: boolean;
  onSpeak: (word: string) => void;
  onRetry: () => void;
  onNext: () => void;
}

export const RoundSummaryModal: React.FC<RoundSummaryModalProps> = ({
  isOpen,
  puzzle,
  result,
  hasNextPuzzle,
  isAssessmentSession,
  onSpeak,
  onRetry,
  onNext,
}) => {
  if (!isOpen || !result) return null;

  const { scores, passed, isExactCanonical, assembledUnicode, canonicalUnicode, feedback } = result;

  const axisRows = [
    { label: 'Ketepatan Fonetik', weight: '40%', value: scores.phonetic },
    { label: 'Ketepatan Struktur Aksara', weight: '35%', value: scores.structure },
    { label: 'Efisiensi Soket', weight: '25%', value: scores.efficiency },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Hasil Validasi Ortografi"
    >
      <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#192023] text-[#F4F1EA] shadow-2xl">
        {/* Header Status */}
        <div
          className={`flex items-center justify-between border-b px-6 py-4 ${
            passed ? 'border-[#10B981]/30 bg-[#0F5132]/35' : 'border-[#DC2626]/30 bg-[#7F1D1D]/25'
          }`}
        >
          <div className="flex items-center gap-3">
            {passed ? (
              <CheckCircle2 className="h-6 w-6 text-[#10B981]" />
            ) : (
              <AlertTriangle className="h-6 w-6 text-[#F59E0B]" />
            )}
            <div>
              <h2 className="font-display text-xl font-bold text-[#F4F1EA]">
                {isExactCanonical
                  ? 'Ortografi Tepat Sempurna'
                  : passed
                    ? 'Kosa Kata Berhasil Dirakit'
                    : 'Periksa Susunan Suku Kata'}
              </h2>
              <p className="text-xs text-[#CEC8BC]">
                Target: <strong className="text-[#F4F1EA]">{puzzle.word}</strong> ({puzzle.syllableDisplay})
              </p>
            </div>
          </div>

          <div className="text-right">
            <div className="text-[11px] text-[#B8B2A6]">Skor Gabungan</div>
            <div className="font-mono-tabular text-2xl font-bold text-[#E59A2B]">{scores.total}</div>
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Script Comparison */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-[#141A1C] p-3.5">
              <div className="text-xs text-[#A8A296]">Rakitan Anda</div>
              <div className="font-sunda mt-1.5 text-3xl text-[#F4F1EA]">
                {assembledUnicode || '—'}
              </div>
              <div className="mt-1 font-mono-tabular text-xs text-[#CEC8BC]">
                /{result.assembledPhonetic || '—'}/
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#141A1C] p-3.5">
              <div className="text-xs text-[#A8A296]">
                {passed ? 'Bentuk Kanonik Baku' : 'Catatan Belajar'}
              </div>
              {passed ? (
                <>
                  <div className="font-sunda mt-1.5 text-3xl text-[#10B981]">{canonicalUnicode}</div>
                  <div className="mt-1 font-mono-tabular text-xs text-[#CEC8BC]">
                    /{puzzle.word}/
                  </div>
                </>
              ) : (
                <p className="mt-1.5 text-xs leading-relaxed text-[#D6CFC2]">{puzzle.pedagogicalTip}</p>
              )}
            </div>
          </div>

          {/* 3-Axis Scoring Breakdown */}
          <div className="space-y-3 rounded-xl border border-white/10 bg-[#141A1C] p-4">
            <div className="text-xs font-semibold text-[#CEC8BC]">Penilaian 3 Sumbu</div>
            {axisRows.map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#D6CFC2]">
                    {row.label} <span className="text-[#8E887C]">({row.weight})</span>
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#F4F1EA]">{row.value}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      row.value >= 85
                        ? 'bg-[#10B981]'
                        : row.value >= 60
                          ? 'bg-[#E59A2B]'
                          : 'bg-[#DC2626]'
                    }`}
                    style={{ width: `${row.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Diagnostic Feedback */}
          {feedback.length > 0 && (
            <div className="space-y-1.5 rounded-xl border border-white/10 bg-[#141A1C] p-4">
              <div className="text-xs font-semibold text-[#CEC8BC]">Umpan Balik Ortografi</div>
              <ul className="space-y-1 text-xs leading-relaxed text-[#D6CFC2]">
                {feedback.map((item, idx) => (
                  <li key={idx}>• {item}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Vocabulary Meaning & Example Unlock */}
          {passed && (
            <div className="space-y-2.5 rounded-xl border border-[#10B981]/30 bg-[#0F5132]/20 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#10B981]">
                  Arti &amp; Contoh Kalimat Terbuka
                </span>
                <button
                  type="button"
                  onClick={() => onSpeak(puzzle.word)}
                  className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#192023] px-2.5 py-1 text-xs font-medium text-[#F4F1EA] hover:border-[#E59A2B]"
                >
                  <Volume2 className="h-3.5 w-3.5 text-[#E59A2B]" />
                  <span>Dengar</span>
                </button>
              </div>
              <div>
                <div className="text-base font-bold text-[#F4F1EA]">
                  {puzzle.word} — <span className="font-normal text-[#D6CFC2]">{puzzle.meaning}</span>
                </div>
                <p className="mt-1.5 text-sm italic text-[#F4F1EA]">
                  &ldquo;{puzzle.exampleSundanese}&rdquo;
                </p>
                <p className="mt-0.5 text-xs text-[#B8B2A6]">
                  Artinya: {puzzle.exampleIndonesian}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/10 bg-[#141A1C] px-6 py-4">
          {!isExactCanonical && !isAssessmentSession && (
            <button
              type="button"
              onClick={onRetry}
              className="flex min-h-[42px] items-center gap-2 rounded-xl border border-white/15 bg-[#1E262A] px-4 py-2 text-sm font-medium text-[#F4F1EA] hover:bg-[#283237] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{passed ? 'Sempurnakan' : 'Perbaiki Rakitan'}</span>
            </button>
          )}
          {(passed || isAssessmentSession) && (
            <button
              type="button"
              onClick={onNext}
              className="flex min-h-[42px] items-center gap-2 rounded-xl bg-[#E59A2B] px-5 py-2 text-sm font-bold text-[#121618] hover:bg-[#F0A83C] whitespace-nowrap shrink-0"
            >
              <span>
                {hasNextPuzzle
                  ? 'Kosa Kata Berikutnya'
                  : isAssessmentSession
                    ? 'Lihat Hasil Asesmen'
                    : 'Lihat Ringkasan Tingkat'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface GameOverModalProps {
  isOpen: boolean;
  tier: number;
  progress: PersistedProgress;
  sessionScores: number[];
  hasNextTier: boolean;
  onPlayAgain: () => void;
  onNextTier: () => void;
  onOpenCertificate: () => void;
  onReturnTitle: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  tier,
  progress,
  sessionScores,
  hasNextTier,
  onPlayAgain,
  onNextTier,
  onOpenCertificate,
  onReturnTitle,
}) => {
  if (!isOpen) return null;

  const avgScore =
    sessionScores.length > 0
      ? Math.round(sessionScores.reduce((a, b) => a + b, 0) / sessionScores.length)
      : 0;
  const totalCompleted = progress.completedIds.length;
  const totalCurriculum = CURRICULUM_PUZZLES.length;
  const { tiers, totalCurriculumScore, canDownloadCertificate, qualifyingScore } =
    computeOverallGameScore(progress);
  const currentTierScore = tiers.find((t) => t.tier === tier)?.score ?? 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Ringkasan Tingkat Selesai"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-[#192023] text-[#F4F1EA] shadow-2xl">
        <div className="border-b border-white/10 bg-[#0F5132]/30 px-6 py-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#10B981]">
            <Layers className="h-4 w-4" />
            <span>Tingkat {tier} Selesai</span>
          </div>
          <h2 className="font-display mt-1 text-2xl font-bold text-[#F4F1EA]">
            Kosa Kata Tingkat {tier} Tuntas
          </h2>
        </div>

        <div className="space-y-4 p-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-white/10 bg-[#141A1C] p-3.5">
              <div className="text-xs text-[#A8A296]">Skor Tingkat {tier}</div>
              <div className="font-mono-tabular mt-1 text-2xl font-bold text-[#E59A2B]">
                {currentTierScore}
                <span className="text-xs font-normal text-[#8E887C]">/20</span>
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#141A1C] p-3.5">
              <div className="text-xs text-[#A8A296]">Total 5 Tingkat</div>
              <div className="font-mono-tabular mt-1 text-2xl font-bold text-[#F4F1EA]">
                {totalCurriculumScore}
                <span className="text-xs font-normal text-[#8E887C]">/100</span>
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#141A1C] p-3.5">
              <div className="text-xs text-[#A8A296]">Kata Dikuasai</div>
              <div className="font-mono-tabular mt-1 text-2xl font-bold text-[#10B981]">
                {totalCompleted}/{totalCurriculum}
              </div>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[#CEC8BC]">
            {hasNextTier
              ? `Anda siap melanjutkan ke Tingkat ${tier + 1} atau mengulang tingkat ini dalam Mode Tantangan.`
              : 'Selamat! Seluruh 5 tingkat kurikulum Kosa Kata Sunda telah berhasil dirakit.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/10 bg-[#141A1C] px-6 py-4">
          <button
            type="button"
            onClick={onReturnTitle}
            className="min-h-[42px] rounded-xl border border-white/15 bg-[#1E262A] px-4 py-2 text-sm font-medium text-[#CEC8BC] hover:text-white whitespace-nowrap shrink-0"
          >
            Menu Utama
          </button>
          <button
            type="button"
            onClick={onOpenCertificate}
            className="flex min-h-[42px] items-center gap-2 rounded-xl border border-[#10B981]/40 bg-[#0F5132]/35 px-4 py-2 text-sm font-semibold text-[#34D399] hover:bg-[#0F5132]/55 whitespace-nowrap shrink-0"
          >
            <Award className="h-4 w-4" />
            <span>{canDownloadCertificate ? `Unduh Sertifikat (${qualifyingScore})` : 'Asesmen & Sertifikat'}</span>
          </button>
          <button
            type="button"
            onClick={onPlayAgain}
            className="min-h-[42px] rounded-xl border border-white/15 bg-[#1E262A] px-4 py-2 text-sm font-medium text-[#F4F1EA] hover:bg-[#283237] whitespace-nowrap shrink-0"
          >
            Main Lagi
          </button>
          {hasNextTier && (
            <button
              type="button"
              onClick={onNextTier}
              className="flex min-h-[42px] items-center gap-2 rounded-xl bg-[#E59A2B] px-5 py-2 text-sm font-bold text-[#121618] hover:bg-[#F0A83C] whitespace-nowrap shrink-0"
            >
              <span>Lanjut Tingkat {tier + 1}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
