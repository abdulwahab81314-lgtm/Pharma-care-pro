/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  TrendingUp,
  DollarSign,
  Boxes,
  AlertTriangle,
  ClockAlert,
  Users,
  ShoppingBag,
  ArrowUpRight,
  Printer,
  PlusCircle,
  Plus,
  PackagePlus,
  Wallet,
  UserPlus,
  X,
  Receipt,
  Maximize2,
  Eye,
  Sparkles
} from 'lucide-react';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

export const Dashboard: React.FC = () => {
  const {
    t,
    language,
    sales,
    purchases,
    expenses,
    medicines,
    customers,
    suppliers,
    settings,
    currentUser,
    setActiveTab,
    openReceiptModal,
    registerCustomerAndStartBill
  } = usePharmacy();

  // Photo viewer state
  const [isPhotoViewerOpen, setIsPhotoViewerOpen] = React.useState(false);

  // Quick Customer & Instant Bill Modal state
  const [isQuickCustomerModalOpen, setIsQuickCustomerModalOpen] = React.useState(false);
  const [custName, setCustName] = React.useState('');
  const [custPhone, setCustPhone] = React.useState('');
  const [custAddress, setCustAddress] = React.useState('');
  const [custBalance, setCustBalance] = React.useState<number>(0);
  const [custNotes, setCustNotes] = React.useState('');
  const [formError, setFormError] = React.useState('');

  // Compute Financial Metrics
  const todayStr = new Date().toISOString().split('T')[0];
  const currentMonthStr = todayStr.substring(0, 7); // YYYY-MM
  const currentYearStr = todayStr.substring(0, 4);

  // Today's sales
  const todaySalesInvoices = sales.filter(s => s.date.startsWith(todayStr) && s.status !== 'refunded');
  const todaySalesTotal = todaySalesInvoices.reduce((sum, s) => sum + s.grandTotal, 0);

  // Today's COGS & Gross Profit
  let todayCostOfGoodsSold = 0;
  todaySalesInvoices.forEach(s => {
    s.items.forEach(item => {
      todayCostOfGoodsSold += (item.costPrice || 0) * item.qty;
    });
  });
  const todayGrossProfit = todaySalesTotal - todayCostOfGoodsSold;

  // Today's expenses
  const todayExpenses = expenses.filter(e => e.date === todayStr);
  const todayExpensesTotal = todayExpenses.reduce((sum, e) => sum + e.amount, 0);
  const todayNetProfit = Math.max(0, todayGrossProfit - todayExpensesTotal);

  // Month & Year sales
  const monthSales = sales
    .filter(s => s.date.startsWith(currentMonthStr) && s.status !== 'refunded')
    .reduce((sum, s) => sum + s.grandTotal, 0);

  const yearSales = sales
    .filter(s => s.date.startsWith(currentYearStr) && s.status !== 'refunded')
    .reduce((sum, s) => sum + s.grandTotal, 0);

  // Total stock valuation
  const totalStockCostValuation = medicines.reduce((sum, m) => sum + (m.purchasePrice * m.stockQty), 0);
  const totalStockRetailValuation = medicines.reduce((sum, m) => sum + (m.salePrice * m.stockQty), 0);

  // Low stock list
  const lowStockItems = medicines.filter(m => m.stockQty <= m.minStockLevel);

  // Expiring soon items
  const now = new Date();
  const expiringItems = medicines.filter(m => {
    if (!m.expiryDate) return false;
    const expDate = new Date(m.expiryDate);
    const diffDays = Math.ceil((expDate.getTime() - now.getTime()) / (1000 * 3600 * 24));
    return diffDays <= 60;
  });

  // Recent 5 Invoices
  const recentInvoices = sales.slice(0, 5);

  // 7-day sales calculation for bar chart
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dStr = d.toISOString().split('T')[0];
    const daySales = sales
      .filter(s => s.date.startsWith(dStr) && s.status !== 'refunded')
      .reduce((sum, s) => sum + s.grandTotal, 0);
    const dayLabel = d.toLocaleDateString(language === 'ur' ? 'ur-PK' : 'en-GB', { weekday: 'short' });
    return { date: dStr, label: dayLabel, sales: daySales };
  });

  const maxChartSale = Math.max(...last7Days.map(d => d.sales), 1000);

  const handleQuickCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName.trim()) {
      setFormError(language === 'ur' ? 'براہ کرم گاہک کا نام درج کریں۔' : 'Please enter customer name.');
      return;
    }

    registerCustomerAndStartBill({
      name: custName.trim(),
      phone: custPhone.trim() || '0300-0000000',
      address: custAddress.trim() || (language === 'ur' ? 'لوکل کسٹمر' : 'Local'),
      outstandingBalance: Number(custBalance) || 0,
      notes: custNotes.trim()
    });

    setCustName('');
    setCustPhone('');
    setCustAddress('');
    setCustBalance(0);
    setCustNotes('');
    setFormError('');
    setIsQuickCustomerModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Hero Status Board with Ultra-HD Medical Store Interior Picture */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-700/60 shadow-xl min-h-[300px] sm:min-h-[350px] p-5 sm:p-7 flex flex-col justify-between text-white">
        {/* Background Big Picture of Medical Store with Medicine Shelves (Ultra-HD & Vibrant) */}
        <img
          src="/src/assets/images/pharmacy_interior_hd_1794418147800.jpg"
          alt="Al-Shifa Modern Medical Store Pharmacy Interior"
          className="absolute inset-0 w-full h-full object-cover object-center scale-100 hover:scale-[1.02] transition-transform duration-1000 ease-out filter brightness-105 contrast-[1.03]"
        />

        {/* Gentle, light vignette so the pharmacy shelves, medicines, and glass counters remain crystal-clear */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-black/30 pointer-events-none" />

        {/* Top Floating Bar: Live Tag + Photo View Button */}
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/60 backdrop-blur-md border border-emerald-400/50 text-emerald-300 text-[11px] font-semibold shadow-md">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>
              {language === 'ur'
                ? `${settings.storeNameUrdu} · لائیو فارمیسی ڈیش بورڈ`
                : `${settings.storeNameEnglish} · Live Pharmacy Operations`}
            </span>
          </div>

          <button
            onClick={() => setIsPhotoViewerOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/60 hover:bg-slate-900/80 backdrop-blur-md border border-white/30 text-white text-[11px] font-medium transition-all shadow-md active:scale-95"
            title={language === 'ur' ? 'مکمل تصویر دیکھیں' : 'View Full Pharmacy Photo'}
          >
            <Eye className="w-3.5 h-3.5 text-amber-300" />
            <span>{language === 'ur' ? 'اسٹور تصویر دیکھیں' : 'View Store Photo'}</span>
          </button>
        </div>

        {/* Frosted Glassmorphic Information Card: allows text to be 100% readable without dimming the shelves */}
        <div className="relative z-10 max-w-xl p-4 sm:p-5 rounded-2xl bg-slate-950/65 backdrop-blur-md border border-white/20 shadow-2xl space-y-2 mt-4">
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight drop-shadow-sm flex items-center gap-2">
            <span>{language === 'ur' ? 'ڈیش بورڈ اور ادویات کا کاروباری خلاصہ' : 'Pharmacy Operations & Status Board'}</span>
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          </h2>

          <p className="text-xs sm:text-sm text-slate-200 font-medium drop-shadow-xs leading-relaxed">
            {language === 'ur' 
              ? 'روزانہ کی سیلز، منافع، ادویات کا اسٹاک، ایکسپائری مانیٹرنگ اور کھاتہ کی تازہ ترین صورتحال'
              : 'Real-time overview of daily sales, profit margin, live medicine stock, and expiry alerts'}
          </p>

          {/* Quick Info Badges */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs text-slate-300">
            <span className="flex items-center gap-1.5 font-medium">
              <span className="text-emerald-400 font-bold">●</span>
              <span>{language === 'ur' ? `کل ادویات: ${medicines.length} اقسام` : `Medicines: ${medicines.length} items`}</span>
            </span>
            <span className="opacity-40">|</span>
            <span className="flex items-center gap-1.5 font-medium">
              <span className="text-teal-400 font-bold">●</span>
              <span>{language === 'ur' ? `فعال لاگ اِن: ${currentUser.name}` : `User: ${currentUser.name}`}</span>
            </span>
            <span className="opacity-40">|</span>
            <span className="flex items-center gap-1.5 font-medium">
              <span className="text-amber-400 font-bold">●</span>
              <span>{settings.branchName} · D.L: {settings.drugLicenseNo}</span>
            </span>
          </div>
        </div>

        {/* Action Shortcut Buttons on the Banner */}
        <div className="relative z-10 pt-4 flex flex-wrap items-center gap-2.5">
          {/* New Customer & Immediate Bill Button */}
          <button
            onClick={() => {
              setIsQuickCustomerModalOpen(true);
              setFormError('');
            }}
            className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-300 to-amber-400 hover:from-amber-200 hover:to-amber-300 active:scale-98 rounded-xl transition-all shadow-lg shadow-amber-500/25 ring-2 ring-amber-300/80"
          >
            <UserPlus className="w-4 h-4 text-slate-950 stroke-[2.5]" />
            <span>{language === 'ur' ? '+ نیا کسٹمر اور فوری بل' : '+ New Customer & Bill'}</span>
          </button>

          <button
            onClick={() => setActiveTab('pos')}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 active:scale-98 rounded-xl transition-all shadow-md backdrop-blur-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t.newSale} (F2)</span>
          </button>
          <button
            onClick={() => setActiveTab('purchases')}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-950/60 hover:bg-slate-900/80 backdrop-blur-md rounded-xl transition-all border border-white/25 shadow-xs"
          >
            <PackagePlus className="w-4 h-4 text-emerald-300" />
            <span>{t.newPurchase}</span>
          </button>
          <button
            onClick={() => setActiveTab('medicines')}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-950/60 hover:bg-slate-900/80 backdrop-blur-md rounded-xl transition-all border border-white/25 shadow-xs"
          >
            <Plus className="w-4 h-4 text-sky-300" />
            <span>{t.addMedicine}</span>
          </button>
          <button
            onClick={() => setActiveTab('expenses')}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-950/60 hover:bg-slate-900/80 backdrop-blur-md rounded-xl transition-all border border-white/25 shadow-xs"
          >
            <Wallet className="w-4 h-4 text-amber-300" />
            <span>{t.addExpense}</span>
          </button>

          <PWAInstallButton variant="banner" />
        </div>
      </div>

      {/* Primary KPI Grid (8 Cards) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        {/* Today's Sales */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.dailySales}</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2 text-xl font-bold font-mono tracking-tight text-slate-900 dark:text-white tabular-nums">
            {formatCurrency(todaySalesTotal, language)}
          </p>
          <div className="mt-1 flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>{todaySalesInvoices.length} {language === 'ur' ? 'انوائسز' : 'invoices today'}</span>
          </div>
        </div>

        {/* Today's Net Profit */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.todayProfit}</span>
            <div className="p-1.5 rounded-lg bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2 text-xl font-bold font-mono tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatCurrency(todayNetProfit, language)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {language === 'ur' ? 'خالص منافع (اخراجات نکال کر)' : 'After today expenses'}
          </p>
        </div>

        {/* Month Sales */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.monthlySales}</span>
            <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2 text-xl font-bold font-mono tracking-tight text-slate-900 dark:text-white tabular-nums">
            {formatCurrency(monthSales, language)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {language === 'ur' ? `سالانہ: ${formatCurrency(yearSales, language)}` : `Annual: ${formatCurrency(yearSales, language)}`}
          </p>
        </div>

        {/* Stock Valuation */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.stockValuation}</span>
            <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2 text-xl font-bold font-mono tracking-tight text-slate-900 dark:text-white tabular-nums">
            {formatCurrency(totalStockCostValuation, language)}
          </p>
          <p className="mt-1 text-[11px] text-indigo-600 dark:text-indigo-400">
            {language === 'ur' ? `فروخت مالیت: ${formatCurrency(totalStockRetailValuation, language)}` : `Retail: ${formatCurrency(totalStockRetailValuation, language)}`}
          </p>
        </div>

        {/* Low Stock Alert */}
        <div 
          onClick={() => setActiveTab('inventory')}
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs cursor-pointer hover:border-amber-300 dark:hover:border-amber-700 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.lowStockMedicines}</span>
            <div className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2 text-xl font-bold font-mono tracking-tight text-amber-600 dark:text-amber-400 tabular-nums">
            {lowStockItems.length} {language === 'ur' ? 'آئٹمز' : 'items'}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {language === 'ur' ? 'اسٹاک آرڈر کرنے کی ضرورت ہے' : 'Need replenishment'}
          </p>
        </div>

        {/* Expiring Soon Alert */}
        <div 
          onClick={() => setActiveTab('expiry')}
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs cursor-pointer hover:border-rose-300 dark:hover:border-rose-700 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.expiringSoonMedicines}</span>
            <div className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400">
              <ClockAlert className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2 text-xl font-bold font-mono tracking-tight text-rose-600 dark:text-rose-400 tabular-nums">
            {expiringItems.length} {language === 'ur' ? 'ادویات' : 'medicines'}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {language === 'ur' ? '60 دن میں ایکسپائر ہونے والی' : 'Within 60 days'}
          </p>
        </div>

        {/* Total Customers & Khata */}
        <div 
          onClick={() => setActiveTab('customers')}
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.totalCustomers}</span>
            <div className="p-1.5 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2 text-xl font-bold font-mono tracking-tight text-slate-900 dark:text-white tabular-nums">
            {customers.length}
          </p>
          <p className="mt-1 text-[11px] text-purple-600 dark:text-purple-400">
            {language === 'ur' ? `ادھار: ${formatCurrency(customers.reduce((a, c) => a + c.outstandingBalance, 0), language)}` : `Udhaar Khata active`}
          </p>
        </div>

        {/* Total Suppliers */}
        <div 
          onClick={() => setActiveTab('suppliers')}
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.totalSuppliers}</span>
            <div className="p-1.5 rounded-lg bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2 text-xl font-bold font-mono tracking-tight text-slate-900 dark:text-white tabular-nums">
            {suppliers.length}
          </p>
          <p className="mt-1 text-[11px] text-sky-600 dark:text-sky-400">
            {language === 'ur' ? `واجب الادا: ${formatCurrency(suppliers.reduce((a, s) => a + s.outstandingBalance, 0), language)}` : `Payable dues`}
          </p>
        </div>
      </div>

      {/* Middle Section: Weekly Sales Chart & Quick Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Sales Chart (2 cols) */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {t.salesVsProfitChart}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {language === 'ur' ? 'پچھلے 7 دنوں کی روزانہ سیلز کی رفتار' : 'Past 7 days daily sales volume'}
              </p>
            </div>
            <span className="text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400">
              PKR
            </span>
          </div>

          {/* Interactive CSS Bar Chart */}
          <div className="h-48 flex items-end justify-between gap-2 pt-6 pb-2 px-2 border-b border-slate-100 dark:border-slate-800">
            {last7Days.map((d, index) => {
              const heightPct = Math.max(8, Math.round((d.sales / maxChartSale) * 100));
              const isToday = index === 6;

              return (
                <div key={d.date} className="flex-1 flex flex-col items-center gap-1.5 group relative">
                  {/* Tooltip on hover */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 bg-slate-900 text-white text-[10px] py-1 px-2 rounded-md pointer-events-none whitespace-nowrap z-10 shadow-sm font-mono">
                    {formatCurrency(d.sales, language)}
                  </div>

                  <div className="w-full max-w-[42px] bg-slate-100 dark:bg-slate-800 rounded-t-md h-full flex items-end p-0.5">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-sm transition-all duration-300 ${
                        isToday
                          ? 'bg-emerald-500 dark:bg-emerald-400'
                          : 'bg-slate-400 dark:bg-slate-600 hover:bg-emerald-400'
                      }`}
                    />
                  </div>

                  <span className={`text-[11px] font-medium ${isToday ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-500'}`}>
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-3 text-xs text-slate-500">
            <span>{language === 'ur' ? 'ہفتہ وار کل سیلز:' : 'Weekly Total:'} <strong className="text-slate-900 dark:text-white font-mono">{formatCurrency(last7Days.reduce((a, b) => a + b.sales, 0), language)}</strong></span>
            <button 
              onClick={() => setActiveTab('reports')} 
              className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
            >
              {language === 'ur' ? 'تفصیلی رپورٹس دیکھیں ←' : 'View Full Analytics →'}
            </button>
          </div>
        </div>

        {/* Low Stock & Expiry Quick Watchlist (1 col) */}
        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {language === 'ur' ? 'فوری توجہ طلب ادویات' : 'Immediate Attention'}
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                {lowStockItems.length + expiringItems.length} {language === 'ur' ? 'وارننگز' : 'alerts'}
              </span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-56 overflow-y-auto">
              {lowStockItems.slice(0, 3).map(item => (
                <div key={item.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{item.name}</p>
                    <p className="text-[11px] text-amber-600 dark:text-amber-400">
                      {language === 'ur' ? `اسٹاک: ${item.stockQty} (حد: ${item.minStockLevel})` : `Stock: ${item.stockQty} (Min: ${item.minStockLevel})`}
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('purchases')}
                    className="px-2 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 dark:bg-emerald-950 dark:text-emerald-300 rounded hover:bg-emerald-100 transition-colors"
                  >
                    {language === 'ur' ? 'آرڈر کریں' : 'Reorder'}
                  </button>
                </div>
              ))}

              {expiringItems.slice(0, 3).map(item => (
                <div key={item.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{item.name}</p>
                    <p className="text-[11px] text-rose-600 dark:text-rose-400">
                      {language === 'ur' ? `ایکسپائری: ${formatDate(item.expiryDate, language)}` : `Expires: ${formatDate(item.expiryDate, language)}`}
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('expiry')}
                    className="px-2 py-1 text-[11px] font-semibold text-rose-700 bg-rose-50 dark:bg-rose-950 dark:text-rose-300 rounded hover:bg-rose-100 transition-colors"
                  >
                    {language === 'ur' ? 'واپسی' : 'Return'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => setActiveTab('inventory')}
            className="w-full mt-3 py-2 text-center text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors"
          >
            {language === 'ur' ? 'مکمل انوینٹری کھولیں' : 'Open Full Stock Manager'}
          </button>
        </div>
      </div>

      {/* Bottom Section: Recent Invoices Table */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {t.recentInvoices}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'ur' ? 'کاؤنٹر سے جاری کی گئی آخری 5 انوائسز' : 'Last 5 counter billing invoices'}
            </p>
          </div>
          <button
            onClick={() => setActiveTab('pos')}
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            {language === 'ur' ? 'بلنگ کاؤنٹر پر جائیں →' : 'Go to POS →'}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left rtl:text-right border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 text-slate-500 font-medium">
                <th className="py-2.5 px-3">انوائس #</th>
                <th className="py-2.5 px-3">{t.date}</th>
                <th className="py-2.5 px-3">{t.customerName}</th>
                <th className="py-2.5 px-3">{language === 'ur' ? 'طریقہ ادائیگی' : 'Payment'}</th>
                <th className="py-2.5 px-3 text-right rtl:text-left">{t.total}</th>
                <th className="py-2.5 px-3 text-center">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-2.5 px-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                    {inv.invoiceNo}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                    {formatDate(inv.date, language)}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-white">
                    {inv.customerName}
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="capitalize font-mono text-[11px] text-slate-600 dark:text-slate-300">
                      {inv.paymentMethod}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono font-bold text-slate-900 dark:text-white text-right rtl:text-left tabular-nums">
                    {formatCurrency(inv.grandTotal, language)}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      onClick={() => openReceiptModal(inv)}
                      className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      title={t.printReceipt}
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Customer Registration & Immediate Bill Modal */}
      {isQuickCustomerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/20 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-400/20 border border-amber-400/40 text-amber-700 dark:text-amber-300">
                  <UserPlus className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {language === 'ur' ? 'نیا کسٹمر اور فوری بل' : 'New Customer & Instant Bill'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {language === 'ur'
                      ? 'گاہک درج کرتے ہی بلنگ اسکرین پر خودکار سیلز شروع ہو جائے گی'
                      : 'Register customer and start POS billing immediately'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsQuickCustomerModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleQuickCustomerSubmit} className="p-5 space-y-4">
              {formError && (
                <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 font-medium">
                  {formError}
                </div>
              )}

              <div className="space-y-3">
                {/* Customer Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {language === 'ur' ? 'گاہک کا نام *' : 'Customer Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={custName}
                    onChange={(e) => setCustName(e.target.value)}
                    placeholder={language === 'ur' ? 'مثلاً: حاجی محمد اسلم صاحب' : 'e.g. Haji Muhammad Aslam'}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden font-medium"
                  />
                </div>

                {/* Mobile / Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      {language === 'ur' ? 'موبائل / فون نمبر' : 'Phone / Mobile'}
                    </label>
                    <input
                      type="text"
                      value={custPhone}
                      onChange={(e) => setCustPhone(e.target.value)}
                      placeholder="0300-1234567"
                      className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    />
                  </div>

                  {/* Previous Outstanding Balance (Udhaar Khata) */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      {language === 'ur' ? 'سابقہ ادھار کھاتہ (روپے)' : 'Initial Balance (PKR)'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={custBalance || ''}
                      onChange={(e) => setCustBalance(Math.max(0, Number(e.target.value)))}
                      placeholder="0"
                      className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    />
                  </div>
                </div>

                {/* Address */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {language === 'ur' ? 'پتہ / علاقہ' : 'Address / Area'}
                  </label>
                  <input
                    type="text"
                    value={custAddress}
                    onChange={(e) => setCustAddress(e.target.value)}
                    placeholder={language === 'ur' ? 'گلی، محلہ، نزد جامع مسجد' : 'Street, Area, City'}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {language === 'ur' ? 'خاص نوٹ / نسخہ کی معلومات' : 'Notes / Prescription Info'}
                  </label>
                  <input
                    type="text"
                    value={custNotes}
                    onChange={(e) => setCustNotes(e.target.value)}
                    placeholder={language === 'ur' ? 'شوگر یا بلڈ پریشر کا مریض، ماہانہ ادویات' : 'Monthly medicine patient, etc.'}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsQuickCustomerModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-98 rounded-lg shadow-md transition-all"
                >
                  <Receipt className="w-4 h-4" />
                  <span>
                    {language === 'ur'
                      ? 'گاہک محفوظ کریں اور فوراً بل بنائیں ←'
                      : 'Save Customer & Start Billing →'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full HD Medical Store Photo Viewer Modal */}
      {isPhotoViewerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-5xl rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* Header */}
            <div className="px-5 py-3.5 border-b border-slate-800 bg-slate-950 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold">
                  {language === 'ur'
                    ? `${settings.storeNameUrdu} — ماڈرن میڈیکل اسٹور اور ادویات کی ریکنگ (HD View)`
                    : `${settings.storeNameEnglish} — Ultra-HD Modern Pharmacy Interior`}
                </h3>
              </div>
              <button
                onClick={() => setIsPhotoViewerOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Photo Container */}
            <div className="flex-1 overflow-auto bg-black p-2 flex items-center justify-center">
              <img
                src="/src/assets/images/pharmacy_interior_hd_1794418147800.jpg"
                alt="Ultra-HD Medical Store Interior with Medicine Shelves"
                className="w-full h-auto max-h-[75vh] object-contain rounded-lg shadow-2xl"
              />
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-slate-800 bg-slate-950 flex items-center justify-between text-xs text-slate-300">
              <p>
                {language === 'ur'
                  ? 'روشن ایل ای ڈی شیلوفز، صاف ستھرا گلاس کاؤنٹر، اور منظم ادویات و سیرپس'
                  : 'Illuminated LED medicine shelves, glass counters, vitamins, and syrups'}
              </p>
              <button
                onClick={() => setIsPhotoViewerOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors"
              >
                {language === 'ur' ? 'بند کریں' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
