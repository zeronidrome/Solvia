import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Briefcase,
  Building2,
  Calculator,
  Camera,
  CheckCircle2,
  Coins,
  FileCheck2,
  GraduationCap,
  HelpCircle,
  Landmark,
  Plus,
  ShieldAlert,
  Timer,
  Upload,
  X,
} from 'lucide-react';
import { useSolvia } from '../context/SolviaContext';
import {
  DEPOSIT_MIN_INITIAL_DEPOSIT,
  DEPOSIT_TERMS,
  getLoanProductConfig,
  GIRO_MIN_INITIAL_DEPOSIT,
  LOAN_PRODUCTS,
  PRODUCT_CATALOG_INFO,
  SAVINGS_MIN_INITIAL_DEPOSIT,
  STUDENT_SAVINGS_MIN_INITIAL_DEPOSIT,
  type DepositTermMonths,
  type SolviaProductId,
} from '../data/products';
import type { SavingsSegment } from '../types/banking';
import { formatIDR } from '../utils/format';
import { openGoogleRegistrationForm } from '../utils/googleForms';
import { ProductInfoModal } from '../components/ProductInfoModal';
import { ScrollReveal } from '../components/ScrollReveal';

interface UploadedDoc {
  fileName: string;
  previewUrl?: string;
}

interface SopFileUploadFieldProps {
  label: string;
  hint?: string;
  accept?: string;
  value: UploadedDoc | null;
  onChange: (doc: UploadedDoc | null) => void;
  isPhoto?: boolean;
}

const SopFileUploadField: React.FC<SopFileUploadFieldProps> = ({
  label,
  hint,
  accept = 'image/*,.pdf',
  value,
  onChange,
  isPhoto = false,
}) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        onChange({
          fileName: file.name,
          previewUrl: typeof reader.result === 'string' ? reader.result : undefined,
        });
      };
      reader.readAsDataURL(file);
    } else {
      onChange({ fileName: file.name });
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-1.5">
      <span className="block text-[11px] font-semibold text-[#3C5249]">{label}</span>
      {value ? (
        <div className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-[#ECF5F1] border border-[#BFD9CC]">
          <div className="flex items-center gap-2.5 min-w-0">
            {value.previewUrl ? (
              <img
                src={value.previewUrl}
                alt={value.fileName}
                className="w-10 h-10 rounded-lg object-cover border border-[#064E3B]/20 shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-lg bg-[#064E3B] text-white flex items-center justify-center shrink-0">
                <FileCheck2 className="w-4 h-4" />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#064E3B] truncate">{value.fileName}</p>
              <p className="text-[10px] text-[#3C5249]">Lampiran SOP siap diverifikasi</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="p-1.5 rounded-lg text-[#52685F] hover:text-red-700 hover:bg-white transition-colors shrink-0"
            aria-label={`Hapus ${label}`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <label className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border border-dashed border-[#B7CEC2] bg-[#FAFDFB] hover:bg-[#F1F7F4] cursor-pointer transition-colors">
          <div className="flex items-center gap-2 min-w-0">
            {isPhoto ? (
              <Camera className="w-4 h-4 text-[#064E3B] shrink-0" />
            ) : (
              <Upload className="w-4 h-4 text-[#064E3B] shrink-0" />
            )}
            <div className="min-w-0">
              <span className="block text-[11px] font-semibold text-[#064E3B]">
                {isPhoto ? 'Unggah Lampiran Foto' : 'Unggah Foto / Scan PDF'}
              </span>
              {hint && <span className="block text-[10px] text-[#52685F] truncate">{hint}</span>}
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-white border border-[#DCE8E1] text-[10px] font-semibold text-[#3C5249] shrink-0">
            Pilih File
          </span>
          <input type="file" accept={accept} onChange={handleFileChange} className="hidden" />
        </label>
      )}
    </div>
  );
};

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
  const [savingsSegment, setSavingsSegment] = useState<SavingsSegment>('pekerja');
  const [pocketName, setPocketName] = useState('');
  const [pocketCategory, setPocketCategory] = useState('Investasi');
  const [pocketTarget, setPocketTarget] = useState('25000000');
  const [pocketInitial, setPocketInitial] = useState('1000000');
  const [savingsInstitution, setSavingsInstitution] = useState('');
  const [savingsMemberId, setSavingsMemberId] = useState('');
  const [savingsNik, setSavingsNik] = useState(state.customer.nik);
  const [savingsNpwp, setSavingsNpwp] = useState('');
  const [savingsKtpDoc, setSavingsKtpDoc] = useState<UploadedDoc | null>(null);
  const [savingsIncomeDoc, setSavingsIncomeDoc] = useState<UploadedDoc | null>(null);
  const [savingsAgreedSop, setSavingsAgreedSop] = useState(false);
  const [topupPocketId, setTopupPocketId] = useState<string | null>(null);
  const [topupAmount, setTopupAmount] = useState('1000000');

  // Giro state
  const [businessName, setBusinessName] = useState('');
  const [giroEntityType, setGiroEntityType] = useState('CV');
  const [giroNpwp, setGiroNpwp] = useState('');
  const [giroNib, setGiroNib] = useState('');
  const [giroInitial, setGiroInitial] = useState('10000000');
  const [giroKtpDoc, setGiroKtpDoc] = useState<UploadedDoc | null>(null);
  const [giroIncomeDoc, setGiroIncomeDoc] = useState<UploadedDoc | null>(null);
  const [giroLegalDoc, setGiroLegalDoc] = useState<UploadedDoc | null>(null);
  const [giroAgreedSop, setGiroAgreedSop] = useState(false);
  const [giroMoveAmount, setGiroMoveAmount] = useState('2500000');

  // Deposito state
  const [depositAmount, setDepositAmount] = useState('10000000');
  const [depositTerm, setDepositTerm] = useState<DepositTermMonths>(3);
  const [depositMaturityInstruction, setDepositMaturityInstruction] = useState<'Non-ARO' | 'ARO' | 'ARO+'>('Non-ARO');
  const [depositSourceOfFunds, setDepositSourceOfFunds] = useState('Gaji / Penghasilan Rutin');
  const [depositNpwp, setDepositNpwp] = useState('');
  const [depositKtpDoc, setDepositKtpDoc] = useState<UploadedDoc | null>(null);
  const [depositIncomeDoc, setDepositIncomeDoc] = useState<UploadedDoc | null>(null);
  const [depositAgreedSop, setDepositAgreedSop] = useState(false);

  // Loan calculator & collateral SOP state
  const [loanProduct, setLoanProduct] = useState(LOAN_PRODUCTS[1].name);
  const activeLoanConfig = getLoanProductConfig(loanProduct);
  const [loanPrincipal, setLoanPrincipal] = useState(25000000);
  const [loanTenor, setLoanTenor] = useState(12);
  const [loanMonthlyIncome, setLoanMonthlyIncome] = useState('12000000');
  const [loanKtpDoc, setLoanKtpDoc] = useState<UploadedDoc | null>(null);
  const [loanIncomeDoc, setLoanIncomeDoc] = useState<UploadedDoc | null>(null);
  const [collateralType, setCollateralType] = useState<string>(LOAN_PRODUCTS[1].collateralTypes[0]);
  const [collateralDescription, setCollateralDescription] = useState('');
  const [collateralValue, setCollateralValue] = useState('45000000');
  const [guarantorName, setGuarantorName] = useState(state.customer.fullName);
  const [guarantorRelation, setGuarantorRelation] = useState('Pemohon Sendiri');
  const [collateralPhoto, setCollateralPhoto] = useState<UploadedDoc | null>(null);
  const [collateralDocPhoto, setCollateralDocPhoto] = useState<UploadedDoc | null>(null);
  const [loanAgreedSop, setLoanAgreedSop] = useState(false);
  const annualRate = activeLoanConfig.annualRate;

  const handleSelectSavingsSegment = (segment: SavingsSegment) => {
    setSavingsSegment(segment);
    setSavingsKtpDoc(null);
    setSavingsIncomeDoc(null);
    setSavingsAgreedSop(false);
    if (segment === 'pelajar') {
      setPocketCategory('Dana UKT / SPP');
      setPocketTarget('5000000');
      setPocketInitial('100000');
    } else {
      setPocketCategory('Investasi');
      setPocketTarget('25000000');
      setPocketInitial('1000000');
    }
  };

  const handleSelectLoanProduct = (productName: string) => {
    const cfg = getLoanProductConfig(productName);
    setLoanProduct(cfg.name);
    setCollateralType(cfg.collateralTypes[0]);
    setLoanPrincipal((prev) => Math.min(cfg.maxAmount, Math.max(cfg.minAmount, prev)));
  };

  const workerPockets = state.savingsPockets.filter((p) => (p.segment ?? 'pekerja') === 'pekerja');
  const studentPockets = state.savingsPockets.filter((p) => p.segment === 'pelajar');
  const visiblePockets = savingsSegment === 'pelajar' ? studentPockets : workerPockets;

  const estTotalInterest = loanPrincipal * (annualRate / 100) * (loanTenor / 12);
  const estMonthlyInstallment = Math.round((loanPrincipal + estTotalInterest) / loanTenor);
  const parsedMonthlyIncome = Number(loanMonthlyIncome.replace(/\D/g, '')) || 0;
  const parsedCollateralValue = Number(collateralValue.replace(/\D/g, '')) || 0;
  const minRequiredCollateral = Math.round(loanPrincipal * 1.2);
  const dsrRatio = parsedMonthlyIncome > 0 ? Math.round((estMonthlyInstallment / parsedMonthlyIncome) * 100) : 0;

  const handleCreatePocket = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(pocketTarget.replace(/\D/g, '')) || 0;
    const init = Number(pocketInitial.replace(/\D/g, '')) || 0;
    const minTarget = savingsSegment === 'pelajar' ? 100000 : 500000;
    const minInit =
      savingsSegment === 'pelajar' ? STUDENT_SAVINGS_MIN_INITIAL_DEPOSIT : SAVINGS_MIN_INITIAL_DEPOSIT;

    if (!pocketName.trim() || target < minTarget) {
      notify(
        'error',
        'Data Kantong Belum Valid',
        `Isi nama tujuan tabungan & target minimal ${formatIDR(minTarget)}.`
      );
      return;
    }
    if (init < minInit) {
      notify(
        'error',
        'Setoran Awal Tabungan',
        `Setoran awal minimal Tabungan ${savingsSegment === 'pelajar' ? 'Pelajar' : 'Pekerja'} adalah ${formatIDR(minInit)}.`
      );
      return;
    }

    if (savingsSegment === 'pelajar') {
      if (!savingsInstitution.trim() || !savingsMemberId.trim()) {
        notify(
          'error',
          'Data Pelajar Wajib Diisi',
          'Masukkan nama sekolah/universitas serta NISN/NIM sesuai kartu pelajar atau KTM.'
        );
        return;
      }
      if (!savingsKtpDoc || !savingsIncomeDoc) {
        notify(
          'error',
          'Dokumen SOP Pelajar Wajib Lengkap',
          'Lampirkan foto Kartu Pelajar/KTM dan Surat Persetujuan Orang Tua / Kartu Keluarga.'
        );
        return;
      }
    } else {
      if (savingsNik.replace(/\D/g, '').length !== 16) {
        notify('error', 'NIK e-KTP Tidak Valid', 'Masukkan 16 digit NIK sesuai e-KTP pemohon.');
        return;
      }
      if (!savingsKtpDoc || !savingsIncomeDoc) {
        notify(
          'error',
          'Dokumen SOP Wajib Lengkap',
          'Lampirkan foto/scan e-KTP dan Slip Gaji / Bukti Penghasilan sesuai SOP pembukaan Tabungan Pekerja.'
        );
        return;
      }
    }

    if (!savingsAgreedSop) {
      notify('error', 'Persetujuan SOP', 'Centang persetujuan syarat & ketentuan pembukaan Tabungan Solvia.');
      return;
    }

    const docs =
      savingsSegment === 'pelajar'
        ? [
            `Kartu Pelajar/KTM (${savingsKtpDoc.fileName})`,
            `Persetujuan Wali/KK (${savingsIncomeDoc.fileName})`,
          ]
        : [
            `e-KTP (${savingsKtpDoc.fileName})`,
            `Slip Gaji (${savingsIncomeDoc.fileName})`,
            ...(savingsNpwp.trim() ? [`NPWP (${savingsNpwp.trim()})`] : []),
          ];

    if (
      createSavingsPocket(pocketName.trim(), pocketCategory, target, init, '2027-12-31', docs, {
        segment: savingsSegment,
        institutionName: savingsInstitution.trim() || undefined,
        studentOrEmployeeId: savingsMemberId.trim() || undefined,
      })
    ) {
      setPocketName('');
      setSavingsInstitution('');
      setSavingsMemberId('');
      setSavingsKtpDoc(null);
      setSavingsIncomeDoc(null);
      setSavingsAgreedSop(false);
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
    if (!giroNpwp.trim() || !giroNib.trim()) {
      notify(
        'error',
        'Legalitas Usaha Wajib',
        'Isi NPWP Badan Usaha/Pengurus dan nomor NIB/SIUP sesuai SOP pembukaan Giro Bisnis.'
      );
      return;
    }
    if (!giroKtpDoc || !giroIncomeDoc || !giroLegalDoc) {
      notify(
        'error',
        'Dokumen SOP Giro Belum Lengkap',
        'Lampirkan e-KTP Pengurus, Slip Gaji/Laporan Keuangan 3 bln, dan Akta/NIB usaha.'
      );
      return;
    }
    if (!giroAgreedSop) {
      notify('error', 'Persetujuan SOP Giro', 'Centang pernyataan bebas Daftar Hitam Nasional (DHN) & SOP Giro.');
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
    const docs = [
      `e-KTP (${giroKtpDoc.fileName})`,
      `Slip Gaji/Lap.Keu (${giroIncomeDoc.fileName})`,
      `Akta/NIB (${giroLegalDoc.fileName})`,
    ];
    if (
      openGiroAccount(businessName.trim(), init, {
        entityType: giroEntityType,
        npwp: giroNpwp.trim(),
        nibNumber: giroNib.trim(),
        sopDocuments: docs,
      })
    ) {
      setBusinessName('');
      setGiroNpwp('');
      setGiroNib('');
      setGiroKtpDoc(null);
      setGiroIncomeDoc(null);
      setGiroLegalDoc(null);
      setGiroAgreedSop(false);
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
    if (!depositNpwp.trim()) {
      notify(
        'error',
        'NPWP Wajib Diisi',
        'Masukkan nomor NPWP untuk pelaporan PPh Final 20% atas bunga deposito.'
      );
      return;
    }
    if (!depositKtpDoc || !depositIncomeDoc) {
      notify(
        'error',
        'Dokumen SOP Deposito Belum Lengkap',
        'Lampirkan foto/scan e-KTP dan Slip Gaji / Bukti Sumber Dana sesuai SOP APU-PPT.'
      );
      return;
    }
    if (!depositAgreedSop) {
      notify('error', 'Persetujuan SOP Deposito', 'Centang persetujuan ketentuan bunga, PPh 20%, dan tenor Deposito.');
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
    const docs = [
      `e-KTP (${depositKtpDoc.fileName})`,
      `Sumber Dana (${depositIncomeDoc.fileName})`,
      `NPWP (${depositNpwp.trim()})`,
    ];
    if (
      openDepositAccount(amount, depositTerm, {
        maturityInstruction: depositMaturityInstruction,
        sourceOfFunds: depositSourceOfFunds,
        npwp: depositNpwp.trim(),
        sopDocuments: docs,
      })
    ) {
      setDepositNpwp('');
      setDepositKtpDoc(null);
      setDepositIncomeDoc(null);
      setDepositAgreedSop(false);
    }
  };

  const handleApplyLoan = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedMonthlyIncome <= 0) {
      notify('error', 'Data Penghasilan Wajib', 'Masukkan estimasi penghasilan bersih per bulan.');
      return;
    }
    if (dsrRatio > 50) {
      notify(
        'error',
        'Rasio Cicilan Melebihi Batas SOP',
        `Angsuran (${dsrRatio}% penghasilan) melebihi batas maksimal 50% penghasilan bulanan. Kurangi plafon atau perpanjang tenor.`
      );
      return;
    }
    if (!loanKtpDoc || !loanIncomeDoc) {
      notify(
        'error',
        'Dokumen Pemohon Wajib',
        'Lampirkan foto e-KTP pemohon dan Slip Gaji 3 bln / Laporan Keuangan sebelum pengajuan kredit.'
      );
      return;
    }
    if (!collateralDescription.trim() || !guarantorName.trim()) {
      notify(
        'error',
        'Data Jaminan & Penjamin Wajib',
        'Lengkapi spesifikasi barang jaminan dan nama penjamin/pemilik agunan agar kredit dapat diproses.'
      );
      return;
    }
    if (parsedCollateralValue < minRequiredCollateral) {
      notify(
        'error',
        'Nilai Agunan Belum Memenuhi SOP (Min. 120%)',
        `Nilai taksasi jaminan minimal ${formatIDR(minRequiredCollateral)} untuk plafon ${formatIDR(loanPrincipal)}.`
      );
      return;
    }
    if (!collateralPhoto || !collateralDocPhoto) {
      notify(
        'error',
        'Lampiran Foto Jaminan Wajib',
        'Unggah foto fisik barang jaminan dan foto dokumen kepemilikan (BPKB/SHM/Bilyet/SK) agar kredit dapat cair.'
      );
      return;
    }
    if (!loanAgreedSop) {
      notify(
        'error',
        'Persetujuan SOP Kredit & Agunan',
        'Centang persetujuan keabsahan jaminan dan pengikatan agunan Bank Solvia.'
      );
      return;
    }

    const ok = applyLoan(loanProduct, loanPrincipal, loanTenor, annualRate, {
      type: collateralType,
      description: collateralDescription.trim(),
      estimatedValue: parsedCollateralValue,
      guarantorName: guarantorName.trim(),
      guarantorRelation,
      collateralPhotoName: collateralPhoto.fileName,
      documentPhotoName: collateralDocPhoto.fileName,
      ktpPhotoName: loanKtpDoc.fileName,
      incomeSlipName: loanIncomeDoc.fileName,
    });

    if (ok) {
      setCollateralDescription('');
      setLoanKtpDoc(null);
      setLoanIncomeDoc(null);
      setCollateralPhoto(null);
      setCollateralDocPhoto(null);
      setLoanAgreedSop(false);
    }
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

              <div className="p-3.5 rounded-2xl bg-[#FAFDFB] border border-[#E4EDE8] space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#064E3B]">
                  Dokumen SOP Bank Wajib Disiapkan
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeInfo.sopDocuments.map((doc) => (
                    <span
                      key={doc}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#DCE8E1] text-[11px] font-medium text-[#2B4037]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#064E3B]" />
                      {doc}
                    </span>
                  ))}
                </div>
                {activeInfo.collateralRequirement && (
                  <p className="text-[11px] text-[#7B5B20] bg-[#FDF7E8] border border-[#EBDAB0] px-3 py-2 rounded-xl flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 text-[#9A7127] shrink-0 mt-0.5" />
                    <span>{activeInfo.collateralRequirement}</span>
                  </p>
                )}
              </div>
            </div>
          </ScrollReveal>
        );
      })()}

      {/* TABUNGAN */}
      {tab === 'tabungan' && (
        <ScrollReveal>
          <div className="space-y-5">
            {/* Segment Switcher: Tabungan Pekerja vs Tabungan Pelajar */}
            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleSelectSavingsSegment('pekerja')}
                className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 ${
                  savingsSegment === 'pekerja'
                    ? 'bg-[#064E3B] text-white border-[#064E3B] shadow-sm'
                    : 'bg-white text-[#0E2019] border-[#DCE8E1] hover:border-[#064E3B]/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      savingsSegment === 'pekerja'
                        ? 'bg-white/15 text-[#E8D5A9]'
                        : 'bg-[#ECF5F1] text-[#064E3B]'
                    }`}
                  >
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Tabungan Pekerja</p>
                    <p
                      className={`text-[11px] ${
                        savingsSegment === 'pekerja' ? 'text-white/80' : 'text-[#52685F]'
                      }`}
                    >
                      Bunga 5,00% p.a. • Setoran awal min. Rp 100rb
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                    savingsSegment === 'pekerja'
                      ? 'bg-white/15 text-[#E8D5A9]'
                      : 'bg-[#F4F8F6] text-[#064E3B]'
                  }`}
                >
                  {workerPockets.length} Kantong
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectSavingsSegment('pelajar')}
                className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 ${
                  savingsSegment === 'pelajar'
                    ? 'bg-[#064E3B] text-white border-[#064E3B] shadow-sm'
                    : 'bg-white text-[#0E2019] border-[#DCE8E1] hover:border-[#064E3B]/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      savingsSegment === 'pelajar'
                        ? 'bg-white/15 text-[#E8D5A9]'
                        : 'bg-[#ECF5F1] text-[#064E3B]'
                    }`}
                  >
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Tabungan Pelajar</p>
                    <p
                      className={`text-[11px] ${
                        savingsSegment === 'pelajar' ? 'text-white/80' : 'text-[#52685F]'
                      }`}
                    >
                      Bunga 4,25% p.a. • Setoran awal min. Rp 20rb
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                    savingsSegment === 'pelajar'
                      ? 'bg-white/15 text-[#E8D5A9]'
                      : 'bg-[#F4F8F6] text-[#064E3B]'
                  }`}
                >
                  {studentPockets.length} Kantong
                </span>
              </button>
            </div>

          <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            {visiblePockets.length === 0 ? (
              <div className="p-8 rounded-3xl bg-white border border-[#DCE8E1] text-center text-sm text-[#52685F]">
                Belum ada kantong Tabungan {savingsSegment === 'pelajar' ? 'Pelajar' : 'Pekerja'}. Buat kantong pertama Anda di sebelah kanan.
              </div>
            ) : (
              visiblePockets.map((pocket) => {
                const pct = Math.min(100, Math.round((pocket.currentAmount / pocket.targetAmount) * 100));
                const isStudent = pocket.segment === 'pelajar';
                return (
                  <div
                    key={pocket.id}
                    className="p-6 rounded-3xl bg-white border border-[#DCE8E1] space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#064E3B] text-white text-[10px] font-bold uppercase tracking-wider">
                            {isStudent ? 'Tabungan Pelajar' : 'Tabungan Pekerja'}
                          </span>
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#ECF5F1] text-[#064E3B] text-[10px] font-bold uppercase tracking-wider">
                            {pocket.category} • {pocket.interestRate}% p.a.
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-[#0E2019] mt-1.5">{pocket.name}</h3>
                        {pocket.institutionName && (
                          <p className="text-[11px] text-[#52685F] mt-0.5">
                            {pocket.institutionName}
                            {pocket.studentOrEmployeeId ? ` • ID/NIM: ${pocket.studentOrEmployeeId}` : ''}
                          </p>
                        )}
                        {pocket.sopDocuments && pocket.sopDocuments.length > 0 && (
                          <p className="text-[10px] text-[#3C5249] mt-1">
                            SOP Terverifikasi: {pocket.sopDocuments.join(' • ')}
                          </p>
                        )}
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
                <h3 className="text-sm font-bold">
                  Buka Tabungan {savingsSegment === 'pelajar' ? 'Pelajar' : 'Pekerja'}
                </h3>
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
                placeholder={
                  savingsSegment === 'pelajar'
                    ? 'Contoh: Dana UKT Semester Depan'
                    : 'Contoh: Dana Darurat & Investasi'
                }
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
                {savingsSegment === 'pelajar' ? (
                  <>
                    <option>Dana UKT / SPP</option>
                    <option>Buku & Alat Belajar</option>
                    <option>Laptop / Gadget</option>
                    <option>Uang Saku / Darurat</option>
                    <option>Wisuda & Lomba</option>
                  </>
                ) : (
                  <>
                    <option>Investasi</option>
                    <option>Proteksi / Dana Darurat</option>
                    <option>Perjalanan</option>
                    <option>Properti</option>
                    <option>Dana Pensiun</option>
                  </>
                )}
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
                  Setoran Awal (Min. {savingsSegment === 'pelajar' ? 'Rp 20rb' : 'Rp 100rb'})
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
              {(savingsSegment === 'pelajar'
                ? [20000, 50000, 100000, 250000]
                : [100000, 500000, 1000000]
              ).map((val) => (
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

            <div className="p-3.5 rounded-2xl bg-[#F7FAF8] border border-[#DCE8E1] space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#064E3B]">
                Kelengkapan SOP Tabungan {savingsSegment === 'pelajar' ? 'Pelajar' : 'Pekerja'}
              </p>

              {savingsSegment === 'pelajar' ? (
                <>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#3C5249] mb-1">
                        Sekolah / Universitas *
                      </label>
                      <input
                        type="text"
                        value={savingsInstitution}
                        onChange={(e) => setSavingsInstitution(e.target.value)}
                        placeholder="Contoh: UNSRI / SMAN 1"
                        className="w-full px-3 py-2 rounded-xl border border-[#D4E2DA] bg-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#3C5249] mb-1">
                        NISN / NIM *
                      </label>
                      <input
                        type="text"
                        value={savingsMemberId}
                        onChange={(e) => setSavingsMemberId(e.target.value)}
                        placeholder="09021182328014"
                        className="w-full px-3 py-2 rounded-xl border border-[#D4E2DA] bg-white text-xs font-mono-num"
                      />
                    </div>
                  </div>
                  <SopFileUploadField
                    label="Lampiran Foto Kartu Pelajar / KTM *"
                    hint="Format JPG, PNG, atau PDF"
                    value={savingsKtpDoc}
                    onChange={setSavingsKtpDoc}
                  />
                  <SopFileUploadField
                    label="Lampiran Persetujuan Orang Tua / Kartu Keluarga *"
                    hint="Foto KK atau surat persetujuan wali"
                    value={savingsIncomeDoc}
                    onChange={setSavingsIncomeDoc}
                  />
                  <label className="flex items-start gap-2 text-[11px] text-[#3C5249] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={savingsAgreedSop}
                      onChange={(e) => setSavingsAgreedSop(e.target.checked)}
                      className="mt-0.5 rounded accent-[#064E3B]"
                    />
                    <span>
                      Saya menyatakan Kartu Pelajar/KTM dan persetujuan orang tua adalah asli serta menyetujui SOP Tabungan Pelajar Bank Solvia.
                    </span>
                  </label>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#3C5249] mb-1">
                        NIK e-KTP (16 Digit) *
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={16}
                        value={savingsNik}
                        onChange={(e) => setSavingsNik(e.target.value.replace(/\D/g, ''))}
                        className="w-full px-3 py-2 rounded-xl border border-[#D4E2DA] bg-white text-xs font-mono-num"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#3C5249] mb-1">
                        No. NPWP (Opsional)
                      </label>
                      <input
                        type="text"
                        value={savingsNpwp}
                        onChange={(e) => setSavingsNpwp(e.target.value)}
                        placeholder="XX.XXX.XXX.X-XXX.XXX"
                        className="w-full px-3 py-2 rounded-xl border border-[#D4E2DA] bg-white text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#3C5249] mb-1">
                      Nama Perusahaan / Instansi (Opsional)
                    </label>
                    <input
                      type="text"
                      value={savingsInstitution}
                      onChange={(e) => setSavingsInstitution(e.target.value)}
                      placeholder="Contoh: PT Karya Digital Nusantara"
                      className="w-full px-3 py-2 rounded-xl border border-[#D4E2DA] bg-white text-xs"
                    />
                  </div>
                  <SopFileUploadField
                    label="Lampiran Foto / Scan e-KTP *"
                    hint="Format JPG, PNG, atau PDF"
                    value={savingsKtpDoc}
                    onChange={setSavingsKtpDoc}
                  />
                  <SopFileUploadField
                    label="Lampiran Slip Gaji / Bukti Penghasilan *"
                    hint="Slip gaji terakhir / surat keterangan usaha"
                    value={savingsIncomeDoc}
                    onChange={setSavingsIncomeDoc}
                  />
                  <label className="flex items-start gap-2 text-[11px] text-[#3C5249] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={savingsAgreedSop}
                      onChange={(e) => setSavingsAgreedSop(e.target.checked)}
                      className="mt-0.5 rounded accent-[#064E3B]"
                    />
                    <span>
                      Saya menyatakan e-KTP &amp; Slip Gaji adalah dokumen asli yang sah serta menyetujui SOP pembukaan Tabungan Pekerja Bank Solvia.
                    </span>
                  </label>
                </>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#043629]"
            >
              {savingsSegment === 'pelajar'
                ? 'Buat Tabungan Pelajar (Bunga 4,25% p.a.)'
                : 'Buat Tabungan Pekerja (Bunga 5,00% p.a.)'}
            </button>
          </form>
          </div>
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
                      <h3 className="text-lg font-bold text-[#0E2019] mt-1.5">
                        {giro.entityType ? `${giro.entityType} • ` : ''}
                        {giro.businessName}
                      </h3>
                      <p className="text-xs font-mono-num text-[#52685F]">
                        No. Giro: {giro.accountNumber}
                        {giro.npwp ? ` • NPWP: ${giro.npwp}` : ''}
                      </p>
                      {giro.sopDocuments && giro.sopDocuments.length > 0 && (
                        <p className="text-[10px] text-[#3C5249] mt-1">
                          SOP Legalitas: {giro.sopDocuments.join(' • ')}
                        </p>
                      )}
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
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                  Bentuk Usaha
                </label>
                <select
                  value={giroEntityType}
                  onChange={(e) => setGiroEntityType(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#D4E2DA] text-xs bg-white"
                >
                  <option value="CV">CV</option>
                  <option value="PT">PT</option>
                  <option value="Firma">Firma</option>
                  <option value="UMKM">UMKM / UD</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                  Nama Usaha / Perusahaan *
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Contoh: Karya Nusantara"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2DA] text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                  NPWP Badan / Pengurus *
                </label>
                <input
                  type="text"
                  value={giroNpwp}
                  onChange={(e) => setGiroNpwp(e.target.value)}
                  placeholder="09.412.881.3-301.000"
                  className="w-full px-3 py-2 rounded-xl border border-[#D4E2DA] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                  No. NIB / SIUP (OSS) *
                </label>
                <input
                  type="text"
                  value={giroNib}
                  onChange={(e) => setGiroNib(e.target.value)}
                  placeholder="8120944120081"
                  className="w-full px-3 py-2 rounded-xl border border-[#D4E2DA] text-xs font-mono-num"
                />
              </div>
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

            <div className="p-3.5 rounded-2xl bg-[#F7FAF8] border border-[#DCE8E1] space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#064E3B]">
                Kelengkapan SOP Pembukaan Giro Bisnis
              </p>
              <SopFileUploadField
                label="Lampiran Foto / Scan e-KTP Direktur / Pengurus *"
                hint="e-KTP pengurus penandatangan cek/bilyet giro"
                value={giroKtpDoc}
                onChange={setGiroKtpDoc}
              />
              <SopFileUploadField
                label="Slip Gaji Pengurus / Laporan Keuangan & Rekening Koran 3 Bln *"
                hint="Bukti penghasilan & perputaran kas usaha"
                value={giroIncomeDoc}
                onChange={setGiroIncomeDoc}
              />
              <SopFileUploadField
                label="Akta Pendirian / NIB / SIUP Perusahaan *"
                hint="Dokumen legalitas usaha yang masih berlaku"
                value={giroLegalDoc}
                onChange={setGiroLegalDoc}
              />
              <label className="flex items-start gap-2 text-[11px] text-[#3C5249] cursor-pointer">
                <input
                  type="checkbox"
                  checked={giroAgreedSop}
                  onChange={(e) => setGiroAgreedSop(e.target.checked)}
                  className="mt-0.5 rounded accent-[#064E3B]"
                />
                <span>
                  Perusahaan & pengurus tidak tercatat dalam Daftar Hitam Nasional (DHN) BI dan menyetujui SOP Giro Bisnis Bank Solvia.
                </span>
              </label>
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
                          {deposit.maturityInstruction ? ` • ${deposit.maturityInstruction}` : ''}
                        </p>
                        {deposit.sopDocuments && deposit.sopDocuments.length > 0 && (
                          <p className="text-[10px] text-[#3C5249] mt-1">
                            SOP Terverifikasi: {deposit.sopDocuments.join(' • ')}
                          </p>
                        )}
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
            <div className="grid grid-cols-2 gap-2.5">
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
                  className="w-full px-3 py-2.5 rounded-xl border border-[#D4E2DA] text-xs bg-white"
                >
                  {DEPOSIT_TERMS.map((term) => (
                    <option key={term.months} value={term.months}>
                      {term.months} bln • {term.interestRateAnnual}% p.a.
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1">
                  Instruksi Jatuh Tempo
                </label>
                <select
                  value={depositMaturityInstruction}
                  onChange={(e) =>
                    setDepositMaturityInstruction(e.target.value as 'Non-ARO' | 'ARO' | 'ARO+')
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-[#D4E2DA] text-xs bg-white"
                >
                  <option value="Non-ARO">Non-ARO (Cair Otomatis)</option>
                  <option value="ARO">ARO (Perpanjang Pokok)</option>
                  <option value="ARO+">ARO+ (Pokok & Bunga)</option>
                </select>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F7FAF8] border border-[#DCE8E1] space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#064E3B]">
                Kelengkapan SOP Pembukaan Deposito
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#3C5249] mb-1">
                    No. NPWP (PPh 20%) *
                  </label>
                  <input
                    type="text"
                    value={depositNpwp}
                    onChange={(e) => setDepositNpwp(e.target.value)}
                    placeholder="XX.XXX.XXX.X-XXX.XXX"
                    className="w-full px-3 py-2 rounded-xl border border-[#D4E2DA] bg-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#3C5249] mb-1">
                    Sumber Dana (APU-PPT) *
                  </label>
                  <select
                    value={depositSourceOfFunds}
                    onChange={(e) => setDepositSourceOfFunds(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-[#D4E2DA] bg-white text-xs"
                  >
                    <option>Gaji / Penghasilan Rutin</option>
                    <option>Laba Usaha / Bisnis</option>
                    <option>Tabungan / Dana Menganggur</option>
                    <option>Bonus / Penjualan Aset</option>
                  </select>
                </div>
              </div>
              <SopFileUploadField
                label="Lampiran Foto / Scan e-KTP *"
                hint="Sesuai data e-KYC pemilik rekening"
                value={depositKtpDoc}
                onChange={setDepositKtpDoc}
              />
              <SopFileUploadField
                label="Lampiran Slip Gaji / Bukti Sumber Dana *"
                hint="Slip gaji, mutasi penghasilan, atau bukti usaha"
                value={depositIncomeDoc}
                onChange={setDepositIncomeDoc}
              />
              <label className="flex items-start gap-2 text-[11px] text-[#3C5249] cursor-pointer">
                <input
                  type="checkbox"
                  checked={depositAgreedSop}
                  onChange={(e) => setDepositAgreedSop(e.target.checked)}
                  className="mt-0.5 rounded accent-[#064E3B]"
                />
                <span>
                  Saya menyetujui ketentuan suku bunga tetap, PPh Final 20% (&gt; Rp 7,5 Jt), dan penalti pencairan sebelum jatuh tempo.
                </span>
              </label>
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
          <form
            onSubmit={handleApplyLoan}
            className="lg:col-span-6 bg-white rounded-3xl border border-[#DCE8E1] p-6 space-y-5"
          >
            <div className="flex items-center justify-between gap-2 text-[#064E3B]">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5" />
                <h3 className="text-sm font-bold">Pengajuan Kredit Berjaminan (SOP Bank)</h3>
              </div>
              <button
                type="button"
                onClick={() => setInfoProductId('pinjaman')}
                className="p-1.5 rounded-full bg-[#ECF5F1] text-[#064E3B] hover:bg-[#DCECE4] transition-colors"
                title="Lihat syarat, ketentuan & agunan Kredit"
                aria-label="Persyaratan Kredit"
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
                onChange={(e) => handleSelectLoanProduct(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2DA] text-sm bg-white"
              >
                {LOAN_PRODUCTS.map((item) => (
                  <option key={item.name} value={item.name}>
                    {item.name} ({item.badge})
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-[#52685F] mt-1.5">{activeLoanConfig.description}</p>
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
                min={activeLoanConfig.minAmount}
                max={activeLoanConfig.maxAmount}
                step={activeLoanConfig.stepAmount}
                value={loanPrincipal}
                onChange={(e) => setLoanPrincipal(Number(e.target.value))}
                className="w-full accent-[#064E3B]"
              />
              <div className="flex justify-between text-[10px] text-[#52685F] mt-1">
                <span>{formatIDR(activeLoanConfig.minAmount)}</span>
                <span>{formatIDR(activeLoanConfig.maxAmount)}</span>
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
              <div className="flex justify-between">
                <span className="text-[#52685F]">Minimal Nilai Agunan (120%)</span>
                <span className="font-semibold text-[#9A7127] tabular-nums">
                  {formatIDR(minRequiredCollateral)}
                </span>
              </div>
              <div className="flex justify-between text-sm pt-1 border-t border-[#D4E6DC]">
                <span className="font-bold text-[#0E2019]">Estimasi Angsuran / Bulan</span>
                <span className="font-bold text-[#064E3B] tabular-nums">
                  {formatIDR(estMonthlyInstallment)}
                </span>
              </div>
            </div>

            {/* Dokumen Identitas & Penghasilan Pemohon */}
            <div className="p-4 rounded-2xl bg-[#F7FAF8] border border-[#DCE8E1] space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#064E3B]">
                1. Dokumen Pemohon (SOP Kredit)
              </p>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-[#3C5249]">
                    Penghasilan Bersih / Bulan (Rp) *
                  </label>
                  {parsedMonthlyIncome > 0 && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        dsrRatio <= 40
                          ? 'bg-[#ECF5F1] text-[#064E3B]'
                          : dsrRatio <= 50
                          ? 'bg-[#FDF7E8] text-[#9A7127]'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      DSR: {dsrRatio}% {dsrRatio <= 40 ? '(Sehat)' : dsrRatio <= 50 ? '(Batas Maks)' : '(Terlalu Tinggi)'}
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  value={loanMonthlyIncome}
                  onChange={(e) => setLoanMonthlyIncome(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3 py-2 rounded-xl border border-[#D4E2DA] bg-white text-xs font-semibold tabular-nums"
                />
              </div>
              <SopFileUploadField
                label="Lampiran Foto e-KTP Pemohon *"
                hint="Foto e-KTP asli jelas terbaca"
                value={loanKtpDoc}
                onChange={setLoanKtpDoc}
                isPhoto
              />
              <SopFileUploadField
                label="Lampiran Slip Gaji 3 Bln / Laporan Keuangan Usaha *"
                hint="Verifikasi kapasitas bayar (Capacity)"
                value={loanIncomeDoc}
                onChange={setLoanIncomeDoc}
              />
            </div>

            {/* Jaminan / Barang Penjamin Wajib */}
            <div className="p-4 rounded-2xl bg-[#FDFBF6] border border-[#EBDAB0] space-y-3">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#9A7127]">
                <ShieldAlert className="w-4 h-4" />
                2. Jaminan &amp; Barang Penjamin (Wajib Agar Kredit Cair)
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#3C5249] mb-1">
                  Jenis Jaminan / Agunan Khusus {activeLoanConfig.name} *
                </label>
                <select
                  value={collateralType}
                  onChange={(e) => setCollateralType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E2D3AC] bg-white text-xs"
                >
                  {activeLoanConfig.collateralTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#3C5249] mb-1">
                  Spesifikasi / Identitas Barang Jaminan *
                </label>
                <input
                  type="text"
                  value={collateralDescription}
                  onChange={(e) => setCollateralDescription(e.target.value)}
                  placeholder={activeLoanConfig.collateralHint}
                  className="w-full px-3 py-2 rounded-xl border border-[#E2D3AC] bg-white text-xs"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#3C5249] mb-1">
                    Estimasi Nilai Taksasi (Rp) *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={collateralValue}
                    onChange={(e) => setCollateralValue(e.target.value.replace(/\D/g, ''))}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2D3AC] bg-white text-xs font-semibold tabular-nums"
                  />
                  <p
                    className={`text-[10px] mt-1 font-medium ${
                      parsedCollateralValue >= minRequiredCollateral
                        ? 'text-[#064E3B]'
                        : 'text-red-700'
                    }`}
                  >
                    {parsedCollateralValue >= minRequiredCollateral
                      ? 'Nilai taksasi memenuhi LTV (≥ 120%)'
                      : `Kurang dari min. ${formatIDR(minRequiredCollateral)}`}
                  </p>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#3C5249] mb-1">
                    Hubungan Penjamin / Pemilik *
                  </label>
                  <select
                    value={guarantorRelation}
                    onChange={(e) => setGuarantorRelation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2D3AC] bg-white text-xs"
                  >
                    <option>Pemohon Sendiri</option>
                    <option>Pasangan (Suami / Istri)</option>
                    <option>Orang Tua / Keluarga</option>
                    <option>Perusahaan / Pihak Penjamin</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#3C5249] mb-1">
                  Nama Lengkap Penjamin / Pemilik Agunan *
                </label>
                <input
                  type="text"
                  value={guarantorName}
                  onChange={(e) => setGuarantorName(e.target.value)}
                  placeholder="Nama sesuai e-KTP pemilik jaminan"
                  className="w-full px-3 py-2 rounded-xl border border-[#E2D3AC] bg-white text-xs"
                />
              </div>

              <SopFileUploadField
                label="Lampiran Foto Fisik Barang Jaminan *"
                hint="Foto unit kendaraan, rumah/properti, atau emas agunan"
                accept="image/*"
                value={collateralPhoto}
                onChange={setCollateralPhoto}
                isPhoto
              />

              <SopFileUploadField
                label="Lampiran Foto Dokumen Kepemilikan Jaminan *"
                hint="Foto BPKB/STNK, SHM/SHGB, Bilyet Deposito, atau SK"
                value={collateralDocPhoto}
                onChange={setCollateralDocPhoto}
                isPhoto
              />

              <label className="flex items-start gap-2 text-[11px] text-[#4D3B18] cursor-pointer">
                <input
                  type="checkbox"
                  checked={loanAgreedSop}
                  onChange={(e) => setLoanAgreedSop(e.target.checked)}
                  className="mt-0.5 rounded accent-[#064E3B]"
                />
                <span>
                  Saya menyatakan barang jaminan bebas sengketa, foto lampiran sesuai kondisi asli, dan bersedia dilakukan pengikatan agunan sesuai SOP Kredit Bank Solvia.
                </span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-[#064E3B] text-white text-sm font-semibold hover:bg-[#043629]"
            >
              Ajukan Kredit &amp; Cairkan ke Rekening Utama
            </button>
          </form>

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

                  {loan.collateral && (
                    <div className="p-3.5 rounded-2xl bg-[#FDFBF6] border border-[#ECE1C8] text-xs space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#9A7127]">
                          Agunan / Barang Penjamin
                        </span>
                        <span className="text-[11px] font-bold text-[#064E3B] tabular-nums">
                          Taksasi {formatIDR(loan.collateral.estimatedValue)}
                        </span>
                      </div>
                      <p className="font-semibold text-[#0E2019]">
                        {loan.collateral.type} — {loan.collateral.description}
                      </p>
                      <p className="text-[11px] text-[#52685F]">
                        Penjamin: {loan.collateral.guarantorName} ({loan.collateral.guarantorRelation})
                      </p>
                      <p className="text-[10px] text-[#3C5249]">
                        Lampiran: {loan.collateral.collateralPhotoName} • {loan.collateral.documentPhotoName} • {loan.collateral.ktpPhotoName}
                      </p>
                    </div>
                  )}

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
