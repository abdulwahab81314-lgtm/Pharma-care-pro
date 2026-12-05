/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatDateTime } from '../../utils/formatters';
import {
  UserCheck,
  Shield,
  Key,
  Clock,
  History,
  CheckCircle2,
  Lock,
  UserPlus
} from 'lucide-react';

export const StaffManagement: React.FC = () => {
  const {
    t,
    language,
    users,
    currentUser,
    switchUser,
    auditLogs
  } = usePharmacy();

  const [activeTabSub, setActiveTabSub] = useState<'users' | 'audit'>('users');
  const [switchedToast, setSwitchedToast] = useState<string | null>(null);

  const handleSwitch = (userId: string) => {
    switchUser(userId);
    setSwitchedToast(language === 'ur' ? 'یوزر کامیابی سے تبدیل ہو گیا' : 'Active user switched');
    setTimeout(() => setSwitchedToast(null), 3000);
  };

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>{t.staffManagement}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'ur'
              ? 'ایڈمن، مینیجر اور سیلزمین کے کردار، سیکیورٹی اجازتیں اور تفصیلی آڈٹ ٹریل'
              : 'Multi-role user authentication, role-based access control (RBAC), and security audit logs'}
          </p>
        </div>

        {/* Tab switch between Users & Audit Trail */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
          <button
            onClick={() => setActiveTabSub('users')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-colors ${
              activeTabSub === 'users'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {language === 'ur' ? 'ملازمین کے اکاؤنٹس' : 'User Accounts'}
          </button>
          <button
            onClick={() => setActiveTabSub('audit')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-colors ${
              activeTabSub === 'audit'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.auditLogs} ({auditLogs.length})
          </button>
        </div>
      </div>

      {switchedToast && (
        <div className="p-3 rounded-lg bg-emerald-600 text-white text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{switchedToast}</span>
        </div>
      )}

      {/* Users & Roles List */}
      {activeTabSub === 'users' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {users.map((u) => {
              const isActive = u.id === currentUser.id;

              return (
                <div
                  key={u.id}
                  className={`p-5 rounded-2xl border transition-all text-xs flex flex-col justify-between ${
                    isActive
                      ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-500 shadow-xs'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
                        <img
                          src="/src/assets/images/pharmacist_avatar_1794327147993.jpg"
                          alt="Avatar"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          u.role === 'admin'
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-200'
                            : u.role === 'manager'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200'
                        }`}
                      >
                        {u.role === 'admin' ? t.roleAdmin : u.role === 'manager' ? t.roleManager : t.roleSalesman}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">{u.name}</h3>
                      <p className="text-slate-500 font-mono text-[11px] mt-0.5">@{u.username} · {u.phone}</p>
                    </div>

                    {/* Role Permissions Matrix */}
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1.5 text-[11px]">
                      <p className="font-semibold text-slate-700 dark:text-slate-200">اختیارات و اجازتیں (Permissions):</p>
                      <ul className="space-y-1 text-slate-600 dark:text-slate-300">
                        <li className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                          <span>✓</span>
                          <span>پی او ایس کاؤنٹر بلنگ اور رسید پرنٹنگ</span>
                        </li>
                        <li className={`flex items-center gap-1.5 ${u.role !== 'salesman' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 line-through'}`}>
                          <span>{u.role !== 'salesman' ? '✓' : '✗'}</span>
                          <span>سپلائر سے خریداری اور اسٹاک ایڈجسٹمنٹ</span>
                        </li>
                        <li className={`flex items-center gap-1.5 ${u.role === 'admin' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 line-through'}`}>
                          <span>{u.role === 'admin' ? '✓' : '✗'}</span>
                          <span>خریداری قیمت، منافع اور مکمل اکاؤنٹس رسائی</span>
                        </li>
                        <li className={`flex items-center gap-1.5 ${u.role === 'admin' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 line-through'}`}>
                          <span>{u.role === 'admin' ? '✓' : '✗'}</span>
                          <span>سیٹنگز اور ڈیٹا بیک اپ و ری اسٹور</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div className="pt-4 mt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
                    <span className="font-mono text-[11px] text-slate-400">
                      PIN: ••••
                    </span>

                    {isActive ? (
                      <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>موجودہ فعال یوزر</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => handleSwitch(u.id)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors"
                      >
                        {language === 'ur' ? 'اس یوزر سے لاگ اِن ہوں' : 'Switch to Account'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Audit Log Trail */
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-3.5 bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <History className="w-4 h-4 text-emerald-600" />
              <span>{language === 'ur' ? 'سسٹم آڈٹ ٹریل لاگ (حالیہ سرگرمیاں)' : 'System Audit Trail Logs'}</span>
            </span>
            <span className="text-slate-500 font-mono text-[11px]">{auditLogs.length} لاگز محفوظ ہیں</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left rtl:text-right border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold bg-slate-50/40">
                  <th className="py-2.5 px-3">وقت اور تاریخ</th>
                  <th className="py-2.5 px-3">ملازم / یوزر</th>
                  <th className="py-2.5 px-3">کارروائی</th>
                  <th className="py-2.5 px-3">تفصیل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-3 font-mono text-slate-500 whitespace-nowrap">
                      {formatDateTime(log.timestamp, language)}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                      {log.user}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                      {log.action}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
