import React, { useEffect, useState } from 'react';

declare global {
  interface Window {
    googlefc?: unknown;
    __tcfapi?: unknown;
  }
}

/**
 * Conditional Privacy/Cookies banner.
 * Because TradeCue has NO analytics, NO advertising scripts, and ONLY strictly technical
 * localStorage preferences (language & local workspace journal), this banner stays hidden.
 * It also yields cleanly if an external Google CMP (googlefc / __tcfapi) is detected.
 */
export const ConditionalPrivacyNotice: React.FC = () => {
  const [shouldShow, setShouldShow] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const hasExternalCmp =
        typeof window.googlefc !== 'undefined' || typeof window.__tcfapi !== 'undefined';
      if (hasExternalCmp) {
        setShouldShow(false);
        return;
      }

      // No active analytics, no ads, and no non-technical cookies exist in this build.
      const hasNonTechnicalTracking = false;
      const hasSavedConsent = (() => {
        try {
          return Boolean(window.localStorage.getItem('tradecue_privacy_ack'));
        } catch {
          return false;
        }
      })();

      if (hasNonTechnicalTracking && !hasSavedConsent) {
        setShouldShow(true);
      }
    }, 1350);

    return () => window.clearTimeout(timer);
  }, []);

  if (!shouldShow) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-live="polite"
      className="fixed bottom-4 inset-x-4 max-w-2xl mx-auto z-50 bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden"
    >
      <p className="text-xs text-slate-700 leading-relaxed">
        This site stores technical preferences locally in your browser.
      </p>
      <button
        type="button"
        onClick={() => {
          try {
            window.localStorage.setItem('tradecue_privacy_ack', '1');
          } catch {
            // Ignore storage restrictions
          }
          setShouldShow(false);
        }}
        className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded-lg whitespace-nowrap shrink-0"
      >
        OK
      </button>
    </div>
  );
};
