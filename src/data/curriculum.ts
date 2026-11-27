export type EraId = 'era1' | 'era2' | 'era3';

export type ScreenState = 'LOGIN' | EraId | 'CERTIFICATE';

export interface StudentProfile {
  nama: string;
  kelas: '9A' | '9B' | '9C' | '9D' | '9E' | '9F';
  absen: string;
}

export interface HotspotMaterial {
  id: string;
  title: string;
  subtitle: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  conceptTag: string;
  summary: string;
  keyPoints: string[];
  example: string;
}

export interface McqQuestion {
  id: string;
  question: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation: string;
  points: number;
}

export interface DragClassificationItem {
  id: string;
  statement: string;
  correctCategory: 'positif' | 'negatif';
  explanation: string;
  points: number;
}

export interface DecisionCaseStudy {
  id: string;
  title: string;
  scenario: string;
  choices: {
    id: string;
    label: string;
    feedback: string;
    points: number;
    isBest: boolean;
  }[];
}

export interface EraConfig {
  id: EraId;
  yearLabel: string;
  shortTitle: string;
  fullTitle: string;
  subtitle: string;
  /** Ganti imageSrc dengan jalur aset gambar lokal Anda jika diperlukan */
  imageSrc: string;
  imageAlt: string;
  imagePlaceholderNote: string;
  hotspots: HotspotMaterial[];
  challengeTitle: string;
  challengeInstruction: string;
}

export const ASSETS = {
  /** Ganti path berikut jika Anda memindahkan aset lokal */
  loginPortalBg: '/assets/aistudio/Gemini_Generated_Image_6t4mmg6t4mmg6t4m_22114aac.jpg',
  studentAvatar: '/assets/aistudio/Gemini_Generated_Image_6t4mmg6t4mmg6t4m__3__e7c5a086.jpg',
  era1Village1980: '/assets/aistudio/Gemini_Generated_Image_6t4mmg6t4mmg6t4m__1__0a73edea.jpg',
  era2City2026: '/assets/aistudio/Gemini_Generated_Image_6t4mmg6t4mmg6t4m__2__fbc58585.jpg',
  /** Placeholder aset lokal Era 2045: ganti src dengan gambar era 2045 milik Anda */
  era3Future2045: '/assets/era-2045-placeholder.svg',
} as const;

export const ERAS: EraConfig[] = [
  {
    id: 'era1',
    yearLabel: '1980-an',
    shortTitle: 'Era 1980-an',
    fullTitle: 'Era 1980-an: Bentuk & Faktor Internal Perubahan',
    subtitle: 'Menjelajahi kehidupan masyarakat tradisional dan perubahan sosial dari dalam masyarakat sendiri.',
    imageSrc: ASSETS.era1Village1980,
    imageAlt: 'Ilustrasi suasana desa tradisional Indonesia tahun 1980-an dengan rumah panggung, warung, dan warga bergotong royong',
    imagePlaceholderNote: 'Aset Latar Era 1980-an (public/assets/aistudio/...)',
    challengeTitle: 'Tantangan Era 1: Analisis Evolusi & Revolusi',
    challengeInstruction: 'Jawab 2 soal analisis bentuk perubahan sosial budaya berdasarkan fenomena era 1980-an hingga kini.',
    hotspots: [
      {
        id: 'era1-surat-pos',
        title: 'Surat Pos & Komunikasi Jarak Jauh',
        subtitle: 'Perubahan Cepat (Revolusi) vs Lambat (Evolusi)',
        x: 20,
        y: 42,
        conceptTag: 'Bentuk Perubahan Berdasarkan Waktu',
        summary:
          'Pada tahun 1980-an, surat pos dan wesel menjadi tulang punggung komunikasi antarwilayah yang memakan waktu berhari-hari hingga berminggu-minggu. Kehadiran teknologi internet dan ponsel pintar memicu revolusi komunikasi yang mengubah cara manusia berinteraksi secara cepat dan menyeluruh.',
        keyPoints: [
          'Evolusi: Perubahan sosial budaya yang berlangsung secara lambat dan bertahap dalam jangka waktu panjang.',
          'Revolusi: Perubahan mendasar dan cepat yang memengaruhi sendi-sendi kehidupan masyarakat.',
          'Penemuan baru (discovery dan invention) di bidang komunikasi menjadi faktor internal pemicu perubahan.',
        ],
        example:
          'Dulu berkirim kabar ke kerabat di luar kota membutuhkan surat bertempel prangko; kini pesan terkirim dalam hitungan detik melalui aplikasi pesan instan.',
      },
      {
        id: 'era1-kentongan',
        title: 'Kentongan & Sistem Informasi Warga',
        subtitle: 'Inovasi Alat & Dinamika Internal Masyarakat',
        x: 82,
        y: 52,
        conceptTag: 'Faktor Internal Perubahan Sosial',
        summary:
          'Kentongan di pos ronda dan warung desa berfungsi sebagai tanda bahaya, penanda waktu, dan pemanggil warga. Seiring bertambahnya jumlah penduduk dan berkembangnya inovasi teknologi informasi, fungsi kentongan bergeser ke pengeras suara, siaran radio, hingga grup pesan warga.',
        keyPoints: [
          'Bertambah atau berkurangnya penduduk mendorong penyesuaian sistem keamanan dan koordinasi sosial.',
          'Penemuan baru (inovasi) lahir dari kebutuhan masyarakat untuk memecahkan masalah sehari-hari secara lebih efektif.',
          'Perubahan alat komunikasi tidak selalu menghapus nilai kebersamaan jika masyarakat mampu beradaptasi.',
        ],
        example:
          'Irama kentongan memiliki kode tertentu (bahaya banjir, kebakaran, atau ronda malam) yang dipahami seragam oleh seluruh warga desa.',
      },
      {
        id: 'era1-gotong-royong',
        title: 'Gotong Royong Membangun Jalan Desa',
        subtitle: 'Perubahan Kecil, Besar, dan Solidaritas Sosial',
        x: 42,
        y: 58,
        conceptTag: 'Perubahan Pengaruh Besar vs Kecil',
        summary:
          'Gotong royong adalah bentuk solidaritas mekanik yang kuat di masyarakat 1980-an. Masuknya modernisasi dan sistem kerja upahan secara perlahan mengubah pola kerja bakti menjadi transaksi jasa profesional, termasuk munculnya perubahan besar dalam struktur mata pencaharian desa.',
        keyPoints: [
          'Perubahan pengaruh kecil hanya menyentuh sebagian kelompok (misalnya tren pakaian atau gaya rambut).',
          'Perubahan pengaruh besar mengubah struktur lembaga kemasyarakatan, sistem kerja, dan hubungan sosial.',
          'Pertentangan (konflik) atau perbedaan pendapat dalam masyarakat juga bisa memicu penataan aturan baru yang lebih adil.',
        ],
        example:
          'Perbaikan jalan desa yang dahulu dilakukan bersama-sama warga setiap hari Minggu kini sering dikerjakan oleh kontraktor proyek dengan alat berat.',
      },
    ],
  },
  {
    id: 'era2',
    yearLabel: '2026',
    shortTitle: 'Era 2026',
    fullTitle: 'Era 2026: Globalisasi & Faktor Eksternal',
    subtitle: 'Mengamati keterhubungan global, ekonomi digital, dan pengaruh budaya luar di kota modern.',
    imageSrc: ASSETS.era2City2026,
    imageAlt: 'Ilustrasi kota modern Indonesia tahun 2026 dengan kereta LRT, pengemudi ojek daring, papan reklame digital, dan UMKM',
    imagePlaceholderNote: 'Aset Latar Era 2026 (public/assets/aistudio/...)',
    challengeTitle: 'Tantangan Era 2: Klasifikasi Dampak Modernisasi',
    challengeInstruction: 'Seret atau klik setiap kartu fenomena untuk mengelompokkannya ke Dampak Positif atau Dampak Negatif.',
    hotspots: [
      {
        id: 'era2-qris',
        title: 'Transaksi Digital & QRIS UMKM',
        subtitle: 'Globalisasi Ekonomi & Efisiensi Layanan',
        x: 16,
        y: 65,
        conceptTag: 'Globalisasi Bidang Ekonomi',
        summary:
          'Pedagang kaki lima dan warung modern di tahun 2026 memanfaatkan kode QRIS dan dompet digital. Fenomena ini menunjukkan bagaimana pengaruh teknologi keuangan global (faktor eksternal) mempercepat perputaran ekonomi lokal hingga ke pelaku UMKM.',
        keyPoints: [
          'Globalisasi ekonomi mempermudah transaksi lintas batas dan pembayaran nontunai (cashless society).',
          'UMKM lokal mendapat akses pasar lebih luas melalui lokapasar (e-commerce) dan sistem pembayaran terstandar.',
          'Tantangan muncul berupa risiko penipuan siber dan kesenjangan literasi keuangan bagi kelompok rentan.',
        ],
        example:
          'Pembeli di kedai jajanan pinggir jalan cukup memindai QRIS dari ponsel tanpa perlu menunggu uang kembalian tunai.',
      },
      {
        id: 'era2-ojol',
        title: 'Transportasi Daring & Mobilitas Kota',
        subtitle: 'Faktor Eksternal Teknologi & Perubahan Profesi',
        x: 49,
        y: 78,
        conceptTag: 'Globalisasi Bidang IPTEK & Transportasi',
        summary:
          'Layanan ojek daring, taksi aplikasi, dan sistem kereta perkotaan terpadu mengubah wajah mobilitas tahun 2026. Adopsi teknologi GPS dan platform digital dari luar negeri menciptakan jenis pekerjaan baru sekaligus menggeser transportasi konvensional.',
        keyPoints: [
          'Pengaruh kebudayaan masyarakat lain dan difusi teknologi menjadi faktor eksternal utama perubahan sosial.',
          'Mobilitas warga menjadi lebih cepat, terukur, dan terintegrasi dengan layanan pesan-antar barang.',
          'Ketergantungan tinggi pada gawai menuntut keseimbangan interaksi sosial langsung di dunia nyata.',
        ],
        example:
          'Pengemudi ojek daring mengantarkan penumpang dan pesanan makanan UMKM hanya lewat aplikasi peta waktu nyata.',
      },
      {
        id: 'era2-budaya-pop',
        title: 'Budaya Populer Global di Ruang Publik',
        subtitle: 'Akulturasi, Westernisasi, & Identitas Lokal',
        x: 79,
        y: 36,
        conceptTag: 'Globalisasi Bidang Budaya',
        summary:
          'Papan reklame digital dan media sosial menyebarkan musik, fesyen, bahasa gaul, serta gaya hidup global ke tengah remaja Indonesia. Masyarakat perlu membedakan antara akulturasi yang memperkaya budaya dengan westernisasi yang meniru tanpa menyaring.',
        keyPoints: [
          'Akulturasi: Perpaduan dua budaya tanpa menghilangkan jati diri budaya asli (contoh: batik modern).',
          'Westernisasi: Meniru gaya hidup Barat secara berlebihan hingga mengabaikan norma lokal.',
          'Komunikasi global membuka wawasan lintas negara, namun berisiko memudarkan kecintaan pada seni tradisi.',
        ],
        example:
          'Remaja mengikuti tren musik dan kuliner internasional melalui video pendek, sekaligus memadukan motif batik pada busana kasual.',
      },
    ],
  },
  {
    id: 'era3',
    yearLabel: '2045',
    shortTitle: 'Era 2045',
    fullTitle: 'Era 2045: Faktor Pendorong, Penghambat, & Sikap Kritis',
    subtitle: 'Merancang masa depan Indonesia Emas dengan keterbukaan inovasi dan ketahanan budaya.',
    imageSrc: ASSETS.era3Future2045,
    imageAlt: 'Ilustrasi kota masa depan Indonesia Emas 2045 dengan menara inovasi hijau dan kubah harmoni budaya Nusantara',
    imagePlaceholderNote: 'PLACEHOLDER ASET ERA 2045: Ganti src="/assets/era-2045-placeholder.svg" dengan aset lokal Anda',
    challengeTitle: 'Tantangan Akhir Era 3: Simulasi Keputusan Remaja Digital',
    challengeInstruction: 'Analisis 2 studi kasus nyata remaja di era digital dan pilih sikap paling kritis serta bertanggung jawab.',
    hotspots: [
      {
        id: 'era3-inovasi',
        title: 'Inovasi Teknologi & Sikap Terbuka',
        subtitle: 'Faktor Pendorong Perubahan Sosial Budaya',
        x: 25,
        y: 44,
        conceptTag: 'Faktor Pendorong Perubahan',
        summary:
          'Menuju 2045, kemajuan sains, kecerdasan buatan (AI), dan energi bersih terwujud karena masyarakat memiliki sistem pendidikan maju, orientasi ke masa depan, serta sikap menghargai hasil karya orang lain.',
        keyPoints: [
          'Kontak dengan kebudayaan lain dan sistem pendidikan formal yang maju mempercepat lahirnya gagasan baru.',
          'Sikap terbuka terhadap hal-hal baru dan keinginan untuk maju membuat generasi muda adaptif.',
          'Toleransi terhadap perbedaan mendorong kolaborasi lintas daerah dan disiplin ilmu.',
        ],
        example:
          'Pelajar memanfaatkan platform riset AI dan kolaborasi daring untuk menciptakan solusi pengolahan sampah ramah lingkungan di lingkungannya.',
      },
      {
        id: 'era3-etnosentrisme',
        title: 'Etnosentrisme & Vested Interest',
        subtitle: 'Faktor Penghambat Perubahan Sosial Budaya',
        x: 73,
        y: 54,
        conceptTag: 'Faktor Penghambat Perubahan',
        summary:
          'Kemajuan zaman dapat terhambat apabila muncul sikap etnosentrisme (menganggap budaya sendiri paling unggul), prasangka terhadap hal asing, serta vested interest (kepentingan kelompok yang sudah mapan dan menolak pembaruan).',
        keyPoints: [
          'Vested Interest: Kepentingan pihak tertentu yang takut kehilangan kedudukan atau keuntungan bila sistem berubah.',
          'Sikap masyarakat yang terlalu tradisional dan tertutup menghambat masuknya ilmu pengetahuan bermanfaat.',
          'Kurangnya hubungan dengan masyarakat lain membuat wawasan sosial menjadi sempit.',
        ],
        example:
          'Penolakan terhadap digitalisasi layanan publik yang transparan karena sebagian pihak merasa zona nyamannya terganggu.',
      },
    ],
  },
];

export const ERA1_QUESTIONS: McqQuestion[] = [
  {
    id: 'q1-evolusi',
    question:
      'Perubahan sistem pertanian tradisional menjadi pertanian modern yang berlangsung bertahap selama puluhan tahun tanpa menggoncang tatanan masyarakat termasuk bentuk perubahan...',
    options: [
      { id: 'a', text: 'Revolusi sosial karena terjadi sangat mendadak' },
      { id: 'b', text: 'Evolusi karena berlangsung lambat melalui penyesuaian bertahap' },
      { id: 'c', text: 'Perubahan tidak direncanakan yang merugikan seluruh warga' },
      { id: 'd', text: 'Regresi budaya yang mengembalikan masyarakat ke masa lampau' },
    ],
    correctOptionId: 'b',
    explanation:
      'Tepat! Evolusi adalah perubahan sosial budaya yang memerlukan waktu lama dan terjadi melalui rentetan perubahan kecil yang saling mengikuti secara bertahap.',
    points: 15,
  },
  {
    id: 'q2-revolusi',
    question:
      'Peralihan komunikasi masyarakat dari surat pos fisik menuju pesan instan dan rapat daring secara cepat dan mengubah pola kerja seluruh lapisan masyarakat merupakan contoh...',
    options: [
      { id: 'a', text: 'Revolusi teknologi komunikasi dengan pengaruh besar' },
      { id: 'b', text: 'Perubahan kecil karena hanya memengaruhi gaya busana' },
      { id: 'c', text: 'Faktor penghambat berupa sikap etnosentrisme' },
      { id: 'd', text: 'Evolusi biologis yang terjadi pada lingkungan alam' },
    ],
    correctOptionId: 'a',
    explanation:
      'Benar! Lonjakan teknologi informasi memicu revolusi komunikasi yang berlangsung cepat dan berdampak besar pada lembaga pendidikan, ekonomi, dan interaksi sosial.',
    points: 15,
  },
];

export const ERA2_CLASSIFICATION_ITEMS: DragClassificationItem[] = [
  {
    id: 'item-1',
    statement: 'Memudahkan pelaku UMKM dan warga bertransaksi cepat melalui QRIS serta lokapasar digital.',
    correctCategory: 'positif',
    explanation: 'Efisiensi ekonomi dan perluasan akses pasar bagi UMKM adalah dampak positif modernisasi.',
    points: 10,
  },
  {
    id: 'item-2',
    statement: 'Gaya hidup konsumtif dan memudarnya minat remaja terhadap kesenian daerah asli.',
    correctCategory: 'negatif',
    explanation: 'Konsumerisme dan lunturnya kecintaan pada budaya lokal termasuk dampak negatif globalisasi tanpa penyaringan.',
    points: 10,
  },
  {
    id: 'item-3',
    statement: 'Terbukanya lapangan kerja baru dan efisiensi mobilitas masyarakat lewat transportasi daring.',
    correctCategory: 'positif',
    explanation: 'Kemajuan IPTEK yang menciptakan efisiensi mobilitas dan peluang kerja produktif adalah dampak positif.',
    points: 10,
  },
  {
    id: 'item-4',
    statement: 'Meningkatnya kesenjangan digital dan berkurangnya interaksi tatap muka akibat kecanduan gawai.',
    correctCategory: 'negatif',
    explanation: 'Kesenjangan akses teknologi dan melemahnya keakraban sosial langsung merupakan dampak negatif yang perlu diatasi.',
    points: 10,
  },
];

export const ERA3_CASE_STUDIES: DecisionCaseStudy[] = [
  {
    id: 'case-1-fomo',
    title: 'Studi Kasus 1: Dilema Tren Global & FOMO di Media Sosial',
    scenario:
      'Di tahun 2045, sebuah tren gaya hidup impor yang serba mahal viral di media sosial. Teman-teman sekelasmu banyak yang berutang demi membeli produk tersebut agar tidak ketinggalan tren (FOMO), sementara kelompok pentas seni daerah di sekolah kekurangan anggota.',
    choices: [
      {
        id: 'a',
        label: 'Ikut membeli produk mahal secara mencicil agar tetap dianggap gaul oleh teman sebaya.',
        feedback:
          'Kurang bijak. Mengikuti tren tanpa mempertimbangkan kebutuhan dan kemampuan ekonomi mencerminkan perilaku konsumtif.',
        points: 5,
        isBest: false,
      },
      {
        id: 'b',
        label: 'Menolak keras semua budaya asing dan melarang teman mengakses media sosial global.',
        feedback:
          'Kurang tepat. Menutup diri secara mutlak mencerminkan sikap antikemajuan yang dapat menghambat wawasan global.',
        points: 8,
        isBest: false,
      },
      {
        id: 'c',
        label: 'Menyaring tren sesuai kebutuhan, tetap terbuka pada hal positif, dan mempromosikan pentas seni lokal lewat konten kreatif.',
        feedback:
          'Keputusan sangat kritis! Kamu menerapkan sikap selektif terhadap globalisasi sambil menjaga kelestarian budaya lokal dengan inovasi digital.',
        points: 15,
        isBest: true,
      },
    ],
  },
  {
    id: 'case-2-ai-hoaks',
    title: 'Studi Kasus 2: Informasi AI & Prasangka Sosial di Grup Warga',
    scenario:
      'Sebuah video rekayasa AI (deepfake) beredar di grup komunitas remaja, memicu prasangka negatif terhadap kelompok budaya daerah lain dan menolak inovasi sistem belajar digital baru di sekolah tanpa bukti jelas.',
    choices: [
      {
        id: 'a',
        label: 'Memverifikasi sumber berita dengan literasi digital, meluruskan hoaks secara santun, dan mendukung uji coba inovasi sekolah.',
        feedback:
          'Luar biasa! Kamu mematahkan hambatan etnosentrisme dan prasangka dengan verifikasi fakta serta sikap terbuka pada inovasi.',
        points: 15,
        isBest: true,
      },
      {
        id: 'b',
        label: 'Langsung meneruskan video tersebut ke grup lain agar semua orang ikut waspada tanpa mengecek kebenarannya.',
        feedback:
          'Berbahaya! Menyebarkan informasi tanpa verifikasi mempercepat hoaks dan memperkuat prasangka antar-kelompok.',
        points: 5,
        isBest: false,
      },
      {
        id: 'c',
        label: 'Mendiamkan saja karena merasa perubahan sistem sekolah tidak berpengaruh pada dirimu.',
        feedback:
          'Sikap apatis kurang membantu. Sebagai warga digital kritis, kita berperan aktif menjaga ruang sosial tetap sehat dan inklusif.',
        points: 8,
        isBest: false,
      },
    ],
  },
];

export const TOTAL_MATERIALS_COUNT = ERAS.reduce((acc, era) => acc + era.hotspots.length, 0); // 3 + 3 + 2 = 8
export const MAX_TOTAL_SCORE = 100; // Era 1: 30, Era 2: 40, Era 3: 30 -> total 100!
