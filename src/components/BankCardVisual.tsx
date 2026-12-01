import React, { useState } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck, Wifi } from 'lucide-react';
import type { CardTheme } from '../types/banking';
import { maskCardNumber } from '../utils/format';

interface BankCardVisualProps {
  holderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  theme: CardTheme;
  frozen: boolean;
  compact?: boolean;
}

export const BankCardVisual: React.FC<BankCardVisualProps> = ({
  holderName,
  cardNumber,
  expiry,
  cvv,
  theme,
  frozen,
  compact = false,
}) => {
  const [reveal, setReveal] = useState(false);

  const isIvory = theme === 'ivory';
  const bgClass =
    theme === 'emerald'
      ? 'solvia-emerald-card text-white border-[#0E6D53]/40'
      : theme === 'gold'
      ? 'solvia-gold-card text-[#F9F3E6] border-[#C29644]/40'
      : 'solvia-ivory-card text-[#064E3B] border-[#D4E2DA]';

  return (
    <div
      className={`relative isolate rounded-3xl border shadow-lg overflow-hidden select-none transition-all ${bgClass} ${
        compact ? 'p-5' : 'p-6'
      }`}
    >
      {/* Subtle architectural line pattern */}
      <svg
        className={`absolute inset-0 w-full h-full pointer-events-none ${
          isIvory ? 'opacity-[0.06] text-[#064E3B]' : 'opacity-[0.08] text-white'
        }`}
        viewBox="0 0 400 240"
        fill="none"
        preserveAspectRatio="none"
      >
        <circle cx="340" cy="40" r="110" stroke="currentColor" strokeWidth="1" />
        <circle cx="340" cy="40" r="150" stroke="currentColor" strokeWidth="0.75" />
        <path d="M-20 200 C 120 140, 240 240, 420 120" stroke="currentColor" strokeWidth="1" />
      </svg>

      {!frozen && <div className="solvia-card-shimmer" aria-hidden="true" />}

      {frozen && (
        <div className="absolute inset-0 z-20 bg-[#041E17]/75 backdrop-blur-[2px] flex flex-col items-center justify-center text-white p-4 text-center">
          <Lock className="w-7 h-7 text-[#E8D5A9] mb-2" />
          <p className="text-sm font-semibold tracking-wide">Kartu Dibekukan Sementara</p>
          <p className="text-[11px] text-white/75 mt-1">Aktifkan kembali melalui menu Pengaturan Kartu</p>
        </div>
      )}

      <div className="relative z-10 flex items-start justify-between">
        <div className="flex items-center gap-2.5">
          <img src="/images/solvia-mark.png" alt="Solvia" className="w-8 h-8 object-contain" />
          <div>
            <p
              className={`font-serif-brand text-sm font-semibold tracking-[0.18em] ${
                isIvory ? 'text-[#064E3B]' : 'text-white'
              }`}
            >
              SOLVIA
            </p>
            <p
              className={`text-[9px] uppercase tracking-[0.2em] ${
                isIvory ? 'text-[#A67C2E]' : 'text-[#E8D5A9]'
              }`}
            >
              Private Debit
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Wifi className={`w-4 h-4 rotate-90 ${isIvory ? 'text-[#064E3B]/60' : 'text-white/70'}`} />
          <button
            type="button"
            onClick={() => setReveal((r) => !r)}
            className={`p-1.5 rounded-full transition-colors ${
              isIvory ? 'hover:bg-[#064E3B]/10 text-[#064E3B]' : 'hover:bg-white/10 text-white/85'
            }`}
            title={reveal ? 'Sembunyikan nomor kartu' : 'Tampilkan nomor kartu'}
          >
            {reveal ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* EMV Chip */}
      <div className="relative z-10 mt-6 mb-4 flex items-center gap-3">
        <div
          className={`w-10 h-7 rounded-md border flex items-center justify-center ${
            isIvory
              ? 'bg-[#E6D1A2]/50 border-[#C29644]/50'
              : 'bg-gradient-to-br from-[#E5C98B] to-[#B78936] border-[#F6E6BE]/40'
          }`}
        >
          <div className="w-6 h-4 border border-black/15 rounded-[2px]" />
        </div>
        <span
          className={`text-[10px] uppercase tracking-[0.18em] ${
            isIvory ? 'text-[#52685F]' : 'text-white/65'
          }`}
        >
          Green like a gold
        </span>
      </div>

      <p className="relative z-10 font-mono-num text-base sm:text-lg tracking-[0.16em] font-medium tabular-nums">
        {reveal ? cardNumber : maskCardNumber(cardNumber)}
      </p>

      <div className="relative z-10 mt-5 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p
            className={`text-[9px] uppercase tracking-wider ${
              isIvory ? 'text-[#52685F]' : 'text-white/60'
            }`}
          >
            Pemegang Kartu
          </p>
          <p className="text-xs sm:text-sm font-semibold tracking-wide uppercase truncate mt-0.5">
            {holderName}
          </p>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <div>
            <p
              className={`text-[9px] uppercase tracking-wider ${
                isIvory ? 'text-[#52685F]' : 'text-white/60'
              }`}
            >
              Berlaku
            </p>
            <p className="text-xs font-mono-num font-medium mt-0.5">{expiry}</p>
          </div>
          <div>
            <p
              className={`text-[9px] uppercase tracking-wider ${
                isIvory ? 'text-[#52685F]' : 'text-white/60'
              }`}
            >
              CVV
            </p>
            <p className="text-xs font-mono-num font-medium mt-0.5">{reveal ? cvv : '•••'}</p>
          </div>
          <ShieldCheck className={`w-5 h-5 ${isIvory ? 'text-[#064E3B]' : 'text-[#E8D5A9]'}`} />
        </div>
      </div>
    </div>
  );
};
