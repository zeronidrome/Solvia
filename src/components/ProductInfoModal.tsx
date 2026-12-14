import React from 'react';
import {
  Building2,
  CheckCircle2,
  Coins,
  FileCheck2,
  FileText,
  HelpCircle,
  Landmark,
  ShieldAlert,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-react';
import {
  PRODUCT_CATALOG_INFO,
  TRANSFER_METHODS,
  type SolviaProductId,
} from '../data/products';
import { formatIDR } from '../utils/format';

interface ProductInfoModalProps {
  productId: SolviaProductId | null;
  onClose: () => void;
}

export const ProductInfoModal: React.FC<ProductInfoModalProps> = ({ productId, onClose }) => {
  if (!productId) return null;
  const info = PRODUCT_CATALOG_INFO[productId];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#04241B]/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl bg-white rounded-t-3xl sm:rounded-3xl border border-[#DCE8E1] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 bg-[#064E3B] text-white">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5 text-[#E8D5A9]" />
            </div>
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-[#E8D5A9] text-[10px] font-bold uppercase tracking-wider">
                Persyaratan, Ketentuan & Sumber Modal
              </span>
              <h3 className="font-serif-brand text-xl font-semibold mt-1">{info.title}</h3>
              <p className="text-xs text-white/80 mt-0.5">{info.badge}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors shrink-0"
            aria-label="Tutup detail produk"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-sm pb-safe">
          {/* Setoran Awal */}
          <div className="p-4 rounded-2xl bg-[#ECF5F1] border border-[#C6DED2] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#064E3B] text-white flex items-center justify-center shrink-0">
                <Coins className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#52685F]">
                  Setoran Awal
                </p>
                <p className="text-sm font-bold text-[#064E3B]">{info.initialDepositLabel}</p>
              </div>
            </div>
            <span className="text-[11px] font-medium text-[#3C5249] bg-white px-3 py-1 rounded-full border border-[#DCE8E1]">
              {info.badge}
            </span>
          </div>

          {/* Untuk Apa Produk Ini */}
          <div className="p-4 rounded-2xl bg-[#FAFDFB] border border-[#DCE8E1] space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#064E3B]">
              <Wallet className="w-4 h-4 text-[#B08434]" />
              Untuk Apa Produk Ini?
            </div>
            <p className="text-xs font-semibold text-[#0E2019] leading-relaxed">
              {info.purposeSummary}
            </p>
            <p className="text-xs text-[#52685F] leading-relaxed">{info.purposeDetail}</p>
          </div>

          {/* Darimana Datangnya Modal */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#064E3B]">
              <Landmark className="w-4 h-4 text-[#B08434]" />
              Darimana Datangnya Modal?
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-[#F7FAF8] border border-[#DCE8E1] space-y-1.5">
                <p className="text-[11px] font-bold text-[#064E3B] uppercase tracking-wide">
                  Dari Sisi Nasabah
                </p>
                <p className="text-xs text-[#3C5249] leading-relaxed">
                  {info.capitalCustomerOrigin}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#FDFBF6] border border-[#ECE1C8] space-y-1.5">
                <p className="text-[11px] font-bold text-[#9A7127] uppercase tracking-wide flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" />
                  Dari Sisi Bank Solvia
                </p>
                <p className="text-xs text-[#4D5A54] leading-relaxed">
                  {info.capitalBankOrigin}
                </p>
              </div>
            </div>
          </div>

          {/* Dokumen SOP Wajib */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#064E3B]">
              <FileCheck2 className="w-4 h-4 text-[#B08434]" />
              Dokumen SOP Bank Wajib
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {info.sopDocuments.map((doc) => (
                <div
                  key={doc}
                  className="flex items-center gap-2 text-xs font-medium text-[#1F352C] bg-[#FAFDFB] px-3 py-2 rounded-xl border border-[#DCE8E1]"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#064E3B] shrink-0" />
                  <span>{doc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Jaminan / Agunan Kredit (khusus produk kredit) */}
          {info.collateralRequirement && (
            <div className="p-4 rounded-2xl bg-[#FDF7E8] border border-[#EBDAB0] space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9A7127]">
                <ShieldAlert className="w-4 h-4 text-[#9A7127]" />
                Ketentuan Jaminan & Barang Penjamin (SOP Kredit)
              </div>
              <p className="text-xs text-[#4D3B18] leading-relaxed">{info.collateralRequirement}</p>
            </div>
          )}

          {/* Persyaratan */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#064E3B]">
              <FileText className="w-4 h-4 text-[#B08434]" />
              Persyaratan Pembukaan & Penggunaan
            </div>
            <ul className="space-y-2">
              {info.requirements.map((req) => (
                <li
                  key={req}
                  className="flex items-start gap-2.5 text-xs text-[#2B4037] bg-[#F7FAF8] px-3.5 py-2.5 rounded-xl border border-[#E6EFEA]"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#064E3B] shrink-0 mt-0.5" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Ketentuan */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#064E3B]">
              <ShieldCheck className="w-4 h-4 text-[#B08434]" />
              Ketentuan Produk
            </div>
            <ul className="space-y-2">
              {info.terms.map((term) => (
                <li
                  key={term}
                  className="flex items-start gap-2.5 text-xs text-[#3C5249] px-3.5 py-2 rounded-xl border border-[#EEF4F0]"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B08434] shrink-0 mt-1.5" />
                  <span>{term}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#E6EFEA] bg-[#FAFDFB] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#043629] transition-colors"
          >
            Saya Mengerti
          </button>
        </div>
      </div>
    </div>
  );
};

interface TransferMethodsModalProps {
  open: boolean;
  onClose: () => void;
}

export const TransferMethodsModal: React.FC<TransferMethodsModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#04241B]/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl bg-white rounded-t-3xl sm:rounded-3xl border border-[#DCE8E1] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 bg-[#064E3B] text-white">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5 text-[#E8D5A9]" />
            </div>
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-[#E8D5A9] text-[10px] font-bold uppercase tracking-wider">
                Panduan Metode Transfer
              </span>
              <h3 className="font-serif-brand text-xl font-semibold mt-1">
                Perbandingan BI FAST, SKN & RTGS
              </h3>
              <p className="text-xs text-white/80 mt-0.5">
                Sesama Bank Solvia gratis s.d. Rp 500.000, lalu Rp 5.000 tiap kelipatan Rp 500.000. Antarbank dikenakan biaya metode + kelipatan Rp 500.000.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors shrink-0"
            aria-label="Tutup panduan transfer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 pb-safe">
          {TRANSFER_METHODS.map((method) => (
            <div
              key={method.id}
              className="p-4 rounded-2xl border border-[#DCE8E1] bg-[#FAFDFB] space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#064E3B] text-white text-[10px] font-bold">
                    {method.label}
                  </span>
                  <h4 className="text-sm font-bold text-[#0E2019] mt-1">{method.fullName}</h4>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-[#52685F] uppercase font-semibold">
                    Biaya Dasar Antarbank
                  </p>
                  <p className="text-sm font-bold text-[#064E3B] tabular-nums">
                    {formatIDR(method.feeAboveThreshold)}
                  </p>
                </div>
              </div>

              <p className="text-xs text-[#4D635A] leading-relaxed">{method.description}</p>

              <div className="grid sm:grid-cols-3 gap-2 text-[11px] p-3 rounded-xl bg-white border border-[#E6EFEA]">
                <div>
                  <span className="text-[#52685F] block">Kecepatan</span>
                  <span className="font-semibold text-[#0E2019]">{method.speed}</span>
                </div>
                <div>
                  <span className="text-[#52685F] block">Jam Layanan</span>
                  <span className="font-semibold text-[#0E2019]">{method.operatingHours}</span>
                </div>
                <div>
                  <span className="text-[#52685F] block">Batas Maksimal</span>
                  <span className="font-semibold text-[#064E3B] tabular-nums">
                    {formatIDR(method.maxAmount)}
                  </span>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div className="space-y-1">
                  <p className="font-bold text-[#064E3B] text-[11px] uppercase">Persyaratan</p>
                  <ul className="space-y-1 text-[11px] text-[#3C5249]">
                    {method.requirements.map((req) => (
                      <li key={req} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#064E3B] shrink-0 mt-0.5" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-[#9A7127] text-[11px] uppercase">Ketentuan</p>
                  <ul className="space-y-1 text-[11px] text-[#4D5A54]">
                    {method.terms.map((term) => (
                      <li key={term} className="flex items-start gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#B08434] shrink-0 mt-1.5" />
                        <span>{term}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="px-6 py-4 border-t border-[#E6EFEA] bg-[#FAFDFB] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#043629]"
          >
            Tutup Panduan
          </button>
        </div>
      </div>
    </div>
  );
};
