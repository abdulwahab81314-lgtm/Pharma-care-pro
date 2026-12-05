/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  ClockAlert,
  AlertTriangle,
  RotateCcw,
  ShieldAlert,
  FileSpreadsheet,
  CheckCircle2,
  Trash2,
  Truck
} from 'lucide-react';
import { exportToCsv } from '../../utils/formatters';

export const ExpiryTracker: React.FC = () => {
  const {
    t,
    language,
    medicines,
    adjustStock,
    suppliers,
    addAuditLog
  } = usePharmacy();

  const [activeFilter, setActiveFilter] = useState<'expired' | '30' | '60' | '90' | 'all'>('30');
  const [returnSuccessMsg, setReturnSuccessMsg] = useState<string | null>(null);

  const now = new Date();

  // Categorize medicines by days remaining
  const itemsWithDays = medicines.map(m => {
    if (!m.expiryDate) return { ...m, daysLeft: 9999, status: 'good' };
    const expDate = new Date(m.expiryDate);
    const diffDays = Math.ceil((expDate.getTime() - now.getTime()) / (1000 * 3600 * 24));

    let status = 'good';
    if (diffDays <= 0) status = 'expired';
    else if (diffDays <= 30) status = 'critical';
    else if (diffDays <= 60) status = 'warning';
    else if (diffDays <= 90) status = 'notice';

    return { ...m, daysLeft: diffDays, status };
  });

  const expiredList = itemsWithDays.filter(i => i.daysLeft <= 0);
  const expiring30 = itemsWithDays.filter(i => i.daysLeft > 0 && i.daysLeft <= 30);
  const expiring60 = itemsWithDays.filter(i => i.daysLeft > 30 && i.daysLeft <= 60);
  const expiring90 = itemsWithDays.filter(i => i.daysLeft > 60 && i.daysLeft <= 90);

  // Filtered view
  const currentList = itemsWithDays.filter(i => {
    if (activeFilter === 'expired') return i.daysLeft <= 0;
    if (activeFilter === '30') return i.daysLeft > 0 && i.daysLeft <= 30;
    if (activeFilter === '60') return i.daysLeft > 0 && i.daysLeft <= 60;
    if (activeFilter === '90') return i.daysLeft > 0 && i.daysLeft <= 90;
    return i.daysLeft <= 90;
  });

  // Action: Return to supplier
  const handleReturnToSupplier = (medicineId: string, medName: string, batchNo: string, qty: number) => {
    if (qty <= 0) return;
    adjustStock(medicineId, -qty, `سپلائر کو واپسی (ایکسپائری/نقص)`);
    addAuditLog(
      'سپلائر کو واپسی (Return to Supplier)',
      `${medName} (بیچ: ${batchNo}) کی ${qty} مقدار سپلائر کو واپسی کے لیے اسٹاک سے الگ کر دی گئی`
    );
    setReturnSuccessMsg(
      language === 'ur'
        ? `${medName} کے ${qty} یونٹس سپلائر کو واپسی کے لیے درج ہو گئے ہیں۔`
        : `${qty} units of ${medName} marked for return to supplier.`
    );
    setTimeout(() => setReturnSuccessMsg(null), 3500);
  };

  // Action: Quarantine / Discard
  const handleDiscardStock = (medicineId: string, medName: string, qty: number) => {
    if (qty <= 0) return;
    adjustStock(medicineId, -qty, `ضائع / تلف شدہ (Expired Write-off)`);
    addAuditLog(
      'اسٹاک تلف / قرنطینہ (Quarantine Write-off)',
      `${medName} کے ${qty} یونٹس ایکسپائر ہونے کی وجہ سے تلف کر دیے گئے`
    );
    setReturnSuccessMsg(
      language === 'ur'
        ? `${medName} کے ${qty} یونٹس اسٹاک سے تلف کر دیے گئے۔`
        : `${qty} units of ${medName} written off.`
    );
    setTimeout(() => setReturnSuccessMsg(null), 3500);
  };

  // Export Expiry Report
  const handleExportExpiry = () => {
    const headers = [
      'Medicine Name',
      'Batch #',
      'Company',
      'Category',
      'Stock Qty',
      'Unit',
      'Cost Value (PKR)',
      'Retail Value (PKR)',
      'Expiry Date',
      'Days Remaining',
      'Status'
    ];

    const rows = currentList.map(i => [
      i.name,
      i.batchNumber,
      i.company,
      i.category,
      i.stockQty,
      i.unit,
      i.purchasePrice * i.stockQty,
      i.salePrice * i.stockQty,
      i.expiryDate,
      i.daysLeft,
      i.daysLeft <= 0 ? 'Expired' : `${i.daysLeft} days left`
    ]);

    exportToCsv(`al_shifa_expiry_audit_${new Date().toISOString().split('T')[0]}`, headers, rows);
  };

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ClockAlert className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            <span>{t.expiryManagement}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'ur'
              ? '30، 60 اور 90 دن پہلے پیشگی وارننگ، ایکسپائر ادویات کی فوری واپسی اور سیلز بلاک سسٹم'
              : 'Proactive 30/60/90-day expiry warning, supplier returns workflow, and auto sales safeguard'}
          </p>
        </div>

        <button
          onClick={handleExportExpiry}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
          <span>{t.exportExcel}</span>
        </button>
      </div>

      {/* Safety Notice Banner */}
      <div className="p-3.5 rounded-xl border border-rose-300 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2.5">
        <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
        <div>
          <p className="font-bold">{t.expiredSalePrevented}</p>
          <p className="text-[11px] text-rose-700 dark:text-rose-300 opacity-90 mt-0.5">
            {language === 'ur'
              ? 'صارفین کی صحت کے تحفظ کے لیے ایکسپائر ہو چکی کوئی بھی دوا پی او ایس کاؤنٹر پر بل نہیں ہو سکتی۔'
              : 'To safeguard patient health, counter billing blocks all expired batches automatically.'}
          </p>
        </div>
      </div>

      {/* Success Notification */}
      {returnSuccessMsg && (
        <div className="p-3 rounded-lg bg-emerald-600 text-white text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{returnSuccessMsg}</span>
        </div>
      )}

      {/* 4 Category Filter Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          onClick={() => setActiveFilter('expired')}
          className={`p-3.5 rounded-xl border text-left rtl:text-right transition-all ${
            activeFilter === 'expired'
              ? 'bg-rose-600 text-white border-rose-700 shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-rose-300'
          }`}
        >
          <span className="text-xs font-medium block opacity-90">{t.expiredAlready}</span>
          <p className="text-xl font-bold font-mono mt-1 tabular-nums">{expiredList.length}</p>
          <p className="text-[10px] mt-0.5 opacity-80">{language === 'ur' ? 'فوری تلف یا واپس کریں' : 'Quarantine required'}</p>
        </button>

        <button
          onClick={() => setActiveFilter('30')}
          className={`p-3.5 rounded-xl border text-left rtl:text-right transition-all ${
            activeFilter === '30'
              ? 'bg-amber-600 text-white border-amber-700 shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-amber-300'
          }`}
        >
          <span className="text-xs font-medium block opacity-90">{t.expiringIn30}</span>
          <p className="text-xl font-bold font-mono mt-1 tabular-nums">{expiring30.length}</p>
          <p className="text-[10px] mt-0.5 opacity-80">{language === 'ur' ? 'سپلائر واپسی کیلئے تیار کریں' : 'Prepare for return'}</p>
        </button>

        <button
          onClick={() => setActiveFilter('60')}
          className={`p-3.5 rounded-xl border text-left rtl:text-right transition-all ${
            activeFilter === '60'
              ? 'bg-blue-600 text-white border-blue-700 shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-blue-300'
          }`}
        >
          <span className="text-xs font-medium block opacity-90">{t.expiringIn60}</span>
          <p className="text-xl font-bold font-mono mt-1 tabular-nums">{expiring60.length}</p>
          <p className="text-[10px] mt-0.5 opacity-80">{language === 'ur' ? 'نگرانی کی ضرورت' : 'Under monitoring'}</p>
        </button>

        <button
          onClick={() => setActiveFilter('90')}
          className={`p-3.5 rounded-xl border text-left rtl:text-right transition-all ${
            activeFilter === '90'
              ? 'bg-purple-600 text-white border-purple-700 shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-purple-300'
          }`}
        >
          <span className="text-xs font-medium block opacity-90">{t.expiringIn90}</span>
          <p className="text-xl font-bold font-mono mt-1 tabular-nums">{expiring90.length}</p>
          <p className="text-[10px] mt-0.5 opacity-80">{language === 'ur' ? 'تین ماہ میں انتباہ' : 'Early notice'}</p>
        </button>
      </div>

      {/* Expiry Details Table */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left rtl:text-right border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-semibold">
                <th className="py-3 px-3.5">{t.medicineName}</th>
                <th className="py-3 px-3">{t.batchNo}</th>
                <th className="py-3 px-3">{t.company}</th>
                <th className="py-3 px-3 text-center">{t.stockQty}</th>
                <th className="py-3 px-3">{t.expiryDate}</th>
                <th className="py-3 px-3 text-center">{t.daysRemaining}</th>
                <th className="py-3 px-3 text-right rtl:text-left">{language === 'ur' ? 'کل مالیت' : 'Stock Value'}</th>
                <th className="py-3 px-3.5 text-center">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {currentList.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    {language === 'ur' ? 'اس فلٹر کے مطابق کوئی دوا موجود نہیں ہے۔' : 'No medicines in this category.'}
                  </td>
                </tr>
              ) : (
                currentList.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-3.5 font-bold text-slate-900 dark:text-white">
                      {item.name}
                      <span className="block text-[10px] text-slate-400 font-normal">
                        {item.genericName}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono font-medium text-slate-700 dark:text-slate-300">
                      {item.batchNumber}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                      {item.company}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-center">
                      {item.stockQty} {item.unit}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-800 dark:text-slate-200">
                      {formatDate(item.expiryDate, language)}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span
                        className={`font-mono font-bold text-[11px] px-2 py-0.5 rounded-full ${
                          item.daysLeft <= 0
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200'
                            : item.daysLeft <= 30
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200'
                            : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200'
                        }`}
                      >
                        {item.daysLeft <= 0 ? t.expired : `${item.daysLeft} ${language === 'ur' ? 'دن باقی' : 'days'}`}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900 dark:text-white text-right rtl:text-left tabular-nums">
                      {formatCurrency(item.purchasePrice * item.stockQty, language)}
                    </td>
                    <td className="py-2.5 px-3.5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        {/* Return to Supplier */}
                        <button
                          disabled={item.stockQty <= 0}
                          onClick={() => handleReturnToSupplier(item.id, item.name, item.batchNumber, item.stockQty)}
                          title={t.returnToSupplier}
                          className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 dark:bg-emerald-950 dark:text-emerald-300 rounded hover:bg-emerald-100 transition-colors disabled:opacity-40"
                        >
                          <Truck className="w-3 h-3" />
                          <span>{t.returnToSupplier}</span>
                        </button>

                        {/* Discard */}
                        <button
                          disabled={item.stockQty <= 0}
                          onClick={() => handleDiscardStock(item.id, item.name, item.stockQty)}
                          title={t.quarantineStock}
                          className="flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-rose-700 bg-rose-50 dark:bg-rose-950 dark:text-rose-300 rounded hover:bg-rose-100 transition-colors disabled:opacity-40"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>{language === 'ur' ? 'تلف کریں' : 'Discard'}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
