'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from '@/components/language-provider';

declare global {
  interface Window {
    // Defined by lib/consent-snippet.ts before any tag loads.
    cyqleConsent?: { ask: boolean; state: string; grant: () => void; deny: () => void };
  }
}

export const OPEN_CONSENT_EVENT = 'cyqle-consent-open';

/** Cookie bar for visitors who must opt in; the footer's Cookie settings link reopens it. */
export default function ConsentBanner() {
  const t = useTranslations();
  const params = useParams();
  const locale = params?.locale || 'en';
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(Boolean(window.cyqleConsent?.ask));
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  if (!open) return null;

  const choose = (accept: boolean) => {
    if (accept) window.cyqleConsent?.grant();
    else window.cyqleConsent?.deny();
    setOpen(false);
  };
  // Accept and Decline share one style: neither choice may look preferred.
  const button =
    'rounded-md border border-gray-500 px-4 py-1.5 font-medium text-white hover:bg-gray-800 transition-colors';

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center p-3 pointer-events-none">
      <div
        role="region"
        aria-label={t('consent.label')}
        className="pointer-events-auto flex max-w-2xl flex-wrap items-center gap-3 rounded-lg border border-gray-700 bg-black/90 px-4 py-3 text-sm text-gray-200 shadow-lg"
      >
        <p className="min-w-[12rem] flex-1">
          {t('consent.text')}{' '}
          <a href={`/${locale}/cookies/`} className="underline hover:text-white">
            {t('consent.policy')}
          </a>
        </p>
        <div className="flex gap-2">
          <button type="button" className={button} onClick={() => choose(false)}>
            {t('consent.decline')}
          </button>
          <button type="button" className={button} onClick={() => choose(true)}>
            {t('consent.accept')}
          </button>
        </div>
      </div>
    </div>
  );
}
