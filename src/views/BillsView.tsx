import React, { useState } from 'react';
import { CheckCircle2, Coins, Search, Smartphone, Zap } from 'lucide-react';
import { PLN_TOKENS, PULSA_PACKAGES } from '../data/seedData';
import type { BankTransaction } from '../types/banking';
import { useSolvia } from '../context/SolviaContext';
import { detectOperator, formatIDR } from '../utils/format';
import { PinModal } from '../components/PinModal';
import { ScrollReveal } from '../components/ScrollReveal';

interface BillsViewProps {
  onReceipt: (tx: BankTransaction) => void;
}

export const BillsView: React.FC<BillsViewProps> = ({ onReceipt }) => {
  const { state, buyPulsa, buyPlnToken, payPlnPostpaid, notify } = useSolvia();
  const [tab, setTab] = useState<'pulsa' | 'pln'>('pulsa');

  // Pulsa state
  const [phone, setPhone] = useState(state.customer.phone);
  const [selectedPulsaId, setSelectedPulsaId] = useState(PULSA_PACKAGES[3].id);

  // PLN state
  const [plnMode, setPlnMode] = useState<'token' | 'postpaid'>('token');
  const [meterId, setMeterId] = useState('539182047712');
  const [selectedTokenId, setSelectedTokenId] = useState(PLN_TOKENS[2].id);
  const [postpaidChecked, setPostpaidChecked] = useState<{
    meterId: string;
    name: string;
    tariff: string;
    amount: number;
  } | null>(null);

  const [pinOpen, setPinOpen] = useState(false);

  const operator = detectOperator(phone);
  const selectedPulsa = PULSA_PACKAGES.find((p) => p.id === selectedPulsaId) ?? PULSA_PACKAGES[0];
  const selectedToken = PLN_TOKENS.find((t) => t.id === selectedTokenId) ?? PLN_TOKENS[0];

  const handleCheckPostpaid = () => {
    const clean = meterId.replace(/\D/g, '');
    if (clean.length < 11) {
      notify('error', 'ID Pelanggan tidak valid', 'Masukkan 11–12 digit ID Pelanggan PLN.');
      return;
    }
    const seed = Number(clean.slice(-3)) || 320;
    const simulatedAmount = 185000 + (seed % 7) * 42500;
    setPostpaidChecked({
      meterId: clean,
      name: state.customer.fullName.toUpperCase(),
      tariff: 'R1M / 2200 VA',
      amount: simulatedAmount,
    });
  };

  const handleOpenPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'pulsa') {
      if (phone.replace(/\D/g, '').length < 10) {
        notify('error', 'Nomor HP belum lengkap');
        return;
      }
      setPinOpen(true);
      return;
    }

    if (meterId.replace(/\D/g, '').length < 11) {
      notify('error', 'ID Meter PLN harus 11–12 digit');
      return;
    }
    if (plnMode === 'postpaid' && !postpaidChecked) {
      notify('error', 'Cek tagihan terlebih dahulu');
      return;
    }
    setPinOpen(true);
  };

  const handleConfirm = () => {
    setPinOpen(false);
    if (tab === 'pulsa') {
      const tx = buyPulsa(
        phone.replace(/\D/g, ''),
        operator?.name || 'Seluler',
        selectedPulsa.label,
        selectedPulsa.price,
        selectedPulsa.points
      );
      if (tx) onReceipt(tx);
      return;
    }

    if (plnMode === 'token') {
      const tx = buyPlnToken(
        meterId.replace(/\D/g, ''),
        selectedToken.nominal,
        selectedToken.price,
        selectedToken.estKwh,
        selectedToken.points
      );
      if (tx) onReceipt(tx);
    } else if (postpaidChecked) {
      const tx = payPlnPostpaid(
        postpaidChecked.meterId,
        postpaidChecked.name,
        postpaidChecked.amount
      );
      if (tx) {
        onReceipt(tx);
        setPostpaidChecked(null);
      }
    }
  };

  const pinAmount =
    tab === 'pulsa'
      ? selectedPulsa.price
      : plnMode === 'token'
      ? selectedToken.price
      : (postpaidChecked?.amount ?? 0) + 2500;

  return (
    <div className="space-y-6">
      <ScrollReveal>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-brand text-2xl font-semibold text-[#08291E]">
            Isi Pulsa & Listrik Rumah PLN
          </h2>
          <p className="text-xs text-[#52685F] mt-0.5">
            Pembelian kebutuhan harian instan 24 jam dengan bonus Solvia Poin di setiap transaksi.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-2xl bg-white border border-[#DCE8E1] self-start">
          <button
            type="button"
            onClick={() => setTab('pulsa')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              tab === 'pulsa' ? 'bg-[#064E3B] text-white' : 'text-[#52685F]'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" /> Pulsa & Data
          </button>
          <button
            type="button"
            onClick={() => setTab('pln')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              tab === 'pln' ? 'bg-[#064E3B] text-white' : 'text-[#52685F]'
            }`}
          >
            <Zap className="w-3.5 h-3.5" /> Listrik PLN
          </button>
        </div>
        </div>
      </ScrollReveal>

      <ScrollReveal>
        <form onSubmit={handleOpenPin} className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-3xl border border-[#DCE8E1] p-6 space-y-5">
          {tab === 'pulsa' ? (
            <>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-[#3C5249]">Nomor Handphone</label>
                  <button
                    type="button"
                    onClick={() => setPhone(state.customer.phone)}
                    className="text-[11px] font-semibold text-[#064E3B] hover:underline"
                  >
                    Gunakan Nomor Saya
                  </button>
                </div>
                <div className="relative">
                  <input
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="0812xxxxxxxx"
                    className="w-full px-4 py-3.5 rounded-xl border border-[#D4E2DA] text-base font-mono-num font-medium focus:outline-none focus:border-[#064E3B]"
                  />
                  {operator && (
                    <span
                      className="absolute right-3 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg text-[11px] font-bold text-white"
                      style={{ backgroundColor: operator.color }}
                    >
                      {operator.name}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#3C5249] mb-2.5">
                  Pilih Nominal Pulsa & Paket Data
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {PULSA_PACKAGES.map((pkg) => {
                    const active = pkg.id === selectedPulsaId;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => setSelectedPulsaId(pkg.id)}
                        className={`p-3.5 rounded-2xl border text-left transition-all ${
                          active
                            ? 'bg-[#ECF5F1] border-[#064E3B] ring-1 ring-[#064E3B]'
                            : 'border-[#E2ECE6] hover:bg-[#FAFDFB]'
                        }`}
                      >
                        <p className="text-xs font-bold text-[#0E2019]">{pkg.label}</p>
                        <p className="text-sm font-bold text-[#064E3B] mt-1.5 tabular-nums">
                          {formatIDR(pkg.price)}
                        </p>
                        <p className="text-[10px] font-semibold text-[#B08434] mt-1">
                          +{pkg.points} Poin
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#F4F8F6] border border-[#E2ECE6] max-w-sm">
                <button
                  type="button"
                  onClick={() => setPlnMode('token')}
                  className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                    plnMode === 'token' ? 'bg-white text-[#064E3B] shadow-xs' : 'text-[#52685F]'
                  }`}
                >
                  Token Listrik Prabayar
                </button>
                <button
                  type="button"
                  onClick={() => setPlnMode('postpaid')}
                  className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                    plnMode === 'postpaid' ? 'bg-white text-[#064E3B] shadow-xs' : 'text-[#52685F]'
                  }`}
                >
                  Tagihan Pascabayar
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1.5">
                  ID Pelanggan / Nomor Meter PLN
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={12}
                    value={meterId}
                    onChange={(e) => {
                      setMeterId(e.target.value.replace(/\D/g, ''));
                      setPostpaidChecked(null);
                    }}
                    placeholder="539182047712"
                    className="flex-1 px-4 py-3 rounded-xl border border-[#D4E2DA] text-base font-mono-num focus:outline-none focus:border-[#064E3B]"
                  />
                  {plnMode === 'postpaid' && (
                    <button
                      type="button"
                      onClick={handleCheckPostpaid}
                      className="px-4 py-3 rounded-xl bg-[#ECF5F1] text-[#064E3B] text-xs font-semibold hover:bg-[#DCECE4] inline-flex items-center gap-1.5"
                    >
                      <Search className="w-3.5 h-3.5" /> Cek Tagihan
                    </button>
                  )}
                </div>
              </div>

              {plnMode === 'token' ? (
                <div>
                  <p className="text-xs font-semibold text-[#3C5249] mb-2.5">
                    Pilih Nominal Token Listrik
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {PLN_TOKENS.map((t) => {
                      const active = t.id === selectedTokenId;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setSelectedTokenId(t.id)}
                          className={`p-4 rounded-2xl border text-left transition-all ${
                            active
                              ? 'bg-[#ECF5F1] border-[#064E3B] ring-1 ring-[#064E3B]'
                              : 'border-[#E2ECE6] hover:bg-[#FAFDFB]'
                          }`}
                        >
                          <p className="text-sm font-bold text-[#0E2019] tabular-nums">
                            {formatIDR(t.nominal)}
                          </p>
                          <p className="text-xs text-[#52685F] mt-0.5">Estimasi {t.estKwh}</p>
                          <div className="mt-2 flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#064E3B] tabular-nums">
                              {formatIDR(t.price)}
                            </span>
                            <span className="text-[10px] font-semibold text-[#B08434]">
                              +{t.points} poin
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : postpaidChecked ? (
                <div className="p-4 rounded-2xl bg-[#F4F9F6] border border-[#CBE0D5] space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-[#064E3B] font-bold">
                    <CheckCircle2 className="w-4 h-4" /> Tagihan Listrik Ditemukan
                  </div>
                  <div className="flex justify-between pt-1">
                    <span className="text-[#52685F]">Nama Pelanggan</span>
                    <span className="font-semibold text-[#0E2019]">{postpaidChecked.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52685F]">Tarif / Daya</span>
                    <span className="font-semibold text-[#0E2019]">{postpaidChecked.tariff}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52685F]">Tagihan Bulan Berjalan</span>
                    <span className="font-bold text-[#064E3B] tabular-nums">
                      {formatIDR(postpaidChecked.amount)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-[#FAFDFB] border border-[#E2ECE6] text-xs text-[#52685F]">
                  Klik tombol <strong>Cek Tagihan</strong> untuk menampilkan rincian rekening listrik rumah Anda.
                </div>
              )}
            </>
          )}
        </div>

        {/* Payment Summary */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-[#DCE8E1] p-6 h-fit space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#52685F]">
            Ringkasan Pembayaran
          </p>

          <div className="p-4 rounded-2xl bg-[#F7FAF8] border border-[#E3ECE7] space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[#52685F]">Saldo Utama</span>
              <span className="font-bold text-[#064E3B] tabular-nums">
                {formatIDR(state.customer.balance)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52685F]">Produk</span>
              <span className="font-semibold text-[#0E2019] text-right">
                {tab === 'pulsa'
                  ? selectedPulsa.label
                  : plnMode === 'token'
                  ? `Token ${formatIDR(selectedToken.nominal)}`
                  : 'PLN Pascabayar'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52685F]">Bonus Reward</span>
              <span className="font-semibold text-[#B08434] inline-flex items-center gap-1">
                <Coins className="w-3.5 h-3.5" />+
                {tab === 'pulsa'
                  ? selectedPulsa.points
                  : plnMode === 'token'
                  ? selectedToken.points
                  : 60}{' '}
                Poin
              </span>
            </div>
            <div className="pt-2.5 border-t border-[#DCE8E1] flex justify-between text-sm">
              <span className="font-bold text-[#0E2019]">Total Bayar</span>
              <span className="font-bold text-[#064E3B] tabular-nums">{formatIDR(pinAmount)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={tab === 'pln' && plnMode === 'postpaid' && !postpaidChecked}
            className="w-full py-3.5 rounded-2xl bg-[#064E3B] text-white text-sm font-semibold hover:bg-[#043629] disabled:opacity-50 transition-colors"
          >
            Bayar Sekarang
          </button>
        </div>
        </form>
      </ScrollReveal>

      <PinModal
        open={pinOpen}
        amountLabel={formatIDR(pinAmount)}
        onClose={() => setPinOpen(false)}
        onSuccess={handleConfirm}
      />
    </div>
  );
};
