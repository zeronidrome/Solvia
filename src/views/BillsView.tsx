import React, { useState } from 'react';
import {
  CheckCircle2,
  Coins,
  GraduationCap,
  HeartPulse,
  Search,
  Smartphone,
  Wallet,
  Zap,
} from 'lucide-react';
import {
  BPJS_MONTH_OPTIONS,
  BPJS_SERVICES,
  EWALLET_NOMINALS,
  EWALLET_PROVIDERS,
  PLN_TOKENS,
  PULSA_PACKAGES,
  UNIVERSITY_LIST,
} from '../data/seedData';
import type { BankTransaction } from '../types/banking';
import { useSolvia } from '../context/SolviaContext';
import { detectOperator, formatIDR } from '../utils/format';
import { PinModal } from '../components/PinModal';
import { ScrollReveal } from '../components/ScrollReveal';

export type BillsSubTab = 'pulsa' | 'pln' | 'ukt' | 'ewallet' | 'bpjs';

interface BillsViewProps {
  onReceipt: (tx: BankTransaction) => void;
  activeSubTab?: BillsSubTab;
  onSubTabChange?: (tab: BillsSubTab) => void;
}

export const BillsView: React.FC<BillsViewProps> = ({
  onReceipt,
  activeSubTab,
  onSubTabChange,
}) => {
  const {
    state,
    buyPulsa,
    buyPlnToken,
    payPlnPostpaid,
    payUkt,
    topUpEwallet,
    payBpjs,
    notify,
  } = useSolvia();
  const [internalTab, setInternalTab] = useState<BillsSubTab>('pulsa');
  const tab = activeSubTab ?? internalTab;
  const setTab = (next: BillsSubTab) => {
    setInternalTab(next);
    onSubTabChange?.(next);
  };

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

  // UKT Universitas state
  const [universityId, setUniversityId] = useState<string>(UNIVERSITY_LIST[0].id);
  const [nim, setNim] = useState('');
  const [uktChecked, setUktChecked] = useState<{
    universityName: string;
    nim: string;
    studentName: string;
    faculty: string;
    semester: string;
    golongan: string;
    amount: number;
    adminFee: number;
  } | null>(null);

  // E-Wallet state
  const [ewalletId, setEwalletId] = useState<string>(EWALLET_PROVIDERS[0].id);
  const [ewalletPhone, setEwalletPhone] = useState(state.customer.phone);
  const [ewalletAmount, setEwalletAmount] = useState('100000');

  // BPJS state
  const [bpjsServiceId, setBpjsServiceId] = useState<string>(BPJS_SERVICES[0].id);
  const [bpjsNumber, setBpjsNumber] = useState('0001489201123');
  const [bpjsMonths, setBpjsMonths] = useState<number>(1);
  const [bpjsChecked, setBpjsChecked] = useState<{
    serviceName: string;
    bpjsNumber: string;
    participantName: string;
    segmentDetail: string;
    months: number;
    billAmount: number;
    adminFee: number;
  } | null>(null);

  const [pinOpen, setPinOpen] = useState(false);

  const operator = detectOperator(phone);
  const selectedPulsa = PULSA_PACKAGES.find((p) => p.id === selectedPulsaId) ?? PULSA_PACKAGES[0];
  const selectedToken = PLN_TOKENS.find((t) => t.id === selectedTokenId) ?? PLN_TOKENS[0];
  const selectedUniversity = UNIVERSITY_LIST.find((u) => u.id === universityId) ?? UNIVERSITY_LIST[0];
  const selectedEwallet = EWALLET_PROVIDERS.find((w) => w.id === ewalletId) ?? EWALLET_PROVIDERS[0];
  const numericEwalletAmount = Number(ewalletAmount.replace(/\D/g, '')) || 0;
  const ewalletPoints = Math.max(10, Math.floor(numericEwalletAmount / 10000) * 2);
  const selectedBpjsService = BPJS_SERVICES.find((b) => b.id === bpjsServiceId) ?? BPJS_SERVICES[0];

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

  const handleCheckUkt = () => {
    const cleanNim = nim.trim().replace(/\s+/g, '');
    if (cleanNim.length < 6) {
      notify('error', 'NIM Belum Valid', 'Masukkan Nomor Induk Mahasiswa (NIM) minimal 6 karakter.');
      return;
    }
    const seed = cleanNim
      .split('')
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const golonganIdx = (seed % 5) + 3; // Golongan III - VII
    const uktAmount = selectedUniversity.baseUkt + (golonganIdx - 4) * 500000;
    setUktChecked({
      universityName: selectedUniversity.name,
      nim: cleanNim,
      studentName: state.customer.fullName.toUpperCase(),
      faculty: selectedUniversity.defaultFaculty,
      semester: 'Semester Genap 2026/2027',
      golongan: `UKT Golongan ${golonganIdx}`,
      amount: Math.max(1500000, uktAmount),
      adminFee: 2500,
    });
  };

  const handleCheckBpjs = () => {
    const cleanNo = bpjsNumber.replace(/\D/g, '');
    if (cleanNo.length < 11) {
      notify('error', 'Nomor BPJS Tidak Valid', 'Masukkan minimal 11 digit Nomor Peserta / VA BPJS.');
      return;
    }
    const seed = Number(cleanNo.slice(-2)) || 12;
    const extraPersons = selectedBpjsService.id === 'kesehatan' ? (seed % 3) + 1 : 1;
    const monthlyFee =
      selectedBpjsService.id === 'kesehatan'
        ? selectedBpjsService.monthlyBaseFee * extraPersons
        : selectedBpjsService.monthlyBaseFee;
    setBpjsChecked({
      serviceName: selectedBpjsService.name,
      bpjsNumber: cleanNo,
      participantName: state.customer.fullName.toUpperCase(),
      segmentDetail:
        selectedBpjsService.id === 'kesehatan'
          ? `Kelas I Mandiri (${extraPersons} Peserta)`
          : 'BPU (JHT + JKK + JKM)',
      months: bpjsMonths,
      billAmount: monthlyFee * bpjsMonths,
      adminFee: selectedBpjsService.adminFee,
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

    if (tab === 'pln') {
      if (meterId.replace(/\D/g, '').length < 11) {
        notify('error', 'ID Meter PLN harus 11–12 digit');
        return;
      }
      if (plnMode === 'postpaid' && !postpaidChecked) {
        notify('error', 'Cek tagihan terlebih dahulu');
        return;
      }
      setPinOpen(true);
      return;
    }

    if (tab === 'ukt') {
      if (!uktChecked) {
        notify('error', 'Cek Tagihan UKT Terlebih Dahulu', 'Pilih universitas, masukkan NIM, lalu klik Cek Tagihan UKT.');
        return;
      }
      setPinOpen(true);
      return;
    }

    if (tab === 'ewallet') {
      if (ewalletPhone.replace(/\D/g, '').length < 10) {
        notify('error', 'Nomor HP E-Wallet Belum Lengkap', 'Masukkan nomor handphone tujuan minimal 10 digit.');
        return;
      }
      if (numericEwalletAmount < 10000) {
        notify('error', 'Nominal Terlalu Kecil', 'Minimal top-up e-wallet adalah Rp 10.000.');
        return;
      }
      setPinOpen(true);
      return;
    }

    if (tab === 'bpjs') {
      if (!bpjsChecked) {
        notify('error', 'Cek Tagihan BPJS Terlebih Dahulu', 'Masukkan nomor peserta dan klik Cek Tagihan BPJS.');
        return;
      }
      setPinOpen(true);
    }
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

    if (tab === 'pln') {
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
      return;
    }

    if (tab === 'ukt' && uktChecked) {
      const tx = payUkt(
        uktChecked.universityName,
        uktChecked.nim,
        uktChecked.studentName,
        uktChecked.semester,
        uktChecked.amount,
        uktChecked.adminFee
      );
      if (tx) {
        onReceipt(tx);
        setUktChecked(null);
      }
      return;
    }

    if (tab === 'ewallet') {
      const tx = topUpEwallet(
        selectedEwallet.name,
        ewalletPhone.replace(/\D/g, ''),
        numericEwalletAmount,
        selectedEwallet.adminFee,
        ewalletPoints
      );
      if (tx) onReceipt(tx);
      return;
    }

    if (tab === 'bpjs' && bpjsChecked) {
      const tx = payBpjs(
        bpjsChecked.serviceName,
        bpjsChecked.bpjsNumber,
        bpjsChecked.participantName,
        bpjsChecked.months,
        bpjsChecked.billAmount,
        bpjsChecked.adminFee
      );
      if (tx) {
        onReceipt(tx);
        setBpjsChecked(null);
      }
    }
  };

  const pinAmount =
    tab === 'pulsa'
      ? selectedPulsa.price
      : tab === 'pln'
      ? plnMode === 'token'
        ? selectedToken.price
        : (postpaidChecked?.amount ?? 0) + 2500
      : tab === 'ukt'
      ? uktChecked
        ? uktChecked.amount + uktChecked.adminFee
        : 0
      : tab === 'ewallet'
      ? numericEwalletAmount + selectedEwallet.adminFee
      : bpjsChecked
      ? bpjsChecked.billAmount + bpjsChecked.adminFee
      : 0;

  const summaryProductName =
    tab === 'pulsa'
      ? selectedPulsa.label
      : tab === 'pln'
      ? plnMode === 'token'
        ? `Token ${formatIDR(selectedToken.nominal)}`
        : 'PLN Pascabayar'
      : tab === 'ukt'
      ? uktChecked
        ? `UKT ${uktChecked.universityName}`
        : `UKT ${selectedUniversity.name}`
      : tab === 'ewallet'
      ? `Top-Up ${selectedEwallet.name}`
      : `${selectedBpjsService.name} (${bpjsMonths} Bln)`;

  const summaryPoints =
    tab === 'pulsa'
      ? selectedPulsa.points
      : tab === 'pln'
      ? plnMode === 'token'
        ? selectedToken.points
        : 60
      : tab === 'ukt'
      ? 80
      : tab === 'ewallet'
      ? ewalletPoints
      : 40;

  const submitDisabled =
    (tab === 'pln' && plnMode === 'postpaid' && !postpaidChecked) ||
    (tab === 'ukt' && !uktChecked) ||
    (tab === 'bpjs' && !bpjsChecked);

  return (
    <div className="space-y-6">
      <ScrollReveal>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-brand text-2xl font-semibold text-[#08291E]">
            Tagihan, UKT, E-Wallet &amp; BPJS
          </h2>
          <p className="text-xs text-[#52685F] mt-0.5">
            Isi pulsa, token listrik, bayar UKT kampus via NIM, top-up e-wallet, dan iuran BPJS dalam satu halaman.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-2xl bg-white border border-[#DCE8E1] self-start overflow-x-auto max-w-full gap-1">
          {[
            { id: 'pulsa' as const, label: 'Pulsa & Data', icon: Smartphone },
            { id: 'pln' as const, label: 'Listrik PLN', icon: Zap },
            { id: 'ukt' as const, label: 'UKT Kuliah', icon: GraduationCap },
            { id: 'ewallet' as const, label: 'E-Wallet', icon: Wallet },
            { id: 'bpjs' as const, label: 'BPJS', icon: HeartPulse },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                tab === item.id ? 'bg-[#064E3B] text-white' : 'text-[#52685F] hover:text-[#0E2019]'
              }`}
            >
              <item.icon className="w-3.5 h-3.5" /> {item.label}
            </button>
          ))}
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
          ) : tab === 'pln' ? (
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
          ) : tab === 'ukt' ? (
            <>
              <div className="p-4 rounded-2xl bg-[#F4F9F6] border border-[#DCE8E1] flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#064E3B] text-white flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#08291E]">
                    Pembayaran UKT Universitas Melalui NIM
                  </p>
                  <p className="text-[11px] text-[#52685F]">
                    Langkah 1: Pilih perguruan tinggi tujuan • Langkah 2: Masukkan NIM &amp; cek tagihan.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1.5">
                  1. Pilih Universitas / Perguruan Tinggi
                </label>
                <select
                  value={universityId}
                  onChange={(e) => {
                    setUniversityId(e.target.value);
                    setUktChecked(null);
                  }}
                  className="w-full px-4 py-3.5 rounded-xl border border-[#D4E2DA] bg-white text-sm font-medium focus:outline-none focus:border-[#064E3B]"
                >
                  {UNIVERSITY_LIST.map((univ) => (
                    <option key={univ.id} value={univ.id}>
                      {univ.name} — {univ.city}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1.5">
                  2. Masukkan NIM (Nomor Induk Mahasiswa)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={nim}
                    onChange={(e) => {
                      setNim(e.target.value.replace(/[^a-zA-Z0-9]/g, ''));
                      setUktChecked(null);
                    }}
                    placeholder="Contoh: 09021182328014"
                    className="flex-1 px-4 py-3 rounded-xl border border-[#D4E2DA] text-base font-mono-num focus:outline-none focus:border-[#064E3B]"
                  />
                  <button
                    type="button"
                    onClick={handleCheckUkt}
                    className="px-4 py-3 rounded-xl bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#043629] inline-flex items-center justify-center gap-1.5 shrink-0"
                  >
                    <Search className="w-3.5 h-3.5" /> Cek Tagihan UKT
                  </button>
                </div>
              </div>

              {uktChecked ? (
                <div className="p-4 rounded-2xl bg-[#F4F9F6] border border-[#CBE0D5] space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-[#064E3B] font-bold">
                    <CheckCircle2 className="w-4 h-4" /> Tagihan UKT Mahasiswa Ditemukan
                  </div>
                  <div className="flex justify-between pt-1">
                    <span className="text-[#52685F]">Universitas</span>
                    <span className="font-semibold text-[#0E2019] text-right">{uktChecked.universityName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52685F]">NIM / Nama Mahasiswa</span>
                    <span className="font-semibold text-[#0E2019] text-right">
                      {uktChecked.nim} • {uktChecked.studentName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52685F]">Fakultas / Prodi</span>
                    <span className="font-semibold text-[#0E2019]">{uktChecked.faculty}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52685F]">Periode &amp; Golongan</span>
                    <span className="font-semibold text-[#0E2019]">
                      {uktChecked.semester} • {uktChecked.golongan}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-[#DCE8E1]">
                    <span className="text-[#52685F]">Nominal UKT</span>
                    <span className="font-bold text-[#064E3B] tabular-nums">
                      {formatIDR(uktChecked.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52685F]">Biaya Admin Kampus</span>
                    <span className="font-semibold text-[#0E2019] tabular-nums">
                      {formatIDR(uktChecked.adminFee)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-[#FAFDFB] border border-[#E2ECE6] text-xs text-[#52685F]">
                  Pilih universitas lalu masukkan NIM Anda, kemudian klik <strong>Cek Tagihan UKT</strong> untuk menampilkan tagihan semester.
                </div>
              )}
            </>
          ) : tab === 'ewallet' ? (
            <>
              <div>
                <p className="text-xs font-semibold text-[#3C5249] mb-2.5">
                  Pilih Dompet Digital (E-Wallet)
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {EWALLET_PROVIDERS.map((wallet) => {
                    const active = wallet.id === ewalletId;
                    return (
                      <button
                        key={wallet.id}
                        type="button"
                        onClick={() => setEwalletId(wallet.id)}
                        className={`p-3 rounded-2xl border text-left transition-all ${
                          active
                            ? 'bg-[#ECF5F1] border-[#064E3B] ring-1 ring-[#064E3B]'
                            : 'border-[#E2ECE6] hover:bg-[#FAFDFB]'
                        }`}
                      >
                        <span
                          className="inline-block w-2.5 h-2.5 rounded-full mb-1.5"
                          style={{ backgroundColor: wallet.color }}
                        />
                        <p className="text-xs font-bold text-[#0E2019]">{wallet.name}</p>
                        <p className="text-[10px] text-[#52685F] mt-0.5 tabular-nums">
                          Admin {formatIDR(wallet.adminFee)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-[#3C5249]">
                    Nomor HP Terdaftar {selectedEwallet.name}
                  </label>
                  <button
                    type="button"
                    onClick={() => setEwalletPhone(state.customer.phone)}
                    className="text-[11px] font-semibold text-[#064E3B] hover:underline"
                  >
                    Gunakan Nomor Saya
                  </button>
                </div>
                <input
                  type="tel"
                  inputMode="tel"
                  value={ewalletPhone}
                  onChange={(e) => setEwalletPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder={selectedEwallet.hint}
                  className="w-full px-4 py-3.5 rounded-xl border border-[#D4E2DA] text-base font-mono-num font-medium focus:outline-none focus:border-[#064E3B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1.5">
                  Nominal Top-Up (Min. Rp 10.000)
                </label>
                <div className="relative mb-3">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-[#064E3B]">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={numericEwalletAmount ? numericEwalletAmount.toLocaleString('id-ID') : ''}
                    onChange={(e) => setEwalletAmount(e.target.value.replace(/\D/g, ''))}
                    placeholder="0"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-[#D4E2DA] text-lg font-bold text-[#0E2019] tabular-nums focus:outline-none focus:border-[#064E3B]"
                  />
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {EWALLET_NOMINALS.map((nom) => {
                    const active = numericEwalletAmount === nom;
                    return (
                      <button
                        key={nom}
                        type="button"
                        onClick={() => setEwalletAmount(String(nom))}
                        className={`py-2.5 px-2 rounded-xl border text-xs font-semibold tabular-nums transition-all ${
                          active
                            ? 'bg-[#064E3B] text-white border-[#064E3B]'
                            : 'bg-[#FAFDFB] border-[#E2ECE6] text-[#0E2019] hover:bg-[#ECF5F1]'
                        }`}
                      >
                        {formatIDR(nom)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <p className="text-xs font-semibold text-[#3C5249] mb-2.5">
                  Pilih Layanan BPJS
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  {BPJS_SERVICES.map((srv) => {
                    const active = srv.id === bpjsServiceId;
                    return (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => {
                          setBpjsServiceId(srv.id);
                          setBpjsNumber(srv.sampleHint);
                          setBpjsChecked(null);
                        }}
                        className={`p-4 rounded-2xl border text-left transition-all ${
                          active
                            ? 'bg-[#ECF5F1] border-[#064E3B] ring-1 ring-[#064E3B]'
                            : 'border-[#E2ECE6] hover:bg-[#FAFDFB]'
                        }`}
                      >
                        <p className="text-xs font-bold text-[#0E2019]">{srv.name}</p>
                        <p className="text-[11px] text-[#52685F] mt-0.5">{srv.subtitle}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#3C5249] mb-1.5">
                    Nomor Virtual Account / Peserta BPJS
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={16}
                    value={bpjsNumber}
                    onChange={(e) => {
                      setBpjsNumber(e.target.value.replace(/\D/g, ''));
                      setBpjsChecked(null);
                    }}
                    placeholder={selectedBpjsService.sampleHint}
                    className="w-full px-4 py-3 rounded-xl border border-[#D4E2DA] text-base font-mono-num focus:outline-none focus:border-[#064E3B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3C5249] mb-1.5">
                    Bayar Hingga
                  </label>
                  <select
                    value={bpjsMonths}
                    onChange={(e) => {
                      setBpjsMonths(Number(e.target.value));
                      setBpjsChecked(null);
                    }}
                    className="w-full px-3.5 py-3 rounded-xl border border-[#D4E2DA] bg-white text-sm font-medium focus:outline-none focus:border-[#064E3B]"
                  >
                    {BPJS_MONTH_OPTIONS.map((m) => (
                      <option key={m} value={m}>
                        {m} Bulan
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleCheckBpjs}
                  className="px-4 py-2.5 rounded-xl bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#043629] inline-flex items-center gap-1.5"
                >
                  <Search className="w-3.5 h-3.5" /> Cek Tagihan BPJS
                </button>
              </div>

              {bpjsChecked ? (
                <div className="p-4 rounded-2xl bg-[#F4F9F6] border border-[#CBE0D5] space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-[#064E3B] font-bold">
                    <CheckCircle2 className="w-4 h-4" /> Tagihan {bpjsChecked.serviceName} Ditemukan
                  </div>
                  <div className="flex justify-between pt-1">
                    <span className="text-[#52685F]">Nama Peserta</span>
                    <span className="font-semibold text-[#0E2019]">{bpjsChecked.participantName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52685F]">Segmen / Kepesertaan</span>
                    <span className="font-semibold text-[#0E2019]">{bpjsChecked.segmentDetail}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52685F]">Periode Tagihan</span>
                    <span className="font-semibold text-[#0E2019]">{bpjsChecked.months} Bulan</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-[#DCE8E1]">
                    <span className="text-[#52685F]">Total Iuran BPJS</span>
                    <span className="font-bold text-[#064E3B] tabular-nums">
                      {formatIDR(bpjsChecked.billAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52685F]">Biaya Admin</span>
                    <span className="font-semibold text-[#0E2019] tabular-nums">
                      {formatIDR(bpjsChecked.adminFee)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-[#FAFDFB] border border-[#E2ECE6] text-xs text-[#52685F]">
                  Klik tombol <strong>Cek Tagihan BPJS</strong> untuk menampilkan rincian iuran peserta Anda.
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
            <div className="flex justify-between gap-2">
              <span className="text-[#52685F]">Produk</span>
              <span className="font-semibold text-[#0E2019] text-right">
                {summaryProductName}
              </span>
            </div>
            {tab === 'ewallet' && (
              <div className="flex justify-between">
                <span className="text-[#52685F]">Biaya Admin</span>
                <span className="font-semibold text-[#0E2019] tabular-nums">
                  {formatIDR(selectedEwallet.adminFee)}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#52685F]">Bonus Reward</span>
              <span className="font-semibold text-[#B08434] inline-flex items-center gap-1">
                <Coins className="w-3.5 h-3.5" />+{summaryPoints} Poin
              </span>
            </div>
            <div className="pt-2.5 border-t border-[#DCE8E1] flex justify-between text-sm">
              <span className="font-bold text-[#0E2019]">Total Bayar</span>
              <span className="font-bold text-[#064E3B] tabular-nums">{formatIDR(pinAmount)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitDisabled}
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
