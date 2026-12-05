/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { 
  Bell, 
  Sun, 
  Moon, 
  Languages, 
  PlusCircle, 
  AlertTriangle,
  X,
  ChevronDown
} from 'lucide-react';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

export const Header: React.FC = () => {
  const { 
    language, 
    setLanguage, 
    theme, 
    toggleTheme, 
    setActiveTab, 
    settings, 
    currentUser, 
    users, 
    switchUser,
    notifications,
    dismissNotification
  } = usePharmacy();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-xs">
      {/* Zone 1: Brand & Store Title */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl overflow-hidden border border-emerald-500/40 shadow-sm shrink-0 bg-slate-950 flex items-center justify-center p-0.5 group">
          <img 
            src="/src/assets/images/pharmacy_app_logo_3d_1794329426618.jpg" 
            alt="Pharmacy App 3D Logo" 
            className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white truncate">
            {language === 'ur' ? settings.storeNameUrdu : settings.storeNameEnglish}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
            {settings.branchName} · {settings.drugLicenseNo}
          </p>
        </div>
      </div>

      {/* Zone 2: Middle Tools (Quick Actions, Download App, Language, Theme, Alerts) */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* In-App Download / Install App CTA */}
        <PWAInstallButton variant="header" />

        {/* Language Switcher */}
        <button
          onClick={() => setLanguage(language === 'ur' ? 'en' : 'ur')}
          title={language === 'ur' ? 'Switch to English' : 'اردو میں تبدیل کریں'}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          <Languages className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span className="hidden sm:inline font-mono">{language === 'ur' ? 'English' : 'اردو'}</span>
        </button>

        {/* Theme Switcher */}
        <button
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-slate-600" />
          )}
        </button>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <Bell className="w-4 h-4" />
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                {notifications.length}
              </span>
            )}
          </button>

          {/* Notifications Popover */}
          {showNotifications && (
            <div className="absolute right-0 rtl:right-auto rtl:left-0 mt-2 w-80 sm:w-96 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl z-50 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {language === 'ur' ? 'سسٹم نوٹیفکیشنز اور الرٹس' : 'System Notifications'}
                  </span>
                </div>
                <button
                  onClick={() => setShowNotifications(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500">
                    {language === 'ur' ? 'کوئی نیا الرٹ نہیں ہے، سب ٹھیک ہے۔' : 'No pending alerts, all clear.'}
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-3 text-xs transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                        n.severity === 'danger'
                          ? 'bg-rose-50/40 dark:bg-rose-950/20'
                          : 'bg-amber-50/40 dark:bg-amber-950/20'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{n.title}</p>
                          <p className="text-slate-600 dark:text-slate-300 mt-0.5">{n.message}</p>
                        </div>
                        <button
                          onClick={() => dismissNotification(n.id)}
                          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 shrink-0"
                          title="Dismiss"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Switcher Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowUserDropdown(!showUserDropdown)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-left"
          >
            <div className="w-6 h-6 rounded-full overflow-hidden shrink-0 border border-emerald-500/40">
              <img
                src="/src/assets/images/pharmacist_avatar_1794327147993.jpg"
                alt="Avatar"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="hidden md:block text-xs leading-tight">
              <p className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[120px]">
                {currentUser.name}
              </p>
              <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                {currentUser.role.toUpperCase()}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {showUserDropdown && (
            <div className="absolute right-0 rtl:right-auto rtl:left-0 mt-2 w-56 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl z-50 p-1.5">
              <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 text-[11px] font-medium text-slate-500">
                {language === 'ur' ? 'یوزر لاگ اِن تبدیل کریں' : 'Switch Active Account'}
              </div>
              {users.map((u) => (
                <button
                  key={u.id}
                  onClick={() => {
                    switchUser(u.id);
                    setShowUserDropdown(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-lg transition-colors ${
                    u.id === currentUser.id
                      ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="truncate">{u.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                    {u.role}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Zone 3: Primary Fast POS CTA Button */}
        <button
          onClick={() => setActiveTab('pos')}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-98 rounded-lg shadow-sm transition-all whitespace-nowrap shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{language === 'ur' ? 'نیا بل (POS)' : 'New Bill (POS)'}</span>
        </button>
      </div>
    </header>
  );
};
