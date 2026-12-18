export type BlockCategory = 'swara' | 'ngalagena' | 'rarangken';

export type SocketZone = 'base' | 'luhur' | 'handap' | 'gigir';

export type RarangkenRole = 'medial' | 'vowel' | 'pamaeh' | 'final';

export interface AksaraBlock {
  id: string;
  category: BlockCategory;
  name: string;
  glyph: string;
  latin: string;
  zone: SocketZone;
  role?: RarangkenRole;
  description: string;
}

export interface SyllableSlotState {
  id: string;
  base: AksaraBlock | null;
  luhur: AksaraBlock[];
  handap: AksaraBlock[];
  gigir: AksaraBlock[];
}

export const SWARA_BLOCKS: Record<string, AksaraBlock> = {
  swara_a: {
    id: 'swara_a',
    category: 'swara',
    name: 'Swara A',
    glyph: '\u1B83',
    latin: 'a',
    zone: 'base',
    description: 'Vokal mandiri /a/',
  },
  swara_i: {
    id: 'swara_i',
    category: 'swara',
    name: 'Swara I',
    glyph: '\u1B84',
    latin: 'i',
    zone: 'base',
    description: 'Vokal mandiri /i/',
  },
  swara_u: {
    id: 'swara_u',
    category: 'swara',
    name: 'Swara U',
    glyph: '\u1B85',
    latin: 'u',
    zone: 'base',
    description: 'Vokal mandiri /u/',
  },
  swara_e_taling: {
    id: 'swara_e_taling',
    category: 'swara',
    name: 'Swara É',
    glyph: '\u1B86',
    latin: 'é',
    zone: 'base',
    description: 'Vokal mandiri /é/',
  },
  swara_o: {
    id: 'swara_o',
    category: 'swara',
    name: 'Swara O',
    glyph: '\u1B87',
    latin: 'o',
    zone: 'base',
    description: 'Vokal mandiri /o/',
  },
  swara_e: {
    id: 'swara_e',
    category: 'swara',
    name: 'Swara E',
    glyph: '\u1B88',
    latin: 'e',
    zone: 'base',
    description: 'Vokal mandiri /e/ (pepet)',
  },
  swara_eu: {
    id: 'swara_eu',
    category: 'swara',
    name: 'Swara Eu',
    glyph: '\u1B89',
    latin: 'eu',
    zone: 'base',
    description: 'Vokal mandiri /eu/',
  },
};

export const NGALAGENA_BLOCKS: Record<string, AksaraBlock> = {
  ka: { id: 'ka', category: 'ngalagena', name: 'Ka', glyph: '\u1B8A', latin: 'ka', zone: 'base', description: 'Konsonan bawaan /ka/' },
  ga: { id: 'ga', category: 'ngalagena', name: 'Ga', glyph: '\u1B8C', latin: 'ga', zone: 'base', description: 'Konsonan bawaan /ga/' },
  nga: { id: 'nga', category: 'ngalagena', name: 'Nga', glyph: '\u1B8D', latin: 'nga', zone: 'base', description: 'Konsonan bawaan /nga/' },
  ca: { id: 'ca', category: 'ngalagena', name: 'Ca', glyph: '\u1B8E', latin: 'ca', zone: 'base', description: 'Konsonan bawaan /ca/' },
  ja: { id: 'ja', category: 'ngalagena', name: 'Ja', glyph: '\u1B8F', latin: 'ja', zone: 'base', description: 'Konsonan bawaan /ja/' },
  nya: { id: 'nya', category: 'ngalagena', name: 'Nya', glyph: '\u1B91', latin: 'nya', zone: 'base', description: 'Konsonan bawaan /nya/' },
  ta: { id: 'ta', category: 'ngalagena', name: 'Ta', glyph: '\u1B92', latin: 'ta', zone: 'base', description: 'Konsonan bawaan /ta/' },
  da: { id: 'da', category: 'ngalagena', name: 'Da', glyph: '\u1B93', latin: 'da', zone: 'base', description: 'Konsonan bawaan /da/' },
  na: { id: 'na', category: 'ngalagena', name: 'Na', glyph: '\u1B94', latin: 'na', zone: 'base', description: 'Konsonan bawaan /na/' },
  pa: { id: 'pa', category: 'ngalagena', name: 'Pa', glyph: '\u1B95', latin: 'pa', zone: 'base', description: 'Konsonan bawaan /pa/' },
  ba: { id: 'ba', category: 'ngalagena', name: 'Ba', glyph: '\u1B98', latin: 'ba', zone: 'base', description: 'Konsonan bawaan /ba/' },
  ma: { id: 'ma', category: 'ngalagena', name: 'Ma', glyph: '\u1B99', latin: 'ma', zone: 'base', description: 'Konsonan bawaan /ma/' },
  ya: { id: 'ya', category: 'ngalagena', name: 'Ya', glyph: '\u1B9A', latin: 'ya', zone: 'base', description: 'Konsonan bawaan /ya/' },
  ra: { id: 'ra', category: 'ngalagena', name: 'Ra', glyph: '\u1B9B', latin: 'ra', zone: 'base', description: 'Konsonan bawaan /ra/' },
  la: { id: 'la', category: 'ngalagena', name: 'La', glyph: '\u1B9C', latin: 'la', zone: 'base', description: 'Konsonan bawaan /la/' },
  wa: { id: 'wa', category: 'ngalagena', name: 'Wa', glyph: '\u1B9D', latin: 'wa', zone: 'base', description: 'Konsonan bawaan /wa/' },
  sa: { id: 'sa', category: 'ngalagena', name: 'Sa', glyph: '\u1B9E', latin: 'sa', zone: 'base', description: 'Konsonan bawaan /sa/' },
  ha: { id: 'ha', category: 'ngalagena', name: 'Ha', glyph: '\u1BA0', latin: 'ha', zone: 'base', description: 'Konsonan bawaan /ha/' },
};

export const RARANGKEN_BLOCKS: Record<string, AksaraBlock> = {
  // Soket Atas (Luhur)
  panghulu: {
    id: 'panghulu',
    category: 'rarangken',
    name: 'Panghulu',
    glyph: '\u1BA4',
    latin: 'i',
    zone: 'luhur',
    role: 'vowel',
    description: 'Mengubah vokal menjadi /i/',
  },
  pamepet: {
    id: 'pamepet',
    category: 'rarangken',
    name: 'Pamepet',
    glyph: '\u1BA8',
    latin: 'e',
    zone: 'luhur',
    role: 'vowel',
    description: 'Mengubah vokal menjadi /e/',
  },
  paneuleung: {
    id: 'paneuleung',
    category: 'rarangken',
    name: 'Paneuleung',
    glyph: '\u1BA9',
    latin: 'eu',
    zone: 'luhur',
    role: 'vowel',
    description: 'Mengubah vokal menjadi /eu/',
  },
  panglayar: {
    id: 'panglayar',
    category: 'rarangken',
    name: 'Panglayar',
    glyph: '\u1B81',
    latin: '-r',
    zone: 'luhur',
    role: 'final',
    description: 'Menambah konsonan akhir /-r/',
  },
  panyecek: {
    id: 'panyecek',
    category: 'rarangken',
    name: 'Panyecek',
    glyph: '\u1B80',
    latin: '-ng',
    zone: 'luhur',
    role: 'final',
    description: 'Menambah konsonan akhir /-ng/',
  },

  // Soket Bawah (Handap)
  panyuku: {
    id: 'panyuku',
    category: 'rarangken',
    name: 'Panyuku',
    glyph: '\u1BA5',
    latin: 'u',
    zone: 'handap',
    role: 'vowel',
    description: 'Mengubah vokal menjadi /u/',
  },
  panyakra: {
    id: 'panyakra',
    category: 'rarangken',
    name: 'Panyakra',
    glyph: '\u1BA2',
    latin: '-ra-',
    zone: 'handap',
    role: 'medial',
    description: 'Sisipan konsonan /-r-/',
  },
  panyiku: {
    id: 'panyiku',
    category: 'rarangken',
    name: 'Panyiku',
    glyph: '\u1BA3',
    latin: '-la-',
    zone: 'handap',
    role: 'medial',
    description: 'Sisipan konsonan /-l-/',
  },

  // Soket Sejajar / Samping (Gigir)
  paneleng: {
    id: 'paneleng',
    category: 'rarangken',
    name: 'Panéléng',
    glyph: '\u1BA6',
    latin: 'é',
    zone: 'gigir',
    role: 'vowel',
    description: 'Mengubah vokal menjadi /é/',
  },
  panolong: {
    id: 'panolong',
    category: 'rarangken',
    name: 'Panolong',
    glyph: '\u1BA7',
    latin: 'o',
    zone: 'gigir',
    role: 'vowel',
    description: 'Mengubah vokal menjadi /o/',
  },
  pamingkal: {
    id: 'pamingkal',
    category: 'rarangken',
    name: 'Pamingkal',
    glyph: '\u1BA1',
    latin: '-ya-',
    zone: 'gigir',
    role: 'medial',
    description: 'Sisipan konsonan /-y-/',
  },
  pangwisad: {
    id: 'pangwisad',
    category: 'rarangken',
    name: 'Pangwisad',
    glyph: '\u1B82',
    latin: '-h',
    zone: 'gigir',
    role: 'final',
    description: 'Menambah konsonan akhir /-h/',
  },
  pamaeh: {
    id: 'pamaeh',
    category: 'rarangken',
    name: 'Pamaéh',
    glyph: '\u1BAA',
    latin: '∅',
    zone: 'gigir',
    role: 'pamaeh',
    description: 'Mematikan vokal bawaan /a/',
  },
};

export const ALL_BLOCKS: Record<string, AksaraBlock> = {
  ...SWARA_BLOCKS,
  ...NGALAGENA_BLOCKS,
  ...RARANGKEN_BLOCKS,
};

export function getBlockById(id: string): AksaraBlock {
  const block = ALL_BLOCKS[id];
  if (!block) {
    throw new Error(`Unknown aksara block id: ${id}`);
  }
  return block;
}

export function getAllRarangkenFromSlot(slot: SyllableSlotState): AksaraBlock[] {
  return [...slot.luhur, ...slot.handap, ...slot.gigir];
}

const ROLE_ORDER: Record<RarangkenRole, number> = {
  medial: 0,
  vowel: 1,
  pamaeh: 2,
  final: 3,
};

export function composeSyllableUnicode(slot: SyllableSlotState): string {
  if (!slot.base) return '';
  if (slot.base.category === 'swara') {
    return slot.base.glyph;
  }
  const rarangkens = getAllRarangkenFromSlot(slot).sort((a, b) => {
    const ra = a.role ? ROLE_ORDER[a.role] : 9;
    const rb = b.role ? ROLE_ORDER[b.role] : 9;
    return ra - rb;
  });
  return slot.base.glyph + rarangkens.map((r) => r.glyph).join('');
}

export function decodeSyllablePhonetics(slot: SyllableSlotState): {
  phonetic: string;
  hasStructuralConflict: boolean;
  conflictReason?: string;
} {
  if (!slot.base) {
    return { phonetic: '', hasStructuralConflict: false };
  }

  const rarangkens = getAllRarangkenFromSlot(slot);

  if (slot.base.category === 'swara') {
    if (rarangkens.length > 0) {
      return {
        phonetic: slot.base.latin,
        hasStructuralConflict: true,
        conflictReason: 'Aksara Swara tidak boleh dipasangkan dengan rarangkén.',
      };
    }
    return { phonetic: slot.base.latin, hasStructuralConflict: false };
  }

  // Ngalagena base: inherent consonant + 'a'
  const baseConsonant = slot.base.latin.slice(0, -1); // e.g., 'ka' -> 'k', 'nya' -> 'ny', 'nga' -> 'ng'
  const medials = rarangkens.filter((r) => r.role === 'medial');
  const vowels = rarangkens.filter((r) => r.role === 'vowel');
  const pamaehs = rarangkens.filter((r) => r.role === 'pamaeh');
  const finals = rarangkens.filter((r) => r.role === 'final');

  let hasConflict = false;
  let conflictReason: string | undefined;

  if (vowels.length > 1) {
    hasConflict = true;
    conflictReason = 'Satu suku kata hanya boleh memiliki satu tanda vokal.';
  } else if (pamaehs.length > 0 && vowels.length > 0) {
    hasConflict = true;
    conflictReason = 'Pamaéh tidak dapat digabung dengan tanda vokal.';
  } else if (pamaehs.length > 0 && finals.length > 0) {
    hasConflict = true;
    conflictReason = 'Pamaéh tidak digabung dengan rarangkén konsonan akhir.';
  } else if (medials.length > 1 || finals.length > 1) {
    hasConflict = true;
    conflictReason = 'Terlalu banyak rarangkén sejenis pada satu suku kata.';
  }

  const medialStr = medials
    .map((m) => {
      if (m.id === 'panyakra') return 'r';
      if (m.id === 'panyiku') return 'l';
      if (m.id === 'pamingkal') return 'y';
      return '';
    })
    .join('');

  let vowelStr = 'a';
  if (pamaehs.length > 0) {
    vowelStr = '';
  } else if (vowels.length > 0) {
    vowelStr = vowels[0].latin;
  }

  const finalStr = finals
    .map((f) => {
      if (f.id === 'panglayar') return 'r';
      if (f.id === 'panyecek') return 'ng';
      if (f.id === 'pangwisad') return 'h';
      return '';
    })
    .join('');

  return {
    phonetic: `${baseConsonant}${medialStr}${vowelStr}${finalStr}`,
    hasStructuralConflict: hasConflict,
    conflictReason,
  };
}

export function createEmptySlot(index: number): SyllableSlotState {
  return {
    id: `slot-${index}-${Math.random().toString(36).slice(2, 7)}`,
    base: null,
    luhur: [],
    handap: [],
    gigir: [],
  };
}

export const ZONE_LABELS: Record<SocketZone, { title: string; subtitle: string }> = {
  base: { title: 'Soket Utama', subtitle: 'Swara / Ngalagena' },
  luhur: { title: 'Atas (Luhur)', subtitle: 'i, e, eu, -r, -ng' },
  handap: { title: 'Bawah (Handap)', subtitle: 'u, -ra-, -la-' },
  gigir: { title: 'Samping (Gigir)', subtitle: 'é, o, -ya-, -h, ∅' },
};
