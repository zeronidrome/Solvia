export const DEPOSIT_TERMS = [
  { months: 1, interestRateAnnual: 3.5 },
  { months: 3, interestRateAnnual: 4 },
  { months: 6, interestRateAnnual: 4.5 },
  { months: 12, interestRateAnnual: 5 },
] as const;

export type DepositTermMonths = (typeof DEPOSIT_TERMS)[number]['months'];
