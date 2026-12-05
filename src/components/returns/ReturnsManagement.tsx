/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  RotateCcw,
  Plus,
  Search,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  X,
  Package
} from 'lucide-react';
import { exportToCsv } from '../../utils/formatters';

export const ReturnsManagement: React.FC = () => {
  const {
    t,
    language,
    returns,
    medicines,
    processReturn,
    sales
  } = usePharmacy();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMedId, setSelectedMedId] = useState<string>(medicines[0]?.id || '');
  const [customerName, setCustomerName] = useState('');
  const [invoiceNo, setInvoiceNo] = useState('');
  const [returnQty, setReturnQty] = useState<number>(1);
  const [refundAmount, setRefundAmount] = useState<number>(50);
  const [condition, setCondition] = useState<'resellable' | 'damaged_expired'>('resellable');
  const [reason, setReason] = useState('ڈاکٹر نے نسخہ تبدیل کر دیا (Doctor changed prescription)');
  const [restockToInventory, setRestockToInventory] = useState(true);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleMedChange = (medId: string) => {
    setSelectedMedId(medId);
    const m = medicines.find(item => item.id === medId);
    if (m) {
      setRefundAmount(m.salePrice * returnQty);
    }
  };

  const handleQtyChange = (qty: number) => {
    setReturnQty(qty);
    const m = medicines.find(item => item.id === selectedMedId);
    if (m) {
      setRefundAmount(m.salePrice * qty);
    }
  };

  const handleSaveReturn = (e: React.FormEvent) => {
    e.preventDefault();
    const med = medicines.find(m => m.id === selectedMedId);
    if (!med || returnQty <= 0) return;

    processReturn({
      customerName: customerName.trim() || (language === 'ur' ? 'عام گاہک (Walk-in)' : 'Walk-in Customer'),
      invoiceNo: invoiceNo.trim() || undefined,
      medicineId: med.id,
      medicineName: med.name,
      batchNumber: med.batchNumber,
      qty: returnQty,
      refundAmount,
      condition,
      reason,
      restocked: condition === 'resellable' && restockToInventory
    });

    setIsModalOpen(false);
    setToastMsg(
      language === 'ur'
        ? `${med.name} کی واپسی درج ہو گئی اور ${formatCurrency(refundAmount, language)} ریفنڈ ہوئے۔`
        : `Return processed. Refund: ${formatCurrency(refundAmount, language)}`
    );
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleExportReturns = () => {
    const headers = [
      'Return #',
      'Date',
      'Customer',
      'Medicine',
      'Batch #',
      'Qty',
      'Refund (PKR)',
      'Condition',
      'Reason',
      'Restocked'
    ];

    const rows = returns.map(r => [
      r.returnNo,
      r.date,
      r.customerName,
      r.medicineName,
      r.batchNumber,
      r.qty,
      r.refundAmount,
      r.condition,
      r.reason,
      r.restocked ? 'Yes' : 'No'
    ]);

    exportToCsv(`al_shifa_returns_${new Date().toISOString().split('T')[0]}`, headers, rows);
  };

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>{t.returnsManagement}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'ur'
              ? 'کسٹمر کی خریدی گئی دوا کی واپسی، حالت کی جانچ، خودکار ری اسٹاک اور ریفنڈ رقم کا اندراج'
              : 'Customer returns inspection, quarantine vs restock policy, and ledger refund adjustment'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportReturns}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>{t.exportExcel}</span>
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{t.newReturn}</span>
          </button>
        </div>
      </div>

      {toastMsg && (
        <div className="p-3 rounded-lg bg-emerald-600 text-white text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Returns Table */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left rtl:text-right border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-semibold">
                <th className="py-3 px-3.5">واپسی #</th>
                <th className="py-3 px-3">{t.date}</th>
                <th className="py-3 px-3">{t.customerName}</th>
                <th className="py-3 px-3">{t.medicineName}</th>
                <th className="py-3 px-3 text-center">{t.quantity}</th>
                <th className="py-3 px-3 text-right rtl:text-left">{language === 'ur' ? 'ریفنڈ رقم' : 'Refund'}</th>
                <th className="py-3 px-3">{language === 'ur' ? 'حالت' : 'Condition'}</th>
                <th className="py-3 px-3">{t.returnReason}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {returns.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    {language === 'ur' ? 'کوئی ریٹرن ریکارڈ موجود نہیں ہے۔' : 'No return records yet.'}
                  </td>
                </tr>
              ) : (
                returns.map(r => (
                  <tr key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-3.5 font-mono font-bold text-emerald-600">
                      {r.returnNo}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                      {formatDate(r.date, language)}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">
                      {r.customerName}
                    </td>
                    <td className="py-2.5 px-3 text-slate-900 dark:text-white">
                      {r.medicineName}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-center">
                      {r.qty}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-rose-600 dark:text-rose-400 text-right rtl:text-left tabular-nums">
                      {formatCurrency(r.refundAmount, language)}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          r.condition === 'resellable'
                            ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                            : 'bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-200'
                        }`}
                      >
                        {r.condition === 'resellable' ? 'صحیح (دوبارہ اسٹاک)' : 'خراب (قرنطینہ)'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-500">
                      {r.reason}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Process Return Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {t.newReturn}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveReturn} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">{t.customerName}</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. عام گاہک یا نام"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">{t.medicineName} *</label>
                <select
                  value={selectedMedId}
                  onChange={(e) => handleMedChange(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {medicines.map(m => (
                    <option key={m.id} value={m.id}>{m.name} (بیچ: {m.batchNumber})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold block mb-1">{t.quantity} *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={returnQty}
                    onChange={(e) => handleQtyChange(parseInt(e.target.value) || 1)}
                    className="w-full font-mono font-bold px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">{language === 'ur' ? 'ریفنڈ رقم (روپے)' : 'Refund Amount'}</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={refundAmount}
                    onChange={(e) => setRefundAmount(parseFloat(e.target.value) || 0)}
                    className="w-full font-mono font-bold px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-rose-600"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1">{language === 'ur' ? 'دوا کی طبعی حالت' : 'Medicine Condition'}</label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option value="resellable">{t.conditionResellable}</option>
                  <option value="damaged_expired">{t.conditionDamaged}</option>
                </select>
              </div>

              <div>
                <label className="font-semibold block mb-1">{t.returnReason}</label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option value="ڈاکٹر نے نسخہ تبدیل کر دیا">ڈاکٹر نے نسخہ تبدیل کر دیا</option>
                  <option value="غلط دوا خریدی گئی">غلط دوا خریدی گئی</option>
                  <option value="پیکنگ کھلی یا خراب نکلی">پیکنگ کھلی یا خراب نکلی</option>
                  <option value="ایکسپائری کے قریب تھی">ایکسپائری کے قریب تھی</option>
                </select>
              </div>

              {condition === 'resellable' && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="restockCheck"
                    checked={restockToInventory}
                    onChange={(e) => setRestockToInventory(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded"
                  />
                  <label htmlFor="restockCheck" className="text-slate-700 dark:text-slate-300 font-medium">
                    {language === 'ur' ? 'اس دوا کو واپس اسٹاک کی مقدار میں جمع کریں' : 'Automatically restock into inventory'}
                  </label>
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs"
                >
                  {language === 'ur' ? 'واپسی مکمل کریں' : 'Confirm Return'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
