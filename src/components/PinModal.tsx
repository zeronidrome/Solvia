import React, { useEffect, useState } from 'react';
import { Delete, Lock, ShieldCheck, X } from 'lucide-react';
import { useSolvia } from '../context/SolviaContext';

interface PinModalProps {
  open: boolean;
  title?: string;
  subtitle?: string;
  amountLabel?: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const PinModal: React.FC<PinModalProps> = ({
  open,
  title = 'Konfirmasi PIN Transaksi',
  subtitle = 'Masukkan 6 digit PIN Solvia Anda untuk melanjutkan transaksi.',
  amountLabel,
  onClose,
  onSuccess,
}) => {
  const { state } = useSolvia();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setPin('');
      setError('');
    }
  }, [open]);

  if (!open) return null;

  const handleDigit = (digit: string) => {
    if (pin.length >= 6) return;
    const next = pin + digit;
    setPin(next);
    setError('');
    if (next.length === 6) {
      setTimeout(() => {
        if (next === state.customer.pin) {
          onSuccess();
          setPin('');
        } else {
          setError('PIN transaksi tidak sesuai. (Demo default: 123456)');
          setPin('');
        }
      }, 150);
    }
  };

  const handleBackspace = () => {
    setPin((p) => p.slice(0, -1));
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#04241B]/55 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full sm:max-w-sm bg-white rounded-t-3xl sm:rounded-3xl border border-[#E1EAE5] shadow-2xl overflow-hidden pb-safe">
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-[#EEF4F0]">
          <div className="flex items-center gap-2 text-[#064E3B]">
            <Lock className="w-4 h-4" />
            <span className="text-sm font-semibold">{title}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-[#52685F] hover:bg-[#F2F6F4] transition-colors"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 pt-5 pb-6 text-center">
          {amountLabel && (
            <div className="mb-3 inline-flex flex-col items-center px-4 py-2 rounded-2xl bg-[#F4F9F6] border border-[#DCEAE2]">
              <span className="text-[11px] uppercase tracking-wider text-[#52685F]">Total Pembayaran</span>
              <span className="text-lg font-bold text-[#064E3B] tabular-nums">{amountLabel}</span>
            </div>
          )}
          <p className="text-xs text-[#52685F] mb-5">{subtitle}</p>

          <div className="flex items-center justify-center gap-3 mb-3">
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const filled = i < pin.length;
              return (
                <div
                  key={i}
                  className={`w-3.5 h-3.5 rounded-full transition-all duration-150 ${
                    filled
                      ? 'bg-[#064E3B] scale-110 ring-4 ring-[#064E3B]/15'
                      : 'bg-[#E1EAE5]'
                  }`}
                />
              );
            })}
          </div>

          {error ? (
            <p className="text-xs text-red-600 font-medium min-h-4 mb-3">{error}</p>
          ) : (
            <p className="text-[11px] text-[#6B8279] min-h-4 mb-3">
              PIN standar akun demo: <span className="font-mono-num font-semibold text-[#064E3B]">123456</span>
            </p>
          )}

          <div className="grid grid-cols-3 gap-2.5 max-w-[260px] mx-auto">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleDigit(d)}
                className="h-12 rounded-2xl bg-[#F7FAF8] hover:bg-[#EAF3EE] active:scale-95 text-lg font-semibold text-[#0E2019] border border-[#E6EFEA] transition-all"
              >
                {d}
              </button>
            ))}
            <div className="h-12 flex items-center justify-center text-[#064E3B]/50">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <button
              type="button"
              onClick={() => handleDigit('0')}
              className="h-12 rounded-2xl bg-[#F7FAF8] hover:bg-[#EAF3EE] active:scale-95 text-lg font-semibold text-[#0E2019] border border-[#E6EFEA] transition-all"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              className="h-12 rounded-2xl bg-[#F7FAF8] hover:bg-[#EAF3EE] active:scale-95 flex items-center justify-center text-[#52685F] border border-[#E6EFEA] transition-all"
              aria-label="Hapus digit"
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
