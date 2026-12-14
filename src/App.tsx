import React, { useState } from 'react';
import { SolviaProvider, useSolvia } from './context/SolviaContext';
import type { BankTransaction, NavSection } from './types/banking';
import { LandingAuthPage } from './components/LandingAuthPage';
import { AppShell } from './components/AppShell';
import { ToastContainer } from './components/ToastContainer';
import { ReceiptModal } from './components/ReceiptModal';
import { DashboardView } from './views/DashboardView';
import { TransferView } from './views/TransferView';
import { BillsView, type BillsSubTab } from './views/BillsView';
import { ProductsView } from './views/ProductsView';
import { HistoryView } from './views/HistoryView';
import { PlayRewardsView } from './views/PlayRewardsView';
import { SettingsView } from './views/SettingsView';

const SolviaAppContent: React.FC = () => {
  const { state } = useSolvia();
  const [activeTab, setActiveTab] = useState<NavSection>('dashboard');
  const [billsSubTab, setBillsSubTab] = useState<BillsSubTab>('pulsa');
  const [selectedReceipt, setSelectedReceipt] = useState<BankTransaction | null>(null);

  const handleNavigate = (tab: NavSection, subTab?: BillsSubTab) => {
    setActiveTab(tab);
    if (tab === 'bills' && subTab) {
      setBillsSubTab(subTab);
    }
  };

  if (!state.isAuthenticated) {
    return (
      <>
        <ToastContainer />
        <LandingAuthPage />
      </>
    );
  }

  return (
    <>
      <ToastContainer />
      <AppShell activeTab={activeTab} onSelectTab={handleNavigate}>
        {activeTab === 'dashboard' && (
          <DashboardView
            onNavigate={handleNavigate}
            onSelectTransaction={setSelectedReceipt}
          />
        )}
        {activeTab === 'transfer' && <TransferView onReceipt={setSelectedReceipt} />}
        {activeTab === 'bills' && (
          <BillsView
            activeSubTab={billsSubTab}
            onSubTabChange={setBillsSubTab}
            onReceipt={setSelectedReceipt}
          />
        )}
        {activeTab === 'products' && <ProductsView />}
        {activeTab === 'history' && <HistoryView onSelectTransaction={setSelectedReceipt} />}
        {activeTab === 'play' && <PlayRewardsView />}
        {activeTab === 'settings' && <SettingsView />}
      </AppShell>
      <ReceiptModal
        transaction={selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
      />
    </>
  );
};

export function App() {
  return (
    <SolviaProvider>
      <SolviaAppContent />
    </SolviaProvider>
  );
}

export default App;
