/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  BarChart3,
  FileSpreadsheet,
  Printer,
  Calendar,
  Download,
  Filter,
  TrendingUp,
  DollarSign
} from 'lucide-react';
import { exportToCsv } from '../../utils/formatters';

type ReportTab =
  | 'daily_sales'
  | 'monthly_sales'
  | 'profit_loss'
  | 'inventory'
  | 'expiry'
  | 'customer_khata'
  | 'supplier_payable'
  | 'expenses'
  | 'staff_perf';

export const ReportsView: React.FC = () => {
  const {
    t,
    language,
    sales,
    purchases,
    expenses,
    medicines,
    customers,
    suppliers,
    users
  } = usePharmacy();

  const [activeReport, setActiveReport] = useState<ReportTab>('daily_sales');

  const todayStr = new Date().toISOString().split('T')[0];
  const currentMonthStr = todayStr.substring(0, 7);

  // Daily Sales calculation
  const completedSales = sales.filter(s => s.status !== 'refunded');

  // Export current active report to Excel
  const handleExportCurrentReport = () => {
    if (activeReport === 'daily_sales' || activeReport === 'monthly_sales') {
      const headers = ['Invoice #', 'Date', 'Customer', 'Cashier', 'Payment Method', 'Items Count', 'Grand Total (PKR)', 'Paid', 'Balance Due'];
      const rows = completedSales.map(s => [
        s.invoiceNo,
        s.date,
        s.customerName,
        s.cashierName,
        s.paymentMethod,
        s.items.length,
        s.grandTotal,
        s.paidAmount,
        s.balanceDue
      ]);
      exportToCsv(`al_shifa_sales_report_${todayStr}`, headers, rows);
    } else if (activeReport === 'customer_khata') {
      const headers = ['Customer Name', 'Phone', 'Address', 'Total Purchases (PKR)', 'Outstanding Balance (PKR)'];
      const rows = customers.map(c => [c.name, c.phone, c.address || '', c.totalPurchases, c.outstandingBalance]);
      exportToCsv(`al_shifa_customer_khata_${todayStr}`, headers, rows);
    } else if (activeReport === 'supplier_payable') {
      const headers = ['Supplier Company', 'Contact Person', 'Phone', 'Total Supplies', 'Payable Balance (PKR)'];
      const rows = suppliers.map(s => [s.company, s.name, s.phone, s.totalPurchases, s.outstandingBalance]);
      exportToCsv(`al_shifa_suppliers_payable_${todayStr}`, headers, rows);
    } else if (activeReport === 'expenses') {
      const headers = ['Expense Title', 'Category', 'Date', 'Amount (PKR)', 'Paid By'];
      const rows = expenses.map(e => [e.title, e.category, e.date, e.amount, e.paidBy]);
      exportToCsv(`al_shifa_expenses_report_${todayStr}`, headers, rows);
    } else {
      const headers = ['Medicine', 'Batch', 'Company', 'Stock', 'Unit', 'Cost Price', 'Sale Price', 'Cost Valuation'];
      const rows = medicines.map(m => [m.name, m.batchNumber, m.company, m.stockQty, m.unit, m.purchasePrice, m.salePrice, m.purchasePrice * m.stockQty]);
      exportToCsv(`al_shifa_inventory_report_${todayStr}`, headers, rows);
    }
  };

  const handlePrintReport = () => {
    window.print();
  };

  // Staff Performance Metrics
  const staffMetrics = users.map(u => {
    const userSales = sales.filter(s => s.cashierName.includes(u.name.split(' ')[0]) || s.cashierName === u.name);
    const totalVolume = userSales.reduce((a, b) => a + b.grandTotal, 0);
    return {
      user: u,
      invoicesCount: userSales.length,
      totalVolume
    };
  });

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>{t.reportsAnalytics}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'ur'
              ? 'سیلز، اخراجات، نفع و نقصان، ادھار کھاتہ اور ملازمین کی کارکردگی کا تفصیلی تجزیہ'
              : 'Audit-ready business intelligence, revenue statements, credit ledger, and employee metrics'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrintReport}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>{t.print}</span>
          </button>
          <button
            onClick={handleExportCurrentReport}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>{t.exportExcel}</span>
          </button>
        </div>
      </div>

      {/* Report Selection Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto p-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
        {[
          { id: 'daily_sales', label: t.reportDailySales },
          { id: 'monthly_sales', label: t.reportMonthlySales },
          { id: 'inventory', label: t.reportInventory },
          { id: 'customer_khata', label: t.reportCustomerBalances },
          { id: 'supplier_payable', label: t.reportSupplierBalances },
          { id: 'expenses', label: t.reportExpenses },
          { id: 'staff_perf', label: language === 'ur' ? 'ملازمین کی کارکردگی' : 'Staff Performance' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveReport(tab.id as ReportTab)}
            className={`px-3 py-2 rounded-lg font-semibold whitespace-nowrap transition-colors ${
              activeReport === tab.id
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Report Content View */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden p-4">
        {/* Daily or Monthly Sales Report */}
        {(activeReport === 'daily_sales' || activeReport === 'monthly_sales') && (
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800 text-xs">
              <span className="font-bold text-slate-900 dark:text-white">
                {activeReport === 'daily_sales' ? 'آج کی مکمل سیلز انوائسز' : 'ماہانہ سیلز کا ریکارڈ'} ({completedSales.length})
              </span>
              <span className="font-mono font-bold text-emerald-600 text-sm">
                {language === 'ur' ? 'کل سیلز مالیت:' : 'Total Volume:'}{' '}
                {formatCurrency(completedSales.reduce((a, b) => a + b.grandTotal, 0), language)}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left rtl:text-right border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold">
                    <th className="py-2 px-3">انوائس #</th>
                    <th className="py-2 px-3">تاریخ و وقت</th>
                    <th className="py-2 px-3">گاہک کا نام</th>
                    <th className="py-2 px-3">کاؤنٹر کیشیئر</th>
                    <th className="py-2 px-3 text-right rtl:text-left">کل بل</th>
                    <th className="py-2 px-3 text-right rtl:text-left">ادا شدہ</th>
                    <th className="py-2 px-3 text-right rtl:text-left">بقایا ادھار</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {completedSales.map(s => (
                    <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2 px-3 font-mono font-bold text-emerald-600">{s.invoiceNo}</td>
                      <td className="py-2 px-3 text-slate-600 dark:text-slate-300">{formatDate(s.date, language)}</td>
                      <td className="py-2 px-3 font-medium">{s.customerName}</td>
                      <td className="py-2 px-3 text-slate-500">{s.cashierName}</td>
                      <td className="py-2 px-3 font-mono font-bold text-slate-900 dark:text-white text-right rtl:text-left tabular-nums">{formatCurrency(s.grandTotal, language)}</td>
                      <td className="py-2 px-3 font-mono text-emerald-600 text-right rtl:text-left tabular-nums">{formatCurrency(s.paidAmount, language)}</td>
                      <td className="py-2 px-3 font-mono font-bold text-rose-600 text-right rtl:text-left tabular-nums">{s.balanceDue > 0 ? formatCurrency(s.balanceDue, language) : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Staff Performance Report */}
        {activeReport === 'staff_perf' && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800">
              {language === 'ur' ? 'کاؤنٹر ملازمین کی سیلز اور بلنگ کارکردگی' : 'Counter Cashier Performance'}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {staffMetrics.map((sm) => (
                <div key={sm.user.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-slate-900 dark:text-white">{sm.user.name}</p>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                      {sm.user.role}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-500">{language === 'ur' ? 'جاری کردہ بلز:' : 'Bills Issued:'}</span>
                      <span className="font-mono font-bold">{sm.invoicesCount}</span>
                    </div>
                    <div className="flex justify-between font-bold">
                      <span className="text-slate-700 dark:text-slate-200">{language === 'ur' ? 'سیلز کا مجموعی حجم:' : 'Sales Volume:'}</span>
                      <span className="font-mono text-emerald-600">{formatCurrency(sm.totalVolume, language)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Customer Khata Report */}
        {activeReport === 'customer_khata' && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="font-bold text-slate-900 dark:text-white">
                {language === 'ur' ? 'تمام گاہکوں کے ادھار کھاتے کی تفصیل' : 'Customer Credit Ledger'}
              </span>
              <span className="font-mono font-bold text-rose-600 text-sm">
                {language === 'ur' ? 'کل قابل وصولی ادھار:' : 'Total Receivables:'}{' '}
                {formatCurrency(customers.reduce((a, b) => a + b.outstandingBalance, 0), language)}
              </span>
            </div>

            <table className="w-full text-left rtl:text-right border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold">
                  <th className="py-2 px-3">کسٹمر</th>
                  <th className="py-2 px-3">فون نمبر</th>
                  <th className="py-2 px-3 text-right rtl:text-left">کل خریداری</th>
                  <th className="py-2 px-3 text-right rtl:text-left">بقایا ادھار</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {customers.map(c => (
                  <tr key={c.id}>
                    <td className="py-2 px-3 font-semibold">{c.name}</td>
                    <td className="py-2 px-3 font-mono">{c.phone}</td>
                    <td className="py-2 px-3 font-mono text-right rtl:text-left">{formatCurrency(c.totalPurchases, language)}</td>
                    <td className="py-2 px-3 font-mono font-bold text-rose-600 text-right rtl:text-left">{formatCurrency(c.outstandingBalance, language)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Supplier Payable Report */}
        {activeReport === 'supplier_payable' && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="font-bold text-slate-900 dark:text-white">
                {language === 'ur' ? 'سپلائرز کے واجب الادا بقایا جات کی رپورٹ' : 'Supplier Liabilities Report'}
              </span>
              <span className="font-mono font-bold text-rose-600 text-sm">
                {language === 'ur' ? 'کل واجب الادا رقم:' : 'Total Payables:'}{' '}
                {formatCurrency(suppliers.reduce((a, b) => a + b.outstandingBalance, 0), language)}
              </span>
            </div>

            <table className="w-full text-left rtl:text-right border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold">
                  <th className="py-2 px-3">کمپنی</th>
                  <th className="py-2 px-3">رابطہ کار</th>
                  <th className="py-2 px-3">فون</th>
                  <th className="py-2 px-3 text-right rtl:text-left">کل سپلائی</th>
                  <th className="py-2 px-3 text-right rtl:text-left">واجب الادا بقایا</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {suppliers.map(s => (
                  <tr key={s.id}>
                    <td className="py-2 px-3 font-semibold">{s.company}</td>
                    <td className="py-2 px-3">{s.name}</td>
                    <td className="py-2 px-3 font-mono">{s.phone}</td>
                    <td className="py-2 px-3 font-mono text-right rtl:text-left">{formatCurrency(s.totalPurchases, language)}</td>
                    <td className="py-2 px-3 font-mono font-bold text-rose-600 text-right rtl:text-left">{formatCurrency(s.outstandingBalance, language)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Inventory Report */}
        {activeReport === 'inventory' && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="font-bold text-slate-900 dark:text-white">
                {t.reportInventory} ({medicines.length} {language === 'ur' ? 'ادویات' : 'items'})
              </span>
              <span className="font-mono font-bold text-emerald-600 text-sm">
                {language === 'ur' ? 'اسٹاک کی کل خریداری قیمت:' : 'Total Stock Cost:'}{' '}
                {formatCurrency(medicines.reduce((a, b) => a + (b.purchasePrice * b.stockQty), 0), language)}
              </span>
            </div>

            <table className="w-full text-left rtl:text-right border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold">
                  <th className="py-2 px-3">دوا</th>
                  <th className="py-2 px-3">بیچ #</th>
                  <th className="py-2 px-3 text-center">موجودہ اسٹاک</th>
                  <th className="py-2 px-3 text-right rtl:text-left">خریداری قیمت</th>
                  <th className="py-2 px-3 text-right rtl:text-left">فروخت قیمت</th>
                  <th className="py-2 px-3 text-right rtl:text-left">کل مالیت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {medicines.map(m => (
                  <tr key={m.id}>
                    <td className="py-2 px-3 font-semibold">{m.name}</td>
                    <td className="py-2 px-3 font-mono">{m.batchNumber}</td>
                    <td className="py-2 px-3 font-mono font-bold text-center">{m.stockQty} {m.unit}</td>
                    <td className="py-2 px-3 font-mono text-right rtl:text-left">{formatCurrency(m.purchasePrice, language)}</td>
                    <td className="py-2 px-3 font-mono text-right rtl:text-left">{formatCurrency(m.salePrice, language)}</td>
                    <td className="py-2 px-3 font-mono font-bold text-emerald-600 text-right rtl:text-left">{formatCurrency(m.purchasePrice * m.stockQty, language)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Expenses Report */}
        {activeReport === 'expenses' && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="font-bold text-slate-900 dark:text-white">
                {t.reportExpenses} ({expenses.length})
              </span>
              <span className="font-mono font-bold text-rose-600 text-sm">
                {language === 'ur' ? 'کل اخراجات:' : 'Total Expenses:'}{' '}
                {formatCurrency(expenses.reduce((a, b) => a + b.amount, 0), language)}
              </span>
            </div>

            <table className="w-full text-left rtl:text-right border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold">
                  <th className="py-2 px-3">خرچہ کی تفصیل</th>
                  <th className="py-2 px-3">قسم</th>
                  <th className="py-2 px-3">تاریخ</th>
                  <th className="py-2 px-3">ادا کنندہ</th>
                  <th className="py-2 px-3 text-right rtl:text-left">رقم</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {expenses.map(e => (
                  <tr key={e.id}>
                    <td className="py-2 px-3 font-semibold">{e.title}</td>
                    <td className="py-2 px-3 capitalize">{e.category}</td>
                    <td className="py-2 px-3">{formatDate(e.date, language)}</td>
                    <td className="py-2 px-3">{e.paidBy}</td>
                    <td className="py-2 px-3 font-mono font-bold text-rose-600 text-right rtl:text-left">{formatCurrency(e.amount, language)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
