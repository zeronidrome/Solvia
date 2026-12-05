import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Building2,
  Calculator,
  CheckCircle2,
  Coins,
  FileCheck2,
  HelpCircle,
  Landmark,
  Plus,
  Timer,
} from 'lucide-react';
import { useSolvia } from '../context/SolviaContext';
import {
  DEPOSIT_MIN_INITIAL_DEPOSIT,
  DEPOSIT_TERMS,
  GIRO_MIN_INITIAL_DEPOSIT,
  PRODUCT_CATALOG_INFO,
  SAVINGS_MIN_INITIAL_DEPOSIT,
  type DepositTermMonths,
  type SolviaProductId,
} from '../data/products';
import { formatIDR } from '../utils/format';
import { openGoogleRegistrationForm } from '../utils/googleForms';
import { ProductInfoModal } from '../components/ProductInfoModal';
import { ScrollReveal } from '../components/ScrollReveal';

export const ProductsView: React.FC = () => {
  const {
    state,
    createSavingsPocket,
    topUpSavingsPocket,
    openGiroAccount,
    openDepositAccount,
    transferGiro,
    applyLoan,
    payLoanInstallment,
    notify,
  } = useSolvia();

  const [tab, setTab] = useState<'tabungan' | 'giro' | 'deposito' | 'pinjaman'>('tabungan');
  const [infoProductId, setInfoProductId] = useState<SolviaProductId | null>(null);

  // Savings state
  const [pocketName, setPocketName] = useState('');
  const [pocketCategory, setPocketCategory] = useState('Investasi');
  const [pocketTarget, setPocketTarget] = useState('25000000');
  const [pocketInitial, setPocketInitial] = useState('1000000');
  const [topupPocketId, setTopupPocketId] = useState<string | null>(null);
  const [topupAmount, setTopupAmount] = useState('1000000');

  // Giro state
  const [businessName, setBusinessName] = useState('');
  const [giroInitial, setGiroInitial] = useState('10000000');
  const [giroMoveAmount, setGiroMoveAmount] = useState('2500000');

  // Deposito state
  const [depositAmount, setDepositAmount] = useState('10000000');
  const [depositTerm, setDepositTerm] = useState<DepositTermMonths>(3);

  // Loan calculator state
  const [loanPrincipal, setLoanPrincipal] = useState(25000000);
  const [loanTenor, setLoanTenor] = useState(12);
  const [loanProduct, setLoanProduct] = useState('Solvia KTA Eksekutif');
  const annualRate = 9.6;

  const estTotalInterest = loanPrincipal * (annualRate / 100) * (loanTenor / 12);
  const estMonthlyInstallment = Math.round((loanPrincipal + estTotalInterest) / loanTenor);

  const handleCreatePocket = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(pocketTarget.replace(/\D/g, '')) || 0;
    const init = Number(pocketInitial.replace(/\D/g, '')) || 0;
    if (!pocketName.trim() || target < 500000) {
      notify('error', 'Data Kantong Belum Valid', 'Isi nama kantong & target minimal Rp 500.000.');
      return;
    }
    if (init < SAVINGS_MIN_INITIAL_DEPOSIT) {
      notify(
        'error',
        'Setoran Awal Tabungan',
        `Setoran awal minimal adalah ${formatIDR(SAVINGS_MIN_INITIAL_DEPOSIT)}.`
      );
      return;
    }
    if (createSavingsPocket(pocketName.trim(), pocketCategory, target, init, '2027-12-31')) {
      setPocketName('');
    }
  };

  const handleOpenGiro = (e: React.FormEvent) => {
    e.preventDefault();
    const init = Number(giroInitial.replace(/\D/g, '')) || 0;
    if (!businessName.trim() || init < GIRO_MIN_INITIAL_DEPOSIT) {
      notify(
        'error',
        'Pembukaan Giro',
        `Masukkan nama badan usaha & setoran awal minimal ${formatIDR(GIRO_MIN_INITIAL_DEPOSIT)}.`
      );
      return;
    }
    if (init > state.customer.balance) {
      notify('error', 'Saldo Tidak Mencukupi', 'Saldo rekening utama tidak cukup untuk setoran giro.');
      return;
    }
    if (!openGoogleRegistrationForm('Giro')) {
      notify('error', 'Google Form Belum Dibuka', 'Izinkan pop-up untuk membuka Google Form Giro, lalu coba lagi.');
      return;
    }
    if (openGiroAccount(businessName.trim(), init)) {
      setBusinessName('');
    }
  };

  const handleOpenDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(depositAmount.replace(/\D/g, '')) || 0;
    if (amount < DEPOSIT_MIN_INITIAL_DEPOSIT) {
      notify(
        'error',
        'Pembukaan Deposito',
        `Masukkan setoran awal minimal ${formatIDR(DEPOSIT_MIN_INITIAL_DEPOSIT)}.`
      );
      return;
    }
    if (amount > state.customer.balance) {
      notify('error', 'Saldo Tidak Mencukupi', 'Setoran awal melebihi saldo rekening utama.');
      return;
    }
    if (!openGoogleRegistrationForm('Deposito')) {
      notify('error', 'Google Form Belum Dibuka', 'Izinkan pop-up untuk membuka Google Form Deposito, lalu coba lagi.');
      return;
    }
    openDepositAccount(amount, depositTerm);
  };

  return (
    <div className="space-y-6">
      <ScrollReveal>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-brand text-2xl font-semibold text-[#08291E]">
            Produk Perbankan Solvia
          </h2>
          <p className="text-xs text-[#52685F] mt-0.5">
            Kelola Tabungan Target, Giro Bisnis, Deposito, hingga Pengajuan Pinjaman.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-2xl bg-white border border-[#DCE8E1] self-start overflow-x-auto max-w-full gap-1">
          {[
            { id: 'tabungan' as const, label: 'Tabungan', icon: Coins },
            { id: 'giro' as const, label: 'Giro Bisnis', icon: Building2 },
            { id: 'deposito' as const, label: 'Deposito', icon: Timer },
            { id: 'pinjaman' as const, label: 'Pinjaman', icon: Landmark },
          ].map((item) => (
            <div key={item.id} className="inline-flex items-center">
              <button
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 pl-3.5 pr-2 py-2 rounded-l-xl text-xs font-semibold transition-all ${
                  tab === item.id ? 'bg-[#064E3B] text-white' : 'text-[#52685F] hover:text-[#0E2019]'
                }`}
              >
                <item.icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
              <button
                type="button"
                onClick={() => setInfoProductId(item.id)}
                title={`Persyaratan & info modal ${item.label}`}
                aria-label={`Lihat persyaratan dan ketentuan ${item.label}`}
                className={`p-2 rounded-r-xl text-xs transition-all ${
                  tab === item.id
                    ? 'bg-[#064E3B] text-[#E8D5A9] hover:text-white border-l border-white/15'
                    : 'text-[#52685F] hover:text-[#064E3B] hover:bg-[#ECF5F1]'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
        </div>
      </ScrollReveal>

      {/* Active Product Info Strip: Setoran Awal, Kegunaan, Asal Modal, & ? Button */}
      {(() => {
        const activeInfo = PRODUCT_CATALOG_INFO[tab];
        return (
          <ScrollReveal>
            <div className="p-5 rounded-3xl bg-white border border-[#DCE8E1] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#ECF5F1] text-[#064E3B] text-xs font-bold">
                    {activeInfo.title}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#FDF7E8] border border-[#EBDAB0] text-[#9A7127] text-xs font-bold">
                    Setoran Awal: {activeInfo.initialDepositLabel}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setInfoProductId(tab)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#043629] transition-colors"
                >
                  <HelpCircle className="w-4 h-4 text-[#E8D5A9]" />
                  Syarat & Ketentuan Lengkap
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-[#F7FAF8] border border-[#E4EDE8]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#064E3B] mb-1">
                    Untuk Apa Produk Ini
                  </p>
                  <p className="text-[#3C5249] leading-relaxed">{activeInfo.purposeSummary}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#FDFBF6] border border-[#ECE1C8]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#9A7127] mb-1">
                    Darimana Datangnya Modal
                  </p>
                  <p className="text-[#4D5A54] leading-relaxed">
                    <strong>Nasabah:</strong> {activeInfo.capitalCustomerOrigin}{' '}
                    <strong className="text-[#9A7127]">Bank Solvia:</strong> {activeInfo.capitalBankOrigin}
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>
        );
      })()}

      {/* TABUNGAN */}
      {tab === 'tabungan' && (
        <ScrollReveal>
          <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            {state.savingsPockets.length === 0 ? (
              <div className="p-8 rounded-3xl bg-white border border-[#DCE8E1] text-center text-sm text-[#52685F]">
                Belum ada kantong tabungan target. Buat kantong pertama Anda di sebelah kanan.
              </div>
            ) : (
              state.savingsPockets.map((pocket) => {
                const pct = Math.min(100, Math.round((pocket.currentAmount / pocket.targetAmount) * 100));
                return (
                  <div
                    key={pocket.id}
                    className="p-6 rounded-3xl bg-white border border-[#DCE8E1] space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#ECF5F1] text-[#064E3B] text-[10px] font-bold uppercase tracking-wider">
                          {pocket.category} • {pocket.interestRate}% p.a.
                        </span>
                        <h3 className="text-base font-bold text-[#0E2019] mt-1.5">{pocket.name}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setTopupPocketId(topupPocketId === pocket.id ? null : pocket.id)
                        }
                        className="px-3.5 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#043629]"
                      >
                        + Nabung
                      </button>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="font-bold text-[#064E3B] tabular-nums">
                          {formatIDR(pocket.currentAmount)}
                        </span>
                        <span className="text-[#52685F] tabular-nums">
                          Target {formatIDR(pocket.targetAmount)} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#EAF2ED] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#064E3B] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {topupPocketId === pocket.id && (
                      <div className="pt-3 border-t border-[#EEF4F0] flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          value={topupAmount}
                          onChange={(e) => setTopupAmount(e.target.value.replace(/\D/g, ''))}
                          placeholder="Nominal setoran"
                          className="flex-1 px-3.5 py-2 rounded-xl border border-[#D4E2DA] text-sm font-semibold tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const amt = Number(topupAmount) || 0;
                            if (topUpSavingsPocket(pocket.id, amt)) {
                              setTopupPocketId(null);
                            }
                          }}
                          className="px-4 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-semibold"
                        >
                          Setor Sekarang
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <form
            onSubmit={handleCreatePocket}
            className="lg:col-span-5 bg-white rounded-3xl border border-[#DCE8E1] p-6 h-fit space-y-4"
          >
            <div className="flex items-center justify-between gap-2 text-[#064E3B]">
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                <h3 className="text-sm font-bold">Buka Kantong Tabungan Baru</h3>
              </div>
              <button
                type="button"
                onClick={() => setInfoProductId('tabungan')}
                className="p-1.5 rounded-full bg-[#ECF5F1] text-[#064E3B] hover:bg-[#DCECE4] transition-colors"
                title="Lihat syarat & ketentuan Tabungan"
                aria-label="Persyaratan Tabungan"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                Nama Tujuan Tabungan
              </label>
              <input
                type="text"
                value={pocketName}
                onChange={(e) => setPocketName(e.target.value)}
                placeholder="Contoh: Dana Pendidikan Anak"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2DA] text-sm focus:outline-none focus:border-[#064E3B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5249] mb-1">Kategori</label>
              <select
                value={pocketCategory}
                onChange={(e) => setPocketCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2DA] text-sm bg-white"
              >
                <option>Investasi</option>
                <option>Proteksi</option>
                <option>Perjalanan</option>
                <option>Pendidikan</option>
                <option>Properti</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                  Target Dana (Rp)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={pocketTarget}
                  onChange={(e) => setPocketTarget(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#D4E2DA] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                  Setoran Awal (Min. Rp 100rb)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={pocketInitial}
                  onChange={(e) => setPocketInitial(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#D4E2DA] text-sm tabular-nums"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <span className="text-[11px] text-[#52685F] self-center mr-1">Setoran Awal:</span>
              {[100000, 500000, 1000000].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setPocketInitial(String(val))}
                  className="px-2.5 py-1 rounded-lg bg-[#F4F8F6] hover:bg-[#E7F2EC] text-[11px] font-semibold text-[#064E3B] tabular-nums"
                >
                  {formatIDR(val)}
                </button>
              ))}
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#043629]"
            >
              Buat Kantong (Bunga 5,00% p.a.)
            </button>
          </form>
          </div>
        </ScrollReveal>
      )}

      {/* GIRO BISNIS */}
      {tab === 'giro' && (
        <ScrollReveal>
          <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            {state.giroAccounts.length === 0 ? (
              <div className="p-8 rounded-3xl bg-white border border-[#DCE8E1] text-center text-sm text-[#52685F]">
                Anda belum memiliki rekening Giro Bisnis. Buka rekening giro baru di panel sebelah.
              </div>
            ) : (
              state.giroAccounts.map((giro) => (
                <div
                  key={giro.id}
                  className="p-6 rounded-3xl bg-white border border-[#DCE8E1] space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#ECF5F1] text-[#064E3B] text-[10px] font-bold">
                        <FileCheck2 className="w-3 h-3" /> {giro.status} • Jasa Giro {giro.interestRate}%
                      </span>
                      <h3 className="text-lg font-bold text-[#0E2019] mt-1.5">{giro.businessName}</h3>
                      <p className="text-xs font-mono-num text-[#52685F]">
                        No. Giro: {giro.accountNumber}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-[#52685F]">Saldo Giro</p>
                      <p className="text-xl font-bold text-[#064E3B] tabular-nums">
                        {formatIDR(giro.balance)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#F7FAF8] border border-[#E4EDE8] text-xs">
                    <div>
                      <span className="text-[#52685F]">Bilyet Giro / Cek Tersedia</span>
                      <p className="font-bold text-[#0E2019] mt-0.5">{giro.chequeAvailable} Lembar</p>
                    </div>
                    <div>
                      <span className="text-[#52685F]">Perputaran Bulan Ini</span>
                      <p className="font-bold text-[#0E2019] mt-0.5 tabular-nums">
                        {formatIDR(giro.monthlyTurnover)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#EEF4F0]">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={giroMoveAmount}
                      onChange={(e) => setGiroMoveAmount(e.target.value.replace(/\D/g, ''))}
                      className="sm:w-44 px-3 py-2 rounded-xl border border-[#D4E2DA] text-xs font-semibold tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => transferGiro(giro.id, Number(giroMoveAmount) || 0, 'fromMain')}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-semibold"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" /> Setor dari Utama
                    </button>
                    <button
                      type="button"
                      onClick={() => transferGiro(giro.id, Number(giroMoveAmount) || 0, 'toMain')}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#064E3B] text-[#064E3B] text-xs font-semibold"
                    >
                      Tarik ke Utama
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleOpenGiro}
            className="lg:col-span-5 bg-white rounded-3xl border border-[#DCE8E1] p-6 h-fit space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#064E3B]">Buka Rekening Solvia Giro Bisnis</h3>
              <button
                type="button"
                onClick={() => setInfoProductId('giro')}
                className="p-1.5 rounded-full bg-[#ECF5F1] text-[#064E3B] hover:bg-[#DCECE4] transition-colors"
                title="Lihat syarat & ketentuan Giro Bisnis"
                aria-label="Persyaratan Giro Bisnis"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#52685F]">
              Nikmati manajemen arus kas usaha, 25 lembar bilyet giro digital gratis, dan jasa giro kompetitif. Formulir pengajuan akan terbuka di tab baru.
            </p>
            <div>
              <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                Nama Usaha / Perusahaan
              </label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Contoh: CV Karya Nusantara"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2DA] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                Setoran Awal Giro (Min. Rp 5.000.000)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={giroInitial}
                onChange={(e) => setGiroInitial(e.target.value.replace(/\D/g, ''))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2DA] text-sm font-semibold tabular-nums"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[5000000, 10000000, 25000000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setGiroInitial(String(val))}
                    className="px-2.5 py-1 rounded-lg bg-[#F4F8F6] hover:bg-[#E7F2EC] text-[11px] font-semibold text-[#064E3B] tabular-nums"
                  >
                    {formatIDR(val)}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[11px] text-[#52685F]">
              Lengkapi pengajuan melalui Google Form Giro yang terbuka setelah Anda melanjutkan.
            </p>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#043629]"
            >
              Lanjutkan ke Formulir Giro
            </button>
          </form>
          </div>
        </ScrollReveal>
      )}

      {/* DEPOSITO */}
      {tab === 'deposito' && (
        <ScrollReveal>
          <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            {state.deposits.length === 0 ? (
              <div className="p-8 rounded-3xl bg-white border border-[#DCE8E1] text-center text-sm text-[#52685F]">
                Belum ada deposito. Daftarkan deposito pertama Anda di panel sebelah.
              </div>
            ) : (
              state.deposits.map((deposit) => {
                const estimatedInterest =
                  deposit.principal * (deposit.interestRateAnnual / 100) * (deposit.tenorMonths / 12);
                return (
                  <div
                    key={deposit.id}
                    className="p-6 rounded-3xl bg-white border border-[#DCE8E1] space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#ECF5F1] text-[#064E3B] text-[10px] font-bold">
                          <Timer className="w-3 h-3" /> Aktif • {deposit.interestRateAnnual}% p.a.
                        </span>
                        <h3 className="text-lg font-bold text-[#0E2019] mt-1.5">
                          Deposito {deposit.tenorMonths} Bulan
                        </h3>
                        <p className="text-xs text-[#52685F]">
                          Jatuh tempo {new Date(`${deposit.maturityDate}T00:00:00`).toLocaleDateString('id-ID')}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[11px] text-[#52685F]">Pokok Deposito</p>
                        <p className="text-xl font-bold text-[#064E3B] tabular-nums">
                          {formatIDR(deposit.principal)}
                        </p>
                      </div>
                    </div>
                    <div className="flex justify-between border-t border-[#EEF4F0] pt-3 text-xs">
                      <span className="text-[#52685F]">Estimasi bunga saat jatuh tempo</span>
                      <span className="font-bold text-[#064E3B] tabular-nums">
                        {formatIDR(estimatedInterest)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form
            onSubmit={handleOpenDeposit}
            className="lg:col-span-5 bg-white rounded-3xl border border-[#DCE8E1] p-6 h-fit space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#064E3B]">Daftarkan Deposito Solvia</h3>
              <button
                type="button"
                onClick={() => setInfoProductId('deposito')}
                className="p-1.5 rounded-full bg-[#ECF5F1] text-[#064E3B] hover:bg-[#DCECE4] transition-colors"
                title="Lihat syarat & ketentuan Deposito"
                aria-label="Persyaratan Deposito"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#52685F]">
              Pilih nominal dan tenor deposito. Formulir pengajuan akan terbuka di tab baru.
            </p>
            <div>
              <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                Setoran Awal Deposito (Min. Rp 1.000.000)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value.replace(/\D/g, ''))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2DA] text-sm font-semibold tabular-nums"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[1000000, 5000000, 10000000, 25000000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setDepositAmount(String(val))}
                    className="px-2.5 py-1 rounded-lg bg-[#F4F8F6] hover:bg-[#E7F2EC] text-[11px] font-semibold text-[#064E3B] tabular-nums"
                  >
                    {formatIDR(val)}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C5249] mb-1">Tenor</label>
              <select
                value={depositTerm}
                onChange={(e) => {
                  const selectedTerm = DEPOSIT_TERMS.find(
                    (term) => term.months === Number(e.target.value)
                  );
                  if (selectedTerm) setDepositTerm(selectedTerm.months);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2DA] text-sm bg-white"
              >
                {DEPOSIT_TERMS.map((term) => (
                  <option key={term.months} value={term.months}>
                    {term.months} bulan • {term.interestRateAnnual}% p.a.
                  </option>
                ))}
              </select>
            </div>
            <p className="text-[11px] text-[#52685F]">
              Lengkapi pengajuan melalui Google Form Deposito yang terbuka setelah Anda melanjutkan.
            </p>
            <p className="text-[11px] text-[#7B5B20]">
              Tenor dan bunga yang ditampilkan masih berupa simulasi.
            </p>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#043629]"
            >
              Lanjutkan ke Formulir Deposito
            </button>
          </form>
          </div>
        </ScrollReveal>
      )}

      {/* PINJAMAN */}
      {tab === 'pinjaman' && (
        <ScrollReveal>
          <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white rounded-3xl border border-[#DCE8E1] p-6 space-y-5">
            <div className="flex items-center justify-between gap-2 text-[#064E3B]">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5" />
                <h3 className="text-sm font-bold">Kalkulator & Pengajuan Pinjaman Online</h3>
              </div>
              <button
                type="button"
                onClick={() => setInfoProductId('pinjaman')}
                className="p-1.5 rounded-full bg-[#ECF5F1] text-[#064E3B] hover:bg-[#DCECE4] transition-colors"
                title="Lihat syarat, ketentuan & asal modal Pinjaman"
                aria-label="Persyaratan Pinjaman"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3C5249] mb-1.5">
                Jenis Fasilitas Kredit
              </label>
              <select
                value={loanProduct}
                onChange={(e) => setLoanProduct(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2DA] text-sm bg-white"
              >
                <option>Solvia KTA Eksekutif</option>
                <option>Kredit Modal Usaha Solvia</option>
                <option>Pembiayaan Multiguna Zamrud</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-semibold text-[#3C5249]">Plafon Pinjaman</span>
                <span className="font-bold text-[#064E3B] tabular-nums">
                  {formatIDR(loanPrincipal)}
                </span>
              </div>
              <input
                type="range"
                min={5000000}
                max={150000000}
                step={5000000}
                value={loanPrincipal}
                onChange={(e) => setLoanPrincipal(Number(e.target.value))}
                className="w-full accent-[#064E3B]"
              />
              <div className="flex justify-between text-[10px] text-[#52685F] mt-1">
                <span>Rp 5 Jt</span>
                <span>Rp 150 Jt</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3C5249] mb-1.5">
                Tenor Cicilan
              </label>
              <div className="grid grid-cols-5 gap-2">
                {[3, 6, 12, 24, 36].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setLoanTenor(m)}
                    className={`py-2 rounded-xl text-xs font-semibold border ${
                      loanTenor === m
                        ? 'bg-[#064E3B] text-white border-[#064E3B]'
                        : 'border-[#D4E2DA] text-[#52685F]'
                    }`}
                  >
                    {m} Bln
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F4F9F6] border border-[#CBE0D5] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#52685F]">Suku Bunga Tetap</span>
                <span className="font-semibold text-[#0E2019]">{annualRate}% p.a. (0,8%/bln)</span>
              </div>
              <div className="flex justify-between text-sm pt-1 border-t border-[#D4E6DC]">
                <span className="font-bold text-[#0E2019]">Estimasi Angsuran / Bulan</span>
                <span className="font-bold text-[#064E3B] tabular-nums">
                  {formatIDR(estMonthlyInstallment)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => applyLoan(loanProduct, loanPrincipal, loanTenor, annualRate)}
              className="w-full py-3.5 rounded-2xl bg-[#064E3B] text-white text-sm font-semibold hover:bg-[#043629]"
            >
              Ajukan & Cairkan ke Rekening Utama
            </button>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <h3 className="text-sm font-bold text-[#0E2019]">Pinjaman Aktif Anda</h3>
            {state.loans.length === 0 ? (
              <div className="p-8 rounded-3xl bg-white border border-[#DCE8E1] text-center text-sm text-[#52685F]">
                Tidak ada fasilitas pinjaman aktif saat ini.
              </div>
            ) : (
              state.loans.map((loan) => (
                <div
                  key={loan.id}
                  className="p-6 rounded-3xl bg-white border border-[#DCE8E1] space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          loan.status === 'Lunas'
                            ? 'bg-[#ECF5F1] text-[#064E3B]'
                            : 'bg-[#FDF7E8] text-[#B08434]'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" /> {loan.status}
                      </span>
                      <h4 className="text-base font-bold text-[#0E2019] mt-1.5">{loan.productName}</h4>
                      <p className="text-xs text-[#52685F]">
                        Tenor {loan.paidMonths}/{loan.tenorMonths} bulan • Bunga {loan.interestRateAnnual}% p.a.
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-[#52685F]">Sisa Pokok</p>
                      <p className="text-lg font-bold text-[#0E2019] tabular-nums">
                        {formatIDR(loan.remainingPrincipal)}
                      </p>
                    </div>
                  </div>

                  <div className="h-2 rounded-full bg-[#EAF2ED] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#064E3B]"
                      style={{
                        width: `${Math.round((loan.paidMonths / loan.tenorMonths) * 100)}%`,
                      }}
                    />
                  </div>

                  {loan.status === 'Aktif' && (
                    <div className="flex items-center justify-between pt-2 border-t border-[#EEF4F0]">
                      <div className="text-xs">
                        <span className="text-[#52685F]">Cicilan Bulanan: </span>
                        <span className="font-bold text-[#064E3B] tabular-nums">
                          {formatIDR(loan.monthlyInstallment)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => payLoanInstallment(loan.id)}
                        className="px-4 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#043629]"
                      >
                        Bayar Cicilan
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
        </ScrollReveal>
      )}
      <ProductInfoModal productId={infoProductId} onClose={() => setInfoProductId(null)} />
    </div>
  );
};
