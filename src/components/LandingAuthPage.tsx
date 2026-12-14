import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Coins,
  CreditCard,
  Gamepad2,
  Gift,
  HelpCircle,
  Landmark,
  Lock,
  Menu,
  Send,
  ShieldCheck,
  Smartphone,
  Timer,
  UserCheck,
  X,
  Zap,
} from 'lucide-react';
import { useSolvia } from '../context/SolviaContext';
import { PRODUCT_CATALOG_INFO, type SolviaProductId } from '../data/products';
import { formatIDR } from '../utils/format';
import { ProductInfoModal } from './ProductInfoModal';
import { SolviaLogo } from './SolviaLogo';
import { ScrollReveal } from './ScrollReveal';

type AuthTab = 'login' | 'register';

export const LandingAuthPage: React.FC = () => {
  const { loginDemo, loginWithCredentials, registerCustomer, notify } = useSolvia();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<AuthTab>('login');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedProductInfo, setSelectedProductInfo] = useState<SolviaProductId | null>(null);

  // Login form
  const [loginId, setLoginId] = useState('mas.anis@solvia.id');
  const [loginPin, setLoginPin] = useState('123456');

  // Registration e-KYC 3-step form
  const [regStep, setRegStep] = useState<1 | 2 | 3>(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [nik, setNik] = useState('');
  const [occupation, setOccupation] = useState('');
  const [city, setCity] = useState('Palembang');
  const [initialDeposit, setInitialDeposit] = useState(2500000);
  const [regPin, setRegPin] = useState('');
  const [regPinConfirm, setRegPinConfirm] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(true);

  const openAuth = (tab: AuthTab) => {
    setAuthTab(tab);
    setRegStep(1);
    setAuthModalOpen(true);
    setMobileMenuOpen(false);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginWithCredentials(loginId, loginPin);
  };

  const handleNextStep = () => {
    if (regStep === 1) {
      if (!fullName.trim() || !email.trim() || phone.replace(/\D/g, '').length < 9) {
        notify('error', 'Data belum lengkap', 'Lengkapi nama lengkap, email, dan nomor HP aktif.');
        return;
      }
      setRegStep(2);
      return;
    }
    if (regStep === 2) {
      if (nik.replace(/\D/g, '').length !== 16) {
        notify('error', 'NIK tidak valid', 'Masukkan 16 digit NIK sesuai e-KTP Anda.');
        return;
      }
      setRegStep(3);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(regPin)) {
      notify('error', 'PIN harus 6 digit angka');
      return;
    }
    if (regPin !== regPinConfirm) {
      notify('error', 'Konfirmasi PIN tidak cocok');
      return;
    }
    if (!agreedTerms) {
      notify('error', 'Setujui syarat & ketentuan Solvia terlebih dahulu');
      return;
    }
    registerCustomer({
      fullName,
      email,
      phone,
      nik,
      occupation,
      city,
      initialDeposit,
      pin: regPin,
    });
  };

  return (
    <div className="solvia-page-enter solvia-batik-canvas relative isolate min-h-screen bg-white text-[#0E2019]">
      <div className="solvia-batik-overlay" aria-hidden="true" />
      <div className="relative z-10 flex min-h-screen flex-col">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E5EEE9] pt-safe">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <a href="#top" className="flex items-center gap-3">
            <SolviaLogo variant="horizontal" size="md" />
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#3C5249]">
            <a href="#produk" className="hover:text-[#064E3B] transition-colors">
              Produk Bank
            </a>
            <a href="#harian" className="hover:text-[#064E3B] transition-colors">
              Pulsa & Listrik
            </a>
            <a href="#play" className="hover:text-[#064E3B] transition-colors">
              Solvia Play & Kupon
            </a>
            <a href="#filosofi" className="hover:text-[#064E3B] transition-colors">
              Tentang Solvia
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={() => openAuth('login')}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[#064E3B] hover:bg-[#ECF5F1] transition-colors"
            >
              Masuk Nasabah
            </button>
            <button
              onClick={() => openAuth('register')}
              className="px-5 py-2.5 rounded-xl bg-[#064E3B] text-white text-sm font-semibold hover:bg-[#043629] transition-colors shadow-sm"
            >
              Buka Rekening Online
            </button>
          </div>

          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-xl text-[#064E3B] hover:bg-[#ECF5F1]"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E5EEE9] bg-white px-4 py-4 space-y-3">
            <a
              href="#produk"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-[#3C5249]"
            >
              Produk Bank (Tabungan, Giro, Pinjaman)
            </a>
            <a
              href="#harian"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-[#3C5249]"
            >
              Isi Pulsa & Listrik Rumah
            </a>
            <a
              href="#play"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-[#3C5249]"
            >
              Solvia Play & Voucher Diskon
            </a>
            <div className="pt-2 grid grid-cols-2 gap-2.5">
              <button
                onClick={() => openAuth('login')}
                className="py-2.5 rounded-xl border border-[#064E3B] text-[#064E3B] text-sm font-semibold"
              >
                Masuk
              </button>
              <button
                onClick={() => openAuth('register')}
                className="py-2.5 rounded-xl bg-[#064E3B] text-white text-sm font-semibold"
              >
                Daftar Online
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="top" className="relative overflow-hidden border-b border-[#EAF1ED]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ECF5F1] border border-[#CBE0D5]">
              <span className="w-2 h-2 rounded-full bg-[#064E3B]" />
              <span className="text-xs font-semibold tracking-wide text-[#064E3B]">
                Green like a gold
              </span>
            </div>

            <h1 className="font-serif-brand text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.12] text-[#08291E] tracking-tight">
              Ketenangan Finansial dalam Balutan{' '}
              <span className="text-[#064E3B] italic">Kemewahan Hijau.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#4D635A] leading-relaxed max-w-xl">
              Solvia hadir sebagai jalan terpercaya mengelola setiap koin berharga Anda. Dari tabungan
              berbunga kompetitif, rekening giro bisnis, pinjaman transparan, hingga isi pulsa,
              listrik rumah, dan permainan berhadiah kupon diskon harian.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                onClick={() => openAuth('register')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#064E3B] text-white font-semibold text-sm hover:bg-[#043629] transition-all shadow-md"
              >
                Buka Rekening Online
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={loginDemo}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white border border-[#C6D9CF] text-[#064E3B] font-semibold text-sm hover:bg-[#F3F8F5] transition-all"
              >
                Coba Demo Nasabah Instan
              </button>
            </div>

            <div className="pt-4 grid grid-cols-3 gap-4 border-t border-[#E8F0EC] max-w-lg">
              <div>
                <p className="text-xl sm:text-2xl font-bold text-[#064E3B] tabular-nums">5,25%</p>
                <p className="text-xs text-[#52685F] mt-0.5">Bunga Tabungan p.a.</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold text-[#064E3B] tabular-nums">Rp 0</p>
                <p className="text-xs text-[#52685F] mt-0.5">Biaya Admin Bulanan</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold text-[#B08434] tabular-nums">24 Jam</p>
                <p className="text-xs text-[#52685F] mt-0.5">Desktop, Android & iOS</p>
              </div>
            </div>
          </div>

          {/* Right Editorial Brand & App Preview */}
          <div className="lg:col-span-6">
            <div className="relative rounded-[32px] bg-[#064E3B] p-6 sm:p-8 text-white shadow-2xl border border-[#0B664E]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/15">
                <SolviaLogo variant="light" size="md" />
                <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-white/10 text-[#E8D5A9] text-xs font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Pratinjau Demo • Data Simulasi
                </span>
              </div>

              <div className="mt-6 grid sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-white text-[#0E2019] shadow-sm">
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-[#52685F]">
                    Rekening Utama Solvia
                  </p>
                  <p className="text-2xl font-bold text-[#064E3B] mt-1.5 tabular-nums">
                    Rp 48.750.000
                  </p>
                  <p className="text-xs text-[#52685F] mt-1 font-mono-num">8801-4920-7731</p>
                  <div className="mt-4 pt-3 border-t border-[#E6EFEA] flex items-center justify-between text-xs">
                    <span className="text-[#52685F]">Solvia Poin</span>
                    <span className="font-bold text-[#B08434] tabular-nums">640 Poin</span>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-[#043629] border border-white/10 flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#E8D5A9] font-semibold">
                      Layanan Unggulan
                    </p>
                    <ul className="mt-3 space-y-2 text-xs text-white/90">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#E8D5A9] shrink-0" />
                        Transfer BI-FAST, SKN, RTGS & QRIS Instan
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#E8D5A9] shrink-0" />
                        Isi Pulsa, Data & Token Listrik PLN
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#E8D5A9] shrink-0" />
                        Tabungan Target, Giro, Deposito & Kredit Berjaminan
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#E8D5A9] shrink-0" />
                        Game Poin Tukar Voucher Shopee & Gojek
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-5 p-4 rounded-2xl bg-white/8 border border-white/12 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#C29644]/20 text-[#E8D5A9] flex items-center justify-center shrink-0">
                    <Gift className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">Bonus Pembukaan Rekening</p>
                    <p className="text-[11px] text-white/75">
                      Daftar online dalam 2 menit & dapatkan langsung 250 Solvia Poin.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => openAuth('register')}
                  className="shrink-0 px-3.5 py-2 rounded-xl bg-[#E8D5A9] text-[#043629] text-xs font-bold hover:bg-white transition-colors"
                >
                  Daftar
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Banking Products Section */}
      <section id="produk" className="py-16 bg-[#F7FAF8]/65 border-b border-[#E5EEE9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B08434]">
              Portofolio Perbankan
            </p>
            <h2 className="font-serif-brand text-3xl font-semibold text-[#08291E] mt-2">
              Produk Keuangan Lengkap & Matang
            </h2>
            <p className="text-sm text-[#52685F] mt-2">
              Dirancang untuk nasabah individu hingga pelaku usaha dengan pencatatan yang bersih dan transparan.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                id: 'tabungan' as const,
                icon: Coins,
                title: 'Tabungan Pekerja & Pelajar',
                badge: '4,25% – 5,25% p.a.',
                desc: 'Kantong tabungan terpisah untuk Pekerja (setoran awal min. Rp 100rb) dan Pelajar (setoran awal min. Rp 20rb) tanpa biaya admin.',
              },
              {
                id: 'giro' as const,
                icon: Building2,
                title: 'Solvia Giro Bisnis',
                badge: 'Jasa Giro 2,25%',
                desc: 'Rekening operasional usaha dengan fasilitas bilyet giro digital, mutasi lengkap, dan pemindahbukuan cepat.',
              },
              {
                id: 'deposito' as const,
                icon: Timer,
                title: 'Deposito Berjangka Solvia',
                badge: '3,5% – 5,0% p.a.',
                desc: 'Simpanan berjangka 1 hingga 12 bulan dengan suku bunga tetap untuk memaksimalkan dana menganggur Anda.',
              },
              {
                id: 'pinjaman' as const,
                icon: Landmark,
                title: 'Kredit & Pembiayaan Berjaminan',
                badge: 'Plafon s.d. 300 Jt',
                desc: 'Kredit Modal Usaha (maks. Rp 300 Jt), Multiguna (maks. Rp 180 Jt), dan Konsumtif (maks. Rp 60 Jt) dengan jaminan spesifik tiap fasilitas.',
              },
              {
                id: 'kartu' as const,
                icon: CreditCard,
                title: 'Kartu Debit & QRIS',
                badge: 'Bebas Atur Limit',
                desc: 'Kontrol penuh atas kartu fisik & virtual, fitur beku instan, serta pembayaran QRIS di jutaan merchant.',
              },
              {
                id: 'transfer' as const,
                icon: Send,
                title: 'Transfer BI-FAST, SKN & RTGS',
                badge: 'Solvia Gratis s.d. 500rb',
                desc: 'Sesama Bank Solvia gratis hingga Rp 500.000 lalu Rp 5.000 per kelipatan Rp 500.000. Transfer antarbank menggunakan tarif resmi BI-FAST, SKN, dan RTGS.',
              },
            ].map((item, index) => {
              const info = PRODUCT_CATALOG_INFO[item.id];
              return (
                <ScrollReveal key={item.title} delay={index * 60} className="h-full">
                  <div
                    className="solvia-hover-card h-full p-6 rounded-3xl bg-white border border-[#DCE8E1] hover:border-[#064E3B]/40 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <div className="w-11 h-11 rounded-2xl bg-[#ECF5F1] text-[#064E3B] flex items-center justify-center shrink-0">
                          <item.icon className="w-5 h-5" />
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#F4F8F6] text-[#064E3B]">
                            {item.badge}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedProductInfo(item.id)}
                            className="w-7 h-7 rounded-full bg-[#ECF5F1] text-[#064E3B] hover:bg-[#064E3B] hover:text-white flex items-center justify-center transition-colors"
                            title={`Lihat persyaratan, ketentuan & asal modal ${item.title}`}
                            aria-label={`Persyaratan dan ketentuan ${item.title}`}
                          >
                            <HelpCircle className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <h3 className="text-base font-bold text-[#0E2019]">{item.title}</h3>
                      <p className="text-xs text-[#52685F] leading-relaxed mt-2">{item.desc}</p>
                      <div className="mt-3 pt-3 border-t border-[#EEF4F0] space-y-2.5 text-[11px]">
                        <p className="text-[#3C5249]">
                          <strong className="text-[#064E3B]">Setoran / Agunan:</strong> {info.initialDepositLabel}
                        </p>
                        <div className="p-3 rounded-2xl bg-[#F7FAF8] border border-[#E4EDE8] space-y-1.5">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#064E3B]">
                            Syarat Pembukaan / Pemakaian (SOP Bank)
                          </p>
                          <ul className="space-y-1 text-[#2B4037]">
                            {info.sopDocuments.slice(0, 3).map((doc) => (
                              <li key={doc} className="flex items-start gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#064E3B] shrink-0 mt-0.5" />
                                <span>{doc}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="p-3 rounded-2xl bg-[#FDFBF6] border border-[#ECE1C8] space-y-1">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#9A7127]">
                            Ketentuan Utama
                          </p>
                          <p className="text-[#4D5A54] leading-relaxed">
                            {info.terms[0]}
                          </p>
                          {info.collateralRequirement && (
                            <p className="text-[#7B5B20] font-medium leading-relaxed pt-0.5">
                              • Wajib melampirkan foto fisik jaminan & dokumen kepemilikan sebelum dana cair.
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="mt-5 pt-3 border-t border-[#EEF4F0] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedProductInfo(item.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#ECF5F1] text-[#064E3B] text-[11px] font-semibold hover:bg-[#DCECE4] transition-colors"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        Syarat & Ketentuan Lengkap
                      </button>
                      <button
                        type="button"
                        onClick={loginDemo}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#064E3B] hover:underline"
                      >
                        Buka Produk <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Daily Essentials & Solvia Play */}
      <section id="harian" className="py-16 bg-white/70 border-b border-[#E5EEE9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-8">
          {/* Daily Bills */}
          <ScrollReveal className="h-full">
            <div className="h-full p-7 sm:p-8 rounded-3xl bg-[#F7FAF8] border border-[#DCE8E1]">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#064E3B]">
                <Zap className="w-4 h-4 text-[#B08434]" />
                Kebutuhan Harian Dalam Satu Sentuhan
              </div>
              <h3 className="font-serif-brand text-2xl font-semibold text-[#08291E] mt-2">
                Pulsa, PLN, UKT Kuliah, Top-Up E-Wallet &amp; BPJS
              </h3>
              <p className="text-sm text-[#52685F] mt-2">
                Deteksi otomatis operator seluler, token &amp; tagihan PLN, pembayaran UKT universitas lewat NIM, top-up dompet digital, dan iuran BPJS dalam satu halaman.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-white border border-[#E2ECE6]">
                  <Smartphone className="w-5 h-5 text-[#064E3B] mb-2" />
                  <p className="text-sm font-semibold text-[#0E2019]">Pulsa & Data All Operator</p>
                  <p className="text-xs text-[#52685F] mt-1">Telkomsel, XL, Indosat, Tri, Smartfren</p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-[#E2ECE6]">
                  <Zap className="w-5 h-5 text-[#B08434] mb-2" />
                  <p className="text-sm font-semibold text-[#0E2019]">Token & Tagihan PLN</p>
                  <p className="text-xs text-[#52685F] mt-1">Kode token terbit instan & siap salin</p>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Solvia Play & Vouchers */}
          <ScrollReveal className="h-full" delay={90}>
            <div id="play" className="h-full p-7 sm:p-8 rounded-3xl bg-[#064E3B] text-white">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E8D5A9]">
                <Gamepad2 className="w-4 h-4" />
                Solvia Play & Reward Gaya Hidup
              </div>
              <h3 className="font-serif-brand text-2xl font-semibold mt-2">
                Mainkan Mini-Game, Tukar Kupon Shopee & Gojek
              </h3>
              <p className="text-sm text-white/80 mt-2">
                Kumpulkan Solvia Poin dari transaksi perbankan maupun permainan ringan seperti{' '}
                <span className="text-[#E8D5A9] font-medium">Tangkap Koin Soldia</span>,{' '}
                <span className="text-[#E8D5A9] font-medium">Memori Zamrud</span>, dan{' '}
                <span className="text-[#E8D5A9] font-medium">Roda Harian</span>.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {['Shopee', 'ShopeeFood', 'Gojek', 'GoFood', 'Tokopedia', 'Grab'].map((brand) => (
                  <span
                    key={brand}
                    className="px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-[#F6F9F7]"
                  >
                    Voucher {brand}
                  </span>
                ))}
              </div>
              <button
                onClick={loginDemo}
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E8D5A9] text-[#043629] text-xs font-bold hover:bg-white transition-colors"
              >
                Masuk & Mainkan Sekarang <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Philosophy & Footer */}
      <footer id="filosofi" className="py-12 bg-white/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <ScrollReveal>
            <div className="space-y-3">
              <SolviaLogo variant="full" size="md" />
              <p className="text-xs text-[#52685F] max-w-md">
                <strong className="text-[#064E3B]">Solvia</strong> — berasal dari kata{' '}
                <em>Soldia</em> (Koin) dan <em>Via</em> (Jalan). Mengusung filosofi{' '}
                <strong>&ldquo;Green like a gold&rdquo;</strong> untuk menghadirkan pertumbuhan finansial yang
                matang dan segar.
              </p>
            </div>
          </ScrollReveal>
          <ScrollReveal delay={90}>
            <div className="text-xs text-[#52685F] space-y-1 md:text-right">
              <p className="font-semibold text-[#064E3B]">PT Bank Solvia Digital Indonesia</p>
              <p>Menara Solvia, Palembang</p>
              <p>© 2026 Bank Solvia. Seluruh hak cipta dilindungi.</p>
            </div>
          </ScrollReveal>
        </div>
      </footer>

      {/* Auth Modal (Login & Online Registration e-KYC) */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#04241B]/60 backdrop-blur-xs p-0 sm:p-4">
          <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl border border-[#DCE7E1] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EBF2EE]">
              <SolviaLogo variant="horizontal" size="sm" />
              <button
                onClick={() => setAuthModalOpen(false)}
                className="p-1.5 rounded-full text-[#52685F] hover:bg-[#F2F6F4]"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 pt-4">
              <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#F3F7F5] border border-[#E2ECE6]">
                <button
                  type="button"
                  onClick={() => setAuthTab('login')}
                  className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                    authTab === 'login'
                      ? 'bg-[#064E3B] text-white shadow-xs'
                      : 'text-[#52685F] hover:text-[#0E2019]'
                  }`}
                >
                  Masuk Nasabah
                </button>
                <button
                  type="button"
                  onClick={() => setAuthTab('register')}
                  className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                    authTab === 'register'
                      ? 'bg-[#064E3B] text-white shadow-xs'
                      : 'text-[#52685F] hover:text-[#0E2019]'
                  }`}
                >
                  Pendaftaran Online
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto pb-safe">
              {authTab === 'login' ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#3C5249] mb-1.5">
                      Email / Nomor HP / Nomor Rekening
                    </label>
                    <input
                      type="text"
                      value={loginId}
                      onChange={(e) => setLoginId(e.target.value)}
                      placeholder="mas.anis@solvia.id"
                      className="w-full px-4 py-3 rounded-xl border border-[#D4E2DA] text-sm focus:outline-none focus:border-[#064E3B]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3C5249] mb-1.5">
                      PIN Transaksi (6 Digit)
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={loginPin}
                      onChange={(e) => setLoginPin(e.target.value.replace(/\D/g, ''))}
                      placeholder="••••••"
                      className="w-full px-4 py-3 rounded-xl border border-[#D4E2DA] text-sm font-mono-num tracking-[0.25em] focus:outline-none focus:border-[#064E3B]"
                      required
                    />
                  </div>

                  <div className="p-3 rounded-xl bg-[#F4F9F6] border border-[#DCEAE2] text-[11px] text-[#4D635A] flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#064E3B] shrink-0" />
                    <span>
                      Akun demo siap pakai: <strong className="text-[#064E3B]">mas.anis@solvia.id</strong> | PIN{' '}
                      <strong className="font-mono-num text-[#064E3B]">123456</strong>
                    </span>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-[#064E3B] text-white text-sm font-semibold hover:bg-[#043629] transition-colors"
                  >
                    Masuk ke Solvia
                  </button>

                  <button
                    type="button"
                    onClick={loginDemo}
                    className="w-full py-3 rounded-xl border border-[#C6D9CF] text-[#064E3B] text-xs font-semibold hover:bg-[#F3F8F5] transition-colors"
                  >
                    Masuk Sekali Klik (Demo Nasabah)
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  {/* Step indicator */}
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#52685F] pb-2 border-b border-[#EEF4F0]">
                    <span className={regStep >= 1 ? 'text-[#064E3B]' : ''}>1. Data Diri</span>
                    <span className={regStep >= 2 ? 'text-[#064E3B]' : ''}>2. Verifikasi e-KTP</span>
                    <span className={regStep === 3 ? 'text-[#064E3B]' : ''}>3. Setoran & PIN</span>
                  </div>

                  {regStep === 1 && (
                    <div className="space-y-3.5">
                      <div>
                        <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                          Nama Lengkap Sesuai KTP
                        </label>
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Contoh: Amanda Larasati"
                          className="w-full px-4 py-2.5 rounded-xl border border-[#D4E2DA] text-sm focus:outline-none focus:border-[#064E3B]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                          Alamat Email Aktif
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="amanda@email.com"
                          className="w-full px-4 py-2.5 rounded-xl border border-[#D4E2DA] text-sm focus:outline-none focus:border-[#064E3B]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                          Nomor HP / WhatsApp
                        </label>
                        <input
                          type="tel"
                          inputMode="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                          placeholder="081234567890"
                          className="w-full px-4 py-2.5 rounded-xl border border-[#D4E2DA] text-sm font-mono-num focus:outline-none focus:border-[#064E3B]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="w-full py-3 rounded-xl bg-[#064E3B] text-white text-sm font-semibold hover:bg-[#043629]"
                      >
                        Lanjut ke Verifikasi e-KTP
                      </button>
                    </div>
                  )}

                  {regStep === 2 && (
                    <div className="space-y-3.5">
                      <div>
                        <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                          NIK (16 Digit)
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={16}
                          value={nik}
                          onChange={(e) => setNik(e.target.value.replace(/\D/g, ''))}
                          placeholder="3174091408950003"
                          className="w-full px-4 py-2.5 rounded-xl border border-[#D4E2DA] text-sm font-mono-num focus:outline-none focus:border-[#064E3B]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                            Pekerjaan
                          </label>
                          <input
                            type="text"
                            value={occupation}
                            onChange={(e) => setOccupation(e.target.value)}
                            placeholder="Karyawan / Pengusaha"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2DA] text-sm focus:outline-none focus:border-[#064E3B]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                            Kota Domisili
                          </label>
                          <input
                            type="text"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2DA] text-sm focus:outline-none focus:border-[#064E3B]"
                          />
                        </div>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-[#F4F9F6] border border-[#DCEAE2] flex items-center gap-3">
                        <UserCheck className="w-5 h-5 text-[#064E3B] shrink-0" />
                        <p className="text-xs text-[#4D635A]">
                          Verifikasi identitas dilakukan otomatis melalui pencocokan data kependudukan digital Solvia.
                        </p>
                      </div>

                      <div className="flex gap-2.5">
                        <button
                          type="button"
                          onClick={() => setRegStep(1)}
                          className="w-1/3 py-3 rounded-xl border border-[#D4E2DA] text-xs font-semibold text-[#3C5249]"
                        >
                          Kembali
                        </button>
                        <button
                          type="button"
                          onClick={handleNextStep}
                          className="w-2/3 py-3 rounded-xl bg-[#064E3B] text-white text-sm font-semibold hover:bg-[#043629]"
                        >
                          Lanjut ke Setoran Awal
                        </button>
                      </div>
                    </div>
                  )}

                  {regStep === 3 && (
                    <div className="space-y-3.5">
                      <div>
                        <label className="block text-xs font-semibold text-[#3C5249] mb-1.5">
                          Pilih Setoran Awal Rekening (Simulasi)
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {[1000000, 2500000, 10000000, 25000000].map((val) => (
                            <button
                              key={val}
                              type="button"
                              onClick={() => setInitialDeposit(val)}
                              className={`py-2.5 px-3 rounded-xl border text-xs font-semibold tabular-nums transition-all ${
                                initialDeposit === val
                                  ? 'bg-[#ECF5F1] border-[#064E3B] text-[#064E3B]'
                                  : 'border-[#D4E2DA] text-[#52685F] hover:bg-[#F7FAF8]'
                              }`}
                            >
                              {formatIDR(val)}
                            </button>
                          ))}
                        </div>
                        <p className="mt-2 text-[11px] text-[#52685F] leading-relaxed">
                          Setoran awal menjadi saldo aktif pertama di Rekening Utama Anda (berasal dari dana pribadi/penghasilan nasabah) untuk bertransaksi, membuka Tabungan Target, Giro, maupun Deposito.
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                            Buat PIN (6 Digit)
                          </label>
                          <input
                            type="password"
                            inputMode="numeric"
                            maxLength={6}
                            value={regPin}
                            onChange={(e) => setRegPin(e.target.value.replace(/\D/g, ''))}
                            placeholder="123456"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2DA] text-sm font-mono-num tracking-widest focus:outline-none focus:border-[#064E3B]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                            Ulangi PIN
                          </label>
                          <input
                            type="password"
                            inputMode="numeric"
                            maxLength={6}
                            value={regPinConfirm}
                            onChange={(e) => setRegPinConfirm(e.target.value.replace(/\D/g, ''))}
                            placeholder="123456"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2DA] text-sm font-mono-num tracking-widest focus:outline-none focus:border-[#064E3B]"
                          />
                        </div>
                      </div>

                      <label className="flex items-start gap-2.5 text-xs text-[#4D635A] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={agreedTerms}
                          onChange={(e) => setAgreedTerms(e.target.checked)}
                          className="mt-0.5 accent-[#064E3B]"
                        />
                        <span>
                          Saya menyetujui Syarat & Ketentuan Pembukaan Rekening Digital Bank Solvia.
                        </span>
                      </label>

                      <div className="flex gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => setRegStep(2)}
                          className="w-1/3 py-3 rounded-xl border border-[#D4E2DA] text-xs font-semibold text-[#3C5249]"
                        >
                          Kembali
                        </button>
                        <button
                          type="submit"
                          className="w-2/3 py-3 rounded-xl bg-[#064E3B] text-white text-sm font-semibold hover:bg-[#043629]"
                        >
                          Aktifkan Rekening Sekarang
                        </button>
                      </div>
                    </div>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      <ProductInfoModal
        productId={selectedProductInfo}
        onClose={() => setSelectedProductInfo(null)}
      />
      </div>
    </div>
  );
};
