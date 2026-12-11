import type { TransferMethod } from '../types/banking';

export const DEPOSIT_TERMS = [
  { months: 1, interestRateAnnual: 3.5 },
  { months: 3, interestRateAnnual: 4 },
  { months: 6, interestRateAnnual: 4.5 },
  { months: 12, interestRateAnnual: 5 },
] as const;

export type DepositTermMonths = (typeof DEPOSIT_TERMS)[number]['months'];

export const TRANSFER_ADMIN_FEE_THRESHOLD = 500000;

export interface TransferMethodInfo {
  id: TransferMethod;
  label: string;
  fullName: string;
  speed: string;
  operatingHours: string;
  minAmount: number;
  maxAmount: number;
  recommendedNote: string;
  feeAboveThreshold: number;
  description: string;
  requirements: string[];
  terms: string[];
}

export const TRANSFER_METHODS: TransferMethodInfo[] = [
  {
    id: 'BI FAST',
    label: 'BI FAST',
    fullName: 'Bank Indonesia Fast Payment',
    speed: 'Real-time (hitungan detik)',
    operatingHours: '24 Jam / 7 Hari',
    minAmount: 10000,
    maxAmount: 250000000,
    recommendedNote: 'Ideal untuk transfer harian hingga Rp 250 Juta',
    feeAboveThreshold: 2500,
    description:
      'Infrastruktur sistem pembayaran ritel nasional dari Bank Indonesia untuk transfer antarbank seketika sepanjang waktu.',
    requirements: [
      'Memiliki rekening Solvia aktif dengan status e-KYC terverifikasi.',
      'Bank tujuan merupakan peserta layanan BI-FAST.',
      'Minimal transfer Rp 10.000 dan maksimal Rp 250.000.000 per transaksi.',
      'Saldo mencukupi untuk nominal transfer ditambah biaya admin (jika di atas Rp 500.000).',
    ],
    terms: [
      'Gratis biaya admin (Rp 0) untuk transfer sesama Bank Solvia dan transfer antarbank hingga Rp 500.000.',
      'Transfer antarbank di atas Rp 500.000 dikenakan biaya admin Rp 2.500 per transaksi.',
      'Beroperasi 24/7 termasuk hari libur nasional dengan konfirmasi PIN transaksi 6 digit.',
    ],
  },
  {
    id: 'SKN',
    label: 'SKN',
    fullName: 'Sistem Kliring Nasional Bank Indonesia (SKNBI)',
    speed: 'Berkala (1–2 jam kerja)',
    operatingHours: 'Senin–Jumat, 08.00–15.30 WIB',
    minAmount: 10000,
    maxAmount: 1000000000,
    recommendedNote: 'Cocok untuk pembayaran bisnis & tagihan hingga Rp 1 Miliar',
    feeAboveThreshold: 2900,
    description:
      'Layanan transfer kliring antarbank yang diproses secara berkala oleh Bank Indonesia untuk nominal menengah hingga besar.',
    requirements: [
      'Rekening pengirim aktif dan tidak dalam status dibekukan.',
      'Data nomor rekening, nama pemilik rekening, dan bank tujuan harus sesuai.',
      'Nominal transfer mulai Rp 10.000 hingga batas maksimal Rp 1.000.000.000 per transaksi.',
    ],
    terms: [
      'Gratis biaya admin (Rp 0) untuk sesama Bank Solvia dan transfer antarbank s.d. Rp 500.000.',
      'Transfer antarbank di atas Rp 500.000 dikenakan biaya admin Rp 2.900 per transaksi.',
      'Transaksi yang dikirim di luar jam operasional kliring BI akan diproses pada siklus kliring hari kerja berikutnya.',
    ],
  },
  {
    id: 'RTGS',
    label: 'RTGS',
    fullName: 'Real Time Gross Settlement',
    speed: 'Seketika & final (jam layanan BI)',
    operatingHours: 'Senin–Jumat, 06.30–16.30 WIB',
    minAmount: 10000,
    maxAmount: 5000000000,
    recommendedNote: 'Direkomendasikan untuk transaksi bernilai besar (> Rp 100 Juta)',
    feeAboveThreshold: 25000,
    description:
      'Sistem transfer elektronik nilai besar yang diselesaikan per transaksi secara langsung dan bersifat final melalui Bank Indonesia.',
    requirements: [
      'Rekening Solvia berstatus aktif & terverifikasi.',
      'Pastikan limit transaksi harian mencukupi sebelum mengirim nominal besar.',
      'Diperuntukkan untuk transaksi antarbank bernilai besar (umumnya > Rp 100 Juta, simulasi mendukung mulai Rp 10.000 hingga Rp 5 Miliar).',
    ],
    terms: [
      'Gratis biaya admin (Rp 0) untuk sesama Bank Solvia dan transfer antarbank s.d. Rp 500.000.',
      'Transfer antarbank di atas Rp 500.000 dikenakan biaya admin Rp 25.000 per transaksi.',
      'Dana masuk seketika saat jam operasional sistem BI-RTGS dan tidak dapat dibatalkan setelah terkonfirmasi.',
    ],
  },
];

export function getTransferMethodInfo(method: TransferMethod): TransferMethodInfo {
  return TRANSFER_METHODS.find((item) => item.id === method) ?? TRANSFER_METHODS[0];
}

export function calculateTransferAdminFee(
  method: TransferMethod,
  amount: number,
  isInternal: boolean
): number {
  if (isInternal || amount <= TRANSFER_ADMIN_FEE_THRESHOLD) {
    return 0;
  }
  return getTransferMethodInfo(method).feeAboveThreshold;
}

export type SolviaProductId = 'tabungan' | 'giro' | 'deposito' | 'pinjaman' | 'kartu' | 'transfer';

export interface SolviaProductInfo {
  id: SolviaProductId;
  title: string;
  badge: string;
  initialDepositLabel: string;
  minInitialDeposit: number;
  purposeSummary: string;
  purposeDetail: string;
  capitalCustomerOrigin: string;
  capitalBankOrigin: string;
  sopDocuments: string[];
  collateralRequirement?: string;
  requirements: string[];
  terms: string[];
}

export const SAVINGS_MIN_INITIAL_DEPOSIT = 100000;
export const GIRO_MIN_INITIAL_DEPOSIT = 5000000;
export const DEPOSIT_MIN_INITIAL_DEPOSIT = 1000000;

export const LOAN_COLLATERAL_TYPES = [
  'BPKB Kendaraan (Mobil / Motor)',
  'Sertifikat Tanah / Bangunan (SHM / SHGB)',
  'Bilyet Deposito / Logam Mulia (Emas)',
  'SK Pegawai Tetap & Surat Penjaminan',
] as const;

export const PRODUCT_CATALOG_INFO: Record<SolviaProductId, SolviaProductInfo> = {
  tabungan: {
    id: 'tabungan',
    title: 'Tabungan Solvia Prima (Target)',
    badge: 'Bunga s.d. 5,25% p.a.',
    initialDepositLabel: 'Minimal Rp 100.000',
    minInitialDeposit: SAVINGS_MIN_INITIAL_DEPOSIT,
    purposeSummary:
      'Menyisihkan dan menumbuhkan dana secara terencana per tujuan (dana darurat, pendidikan, liburan, maupun aset jangka panjang).',
    purposeDetail:
      'Tabungan Solvia Prima dirancang agar nasabah dapat memisahkan pos keuangan pribadi dari saldo transaksi harian, sehingga target finansial lebih disiplin tercapai sambil tetap menikmati imbal hasil bunga kompetitif setiap bulan.',
    capitalCustomerOrigin:
      'Modal awal dan setoran rutin nasabah berasal dari pemindahbukuan saldo Rekening Utama Solvia (misalnya dari gaji, honorarium, hasil usaha, atau dana sisihan bulanan nasabah).',
    capitalBankOrigin:
      'Imbal hasil bunga (4,50%–5,25% p.a.) yang diberikan Bank Solvia berasal dari pendapatan penyaluran kredit produktif/konsumtif, penempatan pada instrumen surat berharga negara/Bank Indonesia, serta pendapatan jasa layanan transaksi (fee-based income).',
    sopDocuments: [
      'Foto / Scan e-KTP Asli (NIK 16 digit)',
      'Slip Gaji / Surat Keterangan Penghasilan',
      'NPWP (opsional / wajib jika saldo > Rp 7,5 Jt)',
      'Kartu Keluarga (KK) untuk tabungan keluarga',
    ],
    requirements: [
      'Warga Negara Indonesia berusia minimal 17 tahun dengan e-KTP asli yang masih berlaku (NIK 16 digit) serta verifikasi e-KYC aktif.',
      'Melampirkan foto/scan e-KTP dan Slip Gaji atau bukti penghasilan/surat keterangan usaha sesuai SOP KYC & APU-PPT bank.',
      'Melampirkan NPWP (wajib bila penghasilan di atas PTKP atau untuk pelaporan pajak bunga simpanan).',
      'Menentukan nama tujuan tabungan, kategori, target nominal minimal Rp 500.000, dan setoran awal minimal Rp 100.000 dari Rekening Utama.',
    ],
    terms: [
      'Bebas biaya administrasi bulanan (Rp 0/bulan) dan bebas biaya pembukaan kantong.',
      'Suku bunga tabungan target sebesar 4,50% hingga 5,25% p.a. dihitung dari saldo harian; pajak bunga (PPh 20%) berlaku sesuai ketentuan perpajakan RI.',
      'Setoran tambahan dapat dilakukan kapan saja tanpa jadwal mengikat dan tanpa penalti.',
      'Simpanan nasabah dikelola sesuai prinsip kehati-hatian perbankan dan ketentuan penjaminan simpanan (LPS).',
    ],
  },
  giro: {
    id: 'giro',
    title: 'Solvia Giro Bisnis',
    badge: 'Jasa Giro 2,25% p.a.',
    initialDepositLabel: 'Minimal Rp 5.000.000',
    minInitialDeposit: GIRO_MIN_INITIAL_DEPOSIT,
    purposeSummary:
      'Mengelola arus kas operasional usaha, menerima pembayaran pelanggan bisnis, serta membayar vendor/pemasok dengan bilyet giro digital.',
    purposeDetail:
      'Solvia Giro Bisnis membantu pelaku UMKM hingga korporasi memisahkan keuangan operasional usaha dari rekening pribadi, memantau perputaran kas bulanan (monthly turnover), dan mempermudah transaksi bernilai besar antarperusahaan.',
    capitalCustomerOrigin:
      'Modal awal rekening giro berasal dari modal kerja perusahaan, setoran pemilik usaha/pemegang saham, atau pemindahbukuan omzet/pendapatan usaha yang masuk melalui Rekening Utama.',
    capitalBankOrigin:
      'Jasa giro 2,25% p.a. dan fasilitas operasional bilyet giro digital dibiayai Bank Solvia dari pengelolaan likuiditas dana giro, pembiayaan modal kerja korporasi, serta biaya layanan transaksi komersial.',
    sopDocuments: [
      'Foto / Scan e-KTP Direktur & Pengurus Berwenang',
      'NPWP Pribadi Pengurus & NPWP Badan Usaha',
      'Akta Pendirian/Perubahan, SK Kemenkumham & NIB/SIUP',
      'Slip Gaji Pengurus / Laporan Keuangan & Rekening Koran 3 Bln',
    ],
    requirements: [
      'Melampirkan e-KTP asli Direktur/Pemilik Usaha & pengurus berwenang serta memiliki Rekening Utama Solvia terverifikasi.',
      'Melampirkan NPWP Pribadi pengurus, NPWP Badan Usaha, Akta Pendirian/Perubahan beserta SK Kemenkumham, dan NIB/SIUP/SKDU.',
      'Melampirkan Slip Gaji pengurus atau Laporan Keuangan & Rekening Koran 3 bulan terakhir untuk verifikasi omzet usaha.',
      'Tidak tercatat dalam Daftar Hitam Nasional (DHN) Bank Indonesia dan menyediakan setoran awal minimal Rp 5.000.000.',
    ],
    terms: [
      'Mendapatkan 25 lembar fasilitas Bilyet Giro / Cek digital gratis setelah verifikasi dokumen legalitas & pengecekan DHN BI selesai.',
      'Jasa giro sebesar 2,25% p.a. dihitung berdasarkan saldo rata-rata harian dan dikenakan PPh final sesuai ketentuan pajak.',
      'Pemindahbukuan antara Rekening Giro dan Rekening Utama Solvia bebas biaya admin (Rp 0).',
      'Penarikan cek/bilyet giro wajib didukung kecukupan saldo; penerbitan bilyet giro kosong berulang berisiko pembekuan rekening & pencatatan DHN BI.',
    ],
  },
  deposito: {
    id: 'deposito',
    title: 'Deposito Berjangka Solvia',
    badge: 'Bunga 3,5% – 5,0% p.a.',
    initialDepositLabel: 'Minimal Rp 1.000.000',
    minInitialDeposit: DEPOSIT_MIN_INITIAL_DEPOSIT,
    purposeSummary:
      'Mengamankan dana menganggur (idle fund) dalam jangka waktu tertentu (1, 3, 6, atau 12 bulan) untuk meraih imbal hasil bunga tetap lebih tinggi.',
    purposeDetail:
      'Deposito Solvia ditujukan bagi nasabah yang ingin memaksimalkan dana yang belum akan dipakai dalam waktu dekat dengan kepastian tingkat suku bunga tetap sejak awal penempatan hingga tanggal jatuh tempo.',
    capitalCustomerOrigin:
      'Modal penempatan deposito berasal dari dana menganggur nasabah di Rekening Utama—seperti akumulasi tabungan, bonus tahunan, hasil penjualan aset, atau cadangan laba usaha.',
    capitalBankOrigin:
      'Bunga deposito tetap (3,5%–5,0% p.a.) dibayarkan dari hasil pengelolaan dana jangka menengah/panjang Bank Solvia melalui penyaluran kredit berjangka dan investasi pada obligasi pemerintah maupun instrumen pasar uang.',
    sopDocuments: [
      'Foto / Scan e-KTP Asli (Paspor/KITAS untuk WNA)',
      'NPWP (untuk pelaporan PPh Final bunga 20%)',
      'Slip Gaji / Bukti Sumber Dana (SOP APU-PPT)',
      'Pemilihan Tenor & Instruksi Jatuh Tempo (ARO / Non-ARO)',
    ],
    requirements: [
      'Nasabah aktif Solvia dengan e-KTP asli yang masih berlaku dan status identitas e-KYC Terverifikasi.',
      'Melampirkan NPWP serta Slip Gaji atau bukti/pernyataan sumber dana penempatan sesuai ketentuan SOP KYC & APU-PPT bank.',
      'Menempatkan pokok setoran awal minimal Rp 1.000.000 dari Rekening Utama dan memilih tenor (1, 3, 6, atau 12 bulan) serta instruksi jatuh tempo.',
      'Mengisi formulir pendaftaran Deposito Solvia yang terbuka saat pengajuan.',
    ],
    terms: [
      'Suku bunga tetap sesuai tenor: 1 bln (3,5% p.a.), 3 bln (4,0% p.a.), 6 bln (4,5% p.a.), dan 12 bln (5,0% p.a.).',
      'Bunga deposito untuk penempatan di atas Rp 7.500.000 dikenakan PPh Final sebesar 20% sesuai peraturan perpajakan Indonesia.',
      'Pencairan sebelum tanggal jatuh tempo (early break) dapat menghilangkan bunga berjalan dan dikenakan ketentuan penalti bank.',
      'Bilyet Deposito elektronik aktif setelah verifikasi sumber dana dan penempatan pokok dinyatakan efektif.',
    ],
  },
  pinjaman: {
    id: 'pinjaman',
    title: 'Kredit & Pembiayaan Berjaminan Solvia',
    badge: 'Bunga Tetap 9,6% p.a.',
    initialDepositLabel: 'Wajib Agunan (LTV maks. 80%)',
    minInitialDeposit: 0,
    purposeSummary:
      'Memenuhi kebutuhan pembiayaan produktif (modal usaha/ekspansi) maupun konsumtif terencana (pendidikan, renovasi, multiguna) dengan jaminan aset dan cicilan tetap.',
    purposeDetail:
      'Kredit Solvia memberikan akses pembiayaan Rp 5 Juta hingga Rp 150 Juta langsung ke Rekening Utama setelah kelengkapan dokumen identitas, bukti penghasilan, serta verifikasi foto barang jaminan/penjamin dinyatakan layak sesuai SOP analisis kredit (5C).',
    capitalCustomerOrigin:
      'Nasabah tidak menyetor uang tunai di awal, namun wajib menyerahkan jaminan/agunan bernilai ekonomis (minimal 120% dari plafon kredit) beserta dokumen kepemilikan. Pelunasan angsuran bersumber dari gaji atau arus kas usaha nasabah.',
    capitalBankOrigin:
      'Modal kredit yang dicairkan oleh Bank Solvia berasal dari penghimpunan Dana Pihak Ketiga (DPK—simpanan Tabungan, Giro, dan Deposito nasabah), Modal Inti Bank Solvia, serta pendanaan pasar keuangan yang dijaga sesuai rasio kecukupan modal (CAR).',
    sopDocuments: [
      'Foto e-KTP Pemohon & Penjamin (bila agunan milik keluarga)',
      'Slip Gaji 3 Bln Terakhir / Laporan Keuangan Usaha',
      'Foto Fisik Barang Jaminan (Kendaraan / Properti / Emas)',
      'Foto Dokumen Kepemilikan Agunan (BPKB / SHM / Bilyet / SK)',
    ],
    collateralRequirement:
      'Pencairan kredit wajib disertai agunan atau barang penjamin (BPKB kendaraan, SHM/SHGB properti, Bilyet Deposito/Emas, atau SK Pegawai Tetap) beserta lampiran foto fisik barang & foto dokumen kepemilikan dengan nilai taksasi minimal 120% dari plafon pengajuan.',
    requirements: [
      'Warga Negara Indonesia berusia 21–55 tahun dengan foto e-KTP, NPWP (plafon > Rp 50 Jt), dan lolos pengecekan riwayat kredit (SLIK OJK).',
      'Melampirkan Slip Gaji 3 bulan terakhir (karyawan) atau rekening koran/laporan usaha 3 bulan terakhir (pengusaha) dengan rasio cicilan sehat (maks. 40% penghasilan).',
      'Menyerahkan jaminan/barang penjamin (BPKB Kendaraan, SHM/SHGB Properti, Bilyet Deposito/Emas, atau SK Pegawai Tetap) dengan nilai taksasi minimal 120% dari plafon.',
      'Wajib mengunggah lampiran foto fisik barang jaminan serta foto dokumen kepemilikan jaminan dan identitas penjamin sebelum kredit dapat dicairkan.',
    ],
    terms: [
      'Suku bunga tetap 9,6% p.a. (setara 0,8% per bulan) selama masa tenor 3 hingga 36 bulan.',
      'Dana kredit baru dapat cair ke Rekening Utama setelah verifikasi dokumen SOP (e-KTP, Slip Gaji) serta lampiran foto & nilai taksasi barang jaminan disetujui.',
      'Barang jaminan dilakukan pengikatan agunan sesuai ketentuan hukum perbankan hingga seluruh kewajiban kredit dinyatakan lunas.',
      'Pembayaran cicilan dilakukan setiap bulan dari saldo Rekening Utama (+25 Solvia Poin); keterlambatan dikenakan denda sesuai perjanjian kredit.',
    ],
  },
  kartu: {
    id: 'kartu',
    title: 'Kartu Debit & Pembayaran QRIS',
    badge: 'Bebas Atur Limit',
    initialDepositLabel: 'Setoran Awal Rekening Min. Rp 1.000.000',
    minInitialDeposit: 1000000,
    purposeSummary:
      'Alat transaksi non-tunai harian di merchant fisik maupun online melalui Kartu Debit virtual/fisik serta pemindaian QRIS instan.',
    purposeDetail:
      'Kartu Debit Solvia dan fitur QRIS memudahkan nasabah melakukan belanja harian, kontrol limit transaksi harian, hingga pembekuan kartu sementara secara mandiri langsung dari aplikasi.',
    capitalCustomerOrigin:
      'Sumber dana setiap transaksi Kartu Debit dan QRIS berasal langsung dari saldo tersedia di Rekening Utama nasabah (yang diisi lewat setoran awal pembukaan rekening atau transfer masuk).',
    capitalBankOrigin:
      'Infrastruktur kartu dan pemrosesan jaringan QRIS dibiayai oleh Bank Solvia dari modal teknologi perbankan serta pendapatan merchant discount rate (MDR) dan ekosistem transaksi ritel.',
    sopDocuments: [
      'e-KTP Asli (Verifikasi e-KYC Rekening Utama)',
      'Setoran Awal Pembukaan Rekening Min. Rp 1.000.000',
      'Aktivasi PIN Transaksi 6 Digit',
    ],
    requirements: [
      'Rekening Utama Solvia berstatus aktif dan e-KYC Terverifikasi menggunakan e-KTP (NIK 16 digit).',
      'Pembukaan rekening baru memilih setoran awal simulasi (mulai Rp 1.000.000).',
      'Transaksi QRIS minimal Rp 1.000 dan memerlukan otorisasi PIN transaksi 6 digit.',
    ],
    terms: [
      'Bebas biaya administrasi kartu bulanan dan bebas biaya pembayaran QRIS (Rp 0).',
      'Nasabah dapat mengubah tema kartu, mengatur batas transaksi harian, dan membekukan/mengaktifkan kartu kapan saja.',
      'Setiap transaksi QRIS memberikan reward Solvia Poin yang dapat ditukar menjadi kupon diskon partner.',
    ],
  },
  transfer: {
    id: 'transfer',
    title: 'Transfer BI-FAST, SKN & RTGS',
    badge: 'Gratis s.d. Rp 500rb',
    initialDepositLabel: 'Minimal Transfer Rp 10.000',
    minInitialDeposit: 10000,
    purposeSummary:
      'Mengirim dana lintas rekening Solvia maupun antarbank di seluruh Indonesia dengan pilihan jalur pengiriman sesuai kecepatan dan nominal.',
    purposeDetail:
      'Solvia menyediakan 3 jalur transfer resmi Bank Indonesia—BI-FAST untuk transaksi cepat 24/7, SKN untuk kliring nominal menengah-besar, dan RTGS untuk penyelesaian seketika bernilai besar.',
    capitalCustomerOrigin:
      'Dana yang ditransfer beserta biaya administrasi (jika berlaku) didebet langsung dari saldo tersedia pada Rekening Utama pengirim.',
    capitalBankOrigin:
      'Konektivitas ke sistem BI-FAST, SKNBI, dan BI-RTGS dioperasikan Bank Solvia menggunakan modal infrastruktur perbankan digital; biaya admin untuk transfer antarbank > Rp 500.000 digunakan untuk menutup biaya kliring dan setelmen antarbank di Bank Indonesia.',
    sopDocuments: [
      'Rekening Utama Solvia Aktif & e-KYC Terverifikasi',
      'Data Bank & Nomor Rekening Penerima Valid',
      'Otorisasi PIN Transaksi 6 Digit',
    ],
    requirements: [
      'Rekening pengirim aktif, tidak dibekukan, dan saldo mencukupi untuk nominal + biaya admin.',
      'Mengisi bank tujuan, nomor rekening tujuan, dan nama penerima dengan benar.',
      'Minimal transfer Rp 10.000 dan konfirmasi menggunakan 6 digit PIN transaksi.',
    ],
    terms: [
      'Gratis biaya admin (Rp 0) untuk transfer sesama Bank Solvia dan seluruh transfer antarbank dengan nominal hingga Rp 500.000.',
      'Untuk transfer antarbank di atas Rp 500.000: BI-FAST dikenakan biaya admin Rp 2.500, SKN Rp 2.900, dan RTGS Rp 25.000.',
      'Setiap transaksi transfer yang berhasil memberikan +15 Solvia Poin.',
    ],
  },
};
