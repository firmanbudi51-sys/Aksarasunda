import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Pause,
  BookOpen,
  RotateCcw,
  Check,
  Plus,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';
import {
  ALL_BLOCKS,
  AksaraBlock,
  SocketZone,
  SyllableSlotState,
  ZONE_LABELS,
  composeSyllableUnicode,
  createEmptySlot,
  getBlockById,
} from './data/aksara';
import { CURRICULUM_PUZZLES, TIER_METADATA, VocabularyPuzzle } from './data/curriculum';
import { TitleScreen } from './components/TitleScreen';
import { SyllableSocketCard } from './components/SyllableSocketCard';
import { GameOverModal, PauseGuideModal, RoundSummaryModal } from './components/GameModals';
import {
  playClickSound,
  playSnapSound,
  playSwaraLockSound,
  playVictoryChime,
  speakSundaneseWord,
} from './utils/audio';
import { EvaluationResult, evaluatePuzzleAssembly } from './utils/evaluator';
import { GameMode, PersistedProgress, loadProgress, saveProgress } from './utils/storage';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'ROUND_SUMMARY' | 'GAME_OVER';

function deterministicShuffle<T extends { id: string }>(items: T[], seedStr: string): T[] {
  const hash = (s: string) => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };
  return [...items].sort((a, b) => hash(seedStr + a.id) - hash(seedStr + b.id));
}

function buildInitialSlots(puzzle: VocabularyPuzzle, mode: GameMode): SyllableSlotState[] {
  const count = mode === 'latihan' ? puzzle.slots.length : 2;
  return Array.from({ length: count }, (_, idx) => createEmptySlot(idx));
}

export default function App() {
  const [progress, setProgress] = useState<PersistedProgress>(() => loadProgress());
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [selectedTier, setSelectedTier] = useState<number>(1);
  const [mode, setMode] = useState<GameMode>(() => loadProgress().preferredMode);
  const [puzzleIdxInTier, setPuzzleIdxInTier] = useState<number>(0);

  const [slots, setSlots] = useState<SyllableSlotState[]>([]);
  const [selectedBlock, setSelectedBlock] = useState<AksaraBlock | null>(null);
  const [draggingBlock, setDraggingBlock] = useState<AksaraBlock | null>(null);
  const [shakingSlotId, setShakingSlotId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<{ text: string; tone: 'warn' | 'info' } | null>(null);

  const [evaluationResult, setEvaluationResult] = useState<EvaluationResult | null>(null);
  const [sessionScores, setSessionScores] = useState<number[]>([]);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  const [pauseModalOpen, setPauseModalOpen] = useState<boolean>(false);
  const [pauseModalTab, setPauseModalTab] = useState<'menu' | 'guide'>('menu');

  const tierPuzzles = useMemo(
    () => CURRICULUM_PUZZLES.filter((p) => p.tier === selectedTier),
    [selectedTier]
  );

  const currentPuzzle = tierPuzzles[puzzleIdxInTier] || tierPuzzles[0];
  const currentTierMeta = TIER_METADATA.find((t) => t.tier === selectedTier) || TIER_METADATA[0];

  // Persist progress changes
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Clear toast automatically
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const showToast = useCallback((text: string, tone: 'warn' | 'info' = 'warn') => {
    setToastMessage({ text, tone });
  }, []);

  const triggerShake = useCallback((slotId: string) => {
    setShakingSlotId(slotId);
    setTimeout(() => setShakingSlotId((curr) => (curr === slotId ? null : curr)), 260);
  }, []);

  const initPuzzleBoard = useCallback(
    (puzzle: VocabularyPuzzle, activeMode: GameMode) => {
      setSlots(buildInitialSlots(puzzle, activeMode));
      setSelectedBlock(null);
      setDraggingBlock(null);
      setEvaluationResult(null);
      setToastMessage(null);
    },
    []
  );

  const handleStartGame = useCallback(() => {
    const firstPuzzle = tierPuzzles[0];
    setPuzzleIdxInTier(0);
    setSessionScores([]);
    initPuzzleBoard(firstPuzzle, mode);
    setGameState('PLAYING');
    playClickSound(progress.muted);
    setTimeout(() => {
      speakSundaneseWord(firstPuzzle.word, progress.muted);
    }, 180);
  }, [tierPuzzles, mode, initPuzzleBoard, progress.muted]);

  const handleSwitchMode = useCallback(
    (newMode: GameMode) => {
      setMode(newMode);
      setProgress((prev) => ({ ...prev, preferredMode: newMode }));
      if (gameState !== 'TITLE_MENU' && currentPuzzle) {
        initPuzzleBoard(currentPuzzle, newMode);
      }
      playClickSound(progress.muted);
    },
    [gameState, currentPuzzle, initPuzzleBoard, progress.muted]
  );

  const handleToggleMute = useCallback(() => {
    setProgress((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);

  const handleSpeakCurrent = useCallback(
    (wordToSpeak?: string) => {
      const target = wordToSpeak || currentPuzzle?.word;
      if (!target) return;
      setIsSpeaking(true);
      speakSundaneseWord(target, progress.muted, () => setIsSpeaking(false));
    },
    [currentPuzzle, progress.muted]
  );

  // Build tile tray for current puzzle
  const { baseTrayBlocks, rarangkenTrayBlocks } = useMemo(() => {
    if (!currentPuzzle) return { baseTrayBlocks: [], rarangkenTrayBlocks: [] };

    const idSet = new Set<string>();
    currentPuzzle.slots.forEach((s) => {
      idSet.add(s.baseId);
      s.luhurIds.forEach((id) => idSet.add(id));
      s.handapIds.forEach((id) => idSet.add(id));
      s.gigirIds.forEach((id) => idSet.add(id));
    });
    currentPuzzle.distractorIds.forEach((id) => idSet.add(id));

    // In Tantangan mode, add 2 subtle extra base/rarangkén blocks so syllable structure isn't trivially deducible
    if (mode === 'tantangan') {
      if (currentPuzzle.tier >= 2) idSet.add('pamaeh');
      if (currentPuzzle.tier >= 3) idSet.add('panghulu');
    }

    const allUniqueBlocks = Array.from(idSet)
      .filter((id) => Boolean(ALL_BLOCKS[id]))
      .map((id) => getBlockById(id));

    const bases = deterministicShuffle(
      allUniqueBlocks.filter((b) => b.category === 'swara' || b.category === 'ngalagena'),
      currentPuzzle.id + '-base'
    );
    const rarangkens = deterministicShuffle(
      allUniqueBlocks.filter((b) => b.category === 'rarangken'),
      currentPuzzle.id + '-rar'
    );

    return { baseTrayBlocks: bases, rarangkenTrayBlocks: rarangkens };
  }, [currentPuzzle, mode]);

  // Core Socket Snap Logic
  const placeBlockIntoSocket = useCallback(
    (slotId: string, targetZone: SocketZone, block: AksaraBlock) => {
      const targetSlot = slots.find((s) => s.id === slotId);
      if (!targetSlot) return;

      // Rule 1: Base block (Swara or Ngalagena) must go to 'base'
      if (block.category === 'swara' || block.category === 'ngalagena') {
        if (targetZone !== 'base') {
          playSwaraLockSound(progress.muted);
          triggerShake(slotId);
          showToast('Aksara Swara dan Ngalagena hanya dipasang di Soket Utama.');
          return;
        }

        const hadRarangken =
          targetSlot.luhur.length > 0 ||
          targetSlot.handap.length > 0 ||
          targetSlot.gigir.length > 0;

        setSlots((prev) =>
          prev.map((s) => {
            if (s.id !== slotId) return s;
            if (block.category === 'swara') {
              return { ...s, base: block, luhur: [], handap: [], gigir: [] };
            }
            return { ...s, base: block };
          })
        );
        playSnapSound(progress.muted);

        if (block.category === 'swara' && hadRarangken) {
          showToast(
            'Aksara Swara adalah vokal mandiri — rarangkén pada slot ini dilepas otomatis.',
            'info'
          );
        }
        return;
      }

      // Rule 2: Rarangkén cannot go into 'base'
      if (targetZone === 'base') {
        playSwaraLockSound(progress.muted);
        triggerShake(slotId);
        showToast('Rarangkén dipasang di soket Atas, Bawah, atau Samping (bukan Soket Utama).');
        return;
      }

      // Rule 3: Swara Lock — cannot attach Rarangkén when base is Swara
      if (targetSlot.base?.category === 'swara') {
        playSwaraLockSound(progress.muted);
        triggerShake(slotId);
        showToast('Soket terkunci: Aksara Swara tidak dapat dikaitkan dengan rarangkén.');
        return;
      }

      // Rule 4: Require Ngalagena in base first (helpful guidance)
      if (!targetSlot.base) {
        playSwaraLockSound(progress.muted);
        triggerShake(slotId);
        showToast('Pasang Aksara Ngalagena di Soket Utama terlebih dahulu sebelum rarangkén.');
        return;
      }

      // Rule 5: Rarangkén must match its anatomical zone (luhur / handap / gigir)
      if (block.zone !== targetZone) {
        playSwaraLockSound(progress.muted);
        triggerShake(slotId);
        if (mode === 'latihan') {
          showToast(
            `${block.name} dipasang di Soket ${ZONE_LABELS[block.zone].title}, bukan ${ZONE_LABELS[targetZone].title}.`
          );
        } else {
          showToast('Posisi soket tidak sesuai untuk rarangkén ini.');
        }
        return;
      }

      // Rule 6: Place into target zone (max 2 items per zone, prevent duplicates)
      setSlots((prev) =>
        prev.map((s) => {
          if (s.id !== slotId) return s;
          const list = s[targetZone];
          if (list.some((item) => item.id === block.id)) {
            return s;
          }
          const updated = list.length >= 2 ? [list[1], block] : [...list, block];
          return { ...s, [targetZone]: updated };
        })
      );
      playSnapSound(progress.muted);
    },
    [slots, progress.muted, mode, triggerShake, showToast]
  );

  const handleDropBlock = useCallback(
    (slotId: string, zone: SocketZone, blockId: string) => {
      const block = ALL_BLOCKS[blockId];
      if (!block) return;
      placeBlockIntoSocket(slotId, zone, block);
      setDraggingBlock(null);
      setSelectedBlock(null);
    },
    [placeBlockIntoSocket]
  );

  const handleClickSocket = useCallback(
    (slotId: string, zone: SocketZone) => {
      if (!selectedBlock) {
        showToast('Pilih atau seret blok aksara dari baki di bawah terlebih dahulu.', 'info');
        return;
      }
      placeBlockIntoSocket(slotId, zone, selectedBlock);
      setSelectedBlock(null);
    },
    [selectedBlock, placeBlockIntoSocket, showToast]
  );

  const handleRemovePlacedBlock = useCallback(
    (slotId: string, zone: SocketZone, blockIndex?: number) => {
      setSlots((prev) =>
        prev.map((s) => {
          if (s.id !== slotId) return s;
          if (zone === 'base') {
            return { ...s, base: null, luhur: [], handap: [], gigir: [] };
          }
          const list = s[zone];
          return {
            ...s,
            [zone]: list.filter((_, idx) => idx !== blockIndex),
          };
        })
      );
      playClickSound(progress.muted);
    },
    [progress.muted]
  );

  const handleSwaraLockAttempt = useCallback(
    (slotId: string) => {
      playSwaraLockSound(progress.muted);
      triggerShake(slotId);
      showToast('Soket terkunci: Aksara Swara berdiri sebagai vokal mandiri.');
    },
    [progress.muted, triggerShake, showToast]
  );

  const handleAddSlot = useCallback(() => {
    if (slots.length >= 6) return;
    setSlots((prev) => [...prev, createEmptySlot(prev.length)]);
    playClickSound(progress.muted);
  }, [slots.length, progress.muted]);

  const handleRemoveSlot = useCallback(
    (slotId: string) => {
      if (slots.length <= 1) return;
      setSlots((prev) => prev.filter((s) => s.id !== slotId));
      playClickSound(progress.muted);
    },
    [slots.length, progress.muted]
  );

  const handleCheckAnswer = useCallback(() => {
    if (!currentPuzzle) return;
    const result = evaluatePuzzleAssembly(currentPuzzle, slots);
    setEvaluationResult(result);
    setGameState('ROUND_SUMMARY');

    if (result.passed) {
      playVictoryChime(progress.muted);
      setProgress((prev) => {
        const nextCompleted = prev.completedIds.includes(currentPuzzle.id)
          ? prev.completedIds
          : [...prev.completedIds, currentPuzzle.id];
        const prevBest = prev.bestScores[currentPuzzle.id] ?? 0;
        return {
          ...prev,
          completedIds: nextCompleted,
          bestScores: {
            ...prev.bestScores,
            [currentPuzzle.id]: Math.max(prevBest, result.scores.total),
          },
        };
      });
    } else {
      playSwaraLockSound(progress.muted);
    }
  }, [currentPuzzle, slots, progress.muted]);

  const handleNextPuzzle = useCallback(() => {
    const score = evaluationResult?.scores.total ?? 0;
    const updatedScores = [...sessionScores, score];
    setSessionScores(updatedScores);

    if (puzzleIdxInTier + 1 < tierPuzzles.length) {
      const nextIdx = puzzleIdxInTier + 1;
      const nextPuzzle = tierPuzzles[nextIdx];
      setPuzzleIdxInTier(nextIdx);
      initPuzzleBoard(nextPuzzle, mode);
      setGameState('PLAYING');
      playClickSound(progress.muted);
      setTimeout(() => {
        speakSundaneseWord(nextPuzzle.word, progress.muted);
      }, 180);
    } else {
      setGameState('GAME_OVER');
      playVictoryChime(progress.muted);
    }
  }, [
    evaluationResult,
    sessionScores,
    puzzleIdxInTier,
    tierPuzzles,
    initPuzzleBoard,
    mode,
    progress.muted,
  ]);

  const handleJumpTier = useCallback(
    (newTier: number) => {
      const puzzlesForTier = CURRICULUM_PUZZLES.filter((p) => p.tier === newTier);
      if (puzzlesForTier.length === 0) return;
      setSelectedTier(newTier);
      setPuzzleIdxInTier(0);
      setSessionScores([]);
      initPuzzleBoard(puzzlesForTier[0], mode);
      setGameState('PLAYING');
    },
    [initPuzzleBoard, mode]
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pauseModalOpen) {
          setPauseModalOpen(false);
          if (gameState === 'PAUSED') setGameState('PLAYING');
        } else if (gameState === 'PLAYING') {
          setPauseModalTab('menu');
          setPauseModalOpen(true);
          setGameState('PAUSED');
        }
        return;
      }

      if (gameState === 'TITLE_MENU' && !pauseModalOpen) {
        if (e.key === 'Enter' || e.key === ' ') {
          const activeTag = document.activeElement?.tagName.toLowerCase();
          if (activeTag !== 'button') {
            e.preventDefault();
            handleStartGame();
          }
        }
        return;
      }

      if (gameState === 'PLAYING' && !pauseModalOpen) {
        if (e.key === 'Enter') {
          const activeTag = document.activeElement?.tagName.toLowerCase();
          if (activeTag !== 'button') {
            e.preventDefault();
            handleCheckAnswer();
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, pauseModalOpen, handleStartGame, handleCheckAnswer]);

  const liveWordPreview = useMemo(
    () => slots.map(composeSyllableUnicode).join(''),
    [slots]
  );

  const activeBlockForGhost = draggingBlock || selectedBlock;

  if (gameState === 'TITLE_MENU') {
    return (
      <>
        <TitleScreen
          progress={progress}
          selectedTier={selectedTier}
          selectedMode={mode}
          onSelectTier={setSelectedTier}
          onSelectMode={handleSwitchMode}
          onToggleMute={handleToggleMute}
          onStartGame={handleStartGame}
          onOpenGuide={() => {
            setPauseModalTab('guide');
            setPauseModalOpen(true);
          }}
        />
        <PauseGuideModal
          isOpen={pauseModalOpen}
          initialTab={pauseModalTab}
          mode={mode}
          currentTier={selectedTier}
          isFromTitle={true}
          onClose={() => setPauseModalOpen(false)}
          onSwitchMode={handleSwitchMode}
          onJumpTier={handleJumpTier}
          onResetWord={() => {}}
          onReturnTitle={() => setPauseModalOpen(false)}
        />
      </>
    );
  }

  const bestForCurrent = currentPuzzle ? progress.bestScores[currentPuzzle.id] ?? 0 : 0;

  return (
    <div className="flex min-h-screen flex-col bg-[#121618] text-[#F4F1EA]">
      {/* Compact Top HUD Bar */}
      <header className="flex h-14 items-center justify-between gap-4 border-b border-white/10 bg-[#171C1F] px-4 lg:px-8">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              setPauseModalTab('menu');
              setPauseModalOpen(true);
              setGameState('PAUSED');
            }}
            aria-label="Kembali atau jeda"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#1E2528] text-[#CEC8BC] transition-colors hover:border-[#E59A2B]/60 hover:text-white shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2 text-sm truncate">
            <span className="font-semibold text-[#F4F1EA] whitespace-nowrap">
              {currentTierMeta.title}
            </span>
            <span className="text-[#6B655B]" aria-hidden="true">·</span>
            <span className="font-mono-tabular text-xs text-[#B8B2A6] whitespace-nowrap">
              Kata {puzzleIdxInTier + 1}/{tierPuzzles.length}
            </span>
          </div>
        </div>

        {/* Mode Segmented Toggle */}
        <div className="hidden sm:flex items-center rounded-lg border border-white/10 bg-[#121618] p-0.5">
          <button
            type="button"
            onClick={() => handleSwitchMode('latihan')}
            className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              mode === 'latihan' ? 'bg-[#E59A2B] text-[#121618]' : 'text-[#B8B2A6] hover:text-white'
            }`}
          >
            Latihan
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('tantangan')}
            className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              mode === 'tantangan' ? 'bg-[#E59A2B] text-[#121618]' : 'text-[#B8B2A6] hover:text-white'
            }`}
          >
            Tantangan
          </button>
        </div>

        {/* Right Utility Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden md:flex items-center gap-1.5 text-xs text-[#B8B2A6]">
            <span>Skor Terbaik</span>
            <span className="font-mono-tabular font-semibold text-[#E59A2B]">{bestForCurrent}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              setPauseModalTab('guide');
              setPauseModalOpen(true);
              setGameState('PAUSED');
            }}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-white/12 bg-[#1E2528] px-3 text-xs font-medium text-[#F4F1EA] hover:border-[#E59A2B]/60 whitespace-nowrap shrink-0"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#E59A2B]" />
            <span className="hidden sm:inline">Panduan</span>
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={progress.muted ? 'Aktifkan suara' : 'Bisukan suara'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#1E2528] text-[#F4F1EA] hover:border-[#E59A2B]/60"
          >
            {progress.muted ? <VolumeX className="h-4 w-4 text-[#A8A296]" /> : <Volume2 className="h-4 w-4 text-[#E59A2B]" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setPauseModalTab('menu');
              setPauseModalOpen(true);
              setGameState('PAUSED');
            }}
            aria-label="Jeda permainan"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#1E2528] text-[#F4F1EA] hover:border-[#E59A2B]/60"
          >
            <Pause className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Playfield */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between gap-4 px-4 py-5 lg:px-8">
        {/* Target Vocabulary Strip */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#192023] px-5 py-4">
          <div className="flex flex-wrap items-center gap-5">
            <div>
              <div className="text-xs text-[#A8A296]">Target Kosa Kata</div>
              <div className="flex items-baseline gap-3">
                <h1 className="font-display text-3xl font-bold tracking-tight text-[#F4F1EA]">
                  {currentPuzzle.word}
                </h1>
                <span className="font-mono-tabular text-sm text-[#E59A2B]">
                  {mode === 'latihan' ? currentPuzzle.syllableDisplay : 'Urai suku kata mandiri'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSpeakCurrent()}
              className={`flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                isSpeaking
                  ? 'border-[#E59A2B] bg-[#E59A2B]/20 text-[#E59A2B]'
                  : 'border-white/15 bg-[#121618] text-[#F4F1EA] hover:border-[#E59A2B]/60'
              }`}
            >
              <Volume2 className="h-4 w-4 text-[#E59A2B]" />
              <span>Putar Pelafalan</span>
            </button>
          </div>

          {/* Live Assembled Script Preview & Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#121618] px-4 py-2">
              <span className="text-xs text-[#A8A296]">Pratinjau</span>
              <span className="font-sunda text-2xl font-semibold text-[#10B981]">
                {liveWordPreview || '—'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                initPuzzleBoard(currentPuzzle, mode);
                playClickSound(progress.muted);
              }}
              className="flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#121618] px-3.5 py-2 text-sm font-medium text-[#CEC8BC] hover:bg-white/5 hover:text-white whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Bersihkan</span>
            </button>

            <button
              type="button"
              onClick={handleCheckAnswer}
              className="flex min-h-[42px] items-center gap-2 rounded-xl bg-[#E59A2B] px-5 py-2 text-sm font-bold text-[#121618] transition-colors hover:bg-[#F0A83C] whitespace-nowrap shrink-0"
            >
              <Check className="h-4 w-4 stroke-[2.5]" />
              <span>Periksa Jawaban</span>
            </button>
          </div>
        </section>

        {/* Syllable Assembly Board (Center Stage) */}
        <section className="flex flex-1 flex-col items-center justify-center py-2">
          <div className="flex w-full items-center justify-center gap-4 overflow-x-auto pb-2">
            {slots.map((slot, idx) => (
              <SyllableSocketCard
                key={slot.id}
                slot={slot}
                slotIndex={idx}
                mode={mode}
                activeBlock={activeBlockForGhost}
                canRemoveSlot={mode === 'tantangan' && slots.length > 1}
                onDropBlock={handleDropBlock}
                onClickSocket={handleClickSocket}
                onRemovePlacedBlock={handleRemovePlacedBlock}
                onRemoveSlot={handleRemoveSlot}
                onSwaraLockAttempt={handleSwaraLockAttempt}
                shakingSlotId={shakingSlotId}
              />
            ))}

            {mode === 'tantangan' && slots.length < 6 && (
              <button
                type="button"
                onClick={handleAddSlot}
                className="flex h-[220px] w-[96px] shrink-0 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-white/20 bg-[#171D20] p-3 text-center text-xs font-medium text-[#CEC8BC] transition-colors hover:border-[#E59A2B] hover:text-[#E59A2B]"
              >
                <Plus className="h-5 w-5" />
                <span>Tambah Suku Kata</span>
              </button>
            )}
          </div>

          {/* Inline Non-blocking Rule / Snap Toast */}
          <div className="mt-2 min-h-[28px] flex items-center justify-center">
            {toastMessage ? (
              <div
                role="status"
                className={`rounded-lg border px-3.5 py-1 text-xs font-medium ${
                  toastMessage.tone === 'warn'
                    ? 'border-[#F59E0B]/40 bg-[#451A03]/80 text-[#FDE68A]'
                    : 'border-white/15 bg-[#1E2528] text-[#D6CFC2]'
                }`}
              >
                {toastMessage.text}
              </div>
            ) : (
              <p className="text-xs text-[#8E887C]">
                {selectedBlock
                  ? `Blok terpilih: ${selectedBlock.name} (${selectedBlock.latin}) — klik soket untuk memasang`
                  : 'Seret blok aksara ke soket, atau klik blok lalu klik soket tujuan'}
              </p>
            )}
          </div>
        </section>

        {/* Bottom Tile Tray */}
        <section className="grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-[#192023] p-4 lg:grid-cols-2">
          {/* Group 1: Aksara Dasar (Swara & Ngalagena) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-[#D6CFC2]">
                Aksara Dasar · Soket Utama (Swara &amp; Ngalagena)
              </h2>
              <span className="text-[11px] text-[#8E887C]">Seret atau klik</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {baseTrayBlocks.map((block) => {
                const isSelected = selectedBlock?.id === block.id;
                const isSwara = block.category === 'swara';
                return (
                  <button
                    key={block.id}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', block.id);
                      e.dataTransfer.effectAllowed = 'copyMove';
                      setDraggingBlock(block);
                      setSelectedBlock(block);
                    }}
                    onDragEnd={() => setDraggingBlock(null)}
                    onClick={() => {
                      setSelectedBlock((curr) => (curr?.id === block.id ? null : block));
                      playClickSound(progress.muted);
                    }}
                    title={block.description}
                    className={`flex min-h-[62px] min-w-[68px] flex-col items-center justify-center rounded-xl border px-3 py-1.5 transition-all cursor-grab active:cursor-grabbing ${
                      isSelected
                        ? 'border-2 border-[#E59A2B] bg-[#2D2518] -translate-y-0.5'
                        : isSwara
                          ? 'border-[#10B981]/35 bg-[#12221D] hover:border-[#10B981]'
                          : 'border-white/15 bg-[#FAF8F3] text-[#1A1D1F] hover:border-[#E59A2B]'
                    }`}
                  >
                    <span
                      className={`text-[10px] font-semibold ${
                        isSelected
                          ? 'text-[#E59A2B]'
                          : isSwara
                            ? 'text-[#34D399]'
                            : 'text-[#6B655B]'
                      }`}
                    >
                      {isSwara ? 'Swara' : 'Ngalagena'}
                    </span>
                    <span
                      className={`font-sunda text-2xl font-bold leading-tight ${
                        isSelected || isSwara ? 'text-[#F4F1EA]' : 'text-[#1A1D1F]'
                      }`}
                    >
                      {block.glyph}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        isSelected || isSwara ? 'text-[#D6CFC2]' : 'text-[#334155]'
                      }`}
                    >
                      {block.latin}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Group 2: Rarangkén */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-[#D6CFC2]">
                Rarangkén · Pengubah Bunyi (Khusus Ngalagena)
              </h2>
              {mode === 'latihan' && (
                <span className="flex items-center gap-1 text-[11px] text-[#E59A2B]">
                  <Sparkles className="h-3 w-3" />
                  <span>Posisi soket ditampilkan</span>
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {rarangkenTrayBlocks.length === 0 ? (
                <div className="flex min-h-[62px] w-full items-center justify-center rounded-xl border border-dashed border-white/10 text-xs text-[#8E887C]">
                  Tingkat 1 tidak memerlukan rarangkén
                </div>
              ) : (
                rarangkenTrayBlocks.map((block) => {
                  const isSelected = selectedBlock?.id === block.id;
                  const zoneShort =
                    block.zone === 'luhur'
                      ? 'Atas'
                      : block.zone === 'handap'
                        ? 'Bawah'
                        : 'Samping';
                  return (
                    <button
                      key={block.id}
                      type="button"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', block.id);
                        e.dataTransfer.effectAllowed = 'copyMove';
                        setDraggingBlock(block);
                        setSelectedBlock(block);
                      }}
                      onDragEnd={() => setDraggingBlock(null)}
                      onClick={() => {
                        setSelectedBlock((curr) => (curr?.id === block.id ? null : block));
                        playClickSound(progress.muted);
                      }}
                      title={block.description}
                      className={`flex min-h-[62px] min-w-[76px] flex-col items-center justify-center rounded-xl border px-3 py-1.5 transition-all cursor-grab active:cursor-grabbing ${
                        isSelected
                          ? 'border-2 border-[#E59A2B] bg-[#2D2518] text-[#F4F1EA] -translate-y-0.5'
                          : 'border-white/15 bg-[#20282C] text-[#F4F1EA] hover:border-[#E59A2B]'
                      }`}
                    >
                      {mode === 'latihan' && (
                        <span className="text-[10px] font-medium text-[#E59A2B]">
                          {zoneShort}
                        </span>
                      )}
                      <span className="font-sunda text-2xl leading-tight text-[#F4F1EA]">
                        {`\u25CC${block.glyph}`}
                      </span>
                      <span className="text-[11px] font-semibold text-[#D6CFC2]">
                        {block.name} ({block.latin})
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Modals */}
      <PauseGuideModal
        isOpen={pauseModalOpen}
        initialTab={pauseModalTab}
        mode={mode}
        currentTier={selectedTier}
        isFromTitle={false}
        onClose={() => {
          setPauseModalOpen(false);
          if (gameState === 'PAUSED') setGameState('PLAYING');
        }}
        onSwitchMode={handleSwitchMode}
        onJumpTier={handleJumpTier}
        onResetWord={() => initPuzzleBoard(currentPuzzle, mode)}
        onReturnTitle={() => {
          setPauseModalOpen(false);
          setGameState('TITLE_MENU');
        }}
      />

      <RoundSummaryModal
        isOpen={gameState === 'ROUND_SUMMARY'}
        puzzle={currentPuzzle}
        result={evaluationResult}
        hasNextPuzzle={puzzleIdxInTier + 1 < tierPuzzles.length}
        onSpeak={handleSpeakCurrent}
        onRetry={() => {
          setGameState('PLAYING');
        }}
        onNext={handleNextPuzzle}
      />

      <GameOverModal
        isOpen={gameState === 'GAME_OVER'}
        tier={selectedTier}
        progress={progress}
        sessionScores={sessionScores}
        hasNextTier={selectedTier < 5}
        onPlayAgain={handleStartGame}
        onNextTier={() => handleJumpTier(selectedTier + 1)}
        onReturnTitle={() => setGameState('TITLE_MENU')}
      />
    </div>
  );
}
