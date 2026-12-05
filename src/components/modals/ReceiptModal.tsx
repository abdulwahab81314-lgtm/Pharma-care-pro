/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { renderBarcodeSvg } from '../../utils/barcode';
import {
  Printer,
  X,
  RotateCcw,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

import { printReceiptDirectly } from '../../utils/printReceipt';

export const ReceiptModal: React.FC = () => {
  const {
    language,
    selectedInvoiceForReceipt,
    closeReceiptModal,
    settings,
    refundSale
  } = usePharmacy();

  const [receiptFormat, setReceiptFormat] = useState<'80mm' | '58mm' | 'A4'>(
    settings.receiptThermalWidth || '80mm'
  );
  const [refundReason, setRefundReason] = useState('');
  const [showRefundPrompt, setShowRefundPrompt] = useState(false);
  const [refundError, setRefundError] = useState('');

  if (!selectedInvoiceForReceipt) return null;

  const inv = selectedInvoiceForReceipt;

  const handlePrint = () => {
    printReceiptDirectly(inv, settings, receiptFormat);
  };

  const handleConfirmRefund = () => {
    if (!refundReason.trim()) {
      setRefundError(language === 'ur' ? 'براہ کرم منسوخی کی وجہ لکھیں' : 'Please provide a reason');
      return;
    }
    setRefundError('');
    refundSale(inv.id, refundReason);
    setShowRefundPrompt(false);
    closeReceiptModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-lg w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Top Actions (Hidden in print) */}
        <div className="flex items-center justify-between p-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 print:hidden text-xs">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-700 dark:text-slate-300">پرنٹر فارمیٹ:</span>
            <div className="flex items-center gap-1 bg-slate-200 dark:bg-slate-700 p-0.5 rounded-md">
              {(['80mm', '58mm', 'A4'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setReceiptFormat(f)}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                    receiptFormat === f
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>پرنٹ (Print)</span>
            </button>
            <button
              onClick={closeReceiptModal}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Area */}
        <div className="flex-1 overflow-y-auto p-4 flex justify-center bg-slate-100 dark:bg-slate-950/60 print:bg-white print:p-0">
          <div
            id="printable-receipt-area"
            style={{
              width: receiptFormat === '58mm' ? '240px' : receiptFormat === '80mm' ? '330px' : '100%',
              maxWidth: receiptFormat === 'A4' ? '650px' : undefined
            }}
            className="bg-white text-slate-900 p-4 border border-slate-200 shadow-sm font-sans text-xs print:border-none print:shadow-none print:m-0"
          >
            {/* Header Lockup */}
            <div className="text-center pb-2 border-b-2 border-dashed border-slate-300 space-y-1">
              <h2 className="text-base font-extrabold tracking-tight text-slate-900 uppercase">
                {settings.storeNameUrdu}
              </h2>
              <p className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                {settings.storeNameEnglish}
              </p>
              <p className="text-[10px] text-slate-600 font-mono">
                {settings.branchName} · {settings.addressUrdu}
              </p>
              <p className="text-[10px] text-slate-700 font-mono font-semibold">
                فون: {settings.phone}
              </p>
              <div className="pt-0.5 text-[9px] text-slate-500 font-mono">
                <span>D.L #: {settings.drugLicenseNo}</span> · <span>NTN: {settings.ntnNo}</span>
              </div>
            </div>

            {/* Bill Details Strip */}
            <div className="py-2 border-b border-dashed border-slate-300 text-[11px] space-y-1">
              <div className="flex justify-between font-mono">
                <span className="font-bold">بل نمبر: {inv.invoiceNo}</span>
                <span>{inv.paymentMethod.toUpperCase()}</span>
              </div>
              <div className="flex justify-between text-slate-600 font-mono text-[10px]">
                <span>تاریخ: {formatDateTime(inv.date, 'en')}</span>
              </div>
              <div className="flex justify-between font-medium">
                <span>گاہک: {inv.customerName}</span>
                {inv.customerPhone && <span className="font-mono">{inv.customerPhone}</span>}
              </div>
              <div className="text-[10px] text-slate-500">
                کاؤنٹر: {inv.cashierName}
              </div>
            </div>

            {/* Refund watermark if refunded */}
            {inv.status === 'refunded' && (
              <div className="my-2 p-1.5 text-center text-rose-700 border-2 border-rose-500 font-bold uppercase tracking-widest text-xs">
                منسوخ شدہ / ریفنڈ شدہ (REFUNDED)
              </div>
            )}

            {/* Table of items */}
            <div className="py-2 border-b-2 border-dashed border-slate-300">
              <table className="w-full text-[11px] text-left rtl:text-right border-collapse">
                <thead>
                  <tr className="border-b border-slate-300 font-bold text-[10px] text-slate-700">
                    <th className="py-1">آئٹم / دوا</th>
                    <th className="py-1 text-center">تعداد</th>
                    <th className="py-1 text-right rtl:text-left">ریٹ</th>
                    <th className="py-1 text-right rtl:text-left">کل</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {inv.items.map((item, idx) => (
                    <tr key={idx} className="py-1">
                      <td className="py-1 leading-tight font-medium">
                        {item.medicineName}
                        <span className="block text-[9px] font-mono text-slate-500">
                          #{item.batchNumber}
                        </span>
                      </td>
                      <td className="py-1 text-center font-mono font-bold">{item.qty}</td>
                      <td className="py-1 text-right rtl:text-left font-mono">{formatCurrency(item.unitPrice, 'en')}</td>
                      <td className="py-1 text-right rtl:text-left font-mono font-bold">{formatCurrency(item.total, 'en')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Calculation Totals */}
            <div className="py-2 border-b-2 border-dashed border-slate-300 space-y-1 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>ذیلی کل (Subtotal):</span>
                <span className="font-mono tabular-nums">{formatCurrency(inv.subtotal, 'en')}</span>
              </div>
              {inv.overallDiscount > 0 && (
                <div className="flex justify-between text-rose-600 font-medium">
                  <span>ڈسکاؤنٹ (Discount):</span>
                  <span className="font-mono tabular-nums">-{formatCurrency(inv.overallDiscount, 'en')}</span>
                </div>
              )}
              {inv.taxAmount > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>ٹیکس ({inv.taxPercent}%):</span>
                  <span className="font-mono tabular-nums">{formatCurrency(inv.taxAmount, 'en')}</span>
                </div>
              )}
              <div className="pt-1.5 flex justify-between font-extrabold text-sm border-t border-slate-300 text-slate-900">
                <span>کل قابل ادا (NET TOTAL):</span>
                <span className="font-mono tabular-nums">{formatCurrency(inv.grandTotal, 'en')}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-bold text-[11px]">
                <span>ادا شدہ رقم (Paid):</span>
                <span className="font-mono tabular-nums">{formatCurrency(inv.paidAmount, 'en')}</span>
              </div>
              {inv.balanceDue > 0 && (
                <div className="flex justify-between text-rose-600 font-bold text-[11px]">
                  <span>بقایا کھاتہ ادھار (Due):</span>
                  <span className="font-mono tabular-nums">{formatCurrency(inv.balanceDue, 'en')}</span>
                </div>
              )}
            </div>

            {/* Barcode & Footer Notice */}
            <div className="pt-2 text-center space-y-2">
              <div
                className="flex justify-center"
                dangerouslySetInnerHTML={{
                  __html: renderBarcodeSvg(inv.invoiceNo, 180, 44, true)
                }}
              />

              <p className="text-[10px] text-slate-600 leading-tight">
                {settings.footerNoteUrdu}
              </p>

              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                اللہ تعالیٰ آپ کو مکمل شفا عطا فرمائے!
              </p>
            </div>
          </div>
        </div>

        {/* Modal Bottom: Cancel & Refund Controls (Hidden in print) */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 print:hidden text-xs flex justify-between items-center">
          {inv.status !== 'refunded' ? (
            showRefundPrompt ? (
              <div className="flex flex-col gap-1 w-full">
                <div className="flex items-center gap-2 w-full">
                  <input
                    type="text"
                    placeholder="بل منسوخی کی وجہ درج کریں..."
                    value={refundReason}
                    onChange={(e) => {
                      setRefundReason(e.target.value);
                      if (refundError) setRefundError('');
                    }}
                    className="flex-1 py-1.5 px-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  />
                  <button
                    onClick={handleConfirmRefund}
                    className="px-3 py-1.5 rounded-md bg-rose-600 hover:bg-rose-700 text-white font-bold whitespace-nowrap"
                  >
                    تصدیق کریں
                  </button>
                  <button
                    onClick={() => {
                      setShowRefundPrompt(false);
                      setRefundError('');
                    }}
                    className="px-2 py-1.5 rounded-md border border-slate-300 dark:border-slate-700"
                  >
                    منسوخ
                  </button>
                </div>
                {refundError && (
                  <p className="text-[11px] text-rose-600 font-medium">{refundError}</p>
                )}
              </div>
            ) : (
              <button
                onClick={() => setShowRefundPrompt(true)}
                className="flex items-center gap-1 text-rose-600 hover:underline font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>یہ بل منسوخ / ریفنڈ کریں</span>
              </button>
            )
          ) : (
            <span className="text-slate-400 font-mono text-[11px]">یہ بل پہلے سے منسوخ شدہ ہے</span>
          )}

          {!showRefundPrompt && (
            <button
              onClick={closeReceiptModal}
              className="px-4 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold"
            >
              بند کریں
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
