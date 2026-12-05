/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { PharmacyProvider, usePharmacy } from './context/PharmacyContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { Dashboard } from './components/dashboard/Dashboard';
import { POSScreen } from './components/pos/POSScreen';
import { MedicineList } from './components/medicines/MedicineList';
import { PurchaseManagement } from './components/purchases/PurchaseManagement';
import { InventoryManagement } from './components/inventory/InventoryManagement';
import { ExpiryTracker } from './components/expiry/ExpiryTracker';
import { CustomerManagement } from './components/customers/CustomerManagement';
import { SupplierManagement } from './components/suppliers/SupplierManagement';
import { AccountingView } from './components/accounting/AccountingView';
import { ExpenseManagement } from './components/expenses/ExpenseManagement';
import { ReturnsManagement } from './components/returns/ReturnsManagement';
import { BarcodeGeneratorView } from './components/barcode/BarcodeGeneratorView';
import { ReportsView } from './components/reports/ReportsView';
import { StaffManagement } from './components/staff/StaffManagement';
import { SettingsView } from './components/settings/SettingsView';
import { ReceiptModal } from './components/modals/ReceiptModal';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import { Menu, X } from 'lucide-react';

const MainAppContent: React.FC = () => {
  const { activeTab, setActiveTab, language } = usePharmacy();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Global hotkeys for POS speed (F1: Dashboard, F2: POS, F3: Medicines)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F1') {
        e.preventDefault();
        setActiveTab('dashboard');
      } else if (e.key === 'F2') {
        e.preventDefault();
        setActiveTab('pos');
      } else if (e.key === 'F3') {
        e.preventDefault();
        setActiveTab('medicines');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setActiveTab]);

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'pos':
        return <POSScreen />;
      case 'medicines':
        return <MedicineList />;
      case 'purchases':
        return <PurchaseManagement />;
      case 'inventory':
        return <InventoryManagement />;
      case 'expiry':
        return <ExpiryTracker />;
      case 'customers':
        return <CustomerManagement />;
      case 'suppliers':
        return <SupplierManagement />;
      case 'accounting':
        return <AccountingView />;
      case 'expenses':
        return <ExpenseManagement />;
      case 'returns':
        return <ReturnsManagement />;
      case 'barcode':
        return <MedicineList />;
      case 'reports':
        return <ReportsView />;
      case 'staff':
        return <StaffManagement />;
      case 'settings':
        return <SettingsView />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans antialiased">
      {/* Top Application Header */}
      <Header />

      {/* Main Layout Body */}
      <div className="flex-1 flex w-full relative">
        {/* Mobile Sidebar Hamburger Toggle */}
        <button
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="md:hidden fixed bottom-4 right-4 rtl:right-auto rtl:left-4 z-40 p-3 rounded-full bg-emerald-600 text-white shadow-lg active:scale-95"
          title="Open Menu"
        >
          {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Navigation Sidebar */}
        <Sidebar mobileOpen={mobileSidebarOpen} setMobileOpen={setMobileSidebarOpen} />

        {/* Content Viewport */}
        <main className="flex-1 p-3 sm:p-5 md:p-6 overflow-y-auto max-w-[1600px] w-full">
          {renderActiveView()}
        </main>
      </div>

      {/* Printable Receipt Modal */}
      <ReceiptModal />

      {/* PWA Offline Connectivity Indicator */}
      <OfflineIndicator />
    </div>
  );
};

export default function App() {
  return (
    <PharmacyProvider>
      <MainAppContent />
    </PharmacyProvider>
  );
}
