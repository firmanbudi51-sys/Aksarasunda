import React, { useState } from 'react';
import {
  Volume2,
  VolumeX,
  Play,
  BookOpen,
  Award,
  User,
  ClipboardCheck,
  RotateCcw,
} from 'lucide-react';
import { TIER_METADATA } from '../data/curriculum';
import { GameMode, PersistedProgress, computeOverallGameScore } from '../utils/storage';

interface TitleScreenProps {
  progress: PersistedProgress;
  selectedTier: number;
  selectedMode: GameMode;
  onSelectTier: (tier: number) => void;
  onSelectMode: (mode: GameMode) => void;
  onUpdateStudentName: (name: string) => void;
  onToggleMute: () => void;
  onStartGame: () => void;
  onStartAssessment: () => void;
  onOpenAssessmentModal: (tab: 'assessment' | 'certificate') => void;
  onOpenGuide: () => void;
  onResetAll: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  progress,
  selectedTier,
  selectedMode,
  onSelectTier,
  onSelectMode,
  onUpdateStudentName,
  onToggleMute,
  onStartGame,
  onStartAssessment,
  onOpenAssessmentModal,
  onOpenGuide,
  onResetAll,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const { tiers, totalCurriculumScore, qualifyingScore, canDownloadCertificate } =
    computeOverallGameScore(progress);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#121618] text-[#F4F1EA] flex flex-col justify-between">
      {/* Key-Art Atmospheric Backdrop */}
      <div className="pointer-events-none absolute inset-0">
        {!imgFailed ? (
          <img
            src="/src/assets/images/title_lontar_desk_1797564966359.jpg"
            alt="Meja kerja naskah lontar Sunda dengan stilus bambu dan kain batik"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-right opacity-85"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#121618] via-[#1B2326] to-[#2B2014]" />
        )}
        {/* Measured scrim keeping >= 40% calm dark space on left for crisp contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#121618] via-[#121618]/92 to-[#121618]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#121618] via-transparent to-[#121618]/70" />
      </div>

      {/* Top Utility Row with Student Name Input & Reset Button in Top-Right */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-4 px-6 py-5 lg:px-12">
        <div className="flex items-center gap-3">
          <span className="font-sunda text-xl text-[#E59A2B]" aria-hidden="true">
            ᮛᮊᮤᮒ᮪
          </span>
          <span className="text-sm font-medium tracking-wide text-[#B8B2A6]">
            Naskah &amp; Ortografi Sunda Baku
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Student Name Input */}
          <div className="flex min-h-[42px] items-center gap-2 rounded-lg border border-white/20 bg-[#181F22]/95 px-3 py-1.5 focus-within:border-[#E59A2B]">
            <User className="h-4 w-4 text-[#E59A2B] shrink-0" />
            <input
              type="text"
              value={progress.studentName}
              onChange={(e) => onUpdateStudentName(e.target.value)}
              placeholder="Nama Siswa..."
              aria-label="Input nama siswa"
              maxLength={48}
              className="w-36 sm:w-44 bg-transparent text-sm font-medium text-[#F4F1EA] placeholder:text-[#8E887C] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => onOpenAssessmentModal(canDownloadCertificate ? 'certificate' : 'assessment')}
            className="flex min-h-[42px] items-center gap-2 rounded-lg border border-white/15 bg-[#1B2225]/90 px-4 py-2 text-sm font-medium text-[#F4F1EA] transition-colors hover:border-[#E59A2B]/60 hover:bg-[#232C30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E59A2B] whitespace-nowrap shrink-0"
          >
            <Award className={`h-4 w-4 ${canDownloadCertificate ? 'text-[#10B981]' : 'text-[#E59A2B]'}`} />
            <span>Asesmen &amp; Sertifikat</span>
            <span className="font-mono-tabular text-xs text-[#E59A2B]">
              · {qualifyingScore}/100
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenGuide}
            className="flex min-h-[42px] items-center gap-2 rounded-lg border border-white/15 bg-[#1B2225]/90 px-4 py-2 text-sm font-medium text-[#F4F1EA] transition-colors hover:border-[#E59A2B]/60 hover:bg-[#232C30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E59A2B] whitespace-nowrap shrink-0"
          >
            <BookOpen className="h-4 w-4 text-[#E59A2B]" />
            <span>Panduan Soket</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={progress.muted ? 'Aktifkan suara' : 'Bisukan suara'}
            className="flex h-[42px] w-[42px] items-center justify-center rounded-lg border border-white/15 bg-[#1B2225]/90 text-[#F4F1EA] transition-colors hover:border-[#E59A2B]/60 hover:bg-[#232C30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E59A2B]"
          >
            {progress.muted ? <VolumeX className="h-4 w-4 text-[#B8B2A6]" /> : <Volume2 className="h-4 w-4 text-[#E59A2B]" />}
          </button>

          {/* Reset Button (Top-Right of Home) */}
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            aria-label="Reset skor dan data siswa"
            title="Reset skor, progres, dan nama siswa"
            className="flex min-h-[42px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#1B2225]/90 px-3.5 py-2 text-sm font-medium text-[#CEC8BC] transition-colors hover:border-[#DC2626]/70 hover:bg-[#2A1B1D] hover:text-[#FCA5A5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E59A2B] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
        </div>
      </header>

      {/* Main Content Split */}
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 py-6 lg:px-12">
        <div className="max-w-2xl space-y-6">
          {/* Bespoke SVG Title Lockup */}
          <div className="space-y-3">
            <svg
              viewBox="0 0 540 96"
              className="w-full max-w-[500px] h-auto"
              role="img"
              aria-label="Rakit Aksara: Kosa Kata Sunda"
            >
              <g fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="2" y="10" width="4" height="72" rx="2" fill="#E59A2B" />
                <text
                  x="22"
                  y="56"
                  fill="#F4F1EA"
                  fontFamily="Fraunces, Georgia, serif"
                  fontWeight="700"
                  fontSize="46"
                  letterSpacing="-0.5"
                >
                  Rakit Aksara
                </text>
                <text
                  x="24"
                  y="84"
                  fill="#D6CFC2"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fontWeight="500"
                  fontSize="16"
                  letterSpacing="0.4"
                >
                  Puzzle Suku Kata Kosa Kata Sunda · Swara, Ngalagena &amp; Rarangkén
                </text>
              </g>
            </svg>
            <p className="max-w-xl text-base leading-relaxed text-[#CEC8BC]">
              Rakit kosa kata Sunda per suku kata ke dalam 4 soket magnetis: soket utama untuk{' '}
              <span className="font-semibold text-[#F4F1EA]">Swara</span> atau{' '}
              <span className="font-semibold text-[#F4F1EA]">Ngalagena</span>, serta soket{' '}
              <span className="text-[#E59A2B]">Atas (Luhur)</span>,{' '}
              <span className="text-[#E59A2B]">Bawah (Handap)</span>, dan{' '}
              <span className="text-[#E59A2B]">Samping (Gigir)</span> untuk rarangkén.
            </p>
          </div>

          {/* Mode Selection */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-[#A8A296]">Pilih Mode Perakitan</div>
            <div className="inline-flex rounded-xl border border-white/12 bg-[#1A2124] p-1">
              <button
                type="button"
                onClick={() => onSelectMode('latihan')}
                className={`min-h-[42px] rounded-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedMode === 'latihan'
                    ? 'bg-[#E59A2B] text-[#121618]'
                    : 'text-[#D6CFC2] hover:text-white'
                }`}
              >
                Mode Latihan · Panduan Soket
              </button>
              <button
                type="button"
                onClick={() => onSelectMode('tantangan')}
                className={`min-h-[42px] rounded-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedMode === 'tantangan'
                    ? 'bg-[#E59A2B] text-[#121618]'
                    : 'text-[#D6CFC2] hover:text-white'
                }`}
              >
                Mode Tantangan · Urai Mandiri
              </button>
            </div>
            <p className="text-xs text-[#A8A296]">
              {selectedMode === 'latihan'
                ? 'Menampilkan jumlah suku kata dan garis bantu posisi rarangkén.'
                : 'Menyembunyikan batas suku kata; Anda mengurai dan merakit kata secara mandiri.'}
            </p>
          </div>

          {/* Tier Selection Grid (Each tier max 20 pts, Total = 100 pts) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#A8A296]">
                Pilih Tingkat Kurikulum (Maks. 20 poin / tingkat)
              </span>
              <span className="font-mono-tabular font-semibold text-[#E59A2B]">
                Total Skor: {totalCurriculumScore}/100
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {TIER_METADATA.map((t) => {
                const tierInfo = tiers.find((item) => item.tier === t.tier);
                const tierScore = tierInfo?.score ?? 0;
                const doneCount = tierInfo?.completedCount ?? 0;
                const totalCount = tierInfo?.totalCount ?? 4;
                const active = selectedTier === t.tier;
                return (
                  <button
                    key={t.tier}
                    type="button"
                    onClick={() => onSelectTier(t.tier)}
                    className={`flex flex-col items-start justify-between rounded-xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E59A2B] ${
                      active
                        ? 'border-[#E59A2B] bg-[#222B2F]'
                        : 'border-white/10 bg-[#181F22]/90 hover:border-white/25 hover:bg-[#1E262A]'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className={`text-sm font-semibold ${active ? 'text-[#E59A2B]' : 'text-[#F4F1EA]'}`}>
                        Tingkat {t.tier}
                      </span>
                      <span className="font-mono-tabular text-xs text-[#D6CFC2]">
                        {tierScore}/20
                      </span>
                    </div>
                    <div className="mt-1 flex w-full items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#A8A296] line-clamp-1">
                        {t.focus}
                      </span>
                      <span className="font-mono-tabular text-[11px] text-[#8E887C] shrink-0">
                        {doneCount}/{totalCount}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary CTA + Assessment Shortcut */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onStartGame}
              className="flex min-h-[48px] items-center gap-2.5 rounded-xl bg-[#E59A2B] px-7 py-3 text-base font-bold text-[#121618] transition-transform hover:bg-[#F0A83C] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F1EA] whitespace-nowrap shrink-0"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Mulai Merakit</span>
            </button>

            <button
              type="button"
              onClick={onStartAssessment}
              className="flex min-h-[48px] items-center gap-2 rounded-xl border border-white/20 bg-[#1B2225]/90 px-5 py-3 text-sm font-semibold text-[#F4F1EA] transition-colors hover:border-[#E59A2B] hover:bg-[#232C30] whitespace-nowrap shrink-0"
            >
              <ClipboardCheck className="h-4 w-4 text-[#E59A2B]" />
              <span>Mulai Asesmen (5 Soal)</span>
            </button>

            <span className="text-xs text-[#A8A296]">
              Skor &gt; 70 membuka unduhan sertifikat
            </span>
          </div>
        </div>
      </main>

      {/* Single Flat Control-Hint Line */}
      <footer className="relative z-10 border-t border-white/10 bg-[#121618]/80 px-6 py-3.5 text-center text-xs text-[#A8A296] lg:px-12">
        Seret atau Klik Blok · Klik Soket untuk Pasang · Klik Blok Terpasang untuk Lepas · Enter Periksa · Esc Jeda
      </footer>

      {/* Reset Confirmation Modal */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi Reset Progres"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#192023] p-6 text-[#F4F1EA] shadow-2xl">
            <h2 className="font-display text-xl font-bold text-[#F4F1EA]">
              Reset Skor &amp; Data Siswa?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#B8B2A6]">
              Seluruh skor tingkat (0/100), hasil asesmen, dan nama siswa pada perangkat ini akan
              dihapus agar permainan dapat dimulai dari awal.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="min-h-[42px] rounded-xl border border-white/15 bg-[#1E262A] px-4 py-2 text-sm font-medium text-[#CEC8BC] hover:text-white"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmResetOpen(false);
                }}
                className="min-h-[42px] rounded-xl bg-[#DC2626] px-5 py-2 text-sm font-bold text-white hover:bg-[#EF4444]"
              >
                Ya, Reset Semua
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
