import React, { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, FileText, Search } from 'lucide-react';
import type { BankTransaction, TransactionCategory } from '../types/banking';
import { useSolvia } from '../context/SolviaContext';
import { formatDateTime, formatIDR } from '../utils/format';
import { ScrollReveal } from '../components/ScrollReveal';

interface HistoryViewProps {
  onSelectTransaction: (tx: BankTransaction) => void;
}

const CATEGORIES: { id: 'all' | TransactionCategory; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'transfer', label: 'Transfer' },
  { id: 'pulsa', label: 'Pulsa & Data' },
  { id: 'pln', label: 'Listrik PLN' },
  { id: 'ukt', label: 'UKT Kuliah' },
  { id: 'ewallet', label: 'E-Wallet' },
  { id: 'bpjs', label: 'BPJS' },
  { id: 'qris', label: 'QRIS' },
  { id: 'tabungan', label: 'Tabungan' },
  { id: 'giro', label: 'Giro' },
  { id: 'deposito', label: 'Deposito' },
  { id: 'pinjaman', label: 'Pinjaman' },
  { id: 'reward', label: 'Reward' },
];

export const HistoryView: React.FC<HistoryViewProps> = ({ onSelectTransaction }) => {
  const { state } = useSolvia();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | TransactionCategory>('all');
  const [direction, setDirection] = useState<'all' | 'in' | 'out'>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.transactions.filter((tx) => {
      if (category !== 'all' && tx.category !== category) return false;
      if (direction !== 'all' && tx.direction !== direction) return false;
      if (!q) return true;
      return (
        tx.title.toLowerCase().includes(q) ||
        tx.subtitle.toLowerCase().includes(q) ||
        tx.referenceNo.toLowerCase().includes(q)
      );
    });
  }, [state.transactions, search, category, direction]);

  const totalIn = filtered
    .filter((t) => t.direction === 'in')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalOut = filtered
    .filter((t) => t.direction === 'out')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6">
      <ScrollReveal>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-brand text-2xl font-semibold text-[#08291E]">
            Riwayat Transaksi & Mutasi
          </h2>
          <p className="text-xs text-[#52685F] mt-0.5">
            Catatan mutasi lengkap seluruh rekening, tagihan, dan penukaran kupon Anda.
          </p>
        </div>

        <div className="flex gap-2">
          {(['all', 'in', 'out'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDirection(d)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                direction === d
                  ? 'bg-[#064E3B] text-white border-[#064E3B]'
                  : 'bg-white text-[#52685F] border-[#DCE8E1]'
              }`}
            >
              {d === 'all' ? 'Semua Arus' : d === 'in' ? 'Dana Masuk' : 'Dana Keluar'}
            </button>
          ))}
        </div>
        </div>
      </ScrollReveal>

      {/* Totals */}
      <ScrollReveal>
        <div className="grid sm:grid-cols-2 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-[#DCE8E1] flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-[#52685F]">Total Dana Masuk (Terfilter)</p>
            <p className="text-xl font-bold text-[#064E3B] mt-1 tabular-nums">{formatIDR(totalIn)}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#ECF5F1] text-[#064E3B] flex items-center justify-center">
            <ArrowDownLeft className="w-5 h-5" />
          </div>
        </div>
        <div className="p-5 rounded-3xl bg-white border border-[#DCE8E1] flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-[#52685F]">Total Dana Keluar (Terfilter)</p>
            <p className="text-xl font-bold text-[#0E2019] mt-1 tabular-nums">{formatIDR(totalOut)}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#F6F8F7] text-[#3C5249] flex items-center justify-center">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>
        </div>
      </ScrollReveal>

      {/* Filters */}
      <ScrollReveal>
        <div className="bg-white rounded-3xl border border-[#DCE8E1] p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#52685F] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari transaksi, nama merchant, nomor HP, atau kode referensi SLV..."
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-[#D4E2DA] text-sm focus:outline-none focus:border-[#064E3B]"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                category === cat.id
                  ? 'bg-[#064E3B] text-white'
                  : 'bg-[#F4F8F6] text-[#52685F] hover:text-[#0E2019]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="divide-y divide-[#F0F5F2]">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-[#52685F]">
              <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm font-medium">Tidak ada transaksi yang sesuai filter</p>
            </div>
          ) : (
            filtered.map((tx) => (
              <button
                key={tx.id}
                type="button"
                onClick={() => onSelectTransaction(tx)}
                className="w-full py-4 flex items-center justify-between gap-4 text-left hover:bg-[#FAFDFB] px-2 -mx-2 rounded-xl transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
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
                    <p className="text-sm font-semibold text-[#0E2019] truncate">{tx.title}</p>
                    <p className="text-xs text-[#52685F] truncate">
                      {tx.subtitle} • {formatDateTime(tx.timestamp)}
                    </p>
                    <p className="text-[10px] font-mono-num text-[#7B9188] mt-0.5">
                      Ref: {tx.referenceNo}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p
                    className={`text-sm font-bold tabular-nums ${
                      tx.direction === 'in' ? 'text-[#064E3B]' : 'text-[#0E2019]'
                    }`}
                  >
                    {tx.amount === 0
                      ? 'Poin Solvia'
                      : formatIDR(tx.direction === 'in' ? tx.amount : -tx.amount, true)}
                  </p>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#ECF5F1] text-[#064E3B] text-[10px] font-semibold">
                    {tx.status}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
      </ScrollReveal>
    </div>
  );
};
