import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Check,
  Coins,
  Copy,
  CreditCard,
  Disc3,
  Gamepad2,
  Gem,
  Gift,
  Landmark,
  Play,
  RotateCcw,
  ShieldCheck,
  Tag,
  Ticket,
  Zap,
} from 'lucide-react';
import { VOUCHER_CATALOG } from '../data/seedData';
import { useSolvia } from '../context/SolviaContext';
import { formatDateShort, formatIDR, formatNumber } from '../utils/format';
import { ScrollReveal } from '../components/ScrollReveal';

/* ================= GAME 1: TANGKAP KOIN SOLDIA ================= */
interface FallingItem {
  x: number;
  y: number;
  speed: number;
  kind: 'coin' | 'emerald' | 'bomb';
  radius: number;
}

const CoinCatchGame: React.FC<{ onFinish: (pts: number) => void }> = ({ onFinish }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(25);
  const [lastResult, setLastResult] = useState<number | null>(null);

  const playerXRef = useRef(160);
  const scoreRef = useRef(0);
  const itemsRef = useRef<FallingItem[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) return;

    scoreRef.current = 0;
    setScore(0);
    setTimeLeft(25);
    setLastResult(null);
    itemsRef.current = [];

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setPlaying(false);
          const finalScore = Math.max(10, scoreRef.current);
          setLastResult(finalScore);
          onFinish(finalScore);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const spawnTimer = setInterval(() => {
      const r = Math.random();
      const kind: FallingItem['kind'] = r < 0.62 ? 'coin' : r < 0.85 ? 'emerald' : 'bomb';
      itemsRef.current.push({
        x: 24 + Math.random() * 272,
        y: -16,
        speed: 2.1 + Math.random() * 1.9,
        kind,
        radius: kind === 'emerald' ? 13 : 12,
      });
    }, 520);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') playerXRef.current = Math.max(32, playerXRef.current - 22);
      if (e.key === 'ArrowRight') playerXRef.current = Math.min(288, playerXRef.current + 22);
    };
    window.addEventListener('keydown', onKeyDown);

    const loop = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Subtle ivory background grid
      ctx.fillStyle = '#F6FAF7';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#E5EFE9';
      ctx.lineWidth = 1;
      for (let x = 40; x < canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }

      const px = playerXRef.current;
      const py = canvas.height - 28;

      // Update & draw falling items
      const nextItems: FallingItem[] = [];
      for (const item of itemsRef.current) {
        item.y += item.speed;

        // Collision check with basket
        if (item.y >= py - 14 && item.y <= py + 12 && Math.abs(item.x - px) < 36) {
          if (item.kind === 'coin') scoreRef.current += 10;
          else if (item.kind === 'emerald') scoreRef.current += 25;
          else scoreRef.current = Math.max(0, scoreRef.current - 15);
          setScore(scoreRef.current);
          continue;
        }

        if (item.y < canvas.height + 20) {
          nextItems.push(item);

          ctx.beginPath();
          ctx.arc(item.x, item.y, item.radius, 0, Math.PI * 2);
          if (item.kind === 'coin') {
            ctx.fillStyle = '#C89B43';
            ctx.fill();
            ctx.strokeStyle = '#F5E1AE';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('S', item.x, item.y + 0.5);
          } else if (item.kind === 'emerald') {
            ctx.fillStyle = '#064E3B';
            ctx.fill();
            ctx.strokeStyle = '#7ED0B0';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#E8D5A9';
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('25', item.x, item.y + 0.5);
          } else {
            ctx.fillStyle = '#DC2626';
            ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('!', item.x, item.y + 0.5);
          }
        }
      }
      itemsRef.current = nextItems;

      // Draw Solvia collector tray
      ctx.fillStyle = '#064E3B';
      ctx.beginPath();
      ctx.roundRect(px - 32, py - 8, 64, 18, 9);
      ctx.fill();
      ctx.strokeStyle = '#C89B43';
      ctx.lineWidth = 2;
      ctx.stroke();

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      clearInterval(timer);
      clearInterval(spawnTimer);
      window.removeEventListener('keydown', onKeyDown);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, onFinish]);

  const handlePointer = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const x = (clientX - rect.left) * scaleX;
    playerXRef.current = Math.max(32, Math.min(288, x));
  };

  return (
    <div className="bg-white rounded-3xl border border-[#DCE8E1] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-[#0E2019]">Tangkap Koin Soldia</h3>
          <p className="text-[11px] text-[#52685F]">
            Geser dengan jari/mouse atau tombol panah. Hindari bola merah!
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
          <span className="px-2.5 py-1 rounded-lg bg-[#ECF5F1] text-[#064E3B]">
            Skor: {score}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#FDF7E8] text-[#B08434]">
            {timeLeft}d
          </span>
        </div>
      </div>

      <div className="relative rounded-2xl overflow-hidden border border-[#D4E2DA] bg-[#F6FAF7]">
        <canvas
          ref={canvasRef}
          width={320}
          height={240}
          onPointerMove={(e) => playing && handlePointer(e.clientX)}
          onTouchMove={(e) => {
            if (playing && e.touches[0]) handlePointer(e.touches[0].clientX);
          }}
          className="w-full max-w-[360px] mx-auto block touch-none cursor-ew-resize"
        />

        {!playing && (
          <div className="absolute inset-0 bg-white/85 backdrop-blur-[2px] flex flex-col items-center justify-center p-4 text-center">
            {lastResult !== null ? (
              <>
                <p className="text-xs font-bold uppercase tracking-wider text-[#B08434]">
                  Permainan Selesai
                </p>
                <p className="text-2xl font-bold text-[#064E3B] mt-1">+{lastResult} Poin</p>
                <p className="text-xs text-[#52685F] mt-1 mb-3">
                  Poin otomatis ditambahkan ke saldo Anda.
                </p>
              </>
            ) : (
              <p className="text-xs text-[#52685F] mb-3 max-w-[230px]">
                Kumpulkan Koin Emas (+10) & Zamrud (+25) dalam 25 detik.
              </p>
            )}
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#043629]"
            >
              <Play className="w-3.5 h-3.5" />
              {lastResult !== null ? 'Main Lagi' : 'Mulai Tangkap Koin'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ================= GAME 2: MEMORI ZAMRUD (4x4) ================= */
const MEMORY_ICONS = [Coins, Gem, Landmark, CreditCard, ShieldCheck, Gift, Zap, Award];

interface MemoryCard {
  id: number;
  pairId: number;
  flipped: boolean;
  matched: boolean;
}

function createShuffledDeck(): MemoryCard[] {
  const pairs = [...Array(8).keys(), ...Array(8).keys()];
  for (let i = pairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
  }
  return pairs.map((pairId, idx) => ({
    id: idx,
    pairId,
    flipped: false,
    matched: false,
  }));
}

const EmeraldMemoryGame: React.FC<{ onFinish: (pts: number) => void }> = ({ onFinish }) => {
  const [cards, setCards] = useState<MemoryCard[]>(() => createShuffledDeck());
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [completed, setCompleted] = useState(false);

  const resetGame = () => {
    setCards(createShuffledDeck());
    setSelected([]);
    setMoves(0);
    setCompleted(false);
  };

  const handleCardClick = (idx: number) => {
    if (completed || selected.length >= 2) return;
    const target = cards[idx];
    if (target.flipped || target.matched) return;

    const nextCards = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    setCards(nextCards);
    const nextSel = [...selected, idx];
    setSelected(nextSel);

    if (nextSel.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const [a, b] = nextSel;
      if (nextCards[a].pairId === nextCards[b].pairId) {
        setTimeout(() => {
          setCards((prev) => {
            const updated = prev.map((c, i) =>
              i === a || i === b ? { ...c, matched: true } : c
            );
            if (updated.every((c) => c.matched)) {
              setCompleted(true);
              const bonus = nextMoves <= 14 ? 110 : 75;
              onFinish(bonus);
            }
            return updated;
          });
          setSelected([]);
        }, 250);
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c, i) => (i === a || i === b ? { ...c, flipped: false } : c))
          );
          setSelected([]);
        }, 650);
      }
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-[#DCE8E1] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-[#0E2019]">Memori Zamrud (4x4)</h3>
          <p className="text-[11px] text-[#52685F]">
            Cocokkan 8 pasang simbol Solvia. ≤14 langkah berhadiah +110 Poin!
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-[#F4F8F6] text-xs font-bold text-[#064E3B] tabular-nums">
            Langkah: {moves}
          </span>
          <button
            type="button"
            onClick={resetGame}
            className="p-1.5 rounded-lg border border-[#DCE8E1] text-[#52685F] hover:text-[#064E3B]"
            title="Acak Ulang"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2.5 max-w-[320px] mx-auto">
        {cards.map((card, idx) => {
          const Icon = MEMORY_ICONS[card.pairId];
          const revealed = card.flipped || card.matched;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleCardClick(idx)}
              className={`aspect-square rounded-2xl border flex items-center justify-center transition-all active:scale-95 ${
                card.matched
                  ? 'bg-[#064E3B] border-[#064E3B] text-[#E8D5A9]'
                  : revealed
                  ? 'bg-[#ECF5F1] border-[#064E3B] text-[#064E3B]'
                  : 'bg-[#FAFDFB] border-[#DCE8E1] hover:border-[#9ABBAE] text-[#B8CBC1]'
              }`}
            >
              {revealed ? (
                <Icon className="w-6 h-6" />
              ) : (
                <img src="/images/solvia-mark.png" alt="?" className="w-6 h-6 opacity-35" />
              )}
            </button>
          );
        })}
      </div>

      {completed && (
        <div className="p-3 rounded-2xl bg-[#ECF5F1] text-center text-xs font-semibold text-[#064E3B]">
          Sempurna! Semua pasangan ditemukan dalam {moves} langkah.
        </div>
      )}
    </div>
  );
};

/* ================= GAME 3: RODA HARIAN ZAMRUD ================= */
const WHEEL_PRIZES = [25, 100, 50, 200, 75, 150];

const DailyWheelGame: React.FC<{
  lastSpinDate: string | null;
  onClaim: (pts: number) => boolean;
}> = ({ lastSpinDate, onClaim }) => {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const alreadySpun = lastSpinDate === today;

  const handleSpin = () => {
    if (spinning || alreadySpun) return;
    setSpinning(true);
    const prizeIdx = Math.floor(Math.random() * WHEEL_PRIZES.length);
    const segAngle = 360 / WHEEL_PRIZES.length;
    const targetDeg = rotation + 1440 + (360 - prizeIdx * segAngle - segAngle / 2);
    setRotation(targetDeg);

    setTimeout(() => {
      setSpinning(false);
      onClaim(WHEEL_PRIZES[prizeIdx]);
    }, 3100);
  };

  return (
    <div className="bg-white rounded-3xl border border-[#DCE8E1] p-5 flex flex-col justify-between space-y-4">
      <div>
        <h3 className="text-sm font-bold text-[#0E2019]">Roda Zamrud Harian</h3>
        <p className="text-[11px] text-[#52685F]">
          Putar sekali setiap hari untuk mendapatkan bonus hingga +200 Poin gratis.
        </p>
      </div>

      <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
        {/* Pointer */}
        <div className="absolute -top-2 z-20 w-0 h-0 border-l-[9px] border-r-[9px] border-t-[16px] border-l-transparent border-r-transparent border-t-[#C29644]" />

        <div
          className="w-44 h-44 rounded-full border-4 border-[#C29644] shadow-md relative overflow-hidden"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: 'transform 3s cubic-bezier(0.16, 1, 0.25, 1)',
            background:
              'conic-gradient(#064E3B 0deg 60deg, #0D6B51 60deg 120deg, #064E3B 120deg 180deg, #C29644 180deg 240deg, #0D6B51 240deg 300deg, #064E3B 300deg 360deg)',
          }}
        >
          {WHEEL_PRIZES.map((pts, i) => {
            const angle = i * 60 + 30;
            return (
              <div
                key={i}
                className="absolute inset-0 flex justify-center pt-4 text-[11px] font-bold text-white"
                style={{ transform: `rotate(${angle}deg)` }}
              >
                <span>+{pts}</span>
              </div>
            );
          })}
          <div className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-white border-2 border-[#C29644] flex items-center justify-center shadow-sm">
            <img src="/images/solvia-mark.png" alt="Solvia" className="w-7 h-7 object-contain" />
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={spinning || alreadySpun}
        onClick={handleSpin}
        className="w-full py-2.5 rounded-xl bg-[#064E3B] text-white text-xs font-semibold hover:bg-[#043629] disabled:opacity-50 inline-flex items-center justify-center gap-2"
      >
        <Disc3 className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
        {alreadySpun
          ? 'Sudah Diklaim Hari Ini'
          : spinning
          ? 'Memutar Roda...'
          : 'Putar Roda Harian'}
      </button>
    </div>
  );
};

/* ================= MAIN PLAY & REWARDS VIEW ================= */
export const PlayRewardsView: React.FC = () => {
  const { state, addGamePoints, claimDailySpin, redeemVoucher, toggleVoucherUsed } = useSolvia();
  const [category, setCategory] = useState<'Semua' | 'Belanja' | 'Kuliner' | 'Transportasi'>('Semua');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredCatalog = VOUCHER_CATALOG.filter(
    (v) => category === 'Semua' || v.category === category
  );

  const copyCode = (id: string, code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <ScrollReveal>
        <div className="rounded-3xl bg-[#064E3B] text-white p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E8D5A9]">
            <Gamepad2 className="w-4 h-4" />
            Solvia Play & Katalog Kupon
          </div>
          <h2 className="font-serif-brand text-2xl sm:text-3xl font-semibold">
            Bermain Ringan, Tukar Diskon Harian
          </h2>
          <p className="text-xs sm:text-sm text-white/80 max-w-xl">
            Kumpulkan Solvia Poin dari permainan sederhana di bawah ini dan tukarkan langsung menjadi
            kupon diskon Shopee, ShopeeFood, Gojek, GoFood, Tokopedia, dan Grab.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white/10 border border-white/15 shrink-0 text-left sm:text-right">
          <p className="text-[11px] uppercase tracking-wider text-[#E8D5A9] font-semibold">
            Saldo Solvia Poin
          </p>
          <p className="text-2xl sm:text-3xl font-bold tabular-nums mt-0.5">
            {formatNumber(state.customer.points)}
          </p>
          <p className="text-[11px] text-white/75">Siap ditukar kupon partner</p>
        </div>
        </div>
      </ScrollReveal>

      {/* Mini Games Grid */}
      <ScrollReveal>
        <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Gamepad2 className="w-5 h-5 text-[#064E3B]" />
          <h3 className="text-base font-bold text-[#0E2019]">Arena Mini-Game Berpintu Poin</h3>
        </div>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          <CoinCatchGame onFinish={(pts) => addGamePoints(pts, 'Tangkap Koin Soldia')} />
          <EmeraldMemoryGame onFinish={(pts) => addGamePoints(pts, 'Memori Zamrud')} />
          <DailyWheelGame
            lastSpinDate={state.customer.lastSpinDate}
            onClaim={claimDailySpin}
          />
        </div>
        </section>
      </ScrollReveal>

      {/* Voucher Catalog */}
      <ScrollReveal>
        <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Tag className="w-5 h-5 text-[#064E3B]" />
            <h3 className="text-base font-bold text-[#0E2019]">Tukar Poin ke Kupon Diskon</h3>
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {(['Semua', 'Belanja', 'Kuliner', 'Transportasi'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  category === cat
                    ? 'bg-[#064E3B] text-white'
                    : 'bg-white border border-[#DCE8E1] text-[#52685F]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCatalog.map((item) => {
            const enough = state.customer.points >= item.pointsCost;
            return (
              <div
                key={item.id}
                className="p-5 rounded-3xl bg-white border border-[#DCE8E1] flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="px-3 py-1 rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: item.accentHex }}
                    >
                      {item.brand}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#FDF7E8] text-[#B08434] text-xs font-bold tabular-nums">
                      {item.pointsCost} Poin
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-[#0E2019] mt-3">{item.title}</h4>
                  <p className="text-xs text-[#52685F] leading-relaxed mt-1">{item.description}</p>
                  <p className="text-[11px] text-[#6B8279] mt-2">
                    Min. transaksi {item.minSpend === 0 ? 'Tanpa minimal' : formatIDR(item.minSpend)} •
                    Berlaku {item.validDays} hari
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!enough}
                  onClick={() => redeemVoucher(item)}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    enough
                      ? 'bg-[#064E3B] text-white hover:bg-[#043629]'
                      : 'bg-[#EEF4F0] text-[#7D9389] cursor-not-allowed'
                  }`}
                >
                  {enough ? 'Tukar Kupon Sekarang' : `Butuh ${item.pointsCost - state.customer.points} Poin Lagi`}
                </button>
              </div>
            );
          })}
        </div>
        </section>
      </ScrollReveal>

      {/* Redeemed My Vouchers */}
      <ScrollReveal>
        <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Ticket className="w-5 h-5 text-[#B08434]" />
          <h3 className="text-base font-bold text-[#0E2019]">
            Kupon Diskon Saya ({state.redeemedVouchers.length})
          </h3>
        </div>

        {state.redeemedVouchers.length === 0 ? (
          <div className="p-6 rounded-3xl bg-white border border-[#DCE8E1] text-center text-xs text-[#52685F]">
            Belum ada kupon yang ditukar. Tukarkan Solvia Poin Anda di katalog di atas.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.redeemedVouchers.map((v) => (
              <div
                key={v.id}
                className={`p-5 rounded-3xl border transition-all ${
                  v.used
                    ? 'bg-[#F7FAF8] border-[#E3ECE7] opacity-65'
                    : 'bg-white border-[#CBE0D5]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#064E3B]">{v.brand}</span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#ECF5F1] text-[#064E3B]">
                    {v.discountBadge}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[#0E2019] mt-2">{v.title}</p>

                <div className="mt-3 p-2.5 rounded-xl bg-[#F4F8F6] border border-dashed border-[#BFD6C9] flex items-center justify-between gap-2">
                  <span className="font-mono-num text-xs font-bold text-[#064E3B]">
                    {v.promoCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyCode(v.id, v.promoCode)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#064E3B]"
                  >
                    {copiedId === v.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedId === v.id ? 'Disalin' : 'Salin'}
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-[#52685F]">
                  <span>Berlaku s.d. {formatDateShort(v.expiresAt)}</span>
                  <button
                    type="button"
                    onClick={() => toggleVoucherUsed(v.id)}
                    className="font-semibold text-[#064E3B] hover:underline"
                  >
                    {v.used ? 'Sudah Dipakai' : 'Tandai Terpakai'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        </section>
      </ScrollReveal>
    </div>
  );
};
