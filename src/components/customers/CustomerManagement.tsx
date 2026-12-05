/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { Customer, SaleInvoice } from '../../types/pharmacy';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  Users,
  Plus,
  Search,
  Phone,
  MapPin,
  Receipt,
  FileSpreadsheet,
  X,
  CreditCard,
  History,
  CheckCircle2
} from 'lucide-react';
import { exportToCsv } from '../../utils/formatters';

export const CustomerManagement: React.FC = () => {
  const {
    t,
    language,
    customers,
    sales,
    addCustomer,
    updateCustomer,
    recordCustomerPayment,
    openReceiptModal
  } = usePharmacy();

  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedCustomerForHistory, setSelectedCustomerForHistory] = useState<Customer | null>(null);

  // Payment Receipt Modal State
  const [paymentCustomer, setPaymentCustomer] = useState<Customer | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentNote, setPaymentNote] = useState<string>('نقد وصولی');
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    notes: ''
  });

  const handleOpenAdd = () => {
    setFormData({ name: '', phone: '', address: '', notes: '' });
    setIsAddModalOpen(true);
  };

  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    addCustomer({
      name: formData.name.trim(),
      phone: formData.phone.trim() || '0300-0000000',
      address: formData.address.trim(),
      notes: formData.notes.trim()
    });

    setIsAddModalOpen(false);
    setSuccessToast(language === 'ur' ? 'نیا گاہک کامیابی سے رجسٹر ہو گیا' : 'Customer added');
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentCustomer || paymentAmount <= 0) return;

    recordCustomerPayment(paymentCustomer.id, paymentAmount, paymentNote);
    setSuccessToast(
      language === 'ur'
        ? `${paymentCustomer.name} سے ${formatCurrency(paymentAmount, language)} کی وصولی درج ہو گئی!`
        : `Payment of ${formatCurrency(paymentAmount, language)} received!`
    );
    setTimeout(() => setSuccessToast(null), 3000);
    setPaymentCustomer(null);
    setPaymentAmount(0);
  };

  // Filter Customers
  const filteredCustomers = customers.filter(c => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;
    return (
      c.name.toLowerCase().includes(term) ||
      c.phone.includes(term) ||
      (c.address && c.address.toLowerCase().includes(term))
    );
  });

  const totalOutstandingReceivables = customers.reduce((sum, c) => sum + c.outstandingBalance, 0);

  // Invoices for selected customer
  const customerInvoices = selectedCustomerForHistory
    ? sales.filter(s => s.customerId === selectedCustomerForHistory.id || s.customerName === selectedCustomerForHistory.name)
    : [];

  const handleExportCustomers = () => {
    const headers = [
      'Customer ID',
      'Name',
      'Phone',
      'Address',
      'Total Purchases (PKR)',
      'Outstanding Balance (PKR)',
      'Registration Date'
    ];

    const rows = filteredCustomers.map(c => [
      c.id,
      c.name,
      c.phone,
      c.address || '',
      c.totalPurchases,
      c.outstandingBalance,
      c.createdDate
    ]);

    exportToCsv(`al_shifa_customers_khata_${new Date().toISOString().split('T')[0]}`, headers, rows);
  };

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>{t.customerManagement}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'ur'
              ? 'کسٹمر ڈائرکٹری، ادھار کھاتہ (Receivables)، بلوں کی ہسٹری اور اقساط کی وصولی'
              : 'Customer accounts, credit ledger (Udhaar khata), billing history, and debt collection'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCustomers}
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
            <span>{t.addNewCustomer}</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {successToast && (
        <div className="p-3 rounded-lg bg-emerald-600 text-white text-xs font-semibold flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* KPI Highlight Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-medium text-slate-500">{t.totalCustomers}</span>
          <p className="mt-1 text-xl font-bold font-mono tracking-tight text-slate-900 dark:text-white tabular-nums">
            {customers.length}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-medium text-slate-500">{language === 'ur' ? 'کل ادھار رقم (Receivables)' : 'Total Khata Outstanding'}</span>
          <p className="mt-1 text-xl font-bold font-mono tracking-tight text-rose-600 dark:text-rose-400 tabular-nums">
            {formatCurrency(totalOutstandingReceivables, language)}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-medium text-slate-500">{language === 'ur' ? 'کل کسٹمر سیلز' : 'Total Customer Volume'}</span>
          <p className="mt-1 text-xl font-bold font-mono tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatCurrency(customers.reduce((a, c) => a + c.totalPurchases, 0), language)}
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={language === 'ur' ? 'گاہک کا نام، موبائل نمبر یا پتہ تلاش کریں...' : 'Search by customer name, mobile, address...'}
            className="w-full pl-9 rtl:pl-3 rtl:pr-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:bg-white"
          />
        </div>
      </div>

      {/* Customer Table */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left rtl:text-right border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-semibold">
                <th className="py-3 px-3.5">{t.customerName}</th>
                <th className="py-3 px-3">{t.customerPhone}</th>
                <th className="py-3 px-3">{language === 'ur' ? 'پتہ' : 'Address'}</th>
                <th className="py-3 px-3 text-right rtl:text-left">{language === 'ur' ? 'کل خریداری' : 'Total Purchases'}</th>
                <th className="py-3 px-3 text-right rtl:text-left">{t.outstandingBalance}</th>
                <th className="py-3 px-3.5 text-center">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    {language === 'ur' ? 'کوئی کسٹمر موجود نہیں ہے۔' : 'No customers found.'}
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cust) => (
                  <tr key={cust.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-3.5 font-bold text-slate-900 dark:text-white">
                      {cust.name}
                      {cust.notes && (
                        <span className="block text-[10px] text-slate-400 font-normal">
                          {cust.notes}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-300">
                      {cust.phone}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                      {cust.address || '-'}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-semibold text-slate-900 dark:text-white text-right rtl:text-left tabular-nums">
                      {formatCurrency(cust.totalPurchases, language)}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-right rtl:text-left tabular-nums">
                      <span className={cust.outstandingBalance > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400'}>
                        {formatCurrency(cust.outstandingBalance, language)}
                      </span>
                    </td>
                    <td className="py-2.5 px-3.5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        {/* Receive Payment Button */}
                        <button
                          onClick={() => {
                            setPaymentCustomer(cust);
                            setPaymentAmount(cust.outstandingBalance);
                          }}
                          className="px-2.5 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 dark:bg-emerald-950 dark:text-emerald-300 rounded hover:bg-emerald-100 transition-colors"
                        >
                          {t.receivePayment}
                        </button>

                        {/* View Purchase History */}
                        <button
                          onClick={() => setSelectedCustomerForHistory(cust)}
                          className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded transition-colors"
                        >
                          {t.purchaseHistory}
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

      {/* Add Customer Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {t.addNewCustomer}
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomer} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">{t.customerName} *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. محمد آصف / ڈاکٹر وقار"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">{t.customerPhone} *</label>
                <input
                  type="text"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="0300-1234567"
                  className="w-full font-mono px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">{language === 'ur' ? 'پتہ / رہائش' : 'Address'}</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="e.g. مکان 12، ماڈل ٹاؤن، لاہور"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">{t.notes}</label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="e.g. شوگر کے مریض، باقاعدہ گاہک"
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

      {/* Receive Payment Modal */}
      {paymentCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-sm w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                <span>{t.receivePayment}</span>
              </h3>
              <button onClick={() => setPaymentCustomer(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmPayment} className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl space-y-1">
                <p className="font-bold text-slate-900 dark:text-white">{paymentCustomer.name}</p>
                <p className="text-slate-500 font-mono">{paymentCustomer.phone}</p>
                <div className="pt-1 flex justify-between font-bold">
                  <span>{t.outstandingBalance}:</span>
                  <span className="text-rose-600 font-mono">{formatCurrency(paymentCustomer.outstandingBalance, language)}</span>
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1">{language === 'ur' ? 'وصول شدہ رقم (روپے)' : 'Amount Received (PKR)'} *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
                  className="w-full font-mono font-bold text-sm px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">{t.notes}</label>
                <input
                  type="text"
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentCustomer(null)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs"
                >
                  {language === 'ur' ? 'رقم جمع کریں' : 'Confirm Receipt'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Purchase Invoices History Modal */}
      {selectedCustomerForHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-2xl w-full p-5 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {selectedCustomerForHistory.name} - {t.purchaseHistory}
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  {selectedCustomerForHistory.phone} · بقایا کھاتہ: {formatCurrency(selectedCustomerForHistory.outstandingBalance, language)}
                </p>
              </div>
              <button onClick={() => setSelectedCustomerForHistory(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              {customerInvoices.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  {language === 'ur' ? 'اس گاہک کی کوئی سابقہ انوائس موجود نہیں ہے' : 'No previous invoices recorded for this customer.'}
                </div>
              ) : (
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-xs">
                  <table className="w-full text-left rtl:text-right">
                    <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold">
                      <tr>
                        <th className="p-2.5">انوائس #</th>
                        <th className="p-2.5">تاریخ</th>
                        <th className="p-2.5">ادائیگی کا طریقہ</th>
                        <th className="p-2.5 text-right rtl:text-left">کل بل</th>
                        <th className="p-2.5 text-right rtl:text-left">ادا شدہ</th>
                        <th className="p-2.5 text-right rtl:text-left">بقایا</th>
                        <th className="p-2.5 text-center">رسید</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {customerInvoices.map((inv) => (
                        <tr key={inv.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="p-2.5 font-mono font-bold text-emerald-600">{inv.invoiceNo}</td>
                          <td className="p-2.5 text-slate-600 dark:text-slate-300">{formatDate(inv.date, language)}</td>
                          <td className="p-2.5 capitalize">{inv.paymentMethod}</td>
                          <td className="p-2.5 font-mono font-bold text-right rtl:text-left">{formatCurrency(inv.grandTotal, language)}</td>
                          <td className="p-2.5 font-mono text-right rtl:text-left text-emerald-600">{formatCurrency(inv.paidAmount, language)}</td>
                          <td className="p-2.5 font-mono text-right rtl:text-left text-rose-600">{inv.balanceDue > 0 ? formatCurrency(inv.balanceDue, language) : '-'}</td>
                          <td className="p-2.5 text-center">
                            <button
                              onClick={() => openReceiptModal(inv)}
                              className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-[11px]"
                            >
                              پرنٹ
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedCustomerForHistory(null)}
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
