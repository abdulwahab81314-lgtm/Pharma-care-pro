/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import {
  Settings,
  Save,
  Download,
  Upload,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Building,
  Printer,
  ShieldAlert,
  Database
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const {
    t,
    language,
    settings,
    updateSettings,
    exportDataJson,
    importDataJson,
    resetAllDataToDemo
  } = usePharmacy();

  const [formData, setFormData] = useState({ ...settings });
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(formData);
    setSuccessToast(language === 'ur' ? 'تمام سیٹنگز کامیابی سے محفوظ ہو گئیں' : 'Settings saved successfully');
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const success = importDataJson(content);
      if (success) {
        setSuccessToast(language === 'ur' ? 'بیک اپ کامیابی سے ری اسٹور ہو گیا!' : 'Backup restored successfully!');
      } else {
        setErrorToast(language === 'ur' ? 'بیک اپ فائل درست نہیں ہے' : 'Invalid backup file');
      }
      setTimeout(() => {
        setSuccessToast(null);
        setErrorToast(null);
      }, 3500);
    };
    reader.readAsText(file);
  };

  const handleResetConfirm = () => {
    if (confirm(language === 'ur' ? 'کیا آپ واقعی سافٹ ویئر کو اصل ڈیمو ڈیٹا پر ری سیٹ کرنا چاہتے ہیں؟' : 'Reset all data to demo state?')) {
      resetAllDataToDemo();
      setSuccessToast(language === 'ur' ? 'سسٹم ری سیٹ ہو گیا!' : 'System reset to demo data');
      setTimeout(() => setSuccessToast(null), 3000);
    }
  };

  return (
    <div className="space-y-4 max-w-4xl">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>{t.pharmacySettings}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'ur'
              ? 'میڈیکل اسٹور کے نام، پتے، لائسنس، بلنگ اور ڈیٹا بیک اپ کی سیٹنگز'
              : 'Configure medical store profile, drug license, receipt headers, and backup database'}
          </p>
        </div>

        <button
          onClick={handleSaveSettings}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors"
        >
          <Save className="w-4 h-4" />
          <span>{t.save}</span>
        </button>
      </div>

      {successToast && (
        <div className="p-3 rounded-lg bg-emerald-600 text-white text-xs font-semibold flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {errorToast && (
        <div className="p-3 rounded-lg bg-rose-600 text-white text-xs font-semibold flex items-center gap-2 shadow-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorToast}</span>
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="space-y-4">
        {/* Store Profile Information */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Building className="w-4 h-4 text-emerald-600" />
              <span>{language === 'ur' ? 'میڈیکل اسٹور پروفائل، نیا لوگو اور لائسنس' : 'Pharmacy Profile & Official App Logo'}</span>
            </h3>

            {/* Official App Logo Preview Card */}
            <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-950 border border-emerald-500/30 text-white">
              <div className="w-12 h-12 rounded-xl overflow-hidden border border-emerald-400/40 shadow-md shrink-0 bg-slate-900 p-0.5">
                <img
                  src="/src/assets/images/pharmacy_app_logo_3d_1794329426618.jpg"
                  alt="3D Pharmacy Logo"
                  className="w-full h-full object-cover rounded-lg"
                />
              </div>
              <div className="text-[11px] leading-tight">
                <p className="font-bold text-emerald-400">نیا 3D پریمیم ایپ لوگو</p>
                <p className="text-[10px] text-slate-400">1024×1024 HD میڈیکل کراس و کیپسول</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">{t.storeNameUrdu} *</label>
              <input
                type="text"
                required
                value={formData.storeNameUrdu}
                onChange={(e) => setFormData({ ...formData, storeNameUrdu: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
              />
            </div>

            <div>
              <label className="font-semibold block mb-1">{t.storeNameEnglish} *</label>
              <input
                type="text"
                required
                value={formData.storeNameEnglish}
                onChange={(e) => setFormData({ ...formData, storeNameEnglish: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
              />
            </div>

            <div>
              <label className="font-semibold block mb-1">{language === 'ur' ? 'برانچ کا نام' : 'Branch Name'}</label>
              <input
                type="text"
                value={formData.branchName}
                onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="font-semibold block mb-1">{t.storePhone} *</label>
              <input
                type="text"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full font-mono px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="font-semibold block mb-1">{t.storeAddress} *</label>
              <input
                type="text"
                required
                value={formData.addressUrdu}
                onChange={(e) => setFormData({ ...formData, addressUrdu: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="font-semibold block mb-1">{t.drugLicense} *</label>
              <input
                type="text"
                required
                value={formData.drugLicenseNo}
                onChange={(e) => setFormData({ ...formData, drugLicenseNo: e.target.value })}
                className="w-full font-mono px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="font-semibold block mb-1">{t.taxNumber}</label>
              <input
                type="text"
                value={formData.ntnNo}
                onChange={(e) => setFormData({ ...formData, ntnNo: e.target.value })}
                className="w-full font-mono px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Printer & Receipt Customization */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 text-xs">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <Printer className="w-4 h-4 text-emerald-600" />
            <span>{language === 'ur' ? 'پرنٹر اور بلنگ کی سیٹنگز' : 'Printer & Invoice Setup'}</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">{t.thermalWidth}</label>
              <select
                value={formData.receiptThermalWidth}
                onChange={(e) => setFormData({ ...formData, receiptThermalWidth: e.target.value as any })}
                className="w-full py-2 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value="80mm">80mm تھرمل پرنٹر (Recommended)</option>
                <option value="58mm">58mm چھوٹا تھرمل پرنٹر</option>
                <option value="A4">A4 معیاری کمپیوٹر پرنٹر</option>
              </select>
            </div>

            <div>
              <label className="font-semibold block mb-1">{language === 'ur' ? 'سیلز ٹیکس شرح (%)' : 'Default Tax Rate (%)'}</label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.taxRatePercent}
                onChange={(e) => setFormData({ ...formData, taxRatePercent: parseFloat(e.target.value) || 0 })}
                className="w-full font-mono py-2 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="font-semibold block mb-1">{t.receiptFooter} (اردو)</label>
              <textarea
                rows={2}
                value={formData.footerNoteUrdu}
                onChange={(e) => setFormData({ ...formData, footerNoteUrdu: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>
      </form>

      {/* Backup and Restore Box */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 text-xs">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
          <Database className="w-4 h-4 text-emerald-600" />
          <span>{t.backupRestore}</span>
        </h3>

        <p className="text-slate-500">
          {t.dataSavedLocally}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          {/* Export JSON button */}
          <button
            onClick={exportDataJson}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors shadow-xs"
          >
            <Download className="w-4 h-4" />
            <span>{t.backupNow}</span>
          </button>

          {/* Import JSON button */}
          <label className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer transition-colors">
            <Upload className="w-4 h-4" />
            <span>{t.restoreData}</span>
            <input
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          {/* Factory Reset button */}
          <button
            onClick={handleResetConfirm}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t.resetDemoData}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
