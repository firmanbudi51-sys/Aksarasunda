import React, { useEffect, useRef, useState } from 'react';
import { Award, CheckCircle2, ClipboardCheck, Download, Lock, Play, User, X } from 'lucide-react';
import { CURRICULUM_PUZZLES } from '../data/curriculum';
import { downloadCertificatePng, renderCertificateToCanvas } from '../utils/certificate';
import { PersistedProgress, computeOverallGameScore } from '../utils/storage';

interface AssessmentCertificateModalProps {
  isOpen: boolean;
  initialTab: 'assessment' | 'certificate';
  progress: PersistedProgress;
  onClose: () => void;
  onUpdateStudentName: (name: string) => void;
  onStartAssessment: () => void;
}

export const ASSESSMENT_PUZZLE_IDS = [
  't1-sagara',
  't2-imah',
  't3-beuki',
  't4-kartu',
  't5-kembang',
];

export const AssessmentCertificateModal: React.FC<AssessmentCertificateModalProps> = ({
  isOpen,
  initialTab,
  progress,
  onClose,
  onUpdateStudentName,
  onStartAssessment,
}) => {
  const [tab, setTab] = useState<'assessment' | 'certificate'>(initialTab);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, isOpen]);

  const {
    tiers,
    totalCurriculumScore,
    qualifyingScore,
    qualifiedVia,
    canDownloadCertificate,
  } = computeOverallGameScore(progress);

  const hasName = progress.studentName.trim().length > 0;
  const issueDate =
    progress.assessmentDate ||
    new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  useEffect(() => {
    if (!isOpen || tab !== 'certificate' || !canvasRef.current) return;
    renderCertificateToCanvas(canvasRef.current, {
      studentName: progress.studentName || 'Nama Siswa',
      score: qualifyingScore,
      axes: progress.assessmentLastAxes,
      completedCount: progress.completedIds.length,
      dateStr: issueDate,
    });
  }, [
    isOpen,
    tab,
    progress.studentName,
    qualifyingScore,
    progress.assessmentLastAxes,
    progress.completedIds.length,
    issueDate,
  ]);

  if (!isOpen) return null;

  const assessmentPuzzles = CURRICULUM_PUZZLES.filter((p) =>
    ASSESSMENT_PUZZLE_IDS.includes(p.id)
  );

  const handleDownload = () => {
    if (!canDownloadCertificate || !hasName) return;
    downloadCertificatePng({
      studentName: progress.studentName.trim(),
      score: qualifyingScore,
      axes: progress.assessmentLastAxes,
      completedCount: progress.completedIds.length,
      dateStr: issueDate,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Menu Asesmen dan Sertifikat"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#192023] text-[#F4F1EA] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-2 rounded-lg bg-[#121618] p-1">
            <button
              type="button"
              onClick={() => setTab('assessment')}
              className={`flex items-center gap-2 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                tab === 'assessment'
                  ? 'bg-[#E59A2B] text-[#121618]'
                  : 'text-[#CEC8BC] hover:text-white'
              }`}
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>Asesmen</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('certificate')}
              className={`flex items-center gap-2 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                tab === 'certificate'
                  ? 'bg-[#E59A2B] text-[#121618]'
                  : 'text-[#CEC8BC] hover:text-white'
              }`}
            >
              <Award className="h-4 w-4" />
              <span>Sertifikat</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal asesmen dan sertifikat"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#CEC8BC] transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Student Name Banner inside Modal */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#141A1C] p-4">
            <div className="flex-1 min-w-[220px]">
              <label
                htmlFor="modal-student-name"
                className="block text-xs font-medium text-[#A8A296]"
              >
                Nama Siswa pada Sertifikat
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <User className="h-4 w-4 text-[#E59A2B] shrink-0" />
                <input
                  id="modal-student-name"
                  type="text"
                  value={progress.studentName}
                  onChange={(e) => onUpdateStudentName(e.target.value)}
                  placeholder="Ketik nama lengkap siswa..."
                  maxLength={48}
                  className="w-full rounded-lg border border-white/15 bg-[#192023] px-3 py-2 text-sm font-medium text-[#F4F1EA] placeholder:text-[#6B655B] focus:border-[#E59A2B] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-5 border-l border-white/10 pl-5">
              <div>
                <div className="text-[11px] text-[#A8A296]">Skor Tertinggi</div>
                <div
                  className={`font-mono-tabular text-2xl font-bold ${
                    canDownloadCertificate ? 'text-[#10B981]' : 'text-[#E59A2B]'
                  }`}
                >
                  {qualifyingScore}
                  <span className="text-xs font-normal text-[#8E887C]">/100</span>
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#A8A296]">Syarat Sertifikat</div>
                <div className="text-xs font-semibold text-[#F4F1EA]">
                  {canDownloadCertificate ? 'Memenuhi (> 70)' : 'Skor > 70 poin'}
                </div>
              </div>
            </div>
          </div>

          {tab === 'assessment' ? (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#F4F1EA]">
                  Asesmen &amp; Rekap Skor (Total 100 Poin)
                </h2>
                <p className="mt-1 text-sm text-[#B8B2A6]">
                  Setiap tingkat bernilai maksimal <strong className="text-[#F4F1EA]">20 poin</strong>{' '}
                  (5 tingkat = <strong className="text-[#F4F1EA]">100 poin</strong>), atau ikuti{' '}
                  <strong className="text-[#F4F1EA]">Asesmen 5 Soal</strong> (20 poin per soal = 100
                  poin). Raih skor lebih dari <strong className="text-[#F4F1EA]">70 poin</strong> untuk
                  mengunduh sertifikat.
                </p>
              </div>

              {/* 5-Tier Breakdown (20 pts each = 100 total) */}
              <div className="rounded-xl border border-white/10 bg-[#141A1C] p-4">
                <div className="mb-3 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#CEC8BC]">
                    Perolehan Skor Kurikulum per Tingkat (Maks. 20 / tingkat)
                  </span>
                  <span className="font-mono-tabular font-bold text-[#E59A2B]">
                    Total: {totalCurriculumScore}/100
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {tiers.map((t) => (
                    <div
                      key={t.tier}
                      className="rounded-lg border border-white/10 bg-[#192023] p-2.5 text-center"
                    >
                      <div className="text-[11px] text-[#A8A296]">Tingkat {t.tier}</div>
                      <div className="font-mono-tabular mt-0.5 text-lg font-bold text-[#F4F1EA]">
                        {t.score}
                        <span className="text-xs font-normal text-[#8E887C]">/20</span>
                      </div>
                      <div className="font-mono-tabular text-[11px] text-[#8E887C]">
                        {t.completedCount}/{t.totalCount} kata
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Assessment Score Summary */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-[#141A1C] p-4">
                  <div className="text-xs text-[#A8A296]">Skor Asesmen (5 Soal)</div>
                  <div className="font-mono-tabular mt-1 text-2xl font-bold text-[#E59A2B]">
                    {progress.assessmentBestScore !== null
                      ? `${progress.assessmentBestScore}/100`
                      : '—'}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#141A1C] p-4">
                  <div className="text-xs text-[#A8A296]">Total Skor 5 Tingkat</div>
                  <div className="font-mono-tabular mt-1 text-2xl font-bold text-[#F4F1EA]">
                    {totalCurriculumScore}/100
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#141A1C] p-4">
                  <div className="text-xs text-[#A8A296]">Kosa Kata Dikuasai</div>
                  <div className="font-mono-tabular mt-1 text-2xl font-bold text-[#10B981]">
                    {progress.completedIds.length}/{CURRICULUM_PUZZLES.length}
                  </div>
                </div>
              </div>

              {/* 5-Question Assessment Outline */}
              <div className="rounded-xl border border-white/10 bg-[#141A1C] p-4">
                <div className="mb-3 text-xs font-semibold text-[#CEC8BC]">
                  Cakupan 5 Butir Soal Asesmen (20 Poin / Soal)
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
                  {assessmentPuzzles.map((p, idx) => (
                    <div
                      key={p.id}
                      className="rounded-lg border border-white/10 bg-[#192023] p-2.5 text-center"
                    >
                      <div className="font-mono-tabular text-[11px] text-[#A8A296]">
                        Soal {idx + 1} · T{p.tier}
                      </div>
                      <div className="mt-0.5 text-sm font-semibold text-[#F4F1EA]">{p.word}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartAssessment();
                  }}
                  className="flex min-h-[46px] items-center gap-2 rounded-xl bg-[#E59A2B] px-6 py-2.5 text-sm font-bold text-[#121618] transition-colors hover:bg-[#F0A83C] whitespace-nowrap shrink-0"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>
                    {progress.assessmentBestScore !== null
                      ? 'Ulangi Asesmen (5 Soal)'
                      : 'Mulai Asesmen (5 Soal)'}
                  </span>
                </button>

                {canDownloadCertificate && (
                  <button
                    type="button"
                    onClick={() => setTab('certificate')}
                    className="flex min-h-[46px] items-center gap-2 rounded-xl border border-[#10B981]/50 bg-[#0F5132]/40 px-5 py-2.5 text-sm font-semibold text-[#34D399] hover:bg-[#0F5132]/60 whitespace-nowrap shrink-0"
                  >
                    <Award className="h-4 w-4" />
                    <span>Buka Sertifikat</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Eligibility Notice */}
              {canDownloadCertificate ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#10B981]/35 bg-[#0F5132]/25 px-4 py-3 text-xs text-[#D1FAE5]">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#10B981] shrink-0" />
                    <span>
                      Selamat! Skor Anda{' '}
                      <strong className="font-mono-tabular">{qualifyingScore}/100</strong>{' '}
                      (melampaui batas 70 poin
                      {qualifiedVia === 'assessment'
                        ? ' pada Asesmen'
                        : ' dari total 5 tingkat'}
                      ).
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F59E0B]/35 bg-[#451A03]/60 px-4 py-3 text-xs text-[#FDE68A]">
                  <div className="flex items-center gap-2.5">
                    <Lock className="h-4 w-4 text-[#F59E0B] shrink-0" />
                    <span>
                      Unduhan terkunci. Raih skor <strong>lebih dari 70/100</strong> melalui
                      Asesmen (5 soal) atau akumulasi 5 tingkat (20 poin/tingkat).
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onStartAssessment();
                    }}
                    className="rounded-lg bg-[#E59A2B] px-3 py-1.5 text-xs font-bold text-[#121618] hover:bg-[#F0A83C] whitespace-nowrap shrink-0"
                  >
                    Mulai Asesmen
                  </button>
                </div>
              )}

              {/* Live Canvas Certificate Preview */}
              <div className="overflow-hidden rounded-xl border border-white/15 bg-[#121618] p-2">
                <canvas
                  ref={canvasRef}
                  className={`h-auto w-full rounded-lg transition-opacity ${
                    canDownloadCertificate ? 'opacity-100' : 'opacity-50'
                  }`}
                />
              </div>

              {!hasName && canDownloadCertificate && (
                <p className="text-xs text-[#FDE68A]">
                  Isi kolom Nama Siswa di atas (atau di kanan atas halaman awal) sebelum mengunduh
                  sertifikat.
                </p>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={!canDownloadCertificate || !hasName}
                  className={`flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                    canDownloadCertificate && hasName
                      ? 'bg-[#E59A2B] text-[#121618] hover:bg-[#F0A83C]'
                      : 'cursor-not-allowed bg-white/10 text-[#8E887C]'
                  }`}
                >
                  <Download className="h-4 w-4" />
                  <span>Unduh Sertifikat (PNG)</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
