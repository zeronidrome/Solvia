import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Coins,
  Eye,
  EyeOff,
  Gamepad2,
  GraduationCap,
  HeartPulse,
  Landmark,
  Lock,
  Plus,
  QrCode,
  Send,
  Smartphone,
  Unlock,
  Wallet,
} from 'lucide-react';
import type { BankTransaction, NavSection } from '../types/banking';
import type { BillsSubTab } from './BillsView';
import { useSolvia } from '../context/SolviaContext';
import { formatDateTime, formatIDR, formatNumber } from '../utils/format';
import { BankCardVisual } from '../components/BankCardVisual';
import { ScrollReveal } from '../components/ScrollReveal';

interface DashboardViewProps {
  onNavigate: (tab: NavSection, billsSubTab?: BillsSubTab) => void;
  onSelectTransaction: (tx: BankTransaction) => void;
}

const MONTHLY_FLOW = [
  { label: 'Jun', income: 34, expense: 19 },
  { label: 'Jul', income: 39, expense: 23 },
  { label: 'Agu', income: 31, expense: 18 },
  { label: 'Sep', income: 44, expense: 25 },
  { label: 'Okt', income: 41, expense: 21 },
  { label: 'Nov', income: 49, expense: 26 },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNavigate,
  onSelectTransaction,
}) => {
  const { state, updateCardTheme, toggleCardFreeze, topUpBalanceDemo } = useSolvia();
  const [hideBalance, setHideBalance] = useState(false);

  const totalSavings = state.savingsPockets.reduce((sum, s) => sum + s.currentAmount, 0);
  const totalGiro = state.giroAccounts.reduce((sum, g) => sum + g.balance, 0);
  const totalLoan = state.loans
    .filter((l) => l.status === 'Aktif')
    .reduce((sum, l) => sum + l.remainingPrincipal, 0);

  const quickActions: {
    label: string;
    icon: React.ElementType;
    target: NavSection;
    billsSubTab?: BillsSubTab;
    accent?: boolean;
  }[] = [
    { label: 'Transfer', icon: Send, target: 'transfer', accent: true },
    { label: 'QRIS', icon: QrCode, target: 'transfer' },
    { label: 'E-Wallet', icon: Wallet, target: 'bills', billsSubTab: 'ewallet' },
    { label: 'Bayar UKT', icon: GraduationCap, target: 'bills', billsSubTab: 'ukt' },
    { label: 'Bayar BPJS', icon: HeartPulse, target: 'bills', billsSubTab: 'bpjs' },
    { label: 'Pulsa & PLN', icon: Smartphone, target: 'bills', billsSubTab: 'pulsa' },
    { label: 'Produk Bank', icon: Landmark, target: 'products' },
    { label: 'Solvia Play', icon: Gamepad2, target: 'play' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Row: Balance Hero + Card */}
      <ScrollReveal>
        <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#DCE8E1] p-6 sm:p-7 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#52685F]">
                  Rekening Utama • {state.customer.accountNumber}
                </p>
                <div className="flex items-center gap-3 mt-2">
                  <h2 className="text-3xl sm:text-4xl font-bold text-[#064E3B] tabular-nums tracking-tight">
                    {hideBalance ? 'Rp •••••••••' : formatIDR(state.customer.balance)}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setHideBalance((v) => !v)}
                    className="p-2 rounded-xl bg-[#F3F8F5] text-[#52685F] hover:text-[#064E3B] transition-colors"
                    aria-label={hideBalance ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
                  >
                    {hideBalance ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => topUpBalanceDemo(5000000)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#ECF5F1] text-[#064E3B] text-xs font-semibold hover:bg-[#DCECE4] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Isi Saldo +5 Jt
              </button>
            </div>

            {/* Quick Actions Grid */}
            <div className="mt-7 grid grid-cols-4 gap-2.5">
              {quickActions.map((act) => (
                <button
                  key={act.label}
                  type="button"
                  onClick={() => onNavigate(act.target, act.billsSubTab)}
                  className="group flex flex-col items-center gap-2 p-3 rounded-2xl border border-[#E6EFEA] bg-[#FAFDFB] hover:bg-[#ECF5F1] hover:border-[#BFD9CC] transition-all active:scale-95"
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                      act.accent
                        ? 'bg-[#064E3B] text-white'
                        : 'bg-white border border-[#DCE8E1] text-[#064E3B] group-hover:bg-[#064E3B] group-hover:text-white'
                    }`}
                  >
                    <act.icon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-semibold text-[#1B332A] text-center leading-tight">
                    {act.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Solvia Points Banner */}
          <div className="mt-6 p-4 rounded-2xl bg-[#F7FAF8] border border-[#DCE8E1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FDF7E8] border border-[#EBDAB0] text-[#B08434] flex items-center justify-center shrink-0">
                <Coins className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#0E2019]">
                  Solvia Poin Anda:{' '}
                  <span className="text-[#B08434] font-bold tabular-nums">
                    {formatNumber(state.customer.points)} Poin
                  </span>
                </p>
                <p className="text-[11px] text-[#52685F]">
                  Mainkan mini-game & tukar kupon diskon Shopee, ShopeeFood, Gojek, GoFood.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('play')}
              className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#043629] transition-colors"
            >
              Buka Solvia Play
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Solvia Card Panel */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#DCE8E1] p-5 sm:p-6 flex flex-col justify-between shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#52685F]">
              Kartu Debit Solvia
            </p>
            <div className="flex items-center gap-1.5">
              {(['emerald', 'gold', 'ivory'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => updateCardTheme(t)}
                  title={`Tema ${t}`}
                  className={`w-5 h-5 rounded-full border transition-transform ${
                    state.customer.cardTheme === t ? 'scale-110 ring-2 ring-[#064E3B]/40' : ''
                  } ${
                    t === 'emerald'
                      ? 'bg-[#064E3B] border-[#043629]'
                      : t === 'gold'
                      ? 'bg-[#3A301E] border-[#C29644]'
                      : 'bg-[#F5F8F6] border-[#B9CCC2]'
                  }`}
                />
              ))}
            </div>
          </div>

          <BankCardVisual
            holderName={state.customer.fullName}
            cardNumber={state.customer.cardNumber}
            expiry={state.customer.cardExpiry}
            cvv={state.customer.cardCvv}
            theme={state.customer.cardTheme}
            frozen={state.customer.cardFrozen}
          />

          <div className="mt-4 flex items-center justify-between gap-3 pt-3 border-t border-[#EEF4F0]">
            <div className="text-xs">
              <span className="text-[#52685F]">Limit Harian: </span>
              <span className="font-semibold text-[#0E2019] tabular-nums">
                {formatIDR(state.customer.dailyLimit)}
              </span>
            </div>
            <button
              type="button"
              onClick={toggleCardFreeze}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                state.customer.cardFrozen
                  ? 'bg-[#064E3B] text-white border-[#064E3B]'
                  : 'bg-[#F7FAF8] text-[#3C5249] border-[#DCE8E1] hover:bg-[#ECF5F1]'
              }`}
            >
              {state.customer.cardFrozen ? (
                <>
                  <Unlock className="w-3.5 h-3.5" /> Aktifkan Kartu
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" /> Bekukan Kartu
                </>
              )}
            </button>
          </div>
        </div>
        </div>
      </ScrollReveal>

      {/* Portfolio Summary Row */}
      <ScrollReveal>
        <div className="grid sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('products')}
          className="text-left p-5 rounded-3xl bg-white border border-[#DCE8E1] hover:border-[#064E3B]/40 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#52685F]">Tabungan Pekerja &amp; Pelajar</span>
            <Coins className="w-4 h-4 text-[#064E3B]" />
          </div>
          <p className="text-xl font-bold text-[#0E2019] mt-2 tabular-nums">
            {hideBalance ? 'Rp •••••••' : formatIDR(totalSavings)}
          </p>
          <p className="text-[11px] text-[#064E3B] font-medium mt-1">
            {state.savingsPockets.length} kantong aktif • Bunga 4,25%–5,25%
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('products')}
          className="text-left p-5 rounded-3xl bg-white border border-[#DCE8E1] hover:border-[#064E3B]/40 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#52685F]">Rekening Giro Bisnis</span>
            <Building2 className="w-4 h-4 text-[#064E3B]" />
          </div>
          <p className="text-xl font-bold text-[#0E2019] mt-2 tabular-nums">
            {hideBalance ? 'Rp •••••••' : formatIDR(totalGiro)}
          </p>
          <p className="text-[11px] text-[#52685F] mt-1">
            {state.giroAccounts.length} rekening giro aktif
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('products')}
          className="text-left p-5 rounded-3xl bg-white border border-[#DCE8E1] hover:border-[#064E3B]/40 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#52685F]">Sisa Kewajiban Pinjaman</span>
            <Landmark className="w-4 h-4 text-[#B08434]" />
          </div>
          <p className="text-xl font-bold text-[#0E2019] mt-2 tabular-nums">
            {hideBalance ? 'Rp •••••••' : formatIDR(totalLoan)}
          </p>
          <p className="text-[11px] text-[#B08434] font-medium mt-1">
            {state.loans.filter((l) => l.status === 'Aktif').length} fasilitas pinjaman aktif
          </p>
        </button>
        </div>
      </ScrollReveal>

      {/* Cashflow Chart + Recent Transactions */}
      <ScrollReveal>
        <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#DCE8E1] p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-bold text-[#0E2019]">Arus Kas Bulanan</h3>
              <p className="text-xs text-[#52685F]">Ringkasan pemasukan & pengeluaran (Juta Rp)</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-medium">
              <span className="inline-flex items-center gap-1.5 text-[#064E3B]">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#064E3B]" /> Masuk
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#B08434]">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#D4B06A]" /> Keluar
              </span>
            </div>
          </div>

          <div className="h-48 flex items-end justify-between gap-2 pt-4 border-b border-[#EEF4F0] pb-2">
            {MONTHLY_FLOW.map((m) => (
              <div key={m.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full flex items-end justify-center gap-1 h-36">
                  <div
                    className="w-3 sm:w-3.5 rounded-t-md bg-[#064E3B] transition-all"
                    style={{ height: `${(m.income / 55) * 100}%` }}
                    title={`Masuk: Rp ${m.income} Jt`}
                  />
                  <div
                    className="w-3 sm:w-3.5 rounded-t-md bg-[#D4B06A] transition-all"
                    style={{ height: `${(m.expense / 55) * 100}%` }}
                    title={`Keluar: Rp ${m.expense} Jt`}
                  />
                </div>
                <span className="text-[11px] font-medium text-[#52685F]">{m.label}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-[#52685F]">
            <span>Rasio Tabungan Bulan Ini</span>
            <span className="font-bold text-[#064E3B]">+46,9% Sehat</span>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#DCE8E1] p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#0E2019]">Mutasi Rekening Terbaru</h3>
              <p className="text-xs text-[#52685F]">Klik transaksi untuk melihat resi resmi</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-semibold text-[#064E3B] hover:underline inline-flex items-center gap-1"
            >
              Lihat Semua <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#F0F5F2]">
            {state.transactions.slice(0, 5).map((tx) => (
              <button
                key={tx.id}
                type="button"
                onClick={() => onSelectTransaction(tx)}
                className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAFDFB] px-2 -mx-2 rounded-xl transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      tx.direction === 'in'
                        ? 'bg-[#ECF5F1] text-[#064E3B]'
                        : 'bg-[#F6F8F7] text-[#3C5249]'
                    }`}
                  >
                    {tx.direction === 'in' ? (
                      <ArrowDownLeft className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-[#0E2019] truncate">
                      {tx.title}
                    </p>
                    <p className="text-[11px] text-[#52685F] truncate">
                      {tx.subtitle} • {formatDateTime(tx.timestamp)}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p
                    className={`text-xs sm:text-sm font-bold tabular-nums ${
                      tx.direction === 'in' ? 'text-[#064E3B]' : 'text-[#0E2019]'
                    }`}
                  >
                    {tx.amount === 0
                      ? 'Penukaran Poin'
                      : formatIDR(tx.direction === 'in' ? tx.amount : -tx.amount, true)}
                  </p>
                  {tx.metadata?.pointsEarned && (
                    <span className="text-[10px] font-semibold text-[#B08434]">
                      +{tx.metadata.pointsEarned} poin
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
      </ScrollReveal>
    </div>
  );
};
