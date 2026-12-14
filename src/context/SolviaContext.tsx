import React, { createContext, useContext, useEffect, useState } from 'react';
import type {
  BankTransaction,
  CardTheme,
  DepositAccount,
  GiroAccount,
  LoanAccount,
  LoanCollateral,
  RedeemedVoucher,
  SavingsPocket,
  SavingsSegment,
  SolviaAppState,
  TransferMethod,
  VoucherCatalogItem,
} from '../types/banking';
import { createInitialDemoState } from '../data/seedData';
import {
  calculateTransferAdminFee,
  DEPOSIT_TERMS,
  getLoanProductConfig,
  getTransferMethodInfo,
  SAVINGS_MIN_INITIAL_DEPOSIT,
  STUDENT_SAVINGS_MIN_INITIAL_DEPOSIT,
  type DepositTermMonths,
} from '../data/products';
import {
  generateAccountNumber,
  generateCardNumber,
  generatePlnToken,
  generatePromoCode,
  generateReferenceNo,
} from '../utils/format';

// Account data is now stored under a separate key so legacy data from
// another demo account cannot override the Mas Anis default.
const STORAGE_KEY = 'solvia_bank_state_v3';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}

interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  nik: string;
  occupation: string;
  city: string;
  initialDeposit: number;
  pin: string;
}

interface TransferPayload {
  recipientName: string;
  bankName: string;
  accountNumber: string;
  amount: number;
  transferMethod?: TransferMethod;
  note?: string;
  saveRecipient?: boolean;
}

interface SolviaContextValue {
  state: SolviaAppState;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notify: (type: ToastMessage['type'], title: string, message?: string) => void;
  loginDemo: () => void;
  loginWithCredentials: (identifier: string, pin: string) => boolean;
  registerCustomer: (payload: RegisterPayload) => void;
  logout: () => void;
  resetDemoData: () => void;
  executeTransfer: (payload: TransferPayload) => BankTransaction | null;
  payQris: (merchantName: string, amount: number) => BankTransaction | null;
  buyPulsa: (phone: string, provider: string, label: string, price: number, points: number) => BankTransaction | null;
  buyPlnToken: (meterId: string, nominal: number, price: number, estKwh: string, points: number) => BankTransaction | null;
  payPlnPostpaid: (meterId: string, customerName: string, billAmount: number) => BankTransaction | null;
  payUkt: (
    universityName: string,
    nim: string,
    studentName: string,
    semester: string,
    uktAmount: number,
    adminFee: number
  ) => BankTransaction | null;
  topUpEwallet: (
    provider: string,
    phone: string,
    nominal: number,
    adminFee: number,
    points: number
  ) => BankTransaction | null;
  payBpjs: (
    bpjsType: string,
    bpjsNumber: string,
    participantName: string,
    months: number,
    billAmount: number,
    adminFee: number
  ) => BankTransaction | null;
  createSavingsPocket: (
    name: string,
    category: string,
    targetAmount: number,
    initialDeposit: number,
    dueDate: string,
    sopDocuments?: string[],
    options?: {
      segment?: SavingsSegment;
      institutionName?: string;
      studentOrEmployeeId?: string;
    }
  ) => boolean;
  topUpSavingsPocket: (pocketId: string, amount: number) => boolean;
  openGiroAccount: (
    businessName: string,
    initialDeposit: number,
    details?: {
      entityType?: string;
      npwp?: string;
      nibNumber?: string;
      sopDocuments?: string[];
    }
  ) => boolean;
  openDepositAccount: (
    principal: number,
    tenorMonths: DepositTermMonths,
    details?: {
      maturityInstruction?: 'Non-ARO' | 'ARO' | 'ARO+';
      sourceOfFunds?: string;
      npwp?: string;
      sopDocuments?: string[];
    }
  ) => boolean;
  transferGiro: (giroId: string, amount: number, direction: 'toMain' | 'fromMain') => boolean;
  applyLoan: (
    productName: string,
    principal: number,
    tenorMonths: number,
    annualRate: number,
    collateral?: LoanCollateral
  ) => boolean;
  payLoanInstallment: (loanId: string) => boolean;
  addGamePoints: (points: number, gameName: string) => void;
  claimDailySpin: (points: number) => boolean;
  redeemVoucher: (item: VoucherCatalogItem) => RedeemedVoucher | null;
  toggleVoucherUsed: (voucherId: string) => void;
  updateCardTheme: (theme: CardTheme) => void;
  toggleCardFreeze: () => void;
  updateDailyLimit: (limit: number) => void;
  updatePin: (newPin: string) => void;
  toggleBiometric: () => void;
  topUpBalanceDemo: (amount: number) => void;
}

const SolviaContext = createContext<SolviaContextValue | null>(null);

export const SolviaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<SolviaAppState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const storedState = JSON.parse(raw) as SolviaAppState;
        return {
          ...storedState,
          deposits: storedState.deposits ?? [],
          savingsPockets: (storedState.savingsPockets ?? []).map((p) => ({
            ...p,
            segment: p.segment ?? 'pekerja',
          })),
        };
      }
    } catch {
      // Fallback to demo state
    }
    return createInitialDemoState();
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const notify = (type: ToastMessage['type'], title: string, message?: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const loginDemo = () => {
    setState((prev) => ({ ...prev, isAuthenticated: true }));
    notify('success', 'Selamat datang di Solvia', 'Masuk sebagai nasabah terverifikasi.');
  };

  const loginWithCredentials = (identifier: string, pin: string): boolean => {
    const clean = identifier.trim().toLowerCase();
    const matchesUser =
      clean === state.customer.email.toLowerCase() ||
      clean === state.customer.phone ||
      clean === state.customer.accountNumber.toLowerCase() ||
      clean === 'demo';
    if (!matchesUser) {
      notify('error', 'Akun tidak ditemukan', 'Gunakan email, nomor HP, atau masuk melalui Demo Nasabah.');
      return false;
    }
    if (pin !== state.customer.pin) {
      notify('error', 'PIN transaksi salah', 'Periksa kembali 6 digit PIN Anda.');
      return false;
    }
    setState((prev) => ({ ...prev, isAuthenticated: true }));
    notify('success', 'Berhasil Masuk', `Halo, ${state.customer.fullName}`);
    return true;
  };

  const registerCustomer = (payload: RegisterPayload) => {
    const base = createInitialDemoState();
    const newAccountNo = generateAccountNumber();
    const newCardNo = generateCardNumber();
    const nowIso = new Date().toISOString();

    const welcomeTx: BankTransaction = {
      id: `tx-${Date.now()}`,
      referenceNo: generateReferenceNo(),
      title: 'Setoran Awal Pembukaan Rekening',
      subtitle: `Rekening Solvia • ${newAccountNo}`,
      category: 'topup',
      direction: 'in',
      amount: payload.initialDeposit,
      adminFee: 0,
      timestamp: nowIso,
      status: 'Berhasil',
    };

    setState({
      ...base,
      isAuthenticated: true,
      customer: {
        id: `cust-${Date.now()}`,
        fullName: payload.fullName.trim(),
        email: payload.email.trim(),
        phone: payload.phone.trim(),
        nik: payload.nik.trim(),
        occupation: payload.occupation.trim() || 'Profesional',
        city: payload.city.trim() || 'Palembang',
        accountNumber: newAccountNo,
        balance: payload.initialDeposit,
        points: 250, // Bonus pembukaan rekening
        cardNumber: newCardNo,
        cardExpiry: '11/31',
        cardCvv: String(Math.floor(100 + Math.random() * 899)),
        cardTheme: 'emerald',
        cardFrozen: false,
        dailyLimit: 50000000,
        pin: payload.pin,
        kycStatus: 'Terverifikasi',
        joinedAt: nowIso,
        lastSpinDate: null,
        biometricEnabled: true,
      },
      savingsPockets: [],
      giroAccounts: [],
      deposits: [],
      loans: [],
      transactions: [welcomeTx],
      redeemedVouchers: [],
    });

    notify('success', 'Rekening Solvia Aktif', 'Selamat! Anda mendapat bonus 250 Solvia Poin.');
  };

  const logout = () => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
  };

  const resetDemoData = () => {
    const fresh = createInitialDemoState();
    fresh.isAuthenticated = true;
    setState(fresh);
    notify('info', 'Data Demo Diatur Ulang', 'Seluruh saldo, produk, dan mutasi dikembalikan ke awal.');
  };

  const executeTransfer = (payload: TransferPayload): BankTransaction | null => {
    if (state.customer.cardFrozen) {
      notify('error', 'Rekening Terkunci Sementara', 'Buka kunci kartu/rekening terlebih dahulu di menu Pengaturan.');
      return null;
    }
    const isInternal = payload.bankName.toLowerCase().includes('solvia');
    const method: TransferMethod = payload.transferMethod ?? 'BI FAST';
    const methodInfo = getTransferMethodInfo(method);
    const adminFee = calculateTransferAdminFee(method, payload.amount, isInternal);
    const totalDebit = payload.amount + adminFee;

    if (payload.amount < methodInfo.minAmount) {
      notify('error', 'Nominal Terlalu Kecil', `Minimal transfer adalah Rp ${methodInfo.minAmount.toLocaleString('id-ID')}.`);
      return null;
    }
    if (!isInternal && payload.amount > methodInfo.maxAmount) {
      notify(
        'error',
        `Melebihi Batas ${methodInfo.label}`,
        `Maksimal transfer via ${methodInfo.label} adalah Rp ${methodInfo.maxAmount.toLocaleString('id-ID')}.`
      );
      return null;
    }
    if (totalDebit > state.customer.balance) {
      notify('error', 'Saldo Tidak Mencukupi', 'Periksa kembali saldo rekening utama Anda.');
      return null;
    }

    const cleanBankName = payload.bankName.replace(' (Bebas Biaya)', '');
    const tx: BankTransaction = {
      id: `tx-${Date.now()}`,
      referenceNo: generateReferenceNo(),
      title: `Transfer ke ${payload.recipientName}`,
      subtitle: isInternal
        ? `${cleanBankName} • ${payload.accountNumber}`
        : `${cleanBankName} (${method}) • ${payload.accountNumber}`,
      category: 'transfer',
      direction: 'out',
      amount: totalDebit,
      adminFee,
      timestamp: new Date().toISOString(),
      status: 'Berhasil',
      metadata: {
        recipientAccount: payload.accountNumber,
        recipientBank: payload.bankName,
        transferMethod: isInternal ? undefined : method,
        note: payload.note || undefined,
        pointsEarned: 15,
      },
    };

    setState((prev) => {
      const exists = prev.recipients.some((r) => r.accountNumber === payload.accountNumber);
      const initials = payload.recipientName
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

      return {
        ...prev,
        customer: {
          ...prev.customer,
          balance: prev.customer.balance - totalDebit,
          points: prev.customer.points + 15,
        },
        transactions: [tx, ...prev.transactions],
        recipients:
          payload.saveRecipient && !exists
            ? [
                {
                  id: `rec-${Date.now()}`,
                  name: payload.recipientName,
                  bankName: payload.bankName,
                  accountNumber: payload.accountNumber,
                  initials: initials || 'SL',
                },
                ...prev.recipients,
              ]
            : prev.recipients,
      };
    });

    notify('success', 'Transfer Berhasil', `Dana terkirim ke ${payload.recipientName} (+15 Poin).`);
    return tx;
  };

  const payQris = (merchantName: string, amount: number): BankTransaction | null => {
    if (amount <= 0 || amount > state.customer.balance) {
      notify('error', 'Pembayaran QRIS Gagal', 'Saldo tidak mencukupi atau nominal tidak valid.');
      return null;
    }
    const pts = Math.max(5, Math.floor(amount / 10000) * 3);
    const tx: BankTransaction = {
      id: `tx-${Date.now()}`,
      referenceNo: generateReferenceNo(),
      title: `QRIS ${merchantName}`,
      subtitle: 'Pembayaran QRIS Instan',
      category: 'qris',
      direction: 'out',
      amount,
      adminFee: 0,
      timestamp: new Date().toISOString(),
      status: 'Berhasil',
      metadata: {
        merchantName,
        pointsEarned: pts,
      },
    };
    setState((prev) => ({
      ...prev,
      customer: {
        ...prev.customer,
        balance: prev.customer.balance - amount,
        points: prev.customer.points + pts,
      },
      transactions: [tx, ...prev.transactions],
    }));
    notify('success', 'QRIS Berhasil Dibayar', `${merchantName} • +${pts} Poin Solvia`);
    return tx;
  };

  const buyPulsa = (
    phone: string,
    provider: string,
    label: string,
    price: number,
    points: number
  ): BankTransaction | null => {
    if (price > state.customer.balance) {
      notify('error', 'Saldo Tidak Mencukupi', 'Saldo utama tidak cukup untuk pembelian ini.');
      return null;
    }
    const tx: BankTransaction = {
      id: `tx-${Date.now()}`,
      referenceNo: generateReferenceNo(),
      title: `${label} (${provider})`,
      subtitle: phone,
      category: 'pulsa',
      direction: 'out',
      amount: price,
      adminFee: 0,
      timestamp: new Date().toISOString(),
      status: 'Berhasil',
      metadata: {
        phoneNumber: phone,
        provider,
        pointsEarned: points,
      },
    };
    setState((prev) => ({
      ...prev,
      customer: {
        ...prev.customer,
        balance: prev.customer.balance - price,
        points: prev.customer.points + points,
      },
      transactions: [tx, ...prev.transactions],
    }));
    notify('success', 'Pembelian Berhasil', `${label} ke ${phone} (+${points} Poin).`);
    return tx;
  };

  const buyPlnToken = (
    meterId: string,
    nominal: number,
    price: number,
    estKwh: string,
    points: number
  ): BankTransaction | null => {
    if (price > state.customer.balance) {
      notify('error', 'Saldo Tidak Mencukupi', 'Saldo utama tidak cukup untuk membeli token listrik.');
      return null;
    }
    const token = generatePlnToken();
    const tx: BankTransaction = {
      id: `tx-${Date.now()}`,
      referenceNo: generateReferenceNo(),
      title: `Token Listrik PLN ${nominal.toLocaleString('id-ID')}`,
      subtitle: `ID Pelanggan ${meterId}`,
      category: 'pln',
      direction: 'out',
      amount: price,
      adminFee: 2500,
      timestamp: new Date().toISOString(),
      status: 'Berhasil',
      metadata: {
        meterId,
        plnToken: token,
        kwhAmount: estKwh,
        pointsEarned: points,
      },
    };
    setState((prev) => ({
      ...prev,
      customer: {
        ...prev.customer,
        balance: prev.customer.balance - price,
        points: prev.customer.points + points,
      },
      transactions: [tx, ...prev.transactions],
    }));
    notify('success', 'Token Listrik Terbit', `Kode stroom siap dimasukkan ke meteran (+${points} Poin).`);
    return tx;
  };

  const payPlnPostpaid = (
    meterId: string,
    customerName: string,
    billAmount: number
  ): BankTransaction | null => {
    const adminFee = 2500;
    const total = billAmount + adminFee;
    if (total > state.customer.balance) {
      notify('error', 'Saldo Tidak Mencukupi', 'Saldo utama tidak cukup untuk membayar tagihan PLN.');
      return null;
    }
    const points = 60;
    const tx: BankTransaction = {
      id: `tx-${Date.now()}`,
      referenceNo: generateReferenceNo(),
      title: `Tagihan Listrik Pascabayar`,
      subtitle: `${meterId} • ${customerName}`,
      category: 'pln',
      direction: 'out',
      amount: total,
      adminFee,
      timestamp: new Date().toISOString(),
      status: 'Berhasil',
      metadata: {
        meterId,
        pointsEarned: points,
      },
    };
    setState((prev) => ({
      ...prev,
      customer: {
        ...prev.customer,
        balance: prev.customer.balance - total,
        points: prev.customer.points + points,
      },
      transactions: [tx, ...prev.transactions],
    }));
    notify('success', 'Tagihan PLN Lunas', `Pembayaran atas nama ${customerName} berhasil (+${points} Poin).`);
    return tx;
  };

  const payUkt = (
    universityName: string,
    nim: string,
    studentName: string,
    semester: string,
    uktAmount: number,
    adminFee: number
  ): BankTransaction | null => {
    const total = uktAmount + adminFee;
    if (total > state.customer.balance) {
      notify('error', 'Saldo Tidak Mencukupi', 'Saldo utama tidak cukup untuk membayar UKT universitas.');
      return null;
    }
    const points = 80;
    const tx: BankTransaction = {
      id: `tx-${Date.now()}`,
      referenceNo: generateReferenceNo(),
      title: `Bayar UKT ${universityName}`,
      subtitle: `NIM ${nim} • ${studentName}`,
      category: 'ukt',
      direction: 'out',
      amount: total,
      adminFee,
      timestamp: new Date().toISOString(),
      status: 'Berhasil',
      metadata: {
        universityName,
        nim,
        studentName,
        semester,
        pointsEarned: points,
        note: `${semester} • NIM ${nim}`,
      },
    };
    setState((prev) => ({
      ...prev,
      customer: {
        ...prev.customer,
        balance: prev.customer.balance - total,
        points: prev.customer.points + points,
      },
      transactions: [tx, ...prev.transactions],
    }));
    notify('success', 'Pembayaran UKT Berhasil', `UKT ${universityName} (NIM ${nim}) lunas (+${points} Poin).`);
    return tx;
  };

  const topUpEwallet = (
    provider: string,
    phone: string,
    nominal: number,
    adminFee: number,
    points: number
  ): BankTransaction | null => {
    const total = nominal + adminFee;
    if (nominal < 10000 || total > state.customer.balance) {
      notify('error', 'Top-Up E-Wallet Gagal', 'Nominal minimal Rp 10.000 dan pastikan saldo mencukupi.');
      return null;
    }
    const tx: BankTransaction = {
      id: `tx-${Date.now()}`,
      referenceNo: generateReferenceNo(),
      title: `Top-Up ${provider} Rp ${nominal.toLocaleString('id-ID')}`,
      subtitle: phone,
      category: 'ewallet',
      direction: 'out',
      amount: total,
      adminFee,
      timestamp: new Date().toISOString(),
      status: 'Berhasil',
      metadata: {
        provider,
        phoneNumber: phone,
        pointsEarned: points,
      },
    };
    setState((prev) => ({
      ...prev,
      customer: {
        ...prev.customer,
        balance: prev.customer.balance - total,
        points: prev.customer.points + points,
      },
      transactions: [tx, ...prev.transactions],
    }));
    notify('success', `Top-Up ${provider} Berhasil`, `Saldo ${provider} ke ${phone} bertambah (+${points} Poin).`);
    return tx;
  };

  const payBpjs = (
    bpjsType: string,
    bpjsNumber: string,
    participantName: string,
    months: number,
    billAmount: number,
    adminFee: number
  ): BankTransaction | null => {
    const total = billAmount + adminFee;
    if (total > state.customer.balance) {
      notify('error', 'Saldo Tidak Mencukupi', 'Saldo utama tidak cukup untuk membayar iuran BPJS.');
      return null;
    }
    const points = 40;
    const tx: BankTransaction = {
      id: `tx-${Date.now()}`,
      referenceNo: generateReferenceNo(),
      title: `Pembayaran ${bpjsType}`,
      subtitle: `${bpjsNumber} • ${participantName} (${months} Bln)`,
      category: 'bpjs',
      direction: 'out',
      amount: total,
      adminFee,
      timestamp: new Date().toISOString(),
      status: 'Berhasil',
      metadata: {
        bpjsType,
        bpjsNumber,
        bpjsMonths: months,
        pointsEarned: points,
        note: `${bpjsType} • Periode ${months} Bulan`,
      },
    };
    setState((prev) => ({
      ...prev,
      customer: {
        ...prev.customer,
        balance: prev.customer.balance - total,
        points: prev.customer.points + points,
      },
      transactions: [tx, ...prev.transactions],
    }));
    notify('success', `${bpjsType} Lunas`, `Iuran ${months} bulan untuk ${participantName} berhasil (+${points} Poin).`);
    return tx;
  };

  const createSavingsPocket = (
    name: string,
    category: string,
    targetAmount: number,
    initialDeposit: number,
    dueDate: string,
    sopDocuments?: string[],
    options?: {
      segment?: SavingsSegment;
      institutionName?: string;
      studentOrEmployeeId?: string;
    }
  ): boolean => {
    const segment: SavingsSegment = options?.segment ?? 'pekerja';
    const minDeposit =
      segment === 'pelajar' ? STUDENT_SAVINGS_MIN_INITIAL_DEPOSIT : SAVINGS_MIN_INITIAL_DEPOSIT;
    const interestRate = segment === 'pelajar' ? 4.25 : 5.0;

    if (initialDeposit < minDeposit) {
      notify(
        'error',
        'Setoran Awal Belum Memenuhi Syarat',
        `Setoran awal minimal Tabungan ${segment === 'pelajar' ? 'Pelajar' : 'Pekerja'} adalah Rp ${minDeposit.toLocaleString('id-ID')}.`
      );
      return false;
    }
    if (initialDeposit > state.customer.balance) {
      notify('error', 'Saldo Tidak Mencukupi', 'Setoran awal melebihi saldo rekening utama.');
      return false;
    }
    const newPocket: SavingsPocket = {
      id: `sav-${Date.now()}`,
      name,
      segment,
      category,
      targetAmount,
      currentAmount: initialDeposit,
      interestRate,
      dueDate,
      institutionName: options?.institutionName,
      studentOrEmployeeId: options?.studentOrEmployeeId,
      sopDocuments,
    };
    const txList: BankTransaction[] =
      initialDeposit > 0
        ? [
            {
              id: `tx-${Date.now()}`,
              referenceNo: generateReferenceNo(),
              title: `Pembukaan Kantong ${name}`,
              subtitle: segment === 'pelajar' ? 'Tabungan Pelajar Solvia' : 'Tabungan Pekerja Solvia',
              category: 'tabungan',
              direction: 'out',
              amount: initialDeposit,
              adminFee: 0,
              timestamp: new Date().toISOString(),
              status: 'Berhasil',
              metadata: sopDocuments?.length
                ? { note: `Dokumen SOP: ${sopDocuments.join(', ')}` }
                : undefined,
            },
          ]
        : [];

    setState((prev) => ({
      ...prev,
      customer: {
        ...prev.customer,
        balance: prev.customer.balance - initialDeposit,
        points: prev.customer.points + 30,
      },
      savingsPockets: [newPocket, ...prev.savingsPockets],
      transactions: [...txList, ...prev.transactions],
    }));
    notify(
      'success',
      `Tabungan ${segment === 'pelajar' ? 'Pelajar' : 'Pekerja'} Dibuat`,
      `${name} aktif dengan bunga ${interestRate.toFixed(2).replace('.', ',')}% p.a.`
    );
    return true;
  };

  const topUpSavingsPocket = (pocketId: string, amount: number): boolean => {
    if (amount <= 0 || amount > state.customer.balance) {
      notify('error', 'Nominal Tidak Valid', 'Pastikan nominal positif dan saldo mencukupi.');
      return false;
    }
    const pocket = state.savingsPockets.find((p) => p.id === pocketId);
    if (!pocket) return false;

    const tx: BankTransaction = {
      id: `tx-${Date.now()}`,
      referenceNo: generateReferenceNo(),
      title: `Setoran ke ${pocket.name}`,
      subtitle: 'Tabungan Solvia Target',
      category: 'tabungan',
      direction: 'out',
      amount,
      adminFee: 0,
      timestamp: new Date().toISOString(),
      status: 'Berhasil',
    };

    setState((prev) => ({
      ...prev,
      customer: {
        ...prev.customer,
        balance: prev.customer.balance - amount,
        points: prev.customer.points + 15,
      },
      savingsPockets: prev.savingsPockets.map((p) =>
        p.id === pocketId ? { ...p, currentAmount: p.currentAmount + amount } : p
      ),
      transactions: [tx, ...prev.transactions],
    }));
    notify('success', 'Tabungan Bertambah', `Berhasil menabung ke ${pocket.name}.`);
    return true;
  };

  const openGiroAccount = (
    businessName: string,
    initialDeposit: number,
    details?: {
      entityType?: string;
      npwp?: string;
      nibNumber?: string;
      sopDocuments?: string[];
    }
  ): boolean => {
    if (initialDeposit > state.customer.balance) {
      notify('error', 'Saldo Tidak Mencukupi', 'Saldo rekening utama tidak cukup untuk setoran giro.');
      return false;
    }
    const accNo = generateAccountNumber().replace('8801', '8809');
    const giro: GiroAccount = {
      id: `giro-${Date.now()}`,
      businessName,
      entityType: details?.entityType,
      npwp: details?.npwp,
      nibNumber: details?.nibNumber,
      accountNumber: accNo,
      balance: initialDeposit,
      interestRate: 2.25,
      chequeAvailable: 25,
      status: 'Aktif',
      monthlyTurnover: initialDeposit,
      sopDocuments: details?.sopDocuments,
    };
    const tx: BankTransaction = {
      id: `tx-${Date.now()}`,
      referenceNo: generateReferenceNo(),
      title: `Pembukaan Giro ${businessName}`,
      subtitle: `Rekening Giro • ${accNo}`,
      category: 'giro',
      direction: 'out',
      amount: initialDeposit,
      adminFee: 0,
      timestamp: new Date().toISOString(),
      status: 'Berhasil',
      metadata: details?.sopDocuments?.length
        ? { note: `Dokumen SOP: ${details.sopDocuments.join(', ')}` }
        : undefined,
    };
    setState((prev) => ({
      ...prev,
      customer: {
        ...prev.customer,
        balance: prev.customer.balance - initialDeposit,
        points: prev.customer.points + 50,
      },
      giroAccounts: [giro, ...prev.giroAccounts],
      transactions: [tx, ...prev.transactions],
    }));
    notify('success', 'Rekening Giro Aktif', `Nomor rekening giro ${accNo} siap digunakan.`);
    return true;
  };

  const openDepositAccount = (
    principal: number,
    tenorMonths: DepositTermMonths,
    details?: {
      maturityInstruction?: 'Non-ARO' | 'ARO' | 'ARO+';
      sourceOfFunds?: string;
      npwp?: string;
      sopDocuments?: string[];
    }
  ): boolean => {
    const term = DEPOSIT_TERMS.find((item) => item.months === tenorMonths);
    if (principal < 1000000 || !term) {
      notify('error', 'Pembukaan Deposito', 'Setoran minimal Rp 1.000.000 dan pilih tenor yang tersedia.');
      return false;
    }
    if (principal > state.customer.balance) {
      notify('error', 'Saldo Tidak Mencukupi', 'Setoran awal melebihi saldo rekening utama.');
      return false;
    }

    const openedAt = new Date();
    const maturity = new Date(openedAt);
    const openingDay = openedAt.getDate();
    maturity.setDate(1);
    maturity.setMonth(maturity.getMonth() + tenorMonths);
    const lastDayOfMaturityMonth = new Date(
      maturity.getFullYear(),
      maturity.getMonth() + 1,
      0
    ).getDate();
    maturity.setDate(Math.min(openingDay, lastDayOfMaturityMonth));

    const deposit: DepositAccount = {
      id: `dep-${Date.now()}`,
      principal,
      interestRateAnnual: term.interestRateAnnual,
      tenorMonths,
      openedAt: openedAt.toISOString(),
      maturityDate: maturity.toISOString().split('T')[0],
      maturityInstruction: details?.maturityInstruction,
      sourceOfFunds: details?.sourceOfFunds,
      npwp: details?.npwp,
      sopDocuments: details?.sopDocuments,
    };
    const tx: BankTransaction = {
      id: `tx-${Date.now()}`,
      referenceNo: generateReferenceNo(),
      title: 'Pembukaan Deposito Solvia',
      subtitle: `Deposito ${tenorMonths} bulan • ${term.interestRateAnnual}% p.a.`,
      category: 'deposito',
      direction: 'out',
      amount: principal,
      adminFee: 0,
      timestamp: openedAt.toISOString(),
      status: 'Berhasil',
      metadata: details?.sopDocuments?.length
        ? {
            note: `${details.maturityInstruction ?? 'Non-ARO'} • Sumber: ${
              details.sourceOfFunds ?? 'Rekening Utama'
            }`,
          }
        : undefined,
    };

    setState((prev) => ({
      ...prev,
      customer: {
        ...prev.customer,
        balance: prev.customer.balance - principal,
      },
      deposits: [deposit, ...prev.deposits],
      transactions: [tx, ...prev.transactions],
    }));
    notify('success', 'Deposito Dibuka', `Deposito ${tenorMonths} bulan berhasil didaftarkan.`);
    return true;
  };

  const transferGiro = (giroId: string, amount: number, direction: 'toMain' | 'fromMain'): boolean => {
    const giro = state.giroAccounts.find((g) => g.id === giroId);
    if (!giro || amount <= 0) return false;
    if (direction === 'fromMain' && amount > state.customer.balance) {
      notify('error', 'Saldo Rekening Utama Kurang', 'Periksa kembali saldo Anda.');
      return false;
    }
    if (direction === 'toMain' && amount > giro.balance) {
      notify('error', 'Saldo Giro Kurang', 'Dana pada rekening giro tidak mencukupi.');
      return false;
    }

    const tx: BankTransaction = {
      id: `tx-${Date.now()}`,
      referenceNo: generateReferenceNo(),
      title:
        direction === 'toMain'
          ? `Pemindahbukuan dari Giro ${giro.businessName}`
          : `Setoran ke Giro ${giro.businessName}`,
      subtitle: giro.accountNumber,
      category: 'giro',
      direction: direction === 'toMain' ? 'in' : 'out',
      amount,
      adminFee: 0,
      timestamp: new Date().toISOString(),
      status: 'Berhasil',
    };

    setState((prev) => ({
      ...prev,
      customer: {
        ...prev.customer,
        balance:
          direction === 'toMain' ? prev.customer.balance + amount : prev.customer.balance - amount,
      },
      giroAccounts: prev.giroAccounts.map((g) =>
        g.id === giroId
          ? {
              ...g,
              balance: direction === 'toMain' ? g.balance - amount : g.balance + amount,
              monthlyTurnover: g.monthlyTurnover + amount,
            }
          : g
      ),
      transactions: [tx, ...prev.transactions],
    }));
    notify('success', 'Pemindahbukuan Giro Berhasil');
    return true;
  };

  const applyLoan = (
    productName: string,
    principal: number,
    tenorMonths: number,
    annualRate: number,
    collateral?: LoanCollateral
  ): boolean => {
    const productConfig = getLoanProductConfig(productName);
    if (principal < productConfig.minAmount || principal > productConfig.maxAmount) {
      notify(
        'error',
        'Plafon Melebihi Batas Produk',
        `${productConfig.name} memiliki plafon Rp ${productConfig.minAmount.toLocaleString('id-ID')} – Rp ${productConfig.maxAmount.toLocaleString('id-ID')}.`
      );
      return false;
    }
    if (!collateral || !collateral.collateralPhotoName || !collateral.documentPhotoName) {
      notify(
        'error',
        'Agunan & Lampiran Foto Wajib',
        'Sesuai SOP Kredit Bank, lampirkan jaminan beserta foto fisik barang & dokumen kepemilikannya.'
      );
      return false;
    }
    if (!productConfig.collateralTypes.includes(collateral.type)) {
      notify(
        'error',
        'Jenis Jaminan Tidak Sesuai Produk',
        `${productConfig.name} hanya menerima agunan: ${productConfig.collateralTypes.join(', ')}.`
      );
      return false;
    }
    if (collateral.estimatedValue < principal * 1.2) {
      notify(
        'error',
        'Nilai Taksasi Jaminan Kurang',
        'Nilai taksasi agunan minimal 120% dari plafon kredit yang diajukan.'
      );
      return false;
    }

    const totalInterest = principal * (annualRate / 100) * (tenorMonths / 12);
    const monthlyInstallment = Math.round((principal + totalInterest) / tenorMonths);
    const nextDue = new Date(Date.now() + 30 * 86400 * 1000).toISOString().split('T')[0];

    const newLoan: LoanAccount = {
      id: `loan-${Date.now()}`,
      productName,
      principal,
      remainingPrincipal: principal,
      interestRateAnnual: annualRate,
      tenorMonths,
      paidMonths: 0,
      monthlyInstallment,
      nextDueDate: nextDue,
      status: 'Aktif',
      collateral,
    };

    const tx: BankTransaction = {
      id: `tx-${Date.now()}`,
      referenceNo: generateReferenceNo(),
      title: `Pencairan ${productName}`,
      subtitle: `Tenor ${tenorMonths} bln • Agunan ${collateral.type}`,
      category: 'pinjaman',
      direction: 'in',
      amount: principal,
      adminFee: 0,
      timestamp: new Date().toISOString(),
      status: 'Berhasil',
      metadata: {
        note: `Jaminan: ${collateral.description} (Penjamin: ${collateral.guarantorName})`,
      },
    };

    setState((prev) => ({
      ...prev,
      customer: {
        ...prev.customer,
        balance: prev.customer.balance + principal,
      },
      loans: [newLoan, ...prev.loans],
      transactions: [tx, ...prev.transactions],
    }));

    notify('success', 'Pinjaman Disetujui & Cair', `Dana Rp ${principal.toLocaleString('id-ID')} masuk ke saldo utama.`);
    return true;
  };

  const payLoanInstallment = (loanId: string): boolean => {
    const loan = state.loans.find((l) => l.id === loanId);
    if (!loan || loan.status === 'Lunas') return false;
    if (loan.monthlyInstallment > state.customer.balance) {
      notify('error', 'Saldo Tidak Mencukupi', 'Saldo utama tidak cukup untuk membayar cicilan bulan ini.');
      return false;
    }
    const nextPaid = loan.paidMonths + 1;
    const isFinished = nextPaid >= loan.tenorMonths;
    const principalPortion = Math.round(loan.principal / loan.tenorMonths);
    const nextRemaining = isFinished ? 0 : Math.max(0, loan.remainingPrincipal - principalPortion);

    const tx: BankTransaction = {
      id: `tx-${Date.now()}`,
      referenceNo: generateReferenceNo(),
      title: `Cicilan ke-${nextPaid} ${loan.productName}`,
      subtitle: `Tenor ${nextPaid}/${loan.tenorMonths} bulan`,
      category: 'pinjaman',
      direction: 'out',
      amount: loan.monthlyInstallment,
      adminFee: 0,
      timestamp: new Date().toISOString(),
      status: 'Berhasil',
      metadata: { pointsEarned: 25 },
    };

    setState((prev) => ({
      ...prev,
      customer: {
        ...prev.customer,
        balance: prev.customer.balance - loan.monthlyInstallment,
        points: prev.customer.points + 25,
      },
      loans: prev.loans.map((l) =>
        l.id === loanId
          ? {
              ...l,
              paidMonths: nextPaid,
              remainingPrincipal: nextRemaining,
              status: isFinished ? 'Lunas' : 'Aktif',
            }
          : l
      ),
      transactions: [tx, ...prev.transactions],
    }));

    notify('success', isFinished ? 'Pinjaman Lunas!' : 'Cicilan Berhasil Dibayar', 'Anda mendapat +25 Poin Solvia.');
    return true;
  };

  const addGamePoints = (points: number, gameName: string) => {
    if (points <= 0) return;
    setState((prev) => ({
      ...prev,
      customer: {
        ...prev.customer,
        points: prev.customer.points + points,
      },
    }));
    notify('success', `+${points} Poin Solvia!`, `Hadiah dari permainan ${gameName}.`);
  };

  const claimDailySpin = (points: number): boolean => {
    const today = new Date().toISOString().split('T')[0];
    if (state.customer.lastSpinDate === today) {
      notify('info', 'Kesempatan Hari Ini Sudah Terpakai', 'Kembali lagi besok untuk memutar Roda Zamrud.');
      return false;
    }
    setState((prev) => ({
      ...prev,
      customer: {
        ...prev.customer,
        points: prev.customer.points + points,
        lastSpinDate: today,
      },
    }));
    notify('success', `Selamat! +${points} Poin`, 'Poin harian langsung ditambahkan ke akun Anda.');
    return true;
  };

  const redeemVoucher = (item: VoucherCatalogItem): RedeemedVoucher | null => {
    if (state.customer.points < item.pointsCost) {
      notify('error', 'Poin Belum Cukup', `Mainkan mini-game Solvia Play untuk mengumpulkan ${item.pointsCost - state.customer.points} poin lagi.`);
      return null;
    }
    const now = new Date();
    const expires = new Date(now.getTime() + item.validDays * 86400 * 1000);
    const voucher: RedeemedVoucher = {
      id: `rv-${Date.now()}`,
      catalogId: item.id,
      brand: item.brand,
      title: item.title,
      discountBadge: item.discountBadge,
      promoCode: generatePromoCode(item.brand),
      redeemedAt: now.toISOString(),
      expiresAt: expires.toISOString(),
      used: false,
    };

    const tx: BankTransaction = {
      id: `tx-${Date.now()}`,
      referenceNo: generateReferenceNo(),
      title: `Penukaran Kupon ${item.brand}`,
      subtitle: `${item.pointsCost} Poin Solvia`,
      category: 'reward',
      direction: 'out',
      amount: 0,
      adminFee: 0,
      timestamp: now.toISOString(),
      status: 'Berhasil',
    };

    setState((prev) => ({
      ...prev,
      customer: {
        ...prev.customer,
        points: prev.customer.points - item.pointsCost,
      },
      redeemedVouchers: [voucher, ...prev.redeemedVouchers],
      transactions: [tx, ...prev.transactions],
    }));

    notify('success', 'Kupon Berhasil Ditukar!', `Kode promo ${voucher.promoCode} siap disalin.`);
    return voucher;
  };

  const toggleVoucherUsed = (voucherId: string) => {
    setState((prev) => ({
      ...prev,
      redeemedVouchers: prev.redeemedVouchers.map((v) =>
        v.id === voucherId ? { ...v, used: !v.used } : v
      ),
    }));
  };

  const updateCardTheme = (theme: CardTheme) => {
    setState((prev) => ({
      ...prev,
      customer: { ...prev.customer, cardTheme: theme },
    }));
  };

  const toggleCardFreeze = () => {
    setState((prev) => {
      const next = !prev.customer.cardFrozen;
      notify(next ? 'info' : 'success', next ? 'Kartu Dibekukan' : 'Kartu Diaktifkan Kembali');
      return {
        ...prev,
        customer: { ...prev.customer, cardFrozen: next },
      };
    });
  };

  const updateDailyLimit = (limit: number) => {
    setState((prev) => ({
      ...prev,
      customer: { ...prev.customer, dailyLimit: limit },
    }));
    notify('success', 'Limit Harian Diperbarui');
  };

  const updatePin = (newPin: string) => {
    setState((prev) => ({
      ...prev,
      customer: { ...prev.customer, pin: newPin },
    }));
    notify('success', 'PIN Transaksi Diperbarui');
  };

  const toggleBiometric = () => {
    setState((prev) => ({
      ...prev,
      customer: { ...prev.customer, biometricEnabled: !prev.customer.biometricEnabled },
    }));
  };

  const topUpBalanceDemo = (amount: number) => {
    const tx: BankTransaction = {
      id: `tx-${Date.now()}`,
      referenceNo: generateReferenceNo(),
      title: 'Isi Saldo Rekening Solvia',
      subtitle: 'Virtual Account Top Up',
      category: 'topup',
      direction: 'in',
      amount,
      adminFee: 0,
      timestamp: new Date().toISOString(),
      status: 'Berhasil',
    };
    setState((prev) => ({
      ...prev,
      customer: { ...prev.customer, balance: prev.customer.balance + amount },
      transactions: [tx, ...prev.transactions],
    }));
    notify('success', 'Saldo Ditambahkan', `+Rp ${amount.toLocaleString('id-ID')}`);
  };

  return (
    <SolviaContext.Provider
      value={{
        state,
        toasts,
        dismissToast,
        notify,
        loginDemo,
        loginWithCredentials,
        registerCustomer,
        logout,
        resetDemoData,
        executeTransfer,
        payQris,
        buyPulsa,
        buyPlnToken,
        payPlnPostpaid,
        payUkt,
        topUpEwallet,
        payBpjs,
        createSavingsPocket,
        topUpSavingsPocket,
        openGiroAccount,
        openDepositAccount,
        transferGiro,
        applyLoan,
        payLoanInstallment,
        addGamePoints,
        claimDailySpin,
        redeemVoucher,
        toggleVoucherUsed,
        updateCardTheme,
        toggleCardFreeze,
        updateDailyLimit,
        updatePin,
        toggleBiometric,
        topUpBalanceDemo,
      }}
    >
      {children}
    </SolviaContext.Provider>
  );
};

export function useSolvia() {
  const ctx = useContext(SolviaContext);
  if (!ctx) throw new Error('useSolvia must be used within SolviaProvider');
  return ctx;
}
