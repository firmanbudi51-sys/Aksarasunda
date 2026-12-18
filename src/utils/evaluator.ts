import {
  SyllableSlotState,
  composeSyllableUnicode,
  decodeSyllablePhonetics,
  getAllRarangkenFromSlot,
  getBlockById,
} from '../data/aksara';
import { VocabularyPuzzle } from '../data/curriculum';

export interface EvaluationAxisScores {
  phonetic: number; // 0-100 (weight 40%)
  structure: number; // 0-100 (weight 35%)
  efficiency: number; // 0-100 (weight 25%)
  total: number; // Weighted 0-100
}

export interface EvaluationResult {
  scores: EvaluationAxisScores;
  passed: boolean;
  isExactCanonical: boolean;
  assembledUnicode: string;
  canonicalUnicode: string;
  assembledPhonetic: string;
  feedback: string[];
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function normalizeForComparison(str: string): string {
  return str.toLowerCase().trim();
}

export function getCanonicalUnicodeForPuzzle(puzzle: VocabularyPuzzle): string {
  return puzzle.slots
    .map((bp, idx) =>
      composeSyllableUnicode({
        id: `canon-${idx}`,
        base: getBlockById(bp.baseId),
        luhur: bp.luhurIds.map(getBlockById),
        handap: bp.handapIds.map(getBlockById),
        gigir: bp.gigirIds.map(getBlockById),
      })
    )
    .join('');
}

function slotMatchesBlueprint(slot: SyllableSlotState, bp: VocabularyPuzzle['slots'][number]): boolean {
  if (!slot.base || slot.base.id !== bp.baseId) return false;
  const sortIds = (ids: string[]) => [...ids].sort().join(',');
  return (
    sortIds(slot.luhur.map((b) => b.id)) === sortIds(bp.luhurIds) &&
    sortIds(slot.handap.map((b) => b.id)) === sortIds(bp.handapIds) &&
    sortIds(slot.gigir.map((b) => b.id)) === sortIds(bp.gigirIds)
  );
}

export function evaluatePuzzleAssembly(
  puzzle: VocabularyPuzzle,
  rawSlots: SyllableSlotState[]
): EvaluationResult {
  const feedback: string[] = [];
  const nonEmptySlots = rawSlots.filter((s) => s.base !== null || getAllRarangkenFromSlot(s).length > 0);
  const canonicalUnicode = getCanonicalUnicodeForPuzzle(puzzle);

  if (nonEmptySlots.length === 0) {
    return {
      scores: { phonetic: 0, structure: 0, efficiency: 0, total: 0 },
      passed: false,
      isExactCanonical: false,
      assembledUnicode: '',
      canonicalUnicode,
      assembledPhonetic: '',
      feedback: ['Papan suku kata masih kosong. Pasang aksara dasar terlebih dahulu.'],
    };
  }

  // 1. Phonetic Axis (40%)
  const decodedSlots = nonEmptySlots.map((s) => decodeSyllablePhonetics(s));
  const assembledPhonetic = decodedSlots.map((d) => d.phonetic).join('');
  const targetNorm = normalizeForComparison(puzzle.word);
  const assembledNorm = normalizeForComparison(assembledPhonetic);

  let phoneticScore = 0;
  if (assembledNorm === targetNorm) {
    phoneticScore = 100;
  } else {
    const maxLen = Math.max(targetNorm.length, assembledNorm.length, 1);
    const dist = levenshtein(assembledNorm, targetNorm);
    phoneticScore = Math.max(0, Math.round(((maxLen - dist) / maxLen) * 100));
    feedback.push(
      `Bunyi rakitan saat ini terbaca "${assembledPhonetic || '—'}", targetnya "${puzzle.word}".`
    );
  }

  // 2. Structure Axis (35%)
  let structureScore = 100;

  // Check for empty slots inside rawSlots if user skipped one or left orphan rarangken
  const orphanSlots = nonEmptySlots.filter((s) => !s.base && getAllRarangkenFromSlot(s).length > 0);
  if (orphanSlots.length > 0) {
    structureScore -= 30 * orphanSlots.length;
    feedback.push('Ada rarangkén yang dipasang tanpa aksara utama (Ngalagena).');
  }

  // Check per-slot structural rules
  nonEmptySlots.forEach((slot, idx) => {
    const dec = decodedSlots[idx];
    if (dec.hasStructuralConflict && dec.conflictReason) {
      structureScore -= 30;
      feedback.push(`Slot ${idx + 1}: ${dec.conflictReason}`);
    }

    // Misconception: Using Swara after a dead consonant or in middle where Ngalagena+rarangken belongs
    if (slot.base?.category === 'swara' && idx > 0) {
      const prev = nonEmptySlots[idx - 1];
      const prevHasPamaeh = prev?.gigir.some((r) => r.id === 'pamaeh');
      if (prevHasPamaeh) {
        structureScore -= 35;
        feedback.push(
          `Slot ${idx + 1}: Hindari mematikan konsonan lalu menyambung Aksara Swara; gunakan rarangkén vokal langsung pada Ngalagena.`
        );
      } else {
        // Check if target expected a Swara at this index
        const expectedAtIdx = puzzle.slots[idx];
        if (!expectedAtIdx || !expectedAtIdx.baseId.startsWith('swara_')) {
          structureScore -= 25;
          feedback.push(
            `Slot ${idx + 1}: Aksara Swara hanya dipakai untuk vokal mandiri, bukan di tengah suku kata konsonan.`
          );
        }
      }
    }

    // Misconception: Using Ha + vowel at start when target starts with Swara
    if (idx === 0 && puzzle.slots[0]?.baseId.startsWith('swara_') && slot.base?.id === 'ha') {
      structureScore -= 25;
      feedback.push('Awalan vokal mandiri dalam Aksara Sunda Baku ditulis memakai Aksara Swara, bukan Ha.');
    }
  });

  // Penalize missing pamaeh if final syllable ended up with trailing 'a' when target didn't
  if (assembledNorm === `${targetNorm}a`) {
    structureScore -= 25;
    feedback.push('Konsonan penutup masih berbunyi /a/; tambahkan Pamaéh di soket samping.');
  }

  structureScore = Math.max(0, Math.min(100, structureScore));

  // 3. Efficiency Axis (25%)
  let efficiencyScore = 100;

  const isExactCanonical =
    nonEmptySlots.length === puzzle.slots.length &&
    nonEmptySlots.every((slot, idx) => slotMatchesBlueprint(slot, puzzle.slots[idx]));

  if (!isExactCanonical) {
    // Check verbose dead-consonant substitutes vs compact rarangkén
    for (let i = 0; i < nonEmptySlots.length; i++) {
      const curr = nonEmptySlots[i];
      const hasPamaeh = curr.gigir.some((r) => r.id === 'pamaeh');
      if (hasPamaeh && curr.base) {
        if (curr.base.id === 'ra') {
          efficiencyScore -= 30;
          feedback.push('Efisiensi: Bunyi akhir /-r/ lebih ringkas memakai Panglayar di soket atas daripada Ra + Pamaéh.');
        } else if (curr.base.id === 'nga') {
          efficiencyScore -= 30;
          feedback.push('Efisiensi: Bunyi akhir /-ng/ lebih ringkas memakai Panyecek di soket atas daripada Nga + Pamaéh.');
        } else if (curr.base.id === 'ha') {
          efficiencyScore -= 30;
          feedback.push('Efisiensi: Bunyi akhir /-h/ lebih ringkas memakai Pangwisad di soket samping daripada Ha + Pamaéh.');
        } else if (i + 1 < nonEmptySlots.length) {
          const next = nonEmptySlots[i + 1];
          if (next.base?.id === 'ra' && puzzle.slots.some((s) => s.handapIds.includes('panyakra'))) {
            efficiencyScore -= 30;
            feedback.push('Efisiensi: Sisipan /-ra-/ lebih ringkas memakai Panyakra di soket bawah.');
          } else if (next.base?.id === 'la' && puzzle.slots.some((s) => s.handapIds.includes('panyiku'))) {
            efficiencyScore -= 30;
            feedback.push('Efisiensi: Sisipan /-la-/ lebih ringkas memakai Panyiku di soket bawah.');
          } else if (next.base?.id === 'ya' && puzzle.slots.some((s) => s.gigirIds.includes('pamingkal'))) {
            efficiencyScore -= 30;
            feedback.push('Efisiensi: Sisipan /-ya-/ lebih ringkas memakai Pamingkal di soket samping.');
          }
        }
      }
    }

    // Extra slots compared to canonical blueprint
    const slotDiff = Math.abs(nonEmptySlots.length - puzzle.slots.length);
    if (slotDiff > 0) {
      efficiencyScore -= Math.min(45, slotDiff * 20);
      if (nonEmptySlots.length > puzzle.slots.length) {
        feedback.push(
          `Jumlah blok suku kata (${nonEmptySlots.length}) dapat diringkas menjadi ${puzzle.slots.length} slot.`
        );
      }
    }

    if (phoneticScore < 100) {
      efficiencyScore = Math.min(efficiencyScore, phoneticScore);
    }
  }

  efficiencyScore = Math.max(0, Math.min(100, efficiencyScore));

  const total = Math.round(phoneticScore * 0.4 + structureScore * 0.35 + efficiencyScore * 0.25);
  const passed = phoneticScore === 100 && structureScore >= 80 && total >= 80;

  if (isExactCanonical) {
    feedback.unshift('Sempurna! Ortografi, struktur aksara, dan efisiensi soket sudah tepat.');
  } else if (passed) {
    feedback.unshift('Pelafalan sudah tepat! Anda dapat menyempurnakan ringkasnya soket atau lanjut ke kata berikutnya.');
  }

  const assembledUnicode = nonEmptySlots.map(composeSyllableUnicode).join('');

  return {
    scores: {
      phonetic: phoneticScore,
      structure: structureScore,
      efficiency: efficiencyScore,
      total,
    },
    passed,
    isExactCanonical,
    assembledUnicode,
    canonicalUnicode,
    assembledPhonetic,
    feedback: Array.from(new Set(feedback)),
  };
}
