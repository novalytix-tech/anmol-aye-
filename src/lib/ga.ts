import { useEffect } from 'react';
import type { PageId } from './router';

/**
 * Google Analytics 4, only when VITE_GA_ID is set (e.g. in Vercel's environment variables). Without it
 * nothing is loaded and every function here does nothing.
 * Events: page_view (each page change), book_appointment (successful booking, with the clinic),
 * click_call (tel: links), click_whatsapp (WhatsApp links). No names or phone numbers are sent.
 */
const GA_ID = (import.meta.env.VITE_GA_ID as string | undefined)?.trim();

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export const gaEvent = (name: string, params: Record<string, unknown> = {}) => {
  if (GA_ID && typeof window !== 'undefined') window.gtag?.('event', name, params);
};

const isWhatsApp = (href: string) => /^(https?:\/\/)?(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//i.test(href) || href.startsWith('whatsapp:');

/** Loads gtag.js once and tracks call / WhatsApp link clicks anywhere on the site (one listener) */
export const initGa = () => {
  if (!GA_ID || typeof window === 'undefined' || window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js expects the arguments object itself
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag('js', new Date());
  // page_view is sent by useGaPageViews (also for in-app navigation), so not automatically here
  window.gtag('config', GA_ID, { send_page_view: false });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(script);

  document.addEventListener(
    'click',
    e => {
      const link = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!link) return;
      const href = link.getAttribute('href') ?? '';
      if (href.startsWith('tel:')) gaEvent('click_call', { page_path: window.location.pathname });
      else if (isWhatsApp(href)) gaEvent('click_whatsapp', { page_path: window.location.pathname });
    },
    { capture: true }
  );
};

/** page_view for the first page and every in-app page change */
export const useGaPageViews = (page: PageId) => {
  useEffect(() => {
    if (!GA_ID) return;
    gaEvent('page_view', { page_location: window.location.href, page_path: window.location.pathname, page_title: document.title });
  }, [page]);
};
