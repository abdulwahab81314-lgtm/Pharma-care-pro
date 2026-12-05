/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SaleInvoice, StoreSettings } from '../types/pharmacy';
import { formatCurrency, formatDateTime } from './formatters';
import { renderBarcodeSvg } from './barcode';

export function generateReceiptHtml(
  inv: SaleInvoice,
  settings: StoreSettings,
  format: '80mm' | '58mm' | 'A4' = '80mm'
): string {
  const is58mm = format === '58mm';
  const isA4 = format === 'A4';
  const receiptWidth = is58mm ? '54mm' : isA4 ? '190mm' : '76mm';
  const fontSize = is58mm ? '10px' : isA4 ? '13px' : '11px';
  const barcodeWidth = is58mm ? 140 : isA4 ? 220 : 170;

  const itemsRows = inv.items
    .map(
      (item) => `
      <tr>
        <td style="padding: 3px 0; vertical-align: top; text-align: right;">
          <div style="font-weight: bold; color: #111;">${item.medicineName}</div>
          <div style="font-size: 85%; color: #555; font-family: monospace;">
            بیچ: #${item.batchNumber}
          </div>
        </td>
        <td style="padding: 3px 0; text-align: center; font-weight: bold; font-family: monospace; vertical-align: top;">
          ${item.qty}
        </td>
        <td style="padding: 3px 0; text-align: left; font-family: monospace; vertical-align: top;">
          ${formatCurrency(item.unitPrice, 'en')}
        </td>
        <td style="padding: 3px 0; text-align: left; font-weight: bold; font-family: monospace; vertical-align: top;">
          ${formatCurrency(item.total, 'en')}
        </td>
      </tr>
    `
    )
    .join('');

  return `
    <!DOCTYPE html>
    <html dir="rtl" lang="ur">
    <head>
      <meta charset="utf-8" />
      <title>Receipt - ${inv.invoiceNo}</title>
      <style>
        @page {
          margin: 0;
          size: auto;
        }
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans Arabic", Arial, sans-serif;
          font-size: ${fontSize};
          line-height: 1.35;
          color: #000;
          background: #fff;
          padding: 4mm 3mm;
          width: ${receiptWidth};
          margin: 0 auto;
        }
        .header {
          text-align: center;
          padding-bottom: 6px;
          border-bottom: 2px dashed #000;
          margin-bottom: 6px;
        }
        .store-name-ur {
          font-size: 16px;
          font-weight: 900;
          margin-bottom: 2px;
          letter-spacing: -0.2px;
        }
        .store-name-en {
          font-size: 12px;
          font-weight: bold;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 3px;
        }
        .branch-info {
          font-size: 85%;
          color: #333;
          margin-bottom: 2px;
        }
        .phone {
          font-size: 90%;
          font-weight: bold;
          font-family: monospace;
        }
        .license {
          font-size: 78%;
          color: #444;
          margin-top: 2px;
        }
        .meta-strip {
          padding: 4px 0;
          border-bottom: 1px dashed #000;
          margin-bottom: 6px;
          font-size: 90%;
        }
        .row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2px;
        }
        .mono {
          font-family: monospace;
          direction: ltr;
        }
        .refund-badge {
          border: 2px solid #b91c1c;
          color: #b91c1c;
          font-weight: 900;
          text-align: center;
          padding: 3px;
          margin: 5px 0;
          font-size: 11px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 6px;
          border-bottom: 2px dashed #000;
        }
        th {
          border-bottom: 1px solid #000;
          padding: 3px 0;
          font-size: 85%;
          font-weight: bold;
        }
        .totals-section {
          padding-bottom: 6px;
          border-bottom: 2px dashed #000;
          margin-bottom: 6px;
        }
        .grand-total {
          font-size: 125%;
          font-weight: 900;
          border-top: 1px solid #000;
          padding-top: 4px;
          margin-top: 3px;
        }
        .footer {
          text-align: center;
          padding-top: 4px;
          font-size: 82%;
          color: #222;
        }
        .barcode-container {
          display: flex;
          justify-content: center;
          margin: 6px 0 4px 0;
        }
        .blessing {
          font-weight: bold;
          margin-top: 4px;
          font-size: 85%;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="store-name-ur">${settings.storeNameUrdu}</div>
        <div class="store-name-en">${settings.storeNameEnglish}</div>
        <div class="branch-info">${settings.branchName} · ${settings.addressUrdu}</div>
        <div class="phone">فون: ${settings.phone}</div>
        <div class="license">D.L #: ${settings.drugLicenseNo} | NTN: ${settings.ntnNo}</div>
      </div>

      <div class="meta-strip">
        <div class="row">
          <span style="font-weight: bold;">بل نمبر: <span class="mono">${inv.invoiceNo}</span></span>
          <span class="mono" style="font-weight: bold;">${inv.paymentMethod.toUpperCase()}</span>
        </div>
        <div class="row" style="font-size: 85%; color: #333;">
          <span>تاریخ:</span>
          <span class="mono">${formatDateTime(inv.date, 'en')}</span>
        </div>
        <div class="row">
          <span>گاہک: <strong>${inv.customerName}</strong></span>
          ${inv.customerPhone ? `<span class="mono">${inv.customerPhone}</span>` : ''}
        </div>
        <div class="row" style="font-size: 85%; color: #444;">
          <span>کاؤنٹر کیشئر:</span>
          <span>${inv.cashierName}</span>
        </div>
      </div>

      ${
        inv.status === 'refunded'
          ? `<div class="refund-badge">*** منسوخ شدہ بل (REFUNDED) ***</div>`
          : ''
      }

      <table>
        <thead>
          <tr>
            <th style="text-align: right;">دوا / آئٹم</th>
            <th style="text-align: center; width: 15%;">تعداد</th>
            <th style="text-align: left; width: 22%;">ریٹ</th>
            <th style="text-align: left; width: 25%;">کل</th>
          </tr>
        </thead>
        <tbody>
          ${itemsRows}
        </tbody>
      </table>

      <div class="totals-section">
        <div class="row">
          <span>ذیلی کل (Subtotal):</span>
          <span class="mono">${formatCurrency(inv.subtotal, 'en')}</span>
        </div>
        ${
          inv.overallDiscount > 0
            ? `
          <div class="row" style="color: #b91c1c;">
            <span>ڈسکاؤنٹ (Discount):</span>
            <span class="mono">-${formatCurrency(inv.overallDiscount, 'en')}</span>
          </div>
        `
            : ''
        }
        ${
          inv.taxAmount > 0
            ? `
          <div class="row">
            <span>ٹیکس (${inv.taxPercent}%):</span>
            <span class="mono">${formatCurrency(inv.taxAmount, 'en')}</span>
          </div>
        `
            : ''
        }
        <div class="row grand-total">
          <span>کل قابل ادا (NET):</span>
          <span class="mono">${formatCurrency(inv.grandTotal, 'en')}</span>
        </div>
        <div class="row" style="font-weight: bold; margin-top: 2px;">
          <span>ادا شدہ رقم (Paid):</span>
          <span class="mono">${formatCurrency(inv.paidAmount, 'en')}</span>
        </div>
        ${
          inv.balanceDue > 0
            ? `
          <div class="row" style="color: #b91c1c; font-weight: bold;">
            <span>بقایا کھاتہ ادھار (Due):</span>
            <span class="mono">${formatCurrency(inv.balanceDue, 'en')}</span>
          </div>
        `
            : ''
        }
      </div>

      <div class="footer">
        <div class="barcode-container">
          ${renderBarcodeSvg(inv.invoiceNo, barcodeWidth, 42, true)}
        </div>
        <div>${settings.footerNoteUrdu}</div>
        <div class="blessing">اللہ تعالیٰ آپ کو مکمل شفا و تندرستی عطا فرمائے!</div>
      </div>
    </body>
    </html>
  `;
}

/**
 * Robust print helper: creates a hidden iframe, loads isolated printable receipt,
 * and calls native print dialog without UI distortion or page clipping.
 */
export function printReceiptDirectly(
  inv: SaleInvoice,
  settings: StoreSettings,
  format: '80mm' | '58mm' | 'A4' = '80mm'
): void {
  const iframeId = '__pharmacy_receipt_print_frame__';
  let existingIframe = document.getElementById(iframeId) as HTMLIFrameElement | null;

  if (existingIframe) {
    existingIframe.remove();
  }

  const iframe = document.createElement('iframe');
  iframe.id = iframeId;
  iframe.style.position = 'fixed';
  iframe.style.left = '-9999px';
  iframe.style.top = '0';
  iframe.style.width = '380px';
  iframe.style.height = '600px';
  iframe.style.border = '0';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';

  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    window.print();
    return;
  }

  const receiptHtml = generateReceiptHtml(inv, settings, format);
  doc.open();
  doc.write(receiptHtml);
  doc.close();

  // Invoke print immediately inside user gesture so browser never blocks popup/print dialog
  try {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
  } catch {
    setTimeout(() => {
      window.print();
    }, 100);
  } finally {
    setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 60000);
  }
}
