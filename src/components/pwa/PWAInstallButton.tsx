/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Download, Share2, Copy, Check, Smartphone, Monitor, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { usePharmacy } from '../../context/PharmacyContext';

interface PWAInstallButtonProps {
  variant?: 'header' | 'banner';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { language } = usePharmacy();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // If already running inside installed standalone app, hide install button
  if (isInstalled) {
    return null;
  }

  const handleActionClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) {
        setShowGuideModal(true);
      }
    } else {
      setShowGuideModal(true);
    }
  };

  const handleCopyAppLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Al-Shifa Medical Store Management',
          text:
            language === 'ur'
              ? 'الشفا میڈیکل اسٹور مینجمنٹ ایپ یہاں سے ڈاؤن لوڈ اور انسٹال کریں:'
              : 'Install Al-Shifa Medical Store Management App:',
          url: window.location.origin,
        });
      } catch {
        // User cancelled share
      }
    } else {
      handleCopyAppLink();
    }
  };

  return (
    <>
      {variant === 'header' ? (
        <button
          onClick={handleActionClick}
          title={language === 'ur' ? 'ایپ ڈاؤن لوڈ / انسٹال کریں' : 'Download / Install App'}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-lg border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/70 transition-colors shrink-0 shadow-2xs"
        >
          <Download className="w-3.5 h-3.5 stroke-[2.5]" />
          <span className="hidden sm:inline">
            {language === 'ur' ? 'ایپ ڈاؤن لوڈ' : 'Download App'}
          </span>
        </button>
      ) : (
        <button
          onClick={handleActionClick}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-sky-600 hover:bg-sky-500 active:scale-98 rounded-xl transition-all border border-sky-400/50 shadow-md"
        >
          <Download className="w-4 h-4 stroke-[2.5]" />
          <span>{language === 'ur' ? 'ایپ ڈاؤن لوڈ / شیئر کریں' : 'Download / Share App'}</span>
        </button>
      )}

      {/* Install & Share Guide Modal for iOS, Desktop, and Sharing with others */}
      {showGuideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl overflow-hidden border border-emerald-500/40 shrink-0">
                  <img
                    src="/pwa-192x192.png"
                    alt="Al-Shifa App Icon"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {language === 'ur' ? 'ایپ فوراً ڈاؤن لوڈ اور شیئر کریں' : 'Download & Share App'}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {language === 'ur' ? 'انٹرنیٹ کے بغیر بھی آف لائن کام کرے گی' : 'Works offline on Mobile & Desktop'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowGuideModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-4 text-xs">
              {/* Native 1-Click Install button if available */}
              {isInstallable && (
                <button
                  onClick={install}
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md"
                >
                  <Download className="w-4 h-4" />
                  <span>{language === 'ur' ? 'فوراً موبائل / کمپیوٹر میں انسٹال کریں' : 'Install App Now'}</span>
                </button>
              )}

              {/* Share / Copy Link for anyone who doesn't have the app */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <p className="font-bold text-slate-800 dark:text-slate-200">
                  {language === 'ur'
                    ? 'جس کے پاس یہ ایپ نہیں ہے، اسے لنک بھیجیں تاکہ وہ فوراً ڈاؤن لوڈ کر لے:'
                    : 'Share app link so others can install immediately:'}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleNativeShare}
                    className="flex-1 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center justify-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>{language === 'ur' ? 'واٹس ایپ / لنک شیئر کریں' : 'Share App Link'}</span>
                  </button>
                  <button
                    onClick={handleCopyAppLink}
                    className="py-2 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? (language === 'ur' ? 'کاپی ہو گیا!' : 'Copied!') : (language === 'ur' ? 'لنک کاپی' : 'Copy Link')}</span>
                  </button>
                </div>
              </div>

              {/* Platform specific install steps */}
              <div className="space-y-2.5 text-slate-600 dark:text-slate-300">
                {isIOS ? (
                  <div className="p-3 rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50/60 dark:bg-sky-950/30 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-sky-800 dark:text-sky-300">
                      <Smartphone className="w-4 h-4" />
                      <span>{language === 'ur' ? 'آئی فون (iPhone / iPad) پر انسٹال کا طریقہ:' : 'Install on iPhone / iPad:'}</span>
                    </div>
                    <p>
                      {language === 'ur'
                        ? '1. سفاری (Safari) میں نیچے Share (شیئر) بٹن دبائیں۔'
                        : '1. Tap the Share button in Safari toolbar.'}
                    </p>
                    <p>
                      {language === 'ur'
                        ? '2. نیچے جا کر "Add to Home Screen" پر کلک کریں۔'
                        : '2. Scroll down and tap "Add to Home Screen".'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2">
                    <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 flex items-start gap-2.5">
                      <Smartphone className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-slate-800 dark:text-slate-200">
                          {language === 'ur' ? 'اینڈرائیڈ موبائل (Android Chrome):' : 'Android Chrome:'}
                        </p>
                        <p className="text-[11px] mt-0.5">
                          {language === 'ur'
                            ? 'اوپر ⋮ تین نقطوں پر کلک کر کے "Install app" یا "Add to Home screen" دبائیں — ایپ فوراً موبائل میں آ جائے گی۔'
                            : 'Tap the ⋮ menu and choose "Install app" or "Add to Home screen".'}
                        </p>
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 flex items-start gap-2.5">
                      <Monitor className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-slate-800 dark:text-slate-200">
                          {language === 'ur' ? 'کمپیوٹر / لیپ ٹاپ (Chrome / Edge):' : 'Desktop (Chrome / Edge):'}
                        </p>
                        <p className="text-[11px] mt-0.5">
                          {language === 'ur'
                            ? 'اوپر ایڈریس بار کے کونے میں موجود انسٹال آئیکن (⊕) پر کلک کریں، سافٹ ویئر ڈیسک ٹاپ ایپ بن کر سیو ہو جائے گا۔'
                            : 'Click the Install icon (⊕) in the browser address bar to install on your desktop.'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => setShowGuideModal(false)}
                className="w-full py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-semibold text-slate-700 dark:text-slate-200"
              >
                {language === 'ur' ? 'بند کریں' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
