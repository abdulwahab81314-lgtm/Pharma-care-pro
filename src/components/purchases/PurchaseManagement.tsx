/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { PurchaseItem, PurchaseRecord, PaymentMethod } from '../../types/pharmacy';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  PackagePlus,
  Plus,
  Trash2,
  Calendar,
  Truck,
  CheckCircle2,
  Search,
  FileSpreadsheet,
  X,
  FileText
} from 'lucide-react';
import { exportToCsv } from '../../utils/formatters';

export const PurchaseManagement: React.FC = () => {
  const {
    t,
    language,
    purchases,
    suppliers,
    medicines,
    addPurchase
  } = usePharmacy();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>(suppliers[0]?.id || '');
  const [supplierInvoiceNo, setSupplierInvoiceNo] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bank');
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [notes, setNotes] = useState('');

  // Purchase items in modal
  const [items, setItems] = useState<PurchaseItem[]>([]);
  const [selectedMedId, setSelectedMedId] = useState<string>(medicines[0]?.id || '');
  const [inputQty, setInputQty] = useState<number>(10);
  const [inputCost, setInputCost] = useState<number>(50);
  const [inputRetail, setInputRetail] = useState<number>(65);
  const [inputBatch, setInputBatch] = useState<string>('BAT-2026');
  const [inputExpiry, setInputExpiry] = useState<string>(
    new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().split('T')[0]
  );

  // View purchase detail modal
  const [viewingPurchase, setViewingPurchase] = useState<PurchaseRecord | null>(null);

  // When medicine dropdown changes in purchase modal, prefill cost/retail/batch
  const handleMedSelect = (medId: string) => {
    setSelectedMedId(medId);
    const med = medicines.find(m => m.id === medId);
    if (med) {
      setInputCost(med.purchasePrice);
      setInputRetail(med.salePrice);
      setInputBatch(`BAT-${Math.floor(100 + Math.random() * 900)}`);
      setInputExpiry(med.expiryDate || new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().split('T')[0]);
    }
  };

  // Add item row to purchase draft
  const handleAddItem = () => {
    const med = medicines.find(m => m.id === selectedMedId);
    if (!med || inputQty <= 0) return;

    const newItem: PurchaseItem = {
      medicineId: med.id,
      medicineName: med.name,
      batchNumber: inputBatch.trim() || med.batchNumber,
      expiryDate: inputExpiry || med.expiryDate,
      purchasePrice: inputCost,
      salePrice: inputRetail,
      qty: inputQty,
      total: inputCost * inputQty
    };

    setItems(prev => [...prev, newItem]);
    setInputQty(10);
  };

  const handleRemoveItem = (index: number) => {
    setItems(prev => prev.filter((_, i) => i !== index));
  };

  const totalPurchaseAmount = items.reduce((sum, item) => sum + item.total, 0);
  const balanceDue = Math.max(0, totalPurchaseAmount - paidAmount);

  const [formError, setFormError] = useState('');

  // Submit Purchase
  const handleSubmitPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      setFormError(language === 'ur' ? 'کم از کم ایک دوا شامل کریں' : 'Please add at least one item');
      return;
    }
    setFormError('');

    const supplier = suppliers.find(s => s.id === selectedSupplierId);
    if (!supplier) return;

    addPurchase({
      supplierId: supplier.id,
      supplierName: supplier.name,
      supplierInvoiceNo: supplierInvoiceNo.trim() || `SUPP-${Date.now().toString().slice(-5)}`,
      purchaseDate,
      items,
      totalAmount: totalPurchaseAmount,
      paidAmount: Math.min(paidAmount, totalPurchaseAmount),
      balanceDue,
      paymentMethod,
      notes
    });

    // Reset and close
    setIsModalOpen(false);
    setItems([]);
    setSupplierInvoiceNo('');
    setPaidAmount(0);
    setNotes('');
  };

  // Export Purchases to Excel
  const handleExportPurchases = () => {
    const headers = [
      'Purchase #',
      'Supplier Invoice #',
      'Date',
      'Supplier Name',
      'Total Amount (PKR)',
      'Paid Amount (PKR)',
      'Balance Due (PKR)',
      'Payment Method',
      'Items Count'
    ];

    const rows = purchases.map(p => [
      p.purchaseNo,
      p.supplierInvoiceNo,
      p.purchaseDate,
      p.supplierName,
      p.totalAmount,
      p.paidAmount,
      p.balanceDue,
      p.paymentMethod,
      p.items.length
    ]);

    exportToCsv(`al_shifa_purchases_${new Date().toISOString().split('T')[0]}`, headers, rows);
  };

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {t.purchaseList} ({purchases.length})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'ur'
              ? 'سپلائرز سے ادویات کی خریداری، انوائسز اور اسٹاک کی خودکار وصولی'
              : 'Supplier purchase orders, inbound goods, invoice tracking and automated stock increments'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportPurchases}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>{t.exportExcel}</span>
          </button>
          <button
            onClick={() => {
              if (medicines.length > 0) handleMedSelect(medicines[0].id);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors"
          >
            <PackagePlus className="w-4 h-4" />
            <span>{t.newPurchaseInvoice}</span>
          </button>
        </div>
      </div>

      {/* Purchases List Table */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left rtl:text-right border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-semibold">
                <th className="py-3 px-3.5">خریداری آرڈر #</th>
                <th className="py-3 px-3">{t.supplierInvoiceNo}</th>
                <th className="py-3 px-3">{t.date}</th>
                <th className="py-3 px-3">{language === 'ur' ? 'سپلائر کمپنی' : 'Supplier'}</th>
                <th className="py-3 px-3 text-center">{language === 'ur' ? 'ادویات کی تعداد' : 'Items'}</th>
                <th className="py-3 px-3 text-right rtl:text-left">{t.total}</th>
                <th className="py-3 px-3 text-right rtl:text-left">{t.paid}</th>
                <th className="py-3 px-3 text-right rtl:text-left">{t.balance}</th>
                <th className="py-3 px-3.5 text-center">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {purchases.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    {language === 'ur' ? 'کوئی خریداری ریکارڈ موجود نہیں ہے۔' : 'No purchases recorded yet.'}
                  </td>
                </tr>
              ) : (
                purchases.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-3.5 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {p.purchaseNo}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-300">
                      {p.supplierInvoiceNo}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                      {formatDate(p.purchaseDate, language)}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">
                      {p.supplierName}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono">
                      {p.items.length}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900 dark:text-white text-right rtl:text-left tabular-nums">
                      {formatCurrency(p.totalAmount, language)}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-emerald-600 dark:text-emerald-400 text-right rtl:text-left tabular-nums">
                      {formatCurrency(p.paidAmount, language)}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-rose-600 dark:text-rose-400 text-right rtl:text-left tabular-nums">
                      {p.balanceDue > 0 ? formatCurrency(p.balanceDue, language) : '-'}
                    </td>
                    <td className="py-2.5 px-3.5 text-center">
                      <button
                        onClick={() => setViewingPurchase(p)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded-md transition-colors"
                      >
                        {t.view}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Purchase Invoice Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Truck className="w-4 h-4 text-emerald-600" />
                <span>{t.newPurchaseInvoice}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitPurchase} className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Header details: Supplier, Invoice #, Date */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                <div>
                  <label className="font-semibold block mb-1">{t.selectSupplier} *</label>
                  <select
                    required
                    value={selectedSupplierId}
                    onChange={(e) => setSelectedSupplierId(e.target.value)}
                    className="w-full py-1.5 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  >
                    {suppliers.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.company})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold block mb-1">{t.supplierInvoiceNo} *</label>
                  <input
                    type="text"
                    required
                    value={supplierInvoiceNo}
                    onChange={(e) => setSupplierInvoiceNo(e.target.value)}
                    placeholder="e.g. INV-98442"
                    className="w-full font-mono py-1.5 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">{t.purchaseDate} *</label>
                  <input
                    type="date"
                    required
                    value={purchaseDate}
                    onChange={(e) => setPurchaseDate(e.target.value)}
                    className="w-full py-1.5 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Medicine Item Adder Sub-section */}
              <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-50/30 dark:bg-emerald-950/20 space-y-2.5">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <PackagePlus className="w-4 h-4 text-emerald-600" />
                  <span>{language === 'ur' ? 'خریداری کے لیے دوا شامل کریں' : 'Add Medicine Item to Purchase'}</span>
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs">
                  <div className="sm:col-span-2">
                    <label className="text-[10px] text-slate-500 block mb-0.5">{t.medicineName}</label>
                    <select
                      value={selectedMedId}
                      onChange={(e) => handleMedSelect(e.target.value)}
                      className="w-full py-1.5 px-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                    >
                      {medicines.map(m => (
                        <option key={m.id} value={m.id}>{m.name} ({m.company})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-500 block mb-0.5">{t.batchNo}</label>
                    <input
                      type="text"
                      value={inputBatch}
                      onChange={(e) => setInputBatch(e.target.value)}
                      className="w-full font-mono py-1.5 px-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-500 block mb-0.5">{t.expiryDate}</label>
                    <input
                      type="date"
                      value={inputExpiry}
                      onChange={(e) => setInputExpiry(e.target.value)}
                      className="w-full py-1.5 px-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-500 block mb-0.5">{t.purchasePrice} (PKR)</label>
                    <input
                      type="number"
                      min="1"
                      step="0.5"
                      value={inputCost}
                      onChange={(e) => setInputCost(parseFloat(e.target.value) || 0)}
                      className="w-full font-mono py-1.5 px-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-500 block mb-0.5">{t.quantity}</label>
                    <div className="flex gap-1">
                      <input
                        type="number"
                        min="1"
                        value={inputQty}
                        onChange={(e) => setInputQty(parseInt(e.target.value) || 1)}
                        className="w-full font-mono font-bold py-1.5 px-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                      <button
                        type="button"
                        onClick={handleAddItem}
                        className="px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md font-bold text-xs shrink-0"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Items List in Current Draft */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden text-xs">
                <table className="w-full text-left rtl:text-right">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                    <tr>
                      <th className="p-2.5">دوا</th>
                      <th className="p-2.5">بیچ #</th>
                      <th className="p-2.5">ایکسپائری</th>
                      <th className="p-2.5 text-right rtl:text-left">خریداری ریٹ</th>
                      <th className="p-2.5 text-center">تعداد</th>
                      <th className="p-2.5 text-right rtl:text-left">کل رقم</th>
                      <th className="p-2.5 text-center">حذف</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-6 text-center text-slate-400">
                          {language === 'ur' ? 'اوپر دیے گئے فارم سے ادویات شامل کریں' : 'No items added to invoice yet'}
                        </td>
                      </tr>
                    ) : (
                      items.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="p-2 font-medium">{item.medicineName}</td>
                          <td className="p-2 font-mono">{item.batchNumber}</td>
                          <td className="p-2 font-mono">{formatDate(item.expiryDate, language)}</td>
                          <td className="p-2 font-mono text-right rtl:text-left">{formatCurrency(item.purchasePrice, language)}</td>
                          <td className="p-2 font-mono font-bold text-center">{item.qty}</td>
                          <td className="p-2 font-mono font-bold text-right rtl:text-left">{formatCurrency(item.total, language)}</td>
                          <td className="p-2 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(idx)}
                              className="text-rose-500 hover:text-rose-700"
                            >
                              <Trash2 className="w-3.5 h-3.5 mx-auto" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Bottom Totals & Payment */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
                <div>
                  <label className="font-semibold block mb-1">{t.total}:</label>
                  <p className="text-base font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                    {formatCurrency(totalPurchaseAmount, language)}
                  </p>
                </div>

                <div>
                  <label className="font-semibold block mb-1">{t.paid} (PKR):</label>
                  <input
                    type="number"
                    min="0"
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(parseFloat(e.target.value) || 0)}
                    className="w-full font-mono py-1.5 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">{t.balance} (سپلائر کھاتہ):</label>
                  <p className="text-base font-bold font-mono text-rose-600 dark:text-rose-400 tabular-nums">
                    {formatCurrency(balanceDue, language)}
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={items.length === 0}
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs disabled:opacity-50"
                >
                  {t.save} & {language === 'ur' ? 'اسٹاک وصول کریں' : 'Receive Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Detail Modal */}
      {viewingPurchase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-xl w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {viewingPurchase.purchaseNo}
                </h3>
                <p className="text-xs text-slate-500">
                  {viewingPurchase.supplierName} · {formatDate(viewingPurchase.purchaseDate, language)}
                </p>
              </div>
              <button
                onClick={() => setViewingPurchase(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                <table className="w-full text-left rtl:text-right">
                  <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500">
                    <tr>
                      <th className="p-2">دوا</th>
                      <th className="p-2">بیچ</th>
                      <th className="p-2 text-center">مقدار</th>
                      <th className="p-2 text-right rtl:text-left">کل قیمت</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {viewingPurchase.items.map((it, idx) => (
                      <tr key={idx}>
                        <td className="p-2 font-medium">{it.medicineName}</td>
                        <td className="p-2 font-mono">{it.batchNumber}</td>
                        <td className="p-2 font-mono font-bold text-center">{it.qty}</td>
                        <td className="p-2 font-mono font-bold text-right rtl:text-left">{formatCurrency(it.total, language)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="pt-2 flex justify-between font-bold text-xs border-t border-slate-100 dark:border-slate-800">
                <span>{t.total}: {formatCurrency(viewingPurchase.totalAmount, language)}</span>
                <span className="text-rose-600">{t.balance}: {formatCurrency(viewingPurchase.balanceDue, language)}</span>
              </div>
            </div>

            <div className="pt-3 flex justify-end">
              <button
                onClick={() => setViewingPurchase(null)}
                className="px-4 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold"
              >
                بند کریں (Close)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
