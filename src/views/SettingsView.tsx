import React, { useState } from 'react';
import {
  CheckCircle2,
  Fingerprint,
  Lock,
  LogOut,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Unlock,
} from 'lucide-react';
import { useSolvia } from '../context/SolviaContext';
import { formatIDR } from '../utils/format';
import { BankCardVisual } from '../components/BankCardVisual';
import { ScrollReveal } from '../components/ScrollReveal';

export const SettingsView: React.FC = () => {
  const {
    state,
    updateCardTheme,
    toggleCardFreeze,
    updateDailyLimit,
    updatePin,
    toggleBiometric,
    resetDemoData,
    logout,
    notify,
  } = useSolvia();

  const [newPin, setNewPin] = useState('');

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(newPin)) {
      notify('error', 'PIN harus 6 digit angka');
      return;
    }
    updatePin(newPin);
    setNewPin('');
  };

  return (
    <div className="space-y-6">
      <ScrollReveal>
        <div>
        <h2 className="font-serif-brand text-2xl font-semibold text-[#08291E]">
          Profil, Kartu & Keamanan
        </h2>
        <p className="text-xs text-[#52685F] mt-0.5">
          Kelola data nasabah terverifikasi, personalisasi kartu debit, dan keamanan akun.
        </p>
        </div>
      </ScrollReveal>

      <ScrollReveal>
        <div className="grid lg:grid-cols-12 gap-6">
        {/* Profile Info */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-[#DCE8E1] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#064E3B] text-white font-bold flex items-center justify-center text-base">
                {state.customer.fullName
                  .split(' ')
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()}
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0E2019]">{state.customer.fullName}</h3>
                <p className="text-xs text-[#52685F]">{state.customer.email}</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#ECF5F1] text-[#064E3B] text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" /> {state.customer.kycStatus}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-[#F7FAF8] border border-[#E3ECE7] space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[#52685F]">Nomor Rekening</span>
              <span className="font-mono-num font-bold text-[#064E3B]">
                {state.customer.accountNumber}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52685F]">Nomor Ponsel</span>
              <span className="font-mono-num font-semibold text-[#0E2019]">{state.customer.phone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52685F]">NIK e-KTP</span>
              <span className="font-mono-num font-semibold text-[#0E2019]">
                {state.customer.nik.slice(0, 6)}••••••{state.customer.nik.slice(-4)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52685F]">Domisili & Profesi</span>
              <span className="font-semibold text-[#0E2019]">
                {state.customer.city} • {state.customer.occupation}
              </span>
            </div>
          </div>

          <form onSubmit={handleSavePin} className="space-y-3 pt-2 border-t border-[#EEF4F0]">
            <label className="flex items-center gap-2 text-xs font-bold text-[#0E2019]">
              <ShieldCheck className="w-4 h-4 text-[#064E3B]" />
              Perbarui PIN Transaksi (6 Digit)
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                placeholder="Masukkan PIN baru"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#D4E2DA] text-sm font-mono-num tracking-widest"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#064E3B] text-white text-xs font-semibold"
              >
                Simpan PIN
              </button>
            </div>
          </form>

          <div className="flex items-center justify-between pt-2 border-t border-[#EEF4F0]">
            <div className="flex items-center gap-2.5">
              <Fingerprint className="w-5 h-5 text-[#064E3B]" />
              <div>
                <p className="text-xs font-semibold text-[#0E2019]">
                  Biometrik Perangkat (Face ID / Sidik Jari)
                </p>
                <p className="text-[11px] text-[#52685F]">Aktif untuk perangkat Android & iOS</p>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleBiometric}
              className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                state.customer.biometricEnabled ? 'bg-[#064E3B]' : 'bg-[#CBD8D1]'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  state.customer.biometricEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Card & App Controls */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-3xl border border-[#DCE8E1] p-6 space-y-4">
            <BankCardVisual
              holderName={state.customer.fullName}
              cardNumber={state.customer.cardNumber}
              expiry={state.customer.cardExpiry}
              cvv={state.customer.cardCvv}
              theme={state.customer.cardTheme}
              frozen={state.customer.cardFrozen}
            />

            <div>
              <p className="text-xs font-semibold text-[#3C5249] mb-2">Pilih Desain Kartu</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'emerald' as const, label: 'Emerald Royal' },
                  { id: 'gold' as const, label: 'Obsidian Gold' },
                  { id: 'ivory' as const, label: 'Alabaster Ivory' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => updateCardTheme(t.id)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                      state.customer.cardTheme === t.id
                        ? 'bg-[#ECF5F1] border-[#064E3B] text-[#064E3B]'
                        : 'border-[#DCE8E1] text-[#52685F]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-[#3C5249] inline-flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5" /> Limit Transfer Harian
                </span>
                <span className="font-bold text-[#064E3B] tabular-nums">
                  {formatIDR(state.customer.dailyLimit)}
                </span>
              </div>
              <input
                type="range"
                min={10000000}
                max={250000000}
                step={10000000}
                value={state.customer.dailyLimit}
                onChange={(e) => updateDailyLimit(Number(e.target.value))}
                className="w-full accent-[#064E3B]"
              />
            </div>

            <div className="grid sm:grid-cols-3 gap-2.5 pt-2 border-t border-[#EEF4F0]">
              <button
                type="button"
                onClick={toggleCardFreeze}
                className="py-2.5 px-3 rounded-xl border border-[#D4E2DA] text-xs font-semibold text-[#0E2019] hover:bg-[#F7FAF8] inline-flex items-center justify-center gap-1.5"
              >
                {state.customer.cardFrozen ? (
                  <>
                    <Unlock className="w-3.5 h-3.5 text-[#064E3B]" /> Buka Kartu
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5 text-[#B08434]" /> Bekukan
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={resetDemoData}
                className="py-2.5 px-3 rounded-xl border border-[#D4E2DA] text-xs font-semibold text-[#0E2019] hover:bg-[#F7FAF8] inline-flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#064E3B]" /> Reset Demo
              </button>
              <button
                type="button"
                onClick={logout}
                className="py-2.5 px-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-100 inline-flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" /> Keluar
              </button>
            </div>
          </div>
        </div>
      </div>
      </ScrollReveal>
    </div>
  );
};
