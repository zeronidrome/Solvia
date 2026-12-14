export type NavSection =
  | 'dashboard'
  | 'transfer'
  | 'bills'
  | 'products'
  | 'history'
  | 'play'
  | 'settings';

export type CardTheme = 'emerald' | 'gold' | 'ivory';

export interface CustomerProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  nik: string;
  occupation: string;
  city: string;
  accountNumber: string;
  balance: number;
  points: number;
  cardNumber: string;
  cardExpiry: string;
  cardCvv: string;
  cardTheme: CardTheme;
  cardFrozen: boolean;
  dailyLimit: number;
  pin: string;
  kycStatus: 'Terverifikasi' | 'Menunggu';
  joinedAt: string;
  lastSpinDate: string | null;
  biometricEnabled: boolean;
}

export type SavingsSegment = 'pekerja' | 'pelajar';

export interface SavingsPocket {
  id: string;
  name: string;
  segment?: SavingsSegment;
  category: string;
  targetAmount: number;
  currentAmount: number;
  interestRate: number;
  dueDate: string;
  institutionName?: string;
  studentOrEmployeeId?: string;
  sopDocuments?: string[];
}

export interface GiroAccount {
  id: string;
  businessName: string;
  entityType?: string;
  npwp?: string;
  nibNumber?: string;
  accountNumber: string;
  balance: number;
  interestRate: number;
  chequeAvailable: number;
  status: 'Aktif' | 'Dalam Review';
  monthlyTurnover: number;
  sopDocuments?: string[];
}

export interface DepositAccount {
  id: string;
  principal: number;
  interestRateAnnual: number;
  tenorMonths: number;
  openedAt: string;
  maturityDate: string;
  maturityInstruction?: 'Non-ARO' | 'ARO' | 'ARO+';
  sourceOfFunds?: string;
  npwp?: string;
  sopDocuments?: string[];
}

export interface LoanCollateral {
  type: string;
  description: string;
  estimatedValue: number;
  guarantorName: string;
  guarantorRelation: string;
  collateralPhotoName: string;
  documentPhotoName: string;
  ktpPhotoName: string;
  incomeSlipName: string;
}

export interface LoanAccount {
  id: string;
  productName: string;
  principal: number;
  remainingPrincipal: number;
  interestRateAnnual: number;
  tenorMonths: number;
  paidMonths: number;
  monthlyInstallment: number;
  nextDueDate: string;
  status: 'Aktif' | 'Lunas';
  collateral?: LoanCollateral;
}

export type TransferMethod = 'BI FAST' | 'SKN' | 'RTGS';

export type TransactionCategory =
  | 'transfer'
  | 'pulsa'
  | 'pln'
  | 'ukt'
  | 'ewallet'
  | 'bpjs'
  | 'qris'
  | 'tabungan'
  | 'pinjaman'
  | 'giro'
  | 'deposito'
  | 'reward'
  | 'topup';

export interface TransactionMetadata {
  recipientAccount?: string;
  recipientBank?: string;
  transferMethod?: TransferMethod;
  phoneNumber?: string;
  provider?: string;
  meterId?: string;
  plnToken?: string;
  kwhAmount?: string;
  merchantName?: string;
  universityName?: string;
  nim?: string;
  studentName?: string;
  semester?: string;
  bpjsType?: string;
  bpjsNumber?: string;
  bpjsMonths?: number;
  pointsEarned?: number;
  note?: string;
}

export interface BankTransaction {
  id: string;
  referenceNo: string;
  title: string;
  subtitle: string;
  category: TransactionCategory;
  direction: 'in' | 'out';
  amount: number;
  adminFee: number;
  timestamp: string;
  status: 'Berhasil' | 'Diproses';
  metadata?: TransactionMetadata;
}

export interface SavedRecipient {
  id: string;
  name: string;
  bankName: string;
  accountNumber: string;
  initials: string;
}

export type PartnerBrand =
  | 'Shopee'
  | 'ShopeeFood'
  | 'Gojek'
  | 'GoFood'
  | 'Tokopedia'
  | 'Grab';

export interface VoucherCatalogItem {
  id: string;
  brand: PartnerBrand;
  title: string;
  description: string;
  discountBadge: string;
  pointsCost: number;
  minSpend: number;
  validDays: number;
  accentHex: string;
  category: 'Belanja' | 'Kuliner' | 'Transportasi';
}

export interface RedeemedVoucher {
  id: string;
  catalogId: string;
  brand: PartnerBrand;
  title: string;
  discountBadge: string;
  promoCode: string;
  redeemedAt: string;
  expiresAt: string;
  used: boolean;
}

export interface SolviaAppState {
  isAuthenticated: boolean;
  customer: CustomerProfile;
  savingsPockets: SavingsPocket[];
  giroAccounts: GiroAccount[];
  deposits: DepositAccount[];
  loans: LoanAccount[];
  transactions: BankTransaction[];
  recipients: SavedRecipient[];
  redeemedVouchers: RedeemedVoucher[];
}
