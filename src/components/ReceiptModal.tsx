import React, { useState } from 'react';
import { Check, CheckCircle2, Copy, Printer, X } from 'lucide-react';
import type { BankTransaction } from '../types/banking';
import { formatDateTime, formatIDR } from '../utils/format';
import { SolviaLogo } from './SolviaLogo';

interface ReceiptModalProps {
  transaction: BankTransaction | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ transaction, onClose }) => {
  const [copiedToken, setCopiedToken] = useState(false);
  if (!transaction) return null;

  const copyToken = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#04241B]/55 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl border border-[#E1EAE5] shadow-2xl overflow-hidden pb-safe">
        <div className="flex items-center justify-between px-6 py-4 bg-[#064E3B] text-white">
          <div className="flex items-center gap-2.5">
            <img src="/images/solvia-mark.png" alt="Solvia" className="w-7 h-7 object-contain" />
            <div>
              <p className="text-xs font-medium text-[#E8D5A9] tracking-wider uppercase">Resi Transaksi Resmi</p>
              <p className="text-sm font-semibold">Bank Solvia</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            aria-label="Tutup resi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-[#ECF5F1] text-[#064E3B] flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECF5F1] text-[#064E3B]">
              {transaction.status}
            </span>
            <h3 className="text-base font-semibold text-[#0E2019] mt-2">{transaction.title}</h3>
            <p className="text-xs text-[#52685F] mt-0.5">{transaction.subtitle}</p>
            {transaction.amount > 0 && (
              <p className="text-2xl font-bold text-[#064E3B] mt-3 tabular-nums">
                {formatIDR(transaction.amount)}
              </p>
            )}
          </div>

          {transaction.metadata?.plnToken && (
            <div className="p-4 rounded-2xl bg-[#F4F9F6] border border-[#CBE0D5] text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#52685F]">
                Nomor Token / Stroom PLN
              </p>
              <p className="text-lg font-mono-num font-bold text-[#064E3B] tracking-widest mt-1">
                {transaction.metadata.plnToken}
              </p>
              <div className="flex items-center justify-center gap-3 mt-2.5">
                {transaction.metadata.kwhAmount && (
                  <span className="text-xs text-[#52685F]">Estimasi: {transaction.metadata.kwhAmount}</span>
                )}
                <button
                  type="button"
                  onClick={() => copyToken(transaction.metadata!.plnToken!)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#064E3B] hover:underline"
                >
                  {copiedToken ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedToken ? 'Tersalin' : 'Salin Token'}
                </button>
              </div>
            </div>
          )}

          <div className="border-t border-dashed border-[#D6E2DC] pt-4 space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[#52685F]">Nomor Referensi</span>
              <span className="font-mono-num font-medium text-[#0E2019]">{transaction.referenceNo}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52685F]">Waktu Transaksi</span>
              <span className="font-medium text-[#0E2019]">{formatDateTime(transaction.timestamp)}</span>
            </div>
            {transaction.adminFee > 0 && (
              <div className="flex justify-between">
                <span className="text-[#52685F]">Biaya Admin</span>
                <span className="font-medium text-[#0E2019] tabular-nums">{formatIDR(transaction.adminFee)}</span>
              </div>
            )}
            {transaction.metadata?.note && (
              <div className="flex justify-between gap-4">
                <span className="text-[#52685F] shrink-0">Catatan</span>
                <span className="font-medium text-[#0E2019] text-right">{transaction.metadata.note}</span>
              </div>
            )}
            {transaction.metadata?.pointsEarned && (
              <div className="flex justify-between">
                <span className="text-[#52685F]">Reward Solvia Poin</span>
                <span className="font-semibold text-[#B08434]">+{transaction.metadata.pointsEarned} Poin</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#EEF4F0]">
            <SolviaLogo variant="horizontal" size="sm" />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D8E5DF] text-xs font-semibold text-[#0E2019] hover:bg-[#F4F8F6] transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                Cetak
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#053D2E] transition-colors"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
