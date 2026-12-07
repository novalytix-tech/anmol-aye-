import type React from 'react';
import { useEffect, useState } from 'react';

/**
 * Tiny client-side router for the public site (no library). The home page is the hero and the booking
 * form; everything else has its own path. Every path below is prerendered to its own HTML file at build
 * time (scripts/prerender.mjs); an unknown path is the 404 page. /dashboard is handled in main.tsx.
 */
export type PageId =
  | 'home'
  | 'about'
  | 'services'
  | 'gallery'
  | 'locations'
  | 'faq'
  | 'contact'
  | 'cataract'
  | 'eyeTest'
  | 'glaucoma'
  | 'retina'
  | 'squint'
  | 'yashodaClinic'
  | 'kidwaiClinic'
  | 'book'
  | 'notFound';

export const PAGE_PATHS: Record<PageId, string> = {
  home: '/',
  // The doctor's page (was /about; vercel.json redirects /about here)
  about: '/dr-deepa-tewari',
  services: '/services',
  gallery: '/gallery',
  locations: '/locations',
  faq: '/faq',
  contact: '/contact',
  cataract: '/cataract-surgery-kanpur',
  eyeTest: '/eye-test-kanpur',
  glaucoma: '/glaucoma-treatment-kanpur',
  retina: '/retina-diabetic-eye-checkup-kanpur',
  squint: '/squint-treatment-kanpur',
  yashodaClinic: '/eye-clinic-yashoda-nagar-kanpur',
  kidwaiClinic: '/eye-clinic-kidwai-nagar-kanpur',
  book: '/book-appointment',
  notFound: '/404',
};

const NAV_EVENT = 'app:navigate';

/** Path being rendered at build time (no window there); set by src/entry-server.tsx */
let serverPath = '/';
export const setServerPath = (path: string) => {
  serverPath = path;
};
const currentPath = () => (typeof window === 'undefined' ? serverPath : window.location.pathname);

export const pageFromPath = (path: string): PageId => {
  const clean = path.replace(/\/+$/, '') || '/';
  if (clean === '/index.html') return 'home';
  return (Object.keys(PAGE_PATHS) as PageId[]).find(k => k !== 'notFound' && PAGE_PATHS[k] === clean) ?? 'notFound';
};

/** The page for the current URL; updates on in-app navigation and on Back / Forward */
export const usePage = (): PageId => {
  const [page, setPage] = useState(() => pageFromPath(currentPath()));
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
  // Booking from the 404 page (or any page without the form) goes to the booking page
  if (sectionId === 'appointment' && page === 'home' && !same && pageFromPath(window.location.pathname) === 'book') {
    scrollToId(sectionId, true);
    return;
  }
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
