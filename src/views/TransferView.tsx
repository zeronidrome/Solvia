import React, { useEffect, useRef, useState } from 'react';
import { BadgeCheck, Camera, HelpCircle, ImagePlus, QrCode, Send, Store, SwitchCamera, UserPlus, X } from 'lucide-react';
import { BANK_LIST } from '../data/seedData';
import {
  calculateTransferAdminFee,
  getTransferAdminTierCount,
  getTransferMethodInfo,
  TRANSFER_ADMIN_FEE_THRESHOLD,
  TRANSFER_METHODS,
} from '../data/products';
import type { BankTransaction, TransferMethod } from '../types/banking';
import { useSolvia } from '../context/SolviaContext';
import { formatIDR } from '../utils/format';
import { PinModal } from '../components/PinModal';
import { TransferMethodsModal } from '../components/ProductInfoModal';
import { ScrollReveal } from '../components/ScrollReveal';

interface TransferViewProps {
  onReceipt: (tx: BankTransaction) => void;
}

const QRIS_MERCHANTS = [
  { name: 'Kopi Kenangan', city: 'Palembang', suggested: 42000 },
  { name: 'Palembang Store', city: 'Palembang', suggested: 185000 },
  { name: 'Bakmi GM', city: 'Palembang', suggested: 76000 },
  { name: 'Shell V-Power', city: 'Palembang', suggested: 250000 },
];

export const TransferView: React.FC<TransferViewProps> = ({ onReceipt }) => {
  const { state, executeTransfer, payQris, notify } = useSolvia();
  const [tab, setTab] = useState<'transfer' | 'qris'>('transfer');

  // Transfer form state
  const [bankName, setBankName] = useState(BANK_LIST[0]);
  const [transferMethod, setTransferMethod] = useState<TransferMethod>('BI FAST');
  const [methodInfoOpen, setMethodInfoOpen] = useState(false);
  const [accountNumber, setAccountNumber] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [amount, setAmount] = useState('250000');
  const [note, setNote] = useState('');
  const [saveRecipient, setSaveRecipient] = useState(true);

  // QRIS form state
  const [merchantName, setMerchantName] = useState('Kopi Kenangan SCBD');
  const [qrisAmount, setQrisAmount] = useState('42000');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanFrameRef = useRef<number | null>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);

  // Pin modal state
  const [pinOpen, setPinOpen] = useState(false);

  const numericAmount = Number(amount.replace(/\D/g, '')) || 0;
  const numericQrisAmount = Number(qrisAmount.replace(/\D/g, '')) || 0;
  const isInternal = bankName.toLowerCase().includes('solvia');
  const selectedMethodInfo = getTransferMethodInfo(transferMethod);
  const adminFee = calculateTransferAdminFee(transferMethod, numericAmount, isInternal);
  const adminTierCount = getTransferAdminTierCount(numericAmount);
  const isAboveAdminThreshold = numericAmount > TRANSFER_ADMIN_FEE_THRESHOLD;
  const showFreeLogo = isInternal && adminFee === 0;

  const stopScanner = () => {
    if (scanFrameRef.current !== null) {
      cancelAnimationFrame(scanFrameRef.current);
      scanFrameRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  const parseEmvData = (payload: string) => {
    let index = 0;
    const fields: Record<string, string> = {};

    while (index + 4 <= payload.length) {
      const tag = payload.slice(index, index + 2);
      const length = Number(payload.slice(index + 2, index + 4));
      if (!Number.isFinite(length) || index + 4 + length > payload.length) break;
      fields[tag] = payload.slice(index + 4, index + 4 + length);
      index += 4 + length;
    }

    if (fields['59']) setMerchantName(fields['59'].trim());
    if (fields['54']) {
      const parsedAmount = Math.round(Number(fields['54'].replace(',', '.')));
      if (parsedAmount > 0) setQrisAmount(String(parsedAmount));
    }
  };

  const applyQrResult = (rawValue: string) => {
    parseEmvData(rawValue);
    if (!rawValue.includes('QRIS') && !/^\d{4}/.test(rawValue) && rawValue.length < 20) {
      setMerchantName('Merchant QRIS');
    }
    setScannerOpen(false);
    stopScanner();
    notify('success', 'QRIS Terdeteksi', 'Periksa nama merchant dan nominal sebelum melanjutkan pembayaran.');
  };

  useEffect(() => {
    if (!scannerOpen) return;

    let cancelled = false;
    setCameraError('');

    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Kamera tidak tersedia di browser ini. Gunakan unggah gambar QR sebagai alternatif.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        const barcodeWindow = window as typeof window & {
          BarcodeDetector?: new (options?: { formats?: string[] }) => {
            detect: (source: CanvasImageSource) => Promise<Array<{ rawValue: string }>>;
          };
        };

        if (!barcodeWindow.BarcodeDetector) {
          setCameraError('Pemindaian otomatis QR tidak didukung browser ini. Anda tetap dapat unggah gambar QR.');
          return;
        }

        const detector = new barcodeWindow.BarcodeDetector({ formats: ['qr_code'] });
        const scan = async () => {
          if (cancelled || !videoRef.current || videoRef.current.readyState < 2) {
            if (!cancelled) scanFrameRef.current = requestAnimationFrame(scan);
            return;
          }
          try {
            const codes = await detector.detect(videoRef.current);
            if (codes.length > 0) {
              applyQrResult(codes[0].rawValue);
              return;
            }
          } catch {
            // Continue scanning if a frame cannot be decoded.
          }
          scanFrameRef.current = requestAnimationFrame(scan);
        };
        scanFrameRef.current = requestAnimationFrame(scan);
      } catch (error) {
        if (cancelled) return;
        const isPermissionError =
          error instanceof DOMException &&
          (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError');
        setCameraError(
          isPermissionError
            ? 'Izin kamera ditolak. Aktifkan akses kamera di pengaturan browser.'
            : 'Kamera tidak dapat dibuka. Periksa perangkat kamera lalu coba lagi.'
        );
      }
    };

    void startCamera();
    return () => {
      cancelled = true;
      stopScanner();
    };
  }, [scannerOpen, facingMode]);

  const handleSelectRecipient = (r: (typeof state.recipients)[number]) => {
    setBankName(r.bankName.toLowerCase().includes('solvia') ? BANK_LIST[0] : r.bankName);
    setAccountNumber(r.accountNumber);
    setRecipientName(r.name);
  };

  const handleSubmitTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountNumber.trim() || !recipientName.trim()) {
      notify('error', 'Data Penerima Belum Lengkap', 'Isi nomor rekening dan nama penerima.');
      return;
    }
    if (numericAmount < selectedMethodInfo.minAmount) {
      notify('error', `Minimal Transfer ${formatIDR(selectedMethodInfo.minAmount)}`);
      return;
    }
    if (!isInternal && numericAmount > selectedMethodInfo.maxAmount) {
      notify(
        'error',
        `Melebihi Limit ${selectedMethodInfo.label}`,
        `Maksimal transfer via ${selectedMethodInfo.label} adalah ${formatIDR(selectedMethodInfo.maxAmount)}.`
      );
      return;
    }
    setPinOpen(true);
  };

  const handleSubmitQris = (e: React.FormEvent) => {
    e.preventDefault();
    if (!merchantName.trim() || numericQrisAmount < 1000) {
      notify('error', 'Data QRIS Tidak Valid', 'Masukkan nama merchant dan nominal minimal Rp 1.000.');
      return;
    }
    setPinOpen(true);
  };

  const handleQrImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const barcodeWindow = window as typeof window & {
      BarcodeDetector?: new (options?: { formats?: string[] }) => {
        detect: (source: CanvasImageSource) => Promise<Array<{ rawValue: string }>>;
      };
    };
    if (!barcodeWindow.BarcodeDetector) {
      notify(
        'error',
        'Pemindai QR Tidak Tersedia',
        'Browser ini belum mendukung pembacaan QR. Buka halaman di Chrome atau Edge versi terbaru.'
      );
      return;
    }

    try {
      const image = await createImageBitmap(file);
      const detector = new barcodeWindow.BarcodeDetector({ formats: ['qr_code'] });
      const codes = await detector.detect(image);
      if (codes.length === 0) {
        notify('error', 'QRIS Tidak Terbaca', 'Gambar tidak mengandung kode QR yang dapat dipindai.');
        return;
      }
      applyQrResult(codes[0].rawValue);
    } catch {
      notify('error', 'Gambar Tidak Dapat Dibaca', 'Gunakan foto QRIS yang jelas dan tidak buram.');
    }
  };

  const confirmTransaction = () => {
    setPinOpen(false);
    if (tab === 'transfer') {
      const tx = executeTransfer({
        recipientName: recipientName.trim(),
        bankName,
        accountNumber: accountNumber.trim(),
        amount: numericAmount,
        transferMethod,
        note: note.trim(),
        saveRecipient,
      });
      if (tx) {
        onReceipt(tx);
        setNote('');
      }
    } else {
      const tx = payQris(merchantName.trim(), numericQrisAmount);
      if (tx) {
        onReceipt(tx);
      }
    }
  };

  return (
    <div className="space-y-6">
      <ScrollReveal>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-brand text-2xl font-semibold text-[#08291E]">
            Transfer & Pembayaran QRIS
          </h2>
          <p className="text-xs text-[#52685F] mt-0.5">
            Sesama Bank Solvia gratis s.d. Rp 500.000; di atasnya admin Rp 5.000/kelipatan Rp 500.000. Transfer bank lain dikenakan biaya metode BI FAST, SKN, atau RTGS.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-2xl bg-white border border-[#DCE8E1] self-start">
          <button
            type="button"
            onClick={() => setTab('transfer')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              tab === 'transfer' ? 'bg-[#064E3B] text-white' : 'text-[#52685F] hover:text-[#0E2019]'
            }`}
          >
            <Send className="w-3.5 h-3.5" /> Transfer Bank
          </button>
          <button
            type="button"
            onClick={() => setTab('qris')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              tab === 'qris' ? 'bg-[#064E3B] text-white' : 'text-[#52685F] hover:text-[#0E2019]'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" /> Bayar QRIS
          </button>
        </div>
        </div>
      </ScrollReveal>

      {tab === 'transfer' ? (
        <ScrollReveal>
          <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#DCE8E1] p-6">
            {/* Saved recipients strip */}
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-wider text-[#52685F] mb-3">
                Daftar Penerima Tersimpan
              </p>
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                {state.recipients.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleSelectRecipient(r)}
                    className={`shrink-0 flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border text-left transition-all ${
                      accountNumber === r.accountNumber
                        ? 'bg-[#ECF5F1] border-[#064E3B]'
                        : 'bg-[#FAFDFB] border-[#E3ECE7] hover:border-[#B5CEC1]'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full bg-[#064E3B] text-white text-xs font-bold flex items-center justify-center">
                      {r.initials}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#0E2019]">{r.name}</p>
                      <p className="text-[10px] text-[#52685F] font-mono-num">{r.accountNumber}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmitTransfer} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label className="block text-xs font-semibold text-[#3C5249]">
                      Bank Tujuan
                    </label>
                    {showFreeLogo && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECF5F1] border border-[#BBD8C9] text-[10px] font-bold text-[#064E3B]">
                        <BadgeCheck className="w-3 h-3" />
                        Gratis
                      </span>
                    )}
                  </div>
                  <select
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-xl border border-[#D4E2DA] bg-white text-sm focus:outline-none focus:border-[#064E3B]"
                  >
                    {BANK_LIST.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3C5249] mb-1.5">
                    Nomor Rekening Tujuan
                  </label>
                  <input
                    type="text"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="8801-3318-9902"
                    className="w-full px-3.5 py-3 rounded-xl border border-[#D4E2DA] text-sm font-mono-num focus:outline-none focus:border-[#064E3B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1.5">
                  Nama Pemilik Rekening
                </label>
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Masukkan nama penerima"
                  className="w-full px-3.5 py-3 rounded-xl border border-[#D4E2DA] text-sm focus:outline-none focus:border-[#064E3B]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-[#3C5249]">
                    Metode Transfer
                  </label>
                  <button
                    type="button"
                    onClick={() => setMethodInfoOpen(true)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#064E3B] hover:underline"
                    title="Lihat persyaratan & ketentuan metode transfer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    Syarat & Info Metode
                  </button>
                </div>

                <div className="grid sm:grid-cols-3 gap-2.5">
                  {TRANSFER_METHODS.map((method) => {
                    const selected = transferMethod === method.id;
                    const methodFee = calculateTransferAdminFee(method.id, numericAmount, isInternal);
                    const methodShowFree = isInternal && methodFee === 0;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setTransferMethod(method.id)}
                        className={`p-3 rounded-2xl border text-left transition-all ${
                          selected
                            ? 'bg-[#ECF5F1] border-[#064E3B] ring-1 ring-[#064E3B]/20'
                            : 'bg-[#FAFDFB] border-[#DCE8E1] hover:border-[#B5CEC1]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`text-xs font-bold ${
                              selected ? 'text-[#064E3B]' : 'text-[#0E2019]'
                            }`}
                          >
                            {method.label}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
                              methodShowFree
                                ? 'bg-white text-[#064E3B] border border-[#CBE0D5]'
                                : 'bg-[#FDF7E8] text-[#9A7127] border border-[#EBDAB0]'
                            }`}
                          >
                            {methodShowFree ? (
                              <>
                                <BadgeCheck className="w-3 h-3" /> Gratis
                              </>
                            ) : (
                              formatIDR(methodFee)
                            )}
                          </span>
                        </div>
                        <p className="text-[10px] text-[#52685F] mt-1 leading-snug">
                          {method.speed}
                        </p>
                        <p className="text-[10px] text-[#7B9188] mt-1 tabular-nums">
                          {isInternal
                            ? '≤ 500rb Gratis • > 500rb: +5rb/500rb'
                            : `Dasar ${formatIDR(method.feeAboveThreshold)} • > 500rb: +5rb/500rb`}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {isInternal && (
                  <p
                    className={`mt-2 text-[11px] rounded-xl px-3 py-2 border ${
                      adminFee === 0
                        ? 'text-[#064E3B] bg-[#ECF5F1] border-[#CFE2D8]'
                        : 'text-[#7B5B20] bg-[#FDF7E8] border-[#EBDAB0]'
                    }`}
                  >
                    {adminFee === 0 ? (
                      <>
                        Transfer sesama Bank Solvia <strong>gratis biaya admin (Rp 0)</strong> hingga nominal <strong>Rp 500.000</strong>.
                      </>
                    ) : (
                      <>
                        Nominal melebihi batas gratis Rp 500.000 sesama Bank Solvia — biaya admin <strong>{formatIDR(adminFee)}</strong> ({adminTierCount}× kelipatan Rp 500rb @ Rp 5.000).
                      </>
                    )}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1.5">
                  Nominal Transfer
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-[#064E3B]">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={numericAmount ? numericAmount.toLocaleString('id-ID') : ''}
                    onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))}
                    placeholder="0"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-[#D4E2DA] text-lg font-bold text-[#0E2019] tabular-nums focus:outline-none focus:border-[#064E3B]"
                  />
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {[50000, 100000, 500000, 1000000, 5000000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setAmount(String(val))}
                      className="px-3 py-1.5 rounded-lg bg-[#F4F8F6] hover:bg-[#E7F2EC] text-xs font-semibold text-[#064E3B] tabular-nums"
                    >
                      {formatIDR(val)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1.5">
                  Catatan Transaksi (Opsional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Contoh: Pembayaran invoice bulan November"
                  className="w-full px-3.5 py-3 rounded-xl border border-[#D4E2DA] text-sm focus:outline-none focus:border-[#064E3B]"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-[#4D635A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveRecipient}
                  onChange={(e) => setSaveRecipient(e.target.checked)}
                  className="accent-[#064E3B]"
                />
                <UserPlus className="w-3.5 h-3.5 text-[#064E3B]" />
                Simpan ke daftar penerima favorit
              </label>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-[#064E3B] text-white text-sm font-semibold hover:bg-[#043629] transition-colors"
              >
                Lanjutkan & Konfirmasi PIN
              </button>
            </form>
          </div>

          {/* Summary Card */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-3xl border border-[#DCE8E1] p-6 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#52685F]">
                Ringkasan Transfer
              </p>
              <div className="p-4 rounded-2xl bg-[#F7FAF8] border border-[#E3ECE7] space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#52685F]">Sumber Dana</span>
                  <span className="font-semibold text-[#0E2019]">{state.customer.accountNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#52685F]">Saldo Tersedia</span>
                  <span className="font-bold text-[#064E3B] tabular-nums">
                    {formatIDR(state.customer.balance)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#52685F]">Metode Transfer</span>
                  <span className="font-semibold text-[#0E2019]">
                    {isInternal ? 'Sesama Solvia (Internal)' : selectedMethodInfo.label}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#52685F]">Nominal Kirim</span>
                  <span className="font-semibold text-[#0E2019] tabular-nums">
                    {formatIDR(numericAmount)}
                  </span>
                </div>
                <div className="flex justify-between items-center gap-2">
                  <span className="text-[#52685F]">
                    Biaya Admin {!isInternal ? `(${selectedMethodInfo.label})` : ''}
                  </span>
                  <span className="font-semibold text-[#064E3B] tabular-nums text-right inline-flex items-center gap-1">
                    {showFreeLogo ? (
                      <>
                        <BadgeCheck className="w-3.5 h-3.5 text-[#064E3B]" />
                        Gratis (Sesama Solvia ≤ Rp 500rb)
                      </>
                    ) : isInternal ? (
                      `${formatIDR(adminFee)} (${adminTierCount}× Rp 5rb)`
                    ) : isAboveAdminThreshold ? (
                      `${formatIDR(adminFee)} (Dasar + ${adminTierCount}× Rp 5rb)`
                    ) : (
                      `${formatIDR(adminFee)} (${selectedMethodInfo.label})`
                    )}
                  </span>
                </div>
                <div className="pt-2.5 border-t border-[#DCE8E1] flex justify-between text-sm">
                  <span className="font-bold text-[#0E2019]">Total Debet</span>
                  <span className="font-bold text-[#064E3B] tabular-nums">
                    {formatIDR(numericAmount + adminFee)}
                  </span>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FDFBF6] border border-[#ECE1C8] text-[11px] text-[#4D5A54] space-y-1">
                <p className="font-semibold text-[#9A7127]">
                  Ketentuan Biaya Admin Transfer:
                </p>
                <p>
                  • Transfer sesama Bank Solvia gratis (<strong>Rp 0</strong>) untuk nominal <strong>s.d. Rp 500.000</strong>. Di atas Rp 500.000 dikenakan admin <strong>Rp 5.000</strong> dan otomatis bertambah <strong>Rp 5.000 tiap kelipatan Rp 500.000</strong>.
                </p>
                <p>
                  • Transfer ke bank selain Solvia tidak bebas biaya admin (logo gratis tidak berlaku): dikenakan tarif dasar metode (BI FAST <strong>Rp 2.500</strong>, SKN <strong>Rp 2.900</strong>, RTGS <strong>Rp 25.000</strong>) ditambah <strong>Rp 5.000 tiap kelipatan Rp 500.000</strong> jika nominal di atas Rp 500.000.
                  {isAboveAdminThreshold && (
                    <span className="block mt-1 font-semibold text-[#064E3B]">
                      Nominal {formatIDR(numericAmount)} masuk kelipatan ke-{adminTierCount} di atas Rp 500.000 — total biaya admin {formatIDR(adminFee)}.
                    </span>
                  )}
                </p>
              </div>
              <p className="text-[11px] text-[#52685F]">
                Setiap transaksi transfer memberikan <strong className="text-[#B08434]">+15 Solvia Poin</strong> yang dapat ditukar menjadi kupon diskon.
              </p>
            </div>
          </div>
          </div>
        </ScrollReveal>
      ) : (
        <ScrollReveal>
          <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white rounded-3xl border border-[#DCE8E1] p-6">
            <div className="p-5 rounded-2xl bg-[#064E3B] text-white flex items-center gap-4 mb-5">
              <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
                <QrCode className="w-8 h-8 text-[#E8D5A9]" />
              </div>
              <div>
                <p className="text-sm font-bold">Pembayaran QRIS Solvia</p>
                <p className="text-xs text-white/80 mt-0.5">
                  Pindai kode QR dengan kamera atau pilih gambar QRIS.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mb-5">
              <button
                type="button"
                onClick={() => setScannerOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#043629]"
              >
                <Camera className="w-4 h-4" />
                Buka Kamera
              </button>
              <button
                type="button"
                onClick={() => uploadInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-[#C6D9CF] text-[#064E3B] text-xs font-semibold hover:bg-[#F3F8F5]"
              >
                <ImagePlus className="w-4 h-4" />
                Unggah QR
              </button>
              <input
                ref={uploadInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleQrImageUpload}
              />
            </div>

            <div className="mb-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#52685F] mb-2.5">
                Merchant Sekitar Anda
              </p>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {QRIS_MERCHANTS.map((m) => (
                  <button
                    key={m.name}
                    type="button"
                    onClick={() => {
                      setMerchantName(m.name);
                      setQrisAmount(String(m.suggested));
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      merchantName === m.name
                        ? 'bg-[#ECF5F1] border-[#064E3B]'
                        : 'border-[#E3ECE7] hover:bg-[#F7FAF8]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Store className="w-4 h-4 text-[#064E3B]" />
                      <span className="text-xs font-semibold text-[#0E2019]">{m.name}</span>
                    </div>
                    <p className="text-[11px] text-[#52685F] mt-1">
                      {m.city} • {formatIDR(m.suggested)}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmitQris} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1.5">
                  Nama Merchant QRIS
                </label>
                <input
                  type="text"
                  value={merchantName}
                  onChange={(e) => setMerchantName(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl border border-[#D4E2DA] text-sm focus:outline-none focus:border-[#064E3B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3C5249] mb-1.5">
                  Nominal Bayar
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={numericQrisAmount ? numericQrisAmount.toLocaleString('id-ID') : ''}
                  onChange={(e) => setQrisAmount(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3.5 py-3 rounded-xl border border-[#D4E2DA] text-lg font-bold text-[#064E3B] tabular-nums focus:outline-none focus:border-[#064E3B]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-[#064E3B] text-white text-sm font-semibold hover:bg-[#043629]"
              >
                Bayar QRIS Sekarang
              </button>
            </form>
          </div>
          </div>
        </ScrollReveal>
      )}

      {scannerOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#03150F]/90 p-4">
          <div className="relative w-full max-w-md overflow-hidden rounded-[28px] bg-black shadow-2xl">
            <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between p-4">
              <div className="rounded-full bg-black/45 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                Pindai QRIS
              </div>
              <button
                type="button"
                onClick={() => {
                  stopScanner();
                  setScannerOpen(false);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm"
                aria-label="Tutup pemindai QR"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="aspect-[3/4] w-full object-cover"
            />

            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="relative h-[62%] max-h-72 w-[78%] max-w-72 rounded-3xl border-2 border-white/90">
                <div className="absolute -left-1 -top-1 h-10 w-10 rounded-tl-3xl border-l-4 border-t-4 border-[#E8D5A9]" />
                <div className="absolute -right-1 -top-1 h-10 w-10 rounded-tr-3xl border-r-4 border-t-4 border-[#E8D5A9]" />
                <div className="absolute -bottom-1 -left-1 h-10 w-10 rounded-bl-3xl border-b-4 border-l-4 border-[#E8D5A9]" />
                <div className="absolute -bottom-1 -right-1 h-10 w-10 rounded-br-3xl border-b-4 border-r-4 border-[#E8D5A9]" />
              </div>
            </div>

            {cameraError && (
              <div className="absolute inset-x-4 bottom-20 z-20 rounded-2xl bg-black/70 px-4 py-3 text-center text-xs text-white backdrop-blur-sm">
                {cameraError}
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-center gap-3 p-4">
              <button
                type="button"
                onClick={() => setFacingMode((mode) => (mode === 'environment' ? 'user' : 'environment'))}
                className="inline-flex items-center gap-2 rounded-full bg-black/55 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-sm"
              >
                <SwitchCamera className="h-4 w-4" />
                Ganti Kamera
              </button>
              <button
                type="button"
                onClick={() => uploadInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-full bg-black/55 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-sm"
              >
                <ImagePlus className="h-4 w-4" />
                Unggah
              </button>
            </div>
          </div>
        </div>
      )}

      <PinModal
        open={pinOpen}
        amountLabel={formatIDR(tab === 'transfer' ? numericAmount + adminFee : numericQrisAmount)}
        onClose={() => setPinOpen(false)}
        onSuccess={confirmTransaction}
      />

      <TransferMethodsModal open={methodInfoOpen} onClose={() => setMethodInfoOpen(false)} />
    </div>
  );
};
