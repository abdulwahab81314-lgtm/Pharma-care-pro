/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  Landmark,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  FileSpreadsheet,
  Calendar
} from 'lucide-react';
import { exportToCsv } from '../../utils/formatters';

export const AccountingView: React.FC = () => {
  const {
    t,
    language,
    sales,
    purchases,
    expenses,
    customers,
    suppliers
  } = usePharmacy();

  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'month' | 'year'>('month');

  const todayStr = new Date().toISOString().split('T')[0];
  const currentMonthStr = todayStr.substring(0, 7);
  const currentYearStr = todayStr.substring(0, 4);

  // Filtered dataset
  const filteredSales = sales.filter(s => {
    if (s.status === 'refunded') return false;
    if (dateFilter === 'today') return s.date.startsWith(todayStr);
    if (dateFilter === 'month') return s.date.startsWith(currentMonthStr);
    if (dateFilter === 'year') return s.date.startsWith(currentYearStr);
    return true;
  });

  const filteredPurchases = purchases.filter(p => {
    if (dateFilter === 'today') return p.purchaseDate === todayStr;
    if (dateFilter === 'month') return p.purchaseDate.startsWith(currentMonthStr);
    if (dateFilter === 'year') return p.purchaseDate.startsWith(currentYearStr);
    return true;
  });

  const filteredExpenses = expenses.filter(e => {
    if (dateFilter === 'today') return e.date === todayStr;
    if (dateFilter === 'month') return e.date.startsWith(currentMonthStr);
    if (dateFilter === 'year') return e.date.startsWith(currentYearStr);
    return true;
  });

  // Calculate P&L metrics
  const grossSales = filteredSales.reduce((sum, s) => sum + s.grandTotal, 0);

  let costOfGoodsSold = 0;
  filteredSales.forEach(s => {
    s.items.forEach(it => {
      costOfGoodsSold += (it.costPrice || 0) * it.qty;
    });
  });

  const grossProfit = grossSales - costOfGoodsSold;
  const totalOperatingExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  const netProfit = grossProfit - totalOperatingExpenses;

  // Receivables & Payables
  const totalReceivables = customers.reduce((sum, c) => sum + c.outstandingBalance, 0);
  const totalPayables = suppliers.reduce((sum, s) => sum + s.outstandingBalance, 0);

  // Cash In vs Cash Out
  const cashSalesPaid = filteredSales.reduce((sum, s) => sum + s.paidAmount, 0);
  const totalCashPurchasesPaid = filteredPurchases.reduce((sum, p) => sum + p.paidAmount, 0);
  const netCashFlow = cashSalesPaid - (totalCashPurchasesPaid + totalOperatingExpenses);

  const handleExportPnL = () => {
    const headers = ['Financial Metric', 'Value (PKR)'];
    const rows = [
      ['Gross Sales Revenue', grossSales],
      ['Cost of Goods Sold (COGS)', costOfGoodsSold],
      ['Gross Profit', grossProfit],
      ['Total Operating Expenses', totalOperatingExpenses],
      ['Net Operating Profit', netProfit],
      ['Total Customer Receivables (Udhaar)', totalReceivables],
      ['Total Supplier Payables', totalPayables],
      ['Net Cash Flow Period', netCashFlow]
    ];
    exportToCsv(`al_shifa_accounting_pnl_${new Date().toISOString().split('T')[0]}`, headers, rows);
  };

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Landmark className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>{t.accountingTitle}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'ur'
              ? 'نفع و نقصان کا باقاعدہ گوشوارہ (P&L)، کیش فلو، کسٹمر وصولیاں اور سپلائر واجبات'
              : 'Profit & Loss (P&L) statement, operating cashflow, receivables and payables ledger'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Period selector */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
            {(['today', 'month', 'year', 'all'] as const).map(p => (
              <button
                key={p}
                onClick={() => setDateFilter(p)}
                className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                  dateFilter === p
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {p === 'today' ? 'آج' : p === 'month' ? 'موجودہ ماہ' : p === 'year' ? 'موجودہ سال' : 'تمام وقت'}
              </button>
            ))}
          </div>

          <button
            onClick={handleExportPnL}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>{t.exportExcel}</span>
          </button>
        </div>
      </div>

      {/* 4 Primary Cashflow Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* Gross Sales */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-medium text-slate-500">{t.grossSales}</span>
          <p className="mt-1 text-lg font-bold font-mono tracking-tight text-slate-900 dark:text-white tabular-nums">
            {formatCurrency(grossSales, language)}
          </p>
          <div className="mt-1 flex items-center gap-1 text-[11px] text-emerald-600">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>{filteredSales.length} {language === 'ur' ? 'بلز' : 'sales'}</span>
          </div>
        </div>

        {/* Gross Profit */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-medium text-slate-500">{t.grossProfit}</span>
          <p className="mt-1 text-lg font-bold font-mono tracking-tight text-teal-600 dark:text-teal-400 tabular-nums">
            {formatCurrency(grossProfit, language)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {grossSales > 0 ? `${Math.round((grossProfit / grossSales) * 100)}% مارجن` : '0%'}
          </p>
        </div>

        {/* Operating Expenses */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-medium text-slate-500">{t.operatingExpenses}</span>
          <p className="mt-1 text-lg font-bold font-mono tracking-tight text-amber-600 dark:text-amber-400 tabular-nums">
            {formatCurrency(totalOperatingExpenses, language)}
          </p>
          <div className="mt-1 flex items-center gap-1 text-[11px] text-amber-600">
            <ArrowDownLeft className="w-3.5 h-3.5" />
            <span>{filteredExpenses.length} {language === 'ur' ? 'اخراجات کی مدات' : 'items'}</span>
          </div>
        </div>

        {/* Net Operating Profit */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-medium text-slate-500">{t.netProfit}</span>
          <p className={`mt-1 text-lg font-bold font-mono tracking-tight tabular-nums ${netProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'}`}>
            {formatCurrency(netProfit, language)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {language === 'ur' ? 'تمام اخراجات منہا کرنے کے بعد' : 'Bottom line net'}
          </p>
        </div>
      </div>

      {/* Formal Profit and Loss Statement Card */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800">
          {language === 'ur' ? 'باقاعدہ نفع و نقصان کا گوشوارہ (Profit & Loss Statement)' : 'Income Statement (P&L)'}
        </h3>

        <div className="mt-4 space-y-3 text-xs divide-y divide-slate-100 dark:divide-slate-800">
          {/* Revenue */}
          <div className="flex justify-between items-center pt-2">
            <div>
              <p className="font-semibold text-slate-800 dark:text-slate-200">{language === 'ur' ? '1۔ کل کاروباری آمدن (Gross Revenue from Medicine Sales)' : '1. Gross Revenue'}</p>
              <p className="text-[11px] text-slate-400">{filteredSales.length} {language === 'ur' ? 'انوائسز کی کل مالیت' : 'completed invoices'}</p>
            </div>
            <span className="font-mono font-bold text-sm text-slate-900 dark:text-white tabular-nums">
              +{formatCurrency(grossSales, language)}
            </span>
          </div>

          {/* COGS */}
          <div className="flex justify-between items-center pt-2">
            <div>
              <p className="font-semibold text-slate-800 dark:text-slate-200">{language === 'ur' ? '2۔ منہا: بیچی گئی ادویات کی اصل لاگت (Cost of Goods Sold)' : '2. Less: Cost of Goods Sold (COGS)'}</p>
              <p className="text-[11px] text-slate-400">{language === 'ur' ? 'سپلائرز سے ادویات کی خریداری قیمت' : 'Wholesale purchase cost'}</p>
            </div>
            <span className="font-mono font-bold text-sm text-rose-600 tabular-nums">
              -{formatCurrency(costOfGoodsSold, language)}
            </span>
          </div>

          {/* Gross Margin */}
          <div className="flex justify-between items-center pt-2 bg-slate-50/80 dark:bg-slate-800/40 p-2 rounded-lg">
            <p className="font-bold text-slate-900 dark:text-white">{language === 'ur' ? 'مجموعی تجارتی منافع (Gross Profit)' : 'Gross Profit'}</p>
            <span className="font-mono font-bold text-sm text-teal-600 dark:text-teal-400 tabular-nums">
              {formatCurrency(grossProfit, language)}
            </span>
          </div>

          {/* Operating Expenses */}
          <div className="flex justify-between items-center pt-2">
            <div>
              <p className="font-semibold text-slate-800 dark:text-slate-200">{language === 'ur' ? '3۔ منہا: روزمرہ دکان کے اخراجات (Operating Expenses)' : '3. Less: Operating Expenses'}</p>
              <p className="text-[11px] text-slate-400">{language === 'ur' ? 'دکان کرایہ، بجلی بل، ملازمین تنخواہیں، متفرق' : 'Rent, electricity, salaries, misc'}</p>
            </div>
            <span className="font-mono font-bold text-sm text-rose-600 tabular-nums">
              -{formatCurrency(totalOperatingExpenses, language)}
            </span>
          </div>

          {/* Net Profit Final */}
          <div className="flex justify-between items-center pt-3 pb-1">
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{language === 'ur' ? 'خالص کاروباری منافع (Net Operating Profit)' : 'Net Operating Profit'}</p>
              <p className="text-[11px] text-slate-500">{language === 'ur' ? 'فارمیسی کی اصل حتمی بچت' : 'Final bottom line profit'}</p>
            </div>
            <span className={`font-mono font-bold text-lg tabular-nums ${netProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'}`}>
              {formatCurrency(netProfit, language)}
            </span>
          </div>
        </div>
      </div>

      {/* Balance Sheet Highlights: Receivables vs Payables */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Receivables */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white">
              {t.receivables} (گاہکوں کے بقایا جات)
            </h4>
            <span className="font-mono font-bold text-xs text-rose-600">
              {formatCurrency(totalReceivables, language)}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            {language === 'ur'
              ? 'یہ وہ رقم ہے جو مختلف رجسٹرڈ گاہکوں نے ادھار لی ہوئی ہے اور دکان نے وصول کرنی ہے۔'
              : 'Outstanding customer khata ledger dues waiting to be collected.'}
          </p>
        </div>

        {/* Payables */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white">
              {t.payables} (سپلائرز کے بقایا جات)
            </h4>
            <span className="font-mono font-bold text-xs text-rose-600">
              {formatCurrency(totalPayables, language)}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            {language === 'ur'
              ? 'یہ وہ رقم ہے جو میڈیسن ڈسٹری بیوٹرز اور کمپنیوں کو خریدی گئی ادویات کے عوض ادا کرنی ہے۔'
              : 'Outstanding liabilities owed to pharmaceutical distributors for medicine supplies.'}
          </p>
        </div>
      </div>
    </div>
  );
};
