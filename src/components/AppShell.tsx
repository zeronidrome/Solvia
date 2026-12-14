import React from 'react';
import {
  Coins,
  Gamepad2,
  History,
  Home,
  Landmark,
  LogOut,
  Send,
  Settings,
  Zap,
} from 'lucide-react';
import type { NavSection } from '../types/banking';
import { useSolvia } from '../context/SolviaContext';
import { formatNumber } from '../utils/format';
import { SolviaLogo } from './SolviaLogo';

interface AppShellProps {
  activeTab: NavSection;
  onSelectTab: (tab: NavSection) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavSection; label: string; shortLabel: string; icon: React.ElementType }[] = [
  { id: 'dashboard', label: 'Ringkasan', shortLabel: 'Beranda', icon: Home },
  { id: 'transfer', label: 'Transfer & QRIS', shortLabel: 'Transfer', icon: Send },
  { id: 'bills', label: 'Tagihan & Top-Up', shortLabel: 'Tagihan', icon: Zap },
  { id: 'products', label: 'Produk Bank', shortLabel: 'Produk', icon: Landmark },
  { id: 'play', label: 'Solvia Play & Kupon', shortLabel: 'Play', icon: Gamepad2 },
  { id: 'history', label: 'Riwayat Mutasi', shortLabel: 'Riwayat', icon: History },
  { id: 'settings', label: 'Kartu & Profil', shortLabel: 'Profil', icon: Settings },
];

export const AppShell: React.FC<AppShellProps> = ({ activeTab, onSelectTab, children }) => {
  const { state, logout } = useSolvia();

  const initials = state.customer.fullName
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="solvia-page-enter solvia-batik-canvas relative isolate min-h-screen bg-[#F6F9F7] text-[#0E2019]">
      <div className="solvia-batik-overlay" aria-hidden="true" />
      <div className="relative z-10 flex min-h-screen">
        {/* Desktop Left Sidebar */}
        <aside className="hidden lg:flex lg:flex-col lg:w-68 lg:fixed lg:inset-y-0 bg-white border-r border-[#E2ECE6] z-30">
        <div className="px-6 py-5 border-b border-[#EEF4F0]">
          <SolviaLogo variant="horizontal" size="md" />
        </div>

        <nav className="flex-1 px-4 py-5 space-y-1.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold transition-all ${
                  active
                    ? 'bg-[#064E3B] text-white shadow-xs'
                    : 'text-[#465C53] hover:bg-[#F2F7F4] hover:text-[#064E3B]'
                }`}
              >
                <item.icon className={`w-4 h-4 ${active ? 'text-[#E8D5A9]' : 'text-[#52685F]'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 m-4 rounded-2xl bg-[#F4F9F6] border border-[#DCEAE2] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#52685F]">Solvia Poin</span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#B08434] tabular-nums">
              <Coins className="w-3.5 h-3.5" /> {formatNumber(state.customer.points)}
            </span>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full py-2 rounded-xl border border-[#D4E2DA] bg-white text-xs font-semibold text-[#3C5249] hover:text-red-700 hover:border-red-200 transition-colors inline-flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" /> Keluar Sesi
          </button>
        </div>
      </aside>

        {/* Main Content Area */}
        <div className="flex-1 lg:pl-68 flex flex-col min-w-0">
        {/* Top Header Bar (Desktop + Mobile iOS/Android safe area) */}
        <header className="sticky top-0 z-20 bg-white/92 backdrop-blur-md border-b border-[#E2ECE6] pt-safe">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 lg:hidden">
              <SolviaLogo variant="horizontal" size="sm" />
            </div>

            <div className="hidden lg:block">
              <p className="text-xs text-[#52685F]">Selamat datang kembali,</p>
              <p className="text-sm font-bold text-[#0E2019]">{state.customer.fullName}</p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onSelectTab('play')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FDF7E8] border border-[#EBDAB0] text-xs font-bold text-[#9C7327] tabular-nums"
              >
                <Coins className="w-3.5 h-3.5" />
                {formatNumber(state.customer.points)} Poin
              </button>

              <button
                type="button"
                onClick={() => onSelectTab('history')}
                className="lg:hidden p-2 rounded-xl bg-[#F4F8F6] text-[#064E3B]"
                aria-label="Riwayat"
              >
                <History className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onSelectTab('settings')}
                className="w-9 h-9 rounded-full bg-[#064E3B] text-white text-xs font-bold flex items-center justify-center shrink-0"
                title="Profil & Pengaturan"
              >
                {initials}
              </button>
            </div>
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-10">
          <div key={activeTab} className="solvia-tab-enter">
            {children}
          </div>
        </main>
        </div>

        {/* Mobile Bottom Navigation Bar (Android & iOS) */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#DCE8E1] pb-safe">
        <div className="grid grid-cols-5 h-16 px-1">
          {[NAV_ITEMS[0], NAV_ITEMS[1], NAV_ITEMS[2], NAV_ITEMS[3], NAV_ITEMS[4]].map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 transition-colors ${
                  active ? 'text-[#064E3B]' : 'text-[#6B8279]'
                }`}
              >
                <div
                  className={`px-3 py-1 rounded-full transition-colors ${
                    active ? 'bg-[#ECF5F1]' : ''
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-semibold leading-none">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
        </nav>
      </div>
    </div>
  );
};
