/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { Supplier } from '../../types/pharmacy';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  Truck,
  Plus,
  Search,
  Phone,
  FileSpreadsheet,
  X,
  CreditCard,
  CheckCircle2,
  Package
} from 'lucide-react';
import { exportToCsv } from '../../utils/formatters';

export const SupplierManagement: React.FC = () => {
  const {
    t,
    language,
    suppliers,
    purchases,
    addSupplier,
    recordSupplierPayment
  } = usePharmacy();

  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [payingSupplier, setPayingSupplier] = useState<Supplier | null>(null);
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payNote, setPayNote] = useState<string>('بینک ٹرانسفر / چیک');
  const [viewingSupplierPurchases, setViewingSupplierPurchases] = useState<Supplier | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    company: '',
    phone: '',
    address: '',
    notes: ''
  });

  const handleOpenAdd = () => {
    setFormData({ name: '', company: '', phone: '', address: '', notes: '' });
    setIsAddModalOpen(true);
  };

  const handleSaveSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    addSupplier({
      name: formData.name.trim(),
      company: formData.company.trim() || formData.name.trim(),
      phone: formData.phone.trim() || '042-0000000',
      address: formData.address.trim(),
      notes: formData.notes.trim()
    });

    setIsAddModalOpen(false);
    setToastMsg(language === 'ur' ? 'نیا سپلائر کامیابی سے شامل ہو گیا' : 'Supplier added');
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleConfirmSupplierPay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingSupplier || payAmount <= 0) return;

    recordSupplierPayment(payingSupplier.id, payAmount, payNote);
    setToastMsg(
      language === 'ur'
        ? `${payingSupplier.name} کو ${formatCurrency(payAmount, language)} کی ادائیگی درج ہو گئی!`
        : `Payment of ${formatCurrency(payAmount, language)} recorded to supplier!`
    );
    setTimeout(() => setToastMsg(null), 3000);
    setPayingSupplier(null);
    setPayAmount(0);
  };

  const filteredSuppliers = suppliers.filter(s => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;
    return (
      s.name.toLowerCase().includes(term) ||
      s.company.toLowerCase().includes(term) ||
      s.phone.includes(term)
    );
  });

  const totalPayables = suppliers.reduce((sum, s) => sum + s.outstandingBalance, 0);

  const supplierPurchases = viewingSupplierPurchases
    ? purchases.filter(p => p.supplierId === viewingSupplierPurchases.id || p.supplierName.includes(viewingSupplierPurchases.name))
    : [];

  const handleExportSuppliers = () => {
    const headers = [
      'Supplier ID',
      'Contact Person',
      'Company Name',
      'Phone',
      'Address',
      'Total Purchases (PKR)',
      'Outstanding Payable (PKR)',
      'Registration Date'
    ];

    const rows = filteredSuppliers.map(s => [
      s.id,
      s.name,
      s.company,
      s.phone,
      s.address || '',
      s.totalPurchases,
      s.outstandingBalance,
      s.createdDate
    ]);

    exportToCsv(`al_shifa_suppliers_ledger_${new Date().toISOString().split('T')[0]}`, headers, rows);
  };

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Truck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>{t.supplierManagement}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'ur'
              ? 'ادویات ساز کمپنیاں، ہول سیلرز، واجب الادا بقایا جات اور ادائیگیوں کا ریکارڈ'
              : 'Pharmaceutical distributors, wholesale companies, payables ledger, and payment tracking'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportSuppliers}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>{t.exportExcel}</span>
          </button>
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addNewSupplier}</span>
          </button>
        </div>
      </div>

      {toastMsg && (
        <div className="p-3 rounded-lg bg-emerald-600 text-white text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* KPI Highlight Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-medium text-slate-500">{t.totalSuppliers}</span>
          <p className="mt-1 text-xl font-bold font-mono tracking-tight text-slate-900 dark:text-white tabular-nums">
            {suppliers.length}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-medium text-slate-500">{language === 'ur' ? 'سپلائرز کو کل واجب الادا رقم' : 'Total Supplier Payables'}</span>
          <p className="mt-1 text-xl font-bold font-mono tracking-tight text-rose-600 dark:text-rose-400 tabular-nums">
            {formatCurrency(totalPayables, language)}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-medium text-slate-500">{language === 'ur' ? 'کل خریداری کا حجم' : 'Total Purchased Volume'}</span>
          <p className="mt-1 text-xl font-bold font-mono tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatCurrency(suppliers.reduce((a, s) => a + s.totalPurchases, 0), language)}
          </p>
        </div>
      </div>

      {/* Search Input */}
      <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={language === 'ur' ? 'سپلائر کا نام، کمپنی یا فون نمبر تلاش کریں...' : 'Search supplier by company, contact, phone...'}
            className="w-full pl-9 rtl:pl-3 rtl:pr-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:bg-white"
          />
        </div>
      </div>

      {/* Suppliers Table */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left rtl:text-right border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-semibold">
                <th className="py-3 px-3.5">{t.supplierCompany}</th>
                <th className="py-3 px-3">{language === 'ur' ? 'رابطہ کار' : 'Contact Person'}</th>
                <th className="py-3 px-3">{language === 'ur' ? 'فون نمبر' : 'Phone'}</th>
                <th className="py-3 px-3 text-right rtl:text-left">{language === 'ur' ? 'کل خریدی گئی ادویات' : 'Total Purchases'}</th>
                <th className="py-3 px-3 text-right rtl:text-left">{t.payableAmount}</th>
                <th className="py-3 px-3.5 text-center">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredSuppliers.map((supp) => (
                <tr key={supp.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-2.5 px-3.5 font-bold text-slate-900 dark:text-white">
                    {supp.company}
                    <span className="block text-[10px] text-slate-400 font-normal">
                      {supp.address || 'لاہور میڈیسن مارکیٹ'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-medium text-slate-700 dark:text-slate-300">
                    {supp.name}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-300">
                    {supp.phone}
                  </td>
                  <td className="py-2.5 px-3 font-mono font-semibold text-slate-900 dark:text-white text-right rtl:text-left tabular-nums">
                    {formatCurrency(supp.totalPurchases, language)}
                  </td>
                  <td className="py-2.5 px-3 font-mono font-bold text-right rtl:text-left tabular-nums">
                    <span className={supp.outstandingBalance > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400'}>
                      {formatCurrency(supp.outstandingBalance, language)}
                    </span>
                  </td>
                  <td className="py-2.5 px-3.5 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => {
                          setPayingSupplier(supp);
                          setPayAmount(supp.outstandingBalance);
                        }}
                        className="px-2.5 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 dark:bg-emerald-950 dark:text-emerald-300 rounded hover:bg-emerald-100 transition-colors"
                      >
                        {t.paySupplier}
                      </button>
                      <button
                        onClick={() => setViewingSupplierPurchases(supp)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded transition-colors"
                      >
                        {language === 'ur' ? 'انوائسز' : 'Invoices'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Supplier Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {t.addNewSupplier}
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSupplier} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">{t.supplierCompany} *</label>
                <input
                  type="text"
                  required
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  placeholder="e.g. GlaxoSmithKline / Searle / Getz Pharma"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">{language === 'ur' ? 'سپلائر / نمائندہ کا نام' : 'Contact Person'} *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. طارق محمود (Area Order Booker)"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">{language === 'ur' ? 'موبائل یا فون نمبر' : 'Phone'} *</label>
                <input
                  type="text"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="042-35800000 / 0300-1122334"
                  className="w-full font-mono px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">{language === 'ur' ? 'ڈسٹری بیوشن کا پتہ' : 'Address'}</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="e.g. فیروز پور روڈ لاہور"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pay Supplier Modal */}
      {payingSupplier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-sm w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                <span>{t.paySupplier}</span>
              </h3>
              <button onClick={() => setPayingSupplier(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmSupplierPay} className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl space-y-1">
                <p className="font-bold text-slate-900 dark:text-white">{payingSupplier.company}</p>
                <p className="text-slate-500">{payingSupplier.name} ({payingSupplier.phone})</p>
                <div className="pt-1 flex justify-between font-bold">
                  <span>{t.payableAmount}:</span>
                  <span className="text-rose-600 font-mono">{formatCurrency(payingSupplier.outstandingBalance, language)}</span>
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1">{language === 'ur' ? 'ادا کی جانے والی رقم (روپے)' : 'Payment Amount'} *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(parseFloat(e.target.value) || 0)}
                  className="w-full font-mono font-bold text-sm px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">{t.notes}</label>
                <input
                  type="text"
                  value={payNote}
                  onChange={(e) => setPayNote(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPayingSupplier(null)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs"
                >
                  {language === 'ur' ? 'ادائیگی مکمل کریں' : 'Confirm Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Supplier Purchases Modal */}
      {viewingSupplierPurchases && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-2xl w-full p-5 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {viewingSupplierPurchases.company} - {language === 'ur' ? 'خریداری کی رسیدیں' : 'Purchase Records'}
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  واجب الادا بقایا: {formatCurrency(viewingSupplierPurchases.outstandingBalance, language)}
                </p>
              </div>
              <button onClick={() => setViewingSupplierPurchases(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              {supplierPurchases.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  {language === 'ur' ? 'کوئی سابقہ انوائس نہیں ملی' : 'No purchase records found'}
                </div>
              ) : (
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-xs">
                  <table className="w-full text-left rtl:text-right">
                    <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold">
                      <tr>
                        <th className="p-2.5">آرڈر #</th>
                        <th className="p-2.5">سپلائر انوائس #</th>
                        <th className="p-2.5">تاریخ</th>
                        <th className="p-2.5 text-right rtl:text-left">کل بل</th>
                        <th className="p-2.5 text-right rtl:text-left">ادا شدہ</th>
                        <th className="p-2.5 text-right rtl:text-left">بقایا</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {supplierPurchases.map(po => (
                        <tr key={po.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="p-2.5 font-mono font-bold text-emerald-600">{po.purchaseNo}</td>
                          <td className="p-2.5 font-mono">{po.supplierInvoiceNo}</td>
                          <td className="p-2.5 text-slate-600 dark:text-slate-300">{formatDate(po.purchaseDate, language)}</td>
                          <td className="p-2.5 font-mono font-bold text-right rtl:text-left">{formatCurrency(po.totalAmount, language)}</td>
                          <td className="p-2.5 font-mono text-right rtl:text-left text-emerald-600">{formatCurrency(po.paidAmount, language)}</td>
                          <td className="p-2.5 font-mono text-right rtl:text-left text-rose-600">{po.balanceDue > 0 ? formatCurrency(po.balanceDue, language) : '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setViewingSupplierPurchases(null)}
                className="px-4 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold"
              >
                بند کریں
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
