export interface ExpectedSlotBlueprint {
  baseId: string;
  luhurIds: string[];
  handapIds: string[];
  gigirIds: string[];
  label: string;
}

export interface VocabularyPuzzle {
  id: string;
  tier: 1 | 2 | 3 | 4 | 5;
  word: string;
  syllableDisplay: string;
  meaning: string;
  exampleSundanese: string;
  exampleIndonesian: string;
  slots: ExpectedSlotBlueprint[];
  distractorIds: string[];
  pedagogicalTip: string;
}

export interface TierMeta {
  tier: 1 | 2 | 3 | 4 | 5;
  title: string;
  focus: string;
  description: string;
}

export const TIER_METADATA: TierMeta[] = [
  {
    tier: 1,
    title: 'Tingkat 1 · Ngalagena Polos',
    focus: 'Vokal bawaan /a/',
    description: 'Susun urutan blok konsonan dasar tanpa rarangkén.',
  },
  {
    tier: 2,
    title: 'Tingkat 2 · Swara Mandiri',
    focus: 'Vokal mandiri vs Ngalagena',
    description: 'Bedakan blok Swara di awal kata dengan suku kata konsonan.',
  },
  {
    tier: 3,
    title: 'Tingkat 3 · Rarangkén Vokal',
    focus: 'Panghulu, Panyuku, Panéléng, Panolong, Pamepet, Paneuleung',
    description: 'Pasang tanda vokal di soket atas, bawah, atau samping.',
  },
  {
    tier: 4,
    title: 'Tingkat 4 · Konsonan Penutup & Pamaéh',
    focus: 'Panglayar, Panyecek, Pangwisad, Pamaéh',
    description: 'Tutup suku kata memakai rarangkén akhir atau pamaéh.',
  },
  {
    tier: 5,
    title: 'Tingkat 5 · Gugus & Multi-Soket',
    focus: 'Panyakra, Panyiku, Pamingkal',
    description: 'Rakit sisipan konsonan dan kombinasi rarangkén berlapis.',
  },
];

export const CURRICULUM_PUZZLES: VocabularyPuzzle[] = [
  // TIER 1
  {
    id: 't1-sagara',
    tier: 1,
    word: 'sagara',
    syllableDisplay: 'sa · ga · ra',
    meaning: 'Laut atau samudra luas',
    exampleSundanese: 'Ombak di sagara kidul kacida gedéna.',
    exampleIndonesian: 'Ombak di laut selatan sangat besar.',
    slots: [
      { baseId: 'sa', luhurIds: [], handapIds: [], gigirIds: [], label: 'sa' },
      { baseId: 'ga', luhurIds: [], handapIds: [], gigirIds: [], label: 'ga' },
      { baseId: 'ra', luhurIds: [], handapIds: [], gigirIds: [], label: 'ra' },
    ],
    distractorIds: ['panglayar', 'swara_a', 'pa'],
    pedagogicalTip: 'Setiap aksara Ngalagena sudah membawa bunyi vokal /a/ secara bawaan.',
  },
  {
    id: 't1-balaka',
    tier: 1,
    word: 'balaka',
    syllableDisplay: 'ba · la · ka',
    meaning: 'Jujur, berterus terang',
    exampleSundanese: 'Manéhna balaka nyaritakeun kajadian nu sabenerna.',
    exampleIndonesian: 'Dia berterus terang menceritakan kejadian yang sebenarnya.',
    slots: [
      { baseId: 'ba', luhurIds: [], handapIds: [], gigirIds: [], label: 'ba' },
      { baseId: 'la', luhurIds: [], handapIds: [], gigirIds: [], label: 'la' },
      { baseId: 'ka', luhurIds: [], handapIds: [], gigirIds: [], label: 'ka' },
    ],
    distractorIds: ['pamaeh', 'da', 'ga'],
    pedagogicalTip: 'Tidak perlu menambah Swara A setelah aksara Ngalagena.',
  },
  {
    id: 't1-nyata',
    tier: 1,
    word: 'nyata',
    syllableDisplay: 'nya · ta',
    meaning: 'Nyata, jelas terbukti',
    exampleSundanese: 'Hasil gawéna geus nyata karasa ku balaréa.',
    exampleIndonesian: 'Hasil kerjanya sudah nyata dirasakan masyarakat.',
    slots: [
      { baseId: 'nya', luhurIds: [], handapIds: [], gigirIds: [], label: 'nya' },
      { baseId: 'ta', luhurIds: [], handapIds: [], gigirIds: [], label: 'ta' },
    ],
    distractorIds: ['na', 'ya', 'pamingkal'],
    pedagogicalTip: 'Bunyi /nya/ adalah satu aksara Ngalagena tersendiri, bukan na + ya.',
  },
  {
    id: 't1-calana',
    tier: 1,
    word: 'calana',
    syllableDisplay: 'ca · la · na',
    meaning: 'Celana',
    exampleSundanese: 'Bapa mésér calana panjang warna biru.',
    exampleIndonesian: 'Ayah membeli celana panjang berwarna biru.',
    slots: [
      { baseId: 'ca', luhurIds: [], handapIds: [], gigirIds: [], label: 'ca' },
      { baseId: 'la', luhurIds: [], handapIds: [], gigirIds: [], label: 'la' },
      { baseId: 'na', luhurIds: [], handapIds: [], gigirIds: [], label: 'na' },
    ],
    distractorIds: ['sa', 'nya', 'panghulu'],
    pedagogicalTip: 'Perhatikan ejaan Sunda "calana" menggunakan vokal /a/ pada suku kata pertama.',
  },

  // TIER 2
  {
    id: 't2-imah',
    tier: 2,
    word: 'imah',
    syllableDisplay: 'i · mah',
    meaning: 'Rumah, tempat tinggal',
    exampleSundanese: 'Imah nini perenahna di sisi lembur anu tiis.',
    exampleIndonesian: 'Rumah nenek terletak di pinggir kampung yang sejuk.',
    slots: [
      { baseId: 'swara_i', luhurIds: [], handapIds: [], gigirIds: [], label: 'i' },
      { baseId: 'ma', luhurIds: [], handapIds: [], gigirIds: ['pangwisad'], label: 'mah' },
    ],
    distractorIds: ['ha', 'panghulu', 'pamaeh'],
    pedagogicalTip: 'Vokal mandiri di awal kata memakai Aksara Swara I, dan bunyi /-h/ akhir memakai Pangwisad.',
  },
  {
    id: 't2-aya',
    tier: 2,
    word: 'aya',
    syllableDisplay: 'a · ya',
    meaning: 'Ada, tersedia',
    exampleSundanese: 'Di buruan sakola aya tangkal mangga gedé.',
    exampleIndonesian: 'Di halaman sekolah ada pohon mangga besar.',
    slots: [
      { baseId: 'swara_a', luhurIds: [], handapIds: [], gigirIds: [], label: 'a' },
      { baseId: 'ya', luhurIds: [], handapIds: [], gigirIds: [], label: 'ya' },
    ],
    distractorIds: ['ha', 'pamingkal', 'swara_i'],
    pedagogicalTip: 'Bunyi vokal /a/ berdiri sendiri di awal kata menggunakan Swara A, bukan Ha.',
  },
  {
    id: 't2-eling',
    tier: 2,
    word: 'éling',
    syllableDisplay: 'é · ling',
    meaning: 'Ingat, sadar, waspada',
    exampleSundanese: 'Urang kudu éling kana papatah kolot baheula.',
    exampleIndonesian: 'Kita harus ingat pada nasihat orang tua dahulu.',
    slots: [
      { baseId: 'swara_e_taling', luhurIds: [], handapIds: [], gigirIds: [], label: 'é' },
      { baseId: 'la', luhurIds: ['panghulu', 'panyecek'], handapIds: [], gigirIds: [], label: 'ling' },
    ],
    distractorIds: ['ha', 'paneleng', 'nga', 'pamepet'],
    pedagogicalTip: 'Swara É berdiri mandiri tanpa rarangkén, sedangkan "ling" menggabungkan La + Panghulu + Panyecek.',
  },
  {
    id: 't2-ulin',
    tier: 2,
    word: 'ulin',
    syllableDisplay: 'u · li · n',
    meaning: 'Bermain, berjalan-jalan',
    exampleSundanese: 'Barudak keur ulin babarengan di lapangan.',
    exampleIndonesian: 'Anak-anak sedang bermain bersama di lapangan.',
    slots: [
      { baseId: 'swara_u', luhurIds: [], handapIds: [], gigirIds: [], label: 'u' },
      { baseId: 'la', luhurIds: ['panghulu'], handapIds: [], gigirIds: [], label: 'li' },
      { baseId: 'na', luhurIds: [], handapIds: [], gigirIds: ['pamaeh'], label: 'n' },
    ],
    distractorIds: ['ha', 'panyuku', 'panyecek'],
    pedagogicalTip: 'Bunyi penutup /-n/ tidak memiliki rarangkén khusus sehingga memakai Na + Pamaéh.',
  },

  // TIER 3
  {
    id: 't3-buku',
    tier: 3,
    word: 'buku',
    syllableDisplay: 'bu · ku',
    meaning: 'Buku, kitab bacaan',
    exampleSundanese: 'Rina maca buku carita Sunda di perpustakaan.',
    exampleIndonesian: 'Rina membaca buku cerita Sunda di perpustakaan.',
    slots: [
      { baseId: 'ba', luhurIds: [], handapIds: ['panyuku'], gigirIds: [], label: 'bu' },
      { baseId: 'ka', luhurIds: [], handapIds: ['panyuku'], gigirIds: [], label: 'ku' },
    ],
    distractorIds: ['panghulu', 'swara_u', 'pa'],
    pedagogicalTip: 'Panyuku (/u/) selalu menempel di soket bawah (Handap) pada aksara Ngalagena.',
  },
  {
    id: 't3-sore',
    tier: 3,
    word: 'soré',
    syllableDisplay: 'so · ré',
    meaning: 'Sore hari, petang',
    exampleSundanese: 'Angin soré karasa seger di sisi sawah.',
    exampleIndonesian: 'Angin sore terasa segar di pinggir sawah.',
    slots: [
      { baseId: 'sa', luhurIds: [], handapIds: [], gigirIds: ['panolong'], label: 'so' },
      { baseId: 'ra', luhurIds: [], handapIds: [], gigirIds: ['paneleng'], label: 'ré' },
    ],
    distractorIds: ['pamepet', 'paneuleung', 'swara_o'],
    pedagogicalTip: 'Panolong (/o/) dan Panéléng (/é/) sama-sama berada di soket samping (Gigir).',
  },
  {
    id: 't3-beuki',
    tier: 3,
    word: 'beuki',
    syllableDisplay: 'beu · ki',
    meaning: 'Suka, gemar makan',
    exampleSundanese: 'Adina kacida beuki kana surabi haneut.',
    exampleIndonesian: 'Adiknya sangat suka pada serabi hangat.',
    slots: [
      { baseId: 'ba', luhurIds: ['paneuleung'], handapIds: [], gigirIds: [], label: 'beu' },
      { baseId: 'ka', luhurIds: ['panghulu'], handapIds: [], gigirIds: [], label: 'ki' },
    ],
    distractorIds: ['pamepet', 'paneleng', 'swara_i'],
    pedagogicalTip: 'Bedakan Paneuleung (/eu/) dengan Pamepet (/e/) dan Panéléng (/é/).',
  },
  {
    id: 't3-ceurik',
    tier: 3,
    word: 'ceurik',
    syllableDisplay: 'ceu · ri · k',
    meaning: 'Menangis',
    exampleSundanese: 'Orok téh ceurik lantaran hayang nginum susu.',
    exampleIndonesian: 'Bayi itu menangis karena ingin minum susu.',
    slots: [
      { baseId: 'ca', luhurIds: ['paneuleung'], handapIds: [], gigirIds: [], label: 'ceu' },
      { baseId: 'ra', luhurIds: ['panghulu'], handapIds: [], gigirIds: [], label: 'ri' },
      { baseId: 'ka', luhurIds: [], handapIds: [], gigirIds: ['pamaeh'], label: 'k' },
    ],
    distractorIds: ['pamepet', 'panyakra', 'panglayar'],
    pedagogicalTip: 'Konsonan /-k/ di akhir kata dimatikan dengan Ka + Pamaéh di soket samping.',
  },

  // TIER 4
  {
    id: 't4-anak',
    tier: 4,
    word: 'anak',
    syllableDisplay: 'a · na · k',
    meaning: 'Anak, keturunan',
    exampleSundanese: 'Anak ucing keur saré tibra di téras.',
    exampleIndonesian: 'Anak kucing sedang tidur pulas di teras.',
    slots: [
      { baseId: 'swara_a', luhurIds: [], handapIds: [], gigirIds: [], label: 'a' },
      { baseId: 'na', luhurIds: [], handapIds: [], gigirIds: [], label: 'na' },
      { baseId: 'ka', luhurIds: [], handapIds: [], gigirIds: ['pamaeh'], label: 'k' },
    ],
    distractorIds: ['ha', 'panyecek', 'pangwisad'],
    pedagogicalTip: 'Jangan memakai Panyecek (-ng) untuk bunyi /-k/; gunakan Ka + Pamaéh.',
  },
  {
    id: 't4-kartu',
    tier: 4,
    word: 'kartu',
    syllableDisplay: 'kar · tu',
    meaning: 'Kartu',
    exampleSundanese: 'Murid anyar dibéré kartu perpustakaan.',
    exampleIndonesian: 'Siswa baru diberi kartu perpustakaan.',
    slots: [
      { baseId: 'ka', luhurIds: ['panglayar'], handapIds: [], gigirIds: [], label: 'kar' },
      { baseId: 'ta', luhurIds: [], handapIds: ['panyuku'], gigirIds: [], label: 'tu' },
    ],
    distractorIds: ['ra', 'pamaeh', 'panghulu'],
    pedagogicalTip: 'Lebih ringkas memakai Panglayar (-r) di soket atas daripada Ra + Pamaéh.',
  },
  {
    id: 't4-walungan',
    tier: 4,
    word: 'walungan',
    syllableDisplay: 'wa · lu · nga · n',
    meaning: 'Sungai',
    exampleSundanese: 'Cai walungan Citarum ngocor ka laut.',
    exampleIndonesian: 'Air sungai Citarum mengalir ke laut.',
    slots: [
      { baseId: 'wa', luhurIds: [], handapIds: [], gigirIds: [], label: 'wa' },
      { baseId: 'la', luhurIds: [], handapIds: ['panyuku'], gigirIds: [], label: 'lu' },
      { baseId: 'nga', luhurIds: [], handapIds: [], gigirIds: [], label: 'nga' },
      { baseId: 'na', luhurIds: [], handapIds: [], gigirIds: ['pamaeh'], label: 'n' },
    ],
    distractorIds: ['panyecek', 'pa', 'panyuku'],
    pedagogicalTip: 'Pada "walungan", bunyi "nga" adalah suku kata penuh lalu ditutup Na + Pamaéh.',
  },
  {
    id: 't4-sawah',
    tier: 4,
    word: 'sawah',
    syllableDisplay: 'sa · wah',
    meaning: 'Sawah, lahan padi',
    exampleSundanese: 'Patani keur tandur di sawah isuk-isuk.',
    exampleIndonesian: 'Petani sedang menanam padi di sawah pagi hari.',
    slots: [
      { baseId: 'sa', luhurIds: [], handapIds: [], gigirIds: [], label: 'sa' },
      { baseId: 'wa', luhurIds: [], handapIds: [], gigirIds: ['pangwisad'], label: 'wah' },
    ],
    distractorIds: ['ha', 'pamaeh', 'panglayar'],
    pedagogicalTip: 'Bunyi akhir /-h/ lebih efisien memakai Pangwisad daripada Ha + Pamaéh.',
  },

  // TIER 5
  {
    id: 't5-prabu',
    tier: 5,
    word: 'prabu',
    syllableDisplay: 'pra · bu',
    meaning: 'Raja, pemimpin agung',
    exampleSundanese: 'Prabu Siliwangi kawentar ku kawijaksanaanana.',
    exampleIndonesian: 'Prabu Siliwangi terkenal akan kebijaksanaannya.',
    slots: [
      { baseId: 'pa', luhurIds: [], handapIds: ['panyakra'], gigirIds: [], label: 'pra' },
      { baseId: 'ba', luhurIds: [], handapIds: ['panyuku'], gigirIds: [], label: 'bu' },
    ],
    distractorIds: ['ra', 'pamaeh', 'panyiku', 'panghulu'],
    pedagogicalTip: 'Sisipan /-r-/ pada konsonan awal ditulis dengan Panyakra di soket bawah.',
  },
  {
    id: 't5-kembang',
    tier: 5,
    word: 'kembang',
    syllableDisplay: 'ke · m · bang',
    meaning: 'Bunga',
    exampleSundanese: 'Kembang malati seungitna sumebar ka buruan.',
    exampleIndonesian: 'Bunga melati harumnya menyebar ke halaman.',
    slots: [
      { baseId: 'ka', luhurIds: ['pamepet'], handapIds: [], gigirIds: [], label: 'ke' },
      { baseId: 'ma', luhurIds: [], handapIds: [], gigirIds: ['pamaeh'], label: 'm' },
      { baseId: 'ba', luhurIds: ['panyecek'], handapIds: [], gigirIds: [], label: 'bang' },
    ],
    distractorIds: ['paneuleung', 'nga', 'panglayar'],
    pedagogicalTip: 'Gunakan Pamepet untuk /e/, Ma + Pamaéh untuk /-m/, dan Panyecek untuk /-ng/.',
  },
  {
    id: 't5-sastra',
    tier: 5,
    word: 'sastra',
    syllableDisplay: 'sa · s · tra',
    meaning: 'Sastra, karya tulis',
    exampleSundanese: 'Sastra Sunda ngajarkeun ajén-inajén kahadéan.',
    exampleIndonesian: 'Sastra Sunda mengajarkan nilai-nilai kebaikan.',
    slots: [
      { baseId: 'sa', luhurIds: [], handapIds: [], gigirIds: [], label: 'sa' },
      { baseId: 'sa', luhurIds: [], handapIds: [], gigirIds: ['pamaeh'], label: 's' },
      { baseId: 'ta', luhurIds: [], handapIds: ['panyakra'], gigirIds: [], label: 'tra' },
    ],
    distractorIds: ['ra', 'panglayar', 'panyiku'],
    pedagogicalTip: 'Gugus konsonan /-str-/ dipecah menjadi Sa + Pamaéh lalu Ta + Panyakra.',
  },
  {
    id: 't5-sloka',
    tier: 5,
    word: 'sloka',
    syllableDisplay: 'slo · ka',
    meaning: 'Seloka, ungkapan bijak',
    exampleSundanese: 'Kolot baheula mindeng ngawurukan ku sloka.',
    exampleIndonesian: 'Orang tua dahulu sering menasihati dengan seloka.',
    slots: [
      { baseId: 'sa', luhurIds: [], handapIds: ['panyiku'], gigirIds: ['panolong'], label: 'slo' },
      { baseId: 'ka', luhurIds: [], handapIds: [], gigirIds: [], label: 'ka' },
    ],
    distractorIds: ['la', 'panyakra', 'pamingkal', 'pamaeh'],
    pedagogicalTip: 'Kombinasi multi-soket: Panyiku (-l-) di bawah dan Panolong (/o/) di samping.',
  },
];
