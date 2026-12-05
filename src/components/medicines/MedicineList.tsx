/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { Medicine, MedicineCategory, PackagingUnit } from '../../types/pharmacy';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Barcode,
  AlertTriangle,
  SlidersHorizontal,
  X,
  PlusCircle,
  MinusCircle,
  FileSpreadsheet
} from 'lucide-react';
import { exportToCsv } from '../../utils/formatters';

export const MedicineList: React.FC = () => {
  const {
    t,
    language,
    medicines,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    adjustStock,
    setActiveTab
  } = usePharmacy();

  // Filter & Search states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out'>('all');

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);

  // Quick Stock Adjust Modal State
  const [adjustModalMed, setAdjustModalMed] = useState<Medicine | null>(null);
  const [adjustDelta, setAdjustDelta] = useState<number>(0);
  const [adjustReason, setAdjustReason] = useState<string>('Audit');

  // Form Initial State
  const [formData, setFormData] = useState<Omit<Medicine, 'id'>>({
    name: '',
    genericName: '',
    company: '',
    category: 'tablets',
    barcode: '',
    batchNumber: '',
    purchasePrice: 0,
    salePrice: 0,
    discountPercent: 0,
    stockQty: 0,
    minStockLevel: 10,
    unit: 'strip',
    expiryDate: '',
    shelfLocation: '',
    isPrescriptionOnly: false,
    notes: ''
  });

  // Open modal for Create
  const handleOpenAdd = () => {
    setEditingMedicine(null);
    setFormData({
      name: '',
      genericName: '',
      company: '',
      category: 'tablets',
      barcode: `8964000${Math.floor(1000 + Math.random() * 9000)}`,
      batchNumber: `BAT-${Math.floor(100 + Math.random() * 900)}`,
      purchasePrice: 50,
      salePrice: 65,
      discountPercent: 0,
      stockQty: 50,
      minStockLevel: 15,
      unit: 'strip',
      expiryDate: new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().split('T')[0],
      shelfLocation: 'A-01',
      isPrescriptionOnly: false,
      notes: ''
    });
    setIsModalOpen(true);
  };

  // Open modal for Edit
  const handleOpenEdit = (med: Medicine) => {
    setEditingMedicine(med);
    setFormData({ ...med });
    setIsModalOpen(true);
  };

  // Save (Create or Update)
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const dataToSave = {
      ...formData,
      barcode: formData.barcode?.trim() || `MED-${Date.now().toString().slice(-6)}`
    };

    if (editingMedicine) {
      updateMedicine(editingMedicine.id, dataToSave);
    } else {
      addMedicine(dataToSave);
    }
    setIsModalOpen(false);
  };

  // Submit stock adjustment
  const handleConfirmStockAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (adjustModalMed && adjustDelta !== 0) {
      adjustStock(adjustModalMed.id, adjustDelta, adjustReason);
      setAdjustModalMed(null);
      setAdjustDelta(0);
    }
  };

  // Export medicine catalog to CSV (Excel with UTF-8 BOM)
  const handleExportMedicines = () => {
    const headers = [
      'ID',
      'Name',
      'Generic Name',
      'Company',
      'Category',
      'Barcode',
      'Batch #',
      'Purchase Price (PKR)',
      'Sale Price (PKR)',
      'Stock Qty',
      'Min Alert',
      'Unit',
      'Expiry Date',
      'Shelf Location'
    ];

    const rows = filteredMedicines.map(m => [
      m.id,
      m.name,
      m.genericName,
      m.company,
      m.category,
      m.barcode,
      m.batchNumber,
      m.purchasePrice,
      m.salePrice,
      m.stockQty,
      m.minStockLevel,
      m.unit,
      m.expiryDate,
      m.shelfLocation || ''
    ]);

    exportToCsv(`al_shifa_medicines_${new Date().toISOString().split('T')[0]}`, headers, rows);
  };

  // Filter logic
  const filteredMedicines = medicines.filter(m => {
    const matchesCat = selectedCategory === 'all' || m.category === selectedCategory;
    const matchesStock =
      stockFilter === 'all'
        ? true
        : stockFilter === 'low'
        ? m.stockQty <= m.minStockLevel && m.stockQty > 0
        : m.stockQty === 0;

    const term = searchTerm.toLowerCase().trim();
    if (!term) return matchesCat && matchesStock;

    const matchesName = m.name.toLowerCase().includes(term);
    const matchesGeneric = m.genericName.toLowerCase().includes(term);
    const matchesCompany = m.company.toLowerCase().includes(term);
    const matchesBarcode = m.barcode.toLowerCase().includes(term);
    const matchesBatch = m.batchNumber.toLowerCase().includes(term);

    return matchesCat && matchesStock && (matchesName || matchesGeneric || matchesCompany || matchesBarcode || matchesBatch);
  });

  return (
    <div className="space-y-4">
      {/* Top Header & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {t.medicineDetails} ({filteredMedicines.length})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'ur' 
              ? 'تمام ادویات کی قیمت، بیچ، ایکسپائری اور اسٹاک کی تفصیلی فہرست'
              : 'Complete medicine directory with batch, pricing, expiry, and shelf inventory'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportMedicines}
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
            <span>{t.addNewMedicine}</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-emerald-600 dark:text-emerald-400 absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={language === 'ur' ? 'دوا کا نام، سالٹ (فارمولا) یا کمپنی سے تلاش کریں...' : 'Search by medicine name, formula, or company...'}
            className="w-full pl-9 rtl:pl-3 rtl:pr-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500 font-medium"
          />
        </div>

        {/* Category Dropdown */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="py-2 px-3 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">{language === 'ur' ? 'تمام کیٹیگریز' : 'All Categories'}</option>
            <option value="tablets">ٹیبلٹس (Tablets)</option>
            <option value="syrups">شربت (Syrups)</option>
            <option value="injections">انجیکشنز (Injections)</option>
            <option value="capsules">کیپسولز (Capsules)</option>
            <option value="drops">ڈراپس (Drops)</option>
            <option value="ointments">مرہم (Ointments)</option>
            <option value="suspensions">سسپنشن (Suspensions)</option>
            <option value="inhalers">انہیلر (Inhalers)</option>
            <option value="medical_supplies">طبی سامان (Supplies)</option>
          </select>

          {/* Stock Level Selector */}
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value as 'all' | 'low' | 'out')}
            className="py-2 px-3 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">{language === 'ur' ? 'تمام اسٹاک' : 'All Stock'}</option>
            <option value="low">{language === 'ur' ? 'کم اسٹاک والی' : 'Low Stock Only'}</option>
            <option value="out">{language === 'ur' ? 'ختم شدہ اسٹاک' : 'Out of Stock'}</option>
          </select>
        </div>
      </div>

      {/* Medicines Table */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left rtl:text-right border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-semibold">
                <th className="py-3 px-3.5">{t.medicineName}</th>
                <th className="py-3 px-3">{t.genericName}</th>
                <th className="py-3 px-3">{t.company}</th>
                <th className="py-3 px-3">{t.batchNo}</th>
                <th className="py-3 px-3 text-right rtl:text-left">{t.purchasePrice}</th>
                <th className="py-3 px-3 text-right rtl:text-left">{t.salePrice}</th>
                <th className="py-3 px-3 text-center">{t.stockQty}</th>
                <th className="py-3 px-3">{t.expiryDate}</th>
                <th className="py-3 px-3">{t.shelfLocation}</th>
                <th className="py-3 px-3.5 text-center">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredMedicines.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    {language === 'ur' ? 'کوئی دوا اس تلاش پر پوری نہیں اتری۔' : 'No medicines found matching criteria.'}
                  </td>
                </tr>
              ) : (
                filteredMedicines.map((med) => {
                  const isLow = med.stockQty <= med.minStockLevel && med.stockQty > 0;
                  const isOut = med.stockQty === 0;

                  return (
                    <tr key={med.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                      {/* Name & Unit */}
                      <td className="py-2.5 px-3.5">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {med.name}
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
                          <span className="capitalize font-medium text-slate-600 dark:text-slate-300">{med.category}</span>
                          <span>·</span>
                          <span className="capitalize">{med.unit}</span>
                          {med.isPrescriptionOnly && (
                            <>
                              <span>·</span>
                              <span className="text-amber-600 dark:text-amber-400 font-medium text-[10px]">
                                {language === 'ur' ? 'نسخہ لازم' : 'Rx'}
                              </span>
                            </>
                          )}
                        </div>
                      </td>

                      {/* Generic */}
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                        {med.genericName}
                      </td>

                      {/* Company */}
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                        {med.company}
                      </td>

                      {/* Batch */}
                      <td className="py-2.5 px-3 font-mono font-medium text-slate-700 dark:text-slate-300">
                        {med.batchNumber}
                      </td>

                      {/* Cost */}
                      <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-300 text-right rtl:text-left tabular-nums">
                        {formatCurrency(med.purchasePrice, language)}
                      </td>

                      {/* Sale Price */}
                      <td className="py-2.5 px-3 font-mono font-bold text-emerald-600 dark:text-emerald-400 text-right rtl:text-left tabular-nums">
                        {formatCurrency(med.salePrice, language)}
                      </td>

                      {/* Stock Qty */}
                      <td className="py-2.5 px-3 text-center">
                        <span
                          className={`font-mono font-bold text-xs px-2 py-0.5 rounded-full inline-block tabular-nums ${
                            isOut
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                              : isLow
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                              : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                          }`}
                        >
                          {med.stockQty}
                        </span>
                      </td>

                      {/* Expiry */}
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 font-mono">
                        {formatDate(med.expiryDate, language)}
                      </td>

                      {/* Shelf */}
                      <td className="py-2.5 px-3 font-mono text-slate-500">
                        {med.shelfLocation || '-'}
                      </td>

                      {/* Actions */}
                      <td className="py-2.5 px-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Quick Stock Adjustment */}
                          <button
                            onClick={() => {
                              setAdjustModalMed(med);
                              setAdjustDelta(0);
                            }}
                            title={t.adjustStock}
                            className="p-1 rounded text-slate-500 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5" />
                          </button>

                          {/* Print Barcode Label */}
                          <button
                            onClick={() => setActiveTab('barcode')}
                            title={t.printBarcode}
                            className="p-1 rounded text-slate-500 hover:text-sky-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <Barcode className="w-3.5 h-3.5" />
                          </button>

                          {/* Edit */}
                          <button
                            onClick={() => handleOpenEdit(med)}
                            title={t.edit}
                            className="p-1 rounded text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => {
                              if (confirm(language === 'ur' ? `کیا آپ واقعی ${med.name} کو ڈیلیٹ کرنا چاہتے ہیں؟` : `Delete ${med.name}?`)) {
                                deleteMedicine(med.id);
                              }
                            }}
                            title={t.delete}
                            className="p-1 rounded text-slate-500 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Medicine Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {editingMedicine ? t.editMedicine : t.addNewMedicine}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {/* Trade Name */}
                <div className="sm:col-span-2">
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    {t.medicineName} *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Panadol 500mg / پیناڈول 500 ملی گرام"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* Generic Name */}
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    {t.genericName} *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.genericName}
                    onChange={(e) => setFormData({ ...formData, genericName: e.target.value })}
                    placeholder="e.g. Paracetamol"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                {/* Company */}
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    {t.company} *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="e.g. GSK Pakistan / Getz Pharma"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    {t.category}
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as MedicineCategory })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="tablets">Tablets (ٹیبلٹس)</option>
                    <option value="syrups">Syrups (سیرپ)</option>
                    <option value="injections">Injections (انجیکشنز)</option>
                    <option value="capsules">Capsules (کیپسولز)</option>
                    <option value="drops">Drops (ڈراپس)</option>
                    <option value="ointments">Ointments (مرہم)</option>
                    <option value="suspensions">Suspensions (سسپنشن)</option>
                    <option value="inhalers">Inhalers (انہیلر)</option>
                    <option value="medical_supplies">Medical Supplies (طبی سامان)</option>
                  </select>
                </div>

                {/* Unit */}
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    {t.unit}
                  </label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value as PackagingUnit })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="strip">Strip (پتہ)</option>
                    <option value="box">Box (ڈبہ)</option>
                    <option value="bottle">Bottle (بوتل)</option>
                    <option value="vial">Vial (وائل)</option>
                    <option value="ampoule">Ampoule (ایمپیول)</option>
                    <option value="tube">Tube (ٹیوب)</option>
                    <option value="sachet">Sachet (ساشے)</option>
                    <option value="piece">Piece (عدد)</option>
                    <option value="pack">Pack (پیک)</option>
                  </select>
                </div>

                {/* Code / Optional */}
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    {language === 'ur' ? 'دوا کا شناختی کوڈ (اختیاری)' : 'Medicine Code (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={formData.barcode}
                    onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                    placeholder={language === 'ur' ? 'ضرورت نہیں، خودکار الاٹ ہوگا' : 'Auto-generated'}
                    className="w-full font-mono px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                {/* Batch Number */}
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    {t.batchNo}
                  </label>
                  <input
                    type="text"
                    value={formData.batchNumber}
                    onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                    className="w-full font-mono px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                {/* Purchase Price (Cost) */}
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    {t.purchasePrice} (PKR) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    required
                    value={formData.purchasePrice}
                    onChange={(e) => setFormData({ ...formData, purchasePrice: parseFloat(e.target.value) || 0 })}
                    className="w-full font-mono px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                {/* Sale Price */}
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    {t.salePrice} (PKR) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    required
                    value={formData.salePrice}
                    onChange={(e) => setFormData({ ...formData, salePrice: parseFloat(e.target.value) || 0 })}
                    className="w-full font-mono px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                {/* Stock Quantity */}
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    {t.stockQty} *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.stockQty}
                    onChange={(e) => setFormData({ ...formData, stockQty: parseInt(e.target.value) || 0 })}
                    className="w-full font-mono px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                {/* Min Stock Alert */}
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    {t.minStock}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.minStockLevel}
                    onChange={(e) => setFormData({ ...formData, minStockLevel: parseInt(e.target.value) || 10 })}
                    className="w-full font-mono px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                {/* Expiry Date */}
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    {t.expiryDate} *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                {/* Shelf Location */}
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    {t.shelfLocation}
                  </label>
                  <input
                    type="text"
                    value={formData.shelfLocation || ''}
                    onChange={(e) => setFormData({ ...formData, shelfLocation: e.target.value })}
                    placeholder="e.g. Shelf A-02 / Fridge-1"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                {/* Prescription Required Checkbox */}
                <div className="sm:col-span-2 flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="rxCheckbox"
                    checked={formData.isPrescriptionOnly}
                    onChange={(e) => setFormData({ ...formData, isPrescriptionOnly: e.target.checked })}
                    className="w-4 h-4 text-emerald-600 rounded border-slate-300"
                  />
                  <label htmlFor="rxCheckbox" className="font-semibold text-slate-700 dark:text-slate-300">
                    {t.prescriptionOnly} (ڈاکٹر کے نسخے کے بغیر فروخت ممنوع ہے)
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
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

      {/* Stock Adjustment Modal */}
      {adjustModalMed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl max-w-sm w-full p-4 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                {t.adjustStock}: {adjustModalMed.name}
              </h3>
              <button
                onClick={() => setAdjustModalMed(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmStockAdjust} className="space-y-3 text-xs">
              <div>
                <p className="text-slate-500">
                  {language === 'ur' ? 'موجودہ اسٹاک:' : 'Current Stock:'}{' '}
                  <strong className="text-slate-900 dark:text-white font-mono">{adjustModalMed.stockQty}</strong>
                </p>
              </div>

              <div>
                <label className="font-semibold block mb-1">
                  {language === 'ur' ? 'تبدیلی کی مقدار (+ یا -)' : 'Adjustment Delta (+ or -)'}
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAdjustDelta(prev => prev - 1)}
                    className="p-1.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                  >
                    <MinusCircle className="w-4 h-4" />
                  </button>
                  <input
                    type="number"
                    required
                    value={adjustDelta}
                    onChange={(e) => setAdjustDelta(parseInt(e.target.value) || 0)}
                    className="flex-1 text-center font-mono font-bold py-1.5 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => setAdjustDelta(prev => prev + 1)}
                    className="p-1.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                  >
                    <PlusCircle className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  {language === 'ur' ? `نیا اسٹاک ہو جائے گا: ${Math.max(0, adjustModalMed.stockQty + adjustDelta)}` : `New stock: ${Math.max(0, adjustModalMed.stockQty + adjustDelta)}`}
                </p>
              </div>

              <div>
                <label className="font-semibold block mb-1">{t.adjustmentReason}</label>
                <select
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="w-full py-1.5 px-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                >
                  <option value={t.reasonAudit}>{t.reasonAudit}</option>
                  <option value={t.reasonDamaged}>{t.reasonDamaged}</option>
                  <option value={t.reasonExpired}>{t.reasonExpired}</option>
                  <option value={t.reasonDonation}>{t.reasonDonation}</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAdjustModalMed(null)}
                  className="px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-md bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                >
                  {t.confirm}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
