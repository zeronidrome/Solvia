export function formatIDR(amount: number, showSign = false): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(abs);

  if (showSign) {
    return amount >= 0 ? `+${formatted}` : `-${formatted}`;
  }
  return amount < 0 ? `-${formatted}` : formatted;
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('id-ID').format(Math.round(n));
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatDateShort(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function generateReferenceNo(): string {
  const now = new Date();
  const ymd =
    String(now.getFullYear()).slice(-2) +
    String(now.getMonth() + 1).padStart(2, '0') +
    String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `SLV-${ymd}-${rand}`;
}

export function generateAccountNumber(): string {
  const mid = Math.floor(1000 + Math.random() * 9000);
  const tail = Math.floor(1000 + Math.random() * 9000);
  return `8801-${mid}-${tail}`;
}

export function generateCardNumber(): string {
  const g2 = Math.floor(1000 + Math.random() * 9000);
  const g3 = Math.floor(1000 + Math.random() * 9000);
  const g4 = Math.floor(1000 + Math.random() * 9000);
  return `5329 ${g2} ${g3} ${g4}`;
}

export function generatePlnToken(): string {
  const groups: string[] = [];
  for (let i = 0; i < 5; i++) {
    groups.push(String(Math.floor(1000 + Math.random() * 9000)));
  }
  return groups.join(' ');
}

export function generatePromoCode(brand: string): string {
  const prefix = brand.replace(/[^A-Za-z]/g, '').slice(0, 4).toUpperCase();
  const suffix = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `SLV-${prefix}-${suffix}`;
}

export function detectOperator(phone: string): {
  name: string;
  color: string;
} | null {
  const clean = phone.replace(/\D/g, '');
  if (clean.length < 4) return null;
  const p4 = clean.slice(0, 4);
  if (['0811', '0812', '0813', '0821', '0822', '0823', '0852', '0853'].includes(p4)) {
    return { name: 'Telkomsel', color: '#D92D20' };
  }
  if (['0817', '0818', '0819', '0859', '0877', '0878', '0838', '0831'].includes(p4)) {
    return { name: 'XL Axiata', color: '#0E5CAD' };
  }
  if (['0814', '0815', '0816', '0855', '0856', '0857', '0858'].includes(p4)) {
    return { name: 'Indosat Ooredoo', color: '#CA8A04' };
  }
  if (['0895', '0896', '0897', '0898', '0899'].includes(p4)) {
    return { name: 'Tri (3)', color: '#6D28D9' };
  }
  if (['0881', '0882', '0883', '0884', '0885', '0886', '0887', '0888'].includes(p4)) {
    return { name: 'Smartfren', color: '#BE185D' };
  }
  return { name: 'Operator Seluler', color: '#064E3B' };
}

export function maskCardNumber(cardNumber: string): string {
  const parts = cardNumber.split(' ');
  if (parts.length !== 4) return '•••• •••• •••• ••••';
  return `${parts[0]} •••• •••• ${parts[3]}`;
}
