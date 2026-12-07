import { useEffect } from 'react';
import type { PageId } from '../lib/router';
import { ROUTE_META, urlFor } from './meta';

const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
};

/**
 * Keeps <title>, the description, canonical link and Open Graph tags matching the page shown after
 * in-app navigation. (Each page's prerendered HTML already has them; this is for visitors and tools
 * that read the live page.)
 */
export const useRouteMeta = (page: PageId) => {
  useEffect(() => {
    const m = ROUTE_META[page];
    const url = urlFor(page);
    document.title = m.title;
    setMeta('name', 'description', m.description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:title', m.title);
    setMeta('property', 'og:description', m.description);
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (m.noindex) {
      canonical?.remove();
      setMeta('name', 'robots', 'noindex, follow');
    } else {
      document.head.querySelector('meta[name="robots"]')?.remove();
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = url;
    }
  }, [page]);
};
