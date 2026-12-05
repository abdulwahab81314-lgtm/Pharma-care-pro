/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  Boxes,
  AlertTriangle,
  ArrowUpDown,
  Search,
  SlidersHorizontal,
  FileSpreadsheet,
  CheckCircle,
  XCircle,
  PlusCircle,
  MinusCircle
} from 'lucide-react';
import { exportToCsv } from '../../utils/formatters';

export const InventoryManagement: React.FC = () => {
  const {
    t,
    language,
    medicines,
    adjustStock,
    auditLogs
  } = usePharmacy();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'low' | 'out' | 'normal'>('all');
  const [adjustingMedId, setAdjustingMedId] = useState<string | null>(null);
  const [deltaQty, setDeltaQty] = useState<number>(0);
  const [reason, setReason] = useState<string>('Audit');

  // Inventory Totals
  const totalItemsCount = medicines.reduce((sum, m) => sum + m.stockQty, 0);
  const totalCostValuation = medicines.reduce((sum, m) => sum + (m.purchasePrice * m.stockQty), 0);
  const totalRetailValuation = medicines.reduce((sum, m) => sum + (m.salePrice * m.stockQty), 0);
  const potentialGrossMargin = totalRetailValuation - totalCostValuation;

  const lowStockMedicines = medicines.filter(m => m.stockQty <= m.minStockLevel && m.stockQty > 0);
  const outOfStockMedicines = medicines.filter(m => m.stockQty === 0);

  // Filtered List
  const filteredList = medicines.filter(m => {
    const term = searchTerm.toLowerCase().trim();
    const matchesTerm =
      !term ||
      m.name.toLowerCase().includes(term) ||
      m.genericName.toLowerCase().includes(term) ||
      m.batchNumber.toLowerCase().includes(term) ||
      m.company.toLowerCase().includes(term);

    if (!matchesTerm) return false;

    if (filterType === 'low') return m.stockQty <= m.minStockLevel && m.stockQty > 0;
    if (filterType === 'out') return m.stockQty === 0;
    if (filterType === 'normal') return m.stockQty > m.minStockLevel;
    return true;
  });

  const handleAdjustSubmit = (medId: string) => {
    if (deltaQty !== 0) {
      adjustStock(medId, deltaQty, reason);
      setAdjustingMedId(null);
      setDeltaQty(0);
    }
  };

  const handleExportInventory = () => {
    const headers = [
      'Medicine Name',
      'Batch #',
      'Category',
      'Stock Qty',
      'Unit',
      'Cost Price (PKR)',
      'Retail Price (PKR)',
      'Total Cost Valuation',
      'Total Retail Valuation',
      'Expiry Date',
      'Shelf Location',
      'Status'
    ];

    const rows = filteredList.map(m => [
      m.name,
      m.batchNumber,
      m.category,
      m.stockQty,
      m.unit,
      m.purchasePrice,
      m.salePrice,
      m.purchasePrice * m.stockQty,
      m.salePrice * m.stockQty,
      m.expiryDate,
      m.shelfLocation || '',
      m.stockQty === 0 ? 'Out of Stock' : m.stockQty <= m.minStockLevel ? 'Low Stock' : 'In Stock'
    ]);

    exportToCsv(`al_shifa_inventory_audit_${new Date().toISOString().split('T')[0]}`, headers, rows);
  };

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {t.inventoryOverview}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'ur'
              ? 'موجودہ اسٹاک، بیچ وار تفصیلات، اسٹاک ویلیویشن اور ایڈجسٹمنٹ لاگ'
              : 'Live inventory valuation, batch tracking, threshold alerts, and audit adjustments'}
          </p>
        </div>

        <button
          onClick={handleExportInventory}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
          <span>{t.exportExcel}</span>
        </button>
      </div>

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* Cost Valuation */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-medium text-slate-500">{t.totalStockCost}</span>
          <p className="mt-1 text-lg font-bold font-mono tracking-tight text-slate-900 dark:text-white tabular-nums">
            {formatCurrency(totalCostValuation, language)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{totalItemsCount} {language === 'ur' ? 'کل یونٹس' : 'total units'}</p>
        </div>

        {/* Retail Valuation */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-medium text-slate-500">{t.totalStockRetail}</span>
          <p className="mt-1 text-lg font-bold font-mono tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatCurrency(totalRetailValuation, language)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">MRP Retail Value</p>
        </div>

        {/* Potential Profit */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-medium text-slate-500">{t.potentialProfit}</span>
          <p className="mt-1 text-lg font-bold font-mono tracking-tight text-teal-600 dark:text-teal-400 tabular-nums">
            {formatCurrency(potentialGrossMargin, language)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{language === 'ur' ? 'تخمینی ممکنہ منافع' : 'Expected margin'}</p>
        </div>

        {/* Stock Alerts */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-medium text-slate-500">{language === 'ur' ? 'اسٹاک وارننگز' : 'Stock Alerts'}</span>
          <div className="mt-1 flex items-center gap-3">
            <span className="text-xs font-bold text-amber-600 font-mono">
              {lowStockMedicines.length} {language === 'ur' ? 'کم' : 'Low'}
            </span>
            <span>·</span>
            <span className="text-xs font-bold text-rose-600 font-mono">
              {outOfStockMedicines.length} {language === 'ur' ? 'ختم' : 'Out'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">{medicines.length} {language === 'ur' ? 'رجسٹرڈ ادویات' : 'total items'}</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={language === 'ur' ? 'اسٹاک میں دوا کا نام، بیچ نمبر یا کمپنی تلاش کریں...' : 'Search inventory by name, batch, company...'}
            className="w-full pl-9 rtl:pl-3 rtl:pr-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:bg-white"
          />
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto text-xs">
          {[
            { id: 'all', label: t.all },
            { id: 'normal', label: t.inStock },
            { id: 'low', label: t.lowStock },
            { id: 'out', label: t.outOfStock }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilterType(f.id as any)}
              className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
                filterType === f.id
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stock Table */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left rtl:text-right border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-semibold">
                <th className="py-3 px-3.5">{t.medicineName}</th>
                <th className="py-3 px-3">{t.batchNo}</th>
                <th className="py-3 px-3">{t.unit}</th>
                <th className="py-3 px-3 text-center">{t.stockQty}</th>
                <th className="py-3 px-3 text-center">{t.minStock}</th>
                <th className="py-3 px-3 text-right rtl:text-left">{t.purchasePrice}</th>
                <th className="py-3 px-3 text-right rtl:text-left">{t.salePrice}</th>
                <th className="py-3 px-3 text-right rtl:text-left">{language === 'ur' ? 'کل خریداری مالیت' : 'Total Cost'}</th>
                <th className="py-3 px-3 text-center">{t.shelfLocation}</th>
                <th className="py-3 px-3.5 text-center">{language === 'ur' ? 'ایڈجسٹمنٹ' : 'Adjust'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredList.map((m) => {
                const isLow = m.stockQty <= m.minStockLevel && m.stockQty > 0;
                const isOut = m.stockQty === 0;
                const isAdjusting = adjustingMedId === m.id;

                return (
                  <tr key={m.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-3.5 font-bold text-slate-900 dark:text-white">
                      {m.name}
                      <span className="block text-[10px] text-slate-400 font-normal">
                        {m.company} · {m.genericName}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono font-medium text-slate-600 dark:text-slate-300">
                      {m.batchNumber}
                    </td>
                    <td className="py-2.5 px-3 capitalize text-slate-600 dark:text-slate-300">
                      {m.unit}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span
                        className={`font-mono font-bold px-2 py-0.5 rounded-full inline-block tabular-nums ${
                          isOut
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                            : isLow
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                        }`}
                      >
                        {m.stockQty}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono text-slate-500">
                      {m.minStockLevel}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-300 text-right rtl:text-left tabular-nums">
                      {formatCurrency(m.purchasePrice, language)}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900 dark:text-white text-right rtl:text-left tabular-nums">
                      {formatCurrency(m.salePrice, language)}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-emerald-600 dark:text-emerald-400 text-right rtl:text-left tabular-nums">
                      {formatCurrency(m.purchasePrice * m.stockQty, language)}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono text-slate-500">
                      {m.shelfLocation || '-'}
                    </td>
                    <td className="py-2.5 px-3.5 text-center">
                      {isAdjusting ? (
                        <div className="flex items-center justify-center gap-1">
                          <input
                            type="number"
                            value={deltaQty}
                            onChange={(e) => setDeltaQty(parseInt(e.target.value) || 0)}
                            className="w-14 py-1 text-center font-mono font-bold border border-emerald-500 rounded text-xs"
                            placeholder="+ / -"
                          />
                          <button
                            onClick={() => handleAdjustSubmit(m.id)}
                            className="px-2 py-1 bg-emerald-600 text-white rounded text-[11px] font-bold"
                          >
                            ✓
                          </button>
                          <button
                            onClick={() => setAdjustingMedId(null)}
                            className="px-2 py-1 bg-slate-200 dark:bg-slate-700 rounded text-[11px]"
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setAdjustingMedId(m.id);
                            setDeltaQty(0);
                          }}
                          className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded-md transition-colors"
                        >
                          {t.adjustStock}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
