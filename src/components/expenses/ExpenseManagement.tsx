/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { ExpenseCategory } from '../../types/pharmacy';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  Wallet,
  Plus,
  Trash2,
  Filter,
  FileSpreadsheet,
  X,
  CheckCircle2
} from 'lucide-react';
import { exportToCsv } from '../../utils/formatters';

export const ExpenseManagement: React.FC = () => {
  const {
    t,
    language,
    expenses,
    addExpense,
    deleteExpense,
    currentUser
  } = usePharmacy();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'month'>('month');

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [category, setCategory] = useState<ExpenseCategory>('rent');
  const [notes, setNotes] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];
  const currentMonthStr = todayStr.substring(0, 7);

  const handleOpenAdd = () => {
    setTitle('');
    setAmount(0);
    setCategory('other');
    setNotes('');
    setIsModalOpen(true);
  };

  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || amount <= 0) return;

    addExpense({
      title: title.trim(),
      category,
      amount,
      paidBy: currentUser.name,
      notes: notes.trim()
    });

    setIsModalOpen(false);
    setToastMsg(language === 'ur' ? 'نیا خرچہ کامیابی سے درج ہو گیا' : 'Expense recorded');
    setTimeout(() => setToastMsg(null), 3000);
  };

  const filteredExpenses = expenses.filter(e => {
    const matchesCat = selectedCategory === 'all' || e.category === selectedCategory;
    if (!matchesCat) return false;

    if (dateFilter === 'today') return e.date === todayStr;
    if (dateFilter === 'month') return e.date.startsWith(currentMonthStr);
    return true;
  });

  const totalExpenseAmount = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  const handleExportExpenses = () => {
    const headers = ['ID', 'Description', 'Category', 'Amount (PKR)', 'Date', 'Paid By', 'Notes'];
    const rows = filteredExpenses.map(e => [
      e.id,
      e.title,
      e.category,
      e.amount,
      e.date,
      e.paidBy,
      e.notes || ''
    ]);
    exportToCsv(`al_shifa_expenses_${new Date().toISOString().split('T')[0]}`, headers, rows);
  };

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Wallet className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>{t.expenseManagement}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'ur'
              ? 'دکان کا کرایہ، بجلی بل، ملازمین تنخواہیں، ٹرانسپورٹ اور متفرق دکانداری اخراجات'
              : 'Store rent, utilities, staff payroll, transportation freight, and daily overhead expenses'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportExpenses}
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
            <span>{t.addNewExpense}</span>
          </button>
        </div>
      </div>

      {toastMsg && (
        <div className="p-3 rounded-lg bg-emerald-600 text-white text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Filter Toolbar & Summary */}
      <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 text-xs w-full md:w-auto">
          {/* Time Filter */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            {(['today', 'month', 'all'] as const).map(p => (
              <button
                key={p}
                onClick={() => setDateFilter(p)}
                className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                  dateFilter === p
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {p === 'today' ? 'آج' : p === 'month' ? 'اس ماہ' : 'تمام وقت'}
              </button>
            ))}
          </div>

          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="py-1.5 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            <option value="all">{language === 'ur' ? 'تمام اقسام' : 'All Categories'}</option>
            <option value="rent">{t.expenseRent}</option>
            <option value="electricity">{t.expenseElectricity}</option>
            <option value="salaries">{t.expenseSalaries}</option>
            <option value="transport">{t.expenseTransport}</option>
            <option value="maintenance">{t.expenseMaintenance}</option>
            <option value="tea_refreshment">{t.expenseRefreshment}</option>
            <option value="other">{t.expenseOther}</option>
          </select>
        </div>

        {/* Total Expense Highlight */}
        <div className="text-right rtl:text-left">
          <span className="text-xs text-slate-500">{language === 'ur' ? 'منتخب مدت کا کل خرچہ:' : 'Total Filtered Expense:'}</span>
          <span className="ml-2 rtl:ml-0 rtl:mr-2 font-mono font-bold text-base text-rose-600 dark:text-rose-400 tabular-nums">
            {formatCurrency(totalExpenseAmount, language)}
          </span>
        </div>
      </div>

      {/* Expenses Table */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left rtl:text-right border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-semibold">
                <th className="py-3 px-3.5">{t.expenseTitle}</th>
                <th className="py-3 px-3">{t.expenseCategory}</th>
                <th className="py-3 px-3">{t.date}</th>
                <th className="py-3 px-3">{language === 'ur' ? 'ادا کنندہ' : 'Paid By'}</th>
                <th className="py-3 px-3 text-right rtl:text-left">{t.total}</th>
                <th className="py-3 px-3.5 text-center">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    {language === 'ur' ? 'کوئی خرچہ ریکارڈ نہیں ملا۔' : 'No expenses recorded for this selection.'}
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-3.5 font-bold text-slate-900 dark:text-white">
                      {exp.title}
                      {exp.notes && (
                        <span className="block text-[10px] text-slate-400 font-normal">{exp.notes}</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 capitalize text-slate-600 dark:text-slate-300">
                      {exp.category}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                      {formatDate(exp.date, language)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                      {exp.paidBy}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-rose-600 dark:text-rose-400 text-right rtl:text-left tabular-nums">
                      {formatCurrency(exp.amount, language)}
                    </td>
                    <td className="py-2.5 px-3.5 text-center">
                      <button
                        onClick={() => {
                          if (confirm(language === 'ur' ? `کیا آپ واقعی اس خرچے کو ڈیلیٹ کرنا چاہتے ہیں؟` : 'Delete this expense?')) {
                            deleteExpense(exp.id);
                          }
                        }}
                        className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors"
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
      </div>

      {/* Add Expense Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {t.addNewExpense}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveExpense} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">{t.expenseTitle} *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. دکان کا کرایہ / لیسکو بجلی کا بل / کاؤنٹر ہیلپر تنخواہ"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">{t.expenseCategory} *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="rent">{t.expenseRent}</option>
                  <option value="electricity">{t.expenseElectricity}</option>
                  <option value="salaries">{t.expenseSalaries}</option>
                  <option value="transport">{t.expenseTransport}</option>
                  <option value="maintenance">{t.expenseMaintenance}</option>
                  <option value="tea_refreshment">{t.expenseRefreshment}</option>
                  <option value="other">{t.expenseOther}</option>
                </select>
              </div>

              <div>
                <label className="font-semibold block mb-1">{language === 'ur' ? 'خرچ شدہ رقم (روپے)' : 'Amount (PKR)'} *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={amount}
                  onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                  className="w-full font-mono font-bold text-sm px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">{t.notes}</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="تفصیل یا چیک نمبر (اختیاری)"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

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
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
