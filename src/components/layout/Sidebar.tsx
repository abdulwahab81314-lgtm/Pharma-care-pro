/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import {
  LayoutDashboard,
  ShoppingCart,
  Pill,
  PackagePlus,
  Boxes,
  ClockAlert,
  Users,
  Truck,
  Landmark,
  Wallet,
  UserCheck,
  BarChart3,
  RotateCcw,
  Barcode,
  Settings
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, setMobileOpen }) => {
  const { activeTab, setActiveTab, t, medicines } = usePharmacy();

  // Compute live badges
  const lowStockCount = medicines.filter(m => m.stockQty <= m.minStockLevel).length;
  const now = new Date();
  const expiringCount = medicines.filter(m => {
    if (!m.expiryDate) return false;
    const diff = Math.ceil((new Date(m.expiryDate).getTime() - now.getTime()) / (1000 * 3600 * 24));
    return diff <= 60;
  }).length;

  const navItems = [
    { id: 'dashboard', label: t.navDashboard, icon: LayoutDashboard },
    { id: 'pos', label: t.navPOS, icon: ShoppingCart, highlight: true },
    { id: 'medicines', label: t.navMedicines, icon: Pill },
    { id: 'purchases', label: t.navPurchases, icon: PackagePlus },
    { id: 'inventory', label: t.navInventory, icon: Boxes, badge: lowStockCount > 0 ? lowStockCount : undefined },
    { id: 'expiry', label: t.navExpiry, icon: ClockAlert, badge: expiringCount > 0 ? expiringCount : undefined, badgeDanger: true },
    { id: 'customers', label: t.navCustomers, icon: Users },
    { id: 'suppliers', label: t.navSuppliers, icon: Truck },
    { id: 'accounting', label: t.navAccounting, icon: Landmark },
    { id: 'expenses', label: t.navExpenses, icon: Wallet },
    { id: 'returns', label: t.navReturns, icon: RotateCcw },
    { id: 'reports', label: t.navReports, icon: BarChart3 },
    { id: 'staff', label: t.navStaff, icon: UserCheck },
    { id: 'settings', label: t.navSettings, icon: Settings },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed md:sticky top-0 md:top-[61px] z-40 h-[100dvh] md:h-[calc(100vh-61px)] w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-transform duration-200 ease-in-out overflow-y-auto ${
          mobileOpen ? 'translate-x-0' : 'ltr:-translate-x-full rtl:translate-x-full md:translate-x-0'
        }`}
      >
        {/* Mobile Header in Drawer */}
        <div className="md:hidden flex items-center gap-2.5 p-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
          <div className="w-9 h-9 rounded-xl overflow-hidden border border-emerald-500/40 shadow-xs shrink-0 bg-slate-950 flex items-center justify-center p-0.5">
            <img
              src="/src/assets/images/pharmacy_app_logo_3d_1794329426618.jpg"
              alt="Pharmacy Logo"
              className="w-full h-full object-cover rounded-lg"
            />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-xs text-slate-900 dark:text-white truncate">الشفا فارمیسی مینجمنٹ</p>
            <p className="text-[10px] text-emerald-600 font-mono">Pharmacy Pro ERP</p>
          </div>
        </div>

        <div className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap text-left rtl:text-right ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : item.highlight
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : item.highlight ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`} />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span
                    className={`ml-2 rtl:ml-0 rtl:mr-2 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-white text-emerald-800'
                        : item.badgeDanger
                        ? 'bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-200'
                        : 'bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom indicator */}
        <div className="p-3 mx-3 my-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg overflow-hidden border border-emerald-500/30 shrink-0 bg-slate-950 p-0.5">
            <img
              src="/src/assets/images/pharmacy_app_logo_3d_1794329426618.jpg"
              alt="Pharmacy Logo"
              className="w-full h-full object-cover rounded-md"
            />
          </div>
          <div className="text-[11px] leading-tight text-slate-500">
            <p className="font-mono font-bold text-slate-700 dark:text-slate-300">v2.4 Pro Edition</p>
            <p className="text-[10px] text-emerald-600 dark:text-emerald-400">● آف لائن اور آن لائن محفوظ</p>
          </div>
        </div>
      </aside>
    </>
  );
};
