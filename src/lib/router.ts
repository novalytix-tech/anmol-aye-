import type React from 'react';
import { useEffect, useState } from 'react';

/**
 * Tiny client-side router for the public site (no library). The home page is the hero and the booking
 * form; everything else has its own path. vercel.json already serves index.html for every path, so deep
 * links and reloads work. /dashboard is handled separately in main.tsx.
 */
export type PageId = 'home' | 'about' | 'services' | 'gallery' | 'locations' | 'faq' | 'contact';

export const PAGE_PATHS: Record<PageId, string> = {
  home: '/',
  about: '/about',
  services: '/services',
  gallery: '/gallery',
  locations: '/locations',
  faq: '/faq',
  contact: '/contact',
};

const NAV_EVENT = 'app:navigate';

export const pageFromPath = (path: string): PageId => {
  const clean = path.replace(/\/+$/, '') || '/';
  return (Object.keys(PAGE_PATHS) as PageId[]).find(k => PAGE_PATHS[k] === clean) ?? 'home';
};

/** The page for the current URL; updates on in-app navigation and on Back / Forward */
export const usePage = (): PageId => {
  const [page, setPage] = useState(() => pageFromPath(window.location.pathname));
  useEffect(() => {
    const update = () => setPage(pageFromPath(window.location.pathname));
    window.addEventListener('popstate', update);
    window.addEventListener(NAV_EVENT, update);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener(NAV_EVENT, update);
    };
  }, []);
  return page;
};

/** Scrolls to an element by id once the new page has rendered */
const scrollToId = (id: string, smooth: boolean) =>
  requestAnimationFrame(() =>
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' }))
  );

/**
 * Goes to a page (and optionally a section on it). Within the same page it only scrolls, so the URL
 * stays clean; to another page it pushes a history entry and starts at the top (or at the section).
 */
export const navigate = (page: PageId, sectionId?: string) => {
  const same = pageFromPath(window.location.pathname) === page;
  if (!same) {
    window.history.pushState(null, '', PAGE_PATHS[page]);
    window.dispatchEvent(new Event(NAV_EVENT));
    if (!sectionId) window.scrollTo(0, 0);
  }
  if (sectionId) scrollToId(sectionId, same);
  // Same page, no section (e.g. Home while on home): back to the top
  else if (same) window.scrollTo({ top: 0, behavior: 'smooth' });
};

/** href for a link (works without JavaScript and for "open in new tab") */
export const hrefFor = (page: PageId, sectionId?: string) => PAGE_PATHS[page] + (sectionId ? `#${sectionId}` : '');

/** onClick for links: plain clicks navigate in the app; Ctrl/Cmd/middle clicks keep the browser's behaviour */
export const linkTo =
  (page: PageId, sectionId?: string, after?: () => void) => (e: React.MouseEvent<HTMLElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    after?.();
    navigate(page, sectionId);
  };

/** The booking form is on the home page (#appointment) */
export const BOOKING_HREF = hrefFor('home', 'appointment');
export const goToBooking = linkTo('home', 'appointment');

/** On first load of e.g. "/#appointment", scroll there once the page has rendered */
export const useInitialHashScroll = () => {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) scrollToId(decodeURIComponent(id), false);
  }, []);
};
