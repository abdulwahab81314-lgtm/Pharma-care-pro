/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { Medicine } from '../../types/pharmacy';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { renderBarcodeSvg } from '../../utils/barcode';
import {
  Barcode,
  Printer,
  Grid,
  Tag,
  Search,
  CheckSquare,
  Square
} from 'lucide-react';

export const BarcodeGeneratorView: React.FC = () => {
  const { t, language, medicines, settings } = usePharmacy();

  const [selectedMedId, setSelectedMedId] = useState<string>(medicines[0]?.id || '');
  const [printCopies, setPrintCopies] = useState<number>(4);
  const [stickerFormat, setStickerFormat] = useState<'single' | 'sheet' | 'shelf'>('sheet');
  const [includePrice, setIncludePrice] = useState(true);
  const [includeExpiry, setIncludeExpiry] = useState(true);
  const [includeStoreName, setIncludeStoreName] = useState(true);

  const selectedMed = medicines.find(m => m.id === selectedMedId) || medicines[0];

  const handlePrintBarcodes = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Barcode className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>{t.barcodeGenerator}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'ur'
              ? 'ادویات اور ریک کے لیے بارکوڈ پرائس اسٹیکرز اور تھرمل لیبلز تیار کریں'
              : 'Generate and print thermal barcode labels, price tags, and shelf identification stickers'}
          </p>
        </div>

        <button
          onClick={handlePrintBarcodes}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors"
        >
          <Printer className="w-4 h-4" />
          <span>{t.printStickers}</span>
        </button>
      </div>

      {/* Configuration Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Medicine Selector & Copies */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3 text-xs">
          <h3 className="font-bold text-slate-900 dark:text-white">
            {language === 'ur' ? 'دوا کا انتخاب اور کاپیاں' : 'Select Medicine'}
          </h3>

          <div>
            <label className="text-slate-500 block mb-1">{t.medicineName}:</label>
            <select
              value={selectedMedId}
              onChange={(e) => setSelectedMedId(e.target.value)}
              className="w-full py-2 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              {medicines.map(m => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.company}) - {m.barcode}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-slate-500 block mb-1">{language === 'ur' ? 'اسٹیکر کاپیوں کی تعداد:' : 'Number of Stickers:'}</label>
            <input
              type="number"
              min="1"
              max="100"
              value={printCopies}
              onChange={(e) => setPrintCopies(parseInt(e.target.value) || 1)}
              className="w-full font-mono font-bold py-1.5 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>

          <div>
            <label className="text-slate-500 block mb-1">{t.barcodeSize}:</label>
            <div className="grid grid-cols-3 gap-1">
              {[
                { id: 'single', label: '58mm تھرمل' },
                { id: 'sheet', label: 'A4 شیٹ' },
                { id: 'shelf', label: 'شیلف ٹیگ' }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setStickerFormat(f.id as any)}
                  className={`py-1.5 px-1 rounded text-center font-medium transition-colors ${
                    stickerFormat === f.id
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content Options */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3 text-xs">
          <h3 className="font-bold text-slate-900 dark:text-white">
            {language === 'ur' ? 'لیبل پر معلومات کی ترتیب' : 'Sticker Elements'}
          </h3>

          <div className="space-y-2 pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includePrice}
                onChange={(e) => setIncludePrice(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded"
              />
              <span className="text-slate-700 dark:text-slate-200">
                {language === 'ur' ? 'فروخت قیمت (MRP Price) شامل کریں' : 'Show Retail Price'}
              </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeExpiry}
                onChange={(e) => setIncludeExpiry(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded"
              />
              <span className="text-slate-700 dark:text-slate-200">
                {language === 'ur' ? 'بیچ نمبر اور ایکسپائری تاریخ شامل کریں' : 'Show Batch & Expiry Date'}
              </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeStoreName}
                onChange={(e) => setIncludeStoreName(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded"
              />
              <span className="text-slate-700 dark:text-slate-200">
                {language === 'ur' ? 'فارمیسی کا نام اوپر دکھائیں' : 'Show Pharmacy Name Header'}
              </span>
            </label>
          </div>

          <div className="p-2.5 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/20 text-[11px] text-emerald-800 dark:text-emerald-300">
            {language === 'ur'
              ? 'یہ بارکوڈ عام بارکوڈ اسکینر (USB یا وائرلیس) کے ساتھ مکمل مطابقت رکھتا ہے۔'
              : 'Vector SVG barcodes are 100% scan-ready for standard 1D/2D POS barcode guns.'}
          </div>
        </div>

        {/* Live Sticker Single Preview */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white mb-2">
              {language === 'ur' ? 'اسٹیکر لائیو پیش نظارہ (Live Preview)' : 'Live Sticker Preview'}
            </h3>

            {selectedMed && (
              <div className="mx-auto w-56 p-3 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-700 bg-white text-slate-900 text-center font-sans space-y-1 shadow-xs">
                {includeStoreName && (
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-700 border-b pb-0.5">
                    {language === 'ur' ? settings.storeNameUrdu : settings.storeNameEnglish}
                  </p>
                )}
                <p className="text-xs font-bold truncate">{selectedMed.name}</p>
                <p className="text-[10px] text-slate-500 truncate">{selectedMed.genericName}</p>

                {/* SVG Barcode Output */}
                <div
                  className="py-1 flex justify-center"
                  dangerouslySetInnerHTML={{
                    __html: renderBarcodeSvg(selectedMed.barcode, 160, 42, true)
                  }}
                />

                <div className="pt-0.5 flex justify-between items-center text-[10px] border-t border-slate-200">
                  {includeExpiry && (
                    <span className="font-mono text-slate-600">
                      EXP: {selectedMed.expiryDate?.substring(0, 7) || '2028'}
                    </span>
                  )}
                  {includePrice && (
                    <span className="font-mono font-bold text-slate-900">
                      {formatCurrency(selectedMed.salePrice, 'en')}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={handlePrintBarcodes}
            className="w-full mt-3 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 dark:bg-emerald-950 dark:text-emerald-300 rounded-lg border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors flex items-center justify-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{language === 'ur' ? 'یہ لیبل پرنٹ کریں' : 'Print This Format'}</span>
          </button>
        </div>
      </div>

      {/* Printable Sheet View (Visible on screen as grid & rendered strictly on print) */}
      <div id="printable-receipt-area" className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <h3 className="text-xs font-bold text-slate-900 dark:text-white mb-3 print:hidden">
          {language === 'ur' ? `پرنٹ شیٹ پریویو (${printCopies} اسٹیکرز)` : `Print Sheet (${printCopies} Stickers)`}
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 print:grid-cols-4 print:gap-2">
          {Array.from({ length: printCopies }).map((_, i) => (
            <div
              key={i}
              className="p-3 border border-slate-200 dark:border-slate-700 bg-white text-slate-900 text-center rounded-lg text-xs space-y-1 print:border-black print:p-2 print:rounded-none"
            >
              {includeStoreName && (
                <p className="text-[9px] font-bold uppercase tracking-tight text-slate-700 border-b border-slate-200 pb-0.5 truncate">
                  {language === 'ur' ? settings.storeNameUrdu : settings.storeNameEnglish}
                </p>
              )}
              <p className="text-xs font-bold truncate leading-tight">{selectedMed?.name}</p>
              <p className="text-[10px] text-slate-500 truncate">{selectedMed?.company}</p>

              <div
                className="py-1 flex justify-center"
                dangerouslySetInnerHTML={{
                  __html: renderBarcodeSvg(selectedMed?.barcode || '89640001001', 150, 38, true)
                }}
              />

              <div className="pt-0.5 flex justify-between items-center text-[9px] border-t border-slate-200 text-slate-700">
                {includeExpiry && (
                  <span className="font-mono">
                    EXP: {selectedMed?.expiryDate?.substring(0, 7)}
                  </span>
                )}
                {includePrice && (
                  <span className="font-mono font-bold text-black">
                    {formatCurrency(selectedMed?.salePrice || 0, 'en')}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
